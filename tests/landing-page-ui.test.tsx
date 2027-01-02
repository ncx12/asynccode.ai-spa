import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import Footer from '../src/components/Footer';
import { HERO_VALUE_ITEMS } from '../src/components/Hero';
import { PRICING_PLANS } from '../src/components/Pricing';
import { NAV_LINKS, PANEL_REGISTER_FREE_URL, PANEL_REGISTER_URL, SOCIAL_LINKS, VSCODE_MARKETPLACE_URL } from '../src/constants/navigation';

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
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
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
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  vi.restoreAllMocks();
});

it('opens the contact modal with the topic for each contact CTA', () => {
  const container = host!;
  const cases = [
    ['.final-cta-panel button.cta-btn-secondary', 0, 'Book a live demo'],
    ['.final-cta-panel button.cta-btn-secondary', 1, 'Contact us'],
    ['.pricing-enterprise-bar button.cta-btn', 0, 'Enterprise plan'],
    ['.company-automations-panel button.cta-btn', 0, 'Company-wide automation'],
  ] as const;
  for (const [selector, index, title] of cases) {
    const button = container.querySelectorAll<HTMLButtonElement>(selector)[index];
    expect(button).toBeDefined();
    act(() => button!.click());
    expect(document.querySelector('.contact-modal__title')?.textContent).toBe(title);
    const close = document.querySelector<HTMLButtonElement>('.contact-modal__close');
    expect(close).not.toBeNull();
    act(() => close!.click());
  }
  expect(document.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);
});

describe('asyncode.ai EN technical landing - UI, content, and accessibility regression suite', () => {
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

    // Ordered sections inside <main> matching ui-spec.md and spec.md
    const sectionIds = Array.from(mains[0]!.querySelectorAll(':scope > section')).map((section) =>
      section.getAttribute('id'),
    );
    expect(sectionIds).toEqual([
      'hero',
      'shift',
      'vscode',
      'ai-assistant',
      'how',
      'quality',
      'cost-control',
      'telemetry',
      'proof',
      'comparison',
      'pricing',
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

    // The landing content has one H1 and its section headings in document order
    const h1s = Array.from(container.querySelectorAll('h1'));
    const h2s = Array.from(container.querySelectorAll('main h2'));
    expect(h1s).toHaveLength(1);
    expect(h1s[0]?.textContent).toContain('Run a multi-agent software factory.');
    expect(h1s[0]?.querySelector('.hero-title-line')?.textContent).toBe('Blueprint first. Code Health gated.');

    expect(h2s.map((h) => h.textContent?.trim())).toEqual([
      'IDE copilots speed up typing. They still bottleneck on one human per terminal.',
      'Product delegates from the browser. Engineers stay in the process across multiple remotes from VS Code.',
      'Start from a single ticket-or drop in a full PRD.',
      'One closed loop, from intake to merge-and back into the next ticket.',
      'Deterministic tests first. A second model next. You stay in control throughout.',
      'One complexity slider sizes the process, the models, and the spend.',
      'Every decision, diff, and cent accounted for.',
      'Asyncode built asyncode.ai in 1 day.',
      'Why teams choose an async factory over single-agent tools.',
      'Plans for every stage of your backlog.',
      'Ready to close the loop on your next ticket?',
    ]);
  });

  it('exposes the canonical navigation links, Closed SDLC and Pricing anchors, demo CTA, and persistent same-tab panel.asyncode.ai login', () => {
    const container = host!;

    const expectedNav = NAV_LINKS.map(({ href, label }) => ({ href, label }));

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

    const sdlcNavLink = container.querySelector<HTMLAnchorElement>('.topbar-nav a[href="#ai-assistant"]');
    expect(sdlcNavLink?.textContent?.trim()).toBe('Closed SDLC');
    expect(container.querySelector('section#ai-assistant')).not.toBeNull();

    // "Pricing" anchor appears immediately after "Comparison" and resolves to exactly one <section id="pricing">
    const pricingNavLink = container.querySelector<HTMLAnchorElement>(
      '.topbar-nav a[href="#pricing"]',
    );
    expect(pricingNavLink).not.toBeNull();
    expect(pricingNavLink?.textContent?.trim()).toBe('Pricing');
    expect(pricingNavLink?.previousElementSibling?.getAttribute('href')).toBe('#comparison');
    expect(container.querySelectorAll('section#pricing')).toHaveLength(1);

    // Persistent login link to https://panel.asyncode.ai/login opening in the same tab
    const loginLink = container.querySelector<HTMLAnchorElement>('a.topbar-login');
    expect(loginLink).not.toBeNull();
    expect(loginLink?.textContent?.trim()).toBe('Log in');
    expect(loginLink?.getAttribute('href')).toBe('https://panel.asyncode.ai/login');
    expect(loginLink?.getAttribute('target')).toBeNull();
    expect(loginLink?.getAttribute('rel')).toBeNull();

    // Primary topbar CTA and desktop action order (secondary Log in before primary CTA)
    const topbarCta = container.querySelector<HTMLAnchorElement>('a.topbar-cta');
    expect(topbarCta).not.toBeNull();
    expect(topbarCta?.textContent?.trim()).toBe('Start free');
    expect(topbarCta?.getAttribute('href')).toBe('https://panel.asyncode.ai/en/register?plan=free');
    expect(topbarCta?.getAttribute('target')).toBeNull();

    const topbarActionLabels = Array.from(
      container.querySelectorAll('.topbar-actions a'),
    ).map((a) => a.textContent?.trim());
    expect(topbarActionLabels).toEqual(['Log in', 'Start free']);
  });

  it('shows the delivery proof and three onboarding steps before the final CTA', () => {
    const proof = host!.querySelector('#proof');
    expect(proof?.querySelector('.proof-stat-value')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('8 PRs in 1 day');
    expect(proof?.querySelectorAll('.proof-facts li')).toHaveLength(3);
    expect(proof?.textContent).toContain('Asyncode builds Asyncode.');

    const start = host!.querySelector('#contact .start-steps');
    expect(start?.getAttribute('role')).toBe('group');
    const headingId = start?.getAttribute('aria-labelledby');
    expect(start?.querySelector('h3')?.id).toBe(headingId);
    expect(start?.querySelector('h3')?.textContent).toBe('Start in 2 minutes');
    expect(start?.nextElementSibling?.classList.contains('final-cta-panel')).toBe(true);
    expect(Array.from(start!.querySelectorAll('ol > li > span:last-child'), (step) => step.textContent))
      .toEqual([
        'Connect GitHub, GitLab or local repo',
        'Pick BYOK (0% markup) or Managed AI (ready in 60s)',
        'Describe your first ticket, steer the flow & merge a previewed PR',
      ]);

    const register = start?.querySelector('a.cta-btn');
    expect(register?.textContent?.trim()).toBe('Start free ($0 · $5 AI credits) →');
    expect(register?.getAttribute('href')).toBe(PANEL_REGISTER_FREE_URL);
    expect(register?.getAttribute('target')).toBeNull();
  });

  it('excludes retired claims from the SDLC sections', () => {
    for (const id of ['hero', 'shift', 'vscode', 'ai-assistant']) {
      const section = host!.querySelector(`section#${id}`);
      expect(section, id).not.toBeNull();
      expect(section!.textContent, id).not.toMatch(/babysit/i);
      if (id === 'ai-assistant') {
        expect(section!.textContent).not.toMatch(/zero\s+schema\s+conflicts/i);
      }
    }
  });

  it('renders Hero copy, self-serve CTAs, 5 value items, and the product window instead of board.png', () => {
    const container = host!;
    const heroSection = container.querySelector('section#hero')!;
    const header = container.querySelector('header.topbar')!;
    const footer = container.querySelector('footer.site-footer')!;

    expect(heroSection.classList.contains('section-hero')).toBe(true);
    expect(heroSection.classList.contains('has-gradient')).toBe(true);
    expect(container.querySelector('section#hero.section-hero.has-gradient')).not.toBeNull();

    const heroDotFieldCanvases = heroSection.querySelectorAll(
      'canvas.hero-dot-field[aria-hidden="true"]',
    );
    expect(heroDotFieldCanvases).toHaveLength(1);
    expect(heroSection.firstElementChild).toBe(heroDotFieldCanvases[0]);
    expect(heroDotFieldCanvases[0]?.getAttribute('style')).toBeNull();

    expect(
      heroSection.querySelector('h1#hero-heading')?.textContent?.replace(/\s+/g, ' ').trim(),
    ).toBe('Run a multi-agent software factory. Blueprint first. Code Health gated.');

    const heroPrimaryCtas = heroSection.querySelectorAll<HTMLAnchorElement>('a.cta-btn');
    const heroSecondaryCta = heroSection.querySelector<HTMLAnchorElement>('a.cta-btn-secondary');
    expect(heroPrimaryCtas).toHaveLength(1);
    expect(PANEL_REGISTER_URL).toBe('https://panel.asyncode.ai/en/register');
    expect(heroPrimaryCtas[0]?.textContent?.trim()).toBe('Start free and get $5 AI credits');
    expect(heroPrimaryCtas[0]?.getAttribute('href')).toBe('https://panel.asyncode.ai/en/register?plan=free');
    expect(heroSecondaryCta?.textContent?.trim()).toBe('Explore VS Code Extension');
    expect(heroSecondaryCta?.getAttribute('href')).toBe('#vscode');
    const heroDemoLink = heroSection.querySelector<HTMLAnchorElement>('a.hero-demo-link');
    expect(heroDemoLink?.textContent?.trim()).toBe('Design Partners: 3 mo Team free (5 spots)');
    expect(heroDemoLink?.getAttribute('href')).toBe('#design-partners');
    expect(heroSection.querySelector('.hero-eyebrow')?.textContent).toBe(
      'MULTI-AGENT SOFTWARE FACTORY · BLUEPRINT · CODE HEALTH · SANDBOXES · DEPLOYMENTS',
    );

    const note = heroSection.querySelector('.hero-cta-note');
    expect(note?.textContent).toBe('No credit card required · BYOK (0% markup) or Managed AI');
    expect(heroSection.querySelector('.hero-actions')?.nextElementSibling).toBe(note);
    const lead = heroSection.querySelector('.hero-lead')?.textContent?.replace(/\s+/g, ' ');
    expect(lead).toContain('closed-loop multi-agent SDLC platform');
    expect(lead).toContain('isolated git worktree and Docker sandbox');
    expect(lead).toContain('Execution Blueprint');
    expect(lead).toContain('5-pillar Code Health & SAST');
    expect(lead).toContain('Claude, OpenAI, and Gemini');
    expect(lead).toContain('Release Pipelines');
    expect(container.textContent).not.toMatch(/GitHub (?:Starter )?credits/i);

    const valueStrip = heroSection.querySelector('.hero-visual-col > ul.hero-arch-strip');
    expect(valueStrip?.getAttribute('aria-label')).toBe('Why teams start today');
    expect(heroSection.querySelector('.hero-copy ul.hero-arch-strip')).toBeNull();
    const valueItems = Array.from(heroSection.querySelectorAll('.hero-arch-item')).map((el) =>
      el.textContent?.trim(),
    );
    expect(HERO_VALUE_ITEMS).toEqual([
      'Execution Blueprint: subtasks, file scope & USD estimate before coding',
      'Multi-Agent team across Claude, OpenAI & Gemini in Docker worktrees',
      '5-Pillar Code Health (SOLID, DRY, SAST/SCA) + Pre-Merge Delta Gate',
      'Click-to-PR directly inside live *.asyncode.dev sandboxes',
      'Release Pipeline: Risk Card, Smoke Tests, 1-click Rollback & VS Code/MCP',
    ]);
    expect(valueItems).toEqual([...HERO_VALUE_ITEMS]);

    // Brand logos with explicit dimensions and alt text (color in header, monochrome in footer)
    const brandLink = header.querySelector<HTMLAnchorElement>('a.topbar-brand');
    expect(brandLink).not.toBeNull();
    expect(brandLink?.getAttribute('href')).toBe('#hero');
    expect(brandLink?.getAttribute('aria-label')).toBe('asyncode.ai home');

    const desktopLogo = header.querySelector(
      'img.topbar-logo-desktop[src="/assets/brand/asyncode-logo-color.svg"]',
    );
    expect(desktopLogo).not.toBeNull();
    expect(desktopLogo?.getAttribute('alt')).toBe('asyncode.ai');
    expect(desktopLogo?.getAttribute('width')).toBe('155');
    expect(desktopLogo?.getAttribute('height')).toBe('28');

    const mobileLogo = header.querySelector(
      'img.topbar-logo-mobile[src="/assets/brand/asyncode-mark-color.svg"]',
    );
    expect(mobileLogo).not.toBeNull();
    expect(mobileLogo?.getAttribute('alt')).toBe('asyncode.ai');
    expect(mobileLogo?.getAttribute('width')).toBe('23');
    expect(mobileLogo?.getAttribute('height')).toBe('28');

    expect(header.querySelectorAll('a.topbar-brand img')).toHaveLength(2);
    expect(header.querySelector('img[src*="mono"]')).toBeNull();

    const footerLogo = footer.querySelector('img[src="/assets/brand/asyncode-logo-mono-white.svg"]');
    expect(footerLogo).not.toBeNull();
    expect(footerLogo?.getAttribute('alt')).toBe('asyncode.ai');
    expect(footerLogo?.getAttribute('width')).toBe('133');
    expect(footerLogo?.getAttribute('height')).toBe('24');
    expect(footer.querySelector('img[src*="-color.svg"]')).toBeNull();

    // Hero shows the product in action instead of the internal brand board
    expect(heroSection.querySelector('img[src*="board.png"]')).toBeNull();
    expect(heroSection.querySelector('figcaption')).toBeNull();
    expect(heroSection.textContent).not.toContain('brand identity board');

    const heroVisual = heroSection.querySelector('figure.hero-visual');
    expect(heroVisual?.getAttribute('role')).toBeNull();
    expect(heroVisual?.getAttribute('aria-label')).toMatch(/^asyncode\.ai product preview:/);

    const productWindows = Array.from(heroVisual?.querySelectorAll('.hero-product-window') ?? []);
    expect(productWindows).toHaveLength(1);

    const [vscodeWindow] = productWindows;
    expect(vscodeWindow?.getAttribute('data-surface')).toBe('vscode');

    expect(existsSync(resolve(projectRoot, 'public/assets/video/hero-vscode-demo-v2.webm'))).toBe(true);
    expect(existsSync(resolve(projectRoot, 'public/assets/video/hero-vscode-poster-v2.png'))).toBe(true);

    const video = vscodeWindow?.querySelector<HTMLVideoElement>('video.hero-product-video');
    expect(video).not.toBeNull();
    expect(video?.getAttribute('poster')).toBe('/assets/video/hero-vscode-poster-v2.png');
    expect(video?.getAttribute('width')).toBe('1200');
    expect(video?.getAttribute('height')).toBe('750');
    expect(video?.muted).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.playsInline).toBe(true);
    const source = video?.querySelector('source');
    expect(source?.getAttribute('src')).toBe('/assets/video/hero-vscode-demo-v2.webm');
    expect(source?.getAttribute('type')).toBe('video/webm');

    const playbackBtn = vscodeWindow?.querySelector<HTMLButtonElement>(
      'button.hero-product-playback-btn',
    );
    expect(playbackBtn).not.toBeNull();
    expect(playbackBtn?.getAttribute('aria-label')).toMatch(/product walkthrough/i);

    expect(vscodeWindow?.querySelector('.hero-product-status')?.textContent?.trim()).toBe(
      'APPROVED',
    );
    const previewUrl = vscodeWindow?.querySelector('code.hero-product-url');
    expect(previewUrl?.textContent).toBe('https://pr-418.asyncode.dev');
    expect(previewUrl?.closest('a')).toBeNull();
    expect(vscodeWindow?.querySelector('.hero-product-cost')?.textContent).toBe(
      '$0.38 · 84% KV-Cache',
    );
  });

  it('keeps Hero Live/APPROVED status text at WCAG AA (>= 4.5:1) on the tinted success background in both themes', () => {
    const heroCss = readFileSync(resolve(projectRoot, 'src/styles/hero-product.css'), 'utf-8');
    for (const selector of ['.hero-product-live', '.hero-product-status']) {
      const body = heroCss.match(new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
      expect(body).toContain('background-color: var(--color-accent-success-soft)');
      expect(body).toMatch(/[^-]color: var\(--color-accent-success-on-soft\)/);
    }

    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const lightStart = tokensCss.indexOf('--color-bg: #ffffff');
    const themes = [tokensCss.slice(0, lightStart), tokensCss.slice(lightStart)];
    const read = (block: string, name: string): string =>
      block.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim() ?? '';
    const parse = (value: string): { rgb: number[]; alpha: number } => {
      const hex = value.match(/^#([0-9a-f]{6})$/i)?.[1];
      if (hex) return { rgb: [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)), alpha: 1 };
      const parts = value.match(/rgba\(([^)]+)\)/)?.[1].split(',').map(Number) ?? [];
      return { rgb: parts.slice(0, 3), alpha: parts[3] };
    };
    const luminance = (rgb: number[]): number => {
      const [r, g, b] = rgb.map((c) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    for (const block of themes) {
      const text = parse(read(block, '--color-accent-success-on-soft')).rgb;
      const tint = parse(read(block, '--color-accent-success-soft'));
      expect(text).toHaveLength(3);
      for (const baseName of ['--color-bg-card', '--color-bg-soft']) {
        const base = parse(read(block, baseName)).rgb;
        const surface = base.map((c, i) => tint.rgb[i] * tint.alpha + c * (1 - tint.alpha));
        const [hi, lo] = [luminance(text), luminance(surface)].sort((a, b) => b - a);
        expect((hi + 0.05) / (lo + 0.05)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('enforces exact section item counts, Comparison heading, and Multi-LLM cost-control labels', () => {
    const container = host!;

    // Section 2: The Shift (2 contrast columns)
    const shiftCards = Array.from(container.querySelectorAll('#shift .shift-card'));
    expect(shiftCards).toHaveLength(2);
    expect(shiftCards[0]?.querySelector('h3')?.textContent).toContain('Single IDE Assistant');
    expect(shiftCards[1]?.querySelector('h3')?.textContent).toContain('Multi-Agent Closed-Loop SDLC');
    const points = shiftCards.map((card) =>
      Array.from(card.querySelectorAll('li'), (item) => item.textContent?.replace(/\s+/g, ' ')),
    );
    expect(points[0]).toEqual([
      expect.stringContaining('one local branch and one synchronous prompt loop'),
      expect.stringContaining('Execution Blueprint'),
      expect.stringContaining('SAST regressions'),
      expect.stringContaining('clicking directly inside a live sandbox'),
    ]);
    expect(points[1]).toEqual([
      expect.stringContaining('Specialized roles (Architect, Designer, Developer, Reviewer)'),
      expect.stringContaining('Execution Blueprint'),
      expect.stringContaining('5-pillar Code Health + SAST/SCA'),
      expect.stringContaining('live *.asyncode.dev sandboxes'),
      expect.stringContaining('Release Pipelines'),
    ]);

    // Section 4: Repo-aware AI Assistant (Single FR + Big Doc / PRD -> Sequential PR Chain)
    const assistantSection = container.querySelector('section#ai-assistant')!;
    expect(assistantSection).not.toBeNull();
    expect(assistantSection.querySelectorAll('.assistant-mode-card')).toHaveLength(2);
    expect(assistantSection.textContent).toContain('MODE 01 · SINGLE FR');
    expect(assistantSection.textContent).toContain('MODE 02 · BIG DOC / FULL PRD');
    expect(existsSync(resolve(projectRoot, 'public/assets/video/ai-assistant-demo.webm'))).toBe(true);
    expect(existsSync(resolve(projectRoot, 'public/assets/video/ai-assistant-poster.png'))).toBe(true);
    const assistantVideo = assistantSection.querySelector<HTMLVideoElement>('video.assistant-video');
    expect(assistantVideo?.getAttribute('poster')).toBe('/assets/video/ai-assistant-poster.png');
    expect(assistantVideo?.querySelector('source')?.getAttribute('src')).toBe(
      '/assets/video/ai-assistant-demo.webm',
    );

    const howSection = container.querySelector('section#how')!;
    expect(howSection.textContent).toContain('Architect → Designer → Developer → Reviewer');
    const stepNums = Array.from(howSection.querySelectorAll('.how-step-num')).map((el) =>
      el.textContent?.trim(),
    );
    expect(stepNums).toEqual(['01', '02', '03', '04']);
    const stepTitles = Array.from(howSection.querySelectorAll('.how-stage-title')).map((el) =>
      el.textContent?.trim(),
    );
    expect(stepTitles).toEqual([
      'Connect Repo & Delegate',
      'Architecture, Spec & Execution Blueprint',
      'Parallel Implementation in Isolated Worktrees',
      'Visual Audit, Review, Merge & Deploy',
    ]);
    expect(howSection.querySelector('#execution-blueprint')).not.toBeNull();
    expect(howSection.querySelector('#execution-blueprint-heading')?.textContent).toContain(
      'Execution Blueprint',
    );

    // Section 7: Adaptive Cost Engine (condensed single-view control plane, zero collapsed details)
    const multiLlmSection = container.querySelector('section#cost-control')!;
    expect(multiLlmSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe(
      'ADAPTIVE COST ENGINE',
    );
    expect(multiLlmSection.querySelectorAll('details')).toHaveLength(0);
    expect(multiLlmSection.querySelector('.cost-results')?.textContent).toContain(
      'Input-token savings',
    );
    expect(multiLlmSection.querySelector('.cost-results')?.textContent).toContain(
      'KV-cache hit rate',
    );
    expect(multiLlmSection.querySelector('.multi-llm-grid')).toBeNull();
    expect(multiLlmSection.textContent).not.toContain('60–75%');
    const allowedPercentages = [
      '10%', '70%', '72%', '74%', '75%', '77%',
      '78%', '79%', '80%', '81%', '82%', '83%', '84%', '85%',
      '86%', '87%', '88%', '89%', '90%', '91%', '92%', '93%', '94%',
      '78–94%',
    ];
    const renderedPercentages = multiLlmSection.textContent?.match(/(?:\d+–)?\d+%/g) ?? [];
    for (const percentage of renderedPercentages) {
      expect(allowedPercentages).toContain(percentage);
    }

    // Controlled Telemetry (2 telemetry callouts + analyst)
    const telemetrySection = container.querySelector('section#telemetry')!;
    const calloutTitles = Array.from(
      telemetrySection.querySelectorAll('.showcase-callout-title'),
    ).map((el) => el.textContent?.trim());
    expect(calloutTitles).toEqual([
      'Lifecycle Timeline',
      'Token & Cost Ledger',
    ]);
    expect(telemetrySection.querySelector('.telemetry-analyst h3')?.textContent).toBe('AI Telemetry Analyst');

    // Section 10: Comparison table (4 tool columns + 13 capability rows + lead + accessible table headers)
    const comparisonSection = container.querySelector('section#comparison')!;
    expect(comparisonSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe(
      'HOW WE COMPARE',
    );
    expect(comparisonSection.querySelector('h2')?.textContent?.trim()).toBe(
      'Why teams choose an async factory over single-agent tools.',
    );
    expect(
      comparisonSection.querySelector('header .section-lead')?.textContent?.replace(/\s+/g, ' ').trim(),
    ).toBe(
      'IDE assistants help inside one editor session. asyncode.ai runs the whole loop (spec, tests, cross-model review, preview and merge) across several repositories in parallel, with the cost of every step on record.',
    );
    const table = comparisonSection.querySelector('table.comparison-table')!;
    expect(table).not.toBeNull();
    expect(table.querySelector('caption')?.textContent?.trim().length).toBeGreaterThan(0);

    const colHeaders = Array.from(table.querySelectorAll('thead th[scope="col"]')).map((th) =>
      th.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(colHeaders).toEqual([
      'Capability',
      'IDE Copilots & VS Code Agents View (Cursor / Copilot / VS Code Agents View)',
      'Black-Box Cloud Agents (Devin / Factory)',
      'PR Review Bots (CodeRabbit / Greptile)',
      'asyncode.ai',
    ]);

    const expectedRows = [
      [
        'Closed-loop SDLC (intake → merge → next ticket)',
        'Per-session, in-editor',
        'Task-scoped',
        'Review stage only',
        'Yes (AI Intake → spec → test gate → cross-model review → preview → merge → Time Points → follow-up FR)',
      ],
      [
        'Asynchronous background execution',
        'No (IDE-bound)',
        'Yes',
        'Partial (review only)',
        'Yes (parallel worktrees)',
      ],
      [
        'Large tickets & Epics',
        'Manual split',
        'Single task',
        'No',
        'Yes (auto-split into child tickets, parallel agents, lossless conflict resolution & auto-merge)',
      ],
      [
        'Full specs, PRDs & Pre-Flight Execution Blueprint',
        'Manual',
        'Opaque',
        'No',
        'Yes (spec.md + plan.md + tasks.md + editable Execution Blueprint with file-scope guardrails & USD estimate before code)',
      ],
      [
        'In-flight chat & agent Q&A',
        'Synchronous, in-editor',
        'Limited',
        'PR comments only',
        'Yes (Live Agent Stream, steer from the task chat, agents ask via awaiting_user_input)',
      ],
      [
        'Native VS Code Extension (Virtual Diffs, Collision Radar, Multi-Project) + MCP',
        'Local-only IDE',
        'No (separate desktop IDE)',
        'Comment inline only',
        'Yes (VS Code Extension + MCP Server)',
      ],
      [
        '5-Pillar Code Health, SAST/SCA & Pre-Merge Health Delta',
        'Chat context only',
        'Web DeepWiki (Devin)',
        'Lint comments only',
        'Yes (SOLID/DRY/SAST/SCA + Git churn hotspots + Pre-Merge Delta Gate + Advisor → 1-click FR)',
      ],
      [
        'Live Sandboxes & Click-to-PR directly from the running UI',
        'No',
        'Limited',
        'No',
        'Yes (ui-spec.md + multi-DB *.asyncode.dev sandboxes + Click-to-PR overlay with DOM selector + Visual Audit)',
      ],
      [
        'Deterministic Code Test Gate + Cross-Model Review',
        'No',
        'Single-stack',
        'Comments only',
        'Yes (typecheck, tests, SAST & Health Delta first, then cross-model review + fix loops)',
      ],
      [
        'Release Pipelines, Post-Deploy Smoke Tests & 1-Click Rollback',
        'No',
        'No',
        'No',
        'Yes (staging → prod via SSH/Webhook/Actions, Release Risk Card, HTTP + Playwright Smoke Tests, 1-click Rollback & Sentry → Fix FR)',
      ],
      [
        'Cost & quality telemetry',
        'No',
        'Opaque credits',
        'No',
        'Yes (USD per step & per run, KV-Cache, Before vs. After Time Points, AI Telemetry Analyst)',
      ],
      [
        'Multi-LLM Cost Routing & BYOK',
        'Manual / sub-bound',
        'Opaque ACUs / no BYOK',
        'Fixed',
        '10-level routing + Free $0 + BYOK (0% markup)',
      ],
      [
        'Built-in Factory Constitutions (start immediately without prompt engineering)',
        'Manual rules files',
        'Opaque',
        'Manual review instructions',
        'Yes (SOLID / DRY / KISS / Zero Placeholder, editable on Team+)',
      ],
      [
        'Built for POs, CTOs & Agencies (RBAC)',
        'Dev-only',
        'Dev-focused',
        'Dev-only',
        'Yes (PO in Web ↔ Dev in VS Code + RBAC)',
      ],
    ];

    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    expect(bodyRows).toHaveLength(14);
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
        'IDE Copilots & VS Code Agents View (Cursor / Copilot / VS Code Agents View)',
        'Black-Box Cloud Agents (Devin / Factory)',
        'PR Review Bots (CodeRabbit / Greptile)',
        'asyncode.ai',
      ]);
    }

    // Comparison: Use Cases (4 cards + shared 20x20 StrokeIcon SVGs)
    const useCaseTitles = Array.from(
      container.querySelectorAll('.use-cases .use-case-title'),
    ).map((el) => el.textContent?.trim());
    expect(useCaseTitles).toEqual([
      'Software Houses & Agencies',
      'SaaS Product Teams (5–50)',
      'Technical Founders & CTOs',
      'Design system / UI kit',
    ]);
    const useCaseSvgs = Array.from(container.querySelectorAll('.use-cases .use-case-icon svg'));
    expect(useCaseSvgs).toHaveLength(4);
    expect(
      container.querySelector('.use-case-card:last-child .use-case-description')?.textContent,
    ).toBe(
      'Build a component library with design tokens and light and dark themes, then use it across complex, responsive layouts.',
    );
    for (const svg of useCaseSvgs) {
      expect(svg.getAttribute('width')).toBe('20');
      expect(svg.getAttribute('height')).toBe('20');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    // Technical tokens formatted via semantic <code> across sections
    const howCodeTokens = Array.from(howSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(howCodeTokens).toEqual(
      expect.arrayContaining(['spec.md', 'ui-spec.md', 'tasks.md', 'git worktree', '*.asyncode.dev', 'APPROVED']),
    );
    const multiLlmCodeTokens = Array.from(multiLlmSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(multiLlmCodeTokens).toEqual(
      expect.arrayContaining(['minModel', 'maxModel', 'awaiting_user_input']),
    );
    const comparisonCodeTokens = Array.from(comparisonSection.querySelectorAll('code')).map((el) =>
      el.textContent?.trim(),
    );
    expect(comparisonCodeTokens).toEqual(
      expect.arrayContaining([
        'spec.md',
        'plan.md',
        'tasks.md',
        'awaiting_user_input',
        'ui-spec.md',
        '*.asyncode.dev',
      ]),
    );

    // Section 12: Final CTA
    const contactSection = container.querySelector('section#contact')!;
    expect(container.querySelectorAll('form')).toHaveLength(0);
    const finalPrimaryCta = contactSection.querySelector<HTMLAnchorElement>('.final-cta-panel a.cta-btn');
    const finalSecondaryCtas = Array.from(
      contactSection.querySelectorAll<HTMLButtonElement>('.final-cta-panel button.cta-btn-secondary'),
    );
    expect(finalPrimaryCta?.textContent?.trim()).toBe('Start free ($0 · $5 AI credits)');
    expect(finalPrimaryCta?.getAttribute('href')).toBe(PANEL_REGISTER_FREE_URL);
    expect(finalSecondaryCtas.map((cta) => cta.textContent?.trim())).toEqual(['Book a live demo', 'Contact us']);
    expect(container.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);
  });

  it('renders the Pricing v3 region, 4 self-serve plans (Free $0 / Starter $29 / Team $149 featured / Agency $399), the Enterprise bar, 7 card CTA destinations, container-scroll table CSS, and closes the mobile menu when Pricing is selected', () => {
    const container = host!;
    const header = container.querySelector('header.topbar')!;
    const toggle = container.querySelector<HTMLButtonElement>('.topbar-menu-toggle')!;
    const nav = container.querySelector<HTMLElement>('#primary-navigation')!;

    // Topbar link targets #pricing and clicking it closes an open mobile menu
    const topbarPricingLink = nav.querySelector<HTMLAnchorElement>('a[href="#pricing"]');
    expect(topbarPricingLink).not.toBeNull();
    expect(topbarPricingLink?.textContent?.trim()).toBe('Pricing');

    act(() => toggle.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(nav.classList.contains('is-open')).toBe(true);
    expect(header.classList.contains('is-menu-open')).toBe(true);

    act(() => topbarPricingLink?.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Open menu');
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(header.classList.contains('is-menu-open')).toBe(false);

    // Pricing region placement & accessible labelling
    const pricingSection = container.querySelector<HTMLElement>('section#pricing')!;
    expect(pricingSection).not.toBeNull();
    expect(pricingSection.previousElementSibling?.id).toBe('comparison');
    expect(pricingSection.nextElementSibling?.id).toBe('contact');
    expect(pricingSection.getAttribute('role')).toBe('region');
    expect(pricingSection.getAttribute('aria-labelledby')).toBe('pricing-heading');
    expect(pricingSection.getAttribute('data-ai-mode')).toBe('byok');

    expect(pricingSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe('PRICING');
    const pricingHeading = pricingSection.querySelector<HTMLHeadingElement>('h2#pricing-heading');
    expect(pricingHeading).not.toBeNull();
    expect(pricingHeading?.textContent?.trim()).toBe('Plans for every stage of your backlog.');
    expect(
      pricingSection.querySelector('.section-lead')?.textContent?.replace(/\s+/g, ' ').trim(),
    ).toBe(
      'Start free ($0) with $5 AI Starter Credits-no credit card required. Flat fee per organization, never per seat. Bring your own commercial API keys (0% markup) or use prepaid Managed AI Credits.',
    );
    expect(pricingSection.textContent).not.toContain('$49');

    // 5 plans for the comparison matrix, 4 self-serve cards in canonical order + Enterprise bar
    expect(PRICING_PLANS.map((plan) => plan.id)).toEqual([
      'free',
      'starter',
      'team',
      'agency',
      'enterprise',
    ]);
    const cards = Array.from(pricingSection.querySelectorAll<HTMLLIElement>('.pricing-grid > .pricing-card'));
    expect(cards).toHaveLength(4);

    const registerUrl = 'https://panel.asyncode.ai/en/register';
    const flatFeeNote = 'Flat fee per organization · never per-seat';
    const expectedPlans = [
      {
        headingId: 'pricing-plan-free',
        name: 'Free',
        price: '$0',
        priceNote: 'No credit card required',
        featured: false,
        badge: null,
        firstPoint: '1 project · 1 user · 1 agent · Up to 10 Feature Requests / month',
        pointCount: 5,
        ctas: [{ label: 'Start free', href: `${registerUrl}?plan=free`, isPrimary: true }],
      },
      {
        headingId: 'pricing-plan-starter',
        name: 'Starter',
        price: '$29',
        priceNote: flatFeeNote,
        featured: false,
        badge: null,
        firstPoint: 'Everything in Free, plus:',
        pointCount: 7,
        ctas: [
          { label: 'Get started', href: `${registerUrl}?plan=starter`, isPrimary: true },
          { label: 'Book a live demo', href: '#contact', isPrimary: false },
        ],
      },
      {
        headingId: 'pricing-plan-team',
        name: 'Team',
        price: '$149',
        priceNote: flatFeeNote,
        featured: true,
        badge: 'Most popular',
        firstPoint: 'Everything in Starter, plus:',
        pointCount: 7,
        ctas: [
          { label: 'Get started', href: `${registerUrl}?plan=team`, isPrimary: true },
          { label: 'Book a live demo', href: '#contact', isPrimary: false },
        ],
      },
      {
        headingId: 'pricing-plan-agency',
        name: 'Agency / Scale',
        price: '$399',
        priceNote: flatFeeNote,
        featured: false,
        badge: null,
        firstPoint: 'Everything in Team, plus:',
        pointCount: 7,
        ctas: [
          { label: 'Get started', href: `${registerUrl}?plan=agency`, isPrimary: true },
          { label: 'Book a live demo', href: '#contact', isPrimary: false },
        ],
      },
    ];

    cards.forEach((card, index) => {
      const expected = expectedPlans[index]!;
      const planHeading = card.querySelector<HTMLHeadingElement>('h3.pricing-plan-name');
      expect(planHeading?.id).toBe(expected.headingId);
      expect(planHeading?.textContent?.trim()).toBe(expected.name);
      expect(card.classList.contains('pricing-card--featured')).toBe(expected.featured);
      expect(card.querySelector('.pricing-badge')?.textContent?.trim() ?? null).toBe(expected.badge);

      const pointEls = Array.from(card.querySelectorAll('.pricing-points > .pricing-point'));
      expect(pointEls).toHaveLength(expected.pointCount);
      const points = pointEls.map((li) => li.querySelector('.pricing-point-text')?.textContent?.trim());
      expect(points[0]).toBe(expected.firstPoint);

      for (const svg of Array.from(card.querySelectorAll('.pricing-point-icon svg'))) {
        expect(svg.getAttribute('width')).toBe('18');
        expect(svg.getAttribute('height')).toBe('18');
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }

      expect(card.querySelector('.pricing-price-amount')?.textContent?.trim()).toBe(expected.price);
      expect(card.querySelector('.pricing-price-period')?.textContent?.trim()).toBe('/ month');
      expect(card.querySelector('.pricing-price-note')?.textContent?.trim()).toBe(expected.priceNote);

      const ctaLinks = Array.from(card.querySelectorAll<HTMLElement>('.pricing-actions a, .pricing-actions button'));
      expect(ctaLinks).toHaveLength(expected.ctas.length);
      ctaLinks.forEach((cta, ctaIdx) => {
        const expectedCta = expected.ctas[ctaIdx]!;
        expect(cta.textContent?.trim()).toBe(expectedCta.label);
        expect(cta.getAttribute('href')).toBe(expectedCta.href);
        expect(cta.getAttribute('aria-describedby')).toBe(expected.headingId);
        expect(cta.getAttribute('role')).toBeNull();
        expect(cta.getAttribute('target')).toBeNull();
        expect(cta.getAttribute('rel')).toBeNull();
        if (expectedCta.isPrimary) {
          expect(cta.classList.contains('cta-btn')).toBe(true);
          expect(cta.classList.contains('cta-btn-secondary')).toBe(false);
        } else {
          expect(cta.classList.contains('cta-btn-secondary')).toBe(true);
        }
      });
    });

    // Horizontal Enterprise bar directly below the 4 cards; its CTA opens the enterprise contact modal
    const enterpriseBar = pricingSection.querySelector<HTMLElement>(
      '.pricing-grid + article.pricing-enterprise-bar',
    );
    expect(enterpriseBar).not.toBeNull();
    expect(enterpriseBar?.getAttribute('aria-labelledby')).toBe('pricing-plan-enterprise');
    expect(enterpriseBar?.querySelector('h3#pricing-plan-enterprise')?.textContent?.trim()).toBe(
      'Enterprise / Self-Hosted',
    );
    expect(enterpriseBar?.querySelector('.pricing-price')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'From $999+ / Custom',
    );
    expect(
      Array.from(enterpriseBar!.querySelectorAll('.pricing-enterprise-point')).map((li) =>
        li.textContent?.trim(),
      ),
    ).toEqual([
      'Unlimited parallel agents',
      'Self-hosted / On-premise / VPC deployment',
      'CLI-first execution + API fallback',
      'Gross vs. net cost telemetry',
      'SSO / SAML',
      'Compliance constitutions',
      'Dedicated SLA',
    ]);
    const enterpriseCta = enterpriseBar!.querySelector<HTMLButtonElement>('button.cta-btn');
    expect(enterpriseCta?.textContent?.trim()).toBe('Contact sales');
    expect(enterpriseCta?.getAttribute('aria-describedby')).toBe('pricing-plan-enterprise');
    expect(enterpriseBar!.querySelector('a')).toBeNull();

    // Card CTAs: 4 plan-aware register links (free|starter|team|agency) + 3 #contact demo links, no buttons
    const allPricingCtas = Array.from(pricingSection.querySelectorAll<HTMLElement>('.pricing-actions a, .pricing-actions button'));
    expect(allPricingCtas).toHaveLength(7);
    expect(allPricingCtas.filter((a) => a.getAttribute('href') === '#contact')).toHaveLength(3);
    expect(allPricingCtas.filter((a) => a.tagName === 'BUTTON')).toHaveLength(0);
    expect(
      allPricingCtas
        .map((a) => a.getAttribute('href'))
        .filter((href) => href?.startsWith(`${registerUrl}?plan=`)),
    ).toEqual([
      `${registerUrl}?plan=free`,
      `${registerUrl}?plan=starter`,
      `${registerUrl}?plan=team`,
      `${registerUrl}?plan=agency`,
    ]);

    // Company-wide automations highlight block below the pricing comparison table
    const automationsPanel = pricingSection.querySelector<HTMLElement>('.company-automations-panel');
    expect(automationsPanel).not.toBeNull();
    expect(automationsPanel?.querySelector('#company-automations-heading')?.textContent?.trim()).toBe(
      'Full hands-on support for company-wide automations.',
    );
    expect(automationsPanel?.querySelectorAll('.company-automations-card')).toHaveLength(3);
    const automationsCta = automationsPanel?.querySelector<HTMLButtonElement>('button.cta-btn');
    expect(automationsCta).not.toBeNull();

    // Responsive 4-column desktop / 2-column tablet / 1-column mobile CSS grid rules, hover/reduced-motion glow gating, and container-scroll comparison table CSS
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    expect(sectionsCss).toMatch(/\.pricing-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
    expect(sectionsCss).toMatch(/@media\s*\(max-width:\s*1199px\)\s*\{[\s\S]*?\.pricing-grid\s*\{[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    expect(sectionsCss).toMatch(/@media\s*\(max-width:\s*639px\)\s*\{[\s\S]*?\.pricing-grid\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    expect(sectionsCss).toMatch(
      /@media\s*\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)\s*and\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[\s\S]*?\.section-pricing\s+\.pricing-card:hover::before\s*\{/,
    );
    expect(sectionsCss).toMatch(/\.pricing-compare-table\s*\{[\s\S]*?table-layout:\s*fixed/);
    expect(sectionsCss).toMatch(/\.pricing-compare-wrap\s*\{[\s\S]*?overflow-x:\s*auto/);
    expect(sectionsCss).not.toMatch(/\.pricing-ai-usage\s*\{/);
    expect(sectionsCss).toMatch(
      /\.pricing-compare-spend-amount\s*\{[\s\S]*?font-family:\s*var\(--font-mono\)[\s\S]*?font-variant-numeric:\s*tabular-nums/,
    );
  });

  it('links to the VS Code Marketplace from the landing and terms footers', () => {
    const assertMarketplaceLink = (container: HTMLElement) => {
      const link = container.querySelector('footer.site-footer .footer-top > a.footer-marketplace-link');
      expect(link?.textContent?.trim()).toBe('VS Code Extension');
      expect(link?.getAttribute('href')).toBe(VSCODE_MARKETPLACE_URL);
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    };

    assertMarketplaceLink(host!);
    const originalUrl = window.location.href;
    window.history.replaceState(null, '', '/terms');
    try {
      const termsPage = renderApp();
      expect(termsPage.querySelector('h1')?.textContent).toBe('Terms of Service');
      assertMarketplaceLink(termsPage);
    } finally {
      window.history.replaceState(null, '', originalUrl);
    }
  });

  it('renders no dead LiveChat placeholder and exposes English footer metadata', () => {
    const container = host!;

    expect(container.querySelector('button.livechat-fab')).toBeNull();
    expect(container.querySelector('.livechat-fab-tooltip')).toBeNull();
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    expect(sectionsCss).not.toMatch(/\.livechat-fab/);

    // Footer tagline, 2026 copyright, zero unverified external social destinations by default,
    // and accessible icon rendering when verified HTTPS social destinations are configured
    const footer = container.querySelector('footer.site-footer')!;
    expect(footer.querySelector('.footer-tagline')?.textContent?.trim()).toBe(
      'Autonomous Spec-to-PR Software Factory.',
    );
    expect(footer.querySelector('.footer-bottom .footer-copyright')?.textContent?.trim()).toBe(
      '© 2026 asyncode.ai. All rights reserved.',
    );
    const legalNav = footer.querySelector('nav.footer-legal[aria-label="Legal"]');
    expect(legalNav).not.toBeNull();
    expect(
      Array.from(legalNav!.querySelectorAll('a')).map((a) => ({
        label: a.textContent?.trim(),
        href: a.getAttribute('href'),
      })),
    ).toEqual([
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
    ]);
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

  it('supports scroll state, accessible mobile navigation, reduced motion, scoped brand tokens, overflow rules, and *.asyncode.dev preview host', () => {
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
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual(NAV_LINKS.map(({ href }) => href));

    act(() => nav.querySelector<HTMLAnchorElement>('a[href="#pricing"]')?.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Open menu');
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(header.classList.contains('is-menu-open')).toBe(false);

    // Clicking the brand logo link also closes an open mobile menu
    act(() => toggle.click());
    expect(nav.classList.contains('is-open')).toBe(true);
    act(() => header.querySelector<HTMLAnchorElement>('a.topbar-brand')?.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(header.classList.contains('is-menu-open')).toBe(false);

    // Pressing Escape closes the open mobile menu and restores focus to the toggle button
    act(() => {
      toggle.click();
      nav.querySelector<HTMLAnchorElement>('a[href="#quality"]')?.focus();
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
    expect(container.querySelectorAll('h4')).toHaveLength(8);
    expect(container.querySelectorAll('h5, h6')).toHaveLength(0);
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

    // Scoped brand hex allowance (only tokens.css and *-color.svg; all other CSS & SVGs stay strictly monochrome)
    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const globalsCss = readFileSync(resolve(projectRoot, 'src/styles/globals.css'), 'utf-8');
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    const viteConfig = readFileSync(resolve(projectRoot, 'vite.config.ts'), 'utf-8');

    const monochromeHexPalette = new Set([
      '#000000',
      '#09090b',
      '#18181b',
      '#27272a',
      '#71717a',
      '#e4e4e7',
      '#f4f4f5',
      '#ffffff',
    ]);
    const tokensHexPalette = new Set([
      ...monochromeHexPalette,
      '#000',
      '#0369a1',
      '#0f172a',
      '#15803d',
      '#166534',
      '#2f5bff',
      '#334155',
      '#38bdf8',
      '#4ade80',
      '#5b7bff',
      '#8ea2ff',
      '#b45309',
      '#b91c1c',
      '#cbd5e1',
      '#e5e7eb',
      '#f1f5f9',
      '#f87171',
      '#f8fafc',
      '#fbbf24',
    ]);
    const colorLogoSvgHexPalette = new Set([
      ...monochromeHexPalette,
      '#2f5bff',
      '#5b7bff',
      '#8a90a0',
    ]);

    const tokensHexMatches = tokensCss.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    for (const hex of tokensHexMatches) {
      expect(
        tokensHexPalette.has(hex.toLowerCase()),
        `Disallowed color hex in tokens.css: ${hex}`,
      ).toBe(true);
    }

    for (const [cssFile, cssSource] of [
      ['globals.css', globalsCss],
      ['sections.css', sectionsCss],
    ] as const) {
      const hexMatches = cssSource.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      for (const hex of hexMatches) {
        expect(
          monochromeHexPalette.has(hex.toLowerCase()),
          `Disallowed non-monochrome hex in ${cssFile}: ${hex}`,
        ).toBe(true);
      }
    }

    // Verify rendered and index.html-referenced SVG assets against their scoped palettes.
    const indexHtml = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');
    const referencedSvgPaths = new Set<string>(['/favicon.svg', '/assets/brand/asyncode-mark-white.svg']);
    for (const img of Array.from(reducedContainer.querySelectorAll<HTMLImageElement>('img[src$=".svg"]'))) {
      referencedSvgPaths.add(img.getAttribute('src')!);
    }
    expect(indexHtml).toContain('/assets/brand/asyncode-mark-white.svg');
    expect(referencedSvgPaths.has('/assets/brand/asyncode-logo-color.svg')).toBe(true);
    expect(referencedSvgPaths.has('/assets/brand/asyncode-mark-color.svg')).toBe(true);
    expect(referencedSvgPaths.has('/assets/brand/asyncode-logo-mono-white.svg')).toBe(true);

    for (const svgHref of referencedSvgPaths) {
      const svgDiskPath = resolve(projectRoot, 'public', svgHref.replace(/^\//, ''));
      const svgRaw = readFileSync(svgDiskPath, 'utf-8');
      const svgHexes = svgRaw.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      expect(svgHexes.length).toBeGreaterThan(0);

      const isColorHeaderLogo = svgHref.endsWith('-color.svg');
      const isFavicon = svgHref === '/favicon.svg' || svgHref === '/assets/brand/asyncode-mark-white.svg';
      const allowedSvgPalette = isFavicon
        ? new Set([...monochromeHexPalette, '#ffffff', '#5b7bff'])
        : isColorHeaderLogo ? colorLogoSvgHexPalette : monochromeHexPalette;

      for (const hex of svgHexes) {
        expect(
          allowedSvgPalette.has(hex.toLowerCase()),
          `Disallowed SVG color ${hex} in ${svgHref}`,
        ).toBe(true);
      }

      if (isColorHeaderLogo) {
        expect(svgHexes.map((hex) => hex.toLowerCase())).toContain('#5b7bff');
        expect(svgRaw.toLowerCase()).not.toContain('drop-shadow');
        expect(svgRaw.toLowerCase()).not.toContain('<filter');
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
    expect(tokensCss.toLowerCase()).toContain('--brand-primary: #2f5bff;');
    expect(tokensCss.toLowerCase()).toContain('--brand-accent: #5b7bff;');
    expect(tokensCss.toLowerCase()).toContain('--hero-bg: #09090b;');
    expect(tokensCss).toContain('--hero-bg-start: rgba(47, 91, 255, 0.3);');
    expect(tokensCss).toContain('--hero-bg-end: rgba(91, 123, 255, 0.16);');
    expect(tokensCss).toContain('--hero-noise: url("data:image/svg+xml,');
    expect(tokensCss).toContain('feTurbulence');
    expect(tokensCss).toContain('--logo-shadow: drop-shadow(');
    expect(tokensCss).toContain('--logo-shadow-scrolled: drop-shadow(');
    expect(sectionsCss).toMatch(/\.topbar-brand\s*\{[\s\S]*?filter:\s*var\(--logo-shadow\)/);
    expect(sectionsCss).toMatch(
      /\.topbar\.is-scrolled\s+\.topbar-brand\s*\{[\s\S]*?filter:\s*var\(--logo-shadow-scrolled\)/,
    );

    const heroSolidRuleMatch = sectionsCss.match(/\.section-hero\.has-gradient\s*\{([\s\S]*?)\}/);
    expect(heroSolidRuleMatch).not.toBeNull();
    const heroSolidBody = heroSolidRuleMatch![1]!;
    expect(heroSolidBody).toMatch(/background-color:\s*#09090b;[\s\S]*?background-color:\s*var\(--hero-bg\);/);
    expect(heroSolidBody).toContain('isolation: isolate;');
    expect(heroSolidBody).toContain('overflow: hidden;');
    expect(heroSolidBody.toLowerCase()).not.toMatch(/\b(animation|transition|@keyframes)\b/);

    const heroBeforeRuleMatch = sectionsCss.match(/\.section-hero\.has-gradient::before\s*\{([\s\S]*?)\}/);
    expect(heroBeforeRuleMatch).not.toBeNull();
    const heroBeforeBody = heroBeforeRuleMatch![1]!;
    expect(heroBeforeBody).toContain('pointer-events: none;');
    expect(heroBeforeBody).toContain('z-index: -1;');
    expect(heroBeforeBody).toContain('var(--hero-noise)');
    expect(heroBeforeBody).toContain('linear-gradient(');
    expect(heroBeforeBody).toContain('var(--hero-scrim-start)');
    expect(heroBeforeBody).toContain('var(--hero-scrim-mid)');
    expect(heroBeforeBody).toContain('radial-gradient(');
    expect(heroBeforeBody).toContain('var(--hero-bg-start)');
    expect(heroBeforeBody).toContain('conic-gradient(');
    expect(heroBeforeBody).toContain('var(--hero-bg-end)');
    expect(heroBeforeBody).toContain('-webkit-mask-image: linear-gradient(');
    expect(heroBeforeBody).toContain('mask-image: linear-gradient(');
    expect(heroBeforeBody.toLowerCase()).not.toMatch(/\b(animation|transition|@keyframes)\b/);

    expect(sectionsCss).not.toMatch(/\.section-hero\.has-gradient::after|@keyframes\s+heroDotsDrift/);

    expect(sectionsCss).toMatch(/\.hero-visual\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*1;/);
    const heroProductCss = readFileSync(resolve(projectRoot, 'src/styles/hero-product.css'), 'utf-8');
    expect(heroProductCss).toMatch(
      /\.hero-product-window\s*\{[\s\S]*?box-shadow:\s*var\(--shadow-visual\);/,
    );
    expect(sectionsCss).not.toMatch(/\.hero-board-/);

    // Gradients are scoped to decorative layers.
    expect(globalsCss.toLowerCase()).not.toMatch(/\b(linear|radial|conic)-gradient\s*\(/);
    const cssBlocksWithGradients = Array.from(
      sectionsCss.matchAll(/([^{}]+)\{([^{}]*?(?:linear|radial|conic)-gradient\s*\([^{}]*?)\}/gi),
    );
    expect(cssBlocksWithGradients.length).toBeGreaterThan(0);
    for (const match of cssBlocksWithGradients) {
      const selector = (match[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
      expect(
        selector === '.topbar' ||
          selector === '.comparison-table-wrap::before' ||
          selector.startsWith('.section-hero') ||
          selector.startsWith('.section-shift') ||
          selector.startsWith('.section-pricing') ||
          selector === '.section-how .how-backdrop-fade' ||
          selector.replace(/\s+/g, ' ') === '.how-panel-stack::before, .how-window-glow::before',
        `Gradient found outside the allowed backdrop rules in selector: ${selector}`,
      ).toBe(true);
    }

    expect(sectionsCss).not.toMatch(/\.(audit-rail|speckit-card|section-live-stream|section-use-cases)/);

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

  it('mounts ThemeToggle first in .topbar-actions, syncs with data-theme, toggles light/dark with localStorage persistence, and defines token-only CSS rules', () => {
    // 1. Default fallback when html[data-theme] is absent -> 'dark'
    document.documentElement.removeAttribute('data-theme');
    const darkContainer = renderApp();
    const actions = darkContainer.querySelector('.topbar-actions')!;
    expect(actions).not.toBeNull();
    expect(actions.children).toHaveLength(3);
    expect(actions.children[0]?.classList.contains('theme-toggle')).toBe(true);
    expect(actions.children[1]?.classList.contains('topbar-login')).toBe(true);
    expect(actions.children[2]?.classList.contains('topbar-cta')).toBe(true);

    const toggleBtn = actions.querySelector<HTMLButtonElement>('button.theme-toggle')!;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn.getAttribute('type')).toBe('button');
    expect(toggleBtn.getAttribute('aria-label')).toBe('Toggle theme');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');

    // Dark mode renders SunIcon (circle + lines, 16x16, aria-hidden="true")
    const initialSvg = toggleBtn.querySelector('svg')!;
    expect(initialSvg).not.toBeNull();
    expect(initialSvg.getAttribute('width')).toBe('16');
    expect(initialSvg.getAttribute('height')).toBe('16');
    expect(initialSvg.getAttribute('aria-hidden')).toBe('true');
    expect(initialSvg.querySelector('circle')).not.toBeNull();
    expect(initialSvg.querySelector('path')).toBeNull();

    // Click -> switches to 'light', updates html[data-theme] and localStorage('ui.theme'), renders MoonIcon
    act(() => {
      toggleBtn.click();
    });
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('ui.theme')).toBe('light');
    const lightSvg = toggleBtn.querySelector('svg')!;
    expect(lightSvg.getAttribute('aria-hidden')).toBe('true');
    expect(lightSvg.querySelector('path')).not.toBeNull();
    expect(lightSvg.querySelector('circle')).toBeNull();

    // Click again -> switches back to 'dark' and tolerates localStorage.setItem throwing
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    act(() => {
      toggleBtn.click();
    });
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    // 2. Lazy initializer reads pre-hydrated html[data-theme="light"] and html[data-theme="dark"]
    document.documentElement.setAttribute('data-theme', 'light');
    const preHydratedLightContainer = renderApp();
    const lightToggleBtn =
      preHydratedLightContainer.querySelector<HTMLButtonElement>('button.theme-toggle')!;
    expect(lightToggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(lightToggleBtn.querySelector('svg path')).not.toBeNull();

    document.documentElement.setAttribute('data-theme', 'dark');
    const preHydratedDarkContainer = renderApp();
    const darkToggleBtn =
      preHydratedDarkContainer.querySelector<HTMLButtonElement>('button.theme-toggle')!;
    expect(darkToggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(darkToggleBtn.querySelector('svg circle')).not.toBeNull();

    // 3. CSS contract for .theme-toggle, light-mode tokens, and per-theme color-scheme
    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const globalsCss = readFileSync(resolve(projectRoot, 'src/styles/globals.css'), 'utf-8');
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');

    const lightRootMatch = tokensCss.match(/:root\[data-theme='light'\]\s*\{([\s\S]*?)\}/);
    expect(lightRootMatch).not.toBeNull();
    const lightRootBody = lightRootMatch![1]!;
    expect(lightRootBody).toContain('--color-accent: #2f5bff;');
    expect(lightRootBody).toContain('--color-accent-soft: #f1f5f9;');
    expect(lightRootBody).toContain('--hero-scrim-start: rgba(255, 255, 255, 0.9);');
    expect(lightRootBody).toContain('--hero-scrim-mid: rgba(255, 255, 255, 0.68);');
    expect(lightRootBody).toContain('--hero-dots-blend: multiply;');
    expect(tokensCss).toContain('--hero-dots-blend: screen;');

    expect(sectionsCss).toMatch(
      /html\[data-theme='light'\]\s+\.topbar-logo-desktop,\s*html\[data-theme='light'\]\s+\.topbar-logo-mobile\s*\{[\s\S]*?filter:\s*invert\(1\)\s+hue-rotate\(180deg\);[\s\S]*?\}/,
    );
    expect(sectionsCss).toMatch(
      /html\[data-theme='light'\]\s+\.footer-logo\s*\{[\s\S]*?filter:\s*invert\(1\);[\s\S]*?\}/,
    );
    expect(sectionsCss).toMatch(/\.section-shift\s*\{[\s\S]*?background-color:\s*var\(--color-bg-soft\);/);
    expect(sectionsCss).toMatch(/\.section-final-cta\s*\{[\s\S]*?background-color:\s*var\(--color-bg-soft\);/);

    expect(globalsCss).toMatch(/html\[data-theme='dark'\]\s*\{\s*color-scheme:\s*dark;\s*\}/);
    expect(globalsCss).toMatch(/html\[data-theme='light'\]\s*\{\s*color-scheme:\s*light;\s*\}/);
    expect(globalsCss).not.toMatch(/html\s*\{[^}]*color-scheme:\s*dark/);

    const themeToggleRule = sectionsCss.match(/\.theme-toggle\s*\{([\s\S]*?)\}/);
    expect(themeToggleRule).not.toBeNull();
    expect(themeToggleRule![1]).toContain('width: var(--topbar-control-h);');
    expect(themeToggleRule![1]).toContain('height: var(--topbar-control-h);');
    expect(themeToggleRule![1]).toContain('border: 1px solid var(--color-border);');
    expect(themeToggleRule![1]).toContain('border-radius: var(--radius-pill);');
    expect(themeToggleRule![1]).toContain('background: transparent;');
    expect(themeToggleRule![1]).toContain('color: var(--color-fg);');
    expect(themeToggleRule![1]).not.toContain('32px');
    expect(themeToggleRule![1]).not.toContain('--radius-sm');
    expect(sectionsCss).toMatch(
      /\.theme-toggle:hover\s*\{[\s\S]*?background:\s*var\(--color-bg-card-hover\);[\s\S]*?border-color:\s*var\(--color-border-hover\);[\s\S]*?\}/,
    );
    expect(sectionsCss).toMatch(
      /\.theme-toggle:focus-visible\s*\{[\s\S]*?outline:\s*2px solid var\(--color-accent\);[\s\S]*?outline-offset:\s*3px;[\s\S]*?\}/,
    );
  });

  it('blends Hero into #shift without a border seam and renders a reduced-motion-safe glow under shift cards', () => {
    const container = host!;
    const heroSection = container.querySelector<HTMLElement>('section#hero')!;
    const heroCanvas = heroSection.querySelector('canvas.hero-dot-field[aria-hidden="true"]');

    // DOM contract: canvas remains firstElementChild; empty aria-hidden blend layer sits immediately after it
    expect(heroCanvas).not.toBeNull();
    expect(heroSection.firstElementChild).toBe(heroCanvas);

    const blendLayers = heroSection.querySelectorAll<HTMLDivElement>(
      ':scope > div.hero-section-blend[aria-hidden="true"]',
    );
    expect(blendLayers).toHaveLength(1);
    const blendLayer = blendLayers[0]!;
    expect(heroSection.children[1]).toBe(blendLayer);
    expect(blendLayer.childElementCount).toBe(0);
    expect(blendLayer.textContent).toBe('');
    expect(blendLayer.getAttribute('role')).toBeNull();
    expect(blendLayer.hasAttribute('tabindex')).toBe(false);

    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');

    // Seam border removal across all .section-hero and .section-shift rules
    const heroRuleMatches = Array.from(sectionsCss.matchAll(/\.section-hero\s*\{([\s\S]*?)\}/g));
    expect(heroRuleMatches.length).toBeGreaterThan(0);
    for (const match of heroRuleMatches) {
      expect(match[1]).not.toMatch(/border-(?:top|bottom)\b/i);
    }

    const shiftRuleMatches = Array.from(sectionsCss.matchAll(/\.section-shift\s*\{([\s\S]*?)\}/g));
    expect(shiftRuleMatches.length).toBeGreaterThan(0);
    for (const match of shiftRuleMatches) {
      expect(match[1]).not.toMatch(/border-(?:top|bottom)\b/i);
    }

    const baseShiftRuleMatch = sectionsCss.match(/(?:^|\n)\.section-shift\s*\{([\s\S]*?)\}/);
    expect(baseShiftRuleMatch).not.toBeNull();
    const baseShiftBody = baseShiftRuleMatch![1]!;
    expect(baseShiftBody).toContain('position: relative;');
    expect(baseShiftBody).toContain('isolation: isolate;');
    expect(baseShiftBody).toContain('overflow: hidden;');
    expect(baseShiftBody).toContain('background-color: var(--color-bg-soft);');

    // Static hero bottom blend gradient
    const heroBlendMatch = sectionsCss.match(
      /\.section-hero\s+\.hero-section-blend\s*\{([\s\S]*?)\}/,
    );
    expect(heroBlendMatch).not.toBeNull();
    const heroBlendBody = heroBlendMatch![1]!;
    expect(heroBlendBody).toContain('position: absolute;');
    expect(heroBlendBody).toContain('bottom: 0;');
    expect(heroBlendBody).toContain('height: var(--section-blend-height);');
    expect(heroBlendBody).toContain('z-index: -1;');
    expect(heroBlendBody).toContain('pointer-events: none;');
    expect(heroBlendBody).toContain(
      'linear-gradient(180deg, transparent 0%, var(--color-bg-soft) 100%)',
    );

    expect(sectionsCss).not.toMatch(/\.hero-section-blend::after|\.section-shift::before/);

    // #shift reveal avoids vertical translateY gap at the seam while keeping opacity fade
    const shiftFadeOverrideMatch = sectionsCss.match(
      /\.section-shift\.section-fade\.will-animate\s*\{([\s\S]*?)\}/,
    );
    expect(shiftFadeOverrideMatch).not.toBeNull();
    expect(shiftFadeOverrideMatch![1]).toContain('transform: none;');

    // #shift cards stacking context and dynamic glow blob
    const shiftGridMatch = sectionsCss.match(/(?:^|\n)\.shift-grid\s*\{([\s\S]*?)\}/);
    expect(shiftGridMatch).not.toBeNull();
    expect(shiftGridMatch![1]).toContain('position: relative;');
    expect(shiftGridMatch![1]).toContain('isolation: isolate;');

    const shiftCardMatch = sectionsCss.match(/(?:^|\n)\.shift-card\s*\{([\s\S]*?)\}/);
    expect(shiftCardMatch).not.toBeNull();
    expect(shiftCardMatch![1]).toContain('position: relative;');
    expect(shiftCardMatch![1]).toContain('z-index: 1;');

    const shiftGlowMatch = sectionsCss.match(
      /(?:^|\n)\.section-shift\s+\.shift-grid::before\s*\{([\s\S]*?)\}/,
    );
    expect(shiftGlowMatch).not.toBeNull();
    const shiftGlowBody = shiftGlowMatch![1]!;
    expect(shiftGlowBody).toContain('z-index: 0;');
    expect(shiftGlowBody).toContain('pointer-events: none;');
    expect(shiftGlowBody).toContain('radial-gradient(');
    expect(shiftGlowBody).toContain('var(--shift-glow-primary)');
    expect(shiftGlowBody).toContain('var(--shift-glow-secondary)');
    expect(shiftGlowBody).toContain('filter: blur(var(--shift-glow-blur));');
    expect(shiftGlowBody).toContain(
      'animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate;',
    );

    // Compositor-only @keyframes shiftGlowDrift (no layout-triggering properties)
    const shiftGlowKeyframesMatch = sectionsCss.match(
      /@keyframes\s+shiftGlowDrift\s*\{((?:[^{}]|\{[^{}]*\})*)\}/,
    );
    expect(shiftGlowKeyframesMatch).not.toBeNull();
    const shiftGlowKeyframesBody = shiftGlowKeyframesMatch![1]!;
    expect(shiftGlowKeyframesBody).toContain('0%');
    expect(shiftGlowKeyframesBody).toContain('50%');
    expect(shiftGlowKeyframesBody).toContain('100%');
    expect(shiftGlowKeyframesBody).toContain('transform:');
    expect(shiftGlowKeyframesBody).toContain('opacity:');
    expect(shiftGlowKeyframesBody).not.toMatch(
      /\b(width|height|top|right|bottom|left|inset|margin|padding|filter|background-position)\s*:/i,
    );

    // Responsive overrides, prefers-reduced-motion, and forced-colors safety
    expect(sectionsCss).toMatch(
      /@media\s*\(max-width:\s*1023px\)\s*\{[\s\S]*?\.section-shift\s+\.shift-grid::before\s*\{\s*inset:\s*35%\s+-10%\s+-12%\s+-10%;\s*\}/,
    );
    expect(sectionsCss).toMatch(
      /@media\s*\(max-width:\s*639px\)\s*\{[\s\S]*?\.section-shift\s*\{\s*--shift-glow-blur:\s*40px;\s*\}[\s\S]*?\.section-shift\s+\.shift-grid::before\s*\{\s*inset:\s*40%\s+-6%\s+-8%\s+-6%;\s*\}/,
    );

    const shiftGlowReducedMotionMatch = sectionsCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.section-shift\s+\.shift-grid::before\s*\{([\s\S]*?)\}\s*\}/,
    );
    expect(shiftGlowReducedMotionMatch).not.toBeNull();
    expect(shiftGlowReducedMotionMatch![1]).toContain('animation: none;');

    const forcedColorsMatch = sectionsCss.match(
      /@media\s*\(forced-colors:\s*active\)\s*\{([\s\S]*?\{[\s\S]*?\})\s*\}/,
    );
    expect(forcedColorsMatch).not.toBeNull();
    expect(forcedColorsMatch![1]).toContain('.section-hero .hero-section-blend');
    expect(forcedColorsMatch![1]).toContain('.section-shift .shift-grid::before');
    expect(forcedColorsMatch![1]).toContain('display: none;');

    // Design tokens in :root and :root[data-theme='light']
    const darkRootMatch = tokensCss.match(/(?:^|\n):root\s*\{([\s\S]*?)\}/);
    expect(darkRootMatch).not.toBeNull();
    const darkRootBody = darkRootMatch![1]!;
    expect(darkRootBody).toContain('--section-blend-height: clamp(96px, 14vw, 192px);');
    expect(darkRootBody).toContain('--section-blend-dots-opacity: 0.45;');
    expect(darkRootBody).toContain('--shift-glow-primary: rgba(47, 91, 255, 0.28);');
    expect(darkRootBody).toContain('--shift-glow-secondary: rgba(91, 123, 255, 0.18);');
    expect(darkRootBody).toContain('--shift-glow-blur: 64px;');
    expect(darkRootBody).toContain('--shift-glow-speed: 18s;');

    const lightRootMatch = tokensCss.match(/:root\[data-theme='light'\]\s*\{([\s\S]*?)\}/);
    expect(lightRootMatch).not.toBeNull();
    const lightRootBody = lightRootMatch![1]!;
    expect(lightRootBody).toContain('--shift-glow-primary: rgba(47, 91, 255, 0.16);');
    expect(lightRootBody).toContain('--shift-glow-secondary: rgba(91, 123, 255, 0.1);');
  });

  it('highlights the engineer’s VS Code workflow in hero lead with a regular hyphen', () => {
    renderApp();
    const lead = host?.querySelector('.hero-lead');
    expect(lead).not.toBeNull();
    expect(lead?.textContent).not.toContain('\u2014');

    const highlight = lead?.querySelector('strong.hero-lead-highlight');
    expect(highlight).not.toBeNull();
    expect(highlight?.textContent).toContain('file FRs straight from live *.asyncode.dev sandboxes or review in VS Code - zero git stash.');

    const nowrap = highlight?.querySelector('.hero-lead-nowrap');
    expect(nowrap).not.toBeNull();
    expect(nowrap?.textContent).toBe('VS Code');
  });
});
