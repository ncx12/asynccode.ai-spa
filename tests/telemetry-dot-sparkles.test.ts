import { describe, expect, it } from 'vitest';
import { createLoginDotSimulation } from '../src/lib/loginDotSimulation';
import {
  SPARKLE_TUNING,
  VSCODE_SPARKLE_TUNING,
  createSparkleField,
  drawSparkleField,
  resizeSparkleField,
  sparkleFadePx,
  stepSparkles,
  type SparkleState,
} from '../src/lib/telemetryDotSparkles';
import { dotColor } from '../src/lib/loginDotSimulation';

function recordingContext() {
  const calls: any[] = [];
  const ctx = {
    fillStyle: '',
    clearRect: (...args: any[]) => calls.push(['clearRect', ...args]),
    beginPath: () => calls.push(['beginPath']),
    arc: (x: number, y: number, r: number) => calls.push(['arc', x, y, r]),
    fill: () => calls.push(['fill', ctx.fillStyle]),
  } as unknown as CanvasRenderingContext2D;
  const radii = () => calls.filter((c) => c[0] === 'arc').map((c) => c[3] as number);
  const alphas = () =>
    calls
      .filter((c) => c[0] === 'fill')
      .map((c) => Number((c[1] as string).match(/rgba\(\d+, \d+, \d+, ([0-9.]+)\)/)?.[1] ?? '0'));
  return { ctx, radii, alphas };
}

function distance(field: SparkleState, a: number, b: number) {
  return Math.hypot(field.dots[a].x - field.dots[b].x, field.dots[a].y - field.dots[b].y);
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('telemetry dot sparkles', () => {
  it('creates a grid identical to login simulation and draws base dots with expected radius and color', () => {
    const sim = createLoginDotSimulation(800, 600);
    const field = createSparkleField(800, 600, seededRandom(1));
    expect(field.dots).toEqual(sim.dots);

    const calls: any[] = [];
    const ctx = {
      fillStyle: '',
      clearRect: (...args: any[]) => calls.push(['clearRect', ...args]),
      beginPath: () => calls.push(['beginPath']),
      arc: (x: number, y: number, r: number) => calls.push(['arc', x, y, r]),
      fill: () => calls.push(['fill', ctx.fillStyle]),
    } as unknown as CanvasRenderingContext2D;

    drawSparkleField(ctx, field, false);
    expect(calls[0]).toEqual(['clearRect', 0, 0, 800, 600]);
    // Validate a couple of arcs
    const arcCalls = calls.filter((c) => c[0] === 'arc');
    expect(arcCalls.length).toBe(sim.dots.length);
    expect(arcCalls[0][3]).toBeCloseTo(1.3, 6);

    // Base color with alpha 0.25 and no highlight
    const fillCalls = calls.filter((c) => c[0] === 'fill');
    expect(fillCalls.length).toBe(sim.dots.length);
    expect(fillCalls[0][1]).toBe(dotColor(0, 0.25));
  });

  it('sparkle groups affect only members within 1.5x spacing and respect radius/alpha caps', () => {
    const rng = seededRandom(2);
    const field = createSparkleField(800, 600, rng);

    // Advance until some group is mid-flash (first flashes start after a random wait of up to one cycle).
    const before = structuredClone(field.sparkles);
    for (let i = 0; i < 400 && !field.sparkles.some((s) => s.age > SPARKLE_TUNING.rise && s.age < s.duration); i += 1) {
      stepSparkles(field, 0.05, rng);
    }

    const calls: any[] = [];
    const ctx = {
      fillStyle: '',
      clearRect: (...args: any[]) => calls.push(['clearRect', ...args]),
      beginPath: () => calls.push(['beginPath']),
      arc: (x: number, y: number, r: number) => calls.push(['arc', x, y, r]),
      fill: () => calls.push(['fill', ctx.fillStyle]),
    } as unknown as CanvasRenderingContext2D;

    drawSparkleField(ctx, field, true);
    const arcs = calls.filter((c) => c[0] === 'arc');
    const fills = calls.filter((c) => c[0] === 'fill').map((c) => c[1]);

    // Verify some dots got boosted above base
    let boosted = 0;
    for (let i = 0; i < arcs.length; i += 1) {
      const r = arcs[i][3] as number;
      const a = Number((fills[i] as string).match(/rgba\(\d+, \d+, \d+, ([0-9.]+)\)/)?.[1] ?? '0');
      if (r > 1.3 + 1e-6 || a > 0.25 + 1e-6) boosted += 1;
      expect(a).toBeLessThanOrEqual(SPARKLE_TUNING.peakAlpha + 1e-6);
      expect(r).toBeLessThanOrEqual(SPARKLE_TUNING.peakRadius + 1e-6);
    }
    expect(boosted).toBeGreaterThan(0);

    // Group membership distance check
    const radius = field.spacing * 1.5 + 1e-8;
    for (const s of field.sparkles) {
      const origin = field.dots[s.origin];
      for (const idx of s.members) {
        const d = field.dots[idx];
        expect(Math.hypot(d.x - origin.x, d.y - origin.y)).toBeLessThanOrEqual(radius);
      }
    }

    // After a full cycle (flash + rest), at least one sparkle should respawn (its age resets).
    expect(before.length).toBe(field.sparkles.length);
    let respawned = false;
    // Because step dt is clamped to 0.05, accumulate enough simulated time to exceed duration + rest.
    for (let t = 0; t < 400; t += 1) {
      const prevAges = field.sparkles.map((s) => s.age);
      stepSparkles(field, 0.1, rng); // advances by 0.05 each call
      for (let i = 0; i < field.sparkles.length; i += 1) {
        if (field.sparkles[i].age < prevAges[i]) respawned = true;
      }
      if (respawned) break;
    }
    expect(respawned).toBe(true);
  });

  it('does not sparkle when animate=false and handles zero size without exceptions', () => {
    const field = createSparkleField(0, 0);
    expect(field.dots.length).toBe(0);
    const ctx = {
      fillStyle: '',
      clearRect: () => {},
      beginPath: () => {},
      arc: () => {},
      fill: () => {},
    } as unknown as CanvasRenderingContext2D;
    expect(() => drawSparkleField(ctx, field, false)).not.toThrow();

    const field2 = createSparkleField(800, 600);
    const calls: any[] = [];
    const spyCtx = {
      fillStyle: '',
      clearRect: (...args: any[]) => calls.push(['clearRect', ...args]),
      beginPath: () => calls.push(['beginPath']),
      arc: (x: number, y: number, r: number) => calls.push(['arc', x, y, r]),
      fill: () => calls.push(['fill', spyCtx.fillStyle]),
    } as unknown as CanvasRenderingContext2D;
    drawSparkleField(spyCtx, field2, false);
    const fills = calls.filter((c) => c[0] === 'fill').map((c) => c[1]);
    // All fills should be base color without highlight
    for (const f of fills) expect(f).toBe(dotColor(0, 0.25));
  });

  it('rebuilds dots and sparkles on resize', () => {
    const rng = seededRandom(3);
    const field = createSparkleField(400, 300, rng);
    const firstDots = field.dots;
    resizeSparkleField(field, 800, 600, rng);
    expect(field.dots).not.toBe(firstDots);
    expect(field.dots.length).toBe(createLoginDotSimulation(800, 600).dots.length);
  });

  it('builds groups of 4–9 nearby members, origin first, with delays strictly increasing by member rank', () => {
    const rng = seededRandom(4);
    const field = createSparkleField(1440, 900, rng);
    for (let cycle = 0; cycle < 3; cycle += 1) {
      for (const s of field.sparkles) {
        expect(s.members.length).toBeGreaterThanOrEqual(SPARKLE_TUNING.minMembers);
        expect(s.members.length).toBeLessThanOrEqual(SPARKLE_TUNING.maxMembers);
        expect(s.members[0]).toBe(s.origin);
        expect(s.delays[0]).toBe(0);
        expect(s.peaks[0]).toBe(1);
        const radius = SPARKLE_TUNING.memberRadiusFactor * field.spacing + 1e-8;
        for (let m = 1; m < s.members.length; m += 1) {
          const dist = distance(field, s.members[m], s.origin);
          expect(dist).toBeLessThanOrEqual(radius);
          expect(s.peaks[m]).toBeGreaterThanOrEqual(SPARKLE_TUNING.edgeFloor - 1e-9);
          expect(s.peaks[m]).toBeLessThan(1);
          // Rank-based stagger: each member ignites at least (stepDelay − jitter) after the previous one,
          // so equidistant neighbours never flash together as a cross.
          expect(s.delays[m] - s.delays[m - 1]).toBeGreaterThanOrEqual(
            SPARKLE_TUNING.stepDelay - SPARKLE_TUNING.delayJitter - 1e-9,
          );
        }
      }
      for (let t = 0; t < 120; t += 1) stepSparkles(field, 0.05, rng);
    }
  });

  it('staggers ignition: while rising the origin is brighter than the farthest member', () => {
    const field = createSparkleField(800, 600, seededRandom(5));
    const sparkle = field.sparkles[0];
    const last = sparkle.members.length - 1;
    const farthest = sparkle.members[last];
    field.sparkles = [sparkle];
    // Farthest member has just started (t = jitter-sized), origin is well into its rise.
    sparkle.age = sparkle.delays[last] + 0.01;
    const { ctx, radii, alphas } = recordingContext();
    drawSparkleField(ctx, field, true);
    expect(radii()[sparkle.origin]).toBeGreaterThan(radii()[farthest] + 0.05);
    expect(alphas()[sparkle.origin]).toBeGreaterThan(alphas()[farthest]);

    // Fading is staggered too: when the origin has fully faded, the farthest member still glows.
    const { rise, hold, fall } = SPARKLE_TUNING;
    sparkle.age = rise + hold + fall + 0.001;
    const fade = recordingContext();
    drawSparkleField(fade.ctx, field, true);
    expect(fade.radii()[sparkle.origin]).toBeCloseTo(1.3, 6);
    expect(fade.radii()[farthest]).toBeGreaterThan(1.3);
  });

  it('when the origin peaks, at least one member is still rising, and the farthest member keeps a visible peak', () => {
    const field = createSparkleField(1440, 900, seededRandom(12));
    const sparkle = field.sparkles.find((s) => s.members.length >= SPARKLE_TUNING.minMembers)!;
    field.sparkles = [sparkle];
    const last = sparkle.members.length - 1;
    const farthest = sparkle.members[last];

    sparkle.age = SPARKLE_TUNING.rise + 0.001; // origin just reached its peak
    const atOriginPeak = recordingContext();
    drawSparkleField(atOriginPeak.ctx, field, true);
    expect(atOriginPeak.alphas()[farthest]).toBeLessThan(
      0.25 + (SPARKLE_TUNING.peakAlpha - 0.25) * sparkle.peaks[last] - 1e-3,
    );

    sparkle.age = sparkle.delays[last] + SPARKLE_TUNING.rise + 0.001; // farthest member at its peak
    const atEdgePeak = recordingContext();
    drawSparkleField(atEdgePeak.ctx, field, true);
    expect(atEdgePeak.alphas()[farthest]).toBeGreaterThan(
      0.25 + 0.5 * (SPARKLE_TUNING.peakAlpha - 0.25) * SPARKLE_TUNING.edgeFloor,
    );
  });

  it('reaches a clearly visible peak above the previous 0.52 alpha cap', () => {
    const field = createSparkleField(800, 600, seededRandom(6));
    const sparkle = field.sparkles[0];
    field.sparkles = [sparkle];
    sparkle.age = SPARKLE_TUNING.rise + 0.01; // origin in hold phase
    const { ctx, radii, alphas } = recordingContext();
    drawSparkleField(ctx, field, true);
    expect(alphas()[sparkle.origin]).toBeGreaterThan(0.52);
    expect(alphas()[sparkle.origin]).toBeCloseTo(SPARKLE_TUNING.peakAlpha, 3);
    expect(radii()[sparkle.origin]).toBeCloseTo(SPARKLE_TUNING.peakRadius, 3);
  });

  it('scales the number of groups with section area', () => {
    expect(createSparkleField(1440, 900, seededRandom(7)).sparkles.length).toBeGreaterThan(4);
    expect(createSparkleField(1440, 2800, seededRandom(7)).sparkles.length).toBe(SPARKLE_TUNING.maxGroups);
    const mobile = createSparkleField(390, 844, seededRandom(8));
    expect(mobile.sparkles.length).toBeGreaterThanOrEqual(SPARKLE_TUNING.minGroups);
    expect(mobile.sparkles.length).toBeLessThanOrEqual(mobile.dots.length);
    expect(createSparkleField(390, 600, seededRandom(8)).sparkles.length).toBeGreaterThanOrEqual(1);
    expect(createSparkleField(1440, 900, seededRandom(7)).sparkles.length).toBeLessThanOrEqual(
      SPARKLE_TUNING.maxGroups,
    );
  });

  it('derives the origin band from the CSS mask fade (clamp(96px, 18%, 240px))', () => {
    expect(sparkleFadePx(300)).toBe(96);
    expect(sparkleFadePx(1000)).toBeCloseTo(180, 6);
    expect(sparkleFadePx(2800)).toBe(240);
  });

  it('places origins in the unmasked band (incl. right under the heading) and keeps groups apart', () => {
    for (const [w, h, seed] of [
      [1440, 2800, 13],
      [390, 4500, 14],
      [1440, 900, 9],
    ] as const) {
      const field = createSparkleField(w, h, seededRandom(seed));
      // minOriginGap is a best-effort target (bounded attempts, most isolated fallback); groups must never overlap.
      const minGap = 2 * SPARKLE_TUNING.memberRadiusFactor * field.spacing;
      field.sparkles.forEach((s, i) => {
        const { x, y } = field.dots[s.origin];
        const fade = sparkleFadePx(h);
        expect(y).toBeGreaterThanOrEqual(fade);
        expect(y).toBeLessThanOrEqual(h - fade);
        expect(x).toBeGreaterThanOrEqual(field.spacing);
        expect(x).toBeLessThanOrEqual(w - field.spacing);
        for (let j = 0; j < i; j += 1) {
          expect(distance(field, s.origin, field.sparkles[j].origin)).toBeGreaterThanOrEqual(minGap);
        }
      });
    }
  });

  it('desynchronises groups: initial phases differ', () => {
    const field = createSparkleField(1440, 900, seededRandom(11));
    const ages = field.sparkles.map((s) => s.age);
    expect(new Set(ages.map((a) => a.toFixed(3))).size).toBe(ages.length);
    for (const a of ages) expect(a).toBeLessThanOrEqual(0);
  });

  describe('VSCODE_SPARKLE_TUNING preset (#vscode emerging dot field)', () => {
    it('leaves the canvas completely clear (zero fill/arc calls) when animate=false (prefers-reduced-motion)', () => {
      const field = createSparkleField(1200, 800, seededRandom(21), VSCODE_SPARKLE_TUNING);
      expect(field.tuning).toBe(VSCODE_SPARKLE_TUNING);
      expect(VSCODE_SPARKLE_TUNING.baseAlpha).toBe(0);
      expect(SPARKLE_TUNING.baseAlpha).toBe(0.25);

      const calls: any[] = [];
      const ctx = {
        fillStyle: '',
        clearRect: (...args: any[]) => calls.push(['clearRect', ...args]),
        beginPath: () => calls.push(['beginPath']),
        arc: (x: number, y: number, r: number) => calls.push(['arc', x, y, r]),
        fill: () => calls.push(['fill', ctx.fillStyle]),
      } as unknown as CanvasRenderingContext2D;

      drawSparkleField(ctx, field, false);
      expect(calls).toEqual([['clearRect', 0, 0, 1200, 800]]);
    });

    it('draws only actively flashing dots with alpha > 0 when animate=true and leaves inactive dots undrawn', () => {
      const rng = seededRandom(22);
      const field = createSparkleField(1200, 800, rng, VSCODE_SPARKLE_TUNING);

      // Force all sparkles into waiting state first: even with animate=true, nothing should be drawn.
      for (const s of field.sparkles) s.age = -0.5;
      const idle = recordingContext();
      drawSparkleField(idle.ctx, field, true);
      expect(idle.alphas()).toHaveLength(0);
      expect(idle.radii()).toHaveLength(0);

      // Advance until at least one sparkle is actively flashing, then verify only active members are drawn.
      for (
        let i = 0;
        i < 400 && !field.sparkles.some((s) => s.age > VSCODE_SPARKLE_TUNING.rise && s.age < s.duration);
        i += 1
      ) {
        stepSparkles(field, 0.05, rng);
      }

      const active = recordingContext();
      drawSparkleField(active.ctx, field, true);
      const alphas = active.alphas();
      const radii = active.radii();

      expect(alphas.length).toBeGreaterThan(0);
      expect(alphas.length).toBeLessThan(field.dots.length);
      for (let i = 0; i < alphas.length; i += 1) {
        expect(alphas[i]).toBeGreaterThan(0);
        expect(alphas[i]).toBeLessThanOrEqual(VSCODE_SPARKLE_TUNING.peakAlpha + 1e-6);
        expect(radii[i]).toBeGreaterThan(1.3);
        expect(radii[i]).toBeLessThanOrEqual(VSCODE_SPARKLE_TUNING.peakRadius + 1e-6);
      }
    });

    it('spawns significantly more parallel groups and uses shorter rest intervals than SPARKLE_TUNING', () => {
      for (const [w, h] of [
        [390, 844],
        [1280, 900],
        [1440, 1400],
        [1440, 2800],
      ] as const) {
        const telemetryField = createSparkleField(w, h, seededRandom(31), SPARKLE_TUNING);
        const vscodeField = createSparkleField(w, h, seededRandom(31), VSCODE_SPARKLE_TUNING);
        expect(vscodeField.sparkles.length).toBeGreaterThan(telemetryField.sparkles.length);
      }

      expect(VSCODE_SPARKLE_TUNING.restMin).toBeLessThan(SPARKLE_TUNING.restMin);
      expect(VSCODE_SPARKLE_TUNING.restMax).toBeLessThan(SPARKLE_TUNING.restMax);

      const rng = seededRandom(32);
      const field = createSparkleField(1440, 1200, rng, VSCODE_SPARKLE_TUNING);
      for (const s of field.sparkles) {
        expect(s.rest).toBeGreaterThanOrEqual(VSCODE_SPARKLE_TUNING.restMin);
        expect(s.rest).toBeLessThanOrEqual(VSCODE_SPARKLE_TUNING.restMax);
      }

      // Preserve VSCODE_SPARKLE_TUNING across resize and respawns.
      resizeSparkleField(field, 1440, 1600, rng);
      expect(field.tuning).toBe(VSCODE_SPARKLE_TUNING);
      expect(field.sparkles.length).toBeGreaterThan(SPARKLE_TUNING.maxGroups);
      for (let t = 0; t < 160; t += 1) stepSparkles(field, 0.05, rng);
      for (const s of field.sparkles) {
        expect(s.rest).toBeGreaterThanOrEqual(VSCODE_SPARKLE_TUNING.restMin);
        expect(s.rest).toBeLessThanOrEqual(VSCODE_SPARKLE_TUNING.restMax);
      }
    });
  });
});
