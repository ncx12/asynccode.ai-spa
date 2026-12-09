import { createGrid, dotColor } from './loginDotSimulation';

export interface SparkleTuning {
  readonly areaPerGroup: number;
  readonly minGroups: number;
  readonly maxGroups: number;
  readonly minMembers: number;
  readonly maxMembers: number;
  readonly memberRadiusFactor: number;
  readonly stepDelay: number;
  readonly delayJitter: number;
  readonly rise: number;
  readonly hold: number;
  readonly fall: number;
  readonly restMin: number;
  readonly restMax: number;
  readonly baseAlpha: number;
  readonly peakAlpha: number;
  readonly peakRadius: number;
  readonly peakHighlight: number;
  readonly edgeFloor: number;
  readonly fadeMinPx: number;
  readonly fadeRatio: number;
  readonly fadeMaxPx: number;
  readonly minOriginGap: number;
  readonly originAttempts: number;
}

export interface SparkleState {
  width: number;
  height: number;
  spacing: number;
  dots: ReadonlyArray<{ x: number; y: number }>;
  sparkles: Sparkle[];
  tuning: SparkleTuning;
}

interface Sparkle {
  origin: number; // index into dots
  duration: number; // seconds: max member delay + rise + hold + fall
  rest: number; // seconds of silence after the flash before respawning
  age: number; // seconds; negative while waiting for the first flash
  members: number[]; // indices into dots, sorted by distance with random tie-break (origin first)
  delays: number[]; // per-member ignition delay in seconds, strictly increasing by rank (parallel to members)
  peaks: number[]; // per-member peak weight, 1 at origin falling to edgeFloor (parallel to members)
}

type Dot = { x: number; y: number };

/** Visual tuning of the #telemetry sparkle groups (final values are tuned by Design). */
export const SPARKLE_TUNING: SparkleTuning = {
  areaPerGroup: 120_000, // px² of section per simultaneously active group
  minGroups: 3,
  maxGroups: 28,
  minMembers: 4,
  maxMembers: 9,
  memberRadiusFactor: 1.5, // times spacing
  stepDelay: 0.12, // seconds per member rank (members ignite one after another)
  delayJitter: 0.05, // seconds; < stepDelay keeps delays strictly increasing by rank
  rise: 0.7,
  hold: 0.45,
  fall: 1.4,
  restMin: 1.2,
  restMax: 4.0,
  baseAlpha: 0.25,
  peakAlpha: 0.8,
  peakRadius: 2.3,
  peakHighlight: 0.5,
  edgeFloor: 0.6,
  // Origin band mirrors the CSS mask: sync with --telemetry-dots-fade: clamp(96px, 18%, 240px) in telemetry-dots.css.
  fadeMinPx: 96,
  fadeRatio: 0.18,
  fadeMaxPx: 240,
  minOriginGap: 6, // times spacing
  originAttempts: 12,
};

/** Visual tuning of the #vscode emerging dot background: invisible base grid + higher flash density & cadence. */
export const VSCODE_SPARKLE_TUNING: SparkleTuning = {
  ...SPARKLE_TUNING,
  baseAlpha: 0,
  areaPerGroup: 55_000,
  minGroups: 6,
  maxGroups: 56,
  restMin: 0.35,
  restMax: 1.4,
  minOriginGap: 4,
};

const MAX_DT = 0.05;
const BASE_RADIUS = 1.3;

function randIn(min: number, max: number, rnd: () => number) {
  return min + (max - min) * rnd();
}

function smoothstep(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function computeSpacingFromDots(dots: ReadonlyArray<{ x: number; y: number }>): number {
  if (dots.length <= 1) return 0;
  // Build map of y to xs to detect column step; fallback to dy step.
  const byY = new Map<number, number[]>();
  for (const d of dots) {
    const key = Math.round(d.y * 1e6) / 1e6; // bucket by exact row (createGrid produces exact rows)
    const arr = byY.get(key);
    if (arr) arr.push(d.x); else byY.set(key, [d.x]);
  }
  let spacing = Number.POSITIVE_INFINITY;
  for (const xs of byY.values()) {
    if (xs.length < 2) continue;
    xs.sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i += 1) {
      const dx = xs[i] - xs[i - 1];
      if (dx > 0 && dx < spacing) spacing = dx;
    }
  }
  if (!Number.isFinite(spacing) || spacing <= 0) {
    // Fallback to min DY across columns
    const ys = Array.from(new Set(dots.map((d) => d.y))).sort((a, b) => a - b);
    for (let i = 1; i < ys.length; i += 1) {
      const dy = ys[i] - ys[i - 1];
      if (dy > 0 && dy < spacing) spacing = dy;
    }
  }
  return Number.isFinite(spacing) && spacing > 0 ? spacing : 0;
}

/** Dots within memberRadiusFactor × spacing of the origin, nearest first (random tie-break varies group shapes). */
function findMembers(
  dots: ReadonlyArray<Dot>,
  originIndex: number,
  spacing: number,
  rnd: () => number,
  tuning: SparkleTuning,
): Array<{ index: number; dist: number }> {
  if (originIndex < 0 || originIndex >= dots.length || spacing <= 0) return [];
  const origin = dots[originIndex];
  const radius = tuning.memberRadiusFactor * spacing;
  const members: Array<{ index: number; dist: number; key: number }> = [];
  for (let i = 0; i < dots.length; i += 1) {
    const d = dots[i];
    const dist = Math.hypot(d.x - origin.x, d.y - origin.y);
    if (dist > radius) continue;
    const key = i === originIndex ? -1 : dist + rnd() * 1e-3 * spacing;
    members.push({ index: i, dist, key });
  }
  members.sort((a, b) => a.key - b.key);
  return members;
}

function groupCount(width: number, height: number, dotCount: number, tuning: SparkleTuning) {
  if (dotCount === 0) return 0;
  const { areaPerGroup, minGroups, maxGroups } = tuning;
  const count = Math.min(maxGroups, Math.max(minGroups, Math.round((width * height) / areaPerGroup)));
  return Math.max(1, Math.min(count, dotCount));
}

/** Height (px) of the faded mask band at the top and bottom — sync with --telemetry-dots-fade / --vscode-dots-fade. */
export function sparkleFadePx(height: number, tuning: SparkleTuning = SPARKLE_TUNING) {
  const { fadeMinPx, fadeRatio, fadeMaxPx } = tuning;
  return Math.min(fadeMaxPx, Math.max(fadeMinPx, fadeRatio * height));
}

function pickOrigin(
  dots: ReadonlyArray<Dot>,
  width: number,
  height: number,
  spacing: number,
  others: ReadonlyArray<Sparkle>,
  rnd: () => number,
  tuning: SparkleTuning,
): number {
  // Only the fully visible (unmasked) part of the section, with room for a whole group around the origin.
  const fade = sparkleFadePx(height, tuning);
  const top = fade + spacing;
  const bottom = height - fade - spacing;
  const band: number[] = [];
  for (let i = 0; i < dots.length; i += 1) {
    const { x, y } = dots[i];
    if (y >= top && y <= bottom && x >= spacing && x <= width - spacing) band.push(i);
  }
  const candidates = band.length > 0 ? band : dots.map((_, i) => i);
  const minGap = tuning.minOriginGap * spacing;

  // Rejection sampling; if no candidate clears minGap, keep the most isolated one tried (bounded, never loops).
  let best = candidates[0];
  let bestGap = -1;
  for (let attempt = 0; attempt < tuning.originAttempts; attempt += 1) {
    const candidate = candidates[Math.floor(rnd() * candidates.length) % candidates.length];
    const c = dots[candidate];
    const gap = others.reduce(
      (min, o) => Math.min(min, Math.hypot(dots[o.origin].x - c.x, dots[o.origin].y - c.y)),
      Number.POSITIVE_INFINITY,
    );
    if (gap >= minGap) return candidate;
    if (gap > bestGap) {
      best = candidate;
      bestGap = gap;
    }
  }
  return best;
}

function buildGroup(
  dots: ReadonlyArray<Dot>,
  origin: number,
  spacing: number,
  rnd: () => number,
  tuning: SparkleTuning,
): Pick<Sparkle, 'origin' | 'members' | 'delays' | 'peaks' | 'duration'> {
  const { minMembers, maxMembers, memberRadiusFactor, stepDelay, delayJitter, edgeFloor, rise, hold, fall } =
    tuning;
  const all = findMembers(dots, origin, spacing, rnd, tuning);
  const size = Math.min(all.length, minMembers + Math.floor(rnd() * (maxMembers - minMembers + 1)));
  const chosen = all.slice(0, size);
  const radius = memberRadiusFactor * spacing;
  // Delay by rank (not distance): equidistant neighbours ignite one after another instead of as a cross.
  const delays = chosen.map((_, rank) => (rank === 0 ? 0 : rank * stepDelay + rnd() * delayJitter));
  const peaks = chosen.map((m) => 1 - (1 - edgeFloor) * (m.dist / radius));
  const maxDelay = delays.reduce((max, d) => Math.max(max, d), 0);
  return {
    origin,
    members: chosen.map((m) => m.index),
    delays,
    peaks,
    duration: maxDelay + rise + hold + fall,
  };
}

function spawnSparkle(state: Omit<SparkleState, 'sparkles'>, others: ReadonlyArray<Sparkle>, rnd: () => number): Sparkle {
  const origin = pickOrigin(state.dots, state.width, state.height, state.spacing, others, rnd, state.tuning);
  const group = buildGroup(state.dots, origin, state.spacing, rnd, state.tuning);
  return { ...group, rest: randIn(state.tuning.restMin, state.tuning.restMax, rnd), age: 0 };
}

function createInitialSparkles(state: Omit<SparkleState, 'sparkles'>, rnd: () => number): Sparkle[] {
  if (state.dots.length === 0 || state.spacing <= 0) return [];
  const sparkles: Sparkle[] = [];
  const count = groupCount(state.width, state.height, state.dots.length, state.tuning);
  for (let i = 0; i < count; i += 1) {
    const sparkle = spawnSparkle(state, sparkles, rnd);
    // Random negative age = random wait before the first flash, so groups never fire in sync.
    sparkle.age = -rnd() * (sparkle.duration + sparkle.rest);
    sparkles.push(sparkle);
  }
  return sparkles;
}

/** Flash weight (0..1) of one member at its own time t = age − delay: smoothstep rise, hold, smoothstep fall. */
function memberEnvelope(t: number, tuning: SparkleTuning) {
  const { rise, hold, fall } = tuning;
  if (t <= 0 || t >= rise + hold + fall) return 0;
  if (t < rise) return smoothstep(t / rise);
  if (t < rise + hold) return 1;
  return 1 - smoothstep((t - rise - hold) / fall);
}

export function createSparkleField(
  width: number,
  height: number,
  random: () => number = Math.random,
  tuning: SparkleTuning = SPARKLE_TUNING,
): SparkleState {
  if (width <= 0 || height <= 0) {
    return { width, height, spacing: 0, dots: [], sparkles: [], tuning };
  }
  const dots = createGrid(width, height);
  const base = { width, height, spacing: computeSpacingFromDots(dots), dots, tuning };
  return { ...base, sparkles: createInitialSparkles(base, random) };
}

export function resizeSparkleField(
  state: SparkleState,
  width: number,
  height: number,
  random: () => number = Math.random,
): SparkleState {
  state.width = width;
  state.height = height;
  if (width <= 0 || height <= 0) {
    state.spacing = 0;
    state.dots = [];
    state.sparkles = [];
    return state;
  }
  state.dots = createGrid(width, height);
  state.spacing = computeSpacingFromDots(state.dots);
  state.sparkles = createInitialSparkles(state, random);
  return state;
}

export function stepSparkles(state: SparkleState, seconds: number, random: () => number = Math.random) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  const dt = Math.min(seconds, MAX_DT);
  if (!state.sparkles.length || state.spacing <= 0 || state.dots.length === 0) return;

  for (let i = 0; i < state.sparkles.length; i += 1) {
    const s = state.sparkles[i];
    s.age += dt;
    if (s.age < s.duration + s.rest) continue;
    // Respawn at a new origin, away from the other active groups.
    const others = state.sparkles.filter((_, j) => j !== i);
    state.sparkles[i] = spawnSparkle(state, others, random);
  }
}

export function drawSparkleField(
  ctx: CanvasRenderingContext2D | null | undefined,
  state: SparkleState,
  animate: boolean,
) {
  if (!ctx || state.width <= 0 || state.height <= 0) return;
  ctx.clearRect(0, 0, state.width, state.height);

  // Per-dot max sparkle weight across overlapping groups (only when animating).
  const weights = new Float32Array(state.dots.length);
  if (animate) {
    for (const s of state.sparkles) {
      if (s.age <= 0 || s.age >= s.duration) continue;
      for (let m = 0; m < s.members.length; m += 1) {
        const h = memberEnvelope(s.age - s.delays[m], state.tuning) * s.peaks[m];
        const idx = s.members[m];
        if (h > weights[idx]) weights[idx] = h;
      }
    }
  }

  const { baseAlpha, peakRadius, peakAlpha, peakHighlight } = state.tuning;
  for (let i = 0; i < state.dots.length; i += 1) {
    const h = weights[i];
    const alpha = baseAlpha + (peakAlpha - baseAlpha) * h;
    if (alpha <= 0) continue;
    const d = state.dots[i];
    ctx.fillStyle = dotColor(peakHighlight * h, alpha);
    ctx.beginPath();
    ctx.arc(d.x, d.y, BASE_RADIUS + (peakRadius - BASE_RADIUS) * h, 0, 2 * Math.PI);
    ctx.fill();
  }
}
