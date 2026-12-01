import { describe, expect, it } from 'vitest';
import { PARALLAX_PX_PER_DEG } from '../src/lib/heroDotSimulation';
import * as parallaxModule from '../src/lib/parallax';
import {
  AUDIT_GRID_SCROLL_PARALLAX_PX,
  HERO_DOTS_PARALLAX_MAX_OFFSET_PX,
  HERO_TILT_MAX_DEG,
  HOW_GRID_SCROLL_PARALLAX_PX,
  normalizePointerAxis,
  PARALLAX_ENGAGE_RAMP_MS,
  PARALLAX_SMOOTH_MS,
  parallaxEngageGain,
  parallaxSmoothingAlpha,
  SHIFT_GLOW_SCROLL_PARALLAX_PX,
  TOUCH_MOUSE_GUARD_MS,
} from '../src/lib/parallax';

describe('parallax helpers', () => {
  it('exports scroll & hero parallax constants (shift 128 px, audit grid 96 px, how grid 112 px, hero dots 24 px, 3 deg tilt, 180 ms, 600 ms ramp, 800 ms) and removes legacy pointer constants', () => {
    expect(HERO_TILT_MAX_DEG).toBe(3);
    expect(HERO_DOTS_PARALLAX_MAX_OFFSET_PX).toBe(24);
    expect(SHIFT_GLOW_SCROLL_PARALLAX_PX).toBe(128);
    expect(AUDIT_GRID_SCROLL_PARALLAX_PX).toBe(96);
    expect(AUDIT_GRID_SCROLL_PARALLAX_PX).toBeLessThanOrEqual(128);
    expect(HOW_GRID_SCROLL_PARALLAX_PX).toBe(112);
    expect(HOW_GRID_SCROLL_PARALLAX_PX).toBeLessThanOrEqual(128);
    expect('PARALLAX_MAX_OFFSET_PX' in parallaxModule).toBe(false);
    expect('AUDIT_GRID_PARALLAX_MAX_OFFSET_PX' in parallaxModule).toBe(false);
    expect(PARALLAX_PX_PER_DEG).toBe(HERO_DOTS_PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG);
    expect(HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG).toBe(HERO_DOTS_PARALLAX_MAX_OFFSET_PX);
    expect(PARALLAX_SMOOTH_MS).toBe(180);
    expect(PARALLAX_ENGAGE_RAMP_MS).toBe(600);
    expect(TOUCH_MOUSE_GUARD_MS).toBe(800);
  });

  describe('normalizePointerAxis', () => {
    it('maps pointer coordinates linearly within [start, start + size] to [-1, 1]', () => {
      expect(normalizePointerAxis(100, 100, 400)).toBe(-1);
      expect(normalizePointerAxis(200, 100, 400)).toBe(-0.5);
      expect(Object.is(normalizePointerAxis(300, 100, 400), 0)).toBe(true);
      expect(normalizePointerAxis(400, 100, 400)).toBe(0.5);
      expect(normalizePointerAxis(500, 100, 400)).toBe(1);

      // Works with negative start offset (e.g. partially scrolled section)
      expect(normalizePointerAxis(-50, -150, 200)).toBe(0);
      expect(normalizePointerAxis(-150, -150, 200)).toBe(-1);
      expect(normalizePointerAxis(50, -150, 200)).toBe(1);
    });

    it('clamps pointer coordinates outside bounds to [-1, 1]', () => {
      expect(normalizePointerAxis(99, 100, 400)).toBe(-1);
      expect(normalizePointerAxis(-5000, 100, 400)).toBe(-1);
      expect(normalizePointerAxis(501, 100, 400)).toBe(1);
      expect(normalizePointerAxis(5000, 100, 400)).toBe(1);
    });

    it('returns 0 for zero, negative, or non-finite dimensions and coordinates', () => {
      expect(Object.is(normalizePointerAxis(100, 100, 0), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(250, 100, -300), 0)).toBe(true);

      expect(Object.is(normalizePointerAxis(Number.NaN, 0, 200), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(100, Number.NaN, 200), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(100, 0, Number.NaN), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(Number.POSITIVE_INFINITY, 0, 200), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(Number.NEGATIVE_INFINITY, 0, 200), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(100, Number.POSITIVE_INFINITY, 200), 0)).toBe(true);
      expect(Object.is(normalizePointerAxis(100, 0, Number.POSITIVE_INFINITY), 0)).toBe(true);
    });
  });

  describe('parallaxSmoothingAlpha', () => {
    it('returns 1 for dt <= 0 or non-finite dt', () => {
      expect(parallaxSmoothingAlpha(0)).toBe(1);
      expect(parallaxSmoothingAlpha(-0)).toBe(1);
      expect(parallaxSmoothingAlpha(-16)).toBe(1);
      expect(parallaxSmoothingAlpha(Number.NaN)).toBe(1);
      expect(parallaxSmoothingAlpha(Number.POSITIVE_INFINITY)).toBe(1);
      expect(parallaxSmoothingAlpha(Number.NEGATIVE_INFINITY)).toBe(1);
    });

    it('computes exponential smoothing factor 1 - exp(-dt / 180) for dt > 0', () => {
      const dt60fps = 1000 / 60;
      const alpha60 = parallaxSmoothingAlpha(dt60fps);
      expect(alpha60).toBeGreaterThan(0);
      expect(alpha60).toBeLessThan(1);
      expect(alpha60).toBeCloseTo(1 - Math.exp(-dt60fps / 180), 12);

      // At dt = PARALLAX_SMOOTH_MS (180 ms), alpha = 1 - 1/e ≈ 0.63212
      const alphaTau = parallaxSmoothingAlpha(PARALLAX_SMOOTH_MS);
      expect(alphaTau).toBeCloseTo(1 - Math.exp(-1), 12);

      // At dt = 3 * tau (540 ms), ~95% of remaining distance is covered
      const alpha3Tau = parallaxSmoothingAlpha(3 * PARALLAX_SMOOTH_MS);
      expect(alpha3Tau).toBeCloseTo(1 - Math.exp(-3), 12);
      expect(alpha3Tau).toBeGreaterThan(0.95);
      expect(alpha3Tau).toBeLessThan(1);

      // Monotonically increases with dt and composes exact frame-rate-independent decay
      expect(alphaTau).toBeGreaterThan(alpha60);
      expect(alpha3Tau).toBeGreaterThan(alphaTau);

      const remSplit = (1 - parallaxSmoothingAlpha(10)) * (1 - parallaxSmoothingAlpha(20));
      const remCombined = 1 - parallaxSmoothingAlpha(30);
      expect(remSplit).toBeCloseTo(remCombined, 12);
    });
  });

  describe('parallaxEngageGain', () => {
    it('returns 0 for elapsedMs <= 0 or non-finite values', () => {
      expect(Object.is(parallaxEngageGain(0), 0)).toBe(true);
      expect(Object.is(parallaxEngageGain(-0), 0)).toBe(true);
      expect(Object.is(parallaxEngageGain(-16), 0)).toBe(true);
      expect(Object.is(parallaxEngageGain(-600), 0)).toBe(true);
      expect(Object.is(parallaxEngageGain(Number.NaN), 0)).toBe(true);
      expect(Object.is(parallaxEngageGain(Number.POSITIVE_INFINITY), 0)).toBe(true);
      expect(Object.is(parallaxEngageGain(Number.NEGATIVE_INFINITY), 0)).toBe(true);
    });

    it('ramps smoothly from 0 to 1 via smoothstep over PARALLAX_ENGAGE_RAMP_MS (600 ms) and clamps to 1 above it', () => {
      expect(parallaxEngageGain(PARALLAX_ENGAGE_RAMP_MS)).toBe(1);
      expect(parallaxEngageGain(PARALLAX_ENGAGE_RAMP_MS + 0.01)).toBe(1);
      expect(parallaxEngageGain(2400)).toBe(1);

      // Exact smoothstep checkpoints: t = 0.25 -> 0.15625, t = 0.5 -> 0.5, t = 0.75 -> 0.84375
      expect(parallaxEngageGain(150)).toBeCloseTo(0.15625, 12);
      expect(parallaxEngageGain(300)).toBeCloseTo(0.5, 12);
      expect(parallaxEngageGain(450)).toBeCloseTo(0.84375, 12);

      // Zero initial velocity -> tiny gain on first 60 Hz frame (~16.67 ms)
      const firstFrameGain = parallaxEngageGain(1000 / 60);
      expect(firstFrameGain).toBeGreaterThan(0);
      expect(firstFrameGain).toBeLessThan(0.0025);

      // Strictly increasing and symmetric across (0, 600)
      let prev = 0;
      for (let ms = 20; ms <= PARALLAX_ENGAGE_RAMP_MS; ms += 20) {
        const cur = parallaxEngageGain(ms);
        expect(cur).toBeGreaterThan(prev);
        expect(cur + parallaxEngageGain(PARALLAX_ENGAGE_RAMP_MS - ms)).toBeCloseTo(1, 12);
        prev = cur;
      }
    });
  });
});
