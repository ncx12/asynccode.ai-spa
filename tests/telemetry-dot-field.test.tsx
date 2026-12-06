import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProductVisuals from '../src/components/ProductVisuals';

function installBrowser(reduced = false) {
  const frames = new Map<number, FrameRequestCallback>();
  let nextId = 0;
  let hidden = false;
  let intersection: IntersectionObserverCallback;
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  const request = vi.fn((callback: FrameRequestCallback) => {
    frames.set(++nextId, callback);
    return nextId;
  });
  const cancel = vi.fn((id: number) => { frames.delete(id); });
  const ioObserve = vi.fn();
  const ioDisconnect = vi.fn();
  const resizeObserve = vi.fn();
  const resizeDisconnect = vi.fn();
  const context = {
    clearRect: vi.fn(), setTransform: vi.fn(), beginPath: vi.fn(),
    arc: vi.fn(), fill: vi.fn(), fillStyle: '',
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(DOMRect.fromRect({ width: 336, height: 224 }));
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
  vi.stubGlobal('matchMedia', () => motion);
  vi.stubGlobal('requestAnimationFrame', request);
  vi.stubGlobal('cancelAnimationFrame', cancel);
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback) { intersection = callback; }
    observe = ioObserve;
    disconnect = ioDisconnect;
  });
  vi.stubGlobal('ResizeObserver', class {
    observe = resizeObserve;
    disconnect = resizeDisconnect;
  });
  return {
    frames, request, cancel, context, motion, ioObserve, ioDisconnect, resizeObserve, resizeDisconnect,
    intersect(value: boolean) {
      act(() => intersection([{ isIntersecting: value } as IntersectionObserverEntry], {} as IntersectionObserver));
    },
    setHidden(value: boolean) {
      hidden = value;
      act(() => document.dispatchEvent(new Event('visibilitychange')));
    },
    setReduced(value: boolean) {
      motion.matches = value;
      act(() => motion.dispatchEvent(Object.assign(new Event('change'), { matches: value })));
    },
    frame() {
      const pending = [...frames.values()];
      frames.clear();
      act(() => pending.forEach((callback) => callback(100)));
    },
  };
}

let host: HTMLDivElement;
let root: Root | undefined;
function mount() {
  root = createRoot(host);
  act(() => root?.render(<ProductVisuals />));
  return host.querySelector<HTMLElement>('#telemetry')!;
}
function unmount() {
  act(() => root?.unmount());
  root = undefined;
}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  unmount();
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Telemetry dot field lifecycle', () => {
  it('places a decorative canvas first and draws once without animation for reduced motion', () => {
    const browser = installBrowser(true);
    const section = mount();
    expect(section.firstElementChild?.matches('canvas.telemetry-dot-field[aria-hidden="true"]')).toBe(true);
    expect(section.children[1].classList.contains('container')).toBe(true);
    expect(browser.context.clearRect).toHaveBeenCalledOnce();
    expect(browser.request).not.toHaveBeenCalled();
    browser.intersect(true);
    expect(browser.request).not.toHaveBeenCalled();
    browser.setReduced(false);
    expect(browser.frames.size).toBe(1);
    browser.setReduced(true);
    expect(browser.frames.size).toBe(0);
    expect(browser.cancel).toHaveBeenCalledOnce();
  });

  it('pauses outside the viewport or in a hidden tab and resumes only when both gates permit', () => {
    const browser = installBrowser();
    mount();
    expect(browser.frames.size).toBe(0);
    browser.intersect(true);
    browser.frame();
    expect(browser.frames.size).toBe(1);
    browser.intersect(false);
    expect(browser.cancel).toHaveBeenCalledTimes(1);
    const draws = browser.context.clearRect.mock.calls.length;
    browser.frame();
    expect(browser.context.clearRect).toHaveBeenCalledTimes(draws);
    expect(browser.frames.size).toBe(0);
    browser.intersect(true);
    expect(browser.frames.size).toBe(1);
    browser.setHidden(true);
    expect(browser.cancel).toHaveBeenCalledTimes(2);
    browser.frame();
    expect(browser.context.clearRect).toHaveBeenCalledTimes(draws);
    expect(browser.frames.size).toBe(0);
    browser.intersect(false);
    browser.setHidden(false);
    expect(browser.frames.size).toBe(0);
    browser.intersect(true);
    expect(browser.frames.size).toBe(1);
    browser.frame();
    expect(browser.context.clearRect).toHaveBeenCalledTimes(draws + 1);
  });

  it('does not register pointer movement and removes observers, listeners and pending frames', () => {
    const browser = installBrowser();
    const addWindow = vi.spyOn(window, 'addEventListener');
    const removeWindow = vi.spyOn(window, 'removeEventListener');
    const addDocument = vi.spyOn(document, 'addEventListener');
    const removeDocument = vi.spyOn(document, 'removeEventListener');
    const addMotion = vi.spyOn(browser.motion, 'addEventListener');
    const removeMotion = vi.spyOn(browser.motion, 'removeEventListener');
    const section = mount();
    expect(browser.ioObserve).toHaveBeenCalledWith(section);
    expect(browser.resizeObserve).toHaveBeenCalledWith(section);
    expect(addWindow.mock.calls.some(([type]) => type === 'pointermove')).toBe(false);
    expect(addDocument.mock.calls.some(([type]) => type === 'pointermove')).toBe(false);
    browser.intersect(true);
    unmount();
    expect(browser.frames.size).toBe(0);
    expect(browser.cancel).toHaveBeenCalledOnce();
    expect(browser.ioDisconnect).toHaveBeenCalledOnce();
    expect(browser.resizeDisconnect).toHaveBeenCalledOnce();
    expect(removeWindow).toHaveBeenCalledWith('resize', addWindow.mock.calls.find(([type]) => type === 'resize')?.[1]);
    expect(removeDocument).toHaveBeenCalledWith('visibilitychange', addDocument.mock.calls.find(([type]) => type === 'visibilitychange')?.[1]);
    expect(removeMotion).toHaveBeenCalledWith('change', addMotion.mock.calls[0][1]);
  });

  it('stays static without IntersectionObserver', () => {
    const browser = installBrowser();
    vi.stubGlobal('IntersectionObserver', undefined);
    mount();
    expect(browser.context.clearRect).toHaveBeenCalledOnce();
    expect(browser.request).not.toHaveBeenCalled();
  });

  it('keeps the canvas non-interactive and fades both edges with a gradient mask', () => {
    const css = readFileSync('src/styles/telemetry-dots.css', 'utf8');
    const rule = css.match(/\.telemetry-dot-field\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(rule).toMatch(/pointer-events\s*:\s*none/);
    expect(rule).toMatch(/(?:^|[;\s])mask-image\s*:\s*linear-gradient\(/);
  });
});
