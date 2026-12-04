export interface LocalDotBulgeParams {
  lensRadiusPx: number;
  pullPx: number;
  amplitudeSwell: number;
}

export const LOCAL_DOT_BULGE_DEFAULTS: Readonly<LocalDotBulgeParams> = Object.freeze({
  lensRadiusPx: 180,
  pullPx: 3.5,
  amplitudeSwell: 0.12,
});

function clamp01(value: number): number {
  return !(value > 0) ? 0 : value >= 1 ? 1 : value;
}

/**
 * Overlays a spatially attenuated local bulge deformation onto the planar wave
 * offsets and elevations within `params.lensRadiusPx` of `(focusX, focusY)`.
 *
 * Dots outside the radius are left untouched. Zero allocations per frame.
 */
export function applyLocalDotBulge(
  count: number,
  baseX: Float32Array,
  baseY: Float32Array,
  offsetX: Float32Array,
  offsetY: Float32Array,
  waveElevation: Float32Array,
  focusX: number,
  focusY: number,
  strength: number,
  params: Readonly<LocalDotBulgeParams> = LOCAL_DOT_BULGE_DEFAULTS,
): void {
  if (
    count <= 0 ||
    !Number.isFinite(focusX) ||
    !Number.isFinite(focusY) ||
    !Number.isFinite(strength) ||
    strength <= 0
  ) {
    return;
  }

  const clampedStrength = strength >= 1 ? 1 : strength;
  const radius = Number.isFinite(params.lensRadiusPx) ? Math.max(0, params.lensRadiusPx) : 0;
  if (radius <= 0) {
    return;
  }

  const pullPx = Number.isFinite(params.pullPx) ? Math.max(0, params.pullPx) : 0;
  const amplitudeSwell = Number.isFinite(params.amplitudeSwell)
    ? Math.max(0, params.amplitudeSwell)
    : 0;

  if (pullPx === 0 && amplitudeSwell === 0) {
    return;
  }

  const radiusSq = radius * radius;
  const invRadius = 1 / radius;
  const maxRadialDisplacement = pullPx * clampedStrength;
  const maxSwell = amplitudeSwell * clampedStrength;
  const safeCount = Math.min(
    count,
    baseX.length,
    baseY.length,
    offsetX.length,
    offsetY.length,
    waveElevation.length,
  );

  for (let i = 0; i < safeCount; i += 1) {
    const dx = baseX[i]! - focusX;
    const dy = baseY[i]! - focusY;
    const distSq = dx * dx + dy * dy;
    if (distSq >= radiusSq) {
      continue;
    }

    const dist = Math.sqrt(distSq);
    const u = dist * invRadius;
    const dome = 0.5 * (1 + Math.cos(Math.PI * u));
    const localSwell = maxSwell * dome;

    let ox = offsetX[i]!;
    let oy = offsetY[i]!;

    if (localSwell > 0) {
      const scale = 1 + localSwell;
      ox *= scale;
      oy *= scale;
      waveElevation[i] = clamp01(waveElevation[i]! + localSwell);
    }

    if (maxRadialDisplacement > 0 && dist > 1e-6) {
      const radialMag = maxRadialDisplacement * Math.sin(Math.PI * u);
      const radialScale = radialMag / dist;
      ox += dx * radialScale;
      oy += dy * radialScale;
    }

    offsetX[i] = ox || 0;
    offsetY[i] = oy || 0;
  }
}
