import { describe, expect, it } from 'vitest';
import {
  createDotField,
  createPulsePool,
  globalDrift,
  MAX_DOTS,
  MICRO_MOTION_MAX_PX,
  pulseEnvelope,
  PULSE_POOL_SIZE,
  stepDots,
  stepPulses,
} from '../src/lib/heroDotSimulation';

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('hero dot simulation', () => {
  it('creates a jittered grid within one-cell margins and caps its typed arrays', () => {
    const field = createDotField({ width: 100, height: 60, gap: 20 }, seededRandom(2));
    expect(field.count).toBe(35);
    expect(field.baseX).toBeInstanceOf(Float32Array);
    expect(field.baseY).toBeInstanceOf(Float32Array);
    for (let i = 0; i < field.count; i += 1) {
      expect(field.baseX[i]).toBeGreaterThanOrEqual(-25);
      expect(field.baseX[i]).toBeLessThanOrEqual(105);
      expect(field.baseY[i]).toBeGreaterThanOrEqual(-25);
      expect(field.baseY[i]).toBeLessThanOrEqual(65);
      expect(field.tau[i]).toBeGreaterThanOrEqual(1.5);
      expect(field.tau[i]).toBeLessThanOrEqual(4);
    }
    const largeField = createDotField({ width: 10_000, height: 10_000, gap: 1 });
    expect(largeField.count).toBeLessThanOrEqual(MAX_DOTS);
    expect(largeField.count).toBeGreaterThan(0);
  });

  it('clamps OU motion to six pixels and caps large frame steps', () => {
    const field = createDotField({ width: 0, height: 0, gap: 20 }, () => 0.5);
    field.offsetX[0] = 100;
    field.offsetY[0] = 100;
    stepDots(field, 2, seededRandom(5));
    expect(Math.hypot(field.offsetX[0], field.offsetY[0])).toBeLessThanOrEqual(MICRO_MOTION_MAX_PX);
    expect(Number.isFinite(field.offsetX[0])).toBe(true);
  });

  it('uses a cosine pulse envelope with zero endpoints and a unit midpoint', () => {
    expect(pulseEnvelope(0)).toBeCloseTo(0);
    expect(pulseEnvelope(0.5)).toBeCloseTo(1);
    expect(pulseEnvelope(1)).toBeCloseTo(0);
    expect(pulseEnvelope(-2)).toBeCloseTo(0);
    expect(pulseEnvelope(2)).toBeCloseTo(0);
  });

  it('keeps pulse durations in range and respects the fixed pool limit', () => {
    const pool = createPulsePool();
    const rng = seededRandom(42);
    for (let frame = 0; frame < 10_000; frame += 1) stepPulses(pool, 0.1, 100, rng, 2);
    expect(pool.count).toBeLessThanOrEqual(PULSE_POOL_SIZE);
    for (let i = 0; i < pool.count; i += 1) {
      expect(pool.duration[i]).toBeGreaterThanOrEqual(0.18);
      expect(pool.duration[i]).toBeLessThanOrEqual(0.3);
      expect(pool.dotIndex[i]).toBeGreaterThanOrEqual(0);
      expect(pool.dotIndex[i]).toBeLessThan(100);
    }
  });

  it('produces the configured mean Poisson pulse intensity over time', () => {
    const pool = createPulsePool();
    const rng = seededRandom(1234);
    let started = 0;
    const frames = 20_000;
    for (let frame = 0; frame < frames; frame += 1) {
      const before = pool.count;
      stepPulses(pool, 0.05, 100_000, rng, 1.2);
      started += Math.max(0, pool.count - before);
    }
    const eventsPerSecond = started / (frames * 0.05);
    expect(eventsPerSecond).toBeGreaterThan(1.05);
    expect(eventsPerSecond).toBeLessThan(1.35);
  });

  it('clamps global drift period to the specified range', () => {
    expect(globalDrift(5, { amplitude: 8, period: 1, phase: 0 })).toEqual(globalDrift(5, { amplitude: 8, period: 28, phase: 0 }));
    expect(globalDrift(5, { amplitude: 8, period: 90, phase: 0 })).toEqual(globalDrift(5, { amplitude: 8, period: 56, phase: 0 }));
  });
});
