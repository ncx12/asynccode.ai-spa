import { describe, expect, it } from 'vitest';
import { createLoginDotSimulation } from '../src/lib/loginDotSimulation';
import { createSparkleField, drawSparkleField, resizeSparkleField, stepSparkles } from '../src/lib/telemetryDotSparkles';
import { dotColor } from '../src/lib/loginDotSimulation';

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

    // Step through half the duration to get some envelope
    const before = structuredClone(field.sparkles);
    for (let i = 0; i < 20; i += 1) stepSparkles(field, 0.1, rng);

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
      expect(a).toBeLessThanOrEqual(0.52 + 1e-6);
      expect(r).toBeLessThanOrEqual(2.05 + 1e-6);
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

    // After full cycle, at least one sparkle should respawn
    const agesBefore = before.map((s) => s.age);
    let respawned = false;
    // Because step dt is clamped to 0.05, accumulate enough simulated time to exceed duration.
    for (let t = 0; t < 200; t += 1) {
      stepSparkles(field, 0.1, rng); // advances by 0.05 each call
      for (let i = 0; i < field.sparkles.length; i += 1) {
        if (field.sparkles[i].age < agesBefore[i]) respawned = true;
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
});
