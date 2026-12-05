import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
    it('matches the updated model routing table (bands: 1–4 / 5–8 / 9–10) for every complexity tier 1–10', () => {
      const expectedByBand: Record<'1-4' | '5-8' | '9-10', readonly RoleRoute[]> = {
        '1-4': [
          { role: 'Intake', modelClass: 'Lightweight' },
          { role: 'Architect', modelClass: 'Lightweight', note: 'concise spec & plan' },
          { role: 'Designer', modelClass: 'On-demand', note: 'only if pinned' },
          { role: 'Developer', modelClass: 'Lightweight' },
          { role: 'Reviewer', modelClass: 'Mid-tier' },
        ],
        '5-8': [
          { role: 'Intake', modelClass: 'Lightweight' },
          { role: 'Architect', modelClass: 'Mid-tier' },
          { role: 'Designer', modelClass: 'Mid-tier', note: 'UI scope only' },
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
        if (tier <= 4) return '1-4';
        if (tier <= 8) return '5-8';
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
      // Make sure snapshot contains "Designer: On-demand" for fast-track case (1-4)
      expect(fast.routes.find((r) => r.role === 'Designer')).toEqual({
        role: 'Designer',
        modelClass: 'On-demand',
        note: 'only if pinned',
      });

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

// ...Pozostała część pliku niezmieniona...
