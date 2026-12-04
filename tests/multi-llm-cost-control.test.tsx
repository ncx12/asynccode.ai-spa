import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import AdaptiveCostEngine from '../src/components/AdaptiveCostEngine';
import IntakeAssistantCard from '../src/components/cost-control/IntakeAssistantCard';
import {
  CACHED_INPUT_PRICE_RATIO,
  clampTier,
  CODE_GRAPH_POINTS,
  COMPLEXITY_TIER_DEFAULT,
  COMPLEXITY_TIER_MAX,
  COMPLEXITY_TIER_MIN,
  COMPLEXITY_TIERS,
  COST_CONTROL_MECHANISMS,
  COST_ROLES,
  INTAKE_EXCHANGE,
  INTAKE_STEPS,
  KV_CACHE_MAX_PCT,
  KV_CACHE_MIN_PCT,
  MODE_SELECTION_RULES,
  resolveInputSavingsPct,
  resolveKvCachePct,
  resolveRoleRoutes,
  resolveSpecTrack,
  resolveTierProfile,
  SPEC_TRACKS,
  type ComplexityTier,
  type RoleRoute,
} from '../src/constants/costControl';

describe('costControl pure tier functions and constants', () => {
  it('defines canonical tier bounds, roles, tracks, intake copy, and 4 mechanisms', () => {
    expect(COMPLEXITY_TIER_MIN).toBe(1);
    expect(COMPLEXITY_TIER_MAX).toBe(10);
    expect(COMPLEXITY_TIER_DEFAULT).toBe(5);
    expect(COMPLEXITY_TIERS).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(COST_ROLES).toEqual(['Intake', 'Architect', 'Designer', 'Developer', 'Reviewer']);
    expect(KV_CACHE_MIN_PCT).toBe(78);
    expect(KV_CACHE_MAX_PCT).toBe(94);
    expect(CACHED_INPUT_PRICE_RATIO).toBe(0.1);

    expect(SPEC_TRACKS.map((track) => track.id)).toEqual(['fast-track', 'lite', 'full-spec']);
    expect(INTAKE_STEPS.map((step) => step.title)).toEqual([
      'Clarify requirements',
      'Detect gaps',
      'Ask key questions',
    ]);
    expect(INTAKE_EXCHANGE.assistantLabel).toBe('Intake');
    expect(INTAKE_EXCHANGE.userLabel).toBe('You');
    expect(COST_CONTROL_MECHANISMS.map((item) => item.label)).toEqual([
      'NO VENDOR LOCK-IN',
      '10-LEVEL COMPLEXITY SCALE',
      'TIERED ESCALATION & LOOP CAPS',
      'KV-CACHE + CLI-FIRST HYBRID',
      'DETERMINISTIC TEST GATE',
    ]);
    expect(MODE_SELECTION_RULES.map((rule) => rule.title)).toEqual([
      'Auto classifier',
      'Step 0 Escape Hatch',
      'Manual override',
    ]);
    expect(CODE_GRAPH_POINTS).toHaveLength(3);
  });

  describe('clampTier', () => {
    it('clamps out-of-range values, rounds decimals, and falls back to default 5 on NaN', () => {
      expect(clampTier(0)).toBe(1);
      expect(clampTier(-5)).toBe(1);
      expect(clampTier(Number.NEGATIVE_INFINITY)).toBe(1);
      expect(clampTier(11)).toBe(10);
      expect(clampTier(999)).toBe(10);
      expect(clampTier(Number.POSITIVE_INFINITY)).toBe(10);
      expect(clampTier(4.6)).toBe(5);
      expect(clampTier(4.4)).toBe(4);
      expect(clampTier(Number.NaN)).toBe(COMPLEXITY_TIER_DEFAULT);

      for (const tier of COMPLEXITY_TIERS) {
        expect(clampTier(tier)).toBe(tier);
      }
    });
  });

  describe('resolveSpecTrack', () => {
    it('maps tiers 1–4 to Fast-Track, 5–8 to Spec Lite, and 9–10 to Full Spec at all boundaries', () => {
      expect(resolveSpecTrack(1).id).toBe('fast-track');
      expect(resolveSpecTrack(4).id).toBe('fast-track');
      expect(resolveSpecTrack(4).label).toBe('Fast-Track');
      expect(resolveSpecTrack(4).fileScope).toBe('1–4 files');
      expect(resolveSpecTrack(4).artifacts).toEqual(['spec.md', 'plan.md', 'tasks.md']);

      expect(resolveSpecTrack(5).id).toBe('lite');
      expect(resolveSpecTrack(8).id).toBe('lite');
      expect(resolveSpecTrack(8).label).toBe('Spec Lite');
      expect(resolveSpecTrack(8).fileScope).toBe('2–8 files');
      expect(resolveSpecTrack(8).artifacts).toEqual(['spec.md', 'tasks.md']);

      expect(resolveSpecTrack(9).id).toBe('full-spec');
      expect(resolveSpecTrack(10).id).toBe('full-spec');
      expect(resolveSpecTrack(10).label).toBe('Full Spec');
      expect(resolveSpecTrack(10).fileScope).toBe('9+ files');
      expect(resolveSpecTrack(10).artifacts).toEqual([
        'spec.md',
        'plan.md',
        'tasks.md',
        'ui-spec.md',
      ]);
    });
  });

  describe('resolveKvCachePct & resolveInputSavingsPct', () => {
    it('returns the expected monotonic 78–94% curve across tiers 1–10', () => {
      const expectedKv = [78, 80, 82, 83, 85, 87, 89, 90, 92, 94];
      const actualKv = COMPLEXITY_TIERS.map((tier) => resolveKvCachePct(tier));

      expect(actualKv).toEqual(expectedKv);

      for (let i = 0; i < actualKv.length; i += 1) {
        expect(actualKv[i]).toBeGreaterThanOrEqual(KV_CACHE_MIN_PCT);
        expect(actualKv[i]).toBeLessThanOrEqual(KV_CACHE_MAX_PCT);
        if (i > 0) {
          expect(actualKv[i]).toBeGreaterThanOrEqual(actualKv[i - 1]);
        }
      }
    });

    it('computes illustrative input token savings assuming cached read ≈ 10% of base price', () => {
      expect(resolveInputSavingsPct(resolveKvCachePct(1))).toBe(70);
      expect(resolveInputSavingsPct(resolveKvCachePct(5))).toBe(77);
      expect(resolveInputSavingsPct(resolveKvCachePct(10))).toBe(85);

      expect(resolveInputSavingsPct(78)).toBe(70);
      expect(resolveInputSavingsPct(80)).toBe(72);
      expect(resolveInputSavingsPct(85)).toBe(77);
      expect(resolveInputSavingsPct(90)).toBe(81);
      expect(resolveInputSavingsPct(94)).toBe(85);
    });
  });

  describe('resolveRoleRoutes', () => {
    it('matches the FR-008 model routing table for every complexity tier 1–10', () => {
      const expectedByBand: Record<'1-3' | '4-6' | '7-8' | '9-10', readonly RoleRoute[]> = {
        '1-3': [
          { role: 'Intake', modelClass: 'Lightweight' },
          { role: 'Architect', modelClass: 'Skipped' },
          { role: 'Designer', modelClass: 'Skipped' },
          { role: 'Developer', modelClass: 'Lightweight' },
          { role: 'Reviewer', modelClass: 'Mid-tier' },
        ],
        '4-6': [
          { role: 'Intake', modelClass: 'Lightweight' },
          { role: 'Architect', modelClass: 'Mid-tier' },
          { role: 'Designer', modelClass: 'Mid-tier', note: 'UI scope only' },
          { role: 'Developer', modelClass: 'Mid-tier' },
          { role: 'Reviewer', modelClass: 'Flagship' },
        ],
        '7-8': [
          { role: 'Intake', modelClass: 'Lightweight' },
          { role: 'Architect', modelClass: 'Flagship' },
          { role: 'Designer', modelClass: 'Mid-tier' },
          { role: 'Developer', modelClass: 'Mid-tier' },
          { role: 'Reviewer', modelClass: 'Flagship' },
        ],
        '9-10': [
          { role: 'Intake', modelClass: 'Lightweight' },
          { role: 'Architect', modelClass: 'Flagship' },
          { role: 'Designer', modelClass: 'Flagship' },
          { role: 'Developer', modelClass: 'Flagship' },
          { role: 'Reviewer', modelClass: 'Flagship' },
        ],
      };

      const bandForTier = (tier: ComplexityTier): keyof typeof expectedByBand => {
        if (tier <= 3) return '1-3';
        if (tier <= 6) return '4-6';
        if (tier <= 8) return '7-8';
        return '9-10';
      };

      for (const tier of COMPLEXITY_TIERS) {
        expect(resolveRoleRoutes(tier)).toEqual(expectedByBand[bandForTier(tier)]);
      }
    });
  });

  describe('resolveTierProfile', () => {
    it('composes track, routes, KV metrics, and decision cues including Epic split on tiers 9–10', () => {
      const fast = resolveTierProfile(2);
      expect(fast.tier).toBe(2);
      expect(fast.track.id).toBe('fast-track');
      expect(fast.kvCachePct).toBe(80);
      expect(fast.inputSavingsPct).toBe(72);
      expect(fast.decisionCues).toEqual(['Ship fast: low risk, minimal spec overhead.']);

      const lite = resolveTierProfile(5);
      expect(lite.tier).toBe(5);
      expect(lite.track.id).toBe('lite');
      expect(lite.kvCachePct).toBe(85);
      expect(lite.inputSavingsPct).toBe(77);
      expect(lite.decisionCues).toEqual([
        'Balanced: a compact spec prevents rework at moderate cost.',
      ]);

      const liteHigh = resolveTierProfile(8);
      expect(liteHigh.tier).toBe(8);
      expect(liteHigh.track.id).toBe('lite');
      expect(liteHigh.kvCachePct).toBe(90);
      expect(liteHigh.inputSavingsPct).toBe(81);
      expect(liteHigh.decisionCues).toEqual([
        'Balanced: a compact spec prevents rework at moderate cost.',
      ]);

      for (const tier of [9, 10] as const) {
        const fullHigh = resolveTierProfile(tier);
        expect(fullHigh.track.id).toBe('full-spec');
        expect(fullHigh.decisionCues).toEqual([
          'Invest in the spec: rework costs more than tokens.',
          'Epic split evaluated for multi-module scope.',
        ]);
      }
    });
  });
});

describe('IntakeAssistantCard', () => {
  it.each([1, 10] as const)('renders the intake steps and static exchange for tier %i', (tier) => {
    const card = document.createElement('div');
    card.innerHTML = renderToStaticMarkup(<IntakeAssistantCard tier={tier} />);

    expect(card.querySelector('h3')?.textContent).toBe('Intake AI Assistant');
    expect(card.querySelector('.cost-eyebrow')?.textContent).toBe('00 · Before the pipeline starts');
    expect(Array.from(card.querySelectorAll('ol li strong'), (title) => title.textContent)).toEqual(
      ['Clarify requirements', 'Detect gaps', 'Ask key questions'],
    );
    expect(Array.from(card.querySelectorAll('dl > *'), (entry) => entry.textContent)).toEqual([
      INTAKE_EXCHANGE.assistantLabel,
      INTAKE_EXCHANGE.assistantMessage,
      INTAKE_EXCHANGE.userLabel,
      INTAKE_EXCHANGE.userMessage,
    ]);
    expect(card.querySelector('.cost-intake-result')?.textContent).toBe(
      `Complexity Tier assigned: ${tier}/10`,
    );
    expect(card.querySelector('.cost-intake-thesis')?.textContent).toBe(
      'Rework is eliminated before the first implementation token is spent.',
    );
    expect(card.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(card.querySelector('form, button, a, input, [style], [aria-live]')).toBeNull();
  });
});

describe('AdaptiveCostEngine interactive control plane', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  });

  function renderSection(): HTMLElement {
    host = document.createElement('div');
    document.body.innerHTML = '';
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root?.render(<AdaptiveCostEngine />);
    });

    const section = host.querySelector<HTMLElement>('section#cost-control');
    if (!section) {
      throw new Error('Expected section#cost-control to render');
    }
    return section;
  }

  function setRangeTier(input: HTMLInputElement, value: number) {
    const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    if (!valueSetter) {
      throw new Error('Native HTMLInputElement value setter is unavailable');
    }

    act(() => {
      valueSetter.call(input, String(value));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
    document.body.innerHTML = '';
  });

  it('renders default tier 5 (Spec Lite) with preserved heading, range controls, mode selection rules, scope examples, annotation, and 5 mechanism cards', () => {
    const section = renderSection();

    expect(section.className).toBe('section-cost-engine section-pad section-fade');
    expect(section.getAttribute('aria-labelledby')).toBe('cost-control-heading');
    expect(section.querySelector('.section-eyebrow')?.textContent).toBe('ADAPTIVE COST ENGINE');
    expect(section.querySelector('#cost-control-heading')?.textContent).toBe(
      'One complexity slider sizes the process, the models, and the spend.',
    );
    expect(section.querySelector('.section-lead')?.textContent).not.toContain('60–75%');

    const plane = section.querySelector<HTMLElement>('.cost-plane');
    expect(plane?.dataset.tier).toBe('5');
    expect(plane?.dataset.track).toBe('lite');

    const input = section.querySelector<HTMLInputElement>('input.cost-range');
    expect(input).not.toBeNull();
    expect(input?.type).toBe('range');
    expect(input?.min).toBe('1');
    expect(input?.max).toBe('10');
    expect(input?.step).toBe('1');
    expect(input?.value).toBe('5');
    expect(input?.getAttribute('aria-valuetext')).toBe('Tier 5 of 10 — Spec Lite (2–8 files)');

    expect(section.querySelector('.cost-annotation')?.textContent).toBe(
      'Illustrative demo.',
    );

    expect(Array.from(section.querySelectorAll('.cost-modes-list > li .cost-modes-title'), (rule) => rule.textContent)).toEqual([
      'Auto classifier', 'Step 0 Escape Hatch', 'Manual override',
    ]);
    expect(section.querySelector('.cost-modes')?.textContent).toContain('Code Graph & blast radius');
    expect(section.querySelectorAll('.cost-modes-graph li')).toHaveLength(3);
    expect(Array.from(section.querySelectorAll('.cost-track-examples'), (example) => example.textContent))
      .toEqual(SPEC_TRACKS.map((track) => track.scopeExamples));

    const label = section.querySelector<HTMLLabelElement>('label');
    expect(label?.textContent).toBe('Complexity Tier');
    expect(label?.htmlFor).toBe(input?.id);

    const describedById = input?.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    expect(document.getElementById(describedById!)?.textContent).toContain(
      'Move the slider to see how the pipeline adapts.',
    );

    const mechanisms = Array.from(
      section.querySelectorAll('.multi-llm-card .multi-llm-label'),
      (el) => el.textContent,
    );
    expect(mechanisms).toEqual([
      'NO VENDOR LOCK-IN',
      '10-LEVEL COMPLEXITY SCALE',
      'TIERED ESCALATION & LOOP CAPS',
      'KV-CACHE + CLI-FIRST HYBRID',
      'DETERMINISTIC TEST GATE',
    ]);

    expect(section.querySelectorAll('.multi-llm-card')).toHaveLength(5);

    const codeTokens = Array.from(section.querySelectorAll('.multi-llm-grid code'), (el) => el.textContent);
    expect(codeTokens).toEqual(
      expect.arrayContaining([
        'minModel',
        'maxModel',
        'awaiting_user_input',
        'cli:openai',
        'cli:anthropic',
      ]),
    );

    const trackExamples = Array.from(
      section.querySelectorAll('.cost-track .cost-track-examples'),
      (el) => el.textContent,
    );
    expect(trackExamples).toEqual(SPEC_TRACKS.map((track) => track.scopeExamples));

    const modeCard = section.querySelector('.cost-plane-intake > .cost-card.cost-modes');
    expect(modeCard).not.toBeNull();
    expect(modeCard?.querySelector('h3')?.textContent).toBe('How the mode is chosen');
    expect(
      Array.from(modeCard?.querySelectorAll('.cost-modes-list > li .cost-modes-title') ?? [], (el) => el.textContent),
    ).toEqual(['Auto classifier', 'Step 0 Escape Hatch', 'Manual override']);
    expect(modeCard?.querySelector('h4.cost-modes-subhead')?.textContent).toBe(
      'Code Graph & blast radius',
    );
    const graphItems = Array.from(modeCard?.querySelectorAll('.cost-graph-list > li') ?? []);
    expect(graphItems).toHaveLength(3);
    expect(modeCard?.textContent).toContain('DRY');
    expect(modeCard?.textContent).toContain('Full Spec');

    expect(section.querySelector('form, button, a, [style], h5, h6')).toBeNull();
  });

  it('places one tier control before the six cards in their process and metrics groups', () => {
    const section = renderSection();
    const plane = section.querySelector('.cost-plane')!;
    const groups = Array.from(plane.children, (child) => child.className);

    expect(plane.previousElementSibling).toBe(section.querySelector('.section-header'));
    expect(groups).toEqual(['cost-card cost-control', 'cost-plane-intake', 'cost-plane-metrics']);
    expect(section.querySelectorAll('.cost-control')).toHaveLength(1);
    expect(plane.firstElementChild?.querySelector('input.cost-range')).toBe(
      section.querySelector('input.cost-range'),
    );
    expect(plane.firstElementChild?.querySelector('output.cost-summary')).toBe(
      section.querySelector('output.cost-summary'),
    );
    expect(Array.from(plane.children[1].children, (card) => card.className)).toEqual([
      'cost-card cost-intake',
      'cost-card cost-modes',
      'cost-card cost-routing',
    ]);
    expect(Array.from(plane.children[2].children, (card) => card.className)).toEqual([
      'cost-card cost-kv',
      'cost-card cost-report-block',
      'cost-card cost-range-guard',
    ]);
    expect(plane.nextElementSibling).toBe(section.querySelector('.multi-llm-grid'));
  });

  it('updates all linked indicators consistently when changing tier to 1, 4, 7, and 10', () => {
    const section = renderSection();
    const plane = section.querySelector<HTMLElement>('.cost-plane')!;
    const input = section.querySelector<HTMLInputElement>('input.cost-range')!;

    const cases = [
      {
        tier: 1 as ComplexityTier,
        summary: 'Tier 1: Fast-Track · KV cache 78% · Architect skipped',
      },
      {
        tier: 4 as ComplexityTier,
        summary: 'Tier 4: Fast-Track · KV cache 83% · Architect on Mid-tier',
      },
      {
        tier: 7 as ComplexityTier,
        summary: 'Tier 7: Spec Lite · KV cache 89% · Architect on Flagship',
      },
      {
        tier: 10 as ComplexityTier,
        summary: 'Tier 10: Full Spec · KV cache 94% · Architect on Flagship',
      },
    ];

    for (const testCase of cases) {
      setRangeTier(input, testCase.tier);

      const expected = resolveTierProfile(testCase.tier);

      expect(plane.dataset.tier).toBe(String(expected.tier));
      expect(plane.dataset.track).toBe(expected.track.id);
      expect(input.value).toBe(String(expected.tier));
      expect(input.getAttribute('aria-valuetext')).toBe(
        `Tier ${expected.tier} of 10 — ${expected.track.label} (${expected.track.fileScope})`,
      );

      expect(section.querySelector('.cost-intake-result')?.textContent).toBe(
        `Complexity Tier assigned: ${expected.tier}/10`,
      );

      const activeTicks = Array.from(
        section.querySelectorAll('.cost-ticks span[data-active="true"]'),
        (el) => el.textContent,
      );
      expect(activeTicks).toEqual([String(expected.tier)]);

      const activeBands = Array.from(
        section.querySelectorAll('.cost-band[data-active="true"]'),
        (el) => el.textContent,
      );
      expect(activeBands).toEqual([`${expected.track.label} · ${expected.track.fileScope}`]);

      const activeTracks = section.querySelectorAll('.cost-track[data-active="true"]');
      expect(activeTracks).toHaveLength(1);
      expect(activeTracks[0]?.querySelector('.cost-track-name')?.textContent).toBe(
        `${expected.track.label} (active)`,
      );
      expect(activeTracks[0]?.querySelector('.cost-track-range')?.textContent).toBe(
        `Tiers ${expected.track.tierRange[0]}–${expected.track.tierRange[1]} · ${expected.track.fileScope}`,
      );
      expect(activeTracks[0]?.querySelector('.visually-hidden')?.textContent).toBe(' (active)');

      const renderedRoutes = Array.from(section.querySelectorAll<HTMLElement>('.cost-route')).map(
        (row) => ({
          role: row.dataset.role,
          modelClass: row.querySelector('.cost-model')?.textContent,
        }),
      );
      expect(renderedRoutes).toEqual(
        expected.routes.map(({ role, modelClass }) => ({ role, modelClass })),
      );

      expect(section.querySelector('.cost-kv .cost-heading')?.textContent).toBe(
        'Input-token savings',
      );
      expect(section.querySelector('.cost-kv-value')?.textContent).toBe(
        `≈${expected.inputSavingsPct}%`,
      );
      expect(section.querySelector('.cost-kv-impact')?.textContent).toBe(
        'Uncached-token equivalent',
      );
      expect(section.querySelector('.cost-kv-label')?.textContent).toBe(
        `KV cache hit rate: ${expected.kvCachePct}%`,
      );

      const reportRows = Array.from(
        section.querySelectorAll('.how-window .cost-report .cost-report-row'),
      ).map((row) => ({
        term: row.querySelector('dt')?.textContent,
        value: row.querySelector('dd')?.textContent,
      }));
      expect(reportRows).toHaveLength(7);
      expect(reportRows[0]).toEqual({
        term: 'Complexity tier',
        value: `${expected.tier}/10 · scored by Intake`,
      });
      expect(reportRows[1]?.term).toBe('Spec track');
      expect(reportRows[1]?.value).toContain(expected.track.label);
      for (const artifact of expected.track.artifacts) {
        expect(reportRows[1]?.value).toContain(artifact);
      }
      expect(reportRows[3]).toEqual({
        term: 'KV cache hit rate',
        value: `${expected.kvCachePct}%`,
      });
      expect(reportRows[4]).toEqual({
        term: 'Fix-loop cap',
        value: '2 → awaiting_user_input',
      });
      expect(reportRows[6]?.term).toBe('Decision cue');
      for (const cue of expected.decisionCues) {
        expect(reportRows[6]?.value).toContain(cue);
      }

      const summary = section.querySelector<HTMLOutputElement>('output.cost-summary');
      expect(summary?.textContent).toBe(testCase.summary);
    }
  });

  it('exposes a single aria-live="polite" output linked to the range input', () => {
    const section = renderSection();
    const input = section.querySelector<HTMLInputElement>('input.cost-range')!;
    const liveRegions = section.querySelectorAll('[aria-live]');

    expect(liveRegions).toHaveLength(1);
    const output = liveRegions[0] as HTMLOutputElement;
    expect(output.tagName).toBe('OUTPUT');
    expect(output.classList.contains('cost-summary')).toBe(true);
    expect(output.getAttribute('aria-live')).toBe('polite');
    expect(output.getAttribute('for')).toBe(input.id);
    expect(output.textContent).toBe('Tier 5: Spec Lite · KV cache 85% · Architect on Mid-tier');
  });

  it('renders ModelRangeCard once after AgentsReportPreview with 3 ordered scale items, bounds, and 4 facts', () => {
    const section = renderSection();
    const metricsPlane = section.querySelector<HTMLElement>('.cost-plane-metrics');
    expect(metricsPlane).not.toBeNull();

    const rangeCards = metricsPlane!.querySelectorAll<HTMLElement>('.cost-range-guard');
    expect(rangeCards).toHaveLength(1);
    const card = rangeCards[0]!;
    expect(card.previousElementSibling?.classList.contains('cost-report-block')).toBe(true);

    expect(card.querySelector('h3')?.textContent).toBe('Model range guardrails');

    const scaleItems = Array.from(card.querySelectorAll<HTMLLIElement>('ol.model-scale > li'));
    expect(scaleItems).toHaveLength(3);
    expect(scaleItems.map((item) => item.querySelector('.model-scale-label')?.textContent)).toEqual([
      'Lightweight',
      'Mid-tier',
      'Flagship',
    ]);
    expect(scaleItems[0]?.dataset.bound).toBe('min');
    expect(scaleItems[0]?.querySelector('code')?.textContent).toBe('minModel');
    expect(scaleItems[1]?.dataset.bound).toBeUndefined();
    expect(scaleItems[1]?.querySelector('code')).toBeNull();
    expect(scaleItems[2]?.dataset.bound).toBe('max');
    expect(scaleItems[2]?.querySelector('code')?.textContent).toBe('maxModel');

    const codeTokens = Array.from(card.querySelectorAll('code'), (el) => el.textContent);
    expect(codeTokens).toEqual(['minModel', 'maxModel', 'minModel', 'maxModel']);
    expect(card.querySelector('p.cost-text')?.textContent).toBe(
      'Set per project or per ticket. Routing never goes below minModel or above maxModel.',
    );

    const facts = Array.from(card.querySelectorAll('ul.model-facts > li'), (el) => el.textContent);
    expect(facts).toEqual([
      'Providers: Anthropic · OpenAI · Google',
      'CLI-first with HTTP API fallback',
      'Warm-batching for Fast-Track and Spec Lite',
      'Fallback on quotas, rate limits and retired model aliases',
    ]);

    expect(card.querySelector('a, button, form, input, [style], h4, h5, h6')).toBeNull();
  });
});

interface CssRule {
  readonly selector: string;
  readonly body: string;
}

interface SplitCss {
  readonly inside: string[];
  readonly outside: string;
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function splitMediaBlocks(css: string, prelude: string): SplitCss {
  const inside: string[] = [];
  let outside = '';
  let cursor = 0;
  let start = css.indexOf(prelude, cursor);

  while (start !== -1) {
    outside += css.slice(cursor, start);
    const open = css.indexOf('{', start + prelude.length);
    let depth = 0;
    let end = css.length - 1;
    for (let i = open; i < css.length; i += 1) {
      const ch = css[i];
      if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    inside.push(css.slice(open + 1, end));
    cursor = end + 1;
    start = css.indexOf(prelude, cursor);
  }

  outside += css.slice(cursor);
  return { inside, outside };
}

function parseCssRules(css: string): CssRule[] {
  const rules: CssRule[] = [];
  const cleaned = stripCssComments(css);
  const pattern = /([^{}@]+)\{([^{}]+)\}/g;
  let match = pattern.exec(cleaned);

  while (match !== null) {
    const selector = match[1]?.trim() ?? '';
    const body = match[2]?.trim() ?? '';
    if (selector && body) {
      rules.push({ selector, body });
    }
    match = pattern.exec(cleaned);
  }

  return rules;
}

function readSectionsCss(): string {
  return stripCssComments(readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8'));
}

describe('AdaptiveCostEngine CSS contract (T007)', () => {
  it('restricts .cost-* transitions strictly to @media (prefers-reduced-motion: no-preference)', () => {
    const css = readSectionsCss();
    const { inside, outside } = splitMediaBlocks(
      css,
      '@media (prefers-reduced-motion: no-preference)',
    );

    const motionRules = parseCssRules(inside.join('\n')).filter((rule) =>
      rule.selector.includes('.cost-'),
    );
    expect(motionRules.length).toBeGreaterThan(0);
    expect(motionRules.some((rule) => /\btransition\s*:/.test(rule.body))).toBe(true);
    expect(
      motionRules.some(
        (rule) =>
          rule.selector.includes('.cost-kv-fill') &&
          rule.body.includes('inline-size var(--transition-mid)'),
      ),
    ).toBe(true);

    const outsideCostRules = parseCssRules(outside).filter((rule) =>
      rule.selector.includes('.cost-'),
    );
    for (const rule of outsideCostRules) {
      expect(rule.body, `Unexpected transition outside no-preference on ${rule.selector}`).not.toMatch(
        /\btransition\s*:/,
      );
      expect(rule.body, `Unexpected animation on ${rule.selector}`).not.toMatch(/\banimation\s*:/);
    }
  });

  it('defines all 17 data-kv fill width rules (78–94%) and band offset without inline styles', () => {
    const rules = parseCssRules(readSectionsCss());

    for (let kv = 78; kv <= 94; kv += 1) {
      const rule = rules.find((entry) =>
        entry.selector.includes(`.cost-kv-fill[data-kv='${kv}']`),
      );
      expect(rule, `Missing CSS rule for .cost-kv-fill[data-kv='${kv}']`).toBeDefined();
      expect(rule?.body).toMatch(new RegExp(`inline-size:\\s*${kv}%`));
    }

    const bandRule = rules.find((entry) => entry.selector === '.cost-kv-band');
    expect(bandRule).toBeDefined();
    expect(bandRule?.body).toMatch(/inset-inline-start:\s*78%/);
    expect(bandRule?.body).toMatch(/inline-size:\s*16%/);
  });

  it('uses tokens only in .cost-* rules with no gradients, no raw hexes, and no brand tokens', () => {
    const costRules = parseCssRules(readSectionsCss()).filter((rule) =>
      rule.selector.includes('.cost-'),
    );
    expect(costRules.length).toBeGreaterThan(20);

    for (const rule of costRules) {
      expect(rule.body, `Disallowed gradient in ${rule.selector}`).not.toMatch(/gradient\s*\(/i);
      expect(rule.body, `Disallowed raw hex in ${rule.selector}`).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(rule.body, `Disallowed non-neutral token in ${rule.selector}`).not.toMatch(
        /--(?:brand|audit|hero)-/,
      );
    }
  });

  it('spans an odd last .multi-llm-card across the full 2-column grid row', () => {
    const rule = parseCssRules(readSectionsCss()).find(
      (entry) => entry.selector === '.multi-llm-card:last-child:nth-child(odd)',
    );
    expect(rule).toBeDefined();
    expect(rule?.body).toMatch(/grid-column:\s*1\s*\/\s*-1/);
  });

  it('spans the tier control across the grid and uses equal gaps at the 768px breakpoint', () => {
    const { inside, outside } = splitMediaBlocks(readSectionsCss(), '@media (min-width: 768px)');
    const rules = parseCssRules(outside);
    const plane = rules.find((rule) => rule.selector === '.cost-plane');
    const control = rules.find((rule) => rule.selector === '.cost-plane > .cost-control');
    const stacks = rules.find((rule) =>
      rule.selector.split(',').map((selector) => selector.trim()).join(' ') ===
      '.cost-plane-intake .cost-plane-metrics',
    );
    const twoColumns = parseCssRules(inside.join('\n')).find(
      (rule) => rule.selector === '.cost-plane',
    );

    expect(plane?.body).toContain('grid-template-columns: minmax(0, 1fr);');
    expect(plane?.body).toContain('align-items: start;');
    expect(plane?.body).toContain('gap: var(--space-24);');
    expect(control?.body).toContain('grid-column: 1 / -1;');
    expect(stacks?.body).toContain('flex-direction: column;');
    expect(stacks?.body).toContain('gap: var(--space-24);');
    expect(twoColumns?.body).toContain('grid-template-columns: repeat(2, minmax(0, 1fr));');
  });

  it('covers slider touch target, mobile <=639px, and forced-colors', () => {
    const css = readSectionsCss();
    const allRules = parseCssRules(css);

    const rangeRule = allRules.find((rule) => rule.selector === '.cost-range');
    expect(rangeRule?.body).toContain('block-size: 44px');
    expect(rangeRule?.body).toContain('accent-color: var(--color-fg)');

    const mobileMedia = splitMediaBlocks(css, '@media (max-width: 639px)').inside.join('\n');
    expect(mobileMedia).toMatch(/\.cost-card\s*\{[^}]*padding:\s*var\(--space-20\)/);
    expect(mobileMedia).toMatch(/\.cost-report\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);

    const forcedColorsMedia = splitMediaBlocks(css, '@media (forced-colors: active)').inside.join(
      '\n',
    );
    expect(forcedColorsMedia).toContain(".cost-track[data-active='true']");
    expect(forcedColorsMedia).toContain(".cost-model[data-model-class='Flagship']");
    expect(forcedColorsMedia).toContain('.cost-kv-track');
    expect(forcedColorsMedia).toContain('.cost-kv-fill');
  });
});
