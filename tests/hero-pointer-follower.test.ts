import { describe, expect, it } from 'vitest';
import {
  createDotField,
  DEFAULT_WAVE,
  stepDots,
  type WaveInteraction,
} from '../src/lib/heroDotSimulation';
import {
  createPointerFollower,
  criticallyDampedStep,
  POINTER_FOLLOWER_DEFAULTS,
  type PointerFollower,
  releasePointer,
  resetPointerFollower,
  setPointerTarget,
  stepPointerFollower,
} from '../src/lib/heroPointerFollower';

const DEFAULT_THETA_RAD = (DEFAULT_WAVE.directionDeg * Math.PI) / 180;
const BASE_DIR_X = Math.cos(DEFAULT_THETA_RAD);
const BASE_DIR_Y = -Math.sin(DEFAULT_THETA_RAD);

describe('heroPointerFollower', () => {
  it('(1) criticallyDampedStep converges monotonically without overshoot across dt in {1/120, 1/60, 1/30, 0.1}, keeps C1 velocity continuity from rest, and is frame-rate independent', () => {
    const smoothTimeSec = POINTER_FOLLOWER_DEFAULTS.smoothTimeMouseMs / 1000;
    const target = 500;
    const dts = [1 / 120, 1 / 60, 1 / 30, 0.1] as const;

    for (const dt of dts) {
      const out = { position: 0, velocity: 0 };
      let prevPos = 0;

      // First step from rest: velocity starts at 0 and grows smoothly (no impulse jump to (target - pos)/dt)
      criticallyDampedStep(out.position, out.velocity, target, smoothTimeSec, dt, out);
      const omega0 = 2 / smoothTimeSec;
      const expectedFirstVel = omega0 * omega0 * target * dt * Math.exp(-omega0 * dt);
      expect(out.velocity).toBeGreaterThan(0);
      expect(out.velocity).toBeCloseTo(expectedFirstVel, 6);
      expect(out.velocity).toBeLessThan(target / dt);
      expect(out.position).toBeGreaterThan(prevPos);
      expect(out.position).toBeLessThanOrEqual(target);
      prevPos = out.position;

      const totalSteps = Math.ceil(1.5 / dt);
      for (let step = 1; step < totalSteps; step += 1) {
        criticallyDampedStep(out.position, out.velocity, target, smoothTimeSec, dt, out);
        // Monotonic convergence and zero overshoot
        expect(out.position).toBeGreaterThanOrEqual(prevPos - 1e-12);
        expect(out.position).toBeLessThanOrEqual(target + 1e-9);
        expect(out.velocity).toBeGreaterThanOrEqual(-1e-9);
        prevPos = out.position;
      }

      expect(out.position).toBeCloseTo(target, 2);
      expect(out.velocity).toBeCloseTo(0, 1);
    }

    // Frame-rate independence: N steps at 1/120 s vs N/2 steps at 1/60 s (exact analytical solution => tol << 0.5 px)
    const steps120 = 24;
    const steps60 = steps120 / 2;
    const state120 = { position: 0, velocity: 0 };
    const state60 = { position: 0, velocity: 0 };

    for (let i = 0; i < steps120; i += 1) {
      criticallyDampedStep(state120.position, state120.velocity, target, smoothTimeSec, 1 / 120, state120);
    }
    for (let i = 0; i < steps60; i += 1) {
      criticallyDampedStep(state60.position, state60.velocity, target, smoothTimeSec, 1 / 60, state60);
    }

    expect(Math.abs(state120.position - state60.position)).toBeLessThanOrEqual(0.5);
    expect(state120.position).toBeCloseTo(state60.position, 6);
    expect(state120.velocity).toBeCloseTo(state60.velocity, 6);
  });

  it('(2) first setPointerTarget at engagement === 0 teleports focus and zeroes velocity; subsequent targets while active or engaged do not teleport', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
    expect(follower.engagement).toBe(0);
    expect(follower.active).toBe(false);

    // First target at engagement 0 -> teleports focus immediately
    setPointerTarget(follower, 320, 180, 'mouse');
    expect(follower.active).toBe(true);
    expect(follower.kind).toBe('mouse');
    expect(follower.targetX).toBe(320);
    expect(follower.targetY).toBe(180);
    expect(follower.focusX).toBe(320);
    expect(follower.focusY).toBe(180);
    expect(follower.velocityX).toBe(0);
    expect(follower.velocityY).toBe(0);

    // Subsequent target while active (even before stepping) -> does not teleport focus
    setPointerTarget(follower, 600, 400, 'mouse');
    expect(follower.targetX).toBe(600);
    expect(follower.targetY).toBe(400);
    expect(follower.focusX).toBe(320);
    expect(follower.focusY).toBe(180);

    // Step forward so engagement > 0 and focus moves partway
    stepPointerFollower(follower, 1 / 60);
    expect(follower.engagement).toBeGreaterThan(0);
    const midFocusX = follower.focusX;
    const midFocusY = follower.focusY;
    expect(midFocusX).toBeGreaterThan(320);
    expect(midFocusX).toBeLessThan(600);

    // Release pointer, but re-engage before engagement decays back to 0 -> must not teleport
    releasePointer(follower);
    expect(follower.active).toBe(false);
    expect(follower.engagement).toBeGreaterThan(0);

    setPointerTarget(follower, 900, 700, 'touch');
    expect(follower.active).toBe(true);
    expect(follower.kind).toBe('touch');
    expect(follower.targetX).toBe(900);
    expect(follower.targetY).toBe(700);
    expect(follower.focusX).toBe(midFocusX);
    expect(follower.focusY).toBe(midFocusY);
  });

  it('(3) engagement after engageTauMs is ~maxEngagement * (1 - e^-1) (tol 0.02), engagement(220ms) < 0.5 * maxEngagement (QA 5), never exceeds maxEngagement, and decays to exact 0 after releasePointer (>= 1 s to drop below 5% max)', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
    setPointerTarget(follower, 200, 150, 'mouse');

    // Step 220 ms using 22 steps of 10 ms (0.01 s <= 0.1 s clamp) — QA 5
    for (let i = 0; i < 22; i += 1) {
      stepPointerFollower(follower, 0.01);
    }
    expect(follower.engagement).toBeLessThan(0.5 * POINTER_FOLLOWER_DEFAULTS.maxEngagement);

    // Continue stepping to engageTauMs total
    const remainingToTauSteps = Math.round(
      (POINTER_FOLLOWER_DEFAULTS.engageTauMs - 220) / 10,
    );
    for (let i = 0; i < remainingToTauSteps; i += 1) {
      stepPointerFollower(follower, 0.01);
    }

    const expectedOneTau = POINTER_FOLLOWER_DEFAULTS.maxEngagement * (1 - Math.exp(-1));
    expect(Math.abs(follower.engagement - expectedOneTau)).toBeLessThanOrEqual(0.02);

    // Continue stepping for several seconds: engagement approaches and never exceeds maxEngagement
    for (let i = 0; i < 200; i += 1) {
      stepPointerFollower(follower, 0.05);
      expect(follower.engagement).toBeLessThanOrEqual(POINTER_FOLLOWER_DEFAULTS.maxEngagement);
      expect(follower.engagement).toBeGreaterThan(0);
    }
    expect(follower.engagement).toBeCloseTo(POINTER_FOLLOWER_DEFAULTS.maxEngagement, 4);

    // Release pointer: engagement decreases monotonically, stays >= 5% max across the first 1 s, and snaps to exact 0
    releasePointer(follower);
    let prevEngagement = follower.engagement;
    let timeToFivePercentSec = 0;
    const fivePercentThreshold = 0.05 * POINTER_FOLLOWER_DEFAULTS.maxEngagement;
    for (let i = 1; i <= 400; i += 1) {
      stepPointerFollower(follower, 0.05);
      expect(follower.engagement).toBeLessThanOrEqual(prevEngagement);
      expect(follower.engagement).toBeGreaterThanOrEqual(0);
      prevEngagement = follower.engagement;
      if (timeToFivePercentSec === 0 && follower.engagement < fivePercentThreshold) {
        timeToFivePercentSec = i * 0.05;
      }
      if (follower.engagement === 0) {
        break;
      }
    }
    expect(timeToFivePercentSec).toBeGreaterThanOrEqual(1);
    expect(follower.engagement).toBe(0);
  });

  it('(4) directional steering: moving target left at 1500 px/s increases angle(steer, baseDir) <= 65 deg with (-steer) aligned with motion, keeps |steer| = 1, and snaps back to baseDir after release', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
    let targetX = 1000;
    const targetY = 300;
    const speedPxPerSec = -1500; // moving left (-x)
    const dt = 1 / 60;

    setPointerTarget(follower, targetX, targetY, 'mouse');

    const angleBetweenDeg = (ax: number, ay: number, bx: number, by: number): number => {
      const dot = Math.max(-1, Math.min(1, ax * bx + ay * by));
      return (Math.acos(dot) * 180) / Math.PI;
    };

    let prevAngleDeg = 0;
    let maxAngleDeg = 0;

    for (let frame = 0; frame < 60; frame += 1) {
      targetX += speedPxPerSec * dt;
      setPointerTarget(follower, targetX, targetY, 'mouse');
      stepPointerFollower(follower, dt);

      const norm = Math.hypot(follower.steerX, follower.steerY);
      expect(Math.abs(norm - 1)).toBeLessThanOrEqual(1e-6);

      const angleDeg = angleBetweenDeg(follower.steerX, follower.steerY, BASE_DIR_X, BASE_DIR_Y);
      expect(angleDeg).toBeGreaterThanOrEqual(prevAngleDeg - 1e-6);
      expect(angleDeg).toBeLessThanOrEqual(65);
      prevAngleDeg = angleDeg;
      if (angleDeg > maxAngleDeg) maxAngleDeg = angleDeg;

      // Crest travel direction is -steer; moving left (-1, 0) means (-steer) · (-1, 0) = +steerX > 0
      const crestTravelX = -follower.steerX;
      const dotWithLeftMotion = crestTravelX * -1;
      expect(dotWithLeftMotion).toBeGreaterThan(0);
    }

    expect(maxAngleDeg).toBeGreaterThan(5);
    expect(maxAngleDeg).toBeLessThanOrEqual(65);

    // Release pointer and step until steer snaps back to exact baseDir
    releasePointer(follower);
    for (let frame = 0; frame < 300; frame += 1) {
      stepPointerFollower(follower, 0.05);
      const norm = Math.hypot(follower.steerX, follower.steerY);
      expect(Math.abs(norm - 1)).toBeLessThanOrEqual(1e-6);
    }

    expect(follower.steerX).toBe(follower.baseDirX);
    expect(follower.steerY).toBe(follower.baseDirY);
  });

  it('(5) steering does not degenerate or produce NaN when motion is directly opposite to base crest travel (-baseDir)', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
    // Base crest travel is T0 = -baseDir. Moving in +baseDir is directly opposite to T0.
    let x = 0;
    let y = 0;
    const speed = 2500;
    const dt = 1 / 60;

    setPointerTarget(follower, x, y, 'mouse');

    for (let frame = 0; frame < 90; frame += 1) {
      x += BASE_DIR_X * speed * dt;
      y += BASE_DIR_Y * speed * dt;
      setPointerTarget(follower, x, y, 'mouse');
      stepPointerFollower(follower, dt);

      expect(Number.isFinite(follower.steerX)).toBe(true);
      expect(Number.isFinite(follower.steerY)).toBe(true);
      expect(Number.isFinite(follower.focusX)).toBe(true);
      expect(Number.isFinite(follower.focusY)).toBe(true);
      expect(Math.abs(Math.hypot(follower.steerX, follower.steerY) - 1)).toBeLessThanOrEqual(1e-6);
    }
  });

  it('(6) ignores NaN/Infinity in setPointerTarget and dtSeconds', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);

    // Non-finite target when inactive -> ignored, remains inactive at origin
    setPointerTarget(follower, Number.NaN, 100, 'mouse');
    setPointerTarget(follower, 100, Number.POSITIVE_INFINITY, 'touch');
    setPointerTarget(follower, Number.NEGATIVE_INFINITY, Number.NaN, 'mouse');
    expect(follower.active).toBe(false);
    expect(follower.targetX).toBe(0);
    expect(follower.targetY).toBe(0);

    // Valid target -> engages
    setPointerTarget(follower, 250, 350, 'mouse');
    stepPointerFollower(follower, 1 / 60);
    const snapshot = { ...follower };

    // Non-finite target while active -> ignored, preserves state
    setPointerTarget(follower, Number.NaN, 500, 'mouse');
    setPointerTarget(follower, 500, Number.POSITIVE_INFINITY, 'mouse');
    expect(follower.targetX).toBe(snapshot.targetX);
    expect(follower.targetY).toBe(snapshot.targetY);

    // Non-finite or negative dt -> no state mutation and no NaN
    for (const badDt of [Number.NaN, -0.05, Number.NEGATIVE_INFINITY]) {
      stepPointerFollower(follower, badDt);
      expect(follower.focusX).toBe(snapshot.focusX);
      expect(follower.focusY).toBe(snapshot.focusY);
      expect(follower.engagement).toBe(snapshot.engagement);
      expect(follower.steerX).toBe(snapshot.steerX);
      expect(follower.steerY).toBe(snapshot.steerY);
    }

    // Positive Infinity dt is safely ignored (non-finite) without NaN
    stepPointerFollower(follower, Number.POSITIVE_INFINITY);
    expect(Number.isFinite(follower.focusX)).toBe(true);
    expect(Number.isFinite(follower.focusY)).toBe(true);
    expect(Number.isFinite(follower.engagement)).toBe(true);
    expect(Number.isFinite(follower.steerX)).toBe(true);
    expect(Number.isFinite(follower.steerY)).toBe(true);
  });

  it('(7) resetPointerFollower restores the initial state', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
    const initial: PointerFollower = { ...follower };

    setPointerTarget(follower, 400, 250, 'touch');
    for (let i = 0; i < 20; i += 1) {
      setPointerTarget(follower, 400 - i * 15, 250 + i * 10, 'touch');
      stepPointerFollower(follower, 1 / 60);
    }

    expect(follower.active).toBe(true);
    expect(follower.engagement).toBeGreaterThan(0);
    expect(follower.focusX).not.toBe(0);

    resetPointerFollower(follower);
    expect(follower).toEqual(initial);
  });

  it('(8) follower object structurally satisfies WaveInteraction and is accepted by stepDots', () => {
    const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
    const interaction: WaveInteraction = follower;

    const field = createDotField({
      width: 480,
      height: 320,
      gap: 24,
      mode: 'grid',
    });

    setPointerTarget(follower, 240, 160, 'mouse');
    stepPointerFollower(follower, 1 / 60);

    stepDots(field, 1 / 60, undefined, interaction);
    stepDots(field, 1 / 60, undefined, follower);

    expect(field.phaseSettled).toBe(false);
    for (let i = 0; i < field.count; i += 1) {
      expect(Number.isFinite(field.offsetX[i])).toBe(true);
      expect(Number.isFinite(field.offsetY[i])).toBe(true);
    }
  });

  it('(9) smooth step-response snapshot for mouse and touch on a 200 px target jump at 1/60 s with zero overshoot and engagement(220ms) < 0.5 * maxEngagement (QA 5)', () => {
    const dt = 1 / 60;
    const jumpPx = 200;
    const checkpointFrames = {
      '50ms': 3,
      '100ms': 6,
      '200ms': 12,
      '400ms': 24,
    } as const;

    const runStepResponse = (kind: 'mouse' | 'touch') => {
      const follower = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
      // Initial target at (0, 0) teleports focus to origin at engagement = 0
      setPointerTarget(follower, 0, 0, kind);
      // Step target by +200 px while active so focus follows via critically damped spring
      setPointerTarget(follower, jumpPx, 0, kind);

      const snapshots: Record<string, string> = {};
      let prevFocusX = follower.focusX;
      let engagementAt220ms = 0;

      for (let frame = 1; frame <= 90; frame += 1) {
        stepPointerFollower(follower, dt);
        // Monotonic and zero overshoot
        expect(follower.focusX).toBeGreaterThanOrEqual(prevFocusX - 1e-12);
        expect(follower.focusX).toBeLessThanOrEqual(jumpPx + 1e-9);
        expect(follower.velocityX).toBeGreaterThanOrEqual(-1e-9);
        prevFocusX = follower.focusX;

        if (frame === checkpointFrames['50ms']) {
          snapshots['50ms'] = follower.focusX.toFixed(2);
        } else if (frame === checkpointFrames['100ms']) {
          snapshots['100ms'] = follower.focusX.toFixed(2);
        } else if (frame === checkpointFrames['200ms']) {
          snapshots['200ms'] = follower.focusX.toFixed(2);
        } else if (frame === 13) {
          // 13 / 60 s ≈ 216.7 ms; also check exact 220 ms below
          engagementAt220ms = follower.engagement;
        } else if (frame === checkpointFrames['400ms']) {
          snapshots['400ms'] = follower.focusX.toFixed(2);
        }
      }

      expect(engagementAt220ms).toBeLessThan(0.5 * POINTER_FOLLOWER_DEFAULTS.maxEngagement);
      return snapshots;
    };

    const mouseResponse = runStepResponse('mouse');
    const touchResponse = runStepResponse('touch');

    // Touch is smoother (slower) than mouse at every checkpoint
    expect(Number(touchResponse['50ms'])).toBeLessThan(Number(mouseResponse['50ms']));
    expect(Number(touchResponse['100ms'])).toBeLessThan(Number(mouseResponse['100ms']));
    expect(Number(touchResponse['200ms'])).toBeLessThan(Number(mouseResponse['200ms']));
    expect(Number(touchResponse['400ms'])).toBeLessThan(Number(mouseResponse['400ms']));

    expect({ mouse: mouseResponse, touch: touchResponse }).toMatchInlineSnapshot(`
      {
        "mouse": {
          "100ms": "65.77",
          "200ms": "136.23",
          "400ms": "189.68",
          "50ms": "23.61",
        },
        "touch": {
          "100ms": "40.65",
          "200ms": "99.27",
          "400ms": "169.08",
          "50ms": "13.22",
        },
      }
    `);

    // Exact 220 ms check (13 frames of 1/60 s + remainder 1/300 s = 0.22 s)
    for (const kind of ['mouse', 'touch'] as const) {
      const f = createPointerFollower(BASE_DIR_X, BASE_DIR_Y);
      setPointerTarget(f, 0, 0, kind);
      setPointerTarget(f, jumpPx, 0, kind);
      for (let i = 0; i < 13; i += 1) {
        stepPointerFollower(f, dt);
      }
      stepPointerFollower(f, 0.22 - 13 * dt);
      expect(f.engagement).toBeLessThan(0.5 * POINTER_FOLLOWER_DEFAULTS.maxEngagement);
      expect(f.engagement).toBeCloseTo(
        POINTER_FOLLOWER_DEFAULTS.maxEngagement *
          (1 - Math.exp(-220 / POINTER_FOLLOWER_DEFAULTS.engageTauMs)),
        4,
      );
    }
  });
});
