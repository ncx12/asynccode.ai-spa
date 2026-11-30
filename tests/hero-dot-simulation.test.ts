import { describe, expect, it, vi } from 'vitest';
import {
  clampConfig,
  createDotField,
  createPulsePool,
  DEFAULT_WAVE,
  type DotField,
  globalDrift,
  MAX_DOTS,
  MICRO_MOTION_MAX_PX,
  pulseEnvelope,
  PULSE_POOL_SIZE,
  stepDots,
  stepPulses,
  WAVE_MAX_AMPLITUDE_PX,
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

function extractCrestCoordinateAlongWaveVector(
  field: DotField,
  directionDeg: number,
  wavelengthPx: number,
): number {
  const theta = (directionDeg * Math.PI) / 180;
  const dirX = Math.cos(theta);
  const dirY = -Math.sin(theta);
  const waveNumber = (2 * Math.PI) / wavelengthPx;

  let mSS = 0;
  let mSC = 0;
  let mCC = 0;
  let bS = 0;
  let bC = 0;

  for (let i = 0; i < field.count; i += 1) {
    const s = field.baseX[i] * dirX + field.baseY[i] * dirY;
    const longitudinalOffset = field.offsetX[i] * dirX + field.offsetY[i] * dirY;
    const sinKs = Math.sin(waveNumber * s);
    const cosKs = Math.cos(waveNumber * s);
    mSS += sinKs * sinKs;
    mSC += sinKs * cosKs;
    mCC += cosKs * cosKs;
    bS += longitudinalOffset * sinKs;
    bC += longitudinalOffset * cosKs;
  }

  const det = mSS * mCC - mSC * mSC;
  const alpha = (bS * mCC - bC * mSC) / det;
  const beta = (mSS * bC - mSC * bS) / det;
  const temporalPhase = Math.atan2(beta, alpha);
  return (Math.PI / 2 - temporalPhase) / waveNumber;
}

describe('grid mode & traveling wave', () => {
  it('creates a symmetric, centered lattice with constant snapped step and >= 1-gap margins across viewports and DPRs', () => {
    const viewports: ReadonlyArray<readonly [number, number]> = [
      [1440, 900],
      [1000, 640],
      [375, 500],
      [1280, 720],
      [1366, 768],
      [1920, 1080],
    ];
    const dprs = [1, 1.5, 2] as const;
    const rawGaps = [24, 23] as const;
    const float32Slack = 1e-3;

    for (const [width, height] of viewports) {
      for (const dpr of dprs) {
        for (const rawGap of rawGaps) {
          const snappedGap = Math.round(rawGap * dpr) / dpr;
          const columns = Math.ceil(width / snappedGap) + 3;
          const rows = Math.ceil(height / snappedGap) + 3;
          if (columns * rows > MAX_DOTS) continue;

          const field = createDotField({
            width,
            height,
            gap: rawGap,
            mode: 'grid',
            devicePixelRatio: dpr,
          });

          expect(field.mode).toBe('grid');
          expect(field.count).toBe(columns * rows);

          let maxRowAlignDiff = 0;
          let maxColAlignDiff = 0;
          let maxColStepDiff = 0;
          let maxRowStepDiff = 0;
          let maxMirrorXDiff = 0;
          let maxMirrorYDiff = 0;

          for (let row = 0; row < rows; row += 1) {
            const rowStart = row * columns;
            for (let col = 0; col < columns; col += 1) {
              const idx = rowStart + col;
              maxRowAlignDiff = Math.max(maxRowAlignDiff, Math.abs(field.baseY[idx] - field.baseY[rowStart]));
              maxColAlignDiff = Math.max(maxColAlignDiff, Math.abs(field.baseX[idx] - field.baseX[col]));
              if (col > 0) {
                maxColStepDiff = Math.max(
                  maxColStepDiff,
                  Math.abs(field.baseX[idx] - field.baseX[idx - 1] - snappedGap),
                );
              }
              if (row > 0) {
                maxRowStepDiff = Math.max(
                  maxRowStepDiff,
                  Math.abs(field.baseY[idx] - field.baseY[idx - columns] - snappedGap),
                );
              }

              const mirrorIdx = (rows - 1 - row) * columns + (columns - 1 - col);
              maxMirrorXDiff = Math.max(maxMirrorXDiff, Math.abs(field.baseX[idx] + field.baseX[mirrorIdx] - width));
              maxMirrorYDiff = Math.max(maxMirrorYDiff, Math.abs(field.baseY[idx] + field.baseY[mirrorIdx] - height));
            }
          }

          expect(maxRowAlignDiff).toBe(0);
          expect(maxColAlignDiff).toBe(0);
          expect(maxColStepDiff).toBeLessThanOrEqual(float32Slack);
          expect(maxRowStepDiff).toBeLessThanOrEqual(float32Slack);
          expect(maxMirrorXDiff).toBeLessThanOrEqual(1 / dpr + float32Slack);
          expect(maxMirrorYDiff).toBeLessThanOrEqual(1 / dpr + float32Slack);

          const minX = field.baseX[0];
          const maxX = field.baseX[columns - 1];
          const minY = field.baseY[0];
          const maxY = field.baseY[(rows - 1) * columns];

          expect(Math.abs((minX + maxX) / 2 - width / 2)).toBeLessThanOrEqual(0.5 / dpr + float32Slack);
          expect(Math.abs((minY + maxY) / 2 - height / 2)).toBeLessThanOrEqual(0.5 / dpr + float32Slack);

          expect(0 - minX).toBeGreaterThanOrEqual(snappedGap - float32Slack);
          expect(maxX - width).toBeGreaterThanOrEqual(snappedGap - float32Slack);
          expect(0 - minY).toBeGreaterThanOrEqual(snappedGap - float32Slack);
          expect(maxY - height).toBeGreaterThanOrEqual(snappedGap - float32Slack);
        }
      }
    }
  });

  it('is deterministic across mounts and never invokes rng during creation or stepping', () => {
    const rngSpy = vi.fn(() => 0.42);
    const first = createDotField(
      { width: 1440, height: 900, gap: 24, mode: 'grid', devicePixelRatio: 1.5 },
      rngSpy,
    );
    const second = createDotField(
      { width: 1440, height: 900, gap: 24, mode: 'grid', devicePixelRatio: 1.5 },
      seededRandom(98765),
    );

    expect(rngSpy).not.toHaveBeenCalled();
    expect(second.baseX).toEqual(first.baseX);
    expect(second.baseY).toEqual(first.baseY);
    expect(second.offsetX).toEqual(first.offsetX);
    expect(second.offsetY).toEqual(first.offsetY);

    stepDots(first, 0.05, rngSpy);
    expect(rngSpy).not.toHaveBeenCalled();
  });

  it('respects MAX_DOTS cap and preserves centering on 10_000x10_000 bounds with gap 1', () => {
    const field = createDotField({
      width: 10_000,
      height: 10_000,
      gap: 1,
      mode: 'grid',
      devicePixelRatio: 1,
    });

    expect(field.count).toBeGreaterThan(0);
    expect(field.count).toBeLessThanOrEqual(MAX_DOTS);

    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < field.count; i += 1) {
      if (field.baseX[i] < minX) minX = field.baseX[i];
      if (field.baseX[i] > maxX) maxX = field.baseX[i];
      if (field.baseY[i] < minY) minY = field.baseY[i];
      if (field.baseY[i] > maxY) maxY = field.baseY[i];

      const mirrorIdx = field.count - 1 - i;
      expect(Math.abs(field.baseX[i] + field.baseX[mirrorIdx] - 10_000)).toBeLessThanOrEqual(1);
      expect(Math.abs(field.baseY[i] + field.baseY[mirrorIdx] - 10_000)).toBeLessThanOrEqual(1);
    }

    expect(Math.abs((minX + maxX) / 2 - 5_000)).toBeLessThanOrEqual(0.5);
    expect(Math.abs((minY + maxY) / 2 - 5_000)).toBeLessThanOrEqual(0.5);
  });

  it('keeps |offset| <= amplitudePx and wraps wavePhase in [0, 2pi) across 10_000 steps', () => {
    const amplitudePx = 8.5;
    const field = createDotField({
      width: 640,
      height: 400,
      gap: 24,
      mode: 'grid',
      amplitudePx,
      speedRadPerSec: 1.8,
      directionDeg: 35,
    });

    for (let i = 0; i < field.count; i += 1) {
      expect(Math.hypot(field.offsetX[i], field.offsetY[i])).toBeLessThanOrEqual(amplitudePx);
    }

    const twoPi = 2 * Math.PI;
    for (let step = 1; step <= 10_000; step += 1) {
      stepDots(field, 0.1);
      expect(field.wavePhase).toBeGreaterThanOrEqual(0);
      expect(field.wavePhase).toBeLessThan(twoPi);

      if (step % 2_000 === 0 || step === 10_000) {
        for (let i = 0; i < field.count; i += 1) {
          const magnitude = Math.hypot(field.offsetX[i], field.offsetY[i]);
          expect(Number.isFinite(magnitude)).toBe(true);
          expect(magnitude).toBeLessThanOrEqual(amplitudePx);
        }
      }
    }
  });

  it('produces coherent offsets for dots with equal k.p / spatialPhase and matches closed-form wave equation', () => {
    const rationalAngleDeg = (Math.atan2(3, 4) * 180) / Math.PI;
    const gap = 24;
    const width = 480;
    const height = 360;
    const columns = Math.ceil(width / gap) + 3;
    const rows = Math.ceil(height / gap) + 3;

    const obliqueField = createDotField({
      width,
      height,
      gap,
      mode: 'grid',
      amplitudePx: 8,
      wavelengthPx: 240,
      speedRadPerSec: 1.5,
      directionDeg: rationalAngleDeg,
      phaseOffset: 0.35,
    });

    for (let step = 0; step < 12; step += 1) {
      stepDots(obliqueField, 0.05);
    }

    // With tan(theta) = 3/4, shifting by (+3 columns, +4 rows) leaves kx*x + ky*y invariant:
    // k * gap * (3 * cos(theta) - 4 * sin(theta)) = k * gap * (3 * 0.8 - 4 * 0.6) = 0.
    let checkedPairs = 0;
    for (let row = 0; row + 4 < rows; row += 1) {
      for (let col = 0; col + 3 < columns; col += 1) {
        const firstIdx = row * columns + col;
        const secondIdx = (row + 4) * columns + (col + 3);
        expect(obliqueField.spatialPhase[secondIdx]).toBeCloseTo(obliqueField.spatialPhase[firstIdx], 5);
        expect(obliqueField.offsetX[secondIdx]).toBeCloseTo(obliqueField.offsetX[firstIdx], 5);
        expect(obliqueField.offsetY[secondIdx]).toBeCloseTo(obliqueField.offsetY[firstIdx], 5);
        checkedPairs += 1;
      }
    }
    expect(checkedPairs).toBeGreaterThan(50);

    // Axis-aligned wave (theta = 0): dots in the same column have bit-identical spatialPhase and offsets.
    const horizontalField = createDotField({
      width: 320,
      height: 240,
      gap,
      mode: 'grid',
      directionDeg: 0,
      amplitudePx: 7,
      wavelengthPx: 260,
      speedRadPerSec: 1.4,
    });
    const horizColumns = Math.ceil(320 / gap) + 3;
    const horizRows = Math.ceil(240 / gap) + 3;
    stepDots(horizontalField, 0.05);
    for (let col = 0; col < horizColumns; col += 1) {
      for (let row = 1; row < horizRows; row += 1) {
        const idx = row * horizColumns + col;
        expect(horizontalField.spatialPhase[idx]).toBe(horizontalField.spatialPhase[col]);
        expect(horizontalField.offsetX[idx]).toBe(horizontalField.offsetX[col]);
        expect(horizontalField.offsetY[idx]).toBe(horizontalField.offsetY[col]);
      }
    }

    // Closed-form verification: A * sin(kx*x + ky*y + omega*t + phi0) * dir after N steps of dt = 0.05.
    const amplitudePx = 8;
    const wavelengthPx = 280;
    const speedRadPerSec = 1.5;
    const directionDeg = 35;
    const phaseOffset = 0.7;
    const closedFormField = createDotField({
      width: 400,
      height: 300,
      gap: 24,
      mode: 'grid',
      amplitudePx,
      wavelengthPx,
      speedRadPerSec,
      directionDeg,
      phaseOffset,
    });

    const steps = 25;
    const dt = 0.05;
    for (let step = 0; step < steps; step += 1) {
      stepDots(closedFormField, dt);
    }

    const totalTime = steps * dt;
    const theta = (directionDeg * Math.PI) / 180;
    const dirX = Math.cos(theta);
    const dirY = -Math.sin(theta);
    const k = (2 * Math.PI) / wavelengthPx;
    const kx = k * dirX;
    const ky = k * dirY;

    for (let i = 0; i < closedFormField.count; i += 1) {
      const s =
        amplitudePx *
        Math.sin(kx * closedFormField.baseX[i] + ky * closedFormField.baseY[i] + speedRadPerSec * totalTime + phaseOffset);
      expect(Math.abs(closedFormField.offsetX[i] - s * dirX)).toBeLessThanOrEqual(1e-3);
      expect(Math.abs(closedFormField.offsetY[i] - s * dirY)).toBeLessThanOrEqual(1e-3);
    }

    // Large finite phaseOffset preserves spatial wave without Float32 quantization loss.
    const largeOffset = 1e8;
    const largeOffsetField = createDotField({
      width: 400,
      height: 300,
      gap: 24,
      mode: 'grid',
      amplitudePx,
      wavelengthPx,
      speedRadPerSec,
      directionDeg,
      phaseOffset: largeOffset,
    });
    for (let i = 0; i < largeOffsetField.count; i += 1) {
      const s = amplitudePx * Math.sin(kx * largeOffsetField.baseX[i] + ky * largeOffsetField.baseY[i] + largeOffset);
      expect(Math.abs(largeOffsetField.offsetX[i] - s * dirX)).toBeLessThanOrEqual(1e-3);
      expect(Math.abs(largeOffsetField.offsetY[i] - s * dirY)).toBeLessThanOrEqual(1e-3);
    }
  });

  it('propagates the wave crest along -k (NE -> SW for theta = 35 deg) by omega * deltaT / |k|', () => {
    const directionDeg = 35;
    const wavelengthPx = 280;
    const speedRadPerSec = 1.5;
    const field = createDotField({
      width: 1000,
      height: 640,
      gap: 24,
      mode: 'grid',
      amplitudePx: 8,
      wavelengthPx,
      speedRadPerSec,
      directionDeg,
      phaseOffset: 0,
    });

    const sBefore = extractCrestCoordinateAlongWaveVector(field, directionDeg, wavelengthPx);

    const steps = 10;
    const dt = 0.05;
    for (let step = 0; step < steps; step += 1) {
      stepDots(field, dt);
    }
    const deltaT = steps * dt;

    const sAfter = extractCrestCoordinateAlongWaveVector(field, directionDeg, wavelengthPx);
    const deltaS = sAfter - sBefore;

    const theta = (directionDeg * Math.PI) / 180;
    const crestShiftX = deltaS * Math.cos(theta);
    const crestShiftY = deltaS * -Math.sin(theta);

    const waveNumber = (2 * Math.PI) / wavelengthPx;
    const expectedDistance = (speedRadPerSec * deltaT) / waveNumber;

    // NE -> SW in screen coordinates (+x right, +y down): crest moves left (dx < 0) and down (dy > 0).
    expect(crestShiftX).toBeLessThan(0);
    expect(crestShiftY).toBeGreaterThan(0);
    expect(crestShiftX).toBeCloseTo(-expectedDistance * Math.cos(theta), 3);
    expect(crestShiftY).toBeCloseTo(expectedDistance * Math.sin(theta), 3);
    expect(Math.hypot(crestShiftX, crestShiftY)).toBeCloseTo(expectedDistance, 3);
  });

  it('keeps offsets invariant over time when speedRadPerSec is 0', () => {
    const field = createDotField({
      width: 640,
      height: 400,
      gap: 24,
      mode: 'grid',
      amplitudePx: 8,
      speedRadPerSec: 0,
      directionDeg: 35,
      phaseOffset: 0.4,
    });

    const initialOffsetX = Float32Array.from(field.offsetX);
    const initialOffsetY = Float32Array.from(field.offsetY);

    for (let frame = 0; frame < 100; frame += 1) {
      stepDots(field, 0.05);
      expect(field.offsetX).toEqual(initialOffsetX);
      expect(field.offsetY).toEqual(initialOffsetY);
    }

    expect(field.wavePhase).toBe(0);
    expect(field.offsetX).toEqual(initialOffsetX);
    expect(field.offsetY).toEqual(initialOffsetY);
  });

  it('clamps NaN, infinite, out-of-range, and gap-limited wave parameters', () => {
    const overMax = clampConfig({
      width: 1440,
      height: 900,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 5,
      amplitudePx: 50,
      wavelengthPx: 10,
      speedRadPerSec: 99,
      directionDeg: -325,
      phaseOffset: 1.25,
    });
    expect(overMax.devicePixelRatio).toBe(2);
    expect(overMax.amplitudePx).toBe(WAVE_MAX_AMPLITUDE_PX);
    expect(overMax.wavelengthPx).toBe(160);
    expect(overMax.speedRadPerSec).toBe(3);
    expect(overMax.directionDeg).toBe(35);
    expect(overMax.phaseOffset).toBe(1.25);

    const underMin = clampConfig({
      width: -10,
      height: -20,
      gap: 4,
      mode: 'grid',
      devicePixelRatio: 0.25,
      amplitudePx: -5,
      wavelengthPx: 999,
      speedRadPerSec: -2,
      directionDeg: 755,
    });
    expect(underMin.width).toBe(0);
    expect(underMin.height).toBe(0);
    expect(underMin.gap).toBe(12);
    expect(underMin.devicePixelRatio).toBe(1);
    expect(underMin.amplitudePx).toBe(0);
    expect(underMin.wavelengthPx).toBe(480);
    expect(underMin.speedRadPerSec).toBe(0);
    expect(underMin.directionDeg).toBe(35);

    // Amplitude is clamped solely to [0, WAVE_MAX_AMPLITUDE_PX] (default 8) regardless of gap >= 12.
    const smallGapMax = clampConfig({
      width: 400,
      height: 300,
      gap: 12,
      mode: 'grid',
      amplitudePx: 10,
    });
    expect(smallGapMax.amplitudePx).toBe(WAVE_MAX_AMPLITUDE_PX);

    const smallGapDefault = clampConfig({
      width: 400,
      height: 300,
      gap: 16,
      mode: 'grid',
    });
    expect(smallGapDefault.amplitudePx).toBe(DEFAULT_WAVE.amplitudePx);

    // Non-finite inputs fall back to DEFAULT_WAVE (and safe defaults).
    const nonFinite = clampConfig({
      width: Number.NaN,
      height: Number.POSITIVE_INFINITY,
      gap: Number.NaN,
      mode: 'invalid' as never,
      devicePixelRatio: Number.NaN,
      amplitudePx: Number.NaN,
      wavelengthPx: Number.POSITIVE_INFINITY,
      speedRadPerSec: Number.NEGATIVE_INFINITY,
      directionDeg: Number.NaN,
      phaseOffset: Number.POSITIVE_INFINITY,
    });
    expect(nonFinite.mode).toBe('jitter');
    expect(nonFinite.gap).toBe(24);
    expect(nonFinite.devicePixelRatio).toBe(1);
    expect(nonFinite.amplitudePx).toBe(DEFAULT_WAVE.amplitudePx);
    expect(nonFinite.wavelengthPx).toBe(DEFAULT_WAVE.wavelengthPx);
    expect(nonFinite.speedRadPerSec).toBe(DEFAULT_WAVE.speedRadPerSec);
    expect(nonFinite.directionDeg).toBe(DEFAULT_WAVE.directionDeg);
    expect(nonFinite.phaseOffset).toBe(DEFAULT_WAVE.phaseOffset);
  });

  it('does not advance wavePhase or offsets when dt is NaN or negative', () => {
    const field = createDotField({
      width: 640,
      height: 400,
      gap: 24,
      mode: 'grid',
      amplitudePx: 8,
      speedRadPerSec: 1.5,
      directionDeg: 35,
    });

    stepDots(field, 0.1);
    stepDots(field, 0.1);
    stepDots(field, 0.1);

    const expectedWavePhase = field.wavePhase;
    const expectedOffsetX = Float32Array.from(field.offsetX);
    const expectedOffsetY = Float32Array.from(field.offsetY);

    for (const invalidDt of [Number.NaN, -0.016, -10, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY]) {
      stepDots(field, invalidDt);
      expect(field.wavePhase).toBe(expectedWavePhase);
      expect(field.offsetX).toEqual(expectedOffsetX);
      expect(field.offsetY).toEqual(expectedOffsetY);
    }
  });
});
