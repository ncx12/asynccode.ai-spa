import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_LAST_UPDATED,
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
  type LegalDocument,
} from '../src/constants/legal';
import { NAV_LINKS } from '../src/constants/navigation';
import { resolveRoute, type AppRoute } from '../src/lib/route';

// ...istniejące testy ...

describe('Legal contact button renders modal, no mailto present', () => {
  it('renders button.legal-mail-link with email text and opens legal modal, no mailto anywhere', () => {
    // /terms
    const container = document.createElement('div');
    window.history.replaceState(null, '', '/terms');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<App />));
    // Button should exist in contact section
    const btn = container.querySelector('section#contact button.legal-mail-link');
    expect(btn).not.toBeNull();
    expect(btn!.textContent).toBe(LEGAL_CONTACT_EMAIL);
    // Click opens modal with correct title
    act(() => btn!.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const modal = document.body.querySelector('.contact-modal__panel');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).toMatch(/Legal & privacy/i);
    // No mailto links found
    expect(container.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
    expect(document.body.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
    root.unmount();
    container.remove();
  });

  it('renders correct legal button for /privacy and behaves the same', () => {
    const container = document.createElement('div');
    window.history.replaceState(null, '', '/privacy');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<App />));
    // Button in contact section
    const btn = container.querySelector('section#contact button.legal-mail-link');
    expect(btn).not.toBeNull();
    expect(btn!.textContent).toBe(LEGAL_CONTACT_EMAIL);
    act(() => btn!.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const modal = document.body.querySelector('.contact-modal__panel');
    expect(modal).not.toBeNull();
    expect(modal!.textContent).toMatch(/Legal & privacy/i);
    expect(container.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
    expect(document.body.querySelectorAll('a[href^="mailto:"]').length).toBe(0);
    root.unmount();
    container.remove();
  });
});

// ...[pozostałe testy bez zmian]...
