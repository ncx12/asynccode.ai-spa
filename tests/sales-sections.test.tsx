import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import LiveAgentStream from '../src/components/LiveAgentStream';
import Pricing, { resolveNextAiMode } from '../src/components/Pricing';
import ProductVisuals from '../src/components/ProductVisuals';
import ReviewAudit from '../src/components/ReviewAudit';
import TieredSpecKit from '../src/components/TieredSpecKit';
import { SPEC_TRACKS } from '../src/constants/costControl';

const TELEMETRY_SCREENSHOT_LABEL =
  'asyncode.ai telemetry dashboard showing the detailed history of AI decisions with per-step token and cost accounting';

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
    expect(grid).toContain('color-mix(in srgb, var(--audit-grid-line) 50%, transparent)');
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

  it('renders the Deterministic Code Test Gate card before the review grid with 6 checks and FAIL/PASS outcomes', () => {
    const section = container.querySelector('section#review');
    const gate = section?.querySelector('.review-card.review-gate-card');
    const grid = section?.querySelector('.review-grid');
    expect(gate).not.toBeNull();
    expect(grid).not.toBeNull();
    expect(gate!.compareDocumentPosition(grid!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(gate?.querySelector('h3.review-subhead')?.textContent).toBe('Deterministic Code Test Gate');
    expect(section?.querySelector('.section-lead')?.textContent).toContain(
      'Deterministic build & test checks',
    );

    const checks = gate?.querySelector('ul.review-gate-checks');
    expect(checks?.getAttribute('aria-label')).toBe('Deterministic checks run before review');
    expect(
      Array.from(checks?.querySelectorAll('li.review-gate-check > code') ?? [], (el) => el.textContent),
    ).toEqual(['typecheck', 'i18n:check', 'Vitest', 'PHPUnit', 'go test', 'pytest']);

    const outcomes = Array.from(gate?.querySelectorAll('ul.review-gate-outcomes > li') ?? []);
    expect(outcomes).toHaveLength(2);
    const [fail, pass] = outcomes;
    expect(fail?.classList.contains('is-fail')).toBe(true);
    expect(fail?.querySelector('.review-gate-verdict code')?.textContent).toBe('FAIL');
    expect(fail?.textContent).toContain('Short-circuit');
    expect(fail?.textContent).toContain('without burning a single Reviewer token');
    expect(pass?.classList.contains('is-pass')).toBe(true);
    expect(pass?.querySelector('.review-gate-verdict code')?.textContent).toBe('PASS');
    expect(pass?.textContent).toContain('Read-Only Reviewer');
    expect(pass?.textContent).toContain('different model family');
    expect(pass?.textContent).toContain('100%');

    expect(container.querySelectorAll('ol.review-loop > li')).toHaveLength(4);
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

  it('renders the AI Telemetry Analyst block as static, Team+ gated content after Time Points', () => {
    const analyst = container.querySelector('section#telemetry article.telemetry-analyst');
    expect(analyst).not.toBeNull();
    expect(analyst!.previousElementSibling?.classList.contains('telemetry-checkpoints')).toBe(true);

    const heading = analyst!.querySelector('h3#telemetry-analyst-heading');
    expect(heading?.textContent?.trim()).toBe('AI Telemetry Analyst');
    expect(analyst!.getAttribute('aria-labelledby')).toBe('telemetry-analyst-heading');
    expect(analyst!.querySelector('.plan-tag')?.textContent?.trim()).toBe('Team+');

    const lead = analyst!.querySelector('.telemetry-analyst-lead')?.textContent ?? '';
    expect(lead).toContain('plain language (EN/PL)');
    expect(lead).toContain('P95');
    expect(lead).toContain('KV-Cache');
    expect(lead).toContain('outliers');

    const featureTitles = Array.from(
      analyst!.querySelectorAll('ul.telemetry-analyst-features > li strong'),
    ).map((el) => el.textContent?.trim());
    expect(featureTitles).toEqual([
      'Zero hallucinations',
      'Post-Checkpoint Insights',
      'Saved Analysis Threads',
      '1-Click Recommendation → Feature Request',
    ]);

    const answer = analyst!.querySelector('.analyst-msg.is-answer');
    expect(answer).not.toBeNull();
    const answerCodes = Array.from(answer!.querySelectorAll('code')).map((el) => el.textContent);
    expect(answerCodes).toEqual(expect.arrayContaining(['exact', 'n']));
    expect(answer!.textContent).toContain('median vs. mean');
    expect(answer!.querySelector('span.analyst-evidence')?.textContent).toContain('FR evidence');
    expect((answer!.textContent ?? '').replace(/P95/g, '')).not.toMatch(/\d/);

    expect(analyst!.querySelectorAll('input, button, textarea')).toHaveLength(0);
    expect(analyst!.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    expect(analyst!.querySelectorAll('[style]')).toHaveLength(0);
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
  });

  it('drops the roadmap selectors from the section stylesheet', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/sections.css'), 'utf8');
    expect(css).not.toMatch(/\.roadmap-badge|\.telemetry-roadmap/);
    expect(css).toMatch(/\.telemetry-checkpoints\s*\{/);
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

  it('renders 4 flat-fee v3 plans with Starter = 1 project, Team featured, no card AI Usage block, and strict copy hygiene', () => {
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
      'Flat fee per organization, not per seat. Pick the plan that fits your team, then choose how you pay for AI: bring your own keys or use prepaid Managed AI credits.',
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
        name: 'Starter',
        amount: '$49',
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
      {
        name: 'Enterprise / Self-Hosted',
        amount: 'from $999',
        period: '/ month',
        note: 'Custom contract · flat team fee',
        featured: false,
        badge: null,
      },
    ]);

    const starterPoints = Array.from(cards[0]!.querySelectorAll('.pricing-point-text')).map((el) =>
      el.textContent?.trim(),
    );
    expect(starterPoints[0]).toBe('1 project · Up to 2 users · Up to 2 parallel agents');
    expect(starterPoints.some((point) => point?.includes('Battle-tested Factory Constitutions'))).toBe(
      true,
    );

    const teamPoints = Array.from(cards[1]!.querySelectorAll('.pricing-point-text')).map((el) =>
      el.textContent?.trim(),
    );
    expect(teamPoints.some((point) => point?.includes('Well-tailored agents'))).toBe(true);
    expect(teamPoints.some((point) => point?.includes('Config Checkpoints (Time Points)'))).toBe(
      true,
    );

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

  it('renders the full grouped 7-group / 38-row comparison table, accessible scroll region, and 2-line footnote without inline styles or h4-h6', () => {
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
    expect(colHeaders).toHaveLength(5);
    expect(
      colHeaders.map((th) => th.textContent?.replace(/\s+/g, ' ').trim()),
    ).toEqual([
      'Feature',
      'Starter ($49)',
      'Team ($149)',
      'Agency / Scale ($399)',
      'Enterprise (Custom)',
    ]);
    expect(colHeaders.map((th) => th.classList.contains('pricing-compare-featured'))).toEqual([
      false,
      false,
      true,
      false,
      false,
    ]);

    const groups = Array.from(
      table!.querySelectorAll<HTMLTableSectionElement>('tbody.pricing-compare-group'),
    );
    expect(groups).toHaveLength(7);

    const groupTitles = groups.map((group) => {
      const groupHeader = group.querySelector<HTMLTableCellElement>(
        'tr.pricing-compare-group-row > th[scope="rowgroup"][colspan="5"]',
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
      'Governance, Security & Support',
    ]);

    const groupRowCounts = groups.map(
      (group) => group.querySelectorAll('tr:not(.pricing-compare-group-row)').length,
    );
    expect(groupRowCounts).toEqual([4, 6, 4, 4, 7, 6, 7]);

    const featureRows = Array.from(
      table!.querySelectorAll<HTMLTableRowElement>(
        'tbody.pricing-compare-group tr:not(.pricing-compare-group-row)',
      ),
    );
    expect(featureRows).toHaveLength(38);

    const rowMap = new Map<string, string[]>();

    for (const row of featureRows) {
      const rowHeader = row.querySelector<HTMLTableCellElement>('th[scope="row"]');
      expect(rowHeader).not.toBeNull();
      const label = rowHeader!.textContent?.replace(/\s+/g, ' ').trim() ?? '';

      const cells = Array.from(row.querySelectorAll<HTMLTableCellElement>('td[data-value]'));
      expect(cells).toHaveLength(4);
      expect(cells.map((td) => td.classList.contains('pricing-compare-featured'))).toEqual([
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

    // AC-1: Starter has 1 project everywhere
    expect(rowMap.get('Projects (repositories)')).toEqual([
      '1',
      'Up to 10',
      'Unlimited',
      'Unlimited',
    ]);
    // AC-2: Well-Tailored Agents & Factory Constitutions + Full Telemetry (Time Points)
    expect(
      rowMap.get('Battle-tested Factory Constitutions (4 roles + .specify/memory/constitution.md)'),
    ).toEqual(['Built-in', 'Customizable', 'Per-client', 'Org-wide']);
    expect(rowMap.get('Config Checkpoints (Time Points) — Before vs. After diff')).toEqual([
      '—',
      'Yes',
      'Yes',
      'Yes',
    ]);
    // Deterministic Code Test Gate (all plans) + AI Telemetry Analyst (hasFullTelemetry: Team+)
    expect(
      rowMap.get('Deterministic Code Test Gate (typecheck & tests before LLM review, short-circuit on FAIL)'),
    ).toEqual(['Yes', 'Yes', 'Yes', 'Yes']);
    expect(
      rowMap.get('AI Telemetry Analyst (natural-language EN/PL, read-only tools, Post-Checkpoint Insights)'),
    ).toEqual(['—', 'Yes', 'Yes', 'Yes']);
    const starterPoints = Array.from(
      container.querySelectorAll('.pricing-grid > .pricing-card:first-child li'),
    ).map((li) => li.textContent?.replace(/\s+/g, ' ').trim());
    expect(starterPoints).toContain(
      'Deterministic Code Test Gate + Cross-Model Code Review with automated fix loops & 2-iteration cap',
    );
    // AC-3: Encrypted secrets at rest = Yes across all 4 plans
    expect(rowMap.get('Encrypted secrets at rest (API keys & Git tokens)')).toEqual([
      'Yes',
      'Yes',
      'Yes',
      'Yes',
    ]);
    expect(rowMap.get('RBAC')).toEqual([
      'Basic',
      'Team RBAC',
      'Multi-client + Spectator / PO',
      'Full RBAC + SSO / SAML',
    ]);
    expect(rowMap.get('Per-project CLI-first execution + API fallback (own licenses)')).toEqual([
      '—',
      '—',
      '—',
      'Self-Hosted',
    ]);
    expect(rowMap.get('Support')).toEqual(['Standard', 'Standard', 'Priority', 'Dedicated + SLA']);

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
      'All plans include: Encrypted secrets at rest · Configurable per-FR cost cap · Zero charges for failed infrastructure runs.',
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
