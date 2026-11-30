export const MAX_DOTS = 4000;
export const MICRO_MOTION_MAX_PX = 6;
export const PULSE_POOL_SIZE = 8;
export const PARALLAX_PX_PER_DEG = 1.5;
export const PULSE_ALPHA_BOOST = 0.4;
export const PULSE_RADIUS_BOOST_PX = 0.5;
export const WAVE_MAX_AMPLITUDE_PX = 10;

export type DotFieldMode = 'jitter' | 'grid';

export interface WaveParams {
  amplitude: number;
  dirX: number;
  dirY: number;
  omega: number;
  phaseOffset: number;
}

export const DEFAULT_WAVE = {
  amplitudePx: 8,
  wavelengthPx: 280,
  speedRadPerSec: 1.5,
  directionDeg: 35,
  phaseOffset: 0,
} as const;

export const WAVE_DEFAULTS = DEFAULT_WAVE;

export interface DotFieldConfig {
  width: number;
  height: number;
  gap: number;
  jitter?: number;
  mode?: DotFieldMode;
  devicePixelRatio?: number;
  dpr?: number;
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
  waveTime: number;
  phaseSin: Float32Array;
  phaseCos: Float32Array;
  wave: WaveParams;
  waveAmplitude: number;
  waveOmega: number;
  waveDirX: number;
  waveDirY: number;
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
const TAU_MIN_SECONDS = 1.5;
const TAU_MAX_SECONDS = 4;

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
    : Number.isFinite(config.dpr)
      ? Math.max(1, Math.min(2, config.dpr!))
      : 1;
  const dpr = Number.isFinite(config.dpr)
    ? Math.max(1, Math.min(4, config.dpr!))
    : devicePixelRatio;
  const maxAmplitude = Math.min(WAVE_MAX_AMPLITUDE_PX, 12, 0.45 * gap);
  const amplitudePx = Number.isFinite(config.amplitudePx)
    ? Math.max(0, Math.min(maxAmplitude, config.amplitudePx!))
    : Math.min(maxAmplitude, DEFAULT_WAVE.amplitudePx);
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
    dpr,
    amplitudePx,
    wavelengthPx,
    speedRadPerSec,
    directionDeg,
    phaseOffset,
  };
}

export function createDotField(config: DotFieldConfig, rng: () => number = Math.random): DotField {
  const safe = clampConfig(config);
  let gap = safe.gap;
  let columns = Math.ceil(safe.width / gap) + 2;
  let rows = Math.ceil(safe.height / gap) + 2;
  while (columns * rows > MAX_DOTS && safe.width > 0 && safe.height > 0) {
    const ratio = Math.sqrt((columns * rows) / MAX_DOTS);
    gap = Math.max(gap + 1, Math.ceil(gap * ratio));
    columns = Math.ceil(safe.width / gap) + 2;
    rows = Math.ceil(safe.height / gap) + 2;
  }
  const count = Math.min(MAX_DOTS, columns * rows);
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
    waveTime: 0,
    phaseSin: emptyPhase,
    phaseCos: emptyPhase,
    wave: {
      amplitude: 0,
      dirX: 0,
      dirY: 0,
      omega: 0,
      phaseOffset: 0,
    },
    waveAmplitude: 0,
    waveOmega: 0,
    waveDirX: 0,
    waveDirY: 0,
  };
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

export function stepDots(field: DotField, dtSeconds: number, rng: () => number = Math.random): void {
  const dt = Math.max(0, Math.min(MAX_DT_SECONDS, Number.isFinite(dtSeconds) ? dtSeconds : 0));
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
