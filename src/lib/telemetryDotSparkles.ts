import { createGrid, dotColor } from './loginDotSimulation';

export interface SparkleState {
  width: number;
  height: number;
  spacing: number;
  dots: ReadonlyArray<{ x: number; y: number }>;
  sparkles: Sparkle[];
}

interface Sparkle {
  origin: number; // index into dots
  duration: number; // seconds
  age: number; // seconds
  members: number[]; // indices into dots (includes origin)
}

const MAX_DT = 0.05;
const SPARKLE_COUNT = 4;
const SPARKLE_DURATION_MIN = 2.5;
const SPARKLE_DURATION_MAX = 4.0;
const MEMBER_RADIUS_FACTOR = 1.5; // times spacing

function randIn(min: number, max: number, rnd: () => number) {
  return min + (max - min) * rnd();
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

function findMembers(
  dots: ReadonlyArray<{ x: number; y: number }>,
  originIndex: number,
  spacing: number,
): number[] {
  if (originIndex < 0 || originIndex >= dots.length || spacing <= 0) return [];
  const origin = dots[originIndex];
  const radius = MEMBER_RADIUS_FACTOR * spacing;
  const members: number[] = [];
  for (let i = 0; i < dots.length; i += 1) {
    const d = dots[i];
    const dist = Math.hypot(d.x - origin.x, d.y - origin.y);
    if (dist <= radius) members.push(i);
  }
  return members;
}

function createInitialSparkles(
  dots: ReadonlyArray<{ x: number; y: number }>,
  spacing: number,
  rnd: () => number,
): Sparkle[] {
  if (dots.length === 0 || spacing <= 0) return [];
  const sparkles: Sparkle[] = [];
  for (let i = 0; i < SPARKLE_COUNT; i += 1) {
    const duration = randIn(SPARKLE_DURATION_MIN, SPARKLE_DURATION_MAX, rnd);
    const origin = Math.floor(rnd() * dots.length) % dots.length;
    const members = findMembers(dots, origin, spacing);
    // Stagger initial ages to avoid simultaneous peaks.
    const age = (duration * i) / SPARKLE_COUNT * 0.6; // spread but not perfectly aligned
    sparkles.push({ origin, duration, age, members });
  }
  return sparkles;
}

export function createSparkleField(
  width: number,
  height: number,
  random: () => number = Math.random,
): SparkleState {
  if (width <= 0 || height <= 0) {
    return { width, height, spacing: 0, dots: [], sparkles: [] };
    }
  const dots = createGrid(width, height);
  const spacing = computeSpacingFromDots(dots);
  return {
    width,
    height,
    spacing,
    dots,
    sparkles: createInitialSparkles(dots, spacing, random),
  };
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
  state.sparkles = createInitialSparkles(state.dots, state.spacing, random);
  return state;
}

export function stepSparkles(state: SparkleState, seconds: number, random: () => number = Math.random) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  const dt = Math.min(seconds, MAX_DT);
  if (!state.sparkles.length || state.spacing <= 0 || state.dots.length === 0) return;

  for (let i = 0; i < state.sparkles.length; i += 1) {
    const s = state.sparkles[i];
    s.age += dt;
    if (s.age >= s.duration) {
      // Respawn at a new random origin with a fresh duration and member set.
      s.duration = randIn(SPARKLE_DURATION_MIN, SPARKLE_DURATION_MAX, random);
      s.age = 0;
      s.origin = Math.floor(random() * state.dots.length) % state.dots.length;
      s.members = findMembers(state.dots, s.origin, state.spacing);
    }
  }
}

export function drawSparkleField(
  ctx: CanvasRenderingContext2D | null | undefined,
  state: SparkleState,
  animate: boolean,
) {
  if (!ctx || state.width <= 0 || state.height <= 0) return;
  // Base frame — clear and draw all base dots with hero style.
  ctx.clearRect(0, 0, state.width, state.height);

  // Precompute per-dot max sparkle weight if animating.
  const weights = new Float32Array(state.dots.length);
  if (animate && state.sparkles.length) {
    for (const s of state.sparkles) {
      const env = Math.sin((Math.PI * s.age) / s.duration);
      if (env <= 0) continue;
      const origin = state.dots[s.origin];
      const radius = MEMBER_RADIUS_FACTOR * state.spacing;
      for (const idx of s.members) {
        const d = state.dots[idx];
        const dist = Math.hypot(d.x - origin.x, d.y - origin.y);
        const falloff = Math.max(0, 1 - dist / radius);
        const h = env * falloff; // 0..1
        if (h > weights[idx]) weights[idx] = h;
      }
    }
  }

  for (let i = 0; i < state.dots.length; i += 1) {
    const d = state.dots[i];
    const h = weights[i] || 0;
    const radius = 1.3 + 0.5 * h; // <= 1.8
    const alpha = Math.min(0.52, 0.25 + 0.22 * h); // <= 0.52
    ctx.fillStyle = dotColor(0.6 * h, alpha);
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius, 0, 2 * Math.PI);
    ctx.fill();
  }
}
