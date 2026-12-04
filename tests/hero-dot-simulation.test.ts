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
  transferDotFieldState,
  WAVE_ELEVATION_NEUTRAL,
  WAVE_INTERACTION_DEFAULTS,
  WAVE_MAX_AMPLITUDE_PX,
  type WaveInteraction,
  wrapPi,
} from '../src/lib/heroDotSimulation';
import {
  createPointerFollower,
  POINTER_FOLLOWER_DEFAULTS,
  releasePointer,
  setPointerTarget,
  stepPointerFollower,
} from '../src/lib/heroPointerFollower';
import { LOCAL_DOT_BULGE_DEFAULTS } from '../src/lib/heroDotBulge';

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
    expect(nonFinite.overscanPx).toBe(0);
    expect(nonFinite.amplitudePx).toBe(DEFAULT_WAVE.amplitudePx);
    expect(nonFinite.wavelengthPx).toBe(DEFAULT_WAVE.wavelengthPx);
    expect(nonFinite.speedRadPerSec).toBe(DEFAULT_WAVE.speedRadPerSec);
    expect(nonFinite.directionDeg).toBe(DEFAULT_WAVE.directionDeg);
    expect(nonFinite.phaseOffset).toBe(DEFAULT_WAVE.phaseOffset);
  });

  it('preserves default geometry when overscanPx is omitted, zero, negative, or non-finite in grid and jitter modes', () => {
    expect(clampConfig({ width: 600, height: 320, gap: 24, mode: 'grid' }).overscanPx).toBe(0);
    expect(
      clampConfig({ width: 600, height: 320, gap: 24, mode: 'grid', overscanPx: -25 }).overscanPx,
    ).toBe(0);
    expect(
      clampConfig({ width: 600, height: 320, gap: 24, mode: 'grid', overscanPx: Number.NaN })
        .overscanPx,
    ).toBe(0);
    expect(
      clampConfig({
        width: 600,
        height: 320,
        gap: 24,
        mode: 'grid',
        overscanPx: Number.POSITIVE_INFINITY,
      }).overscanPx,
    ).toBe(0);
    expect(
      clampConfig({ width: 600, height: 320, gap: 24, mode: 'grid', overscanPx: 56 }).overscanPx,
    ).toBe(56);

    const baselineGrid = createDotField({
      width: 600,
      height: 320,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 1.5,
    });
    expect(baselineGrid.count).toBe((Math.ceil(600 / 24) + 3) * (Math.ceil(320 / 24) + 3));

    for (const overscanPx of [0, -16, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const candidate = createDotField({
        width: 600,
        height: 320,
        gap: 24,
        mode: 'grid',
        devicePixelRatio: 1.5,
        overscanPx,
      });
      expect(candidate.count).toBe(baselineGrid.count);
      expect(candidate.baseX).toEqual(baselineGrid.baseX);
      expect(candidate.baseY).toEqual(baselineGrid.baseY);
      expect(candidate.offsetX).toEqual(baselineGrid.offsetX);
      expect(candidate.offsetY).toEqual(baselineGrid.offsetY);
    }

    // Jitter mode ignores overscanPx completely
    const jitterDefault = createDotField(
      { width: 320, height: 240, gap: 24, mode: 'jitter' },
      seededRandom(99),
    );
    const jitterWithOverscan = createDotField(
      { width: 320, height: 240, gap: 24, mode: 'jitter', overscanPx: 72 },
      seededRandom(99),
    );
    expect(jitterWithOverscan.count).toBe(jitterDefault.count);
    expect(jitterWithOverscan.baseX).toEqual(jitterDefault.baseX);
    expect(jitterWithOverscan.baseY).toEqual(jitterDefault.baseY);
  });

  it('guarantees >= overscanPx coverage on all four edges for 48 px and 64 px parallax offsets while respecting MAX_DOTS', () => {
    const viewports: ReadonlyArray<readonly [number, number]> = [
      [320, 568],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1000],
      [1920, 1080],
    ];
    const dprs = [1, 1.5, 2] as const;
    const rawGaps = [24, 23] as const;
    const parallaxOffsetsPx = [48, 64] as const;
    const float32Slack = 1e-3;

    for (const maxParallaxPx of parallaxOffsetsPx) {
      for (const overscanPx of [maxParallaxPx, maxParallaxPx + DEFAULT_WAVE.amplitudePx]) {
        for (const [width, height] of viewports) {
          for (const dpr of dprs) {
            for (const rawGap of rawGaps) {
              const field = createDotField({
                width,
                height,
                gap: rawGap,
                mode: 'grid',
                devicePixelRatio: dpr,
                overscanPx,
                ...DEFAULT_WAVE,
              });

              expect(field.count).toBeGreaterThan(0);
              expect(field.count).toBeLessThanOrEqual(MAX_DOTS);

              let minBaseX = Number.POSITIVE_INFINITY;
              let maxBaseX = Number.NEGATIVE_INFINITY;
              let minBaseY = Number.POSITIVE_INFINITY;
              let maxBaseY = Number.NEGATIVE_INFINITY;
              for (let i = 0; i < field.count; i += 1) {
                if (field.baseX[i]! < minBaseX) minBaseX = field.baseX[i]!;
                if (field.baseX[i]! > maxBaseX) maxBaseX = field.baseX[i]!;
                if (field.baseY[i]! < minBaseY) minBaseY = field.baseY[i]!;
                if (field.baseY[i]! > maxBaseY) maxBaseY = field.baseY[i]!;
              }

              // Base lattice extends at least overscanPx beyond all 4 viewport edges
              expect(0 - minBaseX).toBeGreaterThanOrEqual(overscanPx - float32Slack);
              expect(maxBaseX - width).toBeGreaterThanOrEqual(overscanPx - float32Slack);
              expect(0 - minBaseY).toBeGreaterThanOrEqual(overscanPx - float32Slack);
              expect(maxBaseY - height).toBeGreaterThanOrEqual(overscanPx - float32Slack);

              // Remains centered around (width / 2, height / 2)
              expect(Math.abs((minBaseX + maxBaseX) / 2 - width / 2)).toBeLessThanOrEqual(
                0.5 / dpr + float32Slack,
              );
              expect(Math.abs((minBaseY + maxBaseY) / 2 - height / 2)).toBeLessThanOrEqual(
                0.5 / dpr + float32Slack,
              );

              // With wave + extreme ±maxParallaxPx shift, rendered dots still cover [0, width] x [0, height]
              if (overscanPx >= maxParallaxPx + DEFAULT_WAVE.amplitudePx) {
                for (const [paraX, paraY] of [
                  [maxParallaxPx, maxParallaxPx],
                  [-maxParallaxPx, -maxParallaxPx],
                  [maxParallaxPx, -maxParallaxPx],
                  [-maxParallaxPx, maxParallaxPx],
                ] as const) {
                  let minDrawX = Number.POSITIVE_INFINITY;
                  let maxDrawX = Number.NEGATIVE_INFINITY;
                  let minDrawY = Number.POSITIVE_INFINITY;
                  let maxDrawY = Number.NEGATIVE_INFINITY;
                  for (let i = 0; i < field.count; i += 1) {
                    const cx = field.baseX[i]! + field.offsetX[i]! + paraX;
                    const cy = field.baseY[i]! + field.offsetY[i]! + paraY;
                    if (cx < minDrawX) minDrawX = cx;
                    if (cx > maxDrawX) maxDrawX = cx;
                    if (cy < minDrawY) minDrawY = cy;
                    if (cy > maxDrawY) maxDrawY = cy;
                  }
                  expect(minDrawX).toBeLessThanOrEqual(float32Slack);
                  expect(maxDrawX).toBeGreaterThanOrEqual(width - float32Slack);
                  expect(minDrawY).toBeLessThanOrEqual(float32Slack);
                  expect(maxDrawY).toBeGreaterThanOrEqual(height - float32Slack);
                }
              }
            }
          }
        }
      }
    }

    // Extreme bounds and extreme overscanPx both terminate cleanly within MAX_DOTS and maintain edge coverage
    for (const cfg of [
      { width: 10_000, height: 10_000, gap: 12, mode: 'grid' as const, overscanPx: 72 },
      { width: 800, height: 600, gap: 24, mode: 'grid' as const, overscanPx: 2000 },
    ]) {
      const capped = createDotField(cfg);
      expect(capped.count).toBeGreaterThan(0);
      expect(capped.count).toBeLessThanOrEqual(MAX_DOTS);
      expect(0 - capped.baseX[0]!).toBeGreaterThanOrEqual(cfg.overscanPx - float32Slack);
      expect(capped.baseX[capped.count - 1]! - cfg.width).toBeGreaterThanOrEqual(
        cfg.overscanPx - float32Slack,
      );
      expect(0 - capped.baseY[0]!).toBeGreaterThanOrEqual(cfg.overscanPx - float32Slack);
      expect(capped.baseY[capped.count - 1]! - cfg.height).toBeGreaterThanOrEqual(
        cfg.overscanPx - float32Slack,
      );
    }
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

describe('pointer interaction (gravity-lens steered wave)', () => {
  it('(1) keeps offsets identical to closed-form FR #255 (tol 1e-3) and phaseSettled === true when interaction is undefined, null, or m=0 & steer=waveDir', () => {
    const config = {
      width: 480,
      height: 320,
      gap: 24,
      mode: 'grid' as const,
      amplitudePx: 8,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: 0.4,
    };
    const fieldUndef = createDotField(config);
    const fieldNull = createDotField(config);
    const fieldZero = createDotField(config);

    const idleInteraction: WaveInteraction = {
      focusX: 200,
      focusY: 150,
      engagement: 0,
      steerX: fieldZero.waveDirX,
      steerY: fieldZero.waveDirY,
    };

    const steps = 20;
    const dt = 0.05;
    for (let s = 0; s < steps; s += 1) {
      stepDots(fieldUndef, dt);
      stepDots(fieldNull, dt, undefined, null);
      stepDots(fieldZero, dt, undefined, idleInteraction);
    }

    expect(fieldUndef.phaseSettled).toBe(true);
    expect(fieldNull.phaseSettled).toBe(true);
    expect(fieldZero.phaseSettled).toBe(true);

    const totalTime = steps * dt;
    const theta = (config.directionDeg * Math.PI) / 180;
    const dirX = Math.cos(theta);
    const dirY = -Math.sin(theta);
    const k = (2 * Math.PI) / config.wavelengthPx;
    const kx = k * dirX;
    const ky = k * dirY;

    for (let i = 0; i < fieldUndef.count; i += 1) {
      const s =
        config.amplitudePx *
        Math.sin(kx * fieldUndef.baseX[i] + ky * fieldUndef.baseY[i] + config.speedRadPerSec * totalTime + config.phaseOffset);
      const expectedX = s * dirX;
      const expectedY = s * dirY;

      for (const f of [fieldUndef, fieldNull, fieldZero]) {
        expect(Math.abs(f.offsetX[i] - expectedX)).toBeLessThanOrEqual(1e-3);
        expect(Math.abs(f.offsetY[i] - expectedY)).toBeLessThanOrEqual(1e-3);
      }
    }
  });

  it('(2) wrapPi maps angles into (-pi, pi], maps -pi to +pi, handles large values, and returns 0 for non-finite inputs', () => {
    expect(wrapPi(0)).toBe(0);
    expect(wrapPi(-0)).toBe(0);
    expect(wrapPi(Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(-Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(3 * Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(-3 * Math.PI)).toBeCloseTo(Math.PI, 12);
    expect(wrapPi(Number.NaN)).toBe(0);
    expect(wrapPi(Number.POSITIVE_INFINITY)).toBe(0);
    expect(wrapPi(Number.NEGATIVE_INFINITY)).toBe(0);

    const rng = seededRandom(777);
    for (let i = 0; i < 500; i += 1) {
      const angle = (rng() * 2 - 1) * 1e6;
      const w = wrapPi(angle);
      expect(w).toBeGreaterThan(-Math.PI);
      expect(w).toBeLessThanOrEqual(Math.PI);
      expect(Math.sin(w)).toBeCloseTo(Math.sin(angle), 5);
      expect(Math.cos(w)).toBeCloseTo(Math.cos(angle), 5);
    }
  });

  it('(3) at m=1 with stationary focus and settled phases, dot phase equals k*(rho-eps) + c0 (tol 1e-3) and crests converge toward focus over time', () => {
    const field = createDotField({
      width: 600,
      height: 400,
      gap: 24,
      mode: 'grid',
      amplitudePx: 8,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: 0.25,
    });

    const Fx = 300;
    const Fy = 200;
    const interaction: WaveInteraction = {
      focusX: Fx,
      focusY: Fy,
      engagement: 1,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };

    // Let phases settle to target at m = 1
    for (let step = 0; step < 90; step += 1) {
      stepDots(field, 1 / 60, undefined, interaction);
    }

    const k = field.waveNumber;
    const eps = WAVE_INTERACTION_DEFAULTS.softeningPx;
    const c0 = k * (field.waveDirX * Fx + field.waveDirY * Fy) + field.phaseOffset + field.wavePhase;

    for (let i = 0; i < field.count; i += 1) {
      const dx = field.baseX[i] - Fx;
      const dy = field.baseY[i] - Fy;
      const rho = Math.sqrt(dx * dx + dy * dy + eps * eps);
      const expectedPhase = wrapPi(k * (rho - eps) + c0);
      expect(Math.abs(wrapPi(field.phase[i] - expectedPhase))).toBeLessThanOrEqual(1e-3);
    }

    // Along a ray from focus perpendicular to steer, track crest position r where phase === pi/2 (sin = 1):
    // Since phase(r, t) = (1-m)*k*(steer . r_vec) + m*k*(rho - eps) + c0(t) and steer . r_vec = 0 on ray perp to steer,
    // for constant crest phase phi_crest, k*(rho(t) - eps) + wavePhase(t) = const => rho(t) decreases as wavePhase increases!
    // We verify directly by sampling dots / evaluating the settled phase field along the perpendicular ray at t1 and t2.
    const perpX = -field.waveDirY;
    const perpY = field.waveDirX;
    const m = POINTER_FOLLOWER_DEFAULTS.maxEngagement;
    const halfRayInteraction: WaveInteraction = {
      focusX: Fx,
      focusY: Fy,
      engagement: m,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };

    for (let step = 0; step < 90; step += 1) {
      stepDots(field, 1 / 60, undefined, halfRayInteraction);
    }

    // Extract radial crest distance along the ray perp to steer from the settled dot phases
    const findCrestRhoFromField = (): number => {
      // On ray (Fx + r*perpX, Fy + r*perpY), steer . (b - F) = 0, so target phase is:
      // phi(rho) = m*k*(rho - eps) + k*(dir0 . F) + phi0 + wavePhase.
      // Verify that dots near the ray match this phase and compute the crest radius rho where phi === pi/2:
      const baseC = k * (field.waveDirX * Fx + field.waveDirY * Fy) + field.phaseOffset + field.wavePhase;
      for (let i = 0; i < field.count; i += 1) {
        const dx = field.baseX[i] - Fx;
        const dy = field.baseY[i] - Fy;
        const alongSteer = dx * field.waveDirX + dy * field.waveDirY;
        const alongPerp = dx * perpX + dy * perpY;
        if (Math.abs(alongSteer) < 15 && alongPerp > 20) {
          const rho = Math.sqrt(dx * dx + dy * dy + eps * eps);
          const expected = wrapPi((1 - m) * k * alongSteer + m * k * (rho - eps) + baseC);
          expect(Math.abs(wrapPi(field.phase[i] - expected))).toBeLessThanOrEqual(1e-3);
        }
      }
      // Crest at phase = pi/2 + 2*pi*n (pick branch with rho in [100, 400])
      const targetCrestPhase = Math.PI / 2 + 2 * Math.PI;
      return eps + (targetCrestPhase - baseC) / (m * k);
    };

    const rhoBefore = findCrestRhoFromField();
    const dtStep = 0.02;
    const nSteps = 10;
    for (let s = 0; s < nSteps; s += 1) {
      stepDots(field, dtStep, undefined, halfRayInteraction);
    }
    const rhoAfter = findCrestRhoFromField();
    const expectedShrink = (field.waveOmega * (nSteps * dtStep)) / (m * k);
    expect(rhoAfter).toBeLessThan(rhoBefore);
    expect(rhoBefore - rhoAfter).toBeCloseTo(expectedShrink, 3);
  });

  it('(4) period-averaged radial offset at distance R equals -pullPx * m (tol 0.3 px) and dot at focus has zero pull', () => {
    const R = WAVE_INTERACTION_DEFAULTS.lensRadiusPx;
    const pullPx = WAVE_INTERACTION_DEFAULTS.pullPx;
    const field = createDotField({
      width: 600,
      height: 400,
      gap: 24,
      mode: 'grid',
      amplitudePx: 8,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
    });

    // Pick a dot near the center as the exact focus (d = 0)
    const focusDotIdx = Math.floor(field.count / 2);
    const Fx = field.baseX[focusDotIdx];
    const Fy = field.baseY[focusDotIdx];

    // Place a second dot at exact distance R along +x from focus
    const ringDotIdx = focusDotIdx + 1;
    field.baseX[ringDotIdx] = Fx + R;
    field.baseY[ringDotIdx] = Fy;

    const m = POINTER_FOLLOWER_DEFAULTS.maxEngagement;
    const interaction: WaveInteraction = {
      focusX: Fx,
      focusY: Fy,
      engagement: m,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };

    // Settle phases first
    for (let s = 0; s < 90; s += 1) {
      stepDots(field, 1 / 60, undefined, interaction);
    }

    // Average over one full wave period T = 2*pi / omega
    const period = (2 * Math.PI) / field.waveOmega;
    const samples = 120;
    const dt = period / samples;
    let sumRadialRing = 0;
    let sumFocusX = 0;
    let sumFocusY = 0;

    for (let s = 0; s < samples; s += 1) {
      stepDots(field, dt, undefined, interaction);
      // For ringDot at (Fx + R, Fy), radial unit vector away from focus is (+1, 0)
      sumRadialRing += field.offsetX[ringDotIdx];
      sumFocusX += field.offsetX[focusDotIdx];
      sumFocusY += field.offsetY[focusDotIdx];
    }

    const avgRadialRing = sumRadialRing / samples;
    const avgFocusPull = Math.hypot(sumFocusX / samples, sumFocusY / samples);

    expect(Math.abs(avgRadialRing - -pullPx * m)).toBeLessThanOrEqual(0.3);
    expect(avgFocusPull).toBeLessThanOrEqual(1e-3);
  });

  it('(5) keeps |offset| <= WAVE_MAX_AMPLITUDE_PX + pullPx across 2000 seeded random focus/m/steer configurations', () => {
    const field = createDotField({
      width: 360,
      height: 240,
      gap: 48,
      mode: 'grid',
      amplitudePx: 10,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
    });

    const rng = seededRandom(2026);
    const maxAllowed = WAVE_MAX_AMPLITUDE_PX + WAVE_INTERACTION_DEFAULTS.pullPx;

    for (let trial = 0; trial < 2000; trial += 1) {
      const angle = rng() * 2 * Math.PI;
      const interaction: WaveInteraction = {
        focusX: (rng() - 0.2) * 500,
        focusY: (rng() - 0.2) * 350,
        engagement: rng(),
        steerX: Math.cos(angle),
        steerY: Math.sin(angle),
      };
      stepDots(field, rng() * 0.1, undefined, interaction);

      for (let i = 0; i < field.count; i += 1) {
        const mag = Math.hypot(field.offsetX[i], field.offsetY[i]);
        expect(Number.isFinite(mag)).toBe(true);
        expect(mag).toBeLessThanOrEqual(maxAllowed);
      }
    }
  });

  it('normalizes non-unit steering and keeps offsets within the 16 px limit', () => {
    const config = { width: 400, height: 300, gap: 24, mode: 'grid' } as const;
    const field = createDotField(config);
    const reference = createDotField(config);
    const interaction: WaveInteraction = {
      focusX: 200,
      focusY: 150,
      engagement: 0.1,
      steerX: 1,
      steerY: 0,
    };

    for (let frame = 0; frame < 240; frame += 1) {
      stepDots(reference, 1 / 60, undefined, interaction);
      stepDots(field, 1 / 60, undefined, { ...interaction, steerX: 3 });

      expect(field.offsetX).toEqual(reference.offsetX);
      expect(field.offsetY).toEqual(reference.offsetY);
      for (let i = 0; i < field.count; i += 1) {
        expect(Math.hypot(field.offsetX[i], field.offsetY[i])).toBeLessThanOrEqual(16);
      }
    }
  });

  it('(6) anti-jerk: 600 px target jump on engaged follower (dt = 16 ms) bounds per-dot phase change and per-dot offset vector step to <= 3 px/frame', () => {
    const field = createDotField({
      width: 800,
      height: 500,
      gap: 24,
      mode: 'grid',
    });

    const dt = 1 / 60;
    const interactionA: WaveInteraction = {
      focusX: 100,
      focusY: 250,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };

    // 1. Direct 600 px focus jump check (phase slew + offset step)
    for (let s = 0; s < 30; s += 1) {
      stepDots(field, dt, undefined, interactionA);
    }

    const prevPhase = Float32Array.from(field.phase);
    const prevDirectOx = Float32Array.from(field.offsetX);
    const prevDirectOy = Float32Array.from(field.offsetY);

    const interactionB: WaveInteraction = {
      focusX: 700,
      focusY: 250,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: -field.waveDirY,
      steerY: field.waveDirX,
    };
    stepDots(field, dt, undefined, interactionB);

    const maxAllowedStep =
      (field.waveOmega + WAVE_INTERACTION_DEFAULTS.maxPhaseSlewRadPerSec) * dt + 1e-6;

    for (let i = 0; i < field.count; i += 1) {
      const delta = Math.abs(wrapPi(field.phase[i] - prevPhase[i]));
      expect(delta).toBeLessThanOrEqual(maxAllowedStep);
      const offsetDelta = Math.hypot(
        field.offsetX[i] - prevDirectOx[i],
        field.offsetY[i] - prevDirectOy[i],
      );
      expect(Number.isFinite(offsetDelta)).toBe(true);
      expect(offsetDelta).toBeLessThanOrEqual(3);
    }

    // 2. Acceptance Criterion 3: engaged PointerFollower with 600 px target jump at dt = 16 ms (0.016 s)
    for (const kind of ['mouse', 'touch'] as const) {
      const followerField = createDotField({
        width: 800,
        height: 500,
        gap: 24,
        mode: 'grid',
      });
      const follower = createPointerFollower(followerField.waveDirX, followerField.waveDirY);
      const dt16 = 0.016;
      const maxPhaseStep16 =
        (followerField.waveOmega + WAVE_INTERACTION_DEFAULTS.maxPhaseSlewRadPerSec) * dt16 + 1e-6;

      // Engage and settle follower + field at (100, 250)
      setPointerTarget(follower, 100, 250, kind);
      for (let s = 0; s < 120; s += 1) {
        stepPointerFollower(follower, dt16);
        stepDots(followerField, dt16, undefined, follower);
      }
      expect(follower.engagement).toBeGreaterThan(POINTER_FOLLOWER_DEFAULTS.maxEngagement * 0.9);

      // Jump target by 600 px in a single frame and verify every 16 ms frame across the full transition
      setPointerTarget(follower, 700, 250, kind);
      const prevOx = new Float32Array(followerField.count);
      const prevOy = new Float32Array(followerField.count);
      const prevPh = new Float32Array(followerField.count);

      for (let frame = 0; frame < 90; frame += 1) {
        prevOx.set(followerField.offsetX);
        prevOy.set(followerField.offsetY);
        prevPh.set(followerField.phase);

        stepPointerFollower(follower, dt16);
        stepDots(followerField, dt16, undefined, follower);

        for (let i = 0; i < followerField.count; i += 1) {
          const ox = followerField.offsetX[i];
          const oy = followerField.offsetY[i];
          expect(Number.isFinite(ox)).toBe(true);
          expect(Number.isFinite(oy)).toBe(true);

          const offsetStep = Math.hypot(ox - prevOx[i], oy - prevOy[i]);
          expect(offsetStep).toBeLessThanOrEqual(3);

          const phaseStep = Math.abs(wrapPi(followerField.phase[i] - prevPh[i]));
          expect(phaseStep).toBeLessThanOrEqual(maxPhaseStep16);
        }
      }
      expect(follower.focusX).toBeCloseTo(700, 0);
    }
  });

  it('(7) zero lag for slow motion: moving focus 1 px/frame (60 px/s) yields phase error < 1e-3 after 30 frames', () => {
    const field = createDotField({
      width: 600,
      height: 400,
      gap: 24,
      mode: 'grid',
    });

    const dt = 1 / 60;
    const m = POINTER_FOLLOWER_DEFAULTS.maxEngagement;
    let Fx = 250;
    const Fy = 200;

    // Settle at initial focus first
    for (let s = 0; s < 90; s += 1) {
      stepDots(field, dt, undefined, {
        focusX: Fx,
        focusY: Fy,
        engagement: m,
        steerX: field.waveDirX,
        steerY: field.waveDirY,
      });
    }

    // Move focus 1 px/frame for 30 frames (60 px/s)
    for (let frame = 0; frame < 30; frame += 1) {
      Fx += 1;
      stepDots(field, dt, undefined, {
        focusX: Fx,
        focusY: Fy,
        engagement: m,
        steerX: field.waveDirX,
        steerY: field.waveDirY,
      });
    }

    const k = field.waveNumber;
    const eps = WAVE_INTERACTION_DEFAULTS.softeningPx;
    const sx = field.waveDirX;
    const sy = field.waveDirY;
    const a = (1 - m) * k * sx;
    const b = (1 - m) * k * sy;
    const mk = m * k;
    const c0 =
      k * (field.waveDirX * Fx + field.waveDirY * Fy) +
      field.phaseOffset +
      field.wavePhase -
      (1 - m) * k * (sx * Fx + sy * Fy) -
      mk * eps;

    let maxErr = 0;
    for (let i = 0; i < field.count; i += 1) {
      const dx = field.baseX[i] - Fx;
      const dy = field.baseY[i] - Fy;
      const rho = Math.sqrt(dx * dx + dy * dy + eps * eps);
      const target = a * field.baseX[i] + b * field.baseY[i] + mk * rho + c0;
      const err = Math.abs(wrapPi(target - field.phase[i]));
      if (err > maxErr) maxErr = err;
    }

    expect(maxErr).toBeLessThan(1e-3);
  });

  it('(8) returns to phaseSettled === true and exact closed-form planar offsets after m -> 0 and steer -> waveDir', () => {
    const config = {
      width: 480,
      height: 320,
      gap: 24,
      mode: 'grid' as const,
    };
    const field = createDotField(config);
    const reference = createDotField(config);
    const dt = 1 / 60;

    // Engage strongly with rotated steer
    for (let s = 0; s < 30; s += 1) {
      stepDots(field, dt, undefined, {
        focusX: 240,
        focusY: 160,
        engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
        steerX: 0,
        steerY: 1,
      });
      stepDots(reference, dt);
    }
    expect(field.phaseSettled).toBe(false);

    // Return m -> 0 and steer -> waveDir
    const idleInteraction: WaveInteraction = {
      focusX: 240,
      focusY: 160,
      engagement: 0,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };
    for (let s = 0; s < 90; s += 1) {
      stepDots(field, dt, undefined, idleInteraction);
      stepDots(reference, dt);
    }

    expect(field.phaseSettled).toBe(true);
    expect(field.offsetX).toEqual(reference.offsetX);
    expect(field.offsetY).toEqual(reference.offsetY);
  });

  it.each([false, true])('(9) zero dt preserves the wave state with prior engagement = %s', (engaged) => {
    const field = createDotField({
      width: 400,
      height: 300,
      gap: 24,
      mode: 'grid',
    });

    const interactionA: WaveInteraction = {
      focusX: 200,
      focusY: 150,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };
    if (engaged) stepDots(field, 1 / 60, undefined, interactionA);
    expect(field.phaseSettled).toBe(!engaged);

    const snapshotPhase = field.phase.slice();
    const snapshotWavePhase = field.wavePhase;
    const snapshotOffsetX = field.offsetX.slice();
    const snapshotOffsetY = field.offsetY.slice();

    // Step with dt = 0 and a completely different focus
    stepDots(field, 0, undefined, {
      focusX: 50,
      focusY: 250,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: 1,
      steerY: 0,
    });

    expect(field.phase).toEqual(snapshotPhase);
    expect(field.phaseSettled).toBe(!engaged);
    expect(field.wavePhase).toBe(snapshotWavePhase);
    expect(field.offsetX).toEqual(snapshotOffsetX);
    expect(field.offsetY).toEqual(snapshotOffsetY);
  });

  it('(10) sanitizes NaN and Infinity in interaction without producing NaN in offsets or phases', () => {
    const field = createDotField({
      width: 400,
      height: 300,
      gap: 24,
      mode: 'grid',
    });

    const badInteractions: WaveInteraction[] = [
      {
        focusX: Number.NaN,
        focusY: 100,
        engagement: 0.8,
        steerX: 1,
        steerY: 0,
      },
      {
        focusX: 100,
        focusY: Number.POSITIVE_INFINITY,
        engagement: 0.8,
        steerX: 1,
        steerY: 0,
      },
      {
        focusX: 200,
        focusY: 150,
        engagement: Number.NaN,
        steerX: Number.NaN,
        steerY: Number.NEGATIVE_INFINITY,
      },
      {
        focusX: 200,
        focusY: 150,
        engagement: Number.POSITIVE_INFINITY,
        steerX: 0,
        steerY: 0,
      },
    ];

    for (const bad of badInteractions) {
      stepDots(field, 1 / 60, undefined, bad);
      for (let i = 0; i < field.count; i += 1) {
        expect(Number.isFinite(field.offsetX[i])).toBe(true);
        expect(Number.isFinite(field.offsetY[i])).toBe(true);
        expect(Number.isFinite(field.phase[i])).toBe(true);
      }
    }
  });

  it('(11) never invokes rng during interactive wave stepping', () => {
    const rngSpy = vi.fn(() => 0.5);
    const field = createDotField(
      {
        width: 400,
        height: 300,
        gap: 24,
        mode: 'grid',
      },
      rngSpy,
    );

    const interaction: WaveInteraction = {
      focusX: 200,
      focusY: 150,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: 0.6,
      steerY: -0.8,
    };

    for (let s = 0; s < 20; s += 1) {
      stepDots(field, 1 / 60, rngSpy, interaction);
    }
    for (let s = 0; s < 60; s += 1) {
      stepDots(field, 1 / 60, rngSpy, {
        ...interaction,
        engagement: 0,
        steerX: field.waveDirX,
        steerY: field.waveDirY,
      });
    }

    expect(rngSpy).not.toHaveBeenCalled();
  });

  it('(12) performance & math budget: calls at most 1 Math.sin and 1 Math.sqrt per dot in interactive path and steps 4000 dots well within the frame budget', () => {
    const field = createDotField({
      width: 1920,
      height: 1080,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 2,
    });
    expect(field.count).toBeGreaterThan(2000);
    expect(field.count).toBeLessThanOrEqual(MAX_DOTS);

    const interaction: WaveInteraction = {
      focusX: 960,
      focusY: 540,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: 0.6,
      steerY: -0.8,
    };

    // Enter interactive path so phaseSettled becomes false
    stepDots(field, 1 / 60, undefined, interaction);
    expect(field.phaseSettled).toBe(false);

    // Spy on Math.sin and Math.sqrt for both stationary and 600 px jump interactive frames
    const sinSpy = vi.spyOn(Math, 'sin');
    const sqrtSpy = vi.spyOn(Math, 'sqrt');
    try {
      stepDots(field, 1 / 60, undefined, interaction);
      expect(sinSpy.mock.calls.length).toBeLessThanOrEqual(field.count);
      expect(sqrtSpy.mock.calls.length).toBeLessThanOrEqual(field.count);

      sinSpy.mockClear();
      sqrtSpy.mockClear();
      stepDots(field, 1 / 60, undefined, { ...interaction, focusX: 1560 });
      expect(sinSpy.mock.calls.length).toBeLessThanOrEqual(field.count);
      expect(sqrtSpy.mock.calls.length).toBeLessThanOrEqual(field.count);
    } finally {
      sinSpy.mockRestore();
      sqrtSpy.mockRestore();
    }

    // Benchmark 120 interactive frames on full desktop grids (DPR 1 & 2) and mobile grid (390x844, DPR 2)
    const frames = 120;
    const t0 = performance.now();
    for (let f = 0; f < frames; f += 1) {
      stepDots(field, 1 / 60, undefined, interaction);
    }
    const avgDesktopDpr2Ms = (performance.now() - t0) / frames;
    expect(avgDesktopDpr2Ms).toBeLessThan(1.5);

    const desktopDpr1 = createDotField({
      width: 1920,
      height: 1080,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 1,
    });
    const tDesktop1 = performance.now();
    for (let f = 0; f < frames; f += 1) {
      stepDots(desktopDpr1, 1 / 60, undefined, interaction);
    }
    expect((performance.now() - tDesktop1) / frames).toBeLessThan(1.5);

    const mobileField = createDotField({
      width: 390,
      height: 844,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 2,
    });
    const mobileInteraction: WaveInteraction = {
      focusX: 195,
      focusY: 422,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: 0.6,
      steerY: -0.8,
    };
    const tMobile = performance.now();
    for (let f = 0; f < frames; f += 1) {
      stepDots(mobileField, 1 / 60, undefined, mobileInteraction);
    }
    const avgMobileMs = (performance.now() - tMobile) / frames;
    // Even with 4x CPU slowdown, 4 * avgMobileMs stays well below the 2 ms mobile budget
    expect(avgMobileMs * 4).toBeLessThan(2);
  });

  it('(13) transferDotFieldState preserves interactive phases with zero jump on identical 1920x1080 rebuild and < 0.3 px offset shift on DPR 1->2 or resize', () => {
    const baseConfig = {
      width: 1920,
      height: 1080,
      gap: 24,
      mode: 'grid' as const,
      devicePixelRatio: 1,
      ...DEFAULT_WAVE,
    };
    const field = createDotField(baseConfig);
    const interaction: WaveInteraction = {
      focusX: 820,
      focusY: 460,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: 0.5,
      steerY: -Math.sqrt(0.75),
    };

    for (let s = 0; s < 45; s += 1) {
      stepDots(field, 1 / 60, undefined, interaction);
    }

    // 1. Rebuild with identical 1920x1080 geometry and dt = 0 -> zero offset jump (was 15.49 px without transfer)
    const sameGrid = createDotField(baseConfig);
    transferDotFieldState(field, sameGrid, interaction);
    stepDots(sameGrid, 0, undefined, interaction);

    let maxSameJumpPx = 0;
    for (let i = 0; i < field.count; i += 1) {
      const jump = Math.hypot(
        sameGrid.offsetX[i] - field.offsetX[i],
        sameGrid.offsetY[i] - field.offsetY[i],
      );
      if (jump > maxSameJumpPx) maxSameJumpPx = jump;
    }
    expect(maxSameJumpPx).toBeLessThanOrEqual(1e-3);

    // 2. Rebuild with DPR changed from 1 to 2 -> sub-pixel continuity across all dots
    const dpr2Grid = createDotField({ ...baseConfig, devicePixelRatio: 2 });
    expect(dpr2Grid.count).toBe(field.count);
    transferDotFieldState(field, dpr2Grid, interaction);
    stepDots(dpr2Grid, 0, undefined, interaction);

    let maxDprJumpPx = 0;
    for (let i = 0; i < field.count; i += 1) {
      const jump = Math.hypot(
        dpr2Grid.offsetX[i] - field.offsetX[i],
        dpr2Grid.offsetY[i] - field.offsetY[i],
      );
      if (jump > maxDprJumpPx) maxDprJumpPx = jump;
    }
    expect(maxDprJumpPx).toBeLessThanOrEqual(0.3);

    // 3. Combined fast-motion + DPR 1->2 rebuild: 600 px target jump on engaged follower (mouse & touch)
    for (const kind of ['mouse', 'touch'] as const) {
      const prodConfig = {
        width: 1920,
        height: 1080,
        gap: 24,
        mode: 'grid' as const,
        devicePixelRatio: 1,
        ...DEFAULT_WAVE,
      };
      const prodField = createDotField(prodConfig);
      const follower = createPointerFollower(prodField.waveDirX, prodField.waveDirY);
      const dt16 = 0.016;

      setPointerTarget(follower, 400, 540, kind);
      for (let s = 0; s < 90; s += 1) {
        stepPointerFollower(follower, dt16);
        stepDots(prodField, dt16, undefined, follower);
      }

      // Jump target by 600 px and step 3 frames so the offset rate limiter is actively clamping
      setPointerTarget(follower, 1000, 540, kind);
      for (let f = 0; f < 3; f += 1) {
        stepPointerFollower(follower, dt16);
        stepDots(prodField, dt16, undefined, follower);
      }

      // Rebuild at DPR 2 with dt = 0 (exact syncSize() sequence) -> zero offset jump (was up to 17.64 px)
      const rebuiltDpr2 = createDotField({ ...prodConfig, devicePixelRatio: 2 });
      transferDotFieldState(prodField, rebuiltDpr2, follower);
      stepDots(rebuiltDpr2, 0, undefined, follower);

      let maxFastDprJump = 0;
      for (let i = 0; i < prodField.count; i += 1) {
        const jump = Math.hypot(
          rebuiltDpr2.offsetX[i] - prodField.offsetX[i],
          rebuiltDpr2.offsetY[i] - prodField.offsetY[i],
        );
        if (jump > maxFastDprJump) maxFastDprJump = jump;
      }
      expect(maxFastDprJump).toBeLessThanOrEqual(1e-3);

      // Subsequent 16 ms frames after rebuild continue respecting <= 3 px/frame per-dot step bound
      const prevOx = new Float32Array(rebuiltDpr2.count);
      const prevOy = new Float32Array(rebuiltDpr2.count);
      for (let f = 0; f < 20; f += 1) {
        prevOx.set(rebuiltDpr2.offsetX);
        prevOy.set(rebuiltDpr2.offsetY);
        stepPointerFollower(follower, dt16);
        stepDots(rebuiltDpr2, dt16, undefined, follower);
        for (let i = 0; i < rebuiltDpr2.count; i += 1) {
          const stepPx = Math.hypot(rebuiltDpr2.offsetX[i] - prevOx[i], rebuiltDpr2.offsetY[i] - prevOy[i]);
          expect(stepPx).toBeLessThanOrEqual(3);
        }
      }

      // Odd-dimensioned grid (1921x1081) where DPR 1->2 shifts baseX/baseY by 0.5 px (bilinear branch)
      const oddConfig = { ...prodConfig, width: 1921, height: 1081 };
      const oddField = createDotField(oddConfig);
      const oddFollower = createPointerFollower(oddField.waveDirX, oddField.waveDirY);
      setPointerTarget(oddFollower, 400, 540, kind);
      for (let s = 0; s < 90; s += 1) {
        stepPointerFollower(oddFollower, dt16);
        stepDots(oddField, dt16, undefined, oddFollower);
      }
      setPointerTarget(oddFollower, 1000, 540, kind);
      for (let f = 0; f < 3; f += 1) {
        stepPointerFollower(oddFollower, dt16);
        stepDots(oddField, dt16, undefined, oddFollower);
      }
      const oddDpr2 = createDotField({ ...oddConfig, devicePixelRatio: 2 });
      transferDotFieldState(oddField, oddDpr2, oddFollower);
      stepDots(oddDpr2, 0, undefined, oddFollower);
      let maxOddJump = 0;
      for (let i = 0; i < oddField.count; i += 1) {
        const jump = Math.hypot(
          oddDpr2.offsetX[i] - oddField.offsetX[i],
          oddDpr2.offsetY[i] - oddField.offsetY[i],
        );
        if (jump > maxOddJump) maxOddJump = jump;
      }
      expect(maxOddJump).toBeLessThanOrEqual(0.35);
    }
  });
});

describe('waveElevation (normalized fold height modulation)', () => {
  it('computes 0 at trough, WAVE_ELEVATION_NEUTRAL (0.5) at zero-crossing, and 1 at crest on a planar wave and scales symmetrically around 0.5 for sub-default amplitudes', () => {
    expect(WAVE_ELEVATION_NEUTRAL).toBe(0.5);

    const baseGrid = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: 0,
    });

    expect(baseGrid.waveElevation).toBeInstanceOf(Float32Array);
    expect(baseGrid.waveElevation.length).toBe(baseGrid.count);

    // Phase of dot 0 when phaseOffset = 0 is baseSpatial0 = kx * baseX[0] + ky * baseY[0]
    const baseSpatial0 = baseGrid.spatialPhase[0]!;

    const troughField = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: -Math.PI / 2 - baseSpatial0,
    });
    const zeroCrossingField = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: -baseSpatial0,
    });
    const crestField = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: Math.PI / 2 - baseSpatial0,
    });

    expect(troughField.waveElevation[0]).toBeCloseTo(0, 5);
    expect(zeroCrossingField.waveElevation[0]).toBeCloseTo(WAVE_ELEVATION_NEUTRAL, 5);
    expect(crestField.waveElevation[0]).toBeCloseTo(1, 5);

    // Closed-form agreement across all dots and steps
    for (let step = 0; step < 15; step += 1) {
      stepDots(baseGrid, 0.04);
      for (let i = 0; i < baseGrid.count; i += 1) {
        const expected =
          WAVE_ELEVATION_NEUTRAL + 0.5 * Math.sin(baseGrid.spatialPhase[i]! + baseGrid.wavePhase);
        expect(baseGrid.waveElevation[i]).toBeGreaterThanOrEqual(0);
        expect(baseGrid.waveElevation[i]).toBeLessThanOrEqual(1);
        expect(baseGrid.waveElevation[i]).toBeCloseTo(expected, 5);
      }
    }

    // Sub-default amplitude (4 px = 0.5 * DEFAULT_WAVE.amplitudePx) scales symmetrically around 0.5: trough 0.25, zero 0.5, crest 0.75
    const halfAmpTrough = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx * 0.5,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: -Math.PI / 2 - baseSpatial0,
    });
    const halfAmpZero = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx * 0.5,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: -baseSpatial0,
    });
    const halfAmpCrest = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx * 0.5,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: Math.PI / 2 - baseSpatial0,
    });
    expect(halfAmpTrough.waveElevation[0]).toBeCloseTo(0.25, 5);
    expect(halfAmpZero.waveElevation[0]).toBeCloseTo(WAVE_ELEVATION_NEUTRAL, 5);
    expect(halfAmpCrest.waveElevation[0]).toBeCloseTo(0.75, 5);

    // Above-default amplitude (10 px) clamps crest elevation cleanly to 1 and trough to 0
    const maxAmpCrest = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: WAVE_MAX_AMPLITUDE_PX,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: Math.PI / 2 - baseSpatial0,
    });
    const maxAmpTrough = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: WAVE_MAX_AMPLITUDE_PX,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
      phaseOffset: -Math.PI / 2 - baseSpatial0,
    });
    expect(maxAmpCrest.waveElevation[0]).toBeCloseTo(1, 5);
    expect(maxAmpTrough.waveElevation[0]).toBeCloseTo(0, 5);
  });

  it('fills waveElevation with WAVE_ELEVATION_NEUTRAL (0.5) when amplitudePx is 0 or mode is "jitter" across creation, stepping, and transferDotFieldState (QA 4)', () => {
    const zeroAmpField = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      amplitudePx: 0,
    });
    expect(zeroAmpField.waveElevation).toBeInstanceOf(Float32Array);
    expect(zeroAmpField.waveElevation.length).toBe(zeroAmpField.count);
    for (let i = 0; i < zeroAmpField.count; i += 1) {
      expect(zeroAmpField.waveElevation[i]).toBe(WAVE_ELEVATION_NEUTRAL);
    }

    // Remains WAVE_ELEVATION_NEUTRAL (0.5) on both planar and interactive steps when amplitudePx === 0
    stepDots(zeroAmpField, 0.05);
    const activeInteraction: WaveInteraction = {
      focusX: 160,
      focusY: 120,
      engagement: 0.9,
      steerX: 0,
      steerY: 1,
    };
    stepDots(zeroAmpField, 0.05, undefined, activeInteraction);
    for (let i = 0; i < zeroAmpField.count; i += 1) {
      expect(zeroAmpField.waveElevation[i]).toBe(WAVE_ELEVATION_NEUTRAL);
    }

    // Remains WAVE_ELEVATION_NEUTRAL across transferDotFieldState (unsettled interactive rebuild with A === 0)
    const rebuiltZeroAmp = createDotField({
      width: 320,
      height: 240,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 2,
      amplitudePx: 0,
    });
    transferDotFieldState(zeroAmpField, rebuiltZeroAmp, activeInteraction);
    for (let i = 0; i < rebuiltZeroAmp.count; i += 1) {
      expect(rebuiltZeroAmp.waveElevation[i]).toBe(WAVE_ELEVATION_NEUTRAL);
    }

    // Jitter mode initializes and maintains waveElevation === WAVE_ELEVATION_NEUTRAL without extra rng calls
    const jitterField = createDotField({ width: 240, height: 180, gap: 24, mode: 'jitter' }, seededRandom(11));
    expect(jitterField.waveElevation).toBeInstanceOf(Float32Array);
    expect(jitterField.waveElevation.length).toBe(jitterField.count);
    for (let i = 0; i < jitterField.count; i += 1) {
      expect(jitterField.waveElevation[i]).toBe(WAVE_ELEVATION_NEUTRAL);
    }
    stepDots(jitterField, 0.05, seededRandom(12));
    for (let i = 0; i < jitterField.count; i += 1) {
      expect(jitterField.waveElevation[i]).toBe(WAVE_ELEVATION_NEUTRAL);
    }
  });

  it('applies neutral-centered lens swell, bounds per-frame anti-jerk elevation step on 600 px jump, and settles seamlessly at m = 0', () => {
    const field = createDotField({
      width: 800,
      height: 500,
      gap: 24,
      mode: 'grid',
      amplitudePx: DEFAULT_WAVE.amplitudePx,
      wavelengthPx: 280,
      speedRadPerSec: 1.5,
      directionDeg: 35,
    });

    // 1. Neutral-centered lens swell: compare dots across the grid against closed-form clamp01(0.5 + 0.5 * sin * swellBoost)
    const centerIdx = Math.floor(field.count / 2);
    const Fx = field.baseX[centerIdx]!;
    const Fy = field.baseY[centerIdx]!;
    const interaction: WaveInteraction = {
      focusX: Fx,
      focusY: Fy,
      engagement: 1,
      steerX: field.waveDirX,
      steerY: field.waveDirY,
    };

    for (let s = 0; s < 90; s += 1) {
      stepDots(field, 1 / 60, undefined, interaction);
    }

    const R2 = WAVE_INTERACTION_DEFAULTS.lensRadiusPx * WAVE_INTERACTION_DEFAULTS.lensRadiusPx;
    const swell = WAVE_INTERACTION_DEFAULTS.amplitudeSwell;
    for (let i = 0; i < field.count; i += 1) {
      const dx = field.baseX[i]! - Fx;
      const dy = field.baseY[i]! - Fy;
      const sinVal = Math.sin(field.phase[i]!);
      const swellBoost = Math.min(
        WAVE_MAX_AMPLITUDE_PX / DEFAULT_WAVE.amplitudePx,
        1 + (swell * R2) / (dx * dx + dy * dy + R2),
      );
      const expectedElev = Math.max(
        0,
        Math.min(1, WAVE_ELEVATION_NEUTRAL + 0.5 * sinVal * swellBoost),
      );
      expect(field.waveElevation[i]).toBeCloseTo(expectedElev, 4);
    }

    // At focus (d = 0), zero-crossing (sin = 0) stays at neutral 0.5, while mid-slope trough (sin = -0.5) deepens by (1 + swell)
    field.phase[centerIdx] = -field.waveOmega * 0.001;
    field.wavePhase =
      -field.phaseOffset -
      field.waveNumber * (field.waveDirX * Fx + field.waveDirY * Fy) -
      field.waveOmega * 0.001;
    stepDots(field, 0.001, undefined, interaction);
    expect(Math.sin(field.phase[centerIdx]!)).toBeCloseTo(0, 3);
    expect(field.waveElevation[centerIdx]).toBeCloseTo(WAVE_ELEVATION_NEUTRAL, 3);

    const focusSwellBoost = Math.min(
      WAVE_MAX_AMPLITUDE_PX / DEFAULT_WAVE.amplitudePx,
      1 + swell,
    );
    field.phase[centerIdx] = -Math.PI / 6 - field.waveOmega * 0.001;
    field.wavePhase =
      -Math.PI / 6 -
      field.phaseOffset -
      field.waveNumber * (field.waveDirX * Fx + field.waveDirY * Fy) -
      field.waveOmega * 0.001;
    stepDots(field, 0.001, undefined, interaction);
    expect(Math.sin(field.phase[centerIdx]!)).toBeCloseTo(-0.5, 3);
    expect(field.waveElevation[centerIdx]).toBeCloseTo(
      WAVE_ELEVATION_NEUTRAL - 0.25 * focusSwellBoost,
      3,
    );

    // 2. Anti-jerk smoothness on 600 px jump with engaged PointerFollower (dt = 16 ms)
    const followerField = createDotField({
      width: 800,
      height: 500,
      gap: 24,
      mode: 'grid',
    });
    const follower = createPointerFollower(followerField.waveDirX, followerField.waveDirY);
    const dt16 = 0.016;
    setPointerTarget(follower, 100, 250, 'mouse');
    for (let s = 0; s < 120; s += 1) {
      stepPointerFollower(follower, dt16);
      stepDots(followerField, dt16, undefined, follower);
    }

    setPointerTarget(follower, 700, 250, 'mouse');
    const prevElev = new Float32Array(followerField.count);
    for (let f = 0; f < 90; f += 1) {
      prevElev.set(followerField.waveElevation);
      stepPointerFollower(follower, dt16);
      stepDots(followerField, dt16, undefined, follower);

      for (let i = 0; i < followerField.count; i += 1) {
        const elev = followerField.waveElevation[i]!;
        expect(Number.isFinite(elev)).toBe(true);
        expect(elev).toBeGreaterThanOrEqual(0);
        expect(elev).toBeLessThanOrEqual(1);
        // Bounded by phase slew + smooth swell motion
        expect(Math.abs(elev - prevElev[i]!)).toBeLessThanOrEqual(0.12);
      }
    }

    // 3. Seamless transition across phaseSettled boundary when engagement decays to 0
    const refPlanar = createDotField({ width: 480, height: 320, gap: 24, mode: 'grid' });
    const decayField = createDotField({ width: 480, height: 320, gap: 24, mode: 'grid' });
    const dt = 1 / 60;
    for (let s = 0; s < 25; s += 1) {
      stepDots(decayField, dt, undefined, {
        focusX: 240,
        focusY: 160,
        engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
        steerX: 0,
        steerY: 1,
      });
      stepDots(refPlanar, dt);
    }
    expect(decayField.phaseSettled).toBe(false);

    const idle: WaveInteraction = {
      focusX: 240,
      focusY: 160,
      engagement: 0,
      steerX: decayField.waveDirX,
      steerY: decayField.waveDirY,
    };
    for (let s = 0; s < 90; s += 1) {
      stepDots(decayField, dt, undefined, idle);
      stepDots(refPlanar, dt);
    }
    expect(decayField.phaseSettled).toBe(true);
    expect(decayField.waveElevation).toEqual(refPlanar.waveElevation);
  });

  it('preserves waveElevation continuity across transferDotFieldState for both settled and active interactive fields', () => {
    const config = {
      width: 1920,
      height: 1080,
      gap: 24,
      mode: 'grid' as const,
      devicePixelRatio: 1,
      ...DEFAULT_WAVE,
    };

    // 1. Settled planar wave rebuild (dt = 0)
    const settledPrev = createDotField(config);
    for (let s = 0; s < 20; s += 1) {
      stepDots(settledPrev, 1 / 60);
    }
    expect(settledPrev.phaseSettled).toBe(true);

    const settledNext = createDotField({ ...config, devicePixelRatio: 2 });
    transferDotFieldState(settledPrev, settledNext, null);
    stepDots(settledNext, 0);
    for (let i = 0; i < settledPrev.count; i += 1) {
      expect(Math.abs(settledNext.waveElevation[i]! - settledPrev.waveElevation[i]!)).toBeLessThanOrEqual(1e-5);
    }

    // 2. Unsettled fast-moving interactive wave rebuild (same geometry & DPR 1 -> 2, plus odd-sized bilinear resize)
    const activePrev = createDotField(config);
    const follower = createPointerFollower(activePrev.waveDirX, activePrev.waveDirY);
    const dt16 = 0.016;
    setPointerTarget(follower, 400, 540, 'mouse');
    for (let s = 0; s < 90; s += 1) {
      stepPointerFollower(follower, dt16);
      stepDots(activePrev, dt16, undefined, follower);
    }
    setPointerTarget(follower, 1000, 540, 'mouse');
    for (let f = 0; f < 3; f += 1) {
      stepPointerFollower(follower, dt16);
      stepDots(activePrev, dt16, undefined, follower);
    }
    expect(activePrev.phaseSettled).toBe(false);

    const activeDpr2 = createDotField({ ...config, devicePixelRatio: 2 });
    transferDotFieldState(activePrev, activeDpr2, follower);
    stepDots(activeDpr2, 0, undefined, follower);

    let maxSameElevDiff = 0;
    for (let i = 0; i < activePrev.count; i += 1) {
      const diff = Math.abs(activeDpr2.waveElevation[i]! - activePrev.waveElevation[i]!);
      if (diff > maxSameElevDiff) maxSameElevDiff = diff;
    }
    expect(maxSameElevDiff).toBeLessThanOrEqual(1e-5);

    // Odd-dimensioned 1921x1081 DPR 1 -> 2 bilinear interpolation branch
    const oddConfig = { ...config, width: 1921, height: 1081 };
    const oddPrev = createDotField(oddConfig);
    for (let s = 0; s < 40; s += 1) {
      stepDots(oddPrev, dt16, undefined, follower);
    }
    const oddDpr2 = createDotField({ ...oddConfig, devicePixelRatio: 2 });
    transferDotFieldState(oddPrev, oddDpr2, follower);
    stepDots(oddDpr2, 0, undefined, follower);

    let maxOddElevDiff = 0;
    for (let i = 0; i < oddPrev.count; i += 1) {
      const diff = Math.abs(oddDpr2.waveElevation[i]! - oddPrev.waveElevation[i]!);
      if (diff > maxOddElevDiff) maxOddElevDiff = diff;
    }
    expect(maxOddElevDiff).toBeLessThanOrEqual(0.02);
  });
});

describe('local dot bulge mode', () => {
  it('deforms dots strictly within lensRadiusPx relative to a control planar wave without accumulating offsets', () => {
    const config = {
      width: 800,
      height: 480,
      gap: 24,
      mode: 'grid' as const,
      devicePixelRatio: 1,
      ...DEFAULT_WAVE,
    };
    const bulgeField = createDotField(config, seededRandom(77));
    const controlField = createDotField(config, seededRandom(77));
    const focusX = 400;
    const focusY = 240;
    const interaction: WaveInteraction = {
      focusX,
      focusY,
      engagement: POINTER_FOLLOWER_DEFAULTS.maxEngagement,
      steerX: bulgeField.waveDirX,
      steerY: bulgeField.waveDirY,
    };

    const dt = 1 / 60;
    for (let f = 0; f < 30; f += 1) {
      stepDots(bulgeField, dt, undefined, interaction, 'bulge');
      stepDots(controlField, dt);
    }

    const radius = LOCAL_DOT_BULGE_DEFAULTS.lensRadiusPx;
    let insideCount = 0;
    let insideDeformed = 0;
    let outsideCount = 0;
    let radialDotProductSum = 0;
    let maxOffsetMag = 0;

    for (let i = 0; i < bulgeField.count; i += 1) {
      const dx = bulgeField.baseX[i]! - focusX;
      const dy = bulgeField.baseY[i]! - focusY;
      const dist = Math.hypot(dx, dy);
      const diffX = bulgeField.offsetX[i]! - controlField.offsetX[i]!;
      const diffY = bulgeField.offsetY[i]! - controlField.offsetY[i]!;
      const diffMag = Math.hypot(diffX, diffY);

      expect(bulgeField.waveElevation[i]!).toBeGreaterThanOrEqual(0);
      expect(bulgeField.waveElevation[i]!).toBeLessThanOrEqual(1);

      const offsetMag = Math.hypot(bulgeField.offsetX[i]!, bulgeField.offsetY[i]!);
      if (offsetMag > maxOffsetMag) maxOffsetMag = offsetMag;

      if (dist >= radius) {
        outsideCount += 1;
        expect(bulgeField.offsetX[i]).toBe(controlField.offsetX[i]);
        expect(bulgeField.offsetY[i]).toBe(controlField.offsetY[i]);
        expect(bulgeField.waveElevation[i]).toBe(controlField.waveElevation[i]);
      } else {
        insideCount += 1;
        if (diffMag > 0.1) {
          insideDeformed += 1;
        }
        if (dist > 1) {
          radialDotProductSum += (diffX * dx + diffY * dy) / dist;
        }
      }
    }

    expect(outsideCount).toBeGreaterThan(50);
    expect(insideCount).toBeGreaterThan(30);
    expect(insideDeformed).toBeGreaterThan(20);
    // Net radial deformation is outward (convex bulge)
    expect(radialDotProductSum).toBeGreaterThan(0);
    // Offsets do not accumulate across 30 frames
    expect(maxOffsetMag).toBeLessThanOrEqual(
      DEFAULT_WAVE.amplitudePx * (1 + LOCAL_DOT_BULGE_DEFAULTS.amplitudeSwell) +
        LOCAL_DOT_BULGE_DEFAULTS.pullPx +
        0.05,
    );
  });

  it('returns cleanly to the control planar wave after pointer release and preserves default wave mode', () => {
    const config = {
      width: 640,
      height: 360,
      gap: 24,
      mode: 'grid' as const,
      devicePixelRatio: 1,
      ...DEFAULT_WAVE,
    };
    const bulgeField = createDotField(config, seededRandom(19));
    const controlField = createDotField(config, seededRandom(19));
    const waveModeField = createDotField(config, seededRandom(19));

    const follower = createPointerFollower(bulgeField.waveDirX, bulgeField.waveDirY);
    setPointerTarget(follower, 320, 180, 'mouse');

    const dt = 0.02;
    for (let f = 0; f < 40; f += 1) {
      stepPointerFollower(follower, dt);
      stepDots(bulgeField, dt, undefined, follower, 'bulge');
      stepDots(controlField, dt);
      stepDots(waveModeField, dt, undefined, follower);
    }

    // Default wave mode still uses phase-steered interactive wave (phaseSettled becomes false)
    expect(waveModeField.phaseSettled).toBe(false);
    // Bulge mode keeps planar phase settled so release returns immediately without phase drift
    expect(bulgeField.phaseSettled).toBe(true);

    releasePointer(follower);
    const releaseSteps = Math.ceil((10 * POINTER_FOLLOWER_DEFAULTS.releaseTauMs) / (dt * 1000));
    for (let f = 0; f < releaseSteps; f += 1) {
      stepPointerFollower(follower, dt);
      stepDots(bulgeField, dt, undefined, follower, 'bulge');
      stepDots(controlField, dt);
    }

    expect(follower.engagement).toBe(0);
    expect(bulgeField.offsetX).toEqual(controlField.offsetX);
    expect(bulgeField.offsetY).toEqual(controlField.offsetY);
    expect(bulgeField.waveElevation).toEqual(controlField.waveElevation);
  });
});
