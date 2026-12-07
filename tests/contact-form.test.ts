import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  validateContactForm,
  submitContactRequest,
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_ENDPOINT,
  ContactTopic
} from '../src/lib/contactForm';

function validInput(overrides: Partial<{ email: string; message: string; topic: ContactTopic; page?: string }> = {}) {
  return {
    email: 'alice@example.com',
    message: 'Hello world!',
    topic: 'general' as ContactTopic,
    ...overrides
  };
}

describe('validateContactForm', () => {
  it('validates required fields', () => {
    expect(validateContactForm({ email: '', message: '', topic: 'general' })).toEqual({
      email: 'Email is required.',
      message: 'Message is required.'
    });
  });

  it('trims whitespace and validates emptiness', () => {
    expect(validateContactForm({ email: '   ', message: '   ', topic: 'general' })).toEqual({
      email: 'Email is required.',
      message: 'Message is required.'
    });
  });

  it('validates bad email format', () => {
    expect(validateContactForm({ email: 'not-an-email', message: 'x', topic: 'general' })).toEqual({
      email: 'Please enter a valid email address.'
    });
    expect(validateContactForm({ email: 'alice@', message: 'x', topic: 'general' })).toEqual({
      email: 'Please enter a valid email address.'
    });
  });

  it('validates max message length', () => {
    const longMessage = 'x'.repeat(CONTACT_MESSAGE_MAX_LENGTH + 1);
    expect(validateContactForm({ email: 'alice@example.com', message: longMessage, topic: 'general' })).toEqual({
      message: `Message is too long (max ${CONTACT_MESSAGE_MAX_LENGTH} characters).`
    });
  });

  it('passes valid data', () => {
    expect(validateContactForm(validInput())).toEqual({});
  });
});

describe('submitContactRequest', () => {
  let fetchImpl: any;

  beforeEach(() => {
    vi.useFakeTimers();
    fetchImpl = vi.fn();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends POST json, trims fields and uses default endpoint', async () => {
    fetchImpl.mockResolvedValue({ ok: true });
    const input = { email: '  alice@example.com  ', message: '  test  ', topic: 'legal' as const, page: '/foo' };
    const res = await submitContactRequest(input, { fetchImpl });
    expect(fetchImpl).toHaveBeenCalledWith(CONTACT_ENDPOINT, expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'alice@example.com',
        message: 'test',
        topic: 'legal',
        page: '/foo',
      }),
      signal: expect.anything(),
    }));
    expect(res).toEqual({ ok: true });
  });

  it('reports ok: false for error status', async () => {
    fetchImpl.mockResolvedValue({ ok: false });
    const res = await submitContactRequest(validInput(), { fetchImpl });
    expect(res).toEqual({ ok: false });
  });

  it('handles network error (promise rejection)', async () => {
    fetchImpl.mockRejectedValue(new Error('Network error'));
    const res = await submitContactRequest(validInput(), { fetchImpl });
    expect(res).toEqual({ ok: false });
  });

  it('uses custom endpoint', async () => {
    fetchImpl.mockResolvedValue({ ok: true });
    const endpoint = '/custom/contact';
    await submitContactRequest(validInput(), { endpoint, fetchImpl });
    expect(fetchImpl).toHaveBeenCalledWith(endpoint, expect.anything());
  });

  it('handles timeout (AbortController)', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    fetchImpl.mockImplementation((_url: any, opts: any) => {
      return new Promise((_resolve, reject) => {
        if (opts && opts.signal) {
          opts.signal.addEventListener('abort', () => reject(abortError));
        }
        // Never resolve, only allow abort
      });
    });
    const promise = submitContactRequest(validInput(), { fetchImpl, timeoutMs: 10 });
    await vi.advanceTimersByTimeAsync(11); // ensure timeout triggers
    const res = await promise;
    expect(res).toEqual({ ok: false });
  });
});
