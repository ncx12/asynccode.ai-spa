// Parameters from login bundle 4312-f39969f0885feacf.js, module 36319.
const BASE_SPACING = 28;
const MAX_DOTS = 2200;
const WAVE_AMPLITUDE = 8;
const WAVE_NUMBER = 2 * Math.PI / 280;
const WAVE_ANGLE = 35 * Math.PI / 180;
const WAVE_X = Math.cos(WAVE_ANGLE);
const WAVE_Y = Math.sin(WAVE_ANGLE);
const DRIFT_SPEED = 6;
const WAVE_SPEED = 0.9;
const PULSE_COUNT = 3;
const PULSE_DURATION = 7.5;
const PULSE_WIDTH = 95;
const POINTER_RADIUS = 150;
const POINTER_STRENGTH = 10;
const POINTER_SMOOTHING = 8;
const MAX_TIMESTEP = 0.05;
const PULSE_ANCHORS = [
  { x: 0.22, y: 0.28 }, { x: 0.78, y: 0.34 }, { x: 0.48, y: 0.74 },
  { x: 0.28, y: 0.68 }, { x: 0.72, y: 0.72 }, { x: 0.52, y: 0.22 },
];

export interface LoginDotPointer {
  x: number;
  y: number;
  active: boolean;
}

interface Dot {
  x: number;
  y: number;
}

interface Pulse {
  age: number;
  anchor: number;
  x: number;
  y: number;
  radius: number;
  strength: number;
}

interface LoginDotSimulation {
  width: number;
  height: number;
  dots: Dot[];
  pulses: Pulse[];
  pulseRange: number;
  pointer: Dot & { intensity: number };
  time: number;
}

function clampUnit(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function createGrid(width: number, height: number): Dot[] {
  if (width <= 0 || height <= 0) return [];

  let spacing = Math.max(BASE_SPACING, Math.ceil(Math.sqrt(width * height / MAX_DOTS)));
  while ((Math.floor(width / spacing) + 1) * (Math.floor(height / spacing) + 1) > MAX_DOTS) {
    spacing += 1;
  }

  const columns = Math.floor(width / spacing) + 1;
  const rows = Math.floor(height / spacing) + 1;
  const insetX = (width - (columns - 1) * spacing) * 0.5;
  const insetY = (height - (rows - 1) * spacing) * 0.5;
  const dots: Dot[] = [];

  for (let row = 0; row < rows; row += 1) {
    const y = insetY + row * spacing;
    for (let column = 0; column < columns; column += 1) {
      dots.push({ x: insetX + column * spacing, y });
    }
  }
  return dots;
}

function updatePulseOrigin(pulse: Pulse, width: number, height: number) {
  const anchor = PULSE_ANCHORS[pulse.anchor];
  pulse.x = anchor.x * width;
  pulse.y = anchor.y * height;
}

function updatePulseShape(pulse: Pulse, range: number, progress: number) {
  pulse.radius = progress * range;
  pulse.strength = Math.sin(progress * Math.PI);
}

export function createLoginDotSimulation(width: number, height: number): LoginDotSimulation {
  const pulseRange = Math.max(240, 0.65 * Math.hypot(width, height));
  const pulses = Array.from({ length: PULSE_COUNT }, (_, anchor) => {
    const progress = anchor / PULSE_COUNT;
    const pulse = { age: progress * PULSE_DURATION, anchor, x: 0, y: 0, radius: 0, strength: 0 };
    updatePulseOrigin(pulse, width, height);
    updatePulseShape(pulse, pulseRange, progress);
    return pulse;
  });

  return {
    width, height, dots: createGrid(width, height), pulses, pulseRange,
    pointer: { x: 0.5 * width, y: 0.5 * height, intensity: 0 },
    time: 0,
  };
}

export function resizeLoginDotSimulation(state: LoginDotSimulation, width: number, height: number) {
  if (state.dots.length === 0 && state.time === 0) {
    return createLoginDotSimulation(width, height);
  }

  state.width = width;
  state.height = height;
  state.dots = createGrid(width, height);
  state.pulseRange = Math.max(240, 0.65 * Math.hypot(width, height));
  for (const pulse of state.pulses) {
    updatePulseOrigin(pulse, width, height);
    updatePulseShape(pulse, state.pulseRange, clampUnit(pulse.age / PULSE_DURATION));
  }
  return state;
}

export function stepLoginDots(state: LoginDotSimulation, seconds: number, target: LoginDotPointer) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;

  const dt = Math.min(seconds, MAX_TIMESTEP);
  state.time += dt;
  for (const pulse of state.pulses) {
    pulse.age += dt;
    if (pulse.age >= PULSE_DURATION) {
      pulse.age %= PULSE_DURATION;
      pulse.anchor = (pulse.anchor + 1) % PULSE_ANCHORS.length;
      updatePulseOrigin(pulse, state.width, state.height);
    }
    updatePulseShape(pulse, state.pulseRange, clampUnit(pulse.age / PULSE_DURATION));
  }

  const gain = 1 - Math.exp(-POINTER_SMOOTHING * dt);
  const { pointer } = state;
  if (!target.active || !Number.isFinite(target.x) || !Number.isFinite(target.y)) {
    pointer.intensity += (0 - pointer.intensity) * gain;
    if (pointer.intensity < 5e-4) pointer.intensity = 0;
    return;
  }

  if (pointer.intensity <= 0.001) {
    pointer.x = target.x;
    pointer.y = target.y;
  } else {
    pointer.x += (target.x - pointer.x) * gain;
    pointer.y += (target.y - pointer.y) * gain;
  }
  pointer.intensity += (1 - pointer.intensity) * gain;
}

function dotAppearance(state: LoginDotSimulation, dot: Dot) {
  const wave = Math.sin(
    (dot.x * WAVE_X + dot.y * WAVE_Y - state.time * DRIFT_SPEED) * WAVE_NUMBER
    - state.time * WAVE_SPEED,
  );
  const crest = (wave + 1) * 0.5;
  const displacement = wave * WAVE_AMPLITUDE;
  let pulseHighlight = 0;
  for (const pulse of state.pulses) {
    if (pulse.strength <= 0.001) continue;
    const distance = Math.abs(Math.hypot(dot.x - pulse.x, dot.y - pulse.y) - pulse.radius);
    if (distance < PULSE_WIDTH) {
      pulseHighlight = Math.min(
        1, pulseHighlight + 0.5 * (1 + Math.cos(distance / PULSE_WIDTH * Math.PI)) * pulse.strength,
      );
    }
  }

  let pointerHighlight = 0;
  let offsetX = 0;
  let offsetY = 0;
  const { pointer } = state;
  if (pointer.intensity > 0.001) {
    const dx = dot.x - pointer.x;
    const dy = dot.y - pointer.y;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared < POINTER_RADIUS * POINTER_RADIUS) {
      const distance = Math.sqrt(distanceSquared);
      const falloff = 1 - distance / POINTER_RADIUS;
      pointerHighlight = falloff * falloff * (3 - 2 * falloff) * pointer.intensity;
      if (distance > 0.001) {
        const push = pointerHighlight * POINTER_STRENGTH;
        offsetX = dx / distance * push;
        offsetY = dy / distance * push;
      }
    }
  }

  return {
    x: dot.x - WAVE_Y * displacement + offsetX,
    y: dot.y + WAVE_X * displacement + offsetY,
    radius: Math.min(1.3 + 0.75, 1.3 + 0.15 * crest + 0.35 * pulseHighlight + 0.45 * pointerHighlight),
    alpha: Math.min(0.52, Math.max(0, 0.18 + 0.1 * crest + 0.14 * pulseHighlight + 0.18 * pointerHighlight)),
    highlight: clampUnit(0.42 * crest + 0.45 * pulseHighlight + 0.65 * pointerHighlight),
  };
}

function mixChannel(start: number, end: number, ratio: number) {
  return Math.round(start + (end - start) * ratio);
}

export function dotColor(highlight: number, alpha: number) {
  const ratio = highlight <= 0.5 ? 2 * highlight : (highlight - 0.5) * 2;
  const [red, green, blue] = highlight <= 0.5
    ? [mixChannel(138, 91, ratio), mixChannel(144, 123, ratio), mixChannel(160, 255, ratio)]
    : [mixChannel(91, 157, ratio), mixChannel(123, 176, ratio), 255];
  return `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
}

export function drawLoginDots(
  context: CanvasRenderingContext2D,
  state: LoginDotSimulation,
  reducedMotion: boolean,
) {
  if (state.width <= 0 || state.height <= 0) return;

  const alphaBoost = reducedMotion ? 0.22 : 0.07;
  const radiusScale = reducedMotion ? 1.45 : 1;
  context.clearRect(0, 0, state.width, state.height);
  for (const point of state.dots) {
    const dot = dotAppearance(state, point);
    context.fillStyle = dotColor(dot.highlight, Math.min(1, dot.alpha + alphaBoost));
    context.beginPath();
    context.arc(dot.x, dot.y, dot.radius * radiusScale, 0, 2 * Math.PI);
    context.fill();
  }
}
