import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import Comparison from '../src/components/Comparison';
import Pricing, { resolveNextAiMode } from '../src/components/Pricing';
import ProductVisuals from '../src/components/ProductVisuals';
import QualityGate from '../src/components/QualityGate';
import RealProof from '../src/components/RealProof';

const TELEMETRY_SCREENSHOT_LABEL =
  'asyncode.ai telemetry dashboard showing the detailed history of AI decisions with per-step token and cost accounting';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('#quality', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<QualityGate />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the section shell, eyebrow, and H2 without h5-h6 or inline styles', () => {
    const section = container.querySelector('section#quality');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('quality-heading');
    expect(section?.classList.contains('section-quality')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe(
      'QUALITY GATE & LIVE CONTROL',
    );
    expect(section?.querySelector('h2#quality-heading')?.textContent).toBe(
      'Deterministic tests first. A second model next. You stay in control throughout.',
    );

    expect(section?.querySelectorAll('h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
  });

  it('renders the 4 quality gate steps in canonical order with Deterministic Code Test Gate first and Human-in-the-Loop Code Review with real diff screenshot', () => {
    const gateSteps = Array.from(container.querySelectorAll('ol.quality-gate > li.quality-gate-step'));
    expect(gateSteps).toHaveLength(4);

    const stepTitles = gateSteps.map((step) => step.querySelector('h3')?.textContent?.trim());
    expect(stepTitles).toEqual([
      'Deterministic Code Test Gate',
      'Cross-Model Review',
      'Visual UI Audit & Multi-DB Previews',
      'Human-in-the-Loop Code Review',
    ]);

    const deterministicText = gateSteps[0]?.textContent ?? '';
    expect(deterministicText).toContain(
      'Typecheck, linters, and unit & integration tests must exit green before any model reviews the diff—no LLM opinion can override a failing test.',
    );

    const diffAsset = resolve(process.cwd(), 'public/assets/img/quality/code-diff-review.png');
    expect(existsSync(diffAsset)).toBe(true);

    const diffFigure = gateSteps[3]?.querySelector('figure.how-window.quality-diff-window');
    expect(diffFigure).not.toBeNull();
    const diffImg = diffFigure?.querySelector<HTMLImageElement>('img.how-screenshot-img');
    expect(diffImg?.getAttribute('src')).toBe('/assets/img/quality/code-diff-review.png');
    expect(diffImg?.getAttribute('width')).toBe('1200');
    expect(diffImg?.getAttribute('height')).toBe('750');
    expect(diffFigure?.querySelector('figcaption')?.textContent?.trim()).toContain(
      'human-in-the-loop review before merge',
    );
    expect(diffFigure?.querySelectorAll('a, button, form, input').length).toBe(0);
  });

  it('renders the 4-step self-healing review loop with different LLM family, awaiting_user_input, and Cross-Model Verdict', () => {
    const steps = Array.from(container.querySelectorAll('ol.review-loop > li'));
    expect(steps).toHaveLength(4);

    const loopText = container.querySelector('ol.review-loop')?.textContent ?? '';
    expect(loopText).toContain('different LLM family');
    expect(loopText).toContain('2 failed fix loops');

    const codeTokens = Array.from(container.querySelectorAll('ol.review-loop code')).map(
      (code) => code.textContent,
    );
    expect(codeTokens).toContain('awaiting_user_input');

    const verdict = container.querySelector('.review-verdict');
    expect(verdict).not.toBeNull();
    expect(verdict?.textContent).toContain('Cross-Model Verdict');
  });

  it('renders the 5 visual audit checks, 4 ephemeral DB chips, and *.asyncode.dev preview note', () => {
    const auditItems = Array.from(container.querySelectorAll('.audit-checklist > li')).map((el) =>
      el.textContent?.trim(),
    );
    expect(auditItems).toEqual([
      'Layout',
      'Responsiveness',
      'Light / Dark themes',
      'Console errors',
      'Design system consistency',
    ]);

    const dbChips = Array.from(container.querySelectorAll('.preview-envs .db-chip')).map((el) =>
      el.textContent?.trim(),
    );
    expect(dbChips).toEqual(['MySQL', 'PostgreSQL', 'SQLite', 'MongoDB']);

    const previewCodes = Array.from(container.querySelectorAll('.preview-envs code')).map(
      (code) => code.textContent,
    );
    expect(previewCodes).toContain('*.asyncode.dev');
  });

  it('renders Live Agent Stream with 3 feature points (H4), awaiting_user_input, and real panel live-stream screenshot without interactive controls', () => {
    const liveCol = container.querySelector('.quality-live');
    expect(liveCol).not.toBeNull();
    expect(liveCol?.querySelector('h3')?.textContent?.trim()).toBe(
      'Live Agent Stream & Mid-Flight Steering',
    );

    const points = Array.from(liveCol?.querySelectorAll('.stream-points > li') ?? []);
    expect(points).toHaveLength(3);
    for (const point of points) {
      expect(point.querySelector('h4.stream-point-title')).not.toBeNull();
    }

    const codeTokens = Array.from(liveCol?.querySelectorAll('.stream-points code') ?? []).map(
      (code) => code.textContent,
    );
    expect(codeTokens).toContain('awaiting_user_input');

    const streamAsset = resolve(process.cwd(), 'public/assets/img/quality/live-agent-stream.png');
    expect(existsSync(streamAsset)).toBe(true);

    const figure = liveCol?.querySelector('figure.how-window.stream-window');
    expect(figure).not.toBeNull();
    expect(figure?.querySelector('.how-window-note')?.textContent?.trim()).toBe('Live panel UI');
    expect(figure?.querySelector('figcaption')?.textContent?.trim()).toBe(
      'Live agent stream & mid-flight steering in the panel',
    );

    const img = figure?.querySelector<HTMLImageElement>('img.how-screenshot-img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('/assets/img/quality/live-agent-stream.png');
    expect(img?.getAttribute('width')).toBe('1200');
    expect(img?.getAttribute('height')).toBe('750');
    expect(img?.getAttribute('alt')).not.toMatch(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/);

    expect(figure?.querySelectorAll('a, button, form, input').length).toBe(0);
  });
});

describe('#telemetry', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<ProductVisuals />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the repurposed telemetry section without board.png, h4-h6, or inline styles', () => {
    const section = container.querySelector('section#telemetry');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('telemetry-heading');
    expect(section?.classList.contains('section-visuals')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('CONTROLLED TELEMETRY');
    expect(section?.querySelector('h2#telemetry-heading')?.textContent).toBe(
      'Every decision, diff, and cent accounted for.',
    );

    expect(section?.querySelector('img[src*="board.png"]')).toBeNull();
    expect(section?.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
  });

  it('renders 6 telemetry metrics, 4 breakdown chips, 2 callouts, and 78–94% KV-Cache copy', () => {
    const metrics = Array.from(container.querySelectorAll('.telemetry-metric'));
    expect(metrics).toHaveLength(6);

    const sectionText = container.textContent ?? '';
    expect(sectionText).toContain('78–94%');
    expect(sectionText).not.toContain('85%+');
    expect(sectionText).not.toContain('85–90');

    const metricCodes = Array.from(container.querySelectorAll('.telemetry-metric code')).map(
      (code) => code.textContent,
    );
    expect(metricCodes).toContain('fix_review_issues');

    const breakdowns = Array.from(container.querySelectorAll('.telemetry-breakdown-chip')).map(
      (el) => el.textContent?.trim(),
    );
    expect(breakdowns).toEqual(['per role', 'per stage', 'per model', 'per agent']);

    const calloutTitles = Array.from(container.querySelectorAll('.showcase-callout-title')).map(
      (el) => el.textContent?.trim(),
    );
    expect(calloutTitles).toEqual(['Lifecycle Timeline', 'Token & Cost Ledger']);

    expect(container.querySelector('.showcase-credibility')).toBeNull();
    expect(container.textContent).not.toContain('Asyncode builds Asyncode.');
  });

  it('renders the telemetry decisions screenshot as a clean graphic tile without text overlay', () => {
    const assetPath = resolve(process.cwd(), 'public/assets/img/telemetry-decisions.png');
    expect(existsSync(assetPath)).toBe(true);

    const figure = container.querySelector('section#telemetry figure.visuals-figure');
    expect(figure).not.toBeNull();
    expect(figure?.getAttribute('aria-label')).toBe(
      TELEMETRY_SCREENSHOT_LABEL,
    );
    expect(figure?.querySelector('figcaption')).toBeNull();
    expect(figure?.textContent?.trim()).toBe('');

    const img = figure?.querySelector('.visuals-frame > img.visuals-img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('/assets/img/telemetry-decisions.png');
    expect(img?.getAttribute('alt')).toBe(
      TELEMETRY_SCREENSHOT_LABEL,
    );
    expect(img?.getAttribute('width')).toBe('2588');
    expect(img?.getAttribute('height')).toBe('1774');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('decoding')).toBe('async');
  });

  it('uses natural English (no Polish diacritics) for the telemetry screenshot alt and figure label', () => {
    const figure = container.querySelector('section#telemetry figure.visuals-figure');
    const img = figure?.querySelector('img');
    for (const value of [figure?.getAttribute('aria-label'), img?.getAttribute('alt')]) {
      expect(value).toBe(TELEMETRY_SCREENSHOT_LABEL);
      expect(value).not.toMatch(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/);
    }
  });

  it('renders Config Checkpoints (Time Points) as a shipped feature without any Roadmap status', () => {
    const section = container.querySelector('section#telemetry');
    expect(section?.querySelector('.telemetry-roadmap')).toBeNull();
    expect(section?.querySelector('.roadmap-badge')).toBeNull();
    expect(section?.textContent).not.toContain('Roadmap');
    expect(section?.textContent).not.toContain('Planned feature');

    const card = section?.querySelector('article.telemetry-checkpoints');
    expect(card).not.toBeNull();
    expect(card?.hasAttribute('aria-describedby')).toBe(false);
    expect(card?.querySelector('.visually-hidden')).toBeNull();
    expect(card?.querySelector('h3')?.textContent).toBe('Config Checkpoints (Time Points)');
    const description = card?.querySelector('.telemetry-checkpoints-desc')?.textContent;
    expect(description?.replace(/\s+/g, ' ').trim()).toBe(
      'Before vs. After Config Checkpoints — measure exact Δ cost, P95 latency, success rate, and review loops after every settings change.',
    );

    const videoPath = resolve(process.cwd(), 'public/assets/video/time-points-demo.webm');
    const posterPath = resolve(process.cwd(), 'public/assets/video/time-points-poster.png');
    expect(existsSync(videoPath)).toBe(true);
    expect(existsSync(posterPath)).toBe(true);

    const figure = card?.querySelector('figure.how-window.telemetry-checkpoints-window');
    expect(figure).not.toBeNull();
    expect(figure?.querySelector('.how-window-note')?.textContent?.trim()).toBe('Live panel UI');

    const video = figure?.querySelector<HTMLVideoElement>('video.telemetry-checkpoints-video');
    expect(video).not.toBeNull();
    expect(video?.getAttribute('poster')).toBe('/assets/video/time-points-poster.png');
    expect(video?.getAttribute('width')).toBe('1200');
    expect(video?.getAttribute('height')).toBe('750');
    expect(video?.getAttribute('aria-label')).not.toMatch(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/);
    expect(video?.querySelector('source')?.getAttribute('src')).toBe(
      '/assets/video/time-points-demo.webm',
    );

    const toggleBtn = figure?.querySelector<HTMLButtonElement>('button.hero-product-playback-btn');
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn?.getAttribute('aria-label')).toBe('Pause Config Checkpoints walkthrough');
    act(() => {
      toggleBtn?.click();
    });
    expect(toggleBtn?.getAttribute('aria-label')).toBe('Play Config Checkpoints walkthrough');
  });

  it('renders AI Telemetry Analyst card alongside Config Checkpoints (Time Points)', () => {
    const section = container.querySelector('section#telemetry');
    const analystCard = section?.querySelector('article.telemetry-analyst');
    expect(analystCard).not.toBeNull();
    expect(analystCard?.querySelector('h3')?.textContent).toBe('AI Telemetry Analyst');
    expect(analystCard?.querySelector('.plan-tag')?.textContent).toBe('Team+');
    expect(analystCard?.querySelector('.analyst-msg.is-answer')?.textContent).toContain('FR evidence');
    expect(analystCard?.textContent).toContain('Saved Analysis Threads');
    expect(analystCard?.textContent).toContain('1-Click Recommendation → Feature Request');
  });

  it('drops the roadmap selectors from the section stylesheet', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/sections.css'), 'utf8');
    expect(css).not.toMatch(/\.roadmap-badge|\.telemetry-roadmap/);
    expect(css).toMatch(/\.telemetry-checkpoints\s*\{/);
  });
});

describe('#proof', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<RealProof />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the Real Proof section with 8 PRs in 1 day, 3 facts, and Asyncode builds Asyncode credibility note', () => {
    const section = container.querySelector('section#proof');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('proof-heading');
    expect(section?.classList.contains('section-proof')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('REAL PROOF');
    expect(section?.querySelector('h2#proof-heading')?.textContent).toBe(
      'Asyncode built asyncode.ai in 1 day.',
    );
    expect(section?.querySelector('.proof-stat-value')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '8 PRs in 1 day',
    );
    expect(section?.querySelector('.proof-credibility')?.textContent).toContain(
      'Asyncode builds Asyncode.',
    );

    const facts = Array.from(section?.querySelectorAll('ul.proof-facts > li') ?? []).map((li) =>
      li.textContent?.replace(/\s+/g, ' ').trim(),
    );
    expect(facts).toEqual([
      'Every PR went through spec → deterministic tests → cross-model review → *.asyncode.dev preview.',
      'This page’s design system and layout, along with its hero, pricing, and legal pages, were all shipped as reviewed tickets.',
      'The same pipeline runs daily on production Next.js/TypeScript and Laravel/PHP repositories—not toy demos.',
    ]);
    expect(section?.querySelector('.proof-facts code')?.textContent).toBe('*.asyncode.dev');
    expect(section?.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
  });
});

describe('#comparison Who It\'s For block', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<Comparison />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the semantic comparison table without inline styles', () => {
    const section = container.querySelector('section#comparison');
    expect(section?.querySelector('.comparison-table-wrap > table.comparison-table')).not.toBeNull();
    expect(section?.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('defines themed translucent surfaces and a non-interactive responsive glare', () => {
    const tokens = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
    const css = readFileSync(resolve(process.cwd(), 'src/styles/sections.css'), 'utf8');
    const dark = tokens.match(/(?:^|\n):root\s*\{([^}]*)\}/)?.[1] ?? '';
    const light = tokens.match(/:root\[data-theme='light'\]\s*\{([^}]*)\}/)?.[1] ?? '';
    for (const theme of [dark, light]) {
      for (const name of ['glow-primary', 'glow-secondary', 'glow-blur', 'cell-bg', 'head-bg', 'asyncode-bg']) {
        expect(theme).toMatch(new RegExp(`--comparison-${name}:\\s*[^;]+;`));
      }
      for (const name of ['cell-bg', 'head-bg', 'asyncode-bg']) {
        expect(theme).toMatch(new RegExp(`--comparison-${name}:\\s*color-mix\\(in srgb,[^;]*transparent\\)`));
      }
    }
    const rule = (source: string, selector: string) => {
      const start = source.indexOf(`${selector} {`);
      expect(start, `Missing ${selector}`).toBeGreaterThanOrEqual(0);
      return source.slice(start, source.indexOf('}', start));
    };
    const wrap = rule(css, '.comparison-table-wrap');
    expect(wrap).toMatch(/position: relative/);
    expect(wrap).toMatch(/isolation: isolate/);
    expect(wrap).toMatch(/overflow: hidden/);
    const glare = rule(css, '.comparison-table-wrap::before');
    for (const declaration of ['position: absolute', 'z-index: 0', 'pointer-events: none', 'radial-gradient', 'blur(var(--comparison-glow-blur))', 'shiftGlowDrift']) {
      expect(glare).toContain(declaration);
    }
    const table = rule(css, '.comparison-table');
    expect(table).toMatch(/position: relative/);
    expect(table).toMatch(/z-index: 1/);
    expect(rule(css, '.comparison-table td')).toContain('--comparison-cell-bg');
    expect(rule(css, '.comparison-table thead th')).toContain('--comparison-head-bg');
    expect(rule(css, '.comparison-table .comparison-asyncode')).toContain('--comparison-asyncode-bg');
    const mobile = css.slice(css.indexOf('@media (max-width: 767px) {\n  .comparison-table-wrap'));
    expect(rule(mobile, '.comparison-table-wrap')).toContain('overflow: clip');
    expect(rule(mobile, '.comparison-table tbody tr')).toContain('--comparison-cell-bg');
    expect(rule(mobile, '.comparison-table tbody th')).toContain('--comparison-head-bg');
    expect(rule(mobile, '.comparison-table tbody td.comparison-asyncode')).toContain('--comparison-asyncode-bg');
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.comparison-table-wrap::before\s*\{\s*animation: none;/);
  });

  it('renders the embedded .use-cases group with H3 heading and 4 use-case cards with H4 titles', () => {
    const group = container.querySelector('section#comparison .use-cases[role="group"]');
    expect(group).not.toBeNull();
    expect(group?.getAttribute('aria-labelledby')).toBe('use-cases-heading');
    expect(group?.querySelector('h3#use-cases-heading')?.textContent).toBe(
      'Designed for teams shipping across real production backlogs.',
    );

    const cardTitles = Array.from(group?.querySelectorAll('h4.use-case-title') ?? []).map((el) =>
      el.textContent?.trim(),
    );
    expect(cardTitles).toEqual([
      'Software Houses & Agencies',
      'SaaS Product Teams (5–50)',
      'Technical Founders & CTOs',
      'Design system / UI kit',
    ]);
    expect(container.querySelectorAll('[style]').length).toBe(0);
  });
});

describe('#pricing', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<Pricing />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders Free/Starter/Team/Agency self-serve cards, the Enterprise band, exact lead, and strict copy hygiene', () => {
    const section = container.querySelector<HTMLElement>('section#pricing');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('data-ai-mode')).toBe('byok');
    expect(container.querySelector('ul.pricing-model')).toBeNull();
    expect(container.querySelector('.pricing-ai-usage')).toBeNull();

    const aiVariants = Array.from(section!.querySelectorAll('[data-ai-variant]'));
    expect(aiVariants).toHaveLength(2);
    for (const variant of aiVariants) {
      expect(variant.closest('.pricing-ai-bar')).not.toBeNull();
    }

    const leadText =
      container.querySelector('.section-lead')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    expect(leadText).toBe(
      'Start free ($0) with $5 GitHub Starter Credits—no credit card required. Flat fee per organization, never per seat. Bring your own commercial API keys (0% markup) or use prepaid Managed AI Credits.',
    );

    const cards = Array.from(container.querySelectorAll<HTMLLIElement>('.pricing-grid > .pricing-card'));
    expect(cards).toHaveLength(4);

    const planSummary = cards.map((card) => ({
      name: card.querySelector('.pricing-plan-name')?.textContent?.trim(),
      amount: card.querySelector('.pricing-price-amount')?.textContent?.trim(),
      period: card.querySelector('.pricing-price-period')?.textContent?.trim() ?? null,
      note: card.querySelector('span.pricing-price-note')?.textContent?.trim() ?? null,
      featured: card.classList.contains('pricing-card--featured'),
      badge: card.querySelector('.pricing-badge')?.textContent?.trim() ?? null,
    }));

    expect(planSummary).toEqual([
      {
        name: 'Free',
        amount: '$0',
        period: '/ month',
        note: 'No credit card required',
        featured: false,
        badge: null,
      },
      {
        name: 'Starter',
        amount: '$29',
        period: '/ month',
        note: 'Flat team fee · never per-seat',
        featured: false,
        badge: null,
      },
      {
        name: 'Team',
        amount: '$149',
        period: '/ month',
        note: 'Flat team fee · never per-seat',
        featured: true,
        badge: 'Most popular',
      },
      {
        name: 'Agency / Scale',
        amount: '$399',
        period: '/ month',
        note: 'Flat team fee · never per-seat',
        featured: false,
        badge: null,
      },
    ]);

    // CTA destinations: plan-aware register links for free|starter|team|agency
    const registerHrefs = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('.pricing-grid .pricing-actions a'),
    )
      .map((a) => a.getAttribute('href'))
      .filter((href) => href?.startsWith('https://panel.asyncode.ai/en/register'));
    expect(registerHrefs).toEqual([
      'https://panel.asyncode.ai/en/register?plan=free',
      'https://panel.asyncode.ai/en/register?plan=starter',
      'https://panel.asyncode.ai/en/register?plan=team',
      'https://panel.asyncode.ai/en/register?plan=agency',
    ]);
    expect(cards[0]!.querySelector('.pricing-actions a')?.textContent?.trim()).toBe('Start free');

    const freePoints = Array.from(cards[0]!.querySelectorAll('.pricing-point-text')).map((el) =>
      el.textContent?.trim(),
    );
    expect(freePoints[0]).toBe('1 project · 1 user · 1 agent · Up to 10 Feature Requests / month');
    expect(freePoints.some((point) => point?.includes('One-time $5 Starter Credits'))).toBe(true);

    const starterPoints = Array.from(cards[1]!.querySelectorAll('.pricing-point-text')).map((el) =>
      el.textContent?.trim(),
    );
    expect(starterPoints[0]).toBe('Everything in Free, plus:');
    expect(starterPoints[1]).toBe('Up to 3 projects · Up to 3 users · Up to 2 parallel agents');
    expect(starterPoints).toContain('Unlimited Feature Requests / month');
    expect(starterPoints.some((point) => point?.includes('Battle-tested Factory Constitutions'))).toBe(
      true,
    );

    const teamPoints = Array.from(cards[2]!.querySelectorAll('.pricing-point-text')).map((el) =>
      el.textContent?.trim(),
    );
    expect(teamPoints.some((point) => point?.includes('Editable role constitutions'))).toBe(true);
    expect(teamPoints.some((point) => point?.includes('Time Points'))).toBe(true);

    // Enterprise / Self-Hosted horizontal band directly below the 4 self-serve cards
    const grid = container.querySelector('.pricing-grid')!;
    const band = grid.nextElementSibling as HTMLElement | null;
    expect(band?.matches('aside.pricing-enterprise-band[aria-labelledby="pricing-plan-enterprise"]')).toBe(
      true,
    );
    expect(band?.querySelector('h3#pricing-plan-enterprise')?.textContent?.trim()).toBe(
      'Enterprise / Self-Hosted',
    );
    expect(band?.querySelector('.pricing-price')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'From $999+ / Custom',
    );
    expect(
      Array.from(band!.querySelectorAll('.pricing-point-text')).map((el) => el.textContent?.trim()),
    ).toEqual([
      'Unlimited parallel agents',
      'Self-hosted / On-premise / VPC deployment',
      'CLI-first execution + API fallback',
      'Gross vs. net cost telemetry',
      'SSO / SAML',
      'Bespoke compliance constitutions',
      'Dedicated SLA',
    ]);
    const salesCta = band!.querySelectorAll<HTMLButtonElement>('.pricing-actions.pricing-enterprise-actions button');
    expect(salesCta).toHaveLength(1);
    expect(salesCta[0]!.textContent?.trim()).toBe('Contact sales');

    // Legacy 49-dollar price is gone from the whole section
    expect(section?.textContent).not.toMatch(/\$4[9]\b/);

    const assertCopyHygiene = (text: string) => {
      expect(text).not.toContain('1–2');
      expect(text).not.toContain('1–2 projects');
      expect(text).not.toContain('1–2 repos');
      expect(text).not.toContain('Price TBA');
      expect(text).not.toContain('Final pricing will be announced');
      expect(text).not.toContain('+25%');
      expect(text).not.toContain('$20');
      expect(text).not.toContain('Typical PR cost');
      expect(text).not.toContain('Platform Fee');
      expect(text).not.toContain('Provider API rates');
      expect(text).not.toContain('Prepaid AI Wallet');
      expect(text).not.toMatch(/\bPro\b/);

      const percentageMatches = text.match(/\d+(?:\.\d+)?%/g) ?? [];
      expect(percentageMatches.length).toBeGreaterThan(0);
      for (const match of percentageMatches) {
        expect(match).toBe('0%');
      }
    };

    assertCopyHygiene(section?.textContent ?? '');

    const managedRadio = container.querySelectorAll<HTMLButtonElement>(
      '[role="radiogroup"] button[role="radio"]',
    )[1];
    act(() => {
      managedRadio?.click();
    });
    expect(section?.getAttribute('data-ai-mode')).toBe('managed-ai');
    assertCopyHygiene(section?.textContent ?? '');

    expect(container.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(container.querySelectorAll('[style]').length).toBe(0);
  });

  it('switches BYOK and Managed AI billing modes via radiogroup affecting only the shared AI bar', () => {
    const section = container.querySelector<HTMLElement>('section#pricing')!;
    const radiogroup = container.querySelector<HTMLElement>('[role="radiogroup"]');
    expect(radiogroup).not.toBeNull();
    expect(radiogroup?.getAttribute('aria-label')).toBe('AI billing');
    expect(radiogroup?.getAttribute('aria-describedby')).toBe('pricing-ai-hint');

    const radios = Array.from(
      radiogroup?.querySelectorAll<HTMLButtonElement>('button[role="radio"]') ?? [],
    );
    expect(radios).toHaveLength(2);
    const [byokRadio, managedRadio] = radios;
    expect(byokRadio?.textContent?.trim()).toBe('BYOK');
    expect(managedRadio?.textContent?.trim()).toBe('Managed AI');
    expect(byokRadio?.getAttribute('aria-checked')).toBe('true');
    expect(byokRadio?.tabIndex).toBe(0);
    expect(managedRadio?.getAttribute('aria-checked')).toBe('false');
    expect(managedRadio?.tabIndex).toBe(-1);

    const snapshotStableContent = () => ({
      cards: Array.from(container.querySelectorAll('.pricing-card')).map((card) => ({
        name: card.querySelector('.pricing-plan-name')?.textContent?.trim(),
        price: card.querySelector('.pricing-price')?.textContent?.replace(/\s+/g, ' ').trim(),
        priceNote: card.querySelector('.pricing-price-note')?.textContent?.trim(),
        description: card.querySelector('.pricing-plan-description')?.textContent?.trim(),
        points: Array.from(card.querySelectorAll('.pricing-point-text')).map((el) =>
          el.textContent?.trim(),
        ),
        ctas: Array.from(card.querySelectorAll<HTMLAnchorElement>('.pricing-actions a')).map(
          (a) => ({ label: a.textContent?.trim(), href: a.getAttribute('href') }),
        ),
      })),
      table: {
        headers: Array.from(container.querySelectorAll('.pricing-compare-table thead th')).map(
          (th) => th.textContent?.replace(/\s+/g, ' ').trim(),
        ),
        groups: Array.from(
          container.querySelectorAll('.pricing-compare-table tbody.pricing-compare-group'),
        ).map((tbody) => ({
          title: tbody.querySelector('.pricing-compare-group-row th')?.textContent?.trim(),
          rows: Array.from(tbody.querySelectorAll('tr:not(.pricing-compare-group-row)')).map(
            (row) =>
              Array.from(row.querySelectorAll('th, td')).map((cell) =>
                cell.textContent?.replace(/\s+/g, ' ').trim(),
              ),
          ),
        })),
        footnote: container
          .querySelector('.pricing-compare-footnote')
          ?.textContent?.replace(/\s+/g, ' ')
          .trim(),
      },
    });

    const beforeSwitch = snapshotStableContent();

    // No card-level AI Usage blocks; only the 2 shared AI bar variants exist
    expect(container.querySelectorAll('.pricing-ai-usage')).toHaveLength(0);
    expect(container.querySelectorAll('[data-ai-variant]')).toHaveLength(2);

    const aiBar = container.querySelector('.pricing-ai-bar');
    expect(aiBar?.getAttribute('aria-live')).toBe('polite');
    const byokBarActive = aiBar?.querySelector('[data-active="true"]');
    const byokBarInactive = aiBar?.querySelector('[data-active="false"]');
    expect(byokBarActive?.getAttribute('data-ai-variant')).toBe('byok');
    expect(byokBarActive?.getAttribute('aria-hidden')).toBeNull();
    expect(byokBarInactive?.getAttribute('data-ai-variant')).toBe('managed-ai');
    expect(byokBarInactive?.getAttribute('aria-hidden')).toBe('true');

    const byokBarText = byokBarActive?.textContent ?? '';
    expect(byokBarText).toContain('Anthropic / OpenAI / Google Gemini / OpenRouter');
    expect(byokBarText).toContain('encrypted at rest');
    expect(byokBarText).toContain('0% markup');
    expect(byokBarText).toContain('Compliance / ZDR');
    expect(byokBarText).toContain('Tier 4/5');

    // Switch to Managed AI
    act(() => {
      managedRadio?.click();
    });

    expect(section.getAttribute('data-ai-mode')).toBe('managed-ai');
    expect(byokRadio?.getAttribute('aria-checked')).toBe('false');
    expect(byokRadio?.tabIndex).toBe(-1);
    expect(managedRadio?.getAttribute('aria-checked')).toBe('true');
    expect(managedRadio?.tabIndex).toBe(0);

    const managedBarActive = aiBar?.querySelector('[data-active="true"]');
    const managedBarInactive = aiBar?.querySelector('[data-active="false"]');
    expect(managedBarActive?.getAttribute('data-ai-variant')).toBe('managed-ai');
    expect(managedBarActive?.getAttribute('aria-hidden')).toBeNull();
    expect(managedBarInactive?.getAttribute('data-ai-variant')).toBe('byok');
    expect(managedBarInactive?.getAttribute('aria-hidden')).toBe('true');

    const activeBarText = managedBarActive?.textContent ?? '';
    expect(activeBarText).toContain('60 s');
    expect(activeBarText).toContain('Stripe');
    expect(activeBarText).toContain('Auto-Topup');
    expect(activeBarText).toContain('$50 / $100 / $250');
    expect(activeBarText).toContain('Hard pause at $0');

    // Plan cards, comparison table, and footnote remain identical across billing mode toggle
    expect(snapshotStableContent()).toEqual(beforeSwitch);
    expect(container.querySelectorAll('[style]').length).toBe(0);
  });

  it('renders the full grouped 8-group / 44-row 5-column comparison table, accessible scroll region, and 2-line footnote without inline styles or h4-h6', () => {
    const compareBlock = container.querySelector('.pricing-compare');
    expect(compareBlock).not.toBeNull();

    const heading = compareBlock?.querySelector<HTMLHeadingElement>('h3#pricing-compare-heading');
    expect(heading?.textContent?.trim()).toBe('Compare plans');

    const wrap = compareBlock?.querySelector<HTMLDivElement>(
      'div.pricing-compare-wrap[role="region"][tabindex="0"][aria-labelledby="pricing-compare-heading"]',
    );
    expect(wrap).not.toBeNull();

    const table = wrap?.querySelector<HTMLTableElement>(
      'table.pricing-compare-table[aria-labelledby="pricing-compare-heading"]',
    );
    expect(table).not.toBeNull();

    const colHeaders = Array.from(table!.querySelectorAll<HTMLTableCellElement>('thead th[scope="col"]'));
    expect(colHeaders).toHaveLength(6);
    expect(
      colHeaders.map((th) => th.textContent?.replace(/\s+/g, ' ').trim()),
    ).toEqual([
      'Feature',
      'Free ($0)',
      'Starter ($29)',
      'Team ($149)',
      'Agency / Scale ($399)',
      'Enterprise (Custom)',
    ]);
    expect(colHeaders.map((th) => th.classList.contains('pricing-compare-featured'))).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
    ]);

    const groups = Array.from(
      table!.querySelectorAll<HTMLTableSectionElement>('tbody.pricing-compare-group'),
    );
    expect(groups).toHaveLength(8);

    const groupTitles = groups.map((group) => {
      const groupHeader = group.querySelector<HTMLTableCellElement>(
        'tr.pricing-compare-group-row > th[scope="rowgroup"][colspan="6"]',
      );
      expect(groupHeader).not.toBeNull();
      return groupHeader?.textContent?.trim();
    });
    expect(groupTitles).toEqual([
      'Scale & Limits',
      'Autonomous Spec-to-PR Pipeline',
      'Well-Tailored Agents & Factory Constitutions',
      'Verification & Preview Environments',
      'Multi-LLM Routing & Cost Optimization',
      'Telemetry & Full Optimization (AI FinOps)',
      'IDE Integration & Developer Ecosystem',
      'Governance, Security & Support',
    ]);

    const groupRowCounts = groups.map(
      (group) => group.querySelectorAll('tr:not(.pricing-compare-group-row)').length,
    );
    expect(groupRowCounts).toEqual([5, 6, 4, 4, 8, 6, 3, 8]);

    const featureRows = Array.from(
      table!.querySelectorAll<HTMLTableRowElement>(
        'tbody.pricing-compare-group tr:not(.pricing-compare-group-row)',
      ),
    );
    expect(featureRows).toHaveLength(44);

    const rowMap = new Map<string, string[]>();

    for (const row of featureRows) {
      const rowHeader = row.querySelector<HTMLTableCellElement>('th[scope="row"]');
      expect(rowHeader).not.toBeNull();
      const label = rowHeader!.textContent?.replace(/\s+/g, ' ').trim() ?? '';

      const cells = Array.from(row.querySelectorAll<HTMLTableCellElement>('td[data-value]'));
      expect(cells).toHaveLength(5);
      expect(cells.map((td) => td.classList.contains('pricing-compare-featured'))).toEqual([
        false,
        false,
        true,
        false,
        false,
      ]);

      const cellValues = cells.map((cell) => {
        expect(cell.hasAttribute('data-label')).toBe(false);
        const valueKind = cell.getAttribute('data-value');

        if (valueKind === 'none') {
          expect(cell.querySelector('.visually-hidden')?.textContent?.trim()).toBe('Not included');
          return cell.querySelector('span[aria-hidden="true"]')?.textContent?.trim() ?? '';
        }

        if (valueKind === 'yes') {
          expect(cell.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
          return cell.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        }

        expect(valueKind).toBe('text');
        const textValue = cell.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        expect(textValue.length).toBeGreaterThan(0);
        return textValue;
      });

      rowMap.set(label, cellValues);
    }

    // Scale & Limits: Free = 1 project / 1 user / 1 agent, Starter = up to 3 / 3 / 2
    expect(rowMap.get('Monthly Feature Requests')).toEqual([
      'Up to 10 / mo',
      'Unlimited',
      'Unlimited',
      'Unlimited',
      'Unlimited',
    ]);
    expect(rowMap.get('Projects (repositories)')).toEqual([
      '1',
      'Up to 3',
      'Up to 10',
      'Unlimited',
      'Unlimited',
    ]);
    expect(rowMap.get('Team members / users')).toEqual([
      '1',
      'Up to 3',
      'Up to 10',
      'Unlimited',
      'Unlimited',
    ]);
    expect(rowMap.get('Parallel agents (git worktree)')).toEqual([
      '1',
      'Up to 2',
      'Up to 5',
      'Up to 12',
      'Unlimited',
    ]);
    // Multi-LLM routing: Starter updates + one-time Starter Credits
    expect(rowMap.get('One-time $5 Starter Credits (GitHub verified)')).toEqual([
      'Yes',
      'Yes',
      'Yes',
      'Yes',
      '—',
    ]);
    expect(rowMap.get('Tiered SpecKit (Fast-Track / Spec Lite / Full) + warm-batching')).toEqual([
      '—',
      'Yes',
      'Yes',
      'Yes',
      'Yes',
    ]);
    expect(rowMap.get('10-level Multi-LLM complexity router (minModel–maxModel)')).toEqual([
      '—',
      'Yes',
      'Yes',
      'Yes',
      'Yes',
    ]);
    // IDE Integration & Developer Ecosystem group
    expect(rowMap.get('VS Code Extension')).toEqual(['Yes', 'Yes', 'Yes', 'Yes', 'Yes']);
    expect(rowMap.get('Code Wiki & Codebase Q&A (Web + VS Code)')).toEqual([
      '—',
      '—',
      'Yes',
      'Yes',
      'Yes',
    ]);
    expect(rowMap.get('MCP Server (@sfaas/mcp-server)')).toEqual(['Yes', 'Yes', 'Yes', 'Yes', 'Yes']);
    // Well-Tailored Agents & Factory Constitutions + Full Telemetry (Time Points)
    expect(
      rowMap.get('Battle-tested Factory Constitutions (4 roles + .specify/memory/constitution.md)'),
    ).toEqual(['Built-in', 'Built-in', 'Customizable', 'Per-client', 'Org-wide']);
    expect(rowMap.get('Config Checkpoints (Time Points) — Before vs. After diff')).toEqual([
      '—',
      '—',
      'Yes',
      'Yes',
      'Yes',
    ]);
    expect(
      rowMap.get('Deterministic Code Test Gate (typecheck & tests before LLM review, short-circuit on FAIL)'),
    ).toEqual(['Yes', 'Yes', 'Yes', 'Yes', 'Yes']);
    expect(
      rowMap.get('AI Telemetry Analyst (natural-language EN/PL, read-only tools, Post-Checkpoint Insights)'),
    ).toEqual(['—', '—', 'Yes', 'Yes', 'Yes']);
    expect(rowMap.get('Encrypted secrets at rest (API keys & Git tokens)')).toEqual([
      'Yes',
      'Yes',
      'Yes',
      'Yes',
      'Yes',
    ]);
    expect(rowMap.get('RBAC')).toEqual([
      'Basic',
      'Basic',
      'Team RBAC',
      'Multi-client + Spectator / PO',
      'Full RBAC + SSO / SAML',
    ]);
    expect(rowMap.get('Per-project CLI-first execution + API fallback (own licenses)')).toEqual([
      '—',
      '—',
      '—',
      '—',
      'Self-Hosted',
    ]);
    expect(
      rowMap.get(
        'Full support for company-wide automations (multi-repo rollout, custom workflows & onboarding)',
      ),
    ).toEqual(['—', '—', '—', '—', 'Yes']);
    expect(rowMap.get('Support & Onboarding')).toEqual([
      'Live engineering chat',
      'Onboarding + live engineering chat',
      'Onboarding + live engineering chat + proactive health alerts',
      'Priority onboarding + dedicated support',
      'Priority onboarding + Dedicated Factory Engineer & rollout partner',
    ]);
    expect(rowMap.get('Dedicated SLA')).toEqual(['—', '—', '—', '—', 'Yes']);

    // Legacy 49-dollar price must not appear anywhere in the compare block
    expect(compareBlock?.textContent).not.toMatch(/\$4[9]\b/);

    const starterPoints = Array.from(
      container.querySelectorAll('.pricing-grid > .pricing-card:nth-child(2) li'),
    ).map((li) => li.textContent?.replace(/\s+/g, ' ').trim());
    expect(starterPoints).toContain('Unlimited Feature Requests / month');

    // 2-line summary footnote under the table (guarantees + typical raw API token spend)
    const footnote = compareBlock?.querySelector('.pricing-compare-footnote');
    expect(footnote).not.toBeNull();
    const footnoteLines = Array.from(
      footnote?.querySelectorAll<HTMLParagraphElement>('p.pricing-compare-footnote-line') ?? [],
    );
    expect(footnoteLines).toHaveLength(2);

    expect(footnoteLines[0]?.querySelector('strong')?.textContent?.trim()).toBe(
      'All plans include:',
    );
    expect(footnoteLines[0]?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'All plans include: Encrypted secrets at rest · Configurable per-FR cost cap · Zero charges for failed infrastructure runs · Hands-on onboarding & live engineering chat support (opt-in, zero uninvited code access).',
    );

    expect(footnoteLines[1]?.querySelector('strong')?.textContent?.trim()).toBe(
      'Typical raw API token spend:',
    );
    expect(footnoteLines[1]?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Typical raw API token spend: ~$0.35–$2 (Fast-Track / Lite fix) · ~$3.50–$5.50 (Full feature with spec, tests & Cross-Model Review). ~20 shipped PRs/month ≈ $45–$75 in raw API tokens.',
    );
    const spendAmounts = Array.from(
      footnoteLines[1]?.querySelectorAll('.pricing-compare-spend-amount') ?? [],
    ).map((el) => el.textContent?.trim());
    expect(spendAmounts).toEqual(['~$0.35–$2', '~$3.50–$5.50']);
    expect(footnoteLines[1]?.querySelector('.pricing-compare-roi')?.textContent?.trim()).toBe(
      '~20 shipped PRs/month ≈ $45–$75 in raw API tokens.',
    );

    expect(compareBlock?.querySelectorAll('[style]').length).toBe(0);
    expect(compareBlock?.querySelectorAll('h4, h5, h6').length).toBe(0);
  });

  it('supports keyboard navigation (ArrowRight, ArrowLeft, Home, End) on the AI billing radiogroup and resolves next mode', () => {
    expect(resolveNextAiMode('byok', 'ArrowRight')).toBe('managed-ai');
    expect(resolveNextAiMode('managed-ai', 'ArrowRight')).toBe('byok');
    expect(resolveNextAiMode('byok', 'ArrowLeft')).toBe('managed-ai');
    expect(resolveNextAiMode('managed-ai', 'ArrowLeft')).toBe('byok');
    expect(resolveNextAiMode('byok', 'ArrowDown')).toBe('managed-ai');
    expect(resolveNextAiMode('byok', 'ArrowUp')).toBe('managed-ai');
    expect(resolveNextAiMode('managed-ai', 'Home')).toBe('byok');
    expect(resolveNextAiMode('byok', 'End')).toBe('managed-ai');
    expect(resolveNextAiMode('byok', 'Tab')).toBeNull();

    const section = container.querySelector<HTMLElement>('section#pricing')!;
    const [byokRadio, managedRadio] = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="radiogroup"] button[role="radio"]'),
    );

    act(() => {
      byokRadio?.focus();
      byokRadio?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(section.getAttribute('data-ai-mode')).toBe('managed-ai');
    expect(document.activeElement).toBe(managedRadio);

    act(() => {
      managedRadio?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
      );
    });
    expect(section.getAttribute('data-ai-mode')).toBe('byok');
    expect(document.activeElement).toBe(byokRadio);

    act(() => {
      byokRadio?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(section.getAttribute('data-ai-mode')).toBe('managed-ai');
    expect(document.activeElement).toBe(managedRadio);

    act(() => {
      managedRadio?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    });
    expect(section.getAttribute('data-ai-mode')).toBe('byok');
    expect(document.activeElement).toBe(byokRadio);
  });
});

describe('global sales landing guards', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<App />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('enforces KV-Cache copy hygiene, zero inline styles, no h5-h6, and resolving internal anchors across the full App', () => {
    const pageText = container.textContent ?? '';
    expect(pageText).not.toMatch(/85%\+|85–90/);

    expect(container.querySelectorAll('[style]')).toHaveLength(0);
    expect(container.querySelectorAll('h5, h6')).toHaveLength(0);

    const internalLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    expect(internalLinks.length).toBeGreaterThan(0);
    for (const link of internalLinks) {
      const targetId = link.getAttribute('href')!.slice(1);
      expect(targetId.length).toBeGreaterThan(0);
      expect(container.querySelector(`[id="${targetId}"]`), `Unresolved anchor #${targetId}`).not.toBeNull();
    }
  });

  it('defines every --color-accent-* semantic token in both :root and :root[data-theme="light"]', () => {
    const tokensCss = readFileSync(resolve(__dirname, '../src/styles/tokens.css'), 'utf-8');
    const darkBlock = tokensCss.match(/(?:^|\n):root\s*\{([\s\S]*?)\}/)?.[1] ?? '';
    const lightBlock = tokensCss.match(/:root\[data-theme='light'\]\s*\{([\s\S]*?)\}/)?.[1] ?? '';

    expect(darkBlock.length).toBeGreaterThan(0);
    expect(lightBlock.length).toBeGreaterThan(0);

    const accentTokens = [
      '--color-accent-brand',
      '--color-accent-brand-soft',
      '--color-accent-success',
      '--color-accent-success-soft',
      '--color-accent-warning',
      '--color-accent-warning-soft',
      '--color-accent-info',
      '--color-accent-info-soft',
    ] as const;

    for (const token of accentTokens) {
      expect(darkBlock, `Missing ${token} in :root`).toMatch(new RegExp(`${token}:\\s*[^;]+;`));
      expect(lightBlock, `Missing ${token} in :root[data-theme='light']`).toMatch(
        new RegExp(`${token}:\\s*[^;]+;`),
      );
    }
  });
});
