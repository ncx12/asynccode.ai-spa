// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { DESIGN_PARTNER_PROGRAM } from '../src/constants/pricing';

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  descriptor?.set?.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('Early Design Partner Program section (#design-partners)', () => {
  let host: HTMLDivElement;
  let root: Root;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root.render(<App />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    host.remove();
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
    localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the #design-partners panel inside #pricing without inline styles or h4-h6', () => {
    const panel = host.querySelector<HTMLElement>('#pricing aside#design-partners.design-partners-panel');
    expect(panel).not.toBeNull();
    expect(panel?.querySelector('#design-partners-heading')?.textContent?.trim()).toBe(
      DESIGN_PARTNER_PROGRAM.heading,
    );
    expect(panel?.querySelector('.design-partners-badge')?.textContent?.trim()).toBe(
      DESIGN_PARTNER_PROGRAM.badge,
    );
    expect(panel?.querySelectorAll('.design-partners-card')).toHaveLength(2);
    expect(panel?.querySelectorAll('[style]')).toHaveLength(0);
    expect(panel?.querySelectorAll('h4, h5, h6')).toHaveLength(0);
  });

  it('opens the contact modal with the Design Partner preset and submits a valid backend topic', async () => {
    const cta = host.querySelector<HTMLButtonElement>('#design-partners .design-partners-actions button.cta-btn');
    expect(cta).not.toBeNull();

    act(() => {
      cta!.click();
    });

    const dialog = document.body.querySelector<HTMLDivElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.querySelector('.contact-modal__title')?.textContent).toBe(
      DESIGN_PARTNER_PROGRAM.modalPreset.title,
    );
    expect(dialog?.querySelector('.contact-modal__eyebrow')?.textContent).toBe(
      DESIGN_PARTNER_PROGRAM.modalPreset.eyebrow,
    );

    const emailInput = dialog!.querySelector<HTMLInputElement>('#contact-email')!;
    const messageInput = dialog!.querySelector<HTMLTextAreaElement>('#contact-message')!;
    const form = dialog!.querySelector<HTMLFormElement>('form')!;

    act(() => {
      setNativeValue(emailInput, 'cto@agency.io');
      setNativeValue(messageInput, 'Next.js + GitLab, 12 devs');
    });

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body)) as {
      email: string;
      message: string;
      topic: string;
      page: string;
    };
    expect(body.email).toBe('cto@agency.io');
    expect(body.topic).toBe('company-automation');
    expect(body.page).toBe('/#design-partners');
    expect(body.message).toContain('[Design Partner Program — Q1 2027]');
    expect(body.message).toContain('Next.js + GitLab, 12 devs');
  });
});
