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
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders an empty decorative section backdrop behind the cost controls', () => {
    const section = renderSection();
    const backdrop = section.firstElementChild;
    const motion = backdrop?.firstElementChild;

    expect(section.className).toBe('section-cost-engine section-pad section-fade');
    expect(backdrop?.className).toBe('cost-backdrop');
    expect(backdrop?.getAttribute('aria-hidden')).toBe('true');
    expect(backdrop?.childElementCount).toBe(1);
    expect(motion?.className).toBe('cost-backdrop-motion');
    expect(motion?.childNodes).toHaveLength(0);
    expect(motion?.hasAttribute('style')).toBe(false);
    expect(section.querySelector('.cost-control > .cost-control-dots')).not.toBeNull();
  });

  it('renders decorative dots without inline styles or live announcements', () => {
    const section = renderSection();
    const dots = section.querySelector('.cost-control > .cost-control-dots');
    expect(dots).toBe(section.querySelector('.cost-control')?.firstElementChild);
    expect(dots?.getAttribute('aria-hidden')).toBe('true');
    expect(dots?.getAttribute('data-tier')).toBe(String(COMPLEXITY_TIER_DEFAULT));
    expect(dots?.getAttribute('data-track')).toBe('lite');
    expect(Array.from(dots!.children, (layer) => layer.className)).toEqual([
      'cost-control-dots-base',
      'cost-control-dots-spot',
      'cost-control-dots-glow',
    ]);
    expect(section.querySelector('[style]')).toBeNull();
    expect(section.querySelectorAll('[aria-live]')).toHaveLength(1);
  });

  it('tracks a fine mouse pointer only when motion is allowed and clears pending updates', () => {
    const query = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
    const media = Object.assign(new EventTarget(), { matches: false, media: query });
    const matchMedia = vi.fn(() => media);
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 0;
    vi.stubGlobal('matchMedia', matchMedia);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    const control = renderSection().querySelector<HTMLElement>('.cost-control')!;
    vi.spyOn(control, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 200, 100));

    const move = (clientX: number, clientY: number, pointerType = 'mouse') => {
      const event = new MouseEvent('pointermove', { clientX, clientY });
      Object.defineProperty(event, 'pointerType', { value: pointerType });
      control.dispatchEvent(event);
    };
    const setMotionAllowed = (allowed: boolean) => {
      media.matches = allowed;
      media.dispatchEvent(new Event('change'));
    };
    const flushFrame = () => {
      expect(frames.size).toBe(1);
      const [[id, update]] = frames;
      frames.delete(id);
      update(0);
    };

    expect(matchMedia).toHaveBeenCalledWith(query);
    move(110, 70);
    expect(frames.size).toBe(0);
    expect(control.hasAttribute('style')).toBe(false);
    setRangeTier(control.querySelector<HTMLInputElement>('.cost-range')!, COMPLEXITY_TIER_MAX);
    expect(control.querySelector('.cost-control-dots')?.getAttribute('data-tier')).toBe('10');
    expect(control.querySelector('.cost-control-dots')?.getAttribute('data-track')).toBe('full-spec');
    expect(frames.size).toBe(0);
    expect(control.hasAttribute('style')).toBe(false);

    setMotionAllowed(true);
    move(110, 70, 'touch');
    expect(frames.size).toBe(0);
    move(110, 70);
    move(160, 45);
    flushFrame();
    expect(control.style.getPropertyValue('--cost-dots-pointer-x')).toBe('75%');
    expect(control.style.getPropertyValue('--cost-dots-pointer-y')).toBe('25%');

    move(110, 70);
    control.dispatchEvent(new Event('pointerleave'));
    expect(frames.size).toBe(0);
    expect(control.hasAttribute('style')).toBe(false);

    move(110, 70);
    flushFrame();
    move(160, 45);
    setMotionAllowed(false);
    expect(frames.size).toBe(0);
    move(160, 45);
    expect(frames.size).toBe(0);
    expect(control.hasAttribute('style')).toBe(false);

    setMotionAllowed(true);
    move(160, 45);
    act(() => root!.unmount());
    root = null;
    expect(frames.size).toBe(0);
    expect(control.hasAttribute('style')).toBe(false);
  });

  it('renders default tier 5 (Spec Lite) with a labeled native slider and optional mechanism explanations', () => {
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
    expect(input?.getAttribute('aria-valuetext')).toBe('Tier 5 of 10, Spec Lite');

    expect(
      Array.from(
        section.querySelectorAll('.cost-tier-scale .cost-tier-zone-label'),
        (zone) => zone.textContent,
      ),
    ).toEqual(['Fast-Track', 'Spec Lite', 'Full Spec']);
    expect(section.querySelector('.cost-range-readout')?.textContent).toBe('5 / 10');
    expect(section.querySelector('.cost-active-track-pill')?.textContent).toBe(
      'Spec Lite · 2–8 files',
    );

    const label = section.querySelector<HTMLLabelElement>('label');
    expect(label?.textContent).toBe('Complexity Tier');
    expect(label?.htmlFor).toBe(input?.id);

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
        'awaiting_user_input',
        'cli:openai',
        'cli:anthropic',
      ]),
    );

    const modeCard = section.querySelector('.cost-card.cost-modes');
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

  it('renders the condensed single-view control plane and supporting cards with zero collapsed details', () => {
    const section = renderSection();
    const plane = section.querySelector('.cost-plane')!;
    const groups = Array.from(plane.children, (child) => child.className);

    expect(plane.previousElementSibling).toBe(section.querySelector('.section-header'));
    expect(groups).toEqual(['cost-card cost-control', 'cost-results']);
    expect(section.querySelectorAll('.cost-control')).toHaveLength(1);
    expect(section.querySelectorAll('details')).toHaveLength(0);
    expect(plane.firstElementChild?.querySelector('input.cost-range')).toBe(
      section.querySelector('input.cost-range'),
    );
    expect(plane.firstElementChild?.querySelector('output.cost-summary')).toBe(
      section.querySelector('output.cost-summary'),
    );
    expect(Array.from(plane.children[1].children, (card) => card.className)).toEqual([
      'cost-card cost-process-mode',
      'cost-card cost-routing',
      'cost-card cost-kv',
    ]);

    const support = section.querySelector('.cost-support-grid');
    expect(plane.nextElementSibling).toBe(support);
    expect(support?.children).toHaveLength(3);
    expect(section.textContent).toContain('10% of uncached input cost');
    expect(plane.textContent).toContain('UI scope only');

    setRangeTier(section.querySelector<HTMLInputElement>('input.cost-range')!, 10);
    expect(plane.textContent).not.toContain('UI scope only');
    expect(plane.textContent).toContain('Epic split evaluated for multi-module scope.');
  });

  it('updates all linked indicators visibly for every tier', () => {
    const section = renderSection();
    const plane = section.querySelector<HTMLElement>('.cost-plane')!;
    const input = section.querySelector<HTMLInputElement>('input.cost-range')!;
    const dots = plane.querySelector<HTMLElement>('.cost-control-dots')!;

    for (const tier of COMPLEXITY_TIERS) {
      setRangeTier(input, tier);
      const expected = resolveTierProfile(tier);

      expect(plane.dataset.tier).toBe(String(expected.tier));
      expect(plane.dataset.track).toBe(expected.track.id);
      expect(dots.dataset.tier).toBe(String(expected.tier));
      expect(dots.dataset.track).toBe(expected.track.id);
      expect(plane.querySelector('.cost-track-name')?.textContent).toBe(expected.track.label);
      expect(plane.querySelector('.cost-track-scope')?.textContent).toBe(expected.track.fileScope);
      expect(plane.querySelector('.cost-track-summary')?.textContent).toBe(expected.track.summary);
      expect(
        Array.from(
          plane.querySelectorAll('.cost-track-artifacts code'),
          (code) => code.textContent,
        ),
      ).toEqual(expected.track.artifacts);
      expect(
        Array.from(plane.querySelectorAll('.cost-decision-cue p'), (p) => p.textContent),
      ).toEqual(expected.decisionCues);

      expect(input.value).toBe(String(expected.tier));
      expect(input.getAttribute('aria-valuetext')).toBe(
        `Tier ${expected.tier} of 10, ${expected.track.label}`,
      );

      expect(section.querySelector('.cost-intake-result')?.textContent).toBe(
        `Complexity Tier assigned: ${expected.tier}/10`,
      );

      expect(section.querySelector('.cost-range-readout')?.textContent).toBe(
        `${expected.tier} / 10`,
      );

      const routeRows = plane.querySelectorAll('.cost-routing .cost-routes > li');
      expect(routeRows).toHaveLength(5);
      const renderedRoutes = Array.from(routeRows, (row) => ({
        role: row.querySelector('.cost-route-role')?.textContent,
        modelClass: row.querySelector('.cost-model')?.textContent,
        ...(row.querySelector('.cost-route-note')
          ? { note: row.querySelector('.cost-route-note')?.textContent }
          : {}),
      }));
      expect(renderedRoutes).toEqual(expected.routes);

      expect(section.querySelector('.cost-kv-value')?.textContent).toBe(
        `≈${expected.inputSavingsPct}%`,
      );
      expect(section.querySelector('.cost-kv-hit')?.textContent).toBe(
        `${expected.kvCachePct}%`,
      );
      expect(
        section.querySelectorAll('.cost-kv-seg[data-active="true"]'),
      ).toHaveLength(expected.tier);
      expect(section.querySelector('.multi-llm-grid')?.textContent).toContain(
        'Token counts stay the same.',
      );

      const summary = section.querySelector<HTMLOutputElement>('output.cost-summary');
      expect(summary?.textContent).toContain(expected.track.label);
      expect(summary?.textContent).toContain(`KV-cache hit rate ${expected.kvCachePct}%`);
      expect(summary?.textContent).toContain(`input-token savings ${expected.inputSavingsPct}%`);
      for (const { role, modelClass } of expected.routes) {
        expect(summary?.textContent).toContain(`${role}: ${modelClass}`);
      }
    }
  });

  it('exposes a single aria-live="polite" output linked to the range input', () => {
    const section = renderSection();
    const input = section.querySelector<HTMLInputElement>('input.cost-range')!;
    const liveRegions = section.querySelectorAll('output, [aria-live], [role=status], [role=alert], [role=log]');

    expect(liveRegions).toHaveLength(1);
    const output = liveRegions[0] as HTMLOutputElement;
    expect(output.tagName).toBe('OUTPUT');
    expect(output.classList.contains('cost-summary')).toBe(true);
    expect(output.getAttribute('aria-live')).toBe('polite');
    expect(output.getAttribute('for')).toBe(input.id);
    expect(output.textContent).toContain('Tier 5, Spec Lite');
  });

  it('renders ModelRangeCard once in the visible supporting grid with 3 ordered scale items, bounds, and 4 facts', () => {
    const section = renderSection();
    const rangeCards = section.querySelectorAll<HTMLElement>('.cost-range-guard');
    expect(rangeCards).toHaveLength(1);
    const card = rangeCards[0]!;
    expect(card.closest('.cost-support-grid')).not.toBeNull();
    expect(card.closest('details')).toBeNull();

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

function readCostEngineCss(): string {
  return stripCssComments(readFileSync(resolve(projectRoot, 'src/styles/cost-engine.css'), 'utf-8'));
}

describe('AdaptiveCostEngine CSS contract', () => {
  it('styles On-demand routes as subtly as skipped routes', () => {
    const rules = parseCssRules(readCostEngineCss());
    const badge = rules.find(({ selector }) => selector.includes(".cost-model[data-model-class='On-demand']"));
    const role = rules.find(({ selector }) => selector.includes(".cost-route[data-model-class='On-demand'] .cost-route-role"));

    expect(badge?.body).toContain('border-style: dashed;');
    expect(badge?.body).toContain('border-color: var(--color-border-hover);');
    expect(badge?.body).toContain('background-color: transparent;');
    expect(badge?.body).toContain('color: var(--color-fg-subtle);');
    expect(role?.body).toContain('color: var(--color-fg-subtle);');
  });

  it.each([
    [':root', 'color-mix(in srgb, var(--color-accent-brand) 18%, transparent)', 'rgba(0, 0, 0, 0.85)', '0.7'],
    [":root[data-theme='light']", 'color-mix(in srgb, var(--color-accent-brand) 14%, transparent)', 'rgba(15, 23, 42, 0.55)', '0.5'],
  ])('uses the specified backdrop contrast tokens for %s', (selector, tint, dot, opacity) => {
    const css = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const theme = parseCssRules(css).find((rule) => rule.selector === selector);

    const actualTint = theme?.body.match(/--cost-glare-tint:\s*([^;]+);/)?.[1];
    expect(actualTint).toBe(tint);
    expect(actualTint).toContain('var(--color-accent-brand)');
    expect(actualTint).not.toContain('rgba(255, 255, 255');
    expect(actualTint).not.toContain('rgba(148, 163, 184');
    expect(theme?.body).toContain(`--cost-glare-dot: ${dot};`);
    expect(theme?.body).toContain(`--cost-glare-opacity: ${opacity};`);
  });

  it('uses the same brand-colored stops for both backdrop gradients', () => {
    const css = stripCssComments(readFileSync(resolve(projectRoot, 'src/styles/sections-flow.css'), 'utf-8'));
    const { outside } = splitMediaBlocks(css, '@media');
    const motion = parseCssRules(outside).find(({ selector }) => selector === '.section-cost-engine .cost-backdrop-motion');
    const gradients = motion?.body.match(/radial-gradient\(/g) ?? [];
    const stops = motion?.body.match(/var\(--cost-glare-tint\),\s*var\(--color-accent-brand-soft\) 26%,\s*transparent 70%/g) ?? [];

    expect(gradients).toHaveLength(2);
    expect(stops).toHaveLength(2);
    expect(motion?.body).toMatch(/radial-gradient\(var\(--cost-glare-ellipse-a\),\s*var\(--cost-glare-tint\),\s*var\(--color-accent-brand-soft\) 26%,\s*transparent 70%\)/);
    expect(motion?.body).toMatch(/radial-gradient\(var\(--cost-glare-ellipse-b\),\s*var\(--cost-glare-tint\),\s*var\(--color-accent-brand-soft\) 26%,\s*transparent 70%\)/);
  });

  it('keeps the backdrop non-interactive and respects motion and contrast preferences', () => {
    const css = stripCssComments(readFileSync(resolve(projectRoot, 'src/styles/sections-flow.css'), 'utf-8'));
    const motion = splitMediaBlocks(css, '@media (prefers-reduced-motion: no-preference)');
    const forcedColors = splitMediaBlocks(css, '@media (forced-colors: active)');
    const backdropSelector = '.section-cost-engine .cost-backdrop';
    const motionSelector = '.section-cost-engine .cost-backdrop-motion';
    const backdrop = parseCssRules(motion.outside).find(({ selector }) => selector === backdropSelector);

    expect(backdrop?.body).toContain('pointer-events: none;');
    expect(backdrop?.body).toContain('z-index: -1;');
    expect(parseCssRules(motion.inside.join('\n')).find(({ selector }) => selector === motionSelector)?.body)
      .toContain('transform: translate3d(0, var(--scroll-parallax-y, 0px), 0);');
    const otherMotionRules = parseCssRules(motion.outside).filter(({ selector }) => selector === motionSelector);
    expect(otherMotionRules.length).toBeGreaterThan(0);
    for (const { body } of otherMotionRules) {
      expect(body).not.toMatch(/\btransform\s*:/);
    }
    expect(parseCssRules(forcedColors.inside.join('\n')).find(({ selector }) => selector === backdropSelector)?.body)
      .toContain('display: none;');
  });

  it('positions and intensifies the dots by tier and uses a semantic accent for each track', () => {
    const rules = parseCssRules(readCostEngineCss());
    const dots = rules.find(({ selector }) => selector === '.cost-control-dots');
    expect(dots?.body).toMatch(/\bpointer-events:\s*none\s*;/);

    let previousIntensity = 0;
    for (const tier of COMPLEXITY_TIERS) {
      const rule = rules.find(({ selector }) => selector === `.cost-control-dots[data-tier='${tier}']`);
      expect(rule?.body).toContain(`--cost-dots-x: ${tier * 10 - 5}%;`);
      const intensity = Number(rule?.body.match(/--cost-dots-intensity:\s*([\d.]+)\s*;/)?.[1]);
      expect(intensity).toBeGreaterThan(previousIntensity);
      expect(intensity).toBeLessThanOrEqual(1);
      previousIntensity = intensity;
    }

    for (const [track, accent] of [
      ['fast-track', 'success'],
      ['lite', 'info'],
      ['full-spec', 'brand'],
    ]) {
      const rule = rules.find(({ selector }) => selector === `.cost-control-dots[data-track='${track}']`);
      expect(rule?.body).toContain(`--cost-dots-accent: var(--color-accent-${accent});`);
    }
  });

  it('limits slider thumb and dot transitions to users who permit motion', () => {
    const { inside, outside } = splitMediaBlocks(
      readCostEngineCss(),
      '@media (prefers-reduced-motion: no-preference)',
    );

    const motionRules = parseCssRules(inside.join('\n'));
    for (const thumb of ['::-webkit-slider-thumb', '::-moz-range-thumb']) {
      expect(motionRules.find(({ selector }) => selector === `.cost-range${thumb}`)?.body)
        .toMatch(/\btransition\s*:/);
    }
    for (const selector of ['.cost-control-dots', '.cost-control-dots-spot', '.cost-control-dots-glow']) {
      expect(motionRules.find((rule) => rule.selector === selector)?.body)
        .toMatch(/\btransition\s*:/);
    }
    expect(outside).not.toMatch(/\b(?:transition|animation)(?:-[a-z-]+)?\s*:/);
  });

  it('hides the decorative layer in forced colors and tones it down on mobile', () => {
    const css = readCostEngineCss();
    for (const [query, declaration] of [
      ['@media (forced-colors: active)', /display:\s*none/],
      ['@media (max-width: 639px)', /opacity:\s*calc\(var\(--cost-dots-intensity\) \* 0\.65\)/],
    ] as const) {
      const { inside } = splitMediaBlocks(css, query);
      expect(parseCssRules(inside.join('\n')).find((rule) => rule.selector === '.cost-control-dots')?.body)
        .toMatch(declaration);
    }
  });

  it('uses theme tokens for colors in the local stylesheet', () => {
    for (const { selector, body } of parseCssRules(readCostEngineCss())) {
      expect(body, selector).not.toMatch(/gradient\s*\(|#[0-9a-f]{3,8}\b|--(?:brand|audit|hero)-/i);
    }
  });

  it('stacks the 3-column results on narrow viewports and lays them out side-by-side at 960px', () => {
    const { inside, outside } = splitMediaBlocks(readCostEngineCss(), '@media (min-width: 960px)');
    const results = parseCssRules(outside).find(({ selector }) => selector === '.cost-results');
    const desktopResults = parseCssRules(inside.join('\n')).find(({ selector }) => selector === '.cost-results');

    expect(results?.body).toMatch(/display:\s*grid;/);
    expect(results?.body).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\);/);
    expect(desktopResults?.body).toMatch(/grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\);/);
  });

  it('spans the unpaired mechanism card across the shared grid', () => {
    const css = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    const rule = parseCssRules(css).find(({ selector }) => selector === '.multi-llm-card:last-child:nth-child(odd)');
    expect(rule?.body).toMatch(/grid-column:\s*1\s*\/\s*-1;/);
  });

  it('provides a 44px slider target and visible focus in normal and forced colors', () => {
    const { inside, outside } = splitMediaBlocks(readCostEngineCss(), '@media (forced-colors: active)');
    const rules = parseCssRules(outside);
    expect(rules.find(({ selector }) => selector === '.cost-range')?.body)
      .toMatch(/block-size:\s*44px;/);
    expect(rules.find((rule) => rule.selector === '.cost-range:focus-visible')?.body)
      .toMatch(/outline:\s*2px solid var\(--color-accent\);/);

    const forcedColors = parseCssRules(inside.join('\n'));
    expect(forcedColors.find(({ selector }) => selector === '.cost-range')?.body)
      .toMatch(/(?:^|;|\n)\s*appearance:\s*auto;/);
    expect(forcedColors.find(({ selector }) => selector === '.cost-range:focus-visible')?.body)
      .toMatch(/outline-color:\s*Highlight;/);
    expect(forcedColors.find(({ selector }) => selector.includes(".cost-model[data-model-class='Flagship']"))?.body)
      .toMatch(/(?:^|;|\n)\s*color:\s*HighlightText;/);
  });
});
