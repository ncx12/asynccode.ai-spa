import { randomBytes } from 'node:crypto';
import net from 'node:net';
import tls from 'node:tls';

const DEFAULT_SMTP_TIMEOUT_MS = 8000;
const DEFAULT_EHLO_HOST = 'asyncode.ai';
const HEADER_CONTROL_CHARS = /[\r\n\0]/;
const ENVELOPE_EMAIL_PATTERN = /^[^\s<>@,\r\n\0]+@[^\s<>@,\r\n\0]+$/;
const PRINTABLE_ASCII_PATTERN = /^[\x20-\x7e]*$/;
const MAX_RFC2047_CHUNK_BYTES = 45;

export class SmtpDeliveryError extends Error {
  /**
   * @param {string} message
   * @param {{ transient?: boolean; code?: string; responseCode?: number; cause?: unknown }} [options]
   */
  constructor(message, options = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = 'SmtpDeliveryError';
    this.transient = Boolean(options.transient);
    this.code = options.code ?? 'SMTP_ERROR';
    if (options.responseCode !== undefined) {
      this.responseCode = options.responseCode;
    }
  }
}

/**
 * Rejects any value containing CR, LF, or NUL to prevent SMTP header injection.
 *
 * @param {string} value
 * @param {string} fieldName
 * @returns {string}
 */
function assertSafeHeaderValue(value, fieldName) {
  if (typeof value !== 'string') {
    throw new SmtpDeliveryError(`Invalid ${fieldName} header value.`, {
      transient: false,
      code: 'SMTP_INVALID_HEADER',
    });
  }
  const trimmed = value.trim();
  if (!trimmed || HEADER_CONTROL_CHARS.test(trimmed)) {
    throw new SmtpDeliveryError(`Unsafe characters in ${fieldName} header.`, {
      transient: false,
      code: 'SMTP_INVALID_HEADER',
    });
  }
  return trimmed;
}

/**
 * Extracts and validates the bare email address for SMTP envelope commands
 * (`MAIL FROM` / `RCPT TO`) from either `user@example.com` or `Name <user@example.com>`.
 *
 * @param {string} value
 * @param {string} fieldName
 * @returns {{ header: string; envelope: string }}
 */
function parseAddress(value, fieldName) {
  const header = assertSafeHeaderValue(value, fieldName);
  const angleMatch = header.match(/<([^<>]+)>$/);
  const envelope = (angleMatch ? angleMatch[1] : header).trim();

  if (!ENVELOPE_EMAIL_PATTERN.test(envelope)) {
    throw new SmtpDeliveryError(`Invalid ${fieldName} email address.`, {
      transient: false,
      code: 'SMTP_INVALID_ADDRESS',
    });
  }

  return { header, envelope };
}

/**
 * Encodes a Subject header using RFC 2047 UTF-8 Base64 when non-ASCII characters are present.
 *
 * @param {string} subject
 * @returns {string}
 */
function encodeRfc2047Subject(subject) {
  const safe = assertSafeHeaderValue(subject, 'Subject');
  if (PRINTABLE_ASCII_PATTERN.test(safe)) {
    return safe;
  }

  const encodedWords = [];
  let chunk = '';
  let chunkBytes = 0;

  for (const char of safe) {
    const charBytes = Buffer.byteLength(char, 'utf8');
    if (chunkBytes > 0 && chunkBytes + charBytes > MAX_RFC2047_CHUNK_BYTES) {
      encodedWords.push(`=?UTF-8?B?${Buffer.from(chunk, 'utf8').toString('base64')}?=`);
      chunk = '';
      chunkBytes = 0;
    }
    chunk += char;
    chunkBytes += charBytes;
  }

  if (chunk.length > 0) {
    encodedWords.push(`=?UTF-8?B?${Buffer.from(chunk, 'utf8').toString('base64')}?=`);
  }

  return encodedWords.join('\r\n ');
}

/**
 * Normalizes line endings to CRLF and applies RFC 5321 §4.5.2 dot-stuffing.
 *
 * @param {string} body
 * @returns {string}
 */
function dotStuffBody(body) {
  const normalized = String(body ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return normalized
    .split('\n')
    .map((line) => (line.startsWith('.') ? `.${line}` : line))
    .join('\r\n');
}

/**
 * Builds an RFC 5322 compliant message payload with dot-stuffed body and terminator.
 *
 * @param {{ from: { header: string; envelope: string }; to: { header: string; envelope: string }; replyTo: { header: string; envelope: string } | null; subject: string; text: string }} message
 * @param {string} domain
 * @returns {string}
 */
function buildRawMessage(message, domain) {
  const messageId = `<${randomBytes(16).toString('hex')}@${domain}>`;
  const headers = [
    `From: ${message.from.header}`,
    `To: ${message.to.header}`,
  ];

  if (message.replyTo) {
    headers.push(`Reply-To: ${message.replyTo.header}`);
  }

  headers.push(
    `Subject: ${encodeRfc2047Subject(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${messageId}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
  );

  return `${headers.join('\r\n')}\r\n\r\n${dotStuffBody(message.text)}\r\n.\r\n`;
}

/**
 * Parses EHLO capability lines into a normalized map.
 *
 * @param {string[]} lines
 * @returns {{ starttls: boolean; authMechanisms: Set<string> }}
 */
function parseEhloCapabilities(lines) {
  let starttls = false;
  const authMechanisms = new Set();

  for (let i = 1; i < lines.length; i += 1) {
    const capability = lines[i].trim().toUpperCase();
    if (capability === 'STARTTLS') {
      starttls = true;
    } else if (capability.startsWith('AUTH ') || capability.startsWith('AUTH=')) {
      const mechanisms = capability
        .slice(5)
        .split(/[\s,]+/)
        .filter(Boolean);
      for (const mech of mechanisms) {
        authMechanisms.add(mech);
      }
    }
  }

  return { starttls, authMechanisms };
}

/**
 * Creates a buffered SMTP multiline response reader bound to a socket.
 * Supports swapping the underlying socket during STARTTLS upgrade.
 */
class SmtpConnection {
  /**
   * @param {net.Socket | tls.TLSSocket} socket
   */
  constructor(socket) {
    this.socket = socket;
    this.buffer = '';
    /** @type {string[]} */
    this.queuedLines = [];
    /** @type {{ resolve: (res: { code: number; lines: string[] }) => void; reject: (err: Error) => void } | null} */
    this.pending = null;
    /** @type {Error | null} */
    this.terminalError = null;
    /** @type {number | null} */
    this.currentCode = null;
    /** @type {string[]} */
    this.currentLines = [];

    /** @type {net.Socket | tls.TLSSocket | null} */
    this.upgradingSocket = null;

    this.onData = this.handleData.bind(this);
    this.onError = this.handleError.bind(this);
    this.onClose = this.handleClose.bind(this);
    this.attach(socket);
  }

  /**
   * @param {net.Socket | tls.TLSSocket} socket
   */
  attach(socket) {
    this.socket = socket;
    socket.on('data', this.onData);
    socket.on('error', this.onError);
    socket.on('close', this.onClose);
  }

  detach() {
    this.socket.off('data', this.onData);
    this.socket.off('error', this.onError);
    this.socket.off('close', this.onClose);
  }

  /**
   * @param {Buffer | string} chunk
   */
  handleData(chunk) {
    this.buffer += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    let newlineIndex = this.buffer.indexOf('\n');
    while (newlineIndex !== -1) {
      const rawLine = this.buffer.slice(0, newlineIndex).replace(/\r$/, '');
      this.buffer = this.buffer.slice(newlineIndex + 1);
      this.queuedLines.push(rawLine);
      newlineIndex = this.buffer.indexOf('\n');
    }
    this.drainPending();
  }

  /**
   * @param {Error} err
   */
  handleError(err) {
    this.fail(
      new SmtpDeliveryError('SMTP connection error.', {
        transient: false,
        code: 'SMTP_CONNECTION_ERROR',
        cause: err,
      }),
    );
  }

  handleClose() {
    this.fail(
      new SmtpDeliveryError('SMTP connection closed unexpectedly.', {
        transient: false,
        code: 'SMTP_CONNECTION_CLOSED',
      }),
    );
  }

  /**
   * @param {Error} err
   */
  fail(err) {
    if (!this.terminalError) {
      this.terminalError = err;
    }
    if (this.pending) {
      const { reject } = this.pending;
      this.pending = null;
      reject(this.terminalError);
    }
  }

  drainPending() {
    if (!this.pending) return;

    while (this.queuedLines.length > 0) {
      const line = this.queuedLines.shift();
      if (line === undefined) break;

      const match = line.match(/^(\d{3})([ -]?)(.*)$/);
      if (!match) {
        const { reject } = this.pending;
        this.pending = null;
        reject(
          new SmtpDeliveryError('Malformed SMTP server response.', {
            transient: false,
            code: 'SMTP_PROTOCOL_ERROR',
          }),
        );
        return;
      }

      const code = Number(match[1]);
      const separator = match[2];
      const text = match[3];

      if (this.currentCode === null) {
        this.currentCode = code;
      }
      this.currentLines.push(text);

      if (separator !== '-') {
        const response = { code, lines: this.currentLines };
        this.currentCode = null;
        this.currentLines = [];
        const { resolve } = this.pending;
        this.pending = null;
        resolve(response);
        return;
      }
    }
  }

  /**
   * @returns {Promise<{ code: number; lines: string[] }>}
   */
  readResponse() {
    if (this.terminalError) {
      return Promise.reject(this.terminalError);
    }
    return new Promise((resolve, reject) => {
      this.pending = { resolve, reject };
      this.drainPending();
    });
  }

  /**
   * @param {string} data
   * @returns {Promise<void>}
   */
  write(data) {
    if (this.terminalError) {
      return Promise.reject(this.terminalError);
    }
    return new Promise((resolve, reject) => {
      this.socket.write(data, 'utf8', (err) => {
        if (err) {
          reject(
            new SmtpDeliveryError('Failed to write to SMTP socket.', {
              transient: false,
              code: 'SMTP_WRITE_ERROR',
              cause: err,
            }),
          );
          return;
        }
        resolve();
      });
    });
  }

  /**
   * @param {string} command
   * @returns {Promise<{ code: number; lines: string[] }>}
   */
  async sendCommand(command) {
    await this.write(`${command}\r\n`);
    return this.readResponse();
  }

  /**
   * @param {tls.ConnectionOptions} tlsOptions
   * @returns {Promise<void>}
   */
  async upgradeToTls(tlsOptions) {
    const plainSocket = this.socket;
    this.detach();
    this.buffer = '';
    this.queuedLines = [];
    this.currentCode = null;
    this.currentLines = [];

    await new Promise((resolve, reject) => {
      const tlsSocket = tls.connect({ ...tlsOptions, socket: plainSocket });
      this.upgradingSocket = tlsSocket;

      const onSecureConnect = () => {
        tlsSocket.off('error', onError);
        tlsSocket.off('close', onClose);
        this.upgradingSocket = null;
        this.attach(tlsSocket);
        resolve();
      };
      const onError = (err) => {
        tlsSocket.off('secureConnect', onSecureConnect);
        tlsSocket.off('close', onClose);
        this.upgradingSocket = null;
        reject(
          new SmtpDeliveryError('SMTP STARTTLS handshake failed.', {
            transient: false,
            code: 'SMTP_TLS_ERROR',
            cause: err,
          }),
        );
      };
      const onClose = () => {
        tlsSocket.off('secureConnect', onSecureConnect);
        tlsSocket.off('error', onError);
        this.upgradingSocket = null;
        reject(
          new SmtpDeliveryError('SMTP connection closed during STARTTLS.', {
            transient: false,
            code: 'SMTP_TLS_CLOSED',
          }),
        );
      };

      tlsSocket.once('secureConnect', onSecureConnect);
      tlsSocket.once('error', onError);
      tlsSocket.once('close', onClose);
    });
  }

  destroy() {
    this.detach();
    if (this.upgradingSocket && !this.upgradingSocket.destroyed) {
      this.upgradingSocket.destroy();
    }
    if (!this.socket.destroyed) {
      this.socket.destroy();
    }
  }
}

/**
 * Validates that the SMTP response code is in the expected list.
 * Classifies 4xx responses as transient and 5xx / unexpected codes as permanent.
 *
 * @param {{ code: number; lines: string[] }} response
 * @param {number[]} expectedCodes
 * @param {string} stage
 */
function assertResponseCode(response, expectedCodes, stage) {
  if (expectedCodes.includes(response.code)) {
    return;
  }
  const transient = response.code >= 400 && response.code < 500;
  throw new SmtpDeliveryError(`SMTP ${stage} rejected with status ${response.code}.`, {
    transient,
    code: 'SMTP_RESPONSE_ERROR',
    responseCode: response.code,
  });
}

/**
 * Opens the initial TCP or SMTPS socket and waits until connected.
 *
 * @param {{ host: string; port: number; secure: boolean; servername: string; rejectUnauthorized: boolean }} options
 * @param {(socket: net.Socket | tls.TLSSocket) => void} [onSocket]
 * @returns {Promise<net.Socket | tls.TLSSocket>}
 */
function openSocket(options, onSocket) {
  return new Promise((resolve, reject) => {
    const socket = options.secure
      ? tls.connect({
          host: options.host,
          port: options.port,
          servername: options.servername,
          rejectUnauthorized: options.rejectUnauthorized,
        })
      : net.connect({
          host: options.host,
          port: options.port,
        });

    onSocket?.(socket);

    const connectEvent = options.secure ? 'secureConnect' : 'connect';

    const onConnect = () => {
      socket.off('error', onError);
      socket.off('close', onClose);
      resolve(socket);
    };
    const onError = (err) => {
      socket.off(connectEvent, onConnect);
      socket.off('close', onClose);
      socket.destroy();
      reject(
        new SmtpDeliveryError('Unable to connect to SMTP server.', {
          transient: false,
          code: 'SMTP_CONNECT_ERROR',
          cause: err,
        }),
      );
    };
    const onClose = () => {
      socket.off(connectEvent, onConnect);
      socket.off('error', onError);
      reject(
        new SmtpDeliveryError('SMTP connection closed before ready.', {
          transient: false,
          code: 'SMTP_CONNECT_CLOSED',
        }),
      );
    };

    socket.once(connectEvent, onConnect);
    socket.once('error', onError);
    socket.once('close', onClose);
  });
}

/**
 * Authenticates via AUTH PLAIN (preferred) with fallback to AUTH LOGIN.
 *
 * @param {SmtpConnection} conn
 * @param {string} user
 * @param {string} pass
 * @param {Set<string>} authMechanisms
 */
async function authenticate(conn, user, pass, authMechanisms) {
  const tryPlain = authMechanisms.size === 0 || authMechanisms.has('PLAIN');
  const allowLogin = authMechanisms.size === 0 || authMechanisms.has('LOGIN');

  if (tryPlain) {
    const credentials = Buffer.from(`\0${user}\0${pass}`, 'utf8').toString('base64');
    const response = await conn.sendCommand(`AUTH PLAIN ${credentials}`);
    if (response.code === 235) {
      return;
    }
    if (response.code !== 504 || !allowLogin) {
      assertResponseCode(response, [235], 'AUTH PLAIN');
    }
  }

  if (allowLogin) {
    const init = await conn.sendCommand('AUTH LOGIN');
    assertResponseCode(init, [334], 'AUTH LOGIN');

    const userRes = await conn.sendCommand(Buffer.from(user, 'utf8').toString('base64'));
    assertResponseCode(userRes, [334], 'AUTH LOGIN user');

    const passRes = await conn.sendCommand(Buffer.from(pass, 'utf8').toString('base64'));
    assertResponseCode(passRes, [235], 'AUTH LOGIN password');
    return;
  }

  throw new SmtpDeliveryError('SMTP server does not support AUTH PLAIN or AUTH LOGIN.', {
    transient: false,
    code: 'SMTP_AUTH_UNSUPPORTED',
  });
}

/**
 * Sends a plain-text UTF-8 email over SMTP (SMTPS, STARTTLS, or plain TCP).
 *
 * @param {{
 *   host: string;
 *   port?: number;
 *   secure?: boolean;
 *   requireTls?: boolean;
 *   ignoreTls?: boolean;
 *   user?: string;
 *   pass?: string;
 *   timeoutMs?: number;
 *   ehloHost?: string;
 *   servername?: string;
 *   rejectUnauthorized?: boolean;
 * }} config
 * @param {{
 *   from: string;
 *   to: string;
 *   replyTo?: string;
 *   subject: string;
 *   text: string;
 * }} message
 * @returns {Promise<void>}
 */
export async function sendSmtpMail(config, message) {
  if (!config || typeof config.host !== 'string' || !config.host.trim()) {
    throw new SmtpDeliveryError('SMTP host is not configured.', {
      transient: true,
      code: 'SMTP_NOT_CONFIGURED',
    });
  }

  const host = config.host.trim();
  const secure = config.secure ?? config.port === 465;
  const port = config.port ?? (secure ? 465 : 587);
  const requireTls = config.requireTls ?? (!secure && port === 587);
  const ignoreTls = Boolean(config.ignoreTls);
  const timeoutMs =
    typeof config.timeoutMs === 'number' && Number.isFinite(config.timeoutMs) && config.timeoutMs > 0
      ? config.timeoutMs
      : DEFAULT_SMTP_TIMEOUT_MS;
  const servername = config.servername ?? host;
  const rejectUnauthorized = config.rejectUnauthorized ?? true;

  const from = parseAddress(message?.from, 'From');
  const to = parseAddress(message?.to, 'To');
  const replyTo = message?.replyTo ? parseAddress(message.replyTo, 'Reply-To') : null;
  const subject = assertSafeHeaderValue(message?.subject, 'Subject');
  const text = typeof message?.text === 'string' ? message.text : '';

  const fromDomain = from.envelope.split('@')[1] || DEFAULT_EHLO_HOST;
  const ehloHost = assertSafeHeaderValue(config.ehloHost ?? fromDomain, 'EHLO');
  if (/\s/.test(ehloHost)) {
    throw new SmtpDeliveryError('Invalid EHLO hostname.', {
      transient: false,
      code: 'SMTP_INVALID_CONFIG',
    });
  }

  const rawPayload = buildRawMessage({ from, to, replyTo, subject, text }, fromDomain);

  /** @type {SmtpConnection | null} */
  let conn = null;
  /** @type {net.Socket | tls.TLSSocket | null} */
  let activeSocket = null;
  /** @type {ReturnType<typeof setTimeout> | null} */
  let timer = null;

  const sessionPromise = (async () => {
    activeSocket = await openSocket(
      { host, port, secure, servername, rejectUnauthorized },
      (socket) => {
        activeSocket = socket;
      },
    );
    conn = new SmtpConnection(activeSocket);

    const greeting = await conn.readResponse();
    assertResponseCode(greeting, [220], 'greeting');

    let ehlo = await conn.sendCommand(`EHLO ${ehloHost}`);
    let capabilities = { starttls: false, authMechanisms: new Set() };

    if (ehlo.code === 250) {
      capabilities = parseEhloCapabilities(ehlo.lines);
    } else if ((ehlo.code === 500 || ehlo.code === 502) && !requireTls) {
      const helo = await conn.sendCommand(`HELO ${ehloHost}`);
      assertResponseCode(helo, [250], 'HELO');
    } else {
      assertResponseCode(ehlo, [250], 'EHLO');
    }

    if (!secure) {
      if (capabilities.starttls && !ignoreTls) {
        const starttlsRes = await conn.sendCommand('STARTTLS');
        assertResponseCode(starttlsRes, [220], 'STARTTLS');

        await conn.upgradeToTls({ servername, rejectUnauthorized });
        activeSocket = conn.socket;

        ehlo = await conn.sendCommand(`EHLO ${ehloHost}`);
        assertResponseCode(ehlo, [250], 'EHLO after STARTTLS');
        capabilities = parseEhloCapabilities(ehlo.lines);
      } else if (requireTls) {
        throw new SmtpDeliveryError('SMTP server does not support STARTTLS.', {
          transient: false,
          code: 'SMTP_TLS_REQUIRED',
        });
      }
    }

    if (config.user !== undefined && config.user !== '' && config.pass !== undefined) {
      await authenticate(conn, String(config.user), String(config.pass), capabilities.authMechanisms);
    }

    const mailFrom = await conn.sendCommand(`MAIL FROM:<${from.envelope}>`);
    assertResponseCode(mailFrom, [250], 'MAIL FROM');

    const rcptTo = await conn.sendCommand(`RCPT TO:<${to.envelope}>`);
    assertResponseCode(rcptTo, [250, 251], 'RCPT TO');

    const dataCmd = await conn.sendCommand('DATA');
    assertResponseCode(dataCmd, [354], 'DATA');

    await conn.write(rawPayload);
    const dataRes = await conn.readResponse();
    assertResponseCode(dataRes, [250], 'DATA completion');

    try {
      await conn.sendCommand('QUIT');
    } catch {
      // Ignore errors on QUIT after message acceptance (250).
    }
  })();

  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const timeoutError = new SmtpDeliveryError('SMTP session timed out.', {
        transient: true,
        code: 'SMTP_TIMEOUT',
      });
      if (conn) {
        conn.fail(timeoutError);
        conn.destroy();
      } else if (activeSocket && !activeSocket.destroyed) {
        activeSocket.destroy();
      }
      reject(timeoutError);
    }, timeoutMs);
  });

  try {
    await Promise.race([sessionPromise, timeoutPromise]);
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
    if (conn) {
      conn.destroy();
    } else if (activeSocket && !activeSocket.destroyed) {
      activeSocket.destroy();
    }
    // Prevent unhandled rejection if sessionPromise settles after timeout won the race.
    sessionPromise.catch(() => {});
  }
}
