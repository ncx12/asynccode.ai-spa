export const MAX_DOTS = 4000;
export const MICRO_MOTION_MAX_PX = 6;
export const PULSE_POOL_SIZE = 8;
export const PARALLAX_PX_PER_DEG = 1.5;
export const PULSE_ALPHA_BOOST = 0.4;
export const PULSE_RADIUS_BOOST_PX = 0.5;
export const WAVE_MAX_AMPLITUDE_PX = 10;

export type DotFieldMode = 'jitter' | 'grid';

export const DEFAULT_WAVE = {
  amplitudePx: 8,
  wavelengthPx: 280,
  speedRadPerSec: 1.5,
  directionDeg: 35,
  phaseOffset: 0,
} as const;

export const WAVE_DEFAULTS = DEFAULT_WAVE;

export interface WaveInteraction {
  focusX: number;
  focusY: number;
  engagement: number;
  steerX: number;
  steerY: number;
}

export const WAVE_INTERACTION_DEFAULTS = Object.freeze({
  lensRadiusPx: 140,
  pullPx: 6,
  amplitudeSwell: 0.25,
  maxPhaseSlewRadPerSec: 6,
  softeningPx: 12,
  settleEpsilonRad: 1e-4,
});

export interface DotFieldConfig {
  width: number;
  height: number;
  gap: number;
  jitter?: number;
  mode?: DotFieldMode;
  devicePixelRatio?: number;
  amplitudePx?: number;
  wavelengthPx?: number;
  speedRadPerSec?: number;
  directionDeg?: number;
  phaseOffset?: number;
}

export interface DotField {
  count: number;
  baseX: Float32Array;
  baseY: Float32Array;
  offsetX: Float32Array;
  offsetY: Float32Array;
  velocityX: Float32Array;
  velocityY: Float32Array;
  tau: Float32Array;
  normalCache: Float32Array;
  mode: DotFieldMode;
  spatialPhase: Float32Array;
  wavePhase: number;
  waveAmplitude: number;
  waveOmega: number;
  waveDirX: number;
  waveDirY: number;
  phase: Float32Array;
  phaseSettled: boolean;
  waveNumber: number;
  phaseOffset: number;
}

export interface PulsePool {
  count: number;
  age: Float32Array;
  duration: Float32Array;
  dotIndex: Int32Array;
}

export interface DriftConfig {
  amplitude: number;
  period: number;
  phase: number;
}

const DEFAULT_EVENT_RATE = 1.2;
const MAX_DT_SECONDS = 0.1;
const MAX_OFFSET_SPEED_PX_PER_SEC = 175;
const TAU_MIN_SECONDS = 1.5;
const TAU_MAX_SECONDS = 4;
const TWO_PI = 2 * Math.PI;

interface SanitizedInteraction {
  m: number;
  sx: number;
  sy: number;
  fx: number;
  fy: number;
  idle: boolean;
}

const SANITIZED_INTERACTION_SCRATCH: SanitizedInteraction = {
  m: 0,
  sx: 1,
  sy: 0,
  fx: 0,
  fy: 0,
  idle: true,
};

function sanitizeInteraction(
  field: Readonly<DotField>,
  interaction: Readonly<WaveInteraction> | null | undefined,
  out: SanitizedInteraction,
): void {
  const dir0x = field.waveDirX || 0;
  const dir0y = field.waveDirY || 0;

  if (
    !interaction ||
    !Number.isFinite(interaction.focusX) ||
    !Number.isFinite(interaction.focusY)
  ) {
    out.m = 0;
    out.sx = dir0x;
    out.sy = dir0y;
    out.fx = 0;
    out.fy = 0;
    out.idle = true;
    return;
  }

  out.fx = interaction.focusX;
  out.fy = interaction.focusY;
  out.m = Number.isFinite(interaction.engagement)
    ? Math.max(0, Math.min(1, interaction.engagement))
    : 0;

  let sx = dir0x;
  let sy = dir0y;
  if (Number.isFinite(interaction.steerX) && Number.isFinite(interaction.steerY)) {
    const ns = interaction.steerX * interaction.steerX + interaction.steerY * interaction.steerY;
    if (ns >= 1e-12) {
      sx = interaction.steerX;
      sy = interaction.steerY;
    }
  }
  out.sx = sx;
  out.sy = sy;

  const dxs = sx - dir0x;
  const dys = sy - dir0y;
  const steerClose = dxs * dxs + dys * dys < 1e-12;
  out.idle = !(out.m > 0) && steerClose;
}

export function wrapPi(angle: number): number {
  if (!Number.isFinite(angle)) {
    return 0;
  }
  const wrapped = angle - TWO_PI * Math.round(angle / TWO_PI);
  if (wrapped <= -Math.PI) {
    return Math.PI;
  }
  return wrapped || 0;
}

function randomUnit(rng: () => number): number {
  return Math.min(1 - Number.EPSILON, Math.max(Number.EPSILON, rng()));
}

export function clampConfig(config: DotFieldConfig): Required<DotFieldConfig> {
  const gap = Number.isFinite(config.gap) ? Math.max(12, config.gap) : 24;
  const width = Number.isFinite(config.width) ? Math.max(0, config.width) : 0;
  const height = Number.isFinite(config.height) ? Math.max(0, config.height) : 0;
  const jitter = Number.isFinite(config.jitter) ? Math.max(0, Math.min(0.25, config.jitter!)) : 0.25;
  const mode: DotFieldMode = config.mode === 'grid' ? 'grid' : 'jitter';
  const devicePixelRatio = Number.isFinite(config.devicePixelRatio)
    ? Math.max(1, Math.min(2, config.devicePixelRatio!))
    : 1;
  const amplitudePx = Number.isFinite(config.amplitudePx)
    ? Math.max(0, Math.min(WAVE_MAX_AMPLITUDE_PX, config.amplitudePx!))
    : DEFAULT_WAVE.amplitudePx;
  const wavelengthPx = Number.isFinite(config.wavelengthPx)
    ? Math.max(160, Math.min(480, config.wavelengthPx!))
    : DEFAULT_WAVE.wavelengthPx;
  const speedRadPerSec = Number.isFinite(config.speedRadPerSec)
    ? Math.max(0, Math.min(3, config.speedRadPerSec!))
    : DEFAULT_WAVE.speedRadPerSec;
  const directionDeg = Number.isFinite(config.directionDeg)
    ? ((config.directionDeg! % 360) + 360) % 360
    : DEFAULT_WAVE.directionDeg;
  const phaseOffset = Number.isFinite(config.phaseOffset) ? config.phaseOffset! : DEFAULT_WAVE.phaseOffset;

  return {
    width,
    height,
    gap,
    jitter,
    mode,
    devicePixelRatio,
    amplitudePx,
    wavelengthPx,
    speedRadPerSec,
    directionDeg,
    phaseOffset,
  };
}

interface GridLayout {
  gap: number;
  columns: number;
  rows: number;
  count: number;
}

function computeGridLayout(
  width: number,
  height: number,
  initialGap: number,
  marginCells: number,
  snap?: (value: number) => number,
): GridLayout {
  let gap = snap ? snap(initialGap) : initialGap;
  let columns = Math.ceil(width / gap) + marginCells;
  let rows = Math.ceil(height / gap) + marginCells;
  while (columns * rows > MAX_DOTS && width > 0 && height > 0) {
    const ratio = Math.sqrt((columns * rows) / MAX_DOTS);
    const nextGap = Math.max(gap + 1, Math.ceil(gap * ratio));
    gap = snap ? snap(nextGap) : nextGap;
    columns = Math.ceil(width / gap) + marginCells;
    rows = Math.ceil(height / gap) + marginCells;
  }
  const count = Math.min(MAX_DOTS, columns * rows);
  return { gap, columns, rows, count };
}

function applyWave(field: DotField): void {
  const { count, spatialPhase, offsetX, offsetY, wavePhase, waveAmplitude, waveDirX, waveDirY } = field;
  const maxSq = waveAmplitude * waveAmplitude;
  for (let index = 0; index < count; index += 1) {
    const s = waveAmplitude * Math.sin(spatialPhase[index] + wavePhase);
    offsetX[index] = (s * waveDirX) || 0;
    offsetY[index] = (s * waveDirY) || 0;
    const storedX = offsetX[index];
    const storedY = offsetY[index];
    const magSq = storedX * storedX + storedY * storedY;
    if (magSq > maxSq) {
      // Leave a tiny Float32 margin so rounding cannot push the stored vector over waveAmplitude.
      const scale = (waveAmplitude * (1 - 1e-6)) / Math.sqrt(magSq);
      offsetX[index] = (storedX * scale) || 0;
      offsetY[index] = (storedY * scale) || 0;
    }
  }
}


function applyInteractiveWave(
  field: DotField,
  interaction: Readonly<WaveInteraction> | null | undefined,
  dtSeconds: number,
  params: Readonly<typeof WAVE_INTERACTION_DEFAULTS> = WAVE_INTERACTION_DEFAULTS,
): number {
  // Sanitize dt (caller also clamps, keep consistent here)
  const dt = Math.max(0, Math.min(MAX_DT_SECONDS, Number.isFinite(dtSeconds) ? dtSeconds : 0));

  const count = field.count;
  const baseX = field.baseX;
  const baseY = field.baseY;
  const offsetX = field.offsetX;
  const offsetY = field.offsetY;
  const phase = field.phase;

  const k = field.waveNumber || 0;
  const A = field.waveAmplitude || 0;
  const omega = field.waveOmega || 0;
  const dir0x = field.waveDirX || 0;
  const dir0y = field.waveDirY || 0;
  const phi0 = field.phaseOffset || 0;
  const wavePhase = field.wavePhase || 0;

  // Defaults from params
  const R = Math.max(0, params.lensRadiusPx || 0);
  const R2 = R * R;
  const pullPx = Math.max(0, params.pullPx || 0);
  const swell = Math.max(0, params.amplitudeSwell || 0);
  const slew = Math.max(0, params.maxPhaseSlewRadPerSec || 0);
  const eps = Math.max(0, params.softeningPx || 0);

  // Sanitize interaction via shared zero-allocation helper
  sanitizeInteraction(field, interaction, SANITIZED_INTERACTION_SCRATCH);
  const m = SANITIZED_INTERACTION_SCRATCH.m;
  const sx = SANITIZED_INTERACTION_SCRATCH.sx;
  const sy = SANITIZED_INTERACTION_SCRATCH.sy;
  const Fx = SANITIZED_INTERACTION_SCRATCH.fx;
  const Fy = SANITIZED_INTERACTION_SCRATCH.fy;

  // Precompute frame constants
  const oneMinusM = 1 - m;
  const a = oneMinusM * k * sx;
  const b = oneMinusM * k * sy;
  const mk = m * k;
  // c0 = k·(dir0·F) + φ0 + wavePhase − (1−m)·k·(steer·F) − m·k·ε
  const c0 = k * (dir0x * Fx + dir0y * Fy) + phi0 + wavePhase - oneMinusM * k * (sx * Fx + sy * Fy) - mk * eps;

  const maxStep = (omega + slew) * dt;
  const clampOffsetStep = dt > 0;
  const maxOffsetStep = MAX_OFFSET_SPEED_PX_PER_SEC * dt * (1 - 1e-6);
  const maxOffsetStepSq = maxOffsetStep * maxOffsetStep;
  let maxErr = 0;
  let maxOffsetResidualRad = 0;

  // Guarantees |offsetᵢ| = |s·pᵢ + pullᵢ| ≤ ampLocal·1 + pullPx·m ≤ WAVE_MAX_AMPLITUDE_PX + pullPx
  // by triangle inequality (|pᵢ| ≤ 1 and |pullᵢ| = 2·pullPx·m·R·d/(d²+R²) ≤ pullPx·m)
  // without requiring a second per-dot Math.sqrt.
  const safeMaxAmp = WAVE_MAX_AMPLITUDE_PX * (1 - 1e-6);
  const safePullPx = pullPx * (1 - 1e-6);

  for (let i = 0; i < count; i += 1) {
    const dx = baseX[i] - Fx;
    const dy = baseY[i] - Fy;
    const d2 = dx * dx + dy * dy;
    const rho = Math.sqrt(d2 + eps * eps);
    const inv_rho = 1 / (rho || 1); // rho ≥ eps > 0
    const inv = 1 / (d2 + R2 || 1); // shared for swell and pull

    // Target phase and anti-jerk phase slew
    const target = a * baseX[i] + b * baseY[i] + mk * rho + c0;
    const diff = wrapPi(target - phase[i]);
    const step = Math.max(-maxStep, Math.min(maxStep, diff));
    const nextPhase = wrapPi(phase[i] + step);
    phase[i] = nextPhase;
    const err = Math.abs(diff - step);
    if (err > maxErr) maxErr = err;

    // Amplitude with local swell, capped with tiny Float32 margin
    const ampLocal = Math.min(
      safeMaxAmp,
      A * (1 + swell * m * R2 * inv),
    );

    const s = ampLocal * Math.sin(nextPhase);

    // Polarization blends steer with radial towards focus (|p| <= 1)
    const px = oneMinusM * sx + m * dx * inv_rho;
    const py = oneMinusM * sy + m * dy * inv_rho;

    // Static lens pull towards focus (|pull * d| <= safePullPx * m)
    const pull = -2 * safePullPx * m * R * inv;

    let ox = s * px + pull * dx;
    let oy = s * py + pull * dy;

    if (!Number.isFinite(ox)) ox = 0;
    if (!Number.isFinite(oy)) oy = 0;

    if (clampOffsetStep) {
      const prevOx = offsetX[i];
      const prevOy = offsetY[i];
      const dOx = ox - prevOx;
      const dOy = oy - prevOy;
      const dOffSq = dOx * dOx + dOy * dOy;
      if (dOffSq > maxOffsetStepSq) {
        // Euclidean length via octagonal seed + 3 Newton steps (zero Math.sqrt calls)
        const ax = dOx < 0 ? -dOx : dOx;
        const ay = dOy < 0 ? -dOy : dOy;
        const hi = ax > ay ? ax : ay;
        const lo = ax > ay ? ay : ax;
        let len = hi + 0.41421356237309503 * lo;
        len = 0.5 * (len + dOffSq / len);
        len = 0.5 * (len + dOffSq / len);
        len = 0.5 * (len + dOffSq / len);
        const scale = maxOffsetStep / len;
        ox = prevOx + dOx * scale;
        oy = prevOy + dOy * scale;
        const resRad = (len - maxOffsetStep) / WAVE_MAX_AMPLITUDE_PX;
        if (resRad > maxOffsetResidualRad) {
          maxOffsetResidualRad = resRad;
        }
      }
    }

    offsetX[i] = ox || 0;
    offsetY[i] = oy || 0;
  }

  return Math.max(maxErr, maxOffsetResidualRad) || 0;
}


export function createDotField(config: DotFieldConfig, rng: () => number = Math.random): DotField {
  const safe = clampConfig(config);

  if (safe.mode === 'grid') {
    const dpr = safe.devicePixelRatio;
    const snap = (value: number): number => Math.round(value * dpr) / dpr;
    const { gap, columns, rows, count } = computeGridLayout(safe.width, safe.height, safe.gap, 3, snap);

    const baseX = new Float32Array(count);
    const baseY = new Float32Array(count);
    const offsetX = new Float32Array(count);
    const offsetY = new Float32Array(count);
    const velocityX = new Float32Array(count);
    const velocityY = new Float32Array(count);
    const tau = new Float32Array(count);
    tau.fill(TAU_MIN_SECONDS);
    const normalCache = new Float32Array(count);
    const spatialPhase = new Float32Array(count);
    const phase = new Float32Array(count);

    const originX = snap((safe.width - (columns - 1) * gap) / 2) || 0;
    const originY = snap((safe.height - (rows - 1) * gap) / 2) || 0;

    const thetaRad = (safe.directionDeg * Math.PI) / 180;
    const dirX = Math.cos(thetaRad) || 0;
    const dirY = -Math.sin(thetaRad) || 0;
    const waveNumber = TWO_PI / safe.wavelengthPx;
    const kx = waveNumber * dirX;
    const ky = waveNumber * dirY;
    const phaseOffset = (safe.phaseOffset % TWO_PI) || 0;

    let index = 0;
    for (let row = 0; row < rows && index < count; row += 1) {
      const y = originY + row * gap;
      for (let column = 0; column < columns && index < count; column += 1) {
        const x = originX + column * gap;
        baseX[index] = x;
        baseY[index] = y;
        spatialPhase[index] = kx * baseX[index] + ky * baseY[index] + phaseOffset;
        index += 1;
      }
    }

    const field: DotField = {
      count,
      baseX,
      baseY,
      offsetX,
      offsetY,
      velocityX,
      velocityY,
      tau,
      normalCache,
      mode: 'grid',
      spatialPhase,
      wavePhase: 0,
      waveAmplitude: safe.amplitudePx,
      waveOmega: safe.speedRadPerSec,
      waveDirX: dirX,
      waveDirY: dirY,
      phase,
      phaseSettled: true,
      waveNumber,
      phaseOffset,
    };
    applyWave(field);
    return field;
  }

  const { gap, columns, rows, count } = computeGridLayout(safe.width, safe.height, safe.gap, 2);
  const baseX = new Float32Array(count);
  const baseY = new Float32Array(count);
  const offsetX = new Float32Array(count);
  const offsetY = new Float32Array(count);
  const velocityX = new Float32Array(count);
  const velocityY = new Float32Array(count);
  const tau = new Float32Array(count);
  const normalCache = new Float32Array(count);
  let index = 0;

  for (let row = 0; row < rows && index < count; row += 1) {
    for (let column = 0; column < columns && index < count; column += 1) {
      const jitterRange = gap * (safe.jitter ?? 0.25);
      baseX[index] = (column - 1) * gap + (rng() * 2 - 1) * jitterRange;
      baseY[index] = (row - 1) * gap + (rng() * 2 - 1) * jitterRange;
      tau[index] = TAU_MIN_SECONDS + rng() * (TAU_MAX_SECONDS - TAU_MIN_SECONDS);
      index += 1;
    }
  }

  const emptyPhase = new Float32Array(0);
  return {
    count,
    baseX,
    baseY,
    offsetX,
    offsetY,
    velocityX,
    velocityY,
    tau,
    normalCache,
    mode: 'jitter',
    spatialPhase: emptyPhase,
    wavePhase: 0,
    waveAmplitude: 0,
    waveOmega: 0,
    waveDirX: 0,
    waveDirY: 0,
    phase: new Float32Array(0),
    phaseSettled: true,
    waveNumber: 0,
    phaseOffset: 0,
  };
}

/**
 * Transfers wave continuity (`wavePhase` and interactive per-dot `phase[]`)
 * from `prevField` onto a rebuilt `nextField` when viewport dimensions or
 * `devicePixelRatio` change, avoiding planar-reset jumps during active or
 * decaying pointer interaction.
 */
export function transferDotFieldState(
  prevField: Readonly<DotField>,
  nextField: DotField,
  interaction?: Readonly<WaveInteraction> | null,
  params: Readonly<typeof WAVE_INTERACTION_DEFAULTS> = WAVE_INTERACTION_DEFAULTS,
): void {
  nextField.wavePhase = prevField.wavePhase || 0;
  if (
    prevField.mode !== 'grid' ||
    nextField.mode !== 'grid' ||
    prevField.count <= 0 ||
    nextField.count <= 0
  ) {
    return;
  }

  sanitizeInteraction(nextField, interaction, SANITIZED_INTERACTION_SCRATCH);
  const m = SANITIZED_INTERACTION_SCRATCH.m;
  const sx = SANITIZED_INTERACTION_SCRATCH.sx;
  const sy = SANITIZED_INTERACTION_SCRATCH.sy;
  const fx = SANITIZED_INTERACTION_SCRATCH.fx;
  const fy = SANITIZED_INTERACTION_SCRATCH.fy;
  const idle = SANITIZED_INTERACTION_SCRATCH.idle;

  if (prevField.phaseSettled) {
    if (idle) {
      nextField.phaseSettled = true;
      applyWave(nextField);
    }
    return;
  }

  const k = nextField.waveNumber || 0;
  const dir0x = nextField.waveDirX || 0;
  const dir0y = nextField.waveDirY || 0;
  const phi0 = nextField.phaseOffset || 0;
  const wavePhase = nextField.wavePhase || 0;
  const eps = Math.max(0, params.softeningPx || 0);
  const eps2 = eps * eps;

  const oneMinusM = 1 - m;
  const a = oneMinusM * k * sx;
  const b = oneMinusM * k * sy;
  const mk = m * k;
  const c0 =
    k * (dir0x * fx + dir0y * fy) +
    phi0 +
    wavePhase -
    oneMinusM * k * (sx * fx + sy * fy) -
    mk * eps;

  const prevOriginX = prevField.baseX[0]!;
  const prevOriginY = prevField.baseY[0]!;
  let prevCols = prevField.count;
  for (let c = 1; c < prevField.count; c += 1) {
    if (Math.abs(prevField.baseY[c]! - prevOriginY) > 1e-3) {
      prevCols = c;
      break;
    }
  }
  const prevRows = prevCols > 0 ? Math.floor(prevField.count / prevCols) : 0;
  if (prevCols <= 0 || prevRows <= 0) {
    return;
  }
  const rawPrevGap =
    prevCols > 1
      ? prevField.baseX[1]! - prevOriginX
      : prevRows > 1
        ? prevField.baseY[prevCols]! - prevOriginY
        : 24;
  const invPrevGap = rawPrevGap > 1e-6 ? 1 / rawPrevGap : 1 / 24;
  const maxCol = prevCols - 1;
  const maxRow = prevRows - 1;

  for (let i = 0; i < nextField.count; i += 1) {
    const x = nextField.baseX[i]!;
    const y = nextField.baseY[i]!;

    const u = Math.max(0, Math.min(maxCol, (x - prevOriginX) * invPrevGap));
    const v = Math.max(0, Math.min(maxRow, (y - prevOriginY) * invPrevGap));
    const c0Idx = Math.floor(u);
    const r0Idx = Math.floor(v);
    const c1Idx = c0Idx < maxCol ? c0Idx + 1 : maxCol;
    const r1Idx = r0Idx < maxRow ? r0Idx + 1 : maxRow;
    const tx = u - c0Idx;
    const ty = v - r0Idx;

    let residual: number;
    if (tx < 1e-6 && ty < 1e-6) {
      const idx = r0Idx * prevCols + c0Idx;
      const bx = prevField.baseX[idx]!;
      const by = prevField.baseY[idx]!;
      const dxb = bx - fx;
      const dyb = by - fy;
      const targetPrev = a * bx + b * by + mk * Math.sqrt(dxb * dxb + dyb * dyb + eps2) + c0;
      residual = wrapPi(prevField.phase[idx]! - targetPrev);
    } else {
      const idx00 = r0Idx * prevCols + c0Idx;
      const idx10 = r0Idx * prevCols + c1Idx;
      const idx01 = r1Idx * prevCols + c0Idx;
      const idx11 = r1Idx * prevCols + c1Idx;

      const bx00 = prevField.baseX[idx00]!;
      const by00 = prevField.baseY[idx00]!;
      const dx00 = bx00 - fx;
      const dy00 = by00 - fy;
      const r00 = wrapPi(
        prevField.phase[idx00]! -
          (a * bx00 + b * by00 + mk * Math.sqrt(dx00 * dx00 + dy00 * dy00 + eps2) + c0),
      );

      const bx10 = prevField.baseX[idx10]!;
      const by10 = prevField.baseY[idx10]!;
      const dx10 = bx10 - fx;
      const dy10 = by10 - fy;
      const r10 = wrapPi(
        prevField.phase[idx10]! -
          (a * bx10 + b * by10 + mk * Math.sqrt(dx10 * dx10 + dy10 * dy10 + eps2) + c0),
      );

      const bx01 = prevField.baseX[idx01]!;
      const by01 = prevField.baseY[idx01]!;
      const dx01 = bx01 - fx;
      const dy01 = by01 - fy;
      const r01 = wrapPi(
        prevField.phase[idx01]! -
          (a * bx01 + b * by01 + mk * Math.sqrt(dx01 * dx01 + dy01 * dy01 + eps2) + c0),
      );

      const bx11 = prevField.baseX[idx11]!;
      const by11 = prevField.baseY[idx11]!;
      const dx11 = bx11 - fx;
      const dy11 = by11 - fy;
      const r11 = wrapPi(
        prevField.phase[idx11]! -
          (a * bx11 + b * by11 + mk * Math.sqrt(dx11 * dx11 + dy11 * dy11 + eps2) + c0),
      );

      const w00 = (1 - tx) * (1 - ty);
      const w10 = tx * (1 - ty);
      const w01 = (1 - tx) * ty;
      const w11 = tx * ty;

      const cosSum =
        w00 * Math.cos(r00) + w10 * Math.cos(r10) + w01 * Math.cos(r01) + w11 * Math.cos(r11);
      const sinSum =
        w00 * Math.sin(r00) + w10 * Math.sin(r10) + w01 * Math.sin(r01) + w11 * Math.sin(r11);
      residual = Math.atan2(sinSum, cosSum);
    }

    const dx = x - fx;
    const dy = y - fy;
    const targetNext = a * x + b * y + mk * Math.sqrt(dx * dx + dy * dy + eps2) + c0;
    nextField.phase[i] = wrapPi(targetNext + residual);
  }

  nextField.phaseSettled = false;
}

function nextNormal(cache: Float32Array, index: number, rng: () => number): number {
  const cached = cache[index];
  if (cached !== 0) {
    cache[index] = 0;
    return cached;
  }
  const radius = Math.sqrt(-2 * Math.log(randomUnit(rng)));
  const angle = 2 * Math.PI * rng();
  const first = radius * Math.cos(angle);
  cache[index] = radius * Math.sin(angle) || Number.EPSILON;
  return first;
}

/**
 * Advances dot offsets by `dtSeconds` (clamped to `[0, 0.1]` s).
 *
 * - In `'grid'` mode: coherent longitudinal traveling wave with optional
 *   Gravity-Lens Steered Wave interaction overriding phase, polarization and
 *   local amplitude near the pointer focus. When `interaction` is absent or
 *   effectively idle (m ≈ 0 and steer ≈ waveDir) and phases have settled,
 *   falls back to the closed-form planar wave (FR #255) via `applyWave()`.
 *   Direction convention: `directionDeg` (`θ`) is the mathematical angle of
 *   the wave vector `k`, measured CCW from `+x` with `+y` up; crests travel
 *   along `−k = (−cos θ, +sin θ)` in screen space (NE → SW for θ = 35°).
 *   The radial term `+k·ρ` means crests converge toward the focus point.
 * - In `'jitter'` mode: steps independent 2D Ornstein–Uhlenbeck micro-motion
 *   clamped to `MICRO_MOTION_MAX_PX` (early return when `dt === 0`). The
 *   `interaction` parameter is ignored in this mode.
 */
export function stepDots(
  field: DotField,
  dtSeconds: number,
  rng: () => number = Math.random,
  interaction?: Readonly<WaveInteraction> | null,
): void {
  const dt = Math.max(0, Math.min(MAX_DT_SECONDS, Number.isFinite(dtSeconds) ? dtSeconds : 0));
  if (field.mode === 'grid') {
    field.wavePhase = ((((field.wavePhase + field.waveOmega * dt) % TWO_PI) + TWO_PI) % TWO_PI) || 0;

    sanitizeInteraction(field, interaction, SANITIZED_INTERACTION_SCRATCH);
    const idle = SANITIZED_INTERACTION_SCRATCH.idle;

    if (idle && field.phaseSettled) {
      applyWave(field);
      return;
    }

    if (field.phaseSettled) {
      // Initialize phases to current planar field to avoid a jump when entering interactive path
      for (let i = 0; i < field.count; i += 1) {
        field.phase[i] = wrapPi(field.spatialPhase[i] + field.wavePhase);
      }
      field.phaseSettled = false;
    }

    const maxErr = applyInteractiveWave(field, interaction, dt);

    if (idle && maxErr < WAVE_INTERACTION_DEFAULTS.settleEpsilonRad) {
      applyWave(field);
      field.phaseSettled = true;
    }

    return;
  }
  if (dt === 0) return;
  for (let index = 0; index < field.count; index += 1) {
    const tau = field.tau[index];
    const decay = Math.exp(-dt / tau);
    const noiseScale = 2 * Math.sqrt(1 - decay * decay);
    field.offsetX[index] = field.offsetX[index] * decay + noiseScale * nextNormal(field.normalCache, index, rng);
    field.offsetY[index] = field.offsetY[index] * decay + noiseScale * nextNormal(field.normalCache, index, rng);
    const magnitude = Math.hypot(field.offsetX[index], field.offsetY[index]);
    if (magnitude > MICRO_MOTION_MAX_PX) {
      // Leave a tiny Float32 margin so rounding cannot push the stored vector over 6 px.
      const scale = (MICRO_MOTION_MAX_PX - 0.001) / magnitude;
      field.offsetX[index] *= scale;
      field.offsetY[index] *= scale;
    }
  }
}

export function createPulsePool(): PulsePool {
  return { count: 0, age: new Float32Array(PULSE_POOL_SIZE), duration: new Float32Array(PULSE_POOL_SIZE), dotIndex: new Int32Array(PULSE_POOL_SIZE) };
}

export function stepPulses(pool: PulsePool, dtSeconds: number, dotCount: number, rng: () => number = Math.random, eventRate = DEFAULT_EVENT_RATE): void {
  const dt = Math.max(0, Math.min(MAX_DT_SECONDS, Number.isFinite(dtSeconds) ? dtSeconds : 0));
  for (let i = pool.count - 1; i >= 0; i -= 1) {
    pool.age[i] += dt;
    if (pool.age[i] >= pool.duration[i]) {
      const last = pool.count - 1;
      pool.age[i] = pool.age[last];
      pool.duration[i] = pool.duration[last];
      pool.dotIndex[i] = pool.dotIndex[last];
      pool.count -= 1;
    }
  }
  if (pool.count >= PULSE_POOL_SIZE || dotCount <= 0) return;
  const rate = Math.max(0.5, Math.min(2, Number.isFinite(eventRate) ? eventRate : DEFAULT_EVENT_RATE));
  const expected = rate * dt;
  const events = Math.floor(expected) + (rng() < expected % 1 ? 1 : 0);
  for (let event = 0; event < events && pool.count < PULSE_POOL_SIZE; event += 1) {
    const slot = pool.count;
    pool.age[slot] = 0;
    pool.duration[slot] = 0.18 + rng() * 0.12;
    pool.dotIndex[slot] = Math.floor(rng() * dotCount);
    pool.count += 1;
  }
}

export function pulseEnvelope(progress: number): number {
  const p = Math.max(0, Math.min(1, progress));
  return 0.5 - 0.5 * Math.cos(2 * Math.PI * p);
}

export function globalDrift(
  timeSeconds: number,
  config: DriftConfig,
  out: { x: number; y: number } = { x: 0, y: 0 },
): { x: number; y: number } {
  const periodX = Math.max(28, Math.min(56, Number.isFinite(config.period) ? config.period : 56));
  const periodY = Math.max(28, Math.min(56, periodX * 0.8));
  const amplitude = Math.max(0, Number.isFinite(config.amplitude) ? config.amplitude : 8);
  const phase = Number.isFinite(config.phase) ? config.phase : 0;
  out.x = amplitude * Math.sin((2 * Math.PI * timeSeconds) / periodX);
  out.y = amplitude * Math.sin((2 * Math.PI * timeSeconds) / periodY + phase);
  return out;
}
