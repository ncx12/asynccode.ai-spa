export const HERO_TILT_MAX_DEG = 3;
// Kalibracja amplitudy paralaksy:
// - HERO_DOTS_PARALLAX_MAX_OFFSET_PX: kropki hero (HeroDotField), px na oś przy pełnym wychyleniu.
// - SHIFT_GLOW_SCROLL_PARALLAX_PX: pionowa paralaksa scroll plamy w sekcji 2 (TheShift).
// - HOW_GRID_SCROLL_PARALLAX_PX: pionowa paralaksa tła sekcji HowItWorks,
//   ograniczona zapasem 128 px z `inset: calc(-1 * var(--space-128))`.
// - QUALITY_GLARE_SCROLL_PARALLAX_PX: pionowa paralaksa tła Quality Gate z zapasem 128 px (`--space-128`).
// - COST_GLARE_SCROLL_PARALLAX_PX: pionowa paralaksa tła Adaptive Cost Engine z zapasem 128 px (`--space-128`).
// - PROOF_GLARE_SCROLL_PARALLAX_PX: pionowa paralaksa tła Real Proof z zapasem 128 px (`--space-128`).
export const HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24;
export const SHIFT_GLOW_SCROLL_PARALLAX_PX = 128;
export const HOW_GRID_SCROLL_PARALLAX_PX = 112;
export const QUALITY_GLARE_SCROLL_PARALLAX_PX = 96;
export const COST_GLARE_SCROLL_PARALLAX_PX = 72;
export const PROOF_GLARE_SCROLL_PARALLAX_PX = 84;
export const PARALLAX_SMOOTH_MS = 180;
export const PARALLAX_ENGAGE_RAMP_MS = 600;
export const TOUCH_MOUSE_GUARD_MS = 800;

export function normalizePointerAxis(client: number, start: number, size: number): number {
  if (!Number.isFinite(client) || !Number.isFinite(start) || !Number.isFinite(size) || size <= 0) {
    return 0;
  }
  const normalized = ((client - start) / size) * 2 - 1;
  const clamped = Math.max(-1, Math.min(1, normalized));
  return clamped === 0 ? 0 : clamped;
}

export function parallaxSmoothingAlpha(dtMs: number): number {
  return Number.isFinite(dtMs) && dtMs > 0 ? 1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS) : 1;
}

export function parallaxEngageGain(elapsedMs: number): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return 0;
  }
  if (elapsedMs >= PARALLAX_ENGAGE_RAMP_MS) {
    return 1;
  }
  const t = elapsedMs / PARALLAX_ENGAGE_RAMP_MS;
  return t * t * (3 - 2 * t);
}
