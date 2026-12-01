import { describe, expect, it } from 'vitest';
import { PARALLAX_PX_PER_DEG } from '../src/lib/heroDotSimulation';
import {
  HERO_DOTS_PARALLAX_MAX_OFFSET_PX,
  HERO_TILT_MAX_DEG,
  normalizePointerAxis,
  PARALLAX_MAX_OFFSET_PX,
  PARALLAX_SMOOTH_MS,
  parallaxSmoothingAlpha,
  TOUCH_MOUSE_GUARD_MS,
} from '../src/lib/parallax';

describe('parallax helpers', () => {
  it('exports parallax constants: default 48 px, hero dots 24 px, 3 deg tilt, 180 ms, 800 ms', () => {
    expect(HERO_TILT_MAX_DEG).toBe(3);
    expect(PARALLAX_MAX_OFFSET_PX).toBe(48);
    expect(HERO_DOTS_PARALLAX_MAX_OFFSET_PX).toBe(24);
    expect(PARALLAX_PX_PER_DEG).toBe(HERO_DOTS_PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG);
    expect(HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG).toBe(HERO_DOTS_PARALLAX_MAX_OFFSET_PX);
    expect(PARALLAX_SMOOTH_MS).toBe(180);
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
});
