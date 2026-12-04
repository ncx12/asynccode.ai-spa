import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import Footer from '../src/components/Footer';
import { HERO_VALUE_ITEMS } from '../src/components/Hero';
import { PRICING_PLANS } from '../src/components/Pricing';
import { NAV_LINKS, PANEL_REGISTER_URL, SOCIAL_LINKS } from '../src/constants/navigation';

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
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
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

    // Ordered sections inside <main> matching ui-spec.md and spec.md
    const sectionIds = Array.from(mains[0]!.querySelectorAll(':scope > section')).map((section) =>
      section.getAttribute('id'),
    );
    expect(sectionIds).toEqual([
      'hero',
      'shift',
      'capabilities',
      'how',
      'speckit',
      'multi-llm',
      'review',
      'telemetry',
      'proof',
      'live-stream',
      'comparison',
      'use-cases',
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

    // Single H1 and 13 H2 section headings in document order
    const h1s = Array.from(container.querySelectorAll('h1'));
    const h2s = Array.from(container.querySelectorAll('h2'));
    expect(h1s).toHaveLength(1);
    expect(h1s[0]?.textContent).toContain('Describe a feature.');
    expect(h1s[0]?.textContent).toContain('Ship a tested, previewed PR—without opening an IDE.');

    expect(h2s.map((h) => h.textContent?.trim())).toEqual([
      'IDE copilots speed up typing. They still bottleneck on one human per terminal.',
      'Not a black-box coder. An auditable engineering pipeline.',
      'From plain-language ticket to reviewed Pull Request in four stages.',
      'Process sized to the change—not one heavyweight ritual for every ticket.',
      'Right model for every role. Built to cut AI spend—not burn it.',
      'A second model hunts defects. A real browser checks the UI.',
      'Every decision, diff, and cent accounted for.',
      'asyncode.ai built itself in 1 day.',
      'Watch agents work—and step in mid-flight.',
      'Why teams choose an async factory over single-agent tools.',
      'Designed for teams shipping across real production backlogs.',
      'Plans for every stage of your backlog.',
      'Ready to put your backlog on async autopilot?',
    ]);
  });

  it('exposes the canonical navigation links, How it works and Pricing anchors, demo CTA, and persistent same-tab panel.asyncode.ai login', () => {
    const container = host!;

    const expectedNav = [
      { href: '#how', label: 'How it works' },
      { href: '#speckit', label: 'SpecKit' },
      { href: '#review', label: 'Review' },
      { href: '#telemetry', label: 'Telemetry' },
      { href: '#live-stream', label: 'Live stream' },
      { href: '#comparison', label: 'Comparison' },
      { href: '#pricing', label: 'Pricing' },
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
    expect(topbarCta?.textContent?.trim()).toBe('Start building');
    expect(topbarCta?.getAttribute('href')).toBe('https://panel.asyncode.ai/register');
    expect(topbarCta?.getAttribute('target')).toBeNull();

    const topbarActionLabels = Array.from(
      container.querySelectorAll('.topbar-actions a'),
    ).map((a) => a.textContent?.trim());
    expect(topbarActionLabels).toEqual(['Log in', 'Start building']);
  });

  it('renders Hero copy, self-serve CTAs, 4 value items, and the product window instead of board.png', () => {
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
    ).toBe('Describe a feature. Ship a tested, previewed PR—without opening an IDE.');

    const heroPrimaryCtas = heroSection.querySelectorAll<HTMLAnchorElement>('a.cta-btn');
    const heroSecondaryCta = heroSection.querySelector<HTMLAnchorElement>('a.cta-btn-secondary');
    expect(heroPrimaryCtas).toHaveLength(1);
    expect(PANEL_REGISTER_URL).toBe('https://panel.asyncode.ai/register');
    expect(heroPrimaryCtas[0]?.textContent?.trim()).toBe('Start building now');
    expect(heroPrimaryCtas[0]?.getAttribute('href')).toBe('https://panel.asyncode.ai/register');
    expect(heroSecondaryCta?.textContent?.trim()).toBe('Book a live demo');
    expect(heroSecondaryCta?.getAttribute('href')).toBe('#contact');

    const valueStrip = heroSection.querySelector('ul.hero-arch-strip');
    expect(valueStrip?.getAttribute('aria-label')).toBe('Why teams start today');
    const valueItems = Array.from(heroSection.querySelectorAll('.hero-arch-item')).map((el) =>
      el.textContent?.trim(),
    );
    expect(HERO_VALUE_ITEMS).toEqual([
      'Start in 2 minutes',
      'Built-in Factory Constitutions',
      'Run 5+ tickets in parallel',
      'BYOK (0% markup) or Managed AI',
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

    const productWindow = heroVisual?.querySelector('.hero-product-window');
    expect(productWindow).not.toBeNull();
    expect(productWindow?.querySelector('.hero-product-label')?.textContent?.trim()).toBe(
      'AI Intake',
    );
    expect(
      productWindow?.querySelector('blockquote.hero-product-intake')?.textContent?.trim().length,
    ).toBeGreaterThan(0);

    const pipeline = productWindow?.querySelector('ol.hero-product-pipeline');
    expect(pipeline?.getAttribute('aria-label')).toBe('Agent pipeline');
    const roles = Array.from(pipeline?.querySelectorAll('li.hero-product-role') ?? []);
    expect(roles.map((role) => role.querySelector('.hero-product-role-chip')?.textContent?.trim())).toEqual([
      'Architect',
      'Designer',
      'Developer',
      'Reviewer',
    ]);
    for (const role of roles) {
      expect(role.getAttribute('data-state')).toBe('done');
      expect(role.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    }
    expect(pipeline?.querySelectorAll('.hero-product-arrow[aria-hidden="true"]')).toHaveLength(3);

    expect(productWindow?.querySelector('.hero-product-status')?.textContent?.trim()).toBe(
      'APPROVED',
    );
    const previewUrl = productWindow?.querySelector('code.hero-product-url');
    expect(previewUrl?.textContent).toBe('https://app--feat.asyncode.dev');
    expect(previewUrl?.closest('a')).toBeNull();
    expect(productWindow?.querySelector('.hero-product-cost')?.textContent).toBe(
      '$3.85 · 86% KV-Cache',
    );
    expect(productWindow?.querySelectorAll('a, button, [tabindex]')).toHaveLength(0);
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

  it('enforces exact section item counts, Capabilities/Comparison headings, and Multi-LLM cost-control labels', () => {
    const container = host!;

    // Section 2: The Shift (2 contrast columns)
    const shiftCards = Array.from(container.querySelectorAll('#shift .shift-card'));
    expect(shiftCards).toHaveLength(2);
    expect(shiftCards[0]?.textContent).toContain('Synchronous AI Tools');
    expect(shiftCards[1]?.textContent).toContain('Asynchronous Software Factory');

    // Section 3: Auditable pipeline (4 steps in ol.audit-rail.audit-rail--steps-4 + 32x32 node SVGs)
    const capabilitiesSection = container.querySelector('section#capabilities')!;
    expect(capabilitiesSection.classList.contains('section-audit')).toBe(true);
    expect(capabilitiesSection.classList.contains('section-usp')).toBe(false);
    expect(capabilitiesSection.querySelector('.section-eyebrow')?.textContent?.trim()).toBe(
      'BUILT FOR REAL CODEBASES',
    );
    expect(capabilitiesSection.querySelector('h2')?.textContent?.trim()).toBe(
      'Not a black-box coder. An auditable engineering pipeline.',
    );
    expect(
      capabilitiesSection
        .querySelector('.section-lead')
        ?.textContent?.replace(/\s+/g, ' ')
        .trim(),
    ).toBe(
      'Every ticket leaves a trail you can open, question, and verify — from the first plan to the merged Pull Request.',
    );
    expect(container.querySelectorAll('.usp-card')).toHaveLength(0);
    expect(container.querySelectorAll('.usp-grid, .usp-icon-box')).toHaveLength(0);

    const auditRail = capabilitiesSection.querySelector('ol.audit-rail.audit-rail--steps-4');
    expect(auditRail).not.toBeNull();
    const auditSteps = Array.from(auditRail!.querySelectorAll(':scope > li.audit-step'));
    expect(auditSteps).toHaveLength(4);

    const auditNodeSvgs = Array.from(capabilitiesSection.querySelectorAll('.audit-node svg'));
    expect(auditNodeSvgs).toHaveLength(4);
    for (const svg of auditNodeSvgs) {
      expect(svg.getAttribute('width')).toBe('32');
      expect(svg.getAttribute('height')).toBe('32');
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }

    // Section 4: How It Works (4 stages + explicit 4-role pipeline)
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
      'DETERMINISTIC TEST GATE',
    ]);
    expect(multiLlmSection.textContent).toContain('awaiting_user_input');
    expect(multiLlmSection.textContent).toContain('cli:openai');
    expect(multiLlmSection.textContent).toContain('cli:anthropic');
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

    // Controlled Telemetry (2 telemetry callouts + AI Telemetry Analyst block)
    const telemetrySection = container.querySelector('section#telemetry')!;
    const calloutTitles = Array.from(
      telemetrySection.querySelectorAll('.showcase-callout-title'),
    ).map((el) => el.textContent?.trim());
    expect(calloutTitles).toEqual([
      'Lifecycle Timeline',
      'Token & Cost Ledger',
    ]);
    expect(telemetrySection.querySelector('article.telemetry-analyst')).not.toBeNull();
    expect(telemetrySection.querySelector('.showcase-credibility')).toBeNull();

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
        'Deterministic Code Test Gate + Cross-Model Review',
        'No',
        'Single-stack',
        'Comments only',
        'Yes (typecheck & tests first, short-circuit on FAIL, then cross-model review + fix loops)',
      ],
      [
        'Live Visual UI Audit + Preview URLs',
        'No',
        'Limited',
        'No',
        'Yes (MySQL/PostgreSQL/SQLite/MongoDB + private *.asyncode.dev previews)',
      ],
      [
        'Complexity-based Multi-LLM cost routing',
        'Manual switch',
        'Fixed / opaque',
        'Fixed',
        'Tiered SpecKit + minModel–maxModel routing (Claude/OpenAI/Gemini)',
      ],
      [
        'Cost optimization (KV-Cache + loop caps + CLI-first)',
        'None',
        'Opaque credits',
        'Flat fee',
        'KV-Cache + 2-loop cap + CLI/API hybrid',
      ],
      [
        'Controlled Telemetry, Time Points & AI Telemetry Analyst',
        'No',
        'Opaque credits',
        'No',
        'Yes (per-step cost & KV-Cache, Before vs. After Time Points, plain-language analyst)',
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
        'Yes (intake chat + RBAC + telemetry)',
      ],
    ];

    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    expect(bodyRows).toHaveLength(9);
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
    expect(uspCodeTokens).toEqual([
      'spec.md',
      'plan.md',
      'tasks.md',
      'APPROVED',
      '*.asyncode.dev',
    ]);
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

    // Section 9: Final CTA (self-serve register + static demo mailto, zero backend forms)
    const contactSection = container.querySelector('section#contact')!;
    expect(container.querySelectorAll('form')).toHaveLength(0);
    const finalPrimaryCta = contactSection.querySelector<HTMLAnchorElement>('a.cta-btn');
    const finalSecondaryCta =
      contactSection.querySelector<HTMLAnchorElement>('a.cta-btn-secondary');
    expect(finalPrimaryCta?.textContent?.trim()).toBe('Start building now');
    expect(finalPrimaryCta?.getAttribute('href')).toBe('https://panel.asyncode.ai/register');
    expect(finalSecondaryCta?.textContent?.trim()).toBe('Book a live demo');
    expect(finalSecondaryCta?.getAttribute('href')).toBe(
      'mailto:hello@asyncode.ai?subject=asyncode.ai%20Live%20Demo%20Request',
    );
  });

  it('renders the Pricing v3 region, 4 flat-fee plans with Starter = 1 project and featured Team, 7 CTA destinations, container-scroll table CSS, and closes the mobile menu when Pricing is selected', () => {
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
    expect(pricingSection.previousElementSibling?.id).toBe('use-cases');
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
      'Flat fee per organization, not per seat. Pick the plan that fits your team, then choose how you pay for AI: bring your own keys or use prepaid Managed AI credits.',
    );

    // 4 plans in canonical order: Starter, Team, Agency / Scale, Enterprise / Self-Hosted
    expect(PRICING_PLANS).toHaveLength(4);
    const cards = Array.from(pricingSection.querySelectorAll<HTMLLIElement>('.pricing-grid > .pricing-card'));
    expect(cards).toHaveLength(4);

    const expectedPlans = [
      {
        headingId: 'pricing-plan-starter',
        name: 'Starter',
        description:
          'Try the async pipeline on your own repository. Built for solo builders and a first production project.',
        points: [
          '1 project · Up to 2 users · Up to 2 parallel agents',
          'Full 4-role SpecKit pipeline (spec.md, plan.md, tasks.md) in isolated git worktrees',
          'Battle-tested Factory Constitutions out of the box (SOLID, DRY, zero placeholders, .specify/memory/constitution.md)',
          'Deterministic Code Test Gate + Cross-Model Code Review with automated fix loops & 2-iteration cap',
          'Per-branch live preview URLs (*.asyncode.dev)',
          'Live Agent Stream, in-flight task chat & per-step token, USD & KV-Cache telemetry',
        ],
        price: '$49',
        pricePeriod: '/ month',
        priceNote: 'Flat team fee · never per-seat',
        featured: false,
        badge: null,
        ctas: [
          {
            label: 'Get started',
            href: 'https://panel.asyncode.ai/register?plan=starter',
            isPrimary: true,
          },
          {
            label: 'Book a live demo',
            href: '#contact',
            isPrimary: false,
          },
        ],
      },
      {
        headingId: 'pricing-plan-team',
        name: 'Team',
        description:
          'For product teams clearing a real backlog in parallel. Adds visual verification, tailored agents & constitutions, and full optimization telemetry.',
        points: [
          'Everything in Starter, plus:',
          'Up to 10 projects · Up to 10 users · Up to 5 parallel agents',
          'Well-tailored agents & editable role constitutions (complexity bands 1–10, per-role & per-ticket overrides)',
          'Visual UI Audit & ephemeral multi-DB previews (PostgreSQL, MySQL, SQLite, MongoDB)',
          'Tiered SpecKit (Fast-Track / Lite / Full), 10-level Multi-LLM router & min–max model guardrails',
          'Code Graph & blast-radius awareness',
          'Full Agent Telemetry & Config Checkpoints (Time Points) — Before vs. After cost, latency & quality impact comparison',
          'AI Telemetry Analyst — plain-language (EN/PL) answers on exact telemetry, Post-Checkpoint Insights & 1-click Recommendation → Feature Request',
          'Team RBAC',
        ],
        price: '$149',
        pricePeriod: '/ month',
        priceNote: 'Flat team fee · never per-seat',
        featured: true,
        badge: 'Most popular',
        ctas: [
          {
            label: 'Get started',
            href: 'https://panel.asyncode.ai/register?plan=team',
            isPrimary: true,
          },
          {
            label: 'Book a live demo',
            href: '#contact',
            isPrimary: false,
          },
        ],
      },
      {
        headingId: 'pricing-plan-agency',
        name: 'Agency / Scale',
        description:
          'For software houses and agencies delivering across multiple client codebases in parallel.',
        points: [
          'Everything in Team, plus:',
          'Unlimited projects · Unlimited users · Up to 12 parallel agents',
          'Multi-client / organization isolation & client spectator / PO roles',
          'Per-client agent pools & tailored constitutions across heterogeneous stacks (Laravel, Next.js, Python, Go)',
          'Automatic Epic splitting for complex multi-module requests',
          'Cross-project & per-client cost telemetry for margin control',
          'Priority onboarding & support',
        ],
        price: '$399',
        pricePeriod: '/ month',
        priceNote: 'Flat team fee · never per-seat',
        featured: false,
        badge: null,
        ctas: [
          {
            label: 'Get started',
            href: 'https://panel.asyncode.ai/register?plan=agency',
            isPrimary: true,
          },
          {
            label: 'Book a live demo',
            href: '#contact',
            isPrimary: false,
          },
        ],
      },
      {
        headingId: 'pricing-plan-enterprise',
        name: 'Enterprise / Self-Hosted',
        description:
          'For organizations requiring on-premise infrastructure, strict compliance, and custom governance.',
        points: [
          'Everything in Agency / Scale, plus:',
          'Unlimited parallel agents',
          'Self-hosted / On-premise / VPC deployment on your own servers',
          'Per-project CLI-first execution with your own CLI tools & VPC/internal LLM providers + API fallback',
          'Gross vs. net cost telemetry across CLI & API providers with full on-prem data ownership',
          'SSO / SAML, bespoke org-wide compliance/security constitutions & dedicated SLA',
        ],
        price: 'from $999',
        pricePeriod: '/ month',
        priceNote: 'Custom contract · flat team fee',
        featured: false,
        badge: null,
        ctas: [
          {
            label: 'Contact sales',
            href: '#contact',
            isPrimary: true,
          },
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

      expect(card.querySelector('.pricing-plan-description')?.textContent?.trim()).toBe(
        expected.description,
      );

      const pointEls = Array.from(card.querySelectorAll('.pricing-points > .pricing-point'));
      expect(pointEls).toHaveLength(expected.points.length);
      expect(
        pointEls.map((li) => li.querySelector('.pricing-point-text')?.textContent?.trim()),
      ).toEqual(expected.points);

      for (const svg of Array.from(card.querySelectorAll('.pricing-point-icon svg'))) {
        expect(svg.getAttribute('width')).toBe('18');
        expect(svg.getAttribute('height')).toBe('18');
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }

      expect(card.querySelector('.pricing-price-amount')?.textContent?.trim()).toBe(expected.price);
      expect(card.querySelector('.pricing-price-period')?.textContent?.trim() ?? null).toBe(
        expected.pricePeriod,
      );
      expect(card.querySelector('.pricing-price-note')?.textContent?.trim()).toBe(
        expected.priceNote,
      );

      const ctaLinks = Array.from(card.querySelectorAll<HTMLAnchorElement>('.pricing-actions a'));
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

    // Total CTAs across Pricing: 7 native links (4 #contact links + 3 same-tab plan-aware register links)
    const allPricingCtas = Array.from(pricingSection.querySelectorAll<HTMLAnchorElement>('.pricing-actions a'));
    expect(allPricingCtas).toHaveLength(7);
    expect(allPricingCtas.filter((a) => a.getAttribute('href') === '#contact')).toHaveLength(4);
    expect(
      allPricingCtas
        .map((a) => a.getAttribute('href'))
        .filter((href) => href?.startsWith('https://panel.asyncode.ai/register?plan=')),
    ).toEqual([
      'https://panel.asyncode.ai/register?plan=starter',
      'https://panel.asyncode.ai/register?plan=team',
      'https://panel.asyncode.ai/register?plan=agency',
    ]);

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
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual([
      '#how',
      '#speckit',
      '#review',
      '#telemetry',
      '#live-stream',
      '#comparison',
      '#pricing',
    ]);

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
      nav.querySelector<HTMLAnchorElement>('a[href="#speckit"]')?.focus();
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
      '#cbd5e1',
      '#e5e7eb',
      '#f1f5f9',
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

    // Verify rendered and index.html-referenced SVG assets: *-color.svg may use brand colors (no SVG effects), others stay monochrome
    const indexHtml = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');
    const referencedSvgPaths = new Set<string>(['/favicon.svg', '/assets/brand/asyncode-mark-mono-black.svg']);
    for (const img of Array.from(reducedContainer.querySelectorAll<HTMLImageElement>('img[src$=".svg"]'))) {
      referencedSvgPaths.add(img.getAttribute('src')!);
    }
    expect(indexHtml).toContain('/assets/brand/asyncode-mark-mono-black.svg');
    expect(referencedSvgPaths.has('/assets/brand/asyncode-logo-color.svg')).toBe(true);
    expect(referencedSvgPaths.has('/assets/brand/asyncode-mark-color.svg')).toBe(true);
    expect(referencedSvgPaths.has('/assets/brand/asyncode-logo-mono-white.svg')).toBe(true);

    for (const svgHref of referencedSvgPaths) {
      const svgDiskPath = resolve(projectRoot, 'public', svgHref.replace(/^\//, ''));
      const svgRaw = readFileSync(svgDiskPath, 'utf-8');
      const svgHexes = svgRaw.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      expect(svgHexes.length).toBeGreaterThan(0);

      const isColorHeaderLogo = svgHref.endsWith('-color.svg');
      const allowedSvgPalette = isColorHeaderLogo ? colorLogoSvgHexPalette : monochromeHexPalette;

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
    const heroDotsTokenMatch = tokensCss.match(/--hero-dots:\s*url\("data:image\/svg\+xml,([^"]+)"\);/);
    expect(heroDotsTokenMatch).not.toBeNull();
    expect(heroDotsTokenMatch![1]).toContain('circle');
    expect(tokensCss).toMatch(/--hero-dots-size:\s*\d+px;/);
    const heroDotsSpeedMatch = tokensCss.match(/--hero-dots-speed:\s*(\d+(?:\.\d+)?)s;/);
    expect(heroDotsSpeedMatch).not.toBeNull();
    const heroDotsSpeedSeconds = Number(heroDotsSpeedMatch![1]);
    expect(heroDotsSpeedSeconds).toBeGreaterThanOrEqual(25);
    expect(heroDotsSpeedSeconds).toBeLessThanOrEqual(30);
    expect(tokensCss).toContain('--logo-shadow: drop-shadow(');
    expect(tokensCss).toContain('--logo-shadow-scrolled: drop-shadow(');
    expect(sectionsCss).toMatch(/\.topbar-brand\s*\{[\s\S]*?filter:\s*var\(--logo-shadow\)/);
    expect(sectionsCss).toMatch(
      /\.topbar\.is-scrolled\s+\.topbar-brand\s*\{[\s\S]*?filter:\s*var\(--logo-shadow-scrolled\)/,
    );

    // Hero gradient rules: solid fallback, static layered ::before (noise, scrim, radial, conic), animated ::after dots grid (heroDotsDrift + reduced-motion override), top-edge mask, and gradients restricted to hero rules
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

    const heroAfterRuleMatch = sectionsCss.match(/\.section-hero\.has-gradient::after\s*\{([\s\S]*?)\}/);
    expect(heroAfterRuleMatch).not.toBeNull();
    const heroAfterBody = heroAfterRuleMatch![1]!;
    expect(heroAfterBody).toContain("content: '';");
    expect(heroAfterBody).toContain('position: absolute;');
    expect(heroAfterBody).toContain('inset: 0;');
    expect(heroAfterBody).toContain('z-index: -1;');
    expect(heroAfterBody).toContain('pointer-events: none;');
    expect(heroAfterBody).toContain('background-image: var(--hero-dots);');
    expect(heroAfterBody).toContain('background-size: var(--hero-dots-size);');
    expect(heroAfterBody).toContain('background-repeat: repeat;');
    expect(heroAfterBody).toContain('mix-blend-mode: var(--hero-dots-blend);');
    expect(heroAfterBody).toContain('opacity: 0.6;');
    expect(heroAfterBody).toContain('animation: heroDotsDrift var(--hero-dots-speed) linear infinite;');
    expect(heroAfterBody).toContain(
      '-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%);',
    );
    expect(heroAfterBody).toContain(
      'mask-image: linear-gradient(180deg, transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%);',
    );

    const heroDotsKeyframesMatch = sectionsCss.match(
      /@keyframes\s+heroDotsDrift\s*\{[\s\S]*?from\s*\{([\s\S]*?)\}[\s\S]*?to\s*\{([\s\S]*?)\}\s*\}/,
    );
    expect(heroDotsKeyframesMatch).not.toBeNull();
    expect(heroDotsKeyframesMatch![1]).toContain('background-position: 0 0;');
    expect(heroDotsKeyframesMatch![2]).toContain(
      'background-position: calc(var(--hero-dots-size) * 4) calc(var(--hero-dots-size) * 4);',
    );

    const heroDotsReducedMotionMatch = sectionsCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.section-hero\.has-gradient::after\s*\{([\s\S]*?)\}\s*\}/,
    );
    expect(heroDotsReducedMotionMatch).not.toBeNull();
    const heroDotsReducedMotionBody = heroDotsReducedMotionMatch![1]!;
    expect(heroDotsReducedMotionBody).toContain('animation: none;');
    expect(heroDotsReducedMotionBody).toContain('opacity: 0.4;');

    expect(sectionsCss).toMatch(/\.hero-visual\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*1;/);
    const heroProductCss = readFileSync(resolve(projectRoot, 'src/styles/hero-product.css'), 'utf-8');
    expect(heroProductCss).toMatch(
      /\.hero-product-window\s*\{[\s\S]*?box-shadow:\s*var\(--shadow-visual\);/,
    );
    expect(sectionsCss).not.toMatch(/\.hero-board-/);

    // Gradients are scoped to the hero, shift, audit, Tiered SpecKit, and Pricing card backdrops.
    expect(globalsCss.toLowerCase()).not.toMatch(/\b(linear|radial|conic)-gradient\s*\(/);
    const cssBlocksWithGradients = Array.from(
      sectionsCss.matchAll(/([^{}]+)\{([^{}]*?(?:linear|radial|conic)-gradient\s*\([^{}]*?)\}/gi),
    );
    expect(cssBlocksWithGradients.length).toBeGreaterThan(0);
    for (const match of cssBlocksWithGradients) {
      const selector = (match[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
      expect(
        selector === '.topbar' ||
          selector.startsWith('.section-hero') ||
          selector.startsWith('.section-shift') ||
          selector.startsWith('.section-audit') ||
          selector.startsWith('.section-speckit') ||
          selector.startsWith('.section-pricing') ||
          selector === '.speckit-card::before' ||
          selector === '.speckit-card::after' ||
          selector.replace(/\s+/g, ' ') === '.how-panel-stack::before, .how-window-glow::before',
        `Gradient found outside the allowed backdrop rules in selector: ${selector}`,
      ).toBe(true);
    }

    // Section 3 CSS & --audit-* token contracts
    expect(sectionsCss).not.toContain('.usp-');
    expect(sectionsCss).toMatch(/@keyframes\s+auditPulse\s*\{/);
    const reducedMotionBlocks = Array.from(
      sectionsCss.matchAll(
        /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g,
      ),
    ).map((m) => m[1] ?? '');
    const auditReducedMotionBlock = reducedMotionBlocks.find((block) =>
      block.includes('.audit-step'),
    );
    expect(auditReducedMotionBlock).toBeDefined();
    expect(auditReducedMotionBlock).toMatch(
      /\.audit-step::before\s*\{[^}]*animation:\s*none;[^}]*display:\s*none;[^}]*\}/,
    );

    const darkRootMatch = tokensCss.match(/(?:^|\n):root\s*\{([\s\S]*?)\}/);
    const auditLightRootMatch = tokensCss.match(/:root\[data-theme='light'\]\s*\{([\s\S]*?)\}/);
    expect(darkRootMatch).not.toBeNull();
    expect(auditLightRootMatch).not.toBeNull();
    const darkRootBody = darkRootMatch![1]!;
    const auditLightRootBody = auditLightRootMatch![1]!;
    const expectedAuditTokens = [
      '--audit-grid-line',
      '--audit-glow',
      '--audit-rail',
      '--audit-node-bg',
      '--audit-node-ring',
      '--audit-node-halo',
      '--audit-node-icon',
      '--audit-pulse',
    ] as const;
    for (const tokenName of expectedAuditTokens) {
      expect(darkRootBody, `Missing ${tokenName} in :root`).toMatch(
        new RegExp(`${tokenName}:\\s*[^;]+;`),
      );
      expect(auditLightRootBody, `Missing ${tokenName} in :root[data-theme='light']`).toMatch(
        new RegExp(`${tokenName}:\\s*[^;]+;`),
      );
    }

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
    // 1. Default fallback when html[data-theme] is absent -> 'light'
    document.documentElement.removeAttribute('data-theme');
    const lightContainer = renderApp();
    const actions = lightContainer.querySelector('.topbar-actions')!;
    expect(actions).not.toBeNull();
    expect(actions.children).toHaveLength(3);
    expect(actions.children[0]?.classList.contains('theme-toggle')).toBe(true);
    expect(actions.children[1]?.classList.contains('topbar-login')).toBe(true);
    expect(actions.children[2]?.classList.contains('topbar-cta')).toBe(true);

    const toggleBtn = actions.querySelector<HTMLButtonElement>('button.theme-toggle')!;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn.getAttribute('type')).toBe('button');
    expect(toggleBtn.getAttribute('aria-label')).toBe('Toggle theme');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    // Light mode renders MoonIcon (path fill="currentColor", 16x16, aria-hidden="true")
    const initialSvg = toggleBtn.querySelector('svg')!;
    expect(initialSvg).not.toBeNull();
    expect(initialSvg.getAttribute('width')).toBe('16');
    expect(initialSvg.getAttribute('height')).toBe('16');
    expect(initialSvg.getAttribute('aria-hidden')).toBe('true');
    expect(initialSvg.querySelector('path')).not.toBeNull();
    expect(initialSvg.querySelector('circle')).toBeNull();

    // Click -> switches to 'dark', updates html[data-theme] and localStorage('ui.theme'), renders SunIcon
    act(() => {
      toggleBtn.click();
    });
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('ui.theme')).toBe('dark');
    const darkSvg = toggleBtn.querySelector('svg')!;
    expect(darkSvg.getAttribute('aria-hidden')).toBe('true');
    expect(darkSvg.querySelector('circle')).not.toBeNull();

    // Click again -> switches back to 'light' and tolerates localStorage.setItem throwing
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    act(() => {
      toggleBtn.click();
    });
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    // 2. Lazy initializer reads pre-hydrated html[data-theme="dark"]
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

    // Hero bottom blend gradient + phase-aligned dot echo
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

    const heroBlendAfterMatch = sectionsCss.match(
      /\.section-hero\s+\.hero-section-blend::after\s*\{([\s\S]*?)\}/,
    );
    expect(heroBlendAfterMatch).not.toBeNull();
    const heroBlendAfterBody = heroBlendAfterMatch![1]!;
    expect(heroBlendAfterBody).toContain('pointer-events: none;');
    expect(heroBlendAfterBody).toContain('background-image: var(--hero-dots);');
    expect(heroBlendAfterBody).toContain('background-position: left bottom;');
    expect(heroBlendAfterBody).toContain('mix-blend-mode: var(--hero-dots-blend);');
    expect(heroBlendAfterBody).toContain('opacity: var(--section-blend-dots-opacity);');
    expect(heroBlendAfterBody).toContain(
      'mask-image: linear-gradient(180deg, transparent 0%, #000000 100%);',
    );

    // Fallback/reduced-motion Hero ::after dots fade out over --section-blend-height so they do not overlap the blend echo
    const heroFallbackDotsMatch = sectionsCss.match(
      /\.section-hero\.has-gradient::after\s*\{([\s\S]*?)\}/,
    );
    expect(heroFallbackDotsMatch).not.toBeNull();
    expect(heroFallbackDotsMatch![1]).toContain(
      '-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%);',
    );
    expect(heroFallbackDotsMatch![1]).toContain(
      'mask-image: linear-gradient(180deg, transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%);',
    );

    // #shift reveal avoids vertical translateY gap at the seam while keeping opacity fade
    const shiftFadeOverrideMatch = sectionsCss.match(
      /\.section-shift\.section-fade\.will-animate\s*\{([\s\S]*?)\}/,
    );
    expect(shiftFadeOverrideMatch).not.toBeNull();
    expect(shiftFadeOverrideMatch![1]).toContain('transform: none;');

    // #shift top dot-echo band
    const shiftBeforeMatch = sectionsCss.match(/\.section-shift::before\s*\{([\s\S]*?)\}/);
    expect(shiftBeforeMatch).not.toBeNull();
    const shiftBeforeBody = shiftBeforeMatch![1]!;
    expect(shiftBeforeBody).toContain('height: var(--section-blend-height);');
    expect(shiftBeforeBody).toContain('z-index: -1;');
    expect(shiftBeforeBody).toContain('pointer-events: none;');
    expect(shiftBeforeBody).toContain('background-image: var(--hero-dots);');
    expect(shiftBeforeBody).toContain('mix-blend-mode: var(--hero-dots-blend);');
    expect(shiftBeforeBody).toContain('opacity: var(--section-blend-dots-opacity);');
    expect(shiftBeforeBody).toContain('mask-image: linear-gradient(');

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
    expect(forcedColorsMatch![1]).toContain('.section-shift::before');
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
});
