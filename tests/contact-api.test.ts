// @vitest-environment node

import { execFile } from 'node:child_process';
import { once } from 'node:events';
import {
  createServer,
  request as httpRequest,
  type RequestListener,
  type Server,
} from 'node:http';
import net from 'node:net';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CONTACT_TOPIC_LABELS,
  createContactHandler,
  validateContactPayload,
} from '../server/contact.mjs';
import {
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_TOPICS,
  submitContactRequest,
} from '../src/lib/contactForm';

const httpServers: Server[] = [];
const tcpServers: net.Server[] = [];
const openSockets = new Set<net.Socket>();

interface RecordedSmtpSession {
  commands: string[];
  authPlainDecoded?: string;
  authLoginUser?: string;
  authLoginPass?: string;
  mailFrom?: string;
  rcptTo: string[];
  rawWireData: string;
  unstuffedData: string;
}

interface MockSmtpBehavior {
  capabilities?: string[];
  greetingCode?: number;
  greetingText?: string;
  authResponse?: { code: number; text: string };
  mailFromResponse?: { code: number; text: string };
  rcptToResponse?: { code: number; text: string };
  dataInitResponse?: { code: number; text: string };
  dataCompleteResponse?: { code: number; text: string };
  stallOnStage?: 'greeting' | 'ehlo' | 'data-complete';
}

async function listenHttp(listener: RequestListener): Promise<string> {
  const server = createServer(listener).listen(0, '127.0.0.1');
  httpServers.push(server);
  server.on('connection', (socket) => {
    openSockets.add(socket);
    socket.on('close', () => openSockets.delete(socket));
  });
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Missing HTTP server address');
  }
  return `http://127.0.0.1:${address.port}`;
}

async function startMockSmtpServer(behavior: MockSmtpBehavior = {}): Promise<{
  port: number;
  sessions: RecordedSmtpSession[];
}> {
  const sessions: RecordedSmtpSession[] = [];
  const capabilities = behavior.capabilities ?? ['8BITMIME', 'AUTH PLAIN LOGIN'];
  const greetingCode = behavior.greetingCode ?? 220;
  const greetingText = behavior.greetingText ?? 'smtp.mock.internal ESMTP Ready';

  const server = net.createServer((socket) => {
    openSockets.add(socket);
    socket.on('close', () => openSockets.delete(socket));

    const session: RecordedSmtpSession = {
      commands: [],
      rcptTo: [],
      rawWireData: '',
      unstuffedData: '',
    };
    sessions.push(session);

    let buffer = '';
    let inDataMode = false;
    let authLoginStep: 'none' | 'expect-user' | 'expect-pass' = 'none';

    const sendLine = (line: string) => {
      if (!socket.destroyed && socket.writable) {
        socket.write(`${line}\r\n`);
      }
    };

    if (behavior.stallOnStage === 'greeting') {
      return;
    }

    sendLine(`${greetingCode} ${greetingText}`);

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');

      while (true) {
        if (inDataMode) {
          const terminatorIdx = buffer.indexOf('\r\n.\r\n');
          const emptyBodyTerminator = buffer.startsWith('.\r\n');
          if (terminatorIdx === -1 && !emptyBodyTerminator) {
            break;
          }

          let rawDataBlock: string;
          if (emptyBodyTerminator) {
            rawDataBlock = '';
            buffer = buffer.slice(3);
          } else {
            rawDataBlock = buffer.slice(0, terminatorIdx);
            buffer = buffer.slice(terminatorIdx + 5);
          }

          session.rawWireData = rawDataBlock;
          session.unstuffedData = rawDataBlock
            .split('\r\n')
            .map((line) => (line.startsWith('..') ? line.slice(1) : line))
            .join('\r\n');
          inDataMode = false;

          if (behavior.stallOnStage === 'data-complete') {
            return;
          }

          const res = behavior.dataCompleteResponse ?? { code: 250, text: '2.0.0 Queued' };
          sendLine(`${res.code} ${res.text}`);
          continue;
        }

        const newlineIdx = buffer.indexOf('\n');
        if (newlineIdx === -1) {
          break;
        }

        const line = buffer.slice(0, newlineIdx).replace(/\r$/, '');
        buffer = buffer.slice(newlineIdx + 1);
        session.commands.push(line);

        if (authLoginStep === 'expect-user') {
          session.authLoginUser = Buffer.from(line, 'base64').toString('utf8');
          authLoginStep = 'expect-pass';
          sendLine('334 UGFzc3dvcmQ6');
          continue;
        }

        if (authLoginStep === 'expect-pass') {
          session.authLoginPass = Buffer.from(line, 'base64').toString('utf8');
          authLoginStep = 'none';
          const res = behavior.authResponse ?? { code: 235, text: '2.7.0 Authenticated' };
          sendLine(`${res.code} ${res.text}`);
          continue;
        }

        const upper = line.toUpperCase();

        if (upper.startsWith('EHLO ') || upper.startsWith('HELO ')) {
          if (behavior.stallOnStage === 'ehlo') {
            return;
          }
          if (capabilities.length === 0) {
            sendLine('250 smtp.mock.internal Hello');
          } else {
            sendLine('250-smtp.mock.internal Hello');
            capabilities.forEach((cap, index) => {
              const sep = index === capabilities.length - 1 ? ' ' : '-';
              sendLine(`250${sep}${cap}`);
            });
          }
          continue;
        }

        if (upper.startsWith('AUTH PLAIN ')) {
          const b64 = line.slice('AUTH PLAIN '.length).trim();
          session.authPlainDecoded = Buffer.from(b64, 'base64').toString('utf8');
          const res = behavior.authResponse ?? { code: 235, text: '2.7.0 Authenticated' };
          sendLine(`${res.code} ${res.text}`);
          continue;
        }

        if (upper === 'AUTH LOGIN') {
          authLoginStep = 'expect-user';
          sendLine('334 VXNlcm5hbWU6');
          continue;
        }

        if (upper.startsWith('MAIL FROM:')) {
          session.mailFrom = line.slice('MAIL FROM:'.length).trim();
          const res = behavior.mailFromResponse ?? { code: 250, text: '2.1.0 Ok' };
          sendLine(`${res.code} ${res.text}`);
          continue;
        }

        if (upper.startsWith('RCPT TO:')) {
          session.rcptTo.push(line.slice('RCPT TO:'.length).trim());
          const res = behavior.rcptToResponse ?? { code: 250, text: '2.1.5 Ok' };
          sendLine(`${res.code} ${res.text}`);
          continue;
        }

        if (upper === 'DATA') {
          const res = behavior.dataInitResponse ?? {
            code: 354,
            text: 'End data with <CR><LF>.<CR><LF>',
          };
          sendLine(`${res.code} ${res.text}`);
          if (res.code === 354) {
            inDataMode = true;
          }
          continue;
        }

        if (upper === 'QUIT') {
          sendLine('221 2.0.0 Bye');
          socket.end();
          continue;
        }

        sendLine('500 5.5.1 Unrecognized command');
      }
    });
  });

  server.listen(0, '127.0.0.1');
  tcpServers.push(server);
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Missing mock SMTP server address');
  }
  return { port: address.port, sessions };
}

afterEach(async () => {
  vi.restoreAllMocks();

  for (const socket of openSockets) {
    if (!socket.destroyed) {
      socket.destroy();
    }
  }
  openSockets.clear();

  await Promise.all([
    ...httpServers.splice(0).map(
      (server) =>
        new Promise<void>((resolvePromise, rejectPromise) => {
          server.close((err) => (err ? rejectPromise(err) : resolvePromise()));
        }),
    ),
    ...tcpServers.splice(0).map(
      (server) =>
        new Promise<void>((resolvePromise, rejectPromise) => {
          server.close((err) => (err ? rejectPromise(err) : resolvePromise()));
        }),
    ),
  ]);
});

describe('POST /api/contact service and SMTP delivery', () => {
  it('keeps CONTACT_TOPIC_LABELS synchronized with frontend CONTACT_TOPICS', () => {
    const frontendKeys = Object.keys(CONTACT_TOPICS).sort();
    const backendKeys = Object.keys(CONTACT_TOPIC_LABELS).sort();
    expect(backendKeys).toEqual(frontendKeys);

    for (const key of frontendKeys) {
      const topic = key as keyof typeof CONTACT_TOPICS;
      expect(CONTACT_TOPIC_LABELS[topic]).toBe(CONTACT_TOPICS[topic].title);
    }
  });

  it('delivers a valid submission via SMTP with AUTH PLAIN, headers, topic subject, and RFC 5321 dot-stuffing', async () => {
    const smtp = await startMockSmtpServer();
    const fixedTime = Date.parse('2026-05-15T12:30:00.000Z');

    const baseUrl = await listenHttp(
      createContactHandler({
        from: 'Asyncode Notifications <mailer@asyncode.ai>',
        // Omit `to` to verify default `hello@asyncode.ai`
        smtp: {
          host: '127.0.0.1',
          port: smtp.port,
          secure: false,
          requireTls: false,
          user: 'apikey-user',
          pass: 's3cr3t-smtp-pass',
        },
        now: () => fixedTime,
      }),
    );

    const messageWithLeadingDots = [
      'Hello asyncode team,',
      '.env configuration question',
      '..double-dot line',
      '.',
      'Looking forward to a demo!',
    ].join('\n');

    const response = await fetch(`${baseUrl}/api/contact?source=modal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        email: '  founder@customer.io  ',
        message: messageWithLeadingDots,
        topic: 'live-demo',
        page: '/pricing',
      }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(await response.json()).toEqual({ ok: true });

    expect(smtp.sessions).toHaveLength(1);
    const session = smtp.sessions[0];

    expect(session.authPlainDecoded).toBe('\0apikey-user\0s3cr3t-smtp-pass');
    expect(session.mailFrom).toBe('<mailer@asyncode.ai>');
    expect(session.rcptTo).toEqual(['<hello@asyncode.ai>']);

    // Verify RFC 5321 dot-stuffing on the raw wire stream
    expect(session.rawWireData).toContain('\r\n..env configuration question\r\n');
    expect(session.rawWireData).toContain('\r\n...double-dot line\r\n');
    expect(session.rawWireData).toContain('\r\n..\r\n');

    // Verify unstuffed RFC 5322 headers and body content
    const [rawHeaders, ...bodyParts] = session.unstuffedData.split('\r\n\r\n');
    const deliveredBody = bodyParts.join('\r\n\r\n');

    expect(rawHeaders).toContain('From: Asyncode Notifications <mailer@asyncode.ai>');
    expect(rawHeaders).toContain('To: hello@asyncode.ai');
    expect(rawHeaders).toContain('Reply-To: founder@customer.io');
    expect(rawHeaders).toContain('Subject: [asyncode.ai] Book a live demo (live-demo)');
    expect(rawHeaders).toContain('Content-Type: text/plain; charset=utf-8');

    expect(deliveredBody).toContain('From: founder@customer.io');
    expect(deliveredBody).toContain('Topic: Book a live demo (live-demo)');
    expect(deliveredBody).toContain('Page: /pricing');
    expect(deliveredBody).toContain('Submitted at (UTC): 2026-05-15T12:30:00.000Z');
    expect(deliveredBody).toContain('.env configuration question\r\n..double-dot line\r\n.\r\n');
  });

  it('supports AUTH LOGIN when the SMTP server advertises LOGIN without PLAIN and uses custom CONTACT_TO', async () => {
    const smtp = await startMockSmtpServer({
      capabilities: ['8BITMIME', 'AUTH LOGIN'],
    });

    const baseUrl = await listenHttp(
      createContactHandler({
        to: 'sales@asyncode.ai',
        smtp: {
          host: '127.0.0.1',
          port: smtp.port,
          secure: false,
          requireTls: false,
          user: 'login-user@asyncode.ai',
          pass: 'login-pass-42',
        },
      }),
    );

    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'buyer@enterprise.com',
        message: 'Need on-prem deployment details.',
        topic: 'enterprise',
      }),
    });

    expect(response.status).toBe(200);
    expect(smtp.sessions).toHaveLength(1);
    expect(smtp.sessions[0].authLoginUser).toBe('login-user@asyncode.ai');
    expect(smtp.sessions[0].authLoginPass).toBe('login-pass-42');
    expect(smtp.sessions[0].mailFrom).toBe('<login-user@asyncode.ai>');
    expect(smtp.sessions[0].rcptTo).toEqual(['<sales@asyncode.ai>']);
    expect(smtp.sessions[0].unstuffedData).toContain(
      'Subject: [asyncode.ai] Enterprise plan (enterprise)',
    );
  });

  it('integrates seamlessly with submitContactRequest from src/lib/contactForm.ts', async () => {
    const smtp = await startMockSmtpServer();
    const baseUrl = await listenHttp(
      createContactHandler({
        smtp: {
          host: '127.0.0.1',
          port: smtp.port,
          secure: false,
          requireTls: false,
        },
      }),
    );

    const successResult = await submitContactRequest(
      {
        email: '  vp-eng@acme.dev ',
        message: '  Rolling out across 45 repositories. ',
        topic: 'company-automation',
        page: '/#pricing',
      },
      { endpoint: `${baseUrl}/api/contact` },
    );

    expect(successResult).toEqual({ ok: true });
    expect(smtp.sessions).toHaveLength(1);
    expect(smtp.sessions[0].rcptTo).toEqual(['<hello@asyncode.ai>']);
    expect(smtp.sessions[0].unstuffedData).toContain('Reply-To: vp-eng@acme.dev');
    expect(smtp.sessions[0].unstuffedData).toContain(
      'Subject: [asyncode.ai] Company-wide automation (company-automation)',
    );
    expect(smtp.sessions[0].unstuffedData).toContain('Rolling out across 45 repositories.');

    // Invalid submission returns { ok: false } via submitContactRequest
    const failedResult = await submitContactRequest(
      {
        email: 'invalid-email',
        message: 'Test',
        topic: 'general',
      },
      { endpoint: `${baseUrl}/api/contact` },
    );
    expect(failedResult).toEqual({ ok: false });
    expect(smtp.sessions).toHaveLength(1);
  });

  it('rejects invalid payloads, missing Content-Type, malformed JSON, and CRLF header injection with 400', async () => {
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const baseUrl = await listenHttp(
      createContactHandler({
        sendMail,
        rateLimitMax: 50,
      }),
    );

    // Wrong Content-Type
    const wrongType = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        email: 'user@example.com',
        message: 'Hi',
        topic: 'general',
      }),
    });
    expect(wrongType.status).toBe(400);
    expect(wrongType.headers.get('cache-control')).toBe('no-store');

    // Malformed JSON
    const badJson = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email": "user@example.com"',
    });
    expect(badJson.status).toBe(400);

    // Non-object JSON (array)
    const arrayJson = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '["not-an-object"]',
    });
    expect(arrayJson.status).toBe(400);

    // CRLF injection in email and page + invalid topic + oversized message
    const crlfInjection = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.com\r\nBcc: victim@target.org',
        message: 'x'.repeat(CONTACT_MESSAGE_MAX_LENGTH + 1),
        topic: 'constructor',
        page: '/pricing\r\nSubject: Injected',
      }),
    });
    expect(crlfInjection.status).toBe(400);
    const crlfBody = await crlfInjection.json();
    expect(crlfBody.ok).toBe(false);
    expect(crlfBody.error).toBe('Validation failed.');
    expect(crlfBody.fields).toMatchObject({
      email: expect.any(String),
      message: expect.stringContaining(String(CONTACT_MESSAGE_MAX_LENGTH)),
      topic: expect.any(String),
      page: expect.any(String),
    });

    // Direct unit checks on validateContactPayload edge cases
    expect(
      validateContactPayload({
        email: 'user@example.com\nCc: leak@evil.test',
        message: 'Hello',
        topic: 'general',
      }).ok,
    ).toBe(false);
    expect(
      validateContactPayload({
        email: 'user@example.com\0extra',
        message: 'Hello',
        topic: 'general',
      }).ok,
    ).toBe(false);
    expect(
      validateContactPayload({
        email: `${'a'.repeat(245)}@example.com`,
        message: 'Hello',
        topic: 'general',
      }).ok,
    ).toBe(false);
    expect(
      validateContactPayload({
        email: '   ',
        message: '   ',
        topic: 'unknown-topic',
        page: '/'.repeat(501),
      }),
    ).toEqual({
      ok: false,
      fields: {
        email: 'Email is required.',
        message: 'Message is required.',
        topic: 'Please select a valid topic.',
        page: 'Page value is too long (max 500 characters).',
      },
    });

    // Boundary check: exact max message length (5000) is accepted
    const maxLenRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'valid@example.com',
        message: 'a'.repeat(CONTACT_MESSAGE_MAX_LENGTH),
        topic: 'legal',
        page: '/privacy',
      }),
    });
    expect(maxLenRes.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it('returns 405 with Allow: POST for unsupported methods and 404 for other paths', async () => {
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const baseUrl = await listenHttp(createContactHandler({ sendMail }));

    for (const method of ['GET', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD']) {
      const res = await fetch(`${baseUrl}/api/contact`, { method });
      expect(res.status).toBe(405);
      expect(res.headers.get('allow')).toBe('POST');
      expect(res.headers.get('cache-control')).toBe('no-store');
      if (method !== 'HEAD') {
        expect(await res.json()).toEqual({ ok: false, error: 'Method not allowed.' });
      }
    }

    for (const path of ['/', '/api', '/api/contact/extra', '/api/chatwoot/config']) {
      const res = await fetch(`${baseUrl}${path}`, { method: 'POST' });
      expect(res.status).toBe(404);
      expect(res.headers.get('cache-control')).toBe('no-store');
      expect(await res.json()).toEqual({ ok: false, error: 'Not found.' });
    }

    expect(sendMail).not.toHaveBeenCalled();
  });

  it('enforces maxBodyBytes with 413 Payload Too Large for both Content-Length and chunked streams', async () => {
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const baseUrl = await listenHttp(
      createContactHandler({
        sendMail,
        maxBodyBytes: 256,
        rateLimitMax: 20,
      }),
    );

    // Declared Content-Length exceeding maxBodyBytes
    const oversizedJson = JSON.stringify({
      email: 'user@example.com',
      message: 'x'.repeat(400),
      topic: 'general',
    });
    const declaredRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: oversizedJson,
    });
    expect(declaredRes.status).toBe(413);
    expect(declaredRes.headers.get('cache-control')).toBe('no-store');
    expect(await declaredRes.json()).toEqual({ ok: false, error: 'Payload too large.' });

    // Chunked transfer without Content-Length exceeding maxBodyBytes
    const url = new URL(`${baseUrl}/api/contact`);
    const chunkedResult = await new Promise<{ statusCode: number; body: string }>(
      (resolvePromise, rejectPromise) => {
        const req = httpRequest(
          {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Transfer-Encoding': 'chunked',
            },
          },
          (res) => {
            let data = '';
            res.setEncoding('utf8');
            res.on('data', (chunk) => {
              data += chunk;
            });
            res.on('end', () => {
              resolvePromise({ statusCode: res.statusCode ?? 0, body: data });
            });
          },
        );
        req.on('error', rejectPromise);
        req.write('{"email":"user@example.com","topic":"general","message":"');
        req.write('y'.repeat(300));
        req.end('"}');
      },
    );

    expect(chunkedResult.statusCode).toBe(413);
    expect(JSON.parse(chunkedResult.body)).toEqual({ ok: false, error: 'Payload too large.' });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('enforces per-IP rate limiting with 429 + Retry-After and resets after the window expires', async () => {
    let currentTime = 1_700_000_000_000;
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const baseUrl = await listenHttp(
      createContactHandler({
        sendMail,
        rateLimitMax: 2,
        rateLimitWindowMs: 60_000,
        trustProxy: true,
        now: () => currentTime,
      }),
    );

    const postFromIp = (ipHeader: Record<string, string>) =>
      fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...ipHeader,
        },
        body: JSON.stringify({
          email: 'visitor@example.com',
          message: 'Hello team',
          topic: 'general',
        }),
      });

    // First 2 requests from 203.0.113.10 succeed
    expect((await postFromIp({ 'X-Real-IP': '203.0.113.10' })).status).toBe(200);
    expect((await postFromIp({ 'X-Real-IP': '203.0.113.10' })).status).toBe(200);

    // 3rd request after 15s is throttled with Retry-After: 45
    currentTime += 15_000;
    const throttled = await postFromIp({ 'X-Real-IP': '203.0.113.10' });
    expect(throttled.status).toBe(429);
    expect(throttled.headers.get('retry-after')).toBe('45');
    expect(throttled.headers.get('cache-control')).toBe('no-store');
    expect(await throttled.json()).toEqual({
      ok: false,
      error: 'Too many requests. Please try again later.',
    });

    // Another client IP via X-Forwarded-For is independent and allowed
    const otherIpRes = await postFromIp({
      'X-Forwarded-For': '198.51.100.25, 127.0.0.1',
    });
    expect(otherIpRes.status).toBe(200);

    // Advance past the 60s window -> 203.0.113.10 is allowed again
    currentTime += 45_001;
    const afterReset = await postFromIp({ 'X-Real-IP': '203.0.113.10' });
    expect(afterReset.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(4);
  });

  it('ignores spoofed proxy headers when trustProxy is false', async () => {
    const sendMail = vi.fn().mockResolvedValue(undefined);
    const baseUrl = await listenHttp(
      createContactHandler({
        sendMail,
        rateLimitMax: 1,
        rateLimitWindowMs: 60_000,
        trustProxy: false,
      }),
    );

    const first = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Real-IP': '203.0.113.1',
      },
      body: JSON.stringify({ email: 'a@example.com', message: 'One', topic: 'general' }),
    });
    expect(first.status).toBe(200);

    // Even with a different X-Real-IP, socket remoteAddress (127.0.0.1) is throttled
    const second = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Real-IP': '203.0.113.2',
      },
      body: JSON.stringify({ email: 'b@example.com', message: 'Two', topic: 'general' }),
    });
    expect(second.status).toBe(429);
  });

  it('maps missing config, connection failures, 5xx/4xx SMTP errors, and timeouts to 502/503 without leaking secrets', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const secretPass = 'UltraSecretSmtpPass#2026!';
    const secretUser = 'secret-smtp-account@internal.vault';
    const secretInternalHost = 'smtp-vault-internal.corp.local';

    const validPayload = JSON.stringify({
      email: 'customer@company.com',
      message: 'Confidential enterprise inquiry',
      topic: 'enterprise',
    });

    const assertNoSensitiveLeak = (rawResponseText: string) => {
      expect(rawResponseText).not.toContain(secretPass);
      expect(rawResponseText).not.toContain(secretUser);
      expect(rawResponseText).not.toContain(secretInternalHost);
      expect(rawResponseText).not.toContain('127.0.0.1');
      expect(rawResponseText).not.toContain(' at ');
      expect(rawResponseText).not.toContain('SmtpDeliveryError');
      expect(JSON.parse(rawResponseText)).toEqual({
        ok: false,
        error: 'Unable to send message right now.',
      });
    };

    // 1. Missing SMTP configuration -> 503
    const unconfiguredUrl = await listenHttp(createContactHandler({}));
    const unconfiguredRes = await fetch(`${unconfiguredUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: validPayload,
    });
    expect(unconfiguredRes.status).toBe(503);
    assertNoSensitiveLeak(await unconfiguredRes.text());

    // 2. Connection refused (closed port) -> 502
    const probeServer = net.createServer();
    probeServer.listen(0, '127.0.0.1');
    await once(probeServer, 'listening');
    const closedPort = (probeServer.address() as net.AddressInfo).port;
    await new Promise<void>((r) => probeServer.close(() => r()));

    const refusedUrl = await listenHttp(
      createContactHandler({
        smtp: {
          host: '127.0.0.1',
          port: closedPort,
          secure: false,
          requireTls: false,
          user: secretUser,
          pass: secretPass,
        },
      }),
    );
    const refusedRes = await fetch(`${refusedUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: validPayload,
    });
    expect(refusedRes.status).toBe(502);
    assertNoSensitiveLeak(await refusedRes.text());

    // 3. Permanent SMTP 535/550 rejection echoing internal host & password in server banner -> 502
    const smtp5xx = await startMockSmtpServer({
      authResponse: {
        code: 535,
        text: `5.7.8 Auth failed on ${secretInternalHost} for ${secretUser} with ${secretPass}`,
      },
    });
    const permanentFailUrl = await listenHttp(
      createContactHandler({
        smtp: {
          host: '127.0.0.1',
          port: smtp5xx.port,
          secure: false,
          requireTls: false,
          user: secretUser,
          pass: secretPass,
        },
      }),
    );
    const permanentRes = await fetch(`${permanentFailUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: validPayload,
    });
    expect(permanentRes.status).toBe(502);
    assertNoSensitiveLeak(await permanentRes.text());

    // 4. Transient SMTP 421 error -> 503
    const smtp4xx = await startMockSmtpServer({
      dataCompleteResponse: {
        code: 421,
        text: `4.3.2 ${secretInternalHost} queue temporarily full`,
      },
    });
    const transientFailUrl = await listenHttp(
      createContactHandler({
        smtp: {
          host: '127.0.0.1',
          port: smtp4xx.port,
          secure: false,
          requireTls: false,
          user: secretUser,
          pass: secretPass,
        },
      }),
    );
    const transientRes = await fetch(`${transientFailUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: validPayload,
    });
    expect(transientRes.status).toBe(503);
    assertNoSensitiveLeak(await transientRes.text());

    // 5. SMTP session timeout -> 503
    const smtpStalled = await startMockSmtpServer({
      stallOnStage: 'data-complete',
    });
    const timeoutUrl = await listenHttp(
      createContactHandler({
        smtp: {
          host: '127.0.0.1',
          port: smtpStalled.port,
          secure: false,
          requireTls: false,
          user: secretUser,
          pass: secretPass,
          timeoutMs: 80,
        },
      }),
    );
    const timeoutRes = await fetch(`${timeoutUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: validPayload,
    });
    expect(timeoutRes.status).toBe(503);
    assertNoSensitiveLeak(await timeoutRes.text());

    // Also verify server error logs never leaked credentials, internal host, or user message
    const loggedOutput = errorSpy.mock.calls.map((args) => args.join(' ')).join('\n');
    expect(loggedOutput).not.toContain(secretPass);
    expect(loggedOutput).not.toContain(secretUser);
    expect(loggedOutput).not.toContain(secretInternalHost);
    expect(loggedOutput).not.toContain('Confidential enterprise inquiry');
  });

  it('fails fast on CLI startup when SMTP_HOST is missing', async () => {
    const scriptPath = resolve(process.cwd(), 'server/contact.mjs');
    const result = await new Promise<{ code: number | null; stderr: string }>((resolvePromise) => {
      execFile(
        process.execPath,
        [scriptPath],
        {
          env: { PATH: process.env.PATH ?? '', SMTP_HOST: '   ' },
          timeout: 5000,
        },
        (error, _stdout, stderr) => {
          const exitCode =
            error && typeof (error as NodeJS.ErrnoException).code === 'number'
              ? ((error as unknown as { code: number }).code ?? 1)
              : error
                ? 1
                : 0;
          resolvePromise({ code: exitCode, stderr });
        },
      );
    });

    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('SMTP_HOST');
  });
});
