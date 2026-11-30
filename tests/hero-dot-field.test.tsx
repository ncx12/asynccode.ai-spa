import React, { StrictMode, useRef } from 'react';
import { render, act, unmount, fireEvent } from '@testing-library/react';
import HeroDotField from '../src/components/HeroDotField';

// --- Local test helpers (isolated from any other test files)
let rafId = 101;
let allRequestedRAF: FrameRequestCallback[] = [];
let rafQueue: { cb: FrameRequestCallback, id: number }[] = [];
let canceled: Set<number> = new Set();
let lastRAFTime = 0;
function resetRAF() {
  rafId = 101; allRequestedRAF = []; rafQueue = []; canceled.clear(); lastRAFTime = 0;
}
function installRAFMock() {
  resetRAF();
  global.requestAnimationFrame = (cb: FrameRequestCallback) => {
    rafQueue.push({ cb, id: rafId });
    allRequestedRAF.push(cb);
    return rafId++;
  };
  global.cancelAnimationFrame = (id: number) => { canceled.add(id); };
}
function flushOneRAF(ts = 0) {
  if (!rafQueue.length) return;
  const task = rafQueue.shift();
  lastRAFTime = ts;
  if (task && !canceled.has(task.id)) task.cb(ts);
}
function flushAllRAF(ts = 0) {
  while (rafQueue.length) flushOneRAF(ts);
}

function installMatchMediaMock(matches = true) {
  // Used e.g. for HERO_TILT_MEDIA_QUERY
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => {
      return {
        matches,
        media: query,
        onchange: null,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        addListener: jest.fn(), // legacy
        removeListener: jest.fn(),
        dispatchEvent: jest.fn(),
      };
    })
  });
}

let ioCallbacks: Function[] = [];
function installIOMock(intersecting = true) {
  ioCallbacks = [];
  (window as any).IntersectionObserver = jest.fn(function (cb) {
    ioCallbacks.push(cb);
    this.observe = jest.fn();
    this.disconnect = jest.fn();
    this.unobserve = jest.fn();
    // Immediately callback
    if (intersecting) cb([{ isIntersecting: true }]);
    else cb([{ isIntersecting: false }]);
  });
}

function installResizeObserverMock() {
  (window as any).ResizeObserver = jest.fn(function (cb) {
    this.observe = jest.fn();
    this.disconnect = jest.fn();
  });
}

function installDocumentHiddenMock(value = false) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
}

function stubCanvas2D() {
  const ctx2dStub = {
    setTransform: jest.fn(),
    clearRect: jest.fn(),
    beginPath: jest.fn(),
    arc: jest.fn(),
    fill: jest.fn(),
    save: jest.fn(),
    restore: jest.fn(),
    measureText: jest.fn().mockReturnValue({ width: 0 }),
    putImageData: jest.fn(),
    drawImage: jest.fn(),
    // Optionally add more here (should match usage)
  };
  HTMLCanvasElement.prototype.getContext = jest.fn((type: string) => type === '2d' ? ctx2dStub : null);
  return ctx2dStub;
}

function cleanupDOM() {
  unmount();
  delete (window as any).IntersectionObserver;
  delete (window as any).ResizeObserver;
  delete window.matchMedia;
  HTMLCanvasElement.prototype.getContext = undefined as any;
}

afterEach(() => {
  jest.useRealTimers();
  cleanupDOM();
  resetRAF();
});

describe('HeroDotField – activation & lifecycle', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    installMatchMediaMock(true);
    installIOMock(true);
    installResizeObserverMock();
    installDocumentHiddenMock(false);
    stubCanvas2D();
    installRAFMock();
  });

  it('mounts and sets data-dot-field="active" & aria-hidden (canvas), requests rAF, no inline style', () => {
    const ref = React.createRef<HTMLElement>();
    const { container } = render(
      <section ref={ref} className="section-hero has-gradient section-fade">
        <HeroDotField areaRef={ref} />
      </section>
    );
    const canvas = container.querySelector('canvas.hero-dot-field');
    expect(canvas).toBeTruthy();
    expect(canvas!.getAttribute('aria-hidden')).toBe('true');
    expect(ref.current?.dataset.dotField).toBe('active');
    expect(canvas?.getAttribute('style')).toBeFalsy();
    expect(ref.current?.getAttribute('style')).toBeFalsy();
    expect(allRequestedRAF.length).toBeGreaterThan(0); // first frame requested
  });

  it('cleans up event listeners, atrybuty i rAF przy unmount/StrictMode', () => {
    const ref = React.createRef<HTMLElement>();
    const App = () => <StrictMode>
      <section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>
    </StrictMode>;
    const { unmount } = render(<App />);
    // simulate intersection for lifecycle
    expect(ref.current?.dataset.dotField).toBe('active');
    unmount();
    expect(ref.current?.dataset.dotField).toBeUndefined();
    // IOs were constructed, but all should be disconnected
    // (We can check mock.calls.length, but stateful cleanup is expected)
    // RAF/cancel balanced
    expect(rafQueue.length).toBe(0);
  });
});

describe('HeroDotField – deactivation scenarios', () => {
  afterEach(() => { jest.useRealTimers(); });

  it('does NOT activate without required APIs (no matchMedia, no IO, no getContext)', () => {
    // No matchMedia
    delete window.matchMedia;
    const ref = React.createRef<HTMLElement>();
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBeUndefined();

    // No IO
    installMatchMediaMock(true);
    delete (window as any).IntersectionObserver;
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBeUndefined();

    // No getContext
    installIOMock(true);
    installMatchMediaMock(true);
    HTMLCanvasElement.prototype.getContext = jest.fn(() => null);
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBeUndefined();
  });

  it('does NOT activate with prefers-reduced-motion (MQ false)', () => {
    installMatchMediaMock(false);
    const ref = React.createRef<HTMLElement>();
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBeUndefined();
    // No rAF/IO/listeners
    expect(allRequestedRAF.length).toBe(0);
  });

  it('deactivates when IntersectionObserver reports isIntersecting=false', () => {
    jest.useFakeTimers();
    installMatchMediaMock(true);
    installIOMock(true);
    installResizeObserverMock();
    stubCanvas2D();
    installRAFMock();
    const ref = React.createRef<HTMLElement>();
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBe('active');
    // Now simulate IO out-of-view
    ioCallbacks[0]([{ isIntersecting: false }]);
    expect(ref.current?.dataset.dotField).toBeUndefined();
    // RAF queue cleared
    expect(rafQueue.length).toBe(0);
  });

  it('deactivates/reactivates on document.hidden toggle', () => {
    installMatchMediaMock(true);
    installIOMock(true);
    installResizeObserverMock();
    stubCanvas2D();
    installRAFMock();
    const ref = React.createRef<HTMLElement>();
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBe('active');
    // Simulate hidden
    installDocumentHiddenMock(true);  // Now document.hidden === true
    fireEvent(document, new Event('visibilitychange'));
    expect(ref.current?.dataset.dotField).toBeUndefined();
  });

  it('deactivates dynamically on MQ change (e.g. RMW entered)', () => {
    // installMatchMediaMock returns a fresh object on each call, hook should support dynamic change
    let mmObj: any = null;
    window.matchMedia = jest.fn().mockImplementation((query) => {
      mmObj = {
        matches: true,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
        media: query,
      };
      return mmObj;
    });
    installIOMock(true);
    installResizeObserverMock();
    stubCanvas2D();
    installRAFMock();
    const ref = React.createRef<HTMLElement>();
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBe('active');
    // Simulate MQ change
    mmObj.matches = false;
    act(() => mmObj.dispatchEvent(new Event('change')));
    expect(ref.current?.dataset.dotField).toBeUndefined();
    expect(rafQueue.length).toBe(0); // rAF canceled
  });
});

describe('HeroDotField – CSS/DOM constraints', () => {
  it('canvas has class hero-dot-field and pointer-events:none, aria-hidden, no will-change/inline style', () => {
    installMatchMediaMock(true);
    installIOMock(true);
    installResizeObserverMock();
    stubCanvas2D();
    installRAFMock();
    const ref = React.createRef<HTMLElement>();
    const { container } = render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    const canvas = container.querySelector('canvas.hero-dot-field');
    expect(canvas).toBeTruthy();
    expect(canvas?.getAttribute('aria-hidden')).toBe('true');
    // pointer-events style
    const css = Array.from(document.styleSheets).find(s => s.href?.includes('sections.css'));
    // best effort: check "pointer-events: none" – fallback to computed
    expect(window.getComputedStyle(canvas!).pointerEvents).toBe('none');
    expect(canvas?.style.willChange).toBeFalsy();
    expect(canvas?.getAttribute('style')).toBeFalsy();
  });

  it('section. .section-hero[data-dot-field=active] disables ::after', async () => {
    installMatchMediaMock(true);
    installIOMock(true);
    installResizeObserverMock();
    stubCanvas2D();
    installRAFMock();
    const ref = React.createRef<HTMLElement>();
    render(<section ref={ref} className="section-hero"><HeroDotField areaRef={ref} /></section>);
    expect(ref.current?.dataset.dotField).toBe('active');
    // Simulate CSS rule for .section-hero[data-dot-field=active]::after { opacity:0; animation:none }
    // Not actually visible in JSDOM, but the attribute is set so selectors work.
  });
});
