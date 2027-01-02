import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Hero from '../src/components/Hero';

type DotSample = [x: number, y: number, radius: number, rgba: string];

// Samples captured from module 36319 in the pinned login bundle during T001.
const rest: DotSample = [-4.55034217016741, 118.49856210031918, 1.7504284283290081, 'rgba(131, 155, 255, 0.470)'];
const active: DotSample = [-5.3089113368019945, 118.30305278745588, 1.780940416201754, 'rgba(137, 160, 255, 0.482)'];
const released: DotSample = [-5.199076496671097, 118.29984288949838, 1.7745606075850129, 'rgba(136, 159, 255, 0.479)'];
const resized: DotSample = [116.64187828940604, 218.4149202387188, 1.3410382591348393, 'rgba(132, 141, 172, 0.267)'];
const reduced: DotSample = [116.52913072485012, 217.53173098303083, 1.8864096929563372, 'rgba(138, 144, 161, 0.401)'];

function expectDot(actual: DotSample, expected: DotSample) {
  expect(actual[0]).toBeCloseTo(expected[0], 10);
  expect(actual[1]).toBeCloseTo(expected[1], 10);
  expect(actual[2]).toBeCloseTo(expected[2], 10);
  expect(actual[3]).toBe(expected[3]);
}

function installBrowser() {
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  let width = 336;
  let top = 60;
  let hidden = false;
  let prefersReduced = false;
  let samples: DotSample[] = [];
  let notifyResize: ResizeObserverCallback;
  const disconnect = vi.fn();
  const observe = vi.fn();
  const motion = new EventTarget();
  const context = {
    fillStyle: '',
    clearRect() { samples = []; },
    beginPath() {},
    arc(x: number, y: number, radius: number) {
      samples.push([x, y, radius, this.fillStyle]);
    },
    fill() {},
    setTransform: vi.fn(),
  };
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect')
    .mockImplementation(() => DOMRect.fromRect({ x: 40, y: top, width, height: 224 }));
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
  vi.stubGlobal('devicePixelRatio', 3);
  vi.stubGlobal('matchMedia', (query: string) => query === '(prefers-reduced-motion: reduce)'
    ? Object.assign(motion, { matches: prefersReduced })
    : { matches: false, addEventListener() {}, removeEventListener() {} });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++frameId, callback);
    return frameId;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => { frames.delete(id); });
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: ResizeObserverCallback) { notifyResize = callback; }
    observe = observe;
    disconnect = disconnect;
  });

  return {
    frames, getContext, observe, disconnect, motion, context,
    get samples() { return samples; },
    frame(time: number) {
      const pending = [...frames.values()];
      frames.clear();
      act(() => pending.forEach((callback) => callback(time)));
    },
    pointer(type: string, pointerType: 'mouse' | 'touch', clientX = 140, clientY = 190) {
      const event = new MouseEvent(type, { clientX, clientY, cancelable: true });
      Object.defineProperty(event, 'pointerType', { value: pointerType });
      act(() => { window.dispatchEvent(event); });
      expect(event.defaultPrevented).toBe(false);
    },
    moveHero(nextTop: number) { top = nextTop; },
    resize(nextWidth: number) {
      width = nextWidth;
      act(() => notifyResize([], {} as ResizeObserver));
    },
    setHidden(value: boolean) {
      hidden = value;
      act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    },
    setReduced(value: boolean) {
      prefersReduced = value;
      act(() => { motion.dispatchEvent(Object.assign(new Event('change'), { matches: value })); });
    },
  };
}

let host: HTMLDivElement;
let root: Root | undefined;

function mountHero() {
  root = createRoot(host);
  act(() => root?.render(<Hero />));
  return host.querySelector<HTMLCanvasElement>('#hero > canvas.hero-dot-field')!;
}

function unmountHero() {
  act(() => root?.unmount());
  root = undefined;
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  unmountHero();
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('login dot effect mounted by Hero', () => {
  it.each(['mouse', 'touch'] as const)('matches pinned frames for a burst of %s moves and pointer leave', (kind) => {
    const browser = installBrowser();
    const canvas = mountHero();
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect([canvas.width, canvas.height]).toEqual([672, 448]);
    expect(browser.context.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    expect(browser.samples).toHaveLength(117);
    expectDot(browser.samples[52], rest);
    browser.frame(0);
    browser.pointer('pointermove', kind, 40, 60);
    browser.pointer('pointermove', kind, 40, 190);
    browser.pointer('pointermove', kind);
    expect(browser.frames.size).toBe(1);
    expectDot(browser.samples[52], rest);
    browser.frame(100);
    expectDot(browser.samples[52], active);

    browser.pointer('pointerleave', kind);
    browser.frame(116);
    expectDot(browser.samples[52], released);
    browser.resize(364);
    expect(browser.samples).toHaveLength(126);
    expectDot(browser.samples[116], resized);
    browser.setReduced(true);
    expect(browser.frames.size).toBe(0);
    expectDot(browser.samples[116], reduced);
  });

  it('limits the bulge to 150 px and remaps the last pointer after the hero moves', () => {
    const browser = installBrowser();
    const capture = (interact: boolean, top: number) => {
      browser.moveHero(60);
      mountHero();
      browser.frame(0);
      if (interact) browser.pointer('pointermove', 'mouse', 190, 172);
      browser.moveHero(top);
      window.dispatchEvent(new Event('scroll'));
      browser.frame(100);
      const dots = browser.samples;
      unmountHero();
      return dots;
    };

    const baseline = capture(false, 60);
    const stationary = capture(true, 60);
    // The leftmost dot in row four is exactly 150 px from local (150, 112).
    expectDot(stationary[52], baseline[52]);
    expect(stationary[53][2]).toBeGreaterThan(baseline[53][2]);
    expect(stationary[53][0]).toBeLessThan(baseline[53][0]);
    expect(capture(true, -400)).toEqual(baseline);
  });

  it('keeps touch release and scroll passive, then accepts mouse input immediately', () => {
    const browser = installBrowser();
    const capture = (hybrid: boolean) => {
      mountHero();
      browser.frame(0);
      browser.pointer('pointermove', hybrid ? 'touch' : 'mouse');
      browser.frame(100);
      if (hybrid) {
        browser.pointer('pointerup', 'touch');
        act(() => { window.dispatchEvent(new Event('scroll', { cancelable: true })); });
      }
      browser.frame(116);
      const held = browser.samples;
      browser.pointer('pointermove', 'mouse', 65, 180);
      browser.frame(132);
      const moved = browser.samples;
      unmountHero();
      return { held, moved };
    };
    const mouse = capture(false);
    expect(capture(true)).toEqual(mouse);
    expect(mouse.moved).not.toEqual(mouse.held);
  });

  it('pauses on hide, resumes without a time jump and removes its resources on unmount', () => {
    const browser = installBrowser();
    const addWindow = vi.spyOn(window, 'addEventListener');
    const removeWindow = vi.spyOn(window, 'removeEventListener');
    const addDocument = vi.spyOn(document, 'addEventListener');
    const removeDocument = vi.spyOn(document, 'removeEventListener');
    const addMotion = vi.spyOn(browser.motion, 'addEventListener');
    const removeMotion = vi.spyOn(browser.motion, 'removeEventListener');
    mountHero();
    expect(browser.observe).toHaveBeenCalledWith(host.querySelector('#hero'));
    browser.frame(0);
    browser.pointer('pointermove', 'mouse');
    browser.frame(100);
    browser.setHidden(true);
    expect(browser.frames.size).toBe(0);
    browser.frame(5000);
    expectDot(browser.samples[52], active);
    browser.setHidden(false);
    browser.frame(5000);
    expectDot(browser.samples[52], active);
    browser.frame(5016);
    expectDot(browser.samples[52], released);

    unmountHero();
    expect(browser.frames.size).toBe(0);
    expect(browser.disconnect).toHaveBeenCalledOnce();
    for (const type of ['resize', 'pointermove', 'pointerleave']) {
      const registration = addWindow.mock.calls.find(([event]) => event === type);
      expect(registration?.[2]).toEqual({ passive: true });
      expect(removeWindow).toHaveBeenCalledWith(type, registration?.[1]);
    }
    expect(removeDocument).toHaveBeenCalledWith(
      'visibilitychange', addDocument.mock.calls.find(([type]) => type === 'visibilitychange')?.[1],
    );
    expect(removeMotion).toHaveBeenCalledWith('change', addMotion.mock.calls[0][1]);
  });

  it('draws a static frame when reduced motion is already set and resumes when it clears', () => {
    const browser = installBrowser();
    browser.setReduced(true);
    mountHero();
    expect(browser.frames.size).toBe(0);
    expect(browser.samples).toHaveLength(117);
    expectDot(browser.samples[52], [rest[0], rest[1], rest[2] * 1.45, 'rgba(131, 155, 255, 0.620)']);
    browser.setReduced(false);
    browser.frame(0);
    expectDot(browser.samples[52], rest);
  });

  it.each(['unavailable', 'throws'])('keeps hero content usable when Canvas 2D %s', (failure) => {
    const browser = installBrowser();
    if (failure === 'throws') browser.getContext.mockImplementation(() => { throw new Error('Canvas unavailable'); });
    else browser.getContext.mockReturnValue(null);
    mountHero();
    expect(browser.samples).toHaveLength(0);
    expect(browser.frames.size).toBe(0);
    expect(browser.observe).not.toHaveBeenCalled();
    expect(host.querySelector('#hero-heading')?.textContent).toContain('Run a multi-agent software factory.');
    expect(host.querySelector('#hero .hero-actions a.hero-demo-link[href="#design-partners"]')?.textContent).toBe('Design Partners: 3 mo Team free (5 spots)');
  });

  it('renders the decorative canvas and CTAs on the server without running browser effects', () => {
    const browser = installBrowser();
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('document', undefined);
    const markup = renderToString(<Hero />);
    expect(markup).toContain('<canvas class="hero-dot-field" aria-hidden="true"></canvas>');
    expect(markup).toContain('Start free and get $5 AI credits');
    expect(markup).toContain('href="#design-partners"');
    expect(browser.getContext).not.toHaveBeenCalled();
    expect(browser.frames.size).toBe(0);
  });
});
