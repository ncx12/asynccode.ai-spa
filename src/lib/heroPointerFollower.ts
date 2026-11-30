import type { WaveInteraction } from './heroDotSimulation';

export type PointerKind = 'mouse' | 'touch';

export const POINTER_FOLLOWER_DEFAULTS = Object.freeze({
  smoothTimeMouseMs: 170,
  smoothTimeTouchMs: 240,
  engageTauMs: 420,
  releaseTauMs: 1100,
  maxEngagement: 0.7,
  engagementSnapEpsilon: 1e-3,
  steerGain: 0.55,
  steerRefSpeedPxPerSec: 1200,
  steerTauMs: 950,
  steerSnapEpsilon: 1e-4,
});

export interface PointerFollower extends WaveInteraction {
  velocityX: number;
  velocityY: number;
  targetX: number;
  targetY: number;
  active: boolean;
  kind: PointerKind;
  baseDirX: number;
  baseDirY: number;
}

const MAX_DT_SECONDS = 0.1;
const MIN_NORM = 1e-6;
const MIN_NORM_SQ = MIN_NORM * MIN_NORM;

const scratchSpring: { position: number; velocity: number } = {
  position: 0,
  velocity: 0,
};

const scratchBaseDir: { x: number; y: number } = {
  x: 1,
  y: 0,
};

function normalizeBaseDirInto(baseDirX: number, baseDirY: number): void {
  if (!Number.isFinite(baseDirX) || !Number.isFinite(baseDirY)) {
    scratchBaseDir.x = 1;
    scratchBaseDir.y = 0;
    return;
  }
  const lenSq = baseDirX * baseDirX + baseDirY * baseDirY;
  if (lenSq < MIN_NORM_SQ) {
    scratchBaseDir.x = 1;
    scratchBaseDir.y = 0;
    return;
  }
  if (Math.abs(lenSq - 1) <= 1e-12) {
    scratchBaseDir.x = baseDirX || 0;
    scratchBaseDir.y = baseDirY || 0;
    return;
  }
  const invLen = 1 / Math.sqrt(lenSq);
  scratchBaseDir.x = (baseDirX * invLen) || 0;
  scratchBaseDir.y = (baseDirY * invLen) || 0;
}

export function createPointerFollower(baseDirX: number, baseDirY: number): PointerFollower {
  normalizeBaseDirInto(baseDirX, baseDirY);
  const bx = scratchBaseDir.x;
  const by = scratchBaseDir.y;
  return {
    focusX: 0,
    focusY: 0,
    engagement: 0,
    steerX: bx,
    steerY: by,
    velocityX: 0,
    velocityY: 0,
    targetX: 0,
    targetY: 0,
    active: false,
    kind: 'mouse',
    baseDirX: bx,
    baseDirY: by,
  };
}

export function setPointerTarget(
  f: PointerFollower,
  x: number,
  y: number,
  kind: PointerKind,
): void {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return;
  }
  const safeKind: PointerKind = kind === 'touch' ? 'touch' : 'mouse';
  const shouldTeleport = !f.active && f.engagement === 0;
  f.targetX = x;
  f.targetY = y;
  f.kind = safeKind;
  f.active = true;
  if (shouldTeleport) {
    f.focusX = x;
    f.focusY = y;
    f.velocityX = 0;
    f.velocityY = 0;
  }
}

export function releasePointer(f: PointerFollower): void {
  f.active = false;
}

export function resetPointerFollower(f: PointerFollower): void {
  normalizeBaseDirInto(f.baseDirX, f.baseDirY);
  const bx = scratchBaseDir.x;
  const by = scratchBaseDir.y;
  f.focusX = 0;
  f.focusY = 0;
  f.engagement = 0;
  f.steerX = bx;
  f.steerY = by;
  f.velocityX = 0;
  f.velocityY = 0;
  f.targetX = 0;
  f.targetY = 0;
  f.active = false;
  f.kind = 'mouse';
  f.baseDirX = bx;
  f.baseDirY = by;
}

export function criticallyDampedStep(
  position: number,
  velocity: number,
  target: number,
  smoothTimeSec: number,
  dtSec: number,
  out: { position: number; velocity: number },
): void {
  const pos = Number.isFinite(position) ? position : 0;
  const vel = Number.isFinite(velocity) ? velocity : 0;
  const tgt = Number.isFinite(target) ? target : pos;
  const dt = Number.isFinite(dtSec) && dtSec > 0 ? dtSec : 0;

  if (dt === 0) {
    out.position = pos;
    out.velocity = vel;
    return;
  }

  const smooth = Number.isFinite(smoothTimeSec) && smoothTimeSec > 1e-6 ? smoothTimeSec : 1e-6;
  const omega0 = 2 / smooth;
  const x = pos - tgt;
  const omegaDt = omega0 * dt;
  const t = (vel + omega0 * x) * dt;
  const e = Math.exp(-omegaDt);

  out.position = (tgt + (x + t) * e) || 0;
  out.velocity = ((vel - omega0 * t) * e) || 0;
}

export function stepPointerFollower(
  f: PointerFollower,
  dtSeconds: number,
  params: Readonly<typeof POINTER_FOLLOWER_DEFAULTS> = POINTER_FOLLOWER_DEFAULTS,
): void {
  const dt = Number.isFinite(dtSeconds)
    ? Math.max(0, Math.min(MAX_DT_SECONDS, dtSeconds))
    : 0;

  if (dt === 0) {
    return;
  }

  normalizeBaseDirInto(f.baseDirX, f.baseDirY);
  const bx = scratchBaseDir.x;
  const by = scratchBaseDir.y;
  f.baseDirX = bx;
  f.baseDirY = by;

  // 1. Focus position & velocity via critically damped spring
  const smoothTimeMs =
    f.kind === 'touch' ? params.smoothTimeTouchMs : params.smoothTimeMouseMs;
  const smoothTimeSec = Math.max(1e-6, (smoothTimeMs || POINTER_FOLLOWER_DEFAULTS.smoothTimeMouseMs) * 0.001);

  criticallyDampedStep(f.focusX, f.velocityX, f.targetX, smoothTimeSec, dt, scratchSpring);
  f.focusX = scratchSpring.position;
  f.velocityX = scratchSpring.velocity;

  criticallyDampedStep(f.focusY, f.velocityY, f.targetY, smoothTimeSec, dt, scratchSpring);
  f.focusY = scratchSpring.position;
  f.velocityY = scratchSpring.velocity;

  // 2. Exponential engagement m
  const maxEng = Math.max(
    0,
    Math.min(
      1,
      Number.isFinite(params.maxEngagement)
        ? params.maxEngagement
        : POINTER_FOLLOWER_DEFAULTS.maxEngagement,
    ),
  );
  const engageTauSec = Math.max(1e-6, (params.engageTauMs || POINTER_FOLLOWER_DEFAULTS.engageTauMs) * 0.001);
  const releaseTauSec = Math.max(1e-6, (params.releaseTauMs || POINTER_FOLLOWER_DEFAULTS.releaseTauMs) * 0.001);
  const tauSec = f.active ? engageTauSec : releaseTauSec;
  const targetM = f.active ? maxEng : 0;
  const curM = Number.isFinite(f.engagement) ? Math.max(0, Math.min(maxEng, f.engagement)) : 0;
  const alphaM = 1 - Math.exp(-dt / tauSec);
  let nextM = curM + (targetM - curM) * alphaM;
  nextM = Math.max(0, Math.min(maxEng, nextM));

  const snapM = Number.isFinite(params.engagementSnapEpsilon) ? params.engagementSnapEpsilon : 1e-3;
  if (!f.active && nextM < snapM) {
    nextM = 0;
  }
  f.engagement = nextM || 0;

  // 3. Directional steering
  const vx = f.velocityX;
  const vy = f.velocityY;
  const speed = Math.hypot(vx, vy);

  let targetSteerX = bx;
  let targetSteerY = by;

  if (f.active && speed > MIN_NORM) {
    const refSpeed = Math.max(
      1e-6,
      params.steerRefSpeedPxPerSec || POINTER_FOLLOWER_DEFAULTS.steerRefSpeedPxPerSec,
    );
    const gain = Math.max(
      0,
      Math.min(
        0.99,
        Number.isFinite(params.steerGain) ? params.steerGain : POINTER_FOLLOWER_DEFAULTS.steerGain,
      ),
    );
    const g = gain * Math.min(1, speed / refSpeed);
    const invSpeed = 1 / speed;
    const vHatX = vx * invSpeed;
    const vHatY = vy * invSpeed;

    // Base crest travel direction T0 = -baseDir; target travel T = normalize(T0 + g * vHat)
    const tx = -bx + g * vHatX;
    const ty = -by + g * vHatY;
    const tNormSq = tx * tx + ty * ty;
    if (tNormSq >= MIN_NORM_SQ) {
      const invT = 1 / Math.sqrt(tNormSq);
      // target steer = -T
      targetSteerX = -tx * invT;
      targetSteerY = -ty * invT;
    }
  }

  let curSteerX = f.steerX;
  let curSteerY = f.steerY;
  if (
    !Number.isFinite(curSteerX) ||
    !Number.isFinite(curSteerY) ||
    curSteerX * curSteerX + curSteerY * curSteerY < MIN_NORM_SQ
  ) {
    curSteerX = bx;
    curSteerY = by;
  }

  const steerTauSec = Math.max(1e-6, (params.steerTauMs || POINTER_FOLLOWER_DEFAULTS.steerTauMs) * 0.001);
  const alphaSteer = 1 - Math.exp(-dt / steerTauSec);
  const lerpX = curSteerX + (targetSteerX - curSteerX) * alphaSteer;
  const lerpY = curSteerY + (targetSteerY - curSteerY) * alphaSteer;
  const lerpNormSq = lerpX * lerpX + lerpY * lerpY;

  let nextSteerX = bx;
  let nextSteerY = by;
  if (lerpNormSq >= MIN_NORM_SQ) {
    const invLerp = 1 / Math.sqrt(lerpNormSq);
    nextSteerX = (lerpX * invLerp) || 0;
    nextSteerY = (lerpY * invLerp) || 0;
  }

  const snapSteer = Number.isFinite(params.steerSnapEpsilon) ? params.steerSnapEpsilon : 1e-4;
  if (!f.active && Math.hypot(nextSteerX - bx, nextSteerY - by) < snapSteer) {
    nextSteerX = bx;
    nextSteerY = by;
  }

  f.steerX = nextSteerX;
  f.steerY = nextSteerY;
}
