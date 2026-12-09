// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ContactModalProvider,
  useContactModal,
} from '../src/components/contact/ContactModalProvider';
import { CONTACT_EMAIL } from '../src/constants/navigation';
import { CONTACT_TOPICS, type ContactTopic } from '../src/lib/contactForm';

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  descriptor?.set?.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

function TriggerHarness({ topic = 'enterprise' }: { topic?: ContactTopic }) {
  const { openContact } = useContactModal();
  return (
    <button type="button" data-testid="trigger" onClick={() => openContact(topic)}>
      Open contact
    </button>
  );
}

describe('ContactModalProvider & ContactModal', () => {
  let container: HTMLDivElement;
  let root: Root;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    window.history.replaceState({}, '', '/pricing');
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.unstubAllGlobals();
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  function renderWithProvider(topic: ContactTopic = 'enterprise'): HTMLButtonElement {
    act(() => {
      root.render(
        <ContactModalProvider>
          <TriggerHarness topic={topic} />
        </ContactModalProvider>,
      );
    });
    const trigger = container.querySelector<HTMLButtonElement>('[data-testid="trigger"]');
    expect(trigger).not.toBeNull();
    return trigger!;
  }

  function openModal(trigger: HTMLButtonElement): HTMLDivElement {
    act(() => {
      trigger.focus();
      trigger.click();
    });
    const dialog = document.body.querySelector<HTMLDivElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    return dialog!;
  }

  it('provides a safe no-op default when useContactModal is used outside provider', () => {
    act(() => {
      root.render(<TriggerHarness topic="general" />);
    });
    const trigger = container.querySelector<HTMLButtonElement>('[data-testid="trigger"]')!;
    expect(() => {
      act(() => {
        trigger.click();
      });
    }).not.toThrow();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('renders via portal into document.body with dialog ARIA attributes, initial email focus, and body scroll lock', () => {
    document.body.style.overflow = 'auto';
    const trigger = renderWithProvider('enterprise');
    const dialog = openModal(trigger);

    // Portaled to document.body, not inside mount container
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.contains(dialog)).toBe(true);

    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe('contact-modal-title');
    expect(dialog.getAttribute('aria-describedby')).toBe('contact-modal-desc');

    const title = document.getElementById('contact-modal-title');
    const desc = document.getElementById('contact-modal-desc');
    expect(title?.textContent).toBe(CONTACT_TOPICS.enterprise.title);
    expect(desc?.textContent).toBe(CONTACT_TOPICS.enterprise.description);

    const emailInput = document.getElementById('contact-email') as HTMLInputElement;
    expect(emailInput.type).toBe('email');
    expect(emailInput.getAttribute('autocomplete')).toBe('email');
    expect(document.activeElement).toBe(emailInput);

    // Body scroll is locked while open
    expect(document.body.style.overflow).toBe('hidden');

    // Close via × button restores scroll and returns focus to trigger
    const closeBtn = dialog.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!;
    act(() => {
      closeBtn.click();
    });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on Escape and restores focus to trigger', () => {
    const trigger = renderWithProvider('live-demo');
    openModal(trigger);
    expect(document.getElementById('contact-modal-title')?.textContent).toBe(
      CONTACT_TOPICS['live-demo'].title,
    );

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });

    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on backdrop mousedown+click, but ignores drag starting inside the panel', () => {
    const trigger = renderWithProvider('general');
    const dialog = openModal(trigger);
    const backdrop = document.body.querySelector<HTMLDivElement>('.contact-modal')!;

    // Mousedown inside panel, click on backdrop (e.g. text selection drag) -> stays open
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

    // Mousedown and click both directly on backdrop -> closes
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('traps focus with Tab and Shift+Tab inside the dialog', () => {
    const trigger = renderWithProvider('legal');
    const dialog = openModal(trigger);

    const closeBtn = dialog.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!;
    const submitBtn = dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    // Shift+Tab from first focusable wraps to last
    act(() => {
      closeBtn.focus();
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }),
      );
    });
    expect(document.activeElement).toBe(submitBtn);

    // Tab from last focusable wraps to first
    act(() => {
      submitBtn.focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    });
    expect(document.activeElement).toBe(closeBtn);
  });

  it('validates fields client-side without calling fetch, sets aria-invalid/describedby, and focuses first invalid field', () => {
    const trigger = renderWithProvider('general');
    const dialog = openModal(trigger);
    const form = dialog.querySelector<HTMLFormElement>('form')!;
    const emailInput = document.getElementById('contact-email') as HTMLInputElement;
    const messageInput = document.getElementById('contact-message') as HTMLTextAreaElement;

    expect(form.noValidate).toBe(true);

    // Empty submit
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(emailInput.getAttribute('aria-describedby')).toBe('contact-email-error');
    expect(document.getElementById('contact-email-error')?.textContent).toBeTruthy();
    expect(messageInput.getAttribute('aria-invalid')).toBe('true');
    expect(messageInput.getAttribute('aria-describedby')).toContain('contact-message-error');
    expect(document.getElementById('contact-message-error')?.textContent).toBeTruthy();
    expect(document.activeElement).toBe(emailInput);

    // Valid email + empty message -> clears email error and focuses message on submit
    act(() => {
      setNativeValue(emailInput, 'jane@company.com');
    });
    expect(emailInput.getAttribute('aria-invalid')).toBeNull();
    expect(document.getElementById('contact-email-error')).toBeNull();

    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(messageInput);
  });

  it('handles submitting state (disabled, Sending…, blocked close) and transitions to success view', async () => {
    let resolveFetch!: (value: { ok: boolean }) => void;
    fetchMock.mockImplementation(
      () =>
        new Promise<{ ok: boolean }>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const trigger = renderWithProvider('enterprise');
    const dialog = openModal(trigger);
    const backdrop = document.body.querySelector<HTMLDivElement>('.contact-modal')!;
    const form = dialog.querySelector<HTMLFormElement>('form')!;
    const emailInput = document.getElementById('contact-email') as HTMLInputElement;
    const messageInput = document.getElementById('contact-message') as HTMLTextAreaElement;
    const submitBtn = dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const closeBtn = dialog.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!;

    act(() => {
      setNativeValue(emailInput, 'jane@company.com');
      setNativeValue(messageInput, 'We need SSO and VPC deployment.');
    });

    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(backdrop.getAttribute('data-state')).toBe('submitting');
    expect(form.getAttribute('aria-busy')).toBe('true');
    expect(emailInput.disabled).toBe(true);
    expect(messageInput.disabled).toBe(true);
    expect(submitBtn.disabled).toBe(true);
    expect(submitBtn.textContent).toContain('Sending…');
    expect(closeBtn.disabled).toBe(true);

    // Closing via Escape, backdrop, or × is blocked during submitting
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      closeBtn.click();
    });
    expect(document.body.querySelector('[role="dialog"]')).not.toBeNull();

    // Double submit does not trigger a second fetch
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Verify request payload
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/contact');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      email: 'jane@company.com',
      message: 'We need SSO and VPC deployment.',
      topic: 'enterprise',
      page: '/pricing',
    });

    // Resolve request -> success state
    await act(async () => {
      resolveFetch({ ok: true });
    });

    expect(backdrop.getAttribute('data-state')).toBe('success');
    const statusView = dialog.querySelector('[role="status"]');
    expect(statusView).not.toBeNull();
    expect(statusView?.textContent).toContain('Message sent');
    expect(statusView?.textContent).toContain('jane@company.com');

    const doneCloseBtn = statusView?.querySelector<HTMLButtonElement>('button')!;
    expect(document.activeElement).toBe(doneCloseBtn);

    act(() => {
      doneCloseBtn.click();
    });
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    // Reopening starts with fresh idle state and empty fields (AC3.8)
    const reopened = openModal(trigger);
    expect(document.body.querySelector('.contact-modal')?.getAttribute('data-state')).toBe('idle');
    expect((reopened.querySelector('#contact-email') as HTMLInputElement).value).toBe('');
    expect((reopened.querySelector('#contact-message') as HTMLTextAreaElement).value).toBe('');
  });

  it('shows role="alert" with plain-text CONTACT_EMAIL (no mailto:) on request error and preserves entered values', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });

    const trigger = renderWithProvider('company-automation');
    const dialog = openModal(trigger);
    const backdrop = document.body.querySelector<HTMLDivElement>('.contact-modal')!;
    const form = dialog.querySelector<HTMLFormElement>('form')!;
    const emailInput = document.getElementById('contact-email') as HTMLInputElement;
    const messageInput = document.getElementById('contact-message') as HTMLTextAreaElement;

    act(() => {
      setNativeValue(emailInput, 'cto@acme.io');
      setNativeValue(messageInput, 'Rolling out across 12 repositories.');
    });

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(backdrop.getAttribute('data-state')).toBe('error');
    const alert = dialog.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert?.textContent).toContain(CONTACT_EMAIL);
    expect(document.querySelectorAll('a[href^="mailto:"]').length).toBe(0);

    // Form values preserved and fields re-enabled for retry
    expect(emailInput.disabled).toBe(false);
    expect(messageInput.disabled).toBe(false);
    expect(emailInput.value).toBe('cto@acme.io');
    expect(messageInput.value).toBe('Rolling out across 12 repositories.');
  });

  it('imports contact-modal.css from ContactModal so the portaled overlay uses fixed positioning', () => {
    const modalSource = readFileSync(
      resolve(__dirname, '../src/components/contact/ContactModal.tsx'),
      'utf-8',
    );
    const modalCss = readFileSync(
      resolve(__dirname, '../src/styles/contact-modal.css'),
      'utf-8',
    );

    expect(modalSource).toMatch(/import\s+['"]\.\.\/\.\.\/styles\/contact-modal\.css['"]/);
    expect(modalCss).toMatch(/\.contact-modal\s*\{[^}]*position:\s*fixed;/s);
  });
});
