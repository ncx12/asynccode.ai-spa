export const HERO_TILT_MAX_DEG = 3;
// Kalibracja amplitudy paralaksy:
// - HERO_DOTS_PARALLAX_MAX_OFFSET_PX: kropki hero (HeroDotField), px na oś przy pełnym wychyleniu.
// - SHIFT_GLOW_SCROLL_PARALLAX_PX: pionowa paralaksa scroll plamy w sekcji 2 (TheShift).
// - AUDIT_GRID_SCROLL_PARALLAX_PX: pionowa paralaksa scroll kratki w tle sekcji 3 (USP);
//   nie może przekroczyć 32 px (zapas `inset: calc(-1 * var(--space-32))`).
// - HOW_GRID_SCROLL_PARALLAX_PX: pionowa paralaksa scroll tła w sekcji 4 (HowItWorks);
//   nie może przekroczyć 32 px (zapas `inset: calc(-1 * var(--space-32))`).
export const HERO_DOTS_PARALLAX_MAX_OFFSET_PX = 24;
export const SHIFT_GLOW_SCROLL_PARALLAX_PX = 32;
export const AUDIT_GRID_SCROLL_PARALLAX_PX = 16;
export const HOW_GRID_SCROLL_PARALLAX_PX = 16;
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
