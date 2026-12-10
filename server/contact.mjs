import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { sendSmtpMail, SmtpDeliveryError } from './contact-smtp.mjs';

const CONTACT_PATH = '/api/contact';
const DEFAULT_PORT = 8788;
const DEFAULT_CONTACT_TO = 'hello@asyncode.ai';
const DEFAULT_CONTACT_FROM = 'no-reply@asyncode.ai';
const DEFAULT_MAX_BODY_BYTES = 16384;
const DEFAULT_RATE_LIMIT_MAX = 5;
const DEFAULT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_RATE_LIMIT_MAX_ENTRIES = 10000;
const DEFAULT_SMTP_TIMEOUT_MS = 8000;

const EMAIL_MAX_LENGTH = 254;
const MESSAGE_MAX_LENGTH = 5000;
const PAGE_MAX_LENGTH = 500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[\w-]{2,}$/;
const CONTROL_CHARS_PATTERN = /[\r\n\0]/;
const JSON_CONTENT_TYPE_PATTERN = /^application\/json(?:\s*;|$)/i;

export const CONTACT_TOPIC_LABELS = Object.freeze({
  general: 'Contact us',
  'live-demo': 'Book a live demo',
  enterprise: 'Enterprise plan',
  'company-automation': 'Company-wide automation',
  legal: 'Legal & privacy',
});

class PayloadTooLargeError extends Error {
  constructor() {
    super('Payload too large.');
    this.name = 'PayloadTooLargeError';
  }
}

class RequestBodyReadError extends Error {
  constructor() {
    super('Unable to read request body.');
    this.name = 'RequestBodyReadError';
  }
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * @param {unknown} value
 * @param {number} fallback
 * @returns {number}
 */
function normalizePositiveInt(value, fallback) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Math.floor(value);
  }
  return fallback;
}

/**
 * @param {string | undefined} value
 * @returns {number | undefined}
 */
function parseEnvPositiveInt(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

/**
 * @param {string | undefined} value
 * @returns {boolean | undefined}
 */
function parseEnvBoolean(value) {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  return undefined;
}

/**
 * Validates and normalizes the POST /api/contact JSON payload.
 *
 * @param {unknown} payload
 * @returns {
 *   | { ok: true; data: { email: string; message: string; topic: keyof typeof CONTACT_TOPIC_LABELS; page: string } }
 *   | { ok: false; fields: Record<string, string> }
 * }
 */
export function validateContactPayload(payload) {
  if (!isPlainObject(payload)) {
    return {
      ok: false,
      fields: { payload: 'Request body must be a JSON object.' },
    };
  }

  /** @type {Record<string, string>} */
  const fields = {};

  let normalizedEmail = '';
  if (typeof payload.email !== 'string') {
    fields.email = 'Email is required.';
  } else if (CONTROL_CHARS_PATTERN.test(payload.email)) {
    fields.email = 'Please enter a valid email address.';
  } else {
    normalizedEmail = payload.email.trim();
    if (!normalizedEmail) {
      fields.email = 'Email is required.';
    } else if (normalizedEmail.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(normalizedEmail)) {
      fields.email = 'Please enter a valid email address.';
    }
  }

  let normalizedMessage = '';
  if (typeof payload.message !== 'string') {
    fields.message = 'Message is required.';
  } else {
    normalizedMessage = payload.message.trim();
    if (!normalizedMessage) {
      fields.message = 'Message is required.';
    } else if (normalizedMessage.length > MESSAGE_MAX_LENGTH) {
      fields.message = `Message is too long (max ${MESSAGE_MAX_LENGTH} characters).`;
    }
  }

  /** @type {keyof typeof CONTACT_TOPIC_LABELS | ''} */
  let normalizedTopic = '';
  if (typeof payload.topic !== 'string' || !Object.hasOwn(CONTACT_TOPIC_LABELS, payload.topic)) {
    fields.topic = 'Please select a valid topic.';
  } else {
    normalizedTopic = /** @type {keyof typeof CONTACT_TOPIC_LABELS} */ (payload.topic);
  }

  let normalizedPage = '';
  if (payload.page !== undefined && payload.page !== null) {
    if (typeof payload.page !== 'string' || CONTROL_CHARS_PATTERN.test(payload.page)) {
      fields.page = 'Invalid page value.';
    } else {
      normalizedPage = payload.page.trim();
      if (normalizedPage.length > PAGE_MAX_LENGTH) {
        fields.page = `Page value is too long (max ${PAGE_MAX_LENGTH} characters).`;
      }
    }
  }

  if (Object.keys(fields).length > 0) {
    return { ok: false, fields };
  }

  return {
    ok: true,
    data: {
      email: normalizedEmail,
      message: normalizedMessage,
      topic: /** @type {keyof typeof CONTACT_TOPIC_LABELS} */ (normalizedTopic),
      page: normalizedPage,
    },
  };
}

/**
 * @param {string} address
 * @returns {boolean}
 */
function isLoopbackAddress(address) {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';
}

/**
 * @param {string | string[] | undefined} headerValue
 * @returns {string}
 */
function readFirstHeaderValue(headerValue) {
  if (typeof headerValue === 'string') return headerValue.trim();
  if (Array.isArray(headerValue) && headerValue.length > 0) return String(headerValue[0]).trim();
  return '';
}

/**
 * Resolves the client IP address for rate limiting.
 * Proxy headers (`X-Real-IP`, `X-Forwarded-For`) are honored only when `trustProxy` is enabled
 * and the direct socket peer is a loopback address.
 *
 * @param {import('node:http').IncomingMessage} request
 * @param {boolean} trustProxy
 * @returns {string}
 */
function resolveClientIp(request, trustProxy) {
  const remoteAddress = request.socket?.remoteAddress || '';

  if (trustProxy && isLoopbackAddress(remoteAddress)) {
    const realIp = readFirstHeaderValue(request.headers['x-real-ip']);
    if (realIp) return realIp;

    const forwardedFor = readFirstHeaderValue(request.headers['x-forwarded-for']);
    if (forwardedFor) {
      const firstHop = forwardedFor.split(',')[0]?.trim();
      if (firstHop) return firstHop;
    }
  }

  return remoteAddress || 'unknown';
}

/**
 * Creates a bounded in-memory fixed-window rate limiter keyed by IP address.
 *
 * @param {{ max: number; windowMs: number; maxEntries: number; now: () => number }} config
 */
function createRateLimiter(config) {
  /** @type {Map<string, { count: number; resetAt: number }>} */
  const store = new Map();

  /**
   * @param {number} currentTime
   */
  function pruneExpired(currentTime) {
    for (const [key, entry] of store) {
      if (entry.resetAt <= currentTime) {
        store.delete(key);
      }
    }
  }

  /**
   * @param {string} ip
   * @returns {{ allowed: true } | { allowed: false; retryAfterSeconds: number }}
   */
  function check(ip) {
    const currentTime = config.now();
    const existing = store.get(ip);

    if (existing && existing.resetAt > currentTime) {
      if (existing.count >= config.max) {
        const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - currentTime) / 1000));
        return { allowed: false, retryAfterSeconds };
      }
      existing.count += 1;
      return { allowed: true };
    }

    if (existing) {
      store.delete(ip);
    }

    if (store.size >= config.maxEntries) {
      pruneExpired(currentTime);
    }

    while (store.size >= config.maxEntries) {
      const oldestKey = store.keys().next().value;
      if (oldestKey === undefined) break;
      store.delete(oldestKey);
    }

    store.set(ip, {
      count: 1,
      resetAt: currentTime + config.windowMs,
    });
    return { allowed: true };
  }

  return { check };
}

/**
 * Reads the request body as UTF-8 while enforcing a strict byte limit.
 *
 * @param {import('node:http').IncomingMessage} request
 * @param {number} maxBodyBytes
 * @returns {Promise<string>}
 */
function readRequestBody(request, maxBodyBytes) {
  const contentLengthHeader = readFirstHeaderValue(request.headers['content-length']);
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBodyBytes) {
      request.resume();
      return Promise.reject(new PayloadTooLargeError());
    }
  }

  return new Promise((resolve, reject) => {
    /** @type {Buffer[]} */
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const cleanup = () => {
      request.off('data', onData);
      request.off('end', onEnd);
      request.off('error', onError);
      request.off('aborted', onAborted);
    };

    /** @param {Buffer | string} chunk */
    const onData = (chunk) => {
      if (settled) return;
      const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk;
      totalBytes += buf.length;
      if (totalBytes > maxBodyBytes) {
        settled = true;
        chunks.length = 0;
        cleanup();
        request.resume();
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(buf);
    };

    const onEnd = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(Buffer.concat(chunks, totalBytes).toString('utf8'));
    };

    const onError = () => {
      if (settled) return;
      settled = true;
      chunks.length = 0;
      cleanup();
      reject(new RequestBodyReadError());
    };

    const onAborted = () => {
      if (settled) return;
      settled = true;
      chunks.length = 0;
      cleanup();
      reject(new RequestBodyReadError());
    };

    request.on('data', onData);
    request.on('end', onEnd);
    request.on('error', onError);
    request.on('aborted', onAborted);
  });
}

/**
 * @param {import('node:http').ServerResponse} response
 * @param {number} statusCode
 * @param {Record<string, unknown>} body
 * @param {Record<string, string>} [extraHeaders]
 */
function sendJson(response, statusCode, body, extraHeaders = {}) {
  if (response.writableEnded) return;
  const payload = JSON.stringify(body);
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  response.end(payload);
}

/**
 * @param {{ email: string; message: string; topic: keyof typeof CONTACT_TOPIC_LABELS; page: string }} data
 * @param {string} topicLabel
 * @param {string} timestampIso
 * @returns {string}
 */
function formatEmailBody(data, topicLabel, timestampIso) {
  const lines = [
    'New contact form submission from asyncode.ai',
    '',
    `From: ${data.email}`,
    `Topic: ${topicLabel} (${data.topic})`,
  ];

  if (data.page) {
    lines.push(`Page: ${data.page}`);
  }

  lines.push(`Submitted at (UTC): ${timestampIso}`, '', 'Message:', data.message);
  return lines.join('\n');
}

/**
 * @param {unknown} err
 * @returns {number}
 */
function mapDeliveryErrorToStatus(err) {
  if (err instanceof SmtpDeliveryError) {
    return err.transient ? 503 : 502;
  }
  if (err && typeof err === 'object' && 'transient' in err && Boolean(err.transient)) {
    return 503;
  }
  return 502;
}

/**
 * Logs only non-sensitive metadata about a delivery failure (never host, credentials, or user text).
 *
 * @param {unknown} err
 */
function logDeliveryError(err) {
  if (err instanceof SmtpDeliveryError) {
    const code = err.code ?? 'SMTP_ERROR';
    const responseCode = err.responseCode !== undefined ? ` responseCode=${err.responseCode}` : '';
    console.error(`[contact] Email delivery failed: code=${code}${responseCode} transient=${err.transient}`);
    return;
  }
  const name = err instanceof Error ? err.name : 'UnknownError';
  console.error(`[contact] Email delivery failed: error=${name}`);
}

/**
 * Creates the HTTP request listener for `POST /api/contact`.
 *
 * @param {{
 *   to?: string;
 *   from?: string;
 *   smtp?: {
 *     host: string;
 *     port?: number;
 *     secure?: boolean;
 *     requireTls?: boolean;
 *     ignoreTls?: boolean;
 *     user?: string;
 *     pass?: string;
 *     timeoutMs?: number;
 *     ehloHost?: string;
 *     servername?: string;
 *     rejectUnauthorized?: boolean;
 *   };
 *   sendMail?: (message: { from: string; to: string; replyTo: string; subject: string; text: string }) => Promise<void>;
 *   maxBodyBytes?: number;
 *   rateLimitMax?: number;
 *   rateLimitWindowMs?: number;
 *   rateLimitMaxEntries?: number;
 *   trustProxy?: boolean;
 *   now?: () => number;
 * }} [options]
 * @returns {import('node:http').RequestListener}
 */
export function createContactHandler(options = {}) {
  const to = (typeof options.to === 'string' && options.to.trim()) || DEFAULT_CONTACT_TO;
  const from =
    (typeof options.from === 'string' && options.from.trim()) ||
    (typeof options.smtp?.user === 'string' && options.smtp.user.trim()) ||
    DEFAULT_CONTACT_FROM;
  const maxBodyBytes = normalizePositiveInt(options.maxBodyBytes, DEFAULT_MAX_BODY_BYTES);
  const rateLimitMax = normalizePositiveInt(options.rateLimitMax, DEFAULT_RATE_LIMIT_MAX);
  const rateLimitWindowMs = normalizePositiveInt(
    options.rateLimitWindowMs,
    DEFAULT_RATE_LIMIT_WINDOW_MS,
  );
  const rateLimitMaxEntries = normalizePositiveInt(
    options.rateLimitMaxEntries,
    DEFAULT_RATE_LIMIT_MAX_ENTRIES,
  );
  const trustProxy = options.trustProxy ?? true;
  const now = typeof options.now === 'function' ? options.now : () => Date.now();

  const smtpConfig = options.smtp;
  const hasSmtpTransport =
    Boolean(smtpConfig) && typeof smtpConfig?.host === 'string' && smtpConfig.host.trim().length > 0;
  const deliver =
    typeof options.sendMail === 'function'
      ? options.sendMail
      : hasSmtpTransport
        ? (/** @type {{ from: string; to: string; replyTo: string; subject: string; text: string }} */ mail) =>
            sendSmtpMail(/** @type {NonNullable<typeof smtpConfig>} */ (smtpConfig), mail)
        : null;

  const rateLimiter = createRateLimiter({
    max: rateLimitMax,
    windowMs: rateLimitWindowMs,
    maxEntries: rateLimitMaxEntries,
    now,
  });

  return async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');

    const pathname = (request.url ?? '').split('?')[0];
    if (pathname !== CONTACT_PATH) {
      sendJson(response, 404, { ok: false, error: 'Not found.' });
      return;
    }

    if (request.method !== 'POST') {
      sendJson(response, 405, { ok: false, error: 'Method not allowed.' }, { Allow: 'POST' });
      return;
    }

    const clientIp = resolveClientIp(request, trustProxy);
    const rateCheck = rateLimiter.check(clientIp);
    if (!rateCheck.allowed) {
      sendJson(
        response,
        429,
        { ok: false, error: 'Too many requests. Please try again later.' },
        { 'Retry-After': String(rateCheck.retryAfterSeconds) },
      );
      return;
    }

    const contentType = readFirstHeaderValue(request.headers['content-type']);
    if (!JSON_CONTENT_TYPE_PATTERN.test(contentType)) {
      sendJson(response, 400, { ok: false, error: 'Content-Type must be application/json.' });
      return;
    }

    let rawBody = '';
    try {
      rawBody = await readRequestBody(request, maxBodyBytes);
    } catch (err) {
      if (err instanceof PayloadTooLargeError) {
        sendJson(response, 413, { ok: false, error: 'Payload too large.' }, { Connection: 'close' });
        return;
      }
      sendJson(response, 400, { ok: false, error: 'Invalid request body.' });
      return;
    }

    /** @type {unknown} */
    let parsedBody;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      sendJson(response, 400, { ok: false, error: 'Invalid JSON payload.' });
      return;
    }

    if (!isPlainObject(parsedBody)) {
      sendJson(response, 400, { ok: false, error: 'Invalid JSON payload.' });
      return;
    }

    const validation = validateContactPayload(parsedBody);
    if (!validation.ok) {
      sendJson(response, 400, {
        ok: false,
        error: 'Validation failed.',
        fields: validation.fields,
      });
      return;
    }

    if (!deliver) {
      sendJson(response, 503, { ok: false, error: 'Unable to send message right now.' });
      return;
    }

    const { data } = validation;
    const topicLabel = CONTACT_TOPIC_LABELS[data.topic];
    const subject = `[asyncode.ai] ${topicLabel} (${data.topic})`;
    const timestampIso = new Date(now()).toISOString();
    const text = formatEmailBody(data, topicLabel, timestampIso);

    try {
      await deliver({
        from,
        to,
        replyTo: data.email,
        subject,
        text,
      });
    } catch (err) {
      logDeliveryError(err);
      sendJson(response, mapDeliveryErrorToStatus(err), {
        ok: false,
        error: 'Unable to send message right now.',
      });
      return;
    }

    sendJson(response, 200, { ok: true });
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {
    PORT,
    CONTACT_TO = DEFAULT_CONTACT_TO,
    CONTACT_FROM,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_REQUIRE_TLS,
    SMTP_USER,
    SMTP_PASS,
    CONTACT_SMTP_TIMEOUT_MS,
    CONTACT_MAX_BODY_BYTES,
    CONTACT_RATE_LIMIT_MAX,
    CONTACT_RATE_LIMIT_WINDOW_MS,
    CONTACT_TRUST_PROXY,
  } = process.env;

  if (!SMTP_HOST || !SMTP_HOST.trim()) {
    throw new Error('Set SMTP_HOST to the SMTP server hostname.');
  }

  const port = parseEnvPositiveInt(PORT) ?? DEFAULT_PORT;
  const handler = createContactHandler({
    to: CONTACT_TO,
    from: CONTACT_FROM,
    smtp: {
      host: SMTP_HOST.trim(),
      port: parseEnvPositiveInt(SMTP_PORT),
      secure: parseEnvBoolean(SMTP_SECURE),
      requireTls: parseEnvBoolean(SMTP_REQUIRE_TLS),
      user: SMTP_USER,
      pass: SMTP_PASS,
      timeoutMs: parseEnvPositiveInt(CONTACT_SMTP_TIMEOUT_MS) ?? DEFAULT_SMTP_TIMEOUT_MS,
    },
    maxBodyBytes: parseEnvPositiveInt(CONTACT_MAX_BODY_BYTES),
    rateLimitMax: parseEnvPositiveInt(CONTACT_RATE_LIMIT_MAX),
    rateLimitWindowMs: parseEnvPositiveInt(CONTACT_RATE_LIMIT_WINDOW_MS),
    trustProxy: parseEnvBoolean(CONTACT_TRUST_PROXY) ?? true,
  });

  createServer(handler).listen(port, '127.0.0.1');
}
