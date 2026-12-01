export const HERO_TILT_MAX_DEG = 3;
export const PARALLAX_MAX_OFFSET_PX = 48;
export const AUDIT_GRID_PARALLAX_MAX_OFFSET_PX = 16;
export const PARALLAX_SMOOTH_MS = 180;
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
