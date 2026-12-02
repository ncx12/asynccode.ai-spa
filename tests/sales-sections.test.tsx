import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import LiveAgentStream from '../src/components/LiveAgentStream';
import Pricing from '../src/components/Pricing';
import ProductVisuals from '../src/components/ProductVisuals';
import ReviewAudit from '../src/components/ReviewAudit';
import TieredSpecKit from '../src/components/TieredSpecKit';
import { SPEC_TRACKS } from '../src/constants/costControl';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('#speckit', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<TieredSpecKit />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the section shell, eyebrow, and H2 without h4-h6 or inline styles', () => {
    const section = container.querySelector('section#speckit');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('speckit-heading');
    expect(section?.classList.contains('section-speckit')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('TIERED SPECKIT');
    expect(section?.querySelector('h2#speckit-heading')?.textContent).toBe(
      'Process sized to the change—not one heavyweight ritual for every ticket.',
    );

    expect(section?.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
  });

  it('renders 3 mode cards directly from SPEC_TRACKS with matching labels, file scopes, artifacts, and summaries', () => {
    const cards = Array.from(container.querySelectorAll<HTMLLIElement>('.speckit-card'));
    expect(cards).toHaveLength(SPEC_TRACKS.length);
    expect(cards).toHaveLength(3);

    cards.forEach((card, index) => {
      const track = SPEC_TRACKS[index];
      expect(card.dataset.track).toBe(track.id);
      expect(card.querySelector('h3')?.textContent).toBe(track.label);
      expect(card.querySelector('.speckit-scope')?.textContent).toBe(track.fileScope);
      expect(card.querySelector('.speckit-examples')?.textContent).toBe(track.scopeExamples);

      const artifactTexts = Array.from(card.querySelectorAll('code')).map(
        (code) => code.textContent,
      );
      expect(artifactTexts).toEqual([...track.artifacts]);
      expect(card.querySelector('.speckit-summary')?.textContent).toBe(track.summary);
    });

    const fastTrackCard = container.querySelector('.speckit-card[data-track="fast-track"]');
    const fastTrackSummary = fastTrackCard?.querySelector('.speckit-summary')?.textContent ?? '';
    expect(fastTrackSummary).toContain('T001');
    expect(fastTrackSummary).toContain('no ui-spec');

    const fullSpecCard = container.querySelector('.speckit-card[data-track="full-spec"]');
    const fullSpecSummary = fullSpecCard?.querySelector('.speckit-summary')?.textContent ?? '';
    expect(fullSpecSummary).toContain('Plan Gate');
  });

  it('renders distinct decorative mode icons and a static card backdrop that respects forced colors', () => {
    const cards = Array.from(container.querySelectorAll('.speckit-card'));
    expect(cards).toHaveLength(3);
    const iconShapes = cards.map((card) => {
      const titleGroup = card.querySelector('.speckit-card-head .speckit-card-title-group');
      expect(titleGroup?.querySelector('h3')).not.toBeNull();
      const icons = titleGroup?.querySelectorAll('.speckit-card-icon svg');
      expect(icons).toHaveLength(1);
      const icon = icons?.[0];
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(icon?.getAttribute('stroke')).toBe('currentColor');
      expect(icon?.childElementCount).toBeGreaterThan(0);
      return icon?.innerHTML;
    });
    expect(new Set(iconShapes).size).toBe(3);

    const css = readFileSync(resolve(__dirname, '../src/styles/sections.css'), 'utf-8');
    const dots = css.match(/\.speckit-card::before\s*\{([^}]+)\}/)?.[1];
    const glow = css.match(/\.speckit-card::after\s*\{([^}]*radial-gradient[^}]+)\}/)?.[1];
    expect(dots).toContain('background-image: var(--hero-dots)');
    expect(dots).toContain('background-size: var(--hero-dots-size)');
    expect(dots).toContain('mix-blend-mode: var(--hero-dots-blend)');
    expect(dots).toMatch(/mask-image:\s*radial-gradient\(/);
    expect(glow).toContain('var(--speckit-accent-soft)');
    expect([dots, glow].join(' ')).not.toMatch(/\b(?:animation|transition)(?:-|:)/);
    expect(css).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[^{}]*\.speckit-card::before,\s*\.speckit-card::after\s*\{\s*display:\s*none;/,
    );
  });

  it('adds a full-height grid backdrop with top/bottom fade and reduced-motion-safe light sweep on .section-speckit', () => {
    const sectionEl = container.querySelector('section#speckit');
    const sweepEl = sectionEl?.querySelector(':scope > .speckit-grid-sweep');
    expect(sweepEl).not.toBeNull();
    expect(sweepEl?.getAttribute('aria-hidden')).toBe('true');

    const css = readFileSync(resolve(__dirname, '../src/styles/sections.css'), 'utf-8');
    const section = css.match(/\.section-speckit\s*\{([^}]+)\}/)?.[1];
    const shared = css.match(
      /\.section-speckit::before,\s*\.section-speckit::after,\s*\.section-speckit\s+\.speckit-grid-sweep\s*\{([^}]+)\}/,
    )?.[1];
    const grid = css.match(/\.section-speckit::before\s*\{([^}]+)\}/)?.[1];
    const sweepContainer = css.match(
      /\}\s*\.section-speckit\s+\.speckit-grid-sweep\s*\{([^}]+)\}/,
    )?.[1];
    const sweepLayer = css.match(
      /\.section-speckit\s+\.speckit-grid-sweep::before\s*\{([^}]+)\}/,
    )?.[1];
    const glow = css.match(/\.section-speckit::after\s*\{([^}]*radial-gradient[^}]+)\}/)?.[1];
    const keyframes = css.match(/@keyframes\s+speckitGridSweep\s*\{([\s\S]*?\n\})/)?.[1];

    expect(section).toContain('position: relative');
    expect(section).toContain('isolation: isolate');
    expect(section).toContain('overflow: hidden');
    expect(section).toContain('background-color: var(--color-bg)');

    expect(shared).toContain('inset: 0');
    expect(shared).toContain('z-index: -1');
    expect(shared).toContain('pointer-events: none');

    const verticalMaskPattern =
      /mask-image:\s*linear-gradient\(180deg,\s*transparent 0%,\s*black \d+%,\s*black \d+%,\s*transparent 100%\)/;
    expect(grid).toMatch(/background-image:\s*radial-gradient\(circle at 1\.5px 1\.5px,/);
    expect(grid).toContain('var(--hero-dot-field-color)');
    expect(grid).toContain('var(--hero-dot-field-alpha)');
    expect(grid).toContain('var(--audit-grid-line)');
    expect(grid).toContain('background-size: var(--space-32) var(--space-32)');
    expect(grid).toContain('background-position: calc(50% - 1.5px) -1.5px, center top, center top');
    expect(grid).toMatch(verticalMaskPattern);
    expect(grid).toContain('-webkit-mask-image: linear-gradient(180deg, transparent 0%,');
    expect(grid).not.toMatch(/#|rgba\(/i);

    expect(sweepContainer).toMatch(verticalMaskPattern);
    expect(sweepContainer).toContain('-webkit-mask-image: linear-gradient(180deg, transparent 0%,');

    const sweepBackgroundImage = sweepLayer?.match(/background-image:\s*([^;]+);/)?.[1];
    expect(sweepBackgroundImage).toMatch(/^radial-gradient\(circle at 1\.5px 1\.5px,/);
    expect(sweepBackgroundImage).not.toContain('linear-gradient(');
    expect(sweepLayer).toContain('var(--color-accent-brand)');
    expect(sweepLayer).toContain('var(--hero-dot-field-color)');
    expect(sweepLayer).toContain('background-size: var(--space-32) var(--space-32)');
    expect(sweepLayer).toContain('background-position: calc(50% - 1.5px) -1.5px;');
    expect(sweepLayer).toContain('mask-size: 260% 100%');
    expect(sweepLayer).toMatch(/animation:\s*speckitGridSweep\s+7s\s+ease-in-out\s+infinite/);
    expect(sweepLayer).not.toMatch(/#|rgba\(/i);

    expect(keyframes).toBeDefined();
    expect(keyframes).toContain('mask-position: 100% 0');
    expect(keyframes).toContain('mask-position: 0% 0');

    expect(glow).toContain('radial-gradient(');
    expect(glow).toContain('at 50% 28%');
    expect(glow).toContain('var(--color-accent-brand-soft)');

    expect(css).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.section-speckit\s+\.speckit-grid-sweep,\s*\.section-speckit\s+\.speckit-grid-sweep::before\s*\{[^}]*animation:\s*none;[^}]*display:\s*none;/,
    );
    expect(css).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{[^{}]*\.section-speckit::before,\s*\.section-speckit::after,\s*\.section-speckit\s+\.speckit-grid-sweep,[\s\S]*?display:\s*none;/,
    );
  });

  it('renders the 3 mode-selection rules and the Code Graph & blast radius block', () => {
    const modeItems = Array.from(container.querySelectorAll('.speckit-modes > li'));
    expect(modeItems).toHaveLength(3);
    expect(modeItems.map((item) => item.querySelector('strong')?.textContent)).toEqual([
      'Auto classifier',
      'Step 0 Escape Hatch',
      'Manual override',
    ]);

    const graphBlock = container.querySelector('.speckit-graph');
    expect(graphBlock).not.toBeNull();
    expect(graphBlock?.querySelector('h3')?.textContent).toBe('Code Graph & blast radius');

    const graphPoints = Array.from(graphBlock?.querySelectorAll('li') ?? []);
    expect(graphPoints).toHaveLength(3);
    const graphText = graphBlock?.textContent ?? '';
    expect(graphText).toContain('DRY');
    expect(graphText).toContain('Full Spec');
  });
});

describe('#review', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<ReviewAudit />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the section shell, eyebrow, and H2 without h4-h6 or inline styles', () => {
    const section = container.querySelector('section#review');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('review-heading');
    expect(section?.classList.contains('section-review')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe(
      'CROSS-MODEL REVIEW & VISUAL AUDIT',
    );
    expect(section?.querySelector('h2#review-heading')?.textContent).toBe(
      'A second model hunts defects. A real browser checks the UI.',
    );

    expect(section?.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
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

  it('renders the 4 visual audit checks, 4 ephemeral DB chips, and *.asyncode.dev preview note', () => {
    const auditItems = Array.from(container.querySelectorAll('.audit-checklist > li')).map((el) =>
      el.textContent?.trim(),
    );
    expect(auditItems).toEqual([
      'Layout',
      'Responsiveness',
      'Light / Dark themes',
      'Console errors',
    ]);

    const dbChips = Array.from(container.querySelectorAll('.db-chip')).map((el) =>
      el.textContent?.trim(),
    );
    expect(dbChips).toEqual(['MySQL', 'PostgreSQL', 'SQLite', 'MongoDB']);

    const previewCodes = Array.from(container.querySelectorAll('.preview-envs code')).map(
      (code) => code.textContent,
    );
    expect(previewCodes).toContain('*.asyncode.dev');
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

    expect(container.querySelector('.showcase-credibility')?.textContent).toContain(
      'Asyncode builds Asyncode.',
    );
  });

  it('renders the telemetry decisions screenshot as a clean graphic tile without text overlay', () => {
    const assetPath = resolve(process.cwd(), 'public/assets/img/telemetry-decisions.png');
    expect(existsSync(assetPath)).toBe(true);

    const figure = container.querySelector('section#telemetry figure.visuals-figure');
    expect(figure).not.toBeNull();
    expect(figure?.getAttribute('aria-label')).toBe(
      'Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai',
    );
    expect(figure?.querySelector('figcaption')).toBeNull();
    expect(figure?.textContent?.trim()).toBe('');

    const img = figure?.querySelector('.visuals-frame > img.visuals-img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe('/assets/img/telemetry-decisions.png');
    expect(img?.getAttribute('alt')).toBe(
      'Podgląd szczegółowej historii decyzji i rozliczeń AI w asyncode.ai',
    );
    expect(img?.getAttribute('width')).toBe('2588');
    expect(img?.getAttribute('height')).toBe('1774');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('decoding')).toBe('async');
  });

  it('renders the Time Points card with a visible Roadmap badge and accessible status description', () => {
    const roadmapCard = container.querySelector('.telemetry-roadmap');
    expect(roadmapCard).not.toBeNull();
    expect(roadmapCard?.querySelector('h3')?.textContent).toBe('Time Points');

    const badge = roadmapCard?.querySelector('.roadmap-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent).toBe('Roadmap');

    const describedById = roadmapCard?.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    const statusEl = describedById ? container.querySelector(`#${describedById}`) : null;
    expect(statusEl?.textContent?.trim()).toBe('Planned feature, not yet available.');
  });
});

describe('#live-stream', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<LiveAgentStream />);
    });
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('renders the section shell, eyebrow, and H2 without h4-h6 or inline styles', () => {
    const section = container.querySelector('section#live-stream');
    expect(section).not.toBeNull();
    expect(section?.getAttribute('aria-labelledby')).toBe('live-stream-heading');
    expect(section?.classList.contains('section-live-stream')).toBe(true);
    expect(section?.classList.contains('section-pad')).toBe(true);
    expect(section?.classList.contains('section-fade')).toBe(true);

    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe('LIVE AGENT STREAM');
    expect(section?.querySelector('h2#live-stream-heading')?.textContent).toBe(
      'Watch agents work—and step in mid-flight.',
    );

    expect(section?.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(section?.querySelectorAll('[style]').length).toBe(0);
  });

  it('renders 3 stream feature points including awaiting_user_input', () => {
    const points = Array.from(container.querySelectorAll('.stream-points > li'));
    expect(points).toHaveLength(3);

    const codeTokens = Array.from(container.querySelectorAll('.stream-points code')).map(
      (code) => code.textContent,
    );
    expect(codeTokens).toContain('awaiting_user_input');
  });

  it('renders an illustrative stream figure with 5-6 log entries, You → Developer guidance, and no interactive controls', () => {
    const figure = container.querySelector('figure.how-window.stream-window');
    expect(figure).not.toBeNull();
    expect(figure?.querySelector('figcaption')?.textContent?.trim()).toBe('Illustrative stream');

    const logItems = Array.from(figure?.querySelectorAll('ol.stream-log > li') ?? []);
    expect(logItems.length).toBeGreaterThanOrEqual(5);
    expect(logItems.length).toBeLessThanOrEqual(6);

    logItems.forEach((item) => {
      const roleEl = item.querySelector('.stream-role[data-role]');
      expect(roleEl).not.toBeNull();
    });

    const guidanceLine = logItems.find((item) =>
      (item.textContent ?? '').includes('You → Developer: reuse the existing validator'),
    );
    expect(guidanceLine).toBeDefined();

    expect(figure?.querySelectorAll('a, button, form, input').length).toBe(0);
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

  it('renders the 3 pricing model items (Platform Fee, BYOK, Managed AI) above the plan grid with no currency amounts', () => {
    const modelList = container.querySelector('ul.pricing-model[aria-label="Pricing model"]');
    expect(modelList).not.toBeNull();

    const modelTitles = Array.from(modelList?.querySelectorAll('h3') ?? []).map((h) =>
      h.textContent?.trim(),
    );
    expect(modelTitles).toEqual(['Platform Fee', 'BYOK', 'Managed AI']);

    const leadText = container.querySelector('.section-lead')?.textContent ?? '';
    expect(leadText).toContain('Platform Fee');

    const sectionText = container.textContent ?? '';
    expect(sectionText).toContain('Cost, token and KV-Cache telemetry per step');
    expect(sectionText).toContain('Tiered SpecKit with minModel–maxModel routing');
    expect(sectionText).not.toMatch(/[$€£]\s?\d/);
    expect(container.querySelectorAll('h4, h5, h6').length).toBe(0);
    expect(container.querySelectorAll('[style]').length).toBe(0);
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

  it('enforces KV-Cache copy hygiene, zero inline styles, no h4-h6, and resolving internal anchors across the full App', () => {
    const pageText = container.textContent ?? '';
    expect(pageText).not.toMatch(/85%\+|85–90/);

    expect(container.querySelectorAll('[style]')).toHaveLength(0);
    expect(container.querySelectorAll('h4, h5, h6')).toHaveLength(0);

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
