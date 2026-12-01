import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import MultiLlmCostControl from '../src/components/MultiLlmCostControl';
import IntakeAssistantCard from '../src/components/cost-control/IntakeAssistantCard';
import {
  CACHED_INPUT_PRICE_RATIO,
  clampTier,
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
    expect(KV_CACHE_MIN_PCT).toBe(85);
    expect(KV_CACHE_MAX_PCT).toBe(90);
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
    ]);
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
    it('maps tiers 1–3 to Fast Track, 4–6 to Lite, and 7–10 to Full Spec at all boundaries', () => {
      expect(resolveSpecTrack(1).id).toBe('fast-track');
      expect(resolveSpecTrack(3).id).toBe('fast-track');
      expect(resolveSpecTrack(3).label).toBe('Fast Track');
      expect(resolveSpecTrack(3).artifacts).toEqual(['tasks.md']);

      expect(resolveSpecTrack(4).id).toBe('lite');
      expect(resolveSpecTrack(5).id).toBe('lite');
      expect(resolveSpecTrack(6).id).toBe('lite');
      expect(resolveSpecTrack(6).label).toBe('Lite');
      expect(resolveSpecTrack(6).artifacts).toEqual(['spec.md', 'tasks.md']);

      expect(resolveSpecTrack(7).id).toBe('full-spec');
      expect(resolveSpecTrack(10).id).toBe('full-spec');
      expect(resolveSpecTrack(10).label).toBe('Full Spec');
      expect(resolveSpecTrack(10).artifacts).toEqual([
        'spec.md',
        'plan.md',
        'tasks.md',
        'ui-spec.md',
      ]);
    });
  });

  describe('resolveKvCachePct & resolveInputSavingsPct', () => {
    it('returns the expected monotonic 85–90% curve across tiers 1–10', () => {
      const expectedKv = [85, 86, 86, 87, 87, 88, 88, 89, 89, 90];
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
      expect(resolveInputSavingsPct(resolveKvCachePct(1))).toBe(77);
      expect(resolveInputSavingsPct(resolveKvCachePct(5))).toBe(78);
      expect(resolveInputSavingsPct(resolveKvCachePct(10))).toBe(81);

      expect(resolveInputSavingsPct(85)).toBe(77);
      expect(resolveInputSavingsPct(86)).toBe(77);
      expect(resolveInputSavingsPct(87)).toBe(78);
      expect(resolveInputSavingsPct(88)).toBe(79);
      expect(resolveInputSavingsPct(89)).toBe(80);
      expect(resolveInputSavingsPct(90)).toBe(81);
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
      expect(fast.kvCachePct).toBe(86);
      expect(fast.inputSavingsPct).toBe(77);
      expect(fast.decisionCues).toEqual(['Ship fast: low risk, minimal spec overhead.']);

      const lite = resolveTierProfile(5);
      expect(lite.tier).toBe(5);
      expect(lite.track.id).toBe('lite');
      expect(lite.kvCachePct).toBe(87);
      expect(lite.inputSavingsPct).toBe(78);
      expect(lite.decisionCues).toEqual([
        'Balanced: a compact spec prevents rework at moderate cost.',
      ]);

      const full78 = resolveTierProfile(8);
      expect(full78.tier).toBe(8);
      expect(full78.track.id).toBe('full-spec');
      expect(full78.kvCachePct).toBe(89);
      expect(full78.inputSavingsPct).toBe(80);
      expect(full78.decisionCues).toEqual([
        'Invest in the spec: rework costs more than tokens.',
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

describe('MultiLlmCostControl interactive control plane', () => {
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
      root?.render(<MultiLlmCostControl />);
    });

    const section = host.querySelector<HTMLElement>('section#multi-llm');
    if (!section) {
      throw new Error('Expected section#multi-llm to render');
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

  it('renders default tier 5 (Lite) with preserved heading, range controls, and 4 mechanism cards', () => {
    const section = renderSection();

    expect(section.className).toBe('section-multi-llm section-pad section-fade');
    expect(section.getAttribute('aria-labelledby')).toBe('multi-llm-heading');
    expect(section.querySelector('.section-eyebrow')?.textContent).toBe('MULTI-LLM & COST CONTROL');
    expect(section.querySelector('#multi-llm-heading')?.textContent).toBe(
      'Right model for every role. Built to cut AI spend—not burn it.',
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
    expect(input?.getAttribute('aria-valuetext')).toBe('Tier 5 of 10 — Lite');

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
    ]);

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

    expect(section.querySelector('form, button, a, [style], h4, h5, h6')).toBeNull();
  });

  it('updates all linked indicators consistently when changing tier to 1, 4, 7, and 10', () => {
    const section = renderSection();
    const plane = section.querySelector<HTMLElement>('.cost-plane')!;
    const input = section.querySelector<HTMLInputElement>('input.cost-range')!;

    const cases = [
      {
        tier: 1 as ComplexityTier,
        summary: 'Tier 1: Fast Track · KV cache 85% · Architect skipped',
      },
      {
        tier: 4 as ComplexityTier,
        summary: 'Tier 4: Lite · KV cache 87% · Architect on Mid-tier',
      },
      {
        tier: 7 as ComplexityTier,
        summary: 'Tier 7: Full Spec · KV cache 88% · Architect on Flagship',
      },
      {
        tier: 10 as ComplexityTier,
        summary: 'Tier 10: Full Spec · KV cache 90% · Architect on Flagship',
      },
    ];

    for (const testCase of cases) {
      setRangeTier(input, testCase.tier);

      const expected = resolveTierProfile(testCase.tier);

      expect(plane.dataset.tier).toBe(String(expected.tier));
      expect(plane.dataset.track).toBe(expected.track.id);
      expect(input.value).toBe(String(expected.tier));
      expect(input.getAttribute('aria-valuetext')).toBe(
        `Tier ${expected.tier} of 10 — ${expected.track.label}`,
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
      expect(activeBands).toEqual([expected.track.label]);

      const activeTracks = section.querySelectorAll('.cost-track[data-active="true"]');
      expect(activeTracks).toHaveLength(1);
      expect(activeTracks[0]?.querySelector('.cost-track-name')?.textContent).toBe(
        `${expected.track.label} (active)`,
      );
      expect(activeTracks[0]?.querySelector('.visually-hidden')?.textContent).toBe(' (active)');

      const renderedRoutes = Array.from(section.querySelectorAll<HTMLElement>('.cost-route')).map(
        (row) => ({
          role: row.dataset.role,
          modelClass: row.dataset.modelClass,
        }),
      );
      expect(renderedRoutes).toEqual(
        expected.routes.map(({ role, modelClass }) => ({ role, modelClass })),
      );

      expect(section.querySelector('.cost-kv-value')?.textContent).toBe(
        `KV cache hit rate: ${expected.kvCachePct}%`,
      );
      expect(section.querySelector<HTMLElement>('.cost-kv-fill')?.dataset.kv).toBe(
        String(expected.kvCachePct),
      );
      expect(section.querySelector('.cost-kv-impact')?.textContent).toBe(
        `≈ −${expected.inputSavingsPct}% input token cost vs. uncached`,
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
    expect(output.textContent).toBe('Tier 5: Lite · KV cache 87% · Architect on Mid-tier');
  });
});
