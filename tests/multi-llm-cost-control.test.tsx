import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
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
