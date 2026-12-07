// Core logic for contact form modal (validation & submission API)

export type ContactTopic =
  | 'general'
  | 'live-demo'
  | 'enterprise'
  | 'company-automation'
  | 'legal';

export const CONTACT_TOPICS: Record<
  ContactTopic,
  { title: string; description: string }
> = {
  general: {
    title: 'Contact Asyncode',
    description:
      'Send us any general questions, partnership ideas or suggestions. We usually respond within 1 business day.'
  },
  'live-demo': {
    title: 'Request Live Demo',
    description:
      'Book a live demo session with Asyncode experts for technical, product or workflow presentation.'
  },
  enterprise: {
    title: 'Enterprise Plan Inquiry',
    description:
      'Contact us about the Enterprise Plan, custom needs, data residency, or advanced support.'
  },
  'company-automation': {
    title: 'Company-Wide Automation',
    description:
      'Let’s discuss your organization’s automation needs, pilot programs or workflows.'
  },
  legal: {
    title: 'Legal & Privacy',
    description:
      'Contact Asyncode regarding legal, compliance or privacy topics.'
  }
};

export const CONTACT_ENDPOINT: string =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_CONTACT_ENDPOINT) ||
  '/api/contact';

export const CONTACT_MESSAGE_MAX_LENGTH = 5000;
export const CONTACT_REQUEST_TIMEOUT_MS = 10000;

export interface ContactFormInput {
  email: string;
  message: string;
  topic: ContactTopic;
  page?: string; // Page route or context
}

export interface ContactFormValidationResult {
  email?: string;
  message?: string;
}

function isValidEmail(email: string): boolean {
  // Strict RFC2822 is too harsh, allow common emails (allow dots, hyphens, underscores, TLD at least 2+ chars)
  return /^[^\s@]+@[^\s@]+\.[\w-]{2,}$/.test(email);
}

export function validateContactForm(input: ContactFormInput): ContactFormValidationResult {
  const email = input.email.trim();
  const message = input.message.trim();
  let result: ContactFormValidationResult = {};

  if (!email) {
    result.email = 'Email is required.';
  } else if (!isValidEmail(email)) {
    result.email = 'Please enter a valid email address.';
  }

  if (!message) {
    result.message = 'Message is required.';
  } else if (message.length > CONTACT_MESSAGE_MAX_LENGTH) {
    result.message = `Message is too long (max ${CONTACT_MESSAGE_MAX_LENGTH} characters).`;
  }

  return result;
}

export interface SubmitContactOptions {
  endpoint?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function submitContactRequest(
  payload: ContactFormInput,
  options: SubmitContactOptions = {}
): Promise<{ ok: boolean }> {
  const endpoint = options.endpoint || CONTACT_ENDPOINT;
  const fetchFn = options.fetchImpl || fetch;
  const timeoutMs = options.timeoutMs || CONTACT_REQUEST_TIMEOUT_MS;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const timeout =
    controller && timeoutMs > 0
      ? setTimeout(() => controller.abort(), timeoutMs)
      : undefined;

  try {
    const fetchPromise = fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: payload.email.trim(),
        message: payload.message.trim(),
        topic: payload.topic,
        page: payload.page || ''
      }),
      signal: controller?.signal
    });
    // Always race with timeout if supported (for test enforcement)
    let res;
    if (typeof AbortController === 'undefined' || !controller) {
      res = await fetchPromise;
    } else {
      try {
        res = await fetchPromise;
      } catch (err: any) {
        if (
          (err && (err.name === 'AbortError' || err.code === 20)) ||
          (err instanceof Error && err.message.match(/aborted|abort/i))
        ) {
          return { ok: false };
        }
        throw err;
      }
    }
    if (res && res.ok) {
      return { ok: true };
    }
    return { ok: false };
  } catch (_) {
    return { ok: false };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}
