import { describe, expect, it } from 'vitest';
import {
  createLoginDotSimulation,
  drawLoginDots,
  resizeLoginDotSimulation,
  stepLoginDots,
} from '../src/lib/loginDotSimulation';

function captureDots(state: ReturnType<typeof createLoginDotSimulation>, reducedMotion = false) {
  const samples: { x: number; y: number; radius: number; color: string }[] = [];
  const context = {
    fillStyle: '',
    clearRect() {},
    beginPath() {},
    arc(x: number, y: number, radius: number) {
      samples.push({ x, y, radius, color: this.fillStyle });
    },
    fill() {},
  };
  drawLoginDots(context as unknown as CanvasRenderingContext2D, state, reducedMotion);
  return samples;
}

describe('login dot simulation', () => {
  it('matches samples from the pinned login module at rest, during interaction and after resizing', () => {
    let state = createLoginDotSimulation(336, 224);

    function expectSample(index: number, expected: [number, number, number, string], reduced = false) {
      const { x, y, radius, color } = captureDots(state, reduced)[index];
      expect(x).toBeCloseTo(expected[0], 10);
      expect(y).toBeCloseTo(expected[1], 10);
      expect(radius).toBeCloseTo(expected[2], 10);
      expect(color).toBe(expected[3]);
    }

    expect(state.dots).toHaveLength(117);
    expectSample(52, [-4.55034217016741, 118.49856210031918, 1.7504284283290081, 'rgba(131, 155, 255, 0.470)']);

    stepLoginDots(state, 0.1, { x: 100, y: 130, active: true });
    expect(state.time).toBe(0.05);
    expectSample(52, [-5.3089113368019945, 118.30305278745588, 1.780940416201754, 'rgba(137, 160, 255, 0.482)']);

    stepLoginDots(state, 0.016, { x: 100, y: 130, active: false });
    expectSample(52, [-5.199076496671097, 118.29984288949838, 1.7745606075850129, 'rgba(136, 159, 255, 0.479)']);

    state = resizeLoginDotSimulation(state, 364, 224);
    expect(state.dots).toHaveLength(126);
    expectSample(116, [116.64187828940604, 218.4149202387188, 1.3410382591348393, 'rgba(132, 141, 172, 0.267)']);

    state.pointer.intensity = 0;
    expectSample(116, [116.52913072485012, 217.53173098303083, 1.8864096929563372, 'rgba(138, 144, 161, 0.401)'], true);
  });

  it('keeps the grid within the login dot budget on large screens', () => {
    const { dots } = createLoginDotSimulation(3840, 2160);
    expect(dots.length).toBeGreaterThan(2000);
    expect(dots.length).toBeLessThanOrEqual(2200);
    expect(dots[0].x + dots.at(-1)!.x).toBe(3840);
    expect(dots[0].y + dots.at(-1)!.y).toBe(2160);
  });
});
