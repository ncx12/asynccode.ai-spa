import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import Footer from '../src/components/Footer';
import { HERO_ARCHITECTURE_ITEMS } from '../src/components/Hero';
import { NAV_LINKS, SOCIAL_LINKS } from '../src/constants/navigation';

const projectRoot = resolve(__dirname, '..');

let host: HTMLDivElement | null = null;
let root: Root | null = null;

function renderApp() {
  if (root) {
    act(() => {
      root?.unmount();
    });
  }
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(<App />);
  });
  return host;
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  renderApp();
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  host = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('asyncode.ai EN technical landing — UI, content, and accessibility regression suite', () => {
  it('renders semantic landmarks, ordered sections, unique IDs, valid internal anchors, and exactly one H1', () => {
    const container = host!;

    // Skip link + landmarks: <header>, <nav>, <main>, ordered <section>s, and <footer> outside <main>
    const skipLink = container.querySelector<HTMLAnchorElement>('a.skip-link');
    expect(skipLink).not.toBeNull();
    expect(skipLink?.textContent).toBe('Skip to content');
    expect(skipLink?.getAttribute('href')).toBe('#hero');

    const headers = container.querySelectorAll('header.topbar');
    const mains = container.querySelectorAll('main#main-content');
    const footers = container.querySelectorAll('footer.site-footer');
    expect(headers).toHaveLength(1);
    expect(mains).toHaveLength(1);
    expect(footers).toHaveLength(1);
    expect(mains[0]?.contains(footers[0]!)).toBe(false);

    expect(container.querySelector('nav[aria-label="Primary navigation"]')).not.toBeNull();
    expect(container.querySelector('nav[aria-label="Footer navigation"]')).not.toBeNull();

    // Ordered sections inside <main> matching ui-spec.md and brief Sections 1–8
    const sectionIds = Array.from(mains[0]!.querySelectorAll(':scope > section')).map((section) =>
      section.getAttribute('id'),
    );
    expect(sectionIds).toEqual([
      'hero',
      'shift',
      'capabilities',
      'how',
      'multi-llm',
      'showcase',
      'comparison',
      'use-cases',
      'contact',
    ]);

    // No duplicate IDs anywhere in the rendered DOM
    const allIds = Array.from(container.querySelectorAll('[id]')).map((el) => el.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    // Every internal anchor (#...) resolves to a target element in the DOM
    const internalLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    expect(internalLinks.length).toBeGreaterThan(0);
    for (const link of internalLinks) {
      const targetId = link.getAttribute('href')!.slice(1);
      expect(targetId.length).toBeGreaterThan(0);
      expect(
        container.querySelector(`[id="${targetId}"]`),
        `Broken internal anchor: #${targetId}`,
      ).not.toBeNull();
    }

    // Zero inline style attributes
    expect(container.querySelectorAll('[style]')).toHaveLength(0);

    // Single H1 and 8 H2 section headings in brief order
    const h1s = Array.from(container.querySelectorAll('h1'));
    const h2s = Array.from(container.querySelectorAll('h2'));
    expect(h1s).toHaveLength(1);
    expect(h1s[0]?.textContent).toContain('Stop babysitting AI in your IDE.');
    expect(h1s[0]?.textContent).toContain('Delegate tickets. Ship reviewed PRs.');

    expect(h2s.map((h) => h.textContent?.trim())).toEqual([
      'IDE copilots speed up typing. They still bottleneck on one human per terminal.',
      'Not a black-box coder. An auditable engineering pipeline.',
      'From plain-language ticket to reviewed Pull Request in four stages.',
      'Right model for every role. Built to cut AI spend—not burn it.',
      'Every decision, diff, and cent accounted for.',
      'Why teams choose an async factory over single-agent tools.',
      'Designed for teams shipping across real production backlogs.',
      'Ready to put your backlog on async autopilot?',
    ]);
  });

  it('exposes the canonical navigation links, How it works anchor, demo CTA, and persistent same-tab panel.asyncode.ai login', () => {
    const container = host!;

    const expectedNav = [
      { href: '#how', label: 'How it works' },
      { href: '#capabilities', label: 'Capabilities' },
      { href: '#comparison', label: 'Comparison' },
      { href: '#use-cases', label: 'Use cases' },
    ];
    expect(NAV_LINKS).toEqual(expectedNav);

    const topbarLinks = Array.from(container.querySelectorAll('.topbar-nav a')).map((a) => ({
      href: a.getAttribute('href'),
      label: a.textContent?.trim(),
    }));
    const footerLinks = Array.from(container.querySelectorAll('.footer-nav a')).map((a) => ({
      href: a.getAttribute('href'),
      label: a.textContent?.trim(),
    }));

    expect(topbarLinks).toEqual(expectedNav);
    expect(footerLinks).toEqual(expectedNav);

    // "How it works" anchor exists and resolves to <section id="how">
    const howNavLink = container.querySelector<HTMLAnchorElement>('.topbar-nav a[href="#how"]');
    expect(howNavLink?.textContent?.trim()).toBe('How it works');
    expect(container.querySelector('section#how')).not.toBeNull();

    // Persistent login link to https://panel.asyncode.ai opening in the same tab
    const loginLink = container.querySelector<HTMLAnchorElement>('a.topbar-login');
    expect(loginLink).not.toBeNull();
    expect(loginLink?.textContent?.trim()).toBe('Log in');
    expect(loginLink?.getAttribute('href')).toBe('https://panel.asyncode.ai');
    expect(loginLink?.getAttribute('target')).toBeNull();
    expect(loginLink?.getAttribute('rel')).toBeNull();

    // Primary topbar CTA and desktop action order (secondary Log in before primary CTA)
    const topbarCta = container.querySelector<HTMLAnchorElement>('a.topbar-cta');
    expect(topbarCta).not.toBeNull();
    expect(topbarCta?.textContent?.trim()).toBe('Book a live demo');
    expect(topbarCta?.getAttribute('href')).toBe('#contact');

    const topbarActionLabels = Array.from(
      container.querySelectorAll('.topbar-actions a'),
    ).map((a) => a.textContent?.trim());
    expect(topbarActionLabels).toEqual(['Log in', 'Book a live demo']);
  });

  it('renders Hero copy, CTAs, 5 architecture strip items, and truthful board.png alt text in Hero and Showcase', () => {
    const container = host!;
    const heroSection = container.querySelector('section#hero')!;
    const showcaseSection = container.querySelector('section#showcase')!;
    const header = container.querySelector('header.topbar')!;
    const footer = container.querySelector('footer.site-footer')!;

    expect(heroSection.querySelector('.hero-eyebrow')?.textContent?.trim()).toBe(
      'AUTONOMOUS SPEC-TO-PR ORCHESTRATION',
    );

    const heroPrimaryCta = heroSection.querySelector<HTMLAnchorElement>('a.cta-btn');
    const heroSecondaryCta = heroSection.querySelector<HTMLAnchorElement>('a.cta-btn-secondary');
    expect(heroPrimaryCta?.textContent?.trim()).toBe('See it on your backlog');
    expect(heroPrimaryCta?.getAttribute('href')).toBe('#contact');
    expect(heroSecondaryCta?.textContent?.trim()).toBe('Explore the pipeline');
    expect(heroSecondaryCta?.getAttribute('href')).toBe('#how');

    const archItems = Array.from(heroSection.querySelectorAll('.hero-arch-item')).map((el) =>
      el.textContent?.trim(),
    );
    expect(archItems).toHaveLength(5);
    expect(archItems).toEqual([...HERO_ARCHITECTURE_ITEMS]);

    // Brand logos with explicit dimensions and alt text (strictly monochrome variants)
    const desktopLogo = header.querySelector(
      'img[src="/assets/brand/asyncode-logo-mono-white.svg"]',
    );
    expect(desktopLogo).not.toBeNull();
    expect(desktopLogo?.getAttribute('alt')).toBe('asyncode.ai');
    expect(desktopLogo?.getAttribute('width')).toBe('155');
    expect(desktopLogo?.getAttribute('height')).toBe('28');

    const mobileLogo = header.querySelector(
      'img[src="/assets/brand/asyncode-mark-mono-white.svg"]',
    );
    expect(mobileLogo).not.toBeNull();
    expect(mobileLogo?.getAttribute('alt')).toBe('asyncode.ai');
    expect(mobileLogo?.getAttribute('width')).toBe('23');
    expect(mobileLogo?.getAttribute('height')).toBe('28');

    const footerLogo = footer.querySelector('img[src="/assets/brand/asyncode-logo-mono-white.svg"]');
    expect(footerLogo).not.toBeNull();
    expect(footerLogo?.getAttribute('alt')).toBe('asyncode.ai');
    expect(footerLogo?.getAttribute('width')).toBe('133');
    expect(footerLogo?.getAttribute('height')).toBe('24');

    // Hero & Showcase supplied board.png visuals with truthful brand-board captions & alt text
    const heroBoard = heroSection.querySelector<HTMLImageElement>(
      'img[src="/assets/img/board.png"]',
    );
    expect(heroBoard).not.toBeNull();
    expect(heroBoard?.getAttribute('width')).toBe('1600');
    expect(heroBoard?.getAttribute('height')).toBe('1530');
    expect(heroBoard?.getAttribute('loading')).toBe('eager');
    expect(heroBoard?.alt.toLowerCase()).toContain('brand identity board');
    expect(heroBoard?.alt.toLowerCase()).not.toContain('mockup');
    expect(heroSection.querySelector('.hero-board-caption')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Supplied asyncode.ai brand identity board — wordmark variants, icon scaling, mark construction, and palette swatches',
    );

    const showcaseBoard = showcaseSection.querySelector<HTMLImageElement>(
      'img[src="/assets/img/board.png"]',
    );
    expect(showcaseBoard).not.toBeNull();
    expect(showcaseBoard?.getAttribute('width')).toBe('1600');
    expect(showcaseBoard?.getAttribute('height')).toBe('1530');
    expect(showcaseBoard?.getAttribute('loading')).toBe('lazy');
    expect(showcaseBoard?.alt.toLowerCase()).toContain('brand identity board');
    expect(showcaseBoard?.alt.toLowerCase()).not.toContain('mockup');
    expect(showcaseSection.querySelector('.visuals-caption')?.textContent).toContain(
      'Supplied asyncode.ai brand identity board',
    );
  });

  it('enforces exact section item counts, Capabilities/Comparison headings, and Multi-LLM cost-control labels', () => {
    const container = host!;

    // Section 2: The Shift (2 contrast columns)
    const shiftCards = Array.from(container.querySelectorAll('#shift .shift-card'));
    expect(shiftCards).toHaveLength(2);
    expect(shiftCards[0]?.textContent).toContain('Synchronous AI Tools');
    expect(shiftCards[1]?.textContent).toContain('Asynchronous Software Factory');

    // Section 3: Capabilities / USP (8 cards + decorative 24x24 SVGs)
    const capabilitiesSection = container.querySelector('section#capabilities')!;
    expect(capabilitiesSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe(
      'BUILT FOR REAL CODEBASES',
    );
    expect(capabilitiesSection.querySelector('h2')?.textContent?.trim()).toBe(
      'Not a black-box coder. An auditable engineering pipeline.',
    );
    const capabilityCards = Array.from(capabilitiesSection.querySelectorAll('.usp-card'));
    expect(capabilityCards).toHaveLength(8);
    const uspSvgs = Array.from(capabilitiesSection.querySelectorAll('.usp-icon-box svg'));
    expect(uspSvgs).toHaveLength(8);
    for (const svg of uspSvgs) {
      expect(svg.getAttribute('width')).toBe('24');
      expect(svg.getAttribute('height')).toBe('24');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    // Section 4: How It Works (4 stages + explicit 4-role pipeline)
    const howSection = container.querySelector('section#how')!;
    expect(howSection.textContent).toContain('Architect → Designer → Developer → Reviewer');
    const stepNums = Array.from(howSection.querySelectorAll('.how-step-num')).map((el) =>
      el.textContent?.trim(),
    );
    expect(stepNums).toEqual(['01', '02', '03', '04']);
    const stepTitles = Array.from(howSection.querySelectorAll('.how-card-title')).map((el) =>
      el.textContent?.trim(),
    );
    expect(stepTitles).toEqual([
      'Connect Repo & Delegate',
      'Architecture, Spec & UI Contract',
      'Parallel Implementation in Isolated Worktrees',
      'Visual Audit, Cross-Model Review & Merge',
    ]);

    // Section 4B: Multi-LLM & Cost Control (4 mechanism blocks + exact labels)
    const multiLlmSection = container.querySelector('section#multi-llm')!;
    expect(multiLlmSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe(
      'MULTI-LLM & COST CONTROL',
    );
    const multiLlmLabels = Array.from(multiLlmSection.querySelectorAll('.multi-llm-label')).map(
      (el) => el.textContent?.trim(),
    );
    expect(multiLlmLabels).toEqual([
      'NO VENDOR LOCK-IN',
      '10-LEVEL COMPLEXITY SCALE',
      'TIERED ESCALATION & LOOP CAPS',
      'KV-CACHE + CLI-FIRST HYBRID',
    ]);
    expect(multiLlmSection.textContent).toContain('awaiting_user_input');
    expect(multiLlmSection.textContent).toContain('cli:openai');
    expect(multiLlmSection.textContent).toContain('cli:anthropic');
    expect(multiLlmSection.textContent).not.toContain('60–75%');
    expect(multiLlmSection.textContent).not.toMatch(/\d+%/);

    // Section 5: Product Showcase (4 telemetry callouts + credibility note)
    const showcaseSection = container.querySelector('section#showcase')!;
    const calloutTitles = Array.from(
      showcaseSection.querySelectorAll('.showcase-callout-title'),
    ).map((el) => el.textContent?.trim());
    expect(calloutTitles).toEqual([
      'Lifecycle Timeline',
      'Live Agent Stream',
      'Cross-Model Verdict',
      'Token & Cost Ledger',
    ]);
    expect(showcaseSection.querySelector('.showcase-credibility')?.textContent).toContain(
      'Asyncode builds Asyncode.',
    );

    // Section 6: Comparison table (4 tool columns + 7 capability rows + accessible table headers)
    const comparisonSection = container.querySelector('section#comparison')!;
    expect(comparisonSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe(
      'HOW WE COMPARE',
    );
    expect(comparisonSection.querySelector('h2')?.textContent?.trim()).toBe(
      'Why teams choose an async factory over single-agent tools.',
    );
    const table = comparisonSection.querySelector('table.comparison-table')!;
    expect(table).not.toBeNull();
    expect(table.querySelector('caption')?.textContent?.trim().length).toBeGreaterThan(0);

    const colHeaders = Array.from(table.querySelectorAll('thead th[scope="col"]')).map((th) =>
      th.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(colHeaders).toEqual([
      'Capability',
      'IDE Copilots (Cursor / Copilot)',
      'Black-Box Cloud Agents (Devin / Factory)',
      'PR Review Bots (CodeRabbit / Greptile)',
      'asyncode.ai',
    ]);

    const expectedRows = [
      [
        'Asynchronous background execution',
        'No (IDE-bound)',
        'Yes',
        'Partial (review only)',
        'Yes (parallel worktrees)',
      ],
      [
        'Explicit spec & UI contract before code',
        'Manual',
        'Opaque',
        'No',
        'Yes (spec.md + ui-spec.md)',
      ],
      [
        'Independent cross-model Code Review',
        'No',
        'Single-stack',
        'Comments only',
        'Yes + automated fix loops',
      ],
      [
        'Live Visual UI Audit + Preview URLs',
        'No',
        'Limited',
        'No',
        'Yes (multi-DB + *.asyncode.dev)',
      ],
      [
        'Complexity-based Multi-LLM cost routing',
        'Manual switch',
        'Fixed / opaque',
        'Fixed',
        '10-level routing (Claude/OpenAI/Gemini)',
      ],
      [
        'Cost optimization (KV-Cache + loop caps + CLI-first)',
        'None',
        'Opaque credits',
        'Flat fee',
        'KV-Cache + 2-loop cap + CLI/API hybrid',
      ],
      [
        'Built for POs, CTOs & Agencies (RBAC)',
        'Dev-only',
        'Dev-focused',
        'Dev-only',
        'Yes (intake chat + RBAC + telemetry)',
      ],
    ];

    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    expect(bodyRows).toHaveLength(7);
    expect(
      bodyRows.map((row) =>
        Array.from(row.querySelectorAll('th[scope="row"], td')).map((cell) =>
          cell.textContent?.replace(/\s+/g, ' ').trim(),
        ),
      ),
    ).toEqual(expectedRows);

    for (const row of bodyRows) {
      expect(row.querySelector('th[scope="row"]')).not.toBeNull();
      const cells = Array.from(row.querySelectorAll('td'));
      expect(cells).toHaveLength(4);
      expect(cells.map((td) => td.getAttribute('data-label'))).toEqual([
        'IDE Copilots (Cursor / Copilot)',
        'Black-Box Cloud Agents (Devin / Factory)',
        'PR Review Bots (CodeRabbit / Greptile)',
        'asyncode.ai',
      ]);
    }

    // Section 7: Use Cases (3 audience cards + shared 20x20 StrokeIcon SVGs)
    const useCaseTitles = Array.from(
      container.querySelectorAll('#use-cases .use-case-title'),
    ).map((el) => el.textContent?.trim());
    expect(useCaseTitles).toEqual([
      'Software Houses & Agencies',
      'SaaS Product Teams (5–50)',
      'Technical Founders & CTOs',
    ]);
    const useCaseSvgs = Array.from(container.querySelectorAll('#use-cases .use-case-icon svg'));
    expect(useCaseSvgs).toHaveLength(3);
    for (const svg of useCaseSvgs) {
      expect(svg.getAttribute('width')).toBe('20');
      expect(svg.getAttribute('height')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    // Technical tokens formatted via semantic <code> across sections
    const uspCodeTokens = Array.from(capabilitiesSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(uspCodeTokens).toEqual(
      expect.arrayContaining([
        'spec.md',
        'ui-spec.md',
        'git worktree',
        '*.asyncode.dev',
        'cli:openai',
        'cli:anthropic',
        'awaiting_user_input',
        'APPROVED',
      ]),
    );
    const howCodeTokens = Array.from(howSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(howCodeTokens).toEqual(
      expect.arrayContaining(['spec.md', 'ui-spec.md', 'git worktree', '*.asyncode.dev', 'APPROVED']),
    );
    const multiLlmCodeTokens = Array.from(multiLlmSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(multiLlmCodeTokens).toEqual(
      expect.arrayContaining(['minModel', 'maxModel', 'awaiting_user_input', 'cli:openai', 'cli:anthropic']),
    );
    const comparisonCodeTokens = Array.from(comparisonSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(comparisonCodeTokens).toEqual(
      expect.arrayContaining(['spec.md', 'ui-spec.md', '*.asyncode.dev']),
    );

    // Section 8: Final CTA (static mailto + workflow anchor, zero backend forms)
    const contactSection = container.querySelector('section#contact')!;
    expect(container.querySelectorAll('form')).toHaveLength(0);
    const finalPrimaryCta = contactSection.querySelector<HTMLAnchorElement>('a.cta-btn');
    const finalSecondaryCta =
      contactSection.querySelector<HTMLAnchorElement>('a.cta-btn-secondary');
    expect(finalPrimaryCta?.textContent?.trim()).toBe('Book a live demo');
    expect(finalPrimaryCta?.getAttribute('href')).toMatch(/^mailto:/);
    expect(finalSecondaryCta?.textContent?.trim()).toBe('View sample workflow');
    expect(finalSecondaryCta?.getAttribute('href')).toBe('#how');
  });

  it('exposes an accessible, network-free LiveChat FAB placeholder and English footer metadata', () => {
    const container = host!;
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const fab = container.querySelector<HTMLButtonElement>('button.livechat-fab')!;
    expect(fab).not.toBeNull();
    expect(fab.getAttribute('type')).toBe('button');
    expect(fab.getAttribute('aria-label')).toBe('Live chat (coming soon)');
    expect(fab.getAttribute('aria-disabled')).toBe('true');
    expect(fab.hasAttribute('title')).toBe(false);
    expect(fab.querySelector('.livechat-fab-tooltip')?.textContent?.trim()).toBe(
      'Live chat coming soon',
    );

    const scriptCountBefore = document.querySelectorAll('script').length;
    act(() => {
      fab.focus();
      fab.click();
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.querySelectorAll('script').length).toBe(scriptCountBefore);

    // Footer tagline, 2026 copyright, zero unverified external social destinations by default,
    // and accessible icon rendering when verified HTTPS social destinations are configured
    const footer = container.querySelector('footer.site-footer')!;
    expect(footer.querySelector('.footer-tagline')?.textContent?.trim()).toBe(
      'Autonomous Spec-to-PR Software Factory.',
    );
    expect(footer.querySelector('.footer-bottom')?.textContent?.trim()).toBe(
      '© 2026 asyncode.ai. All rights reserved.',
    );
    expect(SOCIAL_LINKS).toEqual([]);
    expect(footer.querySelectorAll('a.footer-social-link')).toHaveLength(0);
    expect(footer.querySelector('a[href*="linkedin.com"]')).toBeNull();

    const footerHost = document.createElement('div');
    const footerRoot = createRoot(footerHost);
    act(() => {
      footerRoot.render(
        <Footer
          socialLinks={[
            {
              platform: 'linkedin',
              href: 'https://www.linkedin.com/company/example',
              ariaLabel: 'asyncode.ai on LinkedIn',
            },
            {
              platform: 'github',
              href: 'https://github.com/example',
              ariaLabel: 'asyncode.ai on GitHub',
            },
            {
              platform: 'x',
              href: 'https://x.com/example',
              ariaLabel: 'asyncode.ai on X',
            },
            {
              platform: 'linkedin',
              href: '#',
              ariaLabel: 'Invalid placeholder link',
            },
          ]}
        />,
      );
    });

    const renderedSocialLinks = Array.from(
      footerHost.querySelectorAll<HTMLAnchorElement>('a.footer-social-link'),
    );
    expect(renderedSocialLinks).toHaveLength(3);
    expect(renderedSocialLinks.map((a) => a.getAttribute('aria-label'))).toEqual([
      'asyncode.ai on LinkedIn',
      'asyncode.ai on GitHub',
      'asyncode.ai on X',
    ]);
    for (const socialAnchor of renderedSocialLinks) {
      expect(socialAnchor.getAttribute('target')).toBe('_blank');
      expect(socialAnchor.getAttribute('rel')).toBe('noopener noreferrer');
      const iconSvg = socialAnchor.querySelector('svg');
      expect(iconSvg).not.toBeNull();
      expect(iconSvg?.getAttribute('aria-hidden')).toBe('true');
    }

    act(() => {
      footerRoot.unmount();
    });
  });

  it('supports scroll state, accessible mobile navigation, reduced motion, monochrome tokens, overflow rules, and *.asyncode.dev preview host', () => {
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

    // Mobile menu disclosure contract + keyboard Escape focus return + desktop resize reset
    const toggle = container.querySelector<HTMLButtonElement>('.topbar-menu-toggle')!;
    const nav = container.querySelector<HTMLElement>('#primary-navigation')!;

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe('primary-navigation');
    expect(toggle.getAttribute('aria-label')).toBe('Open menu');
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(header.classList.contains('is-menu-open')).toBe(false);

    act(() => toggle.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Close menu');
    expect(nav.classList.contains('is-open')).toBe(true);
    expect(header.classList.contains('is-menu-open')).toBe(true);
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual([
      '#how',
      '#capabilities',
      '#comparison',
      '#use-cases',
    ]);

    act(() => nav.querySelector<HTMLAnchorElement>('a[href="#how"]')?.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Open menu');
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(header.classList.contains('is-menu-open')).toBe(false);

    // Pressing Escape closes the open mobile menu and restores focus to the toggle button
    act(() => {
      toggle.click();
      nav.querySelector<HTMLAnchorElement>('a[href="#capabilities"]')?.focus();
    });
    expect(nav.classList.contains('is-open')).toBe(true);
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(document.activeElement).toBe(toggle);

    // Resizing viewport to >= 1024px resets mobile menu state
    act(() => toggle.click());
    expect(nav.classList.contains('is-open')).toBe(true);
    act(() => {
      Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true });
      window.dispatchEvent(new Event('resize'));
    });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('is-open')).toBe(false);

    // Heading hierarchy & section aria-labelledby integrity (zero skipped heading levels)
    expect(container.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    for (const section of Array.from(container.querySelectorAll('main > section'))) {
      const labelledBy = section.getAttribute('aria-labelledby');
      expect(labelledBy).toBeTruthy();
      const targetHeading = container.querySelector(`[id="${labelledBy}"]`);
      expect(targetHeading).not.toBeNull();
      expect(['H1', 'H2']).toContain(targetHeading?.tagName);
    }

    // Reduced-motion JS behavior: skips scroll-fade animation class when prefers-reduced-motion matches
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    const reducedContainer = renderApp();
    expect(reducedContainer.querySelectorAll('.will-animate')).toHaveLength(0);

    // Strict monochrome tokens, responsive breakpoints, overflow guardrails, and preview host config
    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const globalsCss = readFileSync(resolve(projectRoot, 'src/styles/globals.css'), 'utf-8');
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    const viteConfig = readFileSync(resolve(projectRoot, 'vite.config.ts'), 'utf-8');

    const allowedHexPalette = new Set([
      '#000000',
      '#09090b',
      '#18181b',
      '#27272a',
      '#71717a',
      '#e4e4e7',
      '#f4f4f5',
      '#ffffff',
    ]);
    const hexMatches = `${tokensCss}\n${globalsCss}\n${sectionsCss}`.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    for (const hex of hexMatches) {
      expect(allowedHexPalette.has(hex.toLowerCase()), `Disallowed color hex: ${hex}`).toBe(true);
    }

    // Verify all rendered and index.html-referenced SVG & PNG assets are strictly monochrome
    const indexHtml = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');
    const referencedSvgPaths = new Set<string>(['/favicon.svg', '/assets/brand/asyncode-mark-mono-black.svg']);
    for (const img of Array.from(reducedContainer.querySelectorAll<HTMLImageElement>('img[src$=".svg"]'))) {
      referencedSvgPaths.add(img.getAttribute('src')!);
    }
    expect(indexHtml).toContain('/assets/brand/asyncode-mark-mono-black.svg');
    for (const svgHref of referencedSvgPaths) {
      const svgDiskPath = resolve(projectRoot, 'public', svgHref.replace(/^\//, ''));
      const svgRaw = readFileSync(svgDiskPath, 'utf-8');
      const svgHexes = svgRaw.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      expect(svgHexes.length).toBeGreaterThan(0);
      for (const hex of svgHexes) {
        expect(
          allowedHexPalette.has(hex.toLowerCase()),
          `Disallowed SVG color ${hex} in ${svgHref}`,
        ).toBe(true);
      }
    }

    // Verify board.png matches the exact supplied repository asset (1600x1530, unmodified binary)
    const pngBytes = readFileSync(resolve(projectRoot, 'public/assets/img/board.png'));
    expect(pngBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
    const pngWidth = pngBytes.readUInt32BE(16);
    const pngHeight = pngBytes.readUInt32BE(20);
    expect(pngWidth).toBe(1600);
    expect(pngHeight).toBe(1530);
    expect(pngBytes.length).toBe(169641);
    const gitBlobHeader = Buffer.from(`blob ${pngBytes.length}\0`, 'utf-8');
    const gitBlobSha1 = createHash('sha1').update(gitBlobHeader).update(pngBytes).digest('hex');
    expect(gitBlobSha1).toBe('ca1bcbec148db5b5ec45800858ad4ab6860db726');

    // Ensure sections.css never hardcodes monospace font stacks instead of var(--font-mono)
    expect(sectionsCss).not.toContain('monospace');
    expect(globalsCss).toContain('code {');
    expect(globalsCss).toContain('font-family: var(--font-mono);');

    expect(tokensCss).toContain('--color-bg: #000000;');
    expect(tokensCss).toContain('--color-bg-soft: #09090b;');
    expect(tokensCss).toContain('--color-bg-card: #18181b;');
    expect(tokensCss).toContain('--color-fg: #ffffff;');
    expect(tokensCss).toContain('--color-accent: #ffffff;');
    expect(tokensCss.toLowerCase()).not.toContain('#2f5bff');
    expect(sectionsCss.toLowerCase()).not.toContain('radial-gradient');

    expect(globalsCss).toContain(':focus-visible');
    expect(globalsCss).toContain('overflow-x: clip;');
    expect(globalsCss).toContain('prefers-reduced-motion: reduce');
    expect(sectionsCss).toContain('@media (max-width: 1199px)');
    expect(sectionsCss).toContain('@media (max-width: 1023px)');
    expect(sectionsCss).toContain('@media (max-width: 767px)');
    expect(sectionsCss).toContain('@media (max-width: 639px)');
    expect(sectionsCss).toContain('@media (max-width: 400px)');
    expect(sectionsCss).toContain('content: attr(data-label);');
    expect(sectionsCss).toContain('env(safe-area-inset-bottom, 0px)');
    expect(viteConfig).toContain('.asyncode.dev');
    expect(viteConfig).toMatch(/preview:\s*\{[\s\S]*?allowedHosts:\s*\[\s*['"]\.asyncode\.dev['"]\s*\]/);
  });
});
