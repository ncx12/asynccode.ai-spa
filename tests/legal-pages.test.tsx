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

function documentText(document: LegalDocument): string {
  return [
    document.intro,
    ...document.sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ?? []),
    ]),
  ].join('\n');
}

describe('resolveRoute', () => {
  it.each<[string, AppRoute]>([
    ['/', 'home'],
    ['', 'home'],
    ['/terms', 'terms'],
    ['/terms/', 'terms'],
    ['/Terms', 'terms'],
    ['/privacy', 'privacy'],
    ['/privacy/', 'privacy'],
    ['/PRIVACY', 'privacy'],
    ['/terms/x', 'home'],
    ['/unknown', 'home'],
  ])('resolves %j to %s', (pathname, expected) => {
    expect(resolveRoute(pathname)).toBe(expected);
  });
});

describe('legal documents content contract', () => {
  const documents = [TERMS_OF_SERVICE, PRIVACY_POLICY] as const;

  it('exposes route, titles and last-updated date', () => {
    expect(TERMS_OF_SERVICE.route).toBe('terms');
    expect(TERMS_OF_SERVICE.title).toBe('Terms of Service');
    expect(TERMS_OF_SERVICE.documentTitle).toBe('Terms of Service — asyncode.ai');
    expect(PRIVACY_POLICY.route).toBe('privacy');
    expect(PRIVACY_POLICY.title).toBe('Privacy Policy');
    expect(PRIVACY_POLICY.documentTitle).toBe('Privacy Policy — asyncode.ai');
    for (const document of documents) {
      expect(document.lastUpdated).toBe(LEGAL_LAST_UPDATED);
      expect(document.intro.length).toBeGreaterThan(0);
    }
  });

  it.each(documents)('$title has unique, non-empty section ids and content', (document) => {
    const ids = document.sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const section of document.sections) {
      expect(section.id).toMatch(/^[a-z0-9-]+$/);
      expect(section.heading.length).toBeGreaterThan(0);
      expect(section.paragraphs.length).toBeGreaterThan(0);
    }
    expect(ids).toContain('contact');
  });

  it.each(documents)('$title mentions the contact email', (document) => {
    expect(LEGAL_CONTACT_EMAIL).toBe('hello@asyncode.ai');
    expect(documentText(document)).toContain('hello@asyncode.ai');
  });

  it('Terms of Service covers the required SaaS topics', () => {
    const ids = TERMS_OF_SERVICE.sections.map((section) => section.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'acceptance',
        'account',
        'plans-billing',
        'ai-usage',
        'ownership',
        'acceptable-use',
        'availability-liability',
        'termination',
        'changes',
      ]),
    );
    const text = documentText(TERMS_OF_SERVICE);
    expect(text).toContain('BYOK');
    expect(text).toContain('0% markup');
    expect(text).toContain('Managed AI');
    expect(text).toContain('no hidden margins');
    expect(text).toContain('flat team fee');
    expect(text).toContain('not per seat');
  });

  it('Privacy Policy covers keys, subprocessors, retention, GDPR and local storage', () => {
    const ids = PRIVACY_POLICY.sections.map((section) => section.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'data-we-collect',
        'purpose',
        'api-keys',
        'subprocessors',
        'retention',
        'your-rights',
        'local-storage',
      ]),
    );
    const text = documentText(PRIVACY_POLICY);
    expect(text).toContain('BYOK');
    expect(text).toContain('encrypted at rest');
    expect(text).toMatch(/never displayed .* logs/);
    for (const provider of ['Anthropic', 'OpenAI', 'Google']) {
      expect(text).toContain(provider);
    }
    expect(text).toContain('GDPR');
    expect(text).toContain('localStorage');
    expect(text).toContain('Chatwoot');
    expect(text).toContain('cw_conversation');
    expect(text).toContain('Cookie settings');
    expect(text).toContain('isolated git worktrees');
  });
});

describe('App routing for legal pages', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  function renderAt(pathname: string): HTMLDivElement {
    window.history.replaceState(null, '', pathname);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root?.render(<App />);
    });
    return host;
  }

  beforeEach(() => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    act(() => {
      root?.unmount();
    });
    root = null;
    host = null;
    document.body.innerHTML = '';
    document.title = '';
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it.each([TERMS_OF_SERVICE, PRIVACY_POLICY])(
    'renders the $title page at /$route',
    (legalDocument) => {
      const container = renderAt(`/${legalDocument.route}`);

      const headings = container.querySelectorAll('h1');
      expect(headings).toHaveLength(1);
      expect(headings[0]?.textContent?.trim()).toBe(legalDocument.title);
      expect(document.title).toBe(legalDocument.documentTitle);
      expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
      expect(container.querySelector('#hero')).toBeNull();
      expect(container.querySelector('.legal-updated')?.textContent).toContain(
        LEGAL_LAST_UPDATED,
      );

      const backLink = Array.from(container.querySelectorAll('header a')).find(
        (a) => a.textContent?.trim() === 'Back to home',
      );
      expect(backLink?.getAttribute('href')).toBe('/');
      expect(container.querySelector('header a.topbar-brand')?.getAttribute('href')).toBe('/');
      expect(container.querySelector('header .theme-toggle')).not.toBeNull();

      const toc = container.querySelector('nav[aria-label="On this page"]');
      expect(Array.from(toc!.querySelectorAll('a')).map((a) => a.getAttribute('href'))).toEqual(
        legalDocument.sections.map((section) => `#${section.id}`),
      );
      for (const section of legalDocument.sections) {
        expect(container.querySelector(`section#${section.id} h2`)?.textContent).toBe(
          section.heading,
        );
      }
      expect(
        container.querySelector('section#contact button.legal-mail-link'),
      ).not.toBeNull();
      act(() => container.querySelector<HTMLButtonElement>('section#contact button.legal-mail-link')!.click());
      expect(document.querySelector('.contact-modal__title')?.textContent).toBe('Legal & privacy');
      expect(container.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);
      expect(
        container.querySelector('section.cookie-consent__banner[aria-labelledby="cookie-consent-heading"]'),
      ).not.toBeNull();

      const footer = container.querySelector('footer.site-footer')!;
      expect(
        Array.from(footer.querySelectorAll('.footer-nav a')).map((a) => a.getAttribute('href')),
      ).toEqual(NAV_LINKS.map((link) => `/${link.href}`));
      expect(footer.querySelector('a.footer-logo-link')?.getAttribute('href')).toBe('/#hero');
      expect(footer.querySelector('nav.footer-legal a[href="/terms"]')?.textContent).toBe(
        'Terms of Service',
      );
      expect(footer.querySelector('nav.footer-legal a[href="/privacy"]')?.textContent).toBe(
        'Privacy Policy',
      );
    },
  );

  it('still renders the landing page at /', () => {
    const container = renderAt('/');

    expect(container.querySelector('#hero')).not.toBeNull();
    expect(container.querySelector('.legal-page')).toBeNull();
    expect(container.querySelector('.footer-nav a')?.getAttribute('href')).toBe(NAV_LINKS[0]!.href);
  });
});
