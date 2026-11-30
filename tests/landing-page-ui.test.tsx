import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';

const projectRoot = resolve(__dirname, '..');

let host: HTMLDivElement | null = null;
let root: Root | null = null;

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(<App />);
  });
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  host = null;
  document.body.innerHTML = '';
});

describe('Landing page asyncode.ai — zgodność z kontraktem UI/UX i poprawkami po audycie', () => {
  it('podłącza wszystkie sekcje z src/components/*, zachowuje semantykę HTML i nie renderuje pustych kotwic ani stylów inline', () => {
    const container = host!;

    // Skip link + sticky topbar + main + footer poza <main>
    const skipLink = container.querySelector('a.skip-link');
    expect(skipLink).not.toBeNull();
    expect(skipLink?.textContent).toBe('Przejdź do treści');
    expect(skipLink?.getAttribute('href')).toBe('#hero');

    const main = container.querySelector('main');
    const footer = container.querySelector('footer#contact');
    expect(main).not.toBeNull();
    expect(footer).not.toBeNull();
    expect(main?.contains(footer)).toBe(false);

    // Wszystkie kluczowe sekcje mają semantyczne id bez pustych <a class="section-anchor">
    expect(container.querySelector('section#hero')).not.toBeNull();
    expect(container.querySelector('section#usp')).not.toBeNull();
    expect(container.querySelector('section#how')).not.toBeNull();
    expect(container.querySelector('section#visuals')).not.toBeNull();
    expect(container.querySelectorAll('.section-anchor')).toHaveLength(0);

    // Brak stylów inline sprzecznych z tokenami
    expect(container.querySelectorAll('[style]')).toHaveLength(0);

    // Semantyka nagłówków: dokładnie 1x h1, 3x h2, 9x h3 (5 kart USP + 4 kroki procesu)
    const h1s = Array.from(container.querySelectorAll('h1'));
    const h2s = Array.from(container.querySelectorAll('h2'));
    const h3s = Array.from(container.querySelectorAll('h3'));
    expect(h1s).toHaveLength(1);
    expect(h1s[0]?.textContent).toContain(
      'asyncode.ai – Twój asystent AI do generowania backlogów i wdrożeń.',
    );
    expect(h2s.map((h) => h.textContent?.trim())).toEqual([
      'Mocne strony asyncode.ai',
      'Jak to działa?',
      'System wizualny i znak marki asyncode.ai',
    ]);
    expect(h3s).toHaveLength(9);
  });

  it('wyświetla grafiki marki z prawidłowymi proporcjami oraz ilustrację board.png w Hero i Wizualizacjach', () => {
    const container = host!;
    const heroSection = container.querySelector('section#hero')!;
    const visualsSection = container.querySelector('section#visuals')!;
    const footer = container.querySelector('footer#contact')!;

    const heroLogo = heroSection.querySelector('img[src="/assets/brand/asyncode-logo-white.svg"]');
    expect(heroLogo).not.toBeNull();
    expect(heroLogo?.getAttribute('width')).toBe('200');
    expect(heroLogo?.getAttribute('height')).toBe('36');

    const footerLogo = footer.querySelector('img[src="/assets/brand/asyncode-logo-mono-white.svg"]');
    expect(footerLogo).not.toBeNull();
    expect(footerLogo?.getAttribute('width')).toBe('133');
    expect(footerLogo?.getAttribute('height')).toBe('24');

    const heroBoard = heroSection.querySelector('img[src="/assets/img/asyncode-logo-board.png"]');
    expect(heroBoard).not.toBeNull();
    expect(heroBoard?.getAttribute('width')).toBe('1600');
    expect(heroBoard?.getAttribute('height')).toBe('1530');
    expect(heroBoard?.getAttribute('loading')).toBe('eager');

    expect(heroBoard?.getAttribute('alt')).toContain('plansza identyfikacji wizualnej');
    expect(heroBoard?.getAttribute('alt')?.toLowerCase()).not.toContain('dashboard');

    const visualsBoard = visualsSection.querySelector(
      'img[src="/assets/img/asyncode-logo-board.png"]',
    );
    expect(visualsBoard).not.toBeNull();
    expect(visualsBoard?.getAttribute('width')).toBe('1600');
    expect(visualsBoard?.getAttribute('height')).toBe('1530');
    expect(visualsBoard?.getAttribute('loading')).toBe('lazy');
    expect(visualsBoard?.getAttribute('alt')).toContain('plansza identyfikacji wizualnej');
    expect(visualsBoard?.getAttribute('alt')?.toLowerCase()).not.toContain('dashboard');
    expect(visualsSection.querySelector('figcaption')?.textContent).toContain(
      'Plansza identyfikacji wizualnej',
    );

    const heroCta = heroSection.querySelector('a.cta-btn');
    expect(heroCta).not.toBeNull();
    expect(heroCta?.getAttribute('href')).toBe('#usp');
  });

  it('zapewnia dostępną etykietę LiveChat FAB (po polsku, aria-disabled) oraz poprawną ikonę LinkedIn w stopce', () => {
    const container = host!;

    const fab = container.querySelector('button.livechat-fab');
    expect(fab).not.toBeNull();
    expect(fab?.getAttribute('aria-label')).toBe('Livechat — wkrótce dostępny');
    expect(fab?.getAttribute('aria-disabled')).toBe('true');
    expect(fab?.getAttribute('title')).toBe('Livechat wkrótce');
    expect(fab?.hasAttribute('data-tooltip')).toBe(false);

    const topbarLinks = Array.from(container.querySelectorAll('.topbar-nav a')).map((a) => ({
      href: a.getAttribute('href'),
      label: a.textContent?.trim(),
    }));
    const footerLinks = Array.from(container.querySelectorAll('.footer-nav a')).map((a) => ({
      href: a.getAttribute('href'),
      label: a.textContent?.trim(),
    }));
    expect(topbarLinks).toEqual([
      { href: '#usp', label: 'Mocne strony' },
      { href: '#how', label: 'Jak to działa' },
      { href: '#visuals', label: 'Wizualizacje' },
      { href: '#contact', label: 'Kontakt' },
    ]);
    expect(footerLinks).toEqual(topbarLinks);

    const footer = container.querySelector('footer#contact')!;
    const linkedInLink = footer.querySelector('a.footer-social-link');
    expect(linkedInLink).not.toBeNull();
    expect(linkedInLink?.getAttribute('aria-label')).toBe('asyncode.ai na LinkedIn');
    expect(linkedInLink?.getAttribute('href')).toBe('https://www.linkedin.com/company/asyncode');
    expect(linkedInLink?.getAttribute('target')).toBe('_blank');
    expect(linkedInLink?.getAttribute('rel')).toBe('noopener noreferrer');

    const linkedInSvg = linkedInLink?.querySelector('svg');
    expect(linkedInSvg).not.toBeNull();
    expect(linkedInSvg?.getAttribute('aria-hidden')).toBe('true');
    expect(linkedInSvg?.querySelector('title')).toBeNull();
  });

  it('reaguje na przewijanie (sticky topbar .is-scrolled), renderuje 5 ikon USP, 4 kroki procesu oraz tokeny dostępności', () => {
    const container = host!;
    const header = container.querySelector('header.topbar')!;
    expect(header.classList.contains('is-scrolled')).toBe(false);

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 120, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(header.classList.contains('is-scrolled')).toBe(true);

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(header.classList.contains('is-scrolled')).toBe(false);

    const uspSvgs = Array.from(container.querySelectorAll('.usp-icon-box svg'));
    expect(uspSvgs).toHaveLength(5);
    for (const svg of uspSvgs) {
      expect(svg.getAttribute('width')).toBe('24');
      expect(svg.getAttribute('height')).toBe('24');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    const stepNums = Array.from(container.querySelectorAll('.how-step-num')).map((el) =>
      el.textContent?.trim(),
    );
    expect(stepNums).toEqual(['01', '02', '03', '04']);

    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const globalsCss = readFileSync(resolve(projectRoot, 'src/styles/globals.css'), 'utf-8');

    expect(tokensCss).toContain('--color-bg: #000000;');
    expect(tokensCss).toContain('--color-bg-card: #111111;');
    expect(tokensCss).toContain('--color-fg: #ffffff;');
    expect(tokensCss).toContain('--color-accent: #2f5bff;');
    expect(globalsCss).toContain(':focus-visible');
    expect(globalsCss).toContain('prefers-reduced-motion: reduce');
  });

  it('udostępnia nawigację mobilną przez dostępne menu rozwijane', () => {
    const container = host!;
    const toggle = container.querySelector<HTMLButtonElement>('.topbar-menu-toggle')!;
    const nav = container.querySelector<HTMLElement>('#primary-navigation')!;

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe('primary-navigation');
    expect(nav.classList.contains('is-open')).toBe(false);

    act(() => toggle.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(nav.classList.contains('is-open')).toBe(true);
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual([
      '#usp', '#how', '#visuals', '#contact',
    ]);

    act(() => nav.querySelector<HTMLAnchorElement>('a[href="#how"]')?.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('is-open')).toBe(false);
  });
});
