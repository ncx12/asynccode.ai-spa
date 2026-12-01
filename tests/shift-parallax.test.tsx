import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, StrictMode, createRef, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TheShift from '../src/components/TheShift';
import {
  COARSE_POINTER_MEDIA_QUERY,
  POINTER_PARALLAX_MEDIA_QUERY,
  TILT_RANGE_DEG,
  usePointerParallax,
} from '../src/hooks/usePointerParallax';
import {
  AUDIT_GRID_PARALLAX_MAX_OFFSET_PX,
  PARALLAX_MAX_OFFSET_PX,
  PARALLAX_SMOOTH_MS,
  TOUCH_MOUSE_GUARD_MS,
  parallaxSmoothingAlpha,
} from '../src/lib/parallax';

const projectRoot = resolve(__dirname, '..');

type GlobalPropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

interface MatchMediaController {
  readonly mockFn: ReturnType<typeof vi.fn>;
  readonly getChangeListenerCount: (query?: string) => number;
  readonly setQueryMatches: (query: string, nextMatches: boolean) => void;
}

interface ObserverRecord {
  readonly target: Element;
  readonly disconnectSpy: ReturnType<typeof vi.fn>;
  readonly trigger: (isIntersecting: boolean) => void;
}

interface IntersectionObserverController {
  readonly mockCtor: ReturnType<typeof vi.fn>;
  readonly instances: ObserverRecord[];
  readonly setLatestIntersecting: (isIntersecting: boolean) => void;
}

interface RafController {
  readonly requestSpy: ReturnType<typeof vi.fn>;
  readonly cancelSpy: ReturnType<typeof vi.fn>;
  readonly pendingCount: () => number;
  readonly flushNext: (timestamp?: number) => void;
  readonly flushUntilSettled: (startTimestamp?: number, stepMs?: number, maxFrames?: number) => number;
}

interface ParsedCssRule {
  readonly mediaQuery: string | null;
  readonly selector: string;
  readonly declarations: string;
  readonly startIndex: number;
}

function snapshotProperty(target: object, key: PropertyKey): GlobalPropertySnapshot {
  return {
    target,
    key,
    descriptor: Object.getOwnPropertyDescriptor(target, key),
  };
}

function restoreProperty({ target, key, descriptor }: GlobalPropertySnapshot): void {
  if (descriptor) {
    Object.defineProperty(target, key, descriptor);
  } else {
    Reflect.deleteProperty(target, key);
  }
}

function installMatchMediaMock(
  initialMatchingQueries: readonly string[] = [POINTER_PARALLAX_MEDIA_QUERY],
): MatchMediaController {
  const activeQueries = new Set<string>(initialMatchingQueries);
  const changeListeners = new Map<(event: MediaQueryListEvent) => void, string>();

  const mockFn = vi.fn((query: string): MediaQueryList => {
    const mql: MediaQueryList = {
      get matches() {
        return activeQueries.has(query);
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof listener === 'function') {
          changeListeners.set(listener as (event: MediaQueryListEvent) => void, query);
        }
      }),
      removeEventListener: vi.fn((type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof listener === 'function') {
          changeListeners.delete(listener as (event: MediaQueryListEvent) => void);
        }
      }),
      dispatchEvent: vi.fn(() => true),
    };
    return mql;
  });

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: mockFn,
  });

  return {
    mockFn,
    getChangeListenerCount: (query?: string) => {
      if (!query) {
        return changeListeners.size;
      }
      let count = 0;
      for (const registeredQuery of changeListeners.values()) {
        if (registeredQuery === query) {
          count += 1;
        }
      }
      return count;
    },
    setQueryMatches: (query: string, nextMatches: boolean) => {
      if (nextMatches) {
        activeQueries.add(query);
      } else {
        activeQueries.delete(query);
      }
      for (const [listener, registeredQuery] of Array.from(changeListeners.entries())) {
        if (registeredQuery === query) {
          listener({
            matches: activeQueries.has(registeredQuery),
            media: registeredQuery,
          } as MediaQueryListEvent);
        }
      }
    },
  };
}

function installIntersectionObserverMock(): IntersectionObserverController {
  const instances: ObserverRecord[] = [];

  const mockCtor = vi.fn((callback: IntersectionObserverCallback) => {
    let observedTarget: Element | null = null;
    let disconnected = false;

    const disconnectSpy = vi.fn(() => {
      disconnected = true;
    });

    const observer: IntersectionObserver = {
      root: null,
      rootMargin: '0px',
      thresholds: [0],
      observe: vi.fn((element: Element) => {
        observedTarget = element;
        instances.push({
          target: element,
          disconnectSpy,
          trigger: (isIntersecting: boolean) => {
            if (disconnected || !observedTarget) return;
            callback(
              [
                {
                  isIntersecting,
                  target: observedTarget,
                  intersectionRatio: isIntersecting ? 1 : 0,
                  boundingClientRect: observedTarget.getBoundingClientRect(),
                  intersectionRect: observedTarget.getBoundingClientRect(),
                  rootBounds: null,
                  time: 0,
                } as IntersectionObserverEntry,
              ],
              observer,
            );
          },
        });
      }),
      unobserve: vi.fn(),
      disconnect: disconnectSpy,
      takeRecords: vi.fn(() => []),
    };

    return observer;
  });

  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });

  return {
    mockCtor,
    instances,
    setLatestIntersecting: (isIntersecting: boolean) => {
      const latest = instances[instances.length - 1];
      if (!latest) {
        throw new Error('Expected at least one active IntersectionObserver instance');
      }
      latest.trigger(isIntersecting);
    },
  };
}

function installRafMock(): RafController {
  let nextId = 1;
  const callbacks = new Map<number, FrameRequestCallback>();

  const requestSpy = vi.fn((callback: FrameRequestCallback): number => {
    const id = nextId++;
    callbacks.set(id, callback);
    return id;
  });

  const cancelSpy = vi.fn((id: number): void => {
    callbacks.delete(id);
  });

  Object.defineProperty(window, 'requestAnimationFrame', {
    configurable: true,
    writable: true,
    value: requestSpy,
  });
  Object.defineProperty(window, 'cancelAnimationFrame', {
    configurable: true,
    writable: true,
    value: cancelSpy,
  });

  const flushNext = (timestamp = 16): void => {
    const firstEntry = callbacks.entries().next();
    if (firstEntry.done) return;
    const [id, callback] = firstEntry.value;
    callbacks.delete(id);
    callback(timestamp);
  };

  return {
    requestSpy,
    cancelSpy,
    pendingCount: () => callbacks.size,
    flushNext,
    flushUntilSettled: (startTimestamp = 16, stepMs = 16, maxFrames = 120): number => {
      let frames = 0;
      let ts = startTimestamp;
      while (callbacks.size > 0 && frames < maxFrames) {
        flushNext(ts);
        ts += stepMs;
        frames += 1;
      }
      return frames;
    },
  };
}

function stripCssComments(source: string): string {
  let result = '';
  let i = 0;
  let quote: '"' | "'" | null = null;

  while (i < source.length) {
    const ch = source[i]!;
    const next = source[i + 1];

    if (quote) {
      result += ch;
      if (ch === '\\' && next !== undefined) {
        result += next;
        i += 2;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quote = ch;
      result += ch;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      continue;
    }

    result += ch;
    i += 1;
  }

  return result;
}

function findMatchingBrace(source: string, openBraceIndex: number): number {
  let depth = 0;
  let quote: '"' | "'" | null = null;

  for (let i = openBraceIndex; i < source.length; i += 1) {
    const ch = source[i]!;
    if (quote) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }

  throw new Error(`Unclosed CSS brace starting at index ${openBraceIndex}`);
}

function parseCssRules(rawCss: string): ParsedCssRule[] {
  const source = stripCssComments(rawCss);
  const rules: ParsedCssRule[] = [];

  const scanBlock = (segment: string, baseOffset: number, mediaQuery: string | null) => {
    let cursor = 0;

    while (cursor < segment.length) {
      while (cursor < segment.length && /\s/.test(segment[cursor]!)) {
        cursor += 1;
      }
      if (cursor >= segment.length) break;

      const ruleStart = cursor;
      let quote: '"' | "'" | null = null;
      let openBrace = -1;

      for (let i = cursor; i < segment.length; i += 1) {
        const ch = segment[i]!;
        if (quote) {
          if (ch === '\\') {
            i += 1;
            continue;
          }
          if (ch === quote) {
            quote = null;
          }
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === '{') {
          openBrace = i;
          break;
        }
      }

      if (openBrace === -1) break;

      const header = segment.slice(ruleStart, openBrace).replace(/\s+/g, ' ').trim();
      const closeBrace = findMatchingBrace(segment, openBrace);
      const body = segment.slice(openBrace + 1, closeBrace);

      if (header.startsWith('@media')) {
        const condition = header.replace(/^@media\s+/, '').trim();
        scanBlock(body, baseOffset + openBrace + 1, condition);
      } else if (!header.startsWith('@keyframes')) {
        rules.push({
          mediaQuery,
          selector: header,
          declarations: body.trim(),
          startIndex: baseOffset + ruleStart,
        });
      }

      cursor = closeBrace + 1;
    }
  };

  scanBlock(source, 0, null);
  return rules;
}

function mockSectionBounds(
  section: HTMLElement,
  rect: Partial<DOMRect> = {},
): ReturnType<typeof vi.spyOn> {
  const left = rect.left ?? 100;
  const top = rect.top ?? 200;
  const width = rect.width ?? 800;
  const height = rect.height ?? 400;

  const fullRect: DOMRect = {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  };
  return vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(fullRect);
}

function dispatchMouseMove(
  target: Element,
  clientX: number,
  clientY: number,
  timeStamp?: number,
): void {
  const hasFiniteCoords = Number.isFinite(clientX) && Number.isFinite(clientY);
  const event = new MouseEvent(
    'mousemove',
    hasFiniteCoords
      ? {
          bubbles: true,
          clientX,
          clientY,
        }
      : { bubbles: true },
  );
  if (!hasFiniteCoords) {
    Object.defineProperty(event, 'clientX', { configurable: true, value: clientX });
    Object.defineProperty(event, 'clientY', { configurable: true, value: clientY });
  }
  if (timeStamp !== undefined) {
    Object.defineProperty(event, 'timeStamp', { configurable: true, value: timeStamp });
  }
  target.dispatchEvent(event);
}

function dispatchMouseLeave(target: Element, timeStamp?: number): void {
  const event = new MouseEvent('mouseleave', {
    bubbles: false,
  });
  if (timeStamp !== undefined) {
    Object.defineProperty(event, 'timeStamp', { configurable: true, value: timeStamp });
  }
  target.dispatchEvent(event);
}

function dispatchTouch(
  target: Element,
  type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel',
  touches: ReadonlyArray<{ clientX: number; clientY: number }>,
  timeStamp?: number,
): void {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'touches', { configurable: true, value: touches });
  if (timeStamp !== undefined) {
    Object.defineProperty(event, 'timeStamp', { configurable: true, value: timeStamp });
  }
  target.dispatchEvent(event);
}

function dispatchDeviceOrientation(beta: number | null, gamma: number | null): void {
  const event = new Event('deviceorientation');
  Object.defineProperty(event, 'beta', { configurable: true, value: beta });
  Object.defineProperty(event, 'gamma', { configurable: true, value: gamma });
  window.dispatchEvent(event);
}

function setDocumentHidden(hidden: boolean): void {
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    get: () => hidden,
  });
  document.dispatchEvent(new Event('visibilitychange'));
}

function setScreenOrientationAngle(angle: number | undefined): void {
  if (angle === undefined) {
    Object.defineProperty(window.screen, 'orientation', {
      configurable: true,
      value: undefined,
    });
    return;
  }
  Object.defineProperty(window.screen, 'orientation', {
    configurable: true,
    value: { angle },
  });
}

function readParallaxOffsets(grid: HTMLElement): { x: number; y: number } {
  const rawX = grid.style.getPropertyValue('--parallax-x');
  const rawY = grid.style.getPropertyValue('--parallax-y');
  return {
    x: rawX === '' ? Number.NaN : Number.parseFloat(rawX),
    y: rawY === '' ? Number.NaN : Number.parseFloat(rawY),
  };
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: GlobalPropertySnapshot[] = [];

function renderTheShift(inStrictMode = true): {
  section: HTMLElement;
  header: HTMLElement;
  grid: HTMLDivElement;
  cards: HTMLElement[];
} {
  if (root) {
    act(() => {
      root?.unmount();
    });
  }
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(inStrictMode ? <StrictMode><TheShift /></StrictMode> : <TheShift />);
  });

  const section = host.querySelector<HTMLElement>('section#shift');
  const header = host.querySelector<HTMLElement>('header.shift-header');
  const grid = host.querySelector<HTMLDivElement>('div.shift-grid');
  const cards = Array.from(host.querySelectorAll<HTMLElement>('article.shift-card'));
  if (!section || !header || !grid || cards.length !== 2) {
    throw new Error('Expected TheShift section, header, grid, and 2 shift cards to render');
  }
  return { section, header, grid, cards };
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'requestAnimationFrame'),
    snapshotProperty(window, 'cancelAnimationFrame'),
    snapshotProperty(document, 'hidden'),
    snapshotProperty(window.screen, 'orientation'),
    snapshotProperty(window, 'DeviceOrientationEvent'),
  ];
});

afterEach(() => {
  if (root) {
    act(() => {
      root?.unmount();
    });
    root = null;
  }
  host = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  for (const snapshot of snapshots) {
    restoreProperty(snapshot);
  }
  snapshots = [];
});

describe('Section 2 (#shift) glow parallax — usePointerParallax & TheShift integration (FR #268)', () => {
  const maxOffset = PARALLAX_MAX_OFFSET_PX;
  const halfOffset = PARALLAX_MAX_OFFSET_PX / 2;

  it('converges smoothly without an initial jump, clamps strictly to ±PARALLAX_MAX_OFFSET_PX per axis, stops rAF on arrival, and leaves other section elements untouched', () => {
    expect(PARALLAX_MAX_OFFSET_PX).toBeGreaterThan(0);
    expect(PARALLAX_SMOOTH_MS).toBe(180);

    installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, header, grid, cards } = renderTheShift(false);
    const boundsSpy = mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
    });

    expect(section.getAttribute('style')).toBeNull();
    expect(header.getAttribute('style')).toBeNull();
    expect(grid.getAttribute('style')).toBeNull();
    expect(rafCtrl.pendingCount()).toBe(0);

    // Burst of mousemove events schedules only 1 rAF and reads getBoundingClientRect only inside tick
    boundsSpy.mockClear();
    act(() => {
      dispatchMouseMove(section, 250, 260);
      dispatchMouseMove(section, 900, 600); // bottom-right corner -> (+maxOffset, +maxOffset)
    });
    expect(boundsSpy).not.toHaveBeenCalled();
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(1);

    // First frame after idle uses dt = 1000/60 ms (no instantaneous jump to maxOffset)
    act(() => {
      rafCtrl.flushNext(1000);
    });
    expect(boundsSpy).toHaveBeenCalledTimes(1);

    const expectedFirstFrameOffset = maxOffset * parallaxSmoothingAlpha(1000 / 60);
    const firstFrame = readParallaxOffsets(grid);
    expect(firstFrame.x).toBeGreaterThan(0);
    expect(firstFrame.x).toBeLessThan(maxOffset * 0.2);
    expect(firstFrame.x).toBeCloseTo(expectedFirstFrameOffset, 6);
    expect(firstFrame.y).toBeCloseTo(expectedFirstFrameOffset, 6);
    expect(rafCtrl.pendingCount()).toBe(1);

    // Large timestamp gap (> 100 ms) is capped to PARALLAX_MAX_DT_MS = 100 ms
    act(() => {
      rafCtrl.flushNext(2000);
    });
    const expectedSecondOffset =
      expectedFirstFrameOffset + (maxOffset - expectedFirstFrameOffset) * parallaxSmoothingAlpha(100);
    const secondFrame = readParallaxOffsets(grid);
    expect(secondFrame.x).toBeCloseTo(expectedSecondOffset, 6);
    expect(secondFrame.y).toBeCloseTo(expectedSecondOffset, 6);

    // Flush remaining frames until settled: snaps to exact target (maxOffset, maxOffset) and stops rAF loop
    let settledFrames = 0;
    act(() => {
      settledFrames = rafCtrl.flushUntilSettled(2016, 16, 120);
    });
    expect(settledFrames).toBeGreaterThan(5);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe(`${maxOffset}px`);
    expect(grid.style.getPropertyValue('--parallax-y')).toBe(`${maxOffset}px`);

    // Far beyond top-left corner (-3000, -2500) -> clamped strictly to (-maxOffset, -maxOffset)
    act(() => {
      dispatchMouseMove(section, -3000, -2500);
      rafCtrl.flushUntilSettled(5000, 16, 120);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    const clampedTopLeft = readParallaxOffsets(grid);
    expect(clampedTopLeft).toEqual({ x: -maxOffset, y: -maxOffset });
    expect(Math.abs(clampedTopLeft.x)).toBeLessThanOrEqual(PARALLAX_MAX_OFFSET_PX);
    expect(Math.abs(clampedTopLeft.y)).toBeLessThanOrEqual(PARALLAX_MAX_OFFSET_PX);

    // Far beyond top-right corner (5000, -1000) -> clamped strictly to (+maxOffset, -maxOffset)
    act(() => {
      dispatchMouseMove(section, 5000, -1000);
      rafCtrl.flushUntilSettled(8000, 16, 120);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(readParallaxOffsets(grid)).toEqual({ x: maxOffset, y: -maxOffset });

    // No other section elements receive inline styles or mutations
    expect(section.getAttribute('style')).toBeNull();
    expect(header.getAttribute('style')).toBeNull();
    for (const card of cards) {
      expect(card.getAttribute('style')).toBeNull();
    }
  });

  it('smoothly returns to (0, 0) on mouseleave, removes --parallax-x/y when settled, and handles degenerate bounds or non-finite coordinates safely', () => {
    installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchMouseMove(section, 900, 600);
      rafCtrl.flushUntilSettled(100, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: maxOffset, y: maxOffset });
    expect(rafCtrl.pendingCount()).toBe(0);

    // Leaving section starts smooth exponential decay toward 0 rather than snapping instantly
    act(() => {
      dispatchMouseLeave(section);
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(3000);
    });
    const decaying = readParallaxOffsets(grid);
    expect(decaying.x).toBeGreaterThan(0);
    expect(decaying.x).toBeLessThan(maxOffset);
    expect(decaying.y).toBeCloseTo(maxOffset * (1 - parallaxSmoothingAlpha(1000 / 60)), 6);
    expect(rafCtrl.pendingCount()).toBe(1);

    // Once |0 - current| < 0.05 on both axes, loop stops and removes CSS custom properties
    act(() => {
      rafCtrl.flushUntilSettled(3016, 16, 120);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');
    expect(grid.getAttribute('style')).toBe('');

    // Mouseleave when already at (0, 0) schedules 0 frames
    const requestsBeforeIdleLeave = rafCtrl.requestSpy.mock.calls.length;
    act(() => {
      dispatchMouseLeave(section);
    });
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(requestsBeforeIdleLeave);
    expect(rafCtrl.pendingCount()).toBe(0);

    // Non-finite pointer coordinates are ignored
    act(() => {
      dispatchMouseMove(section, Number.NaN, 300);
      dispatchMouseMove(section, 300, Number.POSITIVE_INFINITY);
    });
    expect(rafCtrl.pendingCount()).toBe(0);

    // Degenerate zero-sized bounds resolve safely to target (0, 0) and clear properties
    mockSectionBounds(section, { left: 0, top: 0, width: 0, height: 0 });
    act(() => {
      dispatchMouseMove(section, 250, 250);
      rafCtrl.flushNext(4000);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');
  });

  it('tracks touch gestures with passive listeners, enforces the 800 ms emulated-mouse guard, and resumes mouse after the guard window', () => {
    expect(TOUCH_MOUSE_GUARD_MS).toBe(800);

    installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });
    const sectionAddSpy = vi.spyOn(section, 'addEventListener');

    act(() => {
      observerCtrl.setLatestIntersecting(true);
    });

    for (const eventName of [
      'mousemove',
      'mouseleave',
      'touchstart',
      'touchmove',
      'touchend',
      'touchcancel',
    ]) {
      expect(sectionAddSpy).toHaveBeenCalledWith(eventName, expect.any(Function), {
        passive: true,
      });
    }

    // Touch start & move (uses first touch point) -> bottom-right (900, 600) => (+maxOffset, +maxOffset)
    act(() => {
      dispatchTouch(
        section,
        'touchstart',
        [
          { clientX: 500, clientY: 400 },
          { clientX: 100, clientY: 200 },
        ],
        1000,
      );
      dispatchTouch(
        section,
        'touchmove',
        [
          { clientX: 900, clientY: 600 },
          { clientX: 100, clientY: 200 },
        ],
        1016,
      );
      rafCtrl.flushUntilSettled(1032, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: maxOffset, y: maxOffset });

    // While touching, mousemove and mouseleave are ignored regardless of timestamp
    act(() => {
      dispatchMouseMove(section, 100, 200, 2500);
      dispatchMouseLeave(section, 2500);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(readParallaxOffsets(grid)).toEqual({ x: maxOffset, y: maxOffset });

    // Partial touchend with one finger still on screen tracks the remaining finger (100, 200 => -maxOffset, -maxOffset)
    act(() => {
      dispatchTouch(section, 'touchend', [{ clientX: 100, clientY: 200 }], 1100);
      rafCtrl.flushUntilSettled(1116, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: -maxOffset, y: -maxOffset });

    // Final touchend at t = 1200 releases target smoothly back to (0, 0)
    act(() => {
      dispatchTouch(section, 'touchend', [], 1200);
      rafCtrl.flushUntilSettled(1216, 16, 120);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');

    // Synthetic mouse events within 800 ms of last touch (t = 1200 + 799 = 1999) are ignored
    act(() => {
      dispatchMouseMove(section, 900, 600, 1999);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');

    // At exactly t = 1200 + 800 = 2000 ms, genuine mouse input is accepted again
    act(() => {
      dispatchMouseMove(section, 900, 600, 2000);
      rafCtrl.flushUntilSettled(2016, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: maxOffset, y: maxOffset });

    // touchcancel also releases active touch and returns smoothly to 0
    act(() => {
      dispatchTouch(section, 'touchstart', [{ clientX: 100, clientY: 200 }], 3000);
      rafCtrl.flushNext(3016);
      dispatchTouch(section, 'touchcancel', [], 3032);
      rafCtrl.flushUntilSettled(3048, 16, 120);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');
  });

  it('handles deviceorientation tilt on coarse pointers: baseline calibration, ±15° range, 90° screen orientation, null rejection, touch priority, and zero requestPermission calls', () => {
    expect(TILT_RANGE_DEG).toBe(15);

    const requestPermissionSpy = vi.fn();
    Object.defineProperty(window, 'DeviceOrientationEvent', {
      configurable: true,
      writable: true,
      value: Object.assign(function DeviceOrientationEventStub() {}, {
        requestPermission: requestPermissionSpy,
      }),
    });

    const mqlCtrl = installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();
    const windowAddSpy = vi.spyOn(window, 'addEventListener');

    setScreenOrientationAngle(0);
    const { section, grid } = renderTheShift(false);
    const boundsSpy = mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
    });

    // Not attached on fine pointer (when COARSE_POINTER_MEDIA_QUERY is false)
    expect(
      windowAddSpy.mock.calls.filter(([eventName]) => eventName === 'deviceorientation'),
    ).toHaveLength(0);

    // Enable coarse pointer dynamically -> attaches passive deviceorientation without requestPermission
    act(() => {
      mqlCtrl.setQueryMatches(COARSE_POINTER_MEDIA_QUERY, true);
    });
    expect(requestPermissionSpy).not.toHaveBeenCalled();
    expect(windowAddSpy).toHaveBeenCalledWith('deviceorientation', expect.any(Function), {
      passive: true,
    });

    // Null or non-finite sensor readings are ignored without calibrating or scheduling rAF
    boundsSpy.mockClear();
    act(() => {
      dispatchDeviceOrientation(null, null);
      dispatchDeviceOrientation(30, null);
      dispatchDeviceOrientation(null, 10);
      dispatchDeviceOrientation(Number.NaN, 10);
      dispatchDeviceOrientation(30, Number.POSITIVE_INFINITY);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');

    // First valid reading (beta = 40, gamma = -10) calibrates baseline -> offset 0, 0 frames needed
    act(() => {
      dispatchDeviceOrientation(40, -10);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');

    // Portrait 0°: +15° gamma -> +maxOffset X, -7.5° beta -> -halfOffset Y; beyond 15° clamps to ±maxOffset
    act(() => {
      dispatchDeviceOrientation(32.5, 5); // Δβ = -7.5°, Δγ = +15°
      rafCtrl.flushUntilSettled(100, 16, 120);
    });
    expect(boundsSpy).not.toHaveBeenCalled(); // tilt never calls getBoundingClientRect
    expect(rafCtrl.pendingCount()).toBe(0); // loop stops even while device stays tilted
    const portraitTilt = readParallaxOffsets(grid);
    expect(portraitTilt.x).toBeCloseTo(maxOffset, 5);
    expect(portraitTilt.y).toBeCloseTo(-halfOffset, 5);

    // Repeated identical sensor reading after settling does not restart the rAF loop
    const callsAfterSettle = rafCtrl.requestSpy.mock.calls.length;
    act(() => {
      dispatchDeviceOrientation(32.5, 5);
    });
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(callsAfterSettle);
    expect(rafCtrl.pendingCount()).toBe(0);

    // Extreme tilt (+60°, -45°) clamps strictly to ±maxOffset
    act(() => {
      dispatchDeviceOrientation(100, -55);
      rafCtrl.flushUntilSettled(2000, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: -maxOffset, y: maxOffset });

    // Screen rotation to 90° recalibrates baseline on first reading at the new angle,
    // then maps x = Δβ, y = -Δγ
    setScreenOrientationAngle(90);
    act(() => {
      dispatchDeviceOrientation(20, 10); // new baseline at 90° -> target (0, 0)
      rafCtrl.flushUntilSettled(4000, 16, 120);
    });
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');

    act(() => {
      dispatchDeviceOrientation(35, 25); // Δβ = +15° -> x = +maxOffset, Δγ = +15° -> y = -maxOffset
      rafCtrl.flushUntilSettled(6000, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: maxOffset, y: -maxOffset });

    // Active touch overrides tilt; subsequent orientation readings while touching are ignored
    act(() => {
      dispatchTouch(section, 'touchstart', [{ clientX: 100, clientY: 600 }], 7000); // (-maxOffset, +maxOffset)
      dispatchDeviceOrientation(20, 10); // ignored during touch
      rafCtrl.flushUntilSettled(7016, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: -maxOffset, y: maxOffset });

    // After releasing finger, next sensor reading smoothly takes over target without jump
    act(() => {
      dispatchTouch(section, 'touchend', [], 7500);
      dispatchDeviceOrientation(5, 25); // Δβ = -15° -> x = -maxOffset, Δγ = +15° -> y = -maxOffset
      rafCtrl.flushNext(7516);
    });
    const transitionStep = readParallaxOffsets(grid);
    expect(transitionStep.y).toBeGreaterThan(-maxOffset);
    expect(transitionStep.y).toBeLessThan(maxOffset);

    act(() => {
      rafCtrl.flushUntilSettled(7532, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: -maxOffset, y: -maxOffset });
    expect(requestPermissionSpy).not.toHaveBeenCalled();
  });

  it('disables listeners and clears parallax on prefers-reduced-motion (initial and runtime toggle) and degrades gracefully without browser APIs', () => {
    // 1. Initially reduced motion -> no observer, no listeners, no styles
    const mqlCtrl = installMatchMediaMock([]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });

    expect(observerCtrl.instances).toHaveLength(0);
    act(() => {
      dispatchMouseMove(section, 900, 600);
    });
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
    expect(grid.getAttribute('style')).toBeNull();

    // 2. Enabling motion at runtime attaches observer & allows parallax
    act(() => {
      mqlCtrl.setQueryMatches(POINTER_PARALLAX_MEDIA_QUERY, true);
    });
    expect(observerCtrl.instances).toHaveLength(1);
    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchMouseMove(section, 900, 600);
      rafCtrl.flushNext(100);
    });
    expect(rafCtrl.pendingCount()).toBe(1);
    expect(grid.style.getPropertyValue('--parallax-x')).not.toBe('');

    // 3. Toggling prefers-reduced-motion: reduce in flight cancels rAF, disconnects observer, and removes CSS vars
    act(() => {
      mqlCtrl.setQueryMatches(POINTER_PARALLAX_MEDIA_QUERY, false);
    });
    expect(observerCtrl.instances[0]!.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');

    act(() => {
      dispatchMouseMove(section, 900, 600);
    });
    expect(rafCtrl.pendingCount()).toBe(0);

    // 4. Graceful degradation when matchMedia, IntersectionObserver, or refs are missing
    Reflect.deleteProperty(window, 'matchMedia');
    expect(() => renderTheShift(false)).not.toThrow();

    installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY]);
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    expect(() => renderTheShift(false)).not.toThrow();

    const restoredObserverCtrl = installIntersectionObserverMock();
    function EmptyRefsHarness() {
      const emptyAreaRef = createRef<HTMLElement>();
      const emptyTargetRef = createRef<HTMLElement>();
      usePointerParallax(emptyAreaRef, emptyTargetRef);
      return <div />;
    }
    const emptyHost = document.createElement('div');
    const emptyRoot = createRoot(emptyHost);
    act(() => {
      emptyRoot.render(<EmptyRefsHarness />);
    });
    expect(restoredObserverCtrl.instances).toHaveLength(0);
    act(() => {
      emptyRoot.unmount();
    });
  });

  it('detaches listeners, cancels rAF, clears CSS properties, and resets tilt calibration when leaving viewport, and pauses/resumes on hidden tab', () => {
    installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY, COARSE_POINTER_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    setScreenOrientationAngle(0);
    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });
    const sectionRemoveSpy = vi.spyOn(section, 'removeEventListener');
    const windowRemoveSpy = vi.spyOn(window, 'removeEventListener');

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchDeviceOrientation(30, 10); // calibrate baseline (30, 10)
      dispatchDeviceOrientation(45, 25); // target (+4.5, +4.5)
      rafCtrl.flushNext(100);
    });
    expect(rafCtrl.pendingCount()).toBe(1);
    expect(grid.style.getPropertyValue('--parallax-x')).not.toBe('');

    // 1. Hidden tab cancels pending rAF and prevents scheduling new frames while hidden
    act(() => {
      setDocumentHidden(true);
    });
    expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0);

    act(() => {
      dispatchMouseMove(section, 100, 200, 5000);
    });
    expect(rafCtrl.pendingCount()).toBe(0);

    // Returning to visible tab resumes rAF toward pending target (-4.5, -4.5)
    act(() => {
      setDocumentHidden(false);
    });
    expect(rafCtrl.pendingCount()).toBe(1);
    act(() => {
      rafCtrl.flushNext(200);
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    // 2. Leaving viewport detaches all section & tilt listeners, cancels rAF, clears vars, and resets tilt baseline
    act(() => {
      observerCtrl.setLatestIntersecting(false);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');
    expect(sectionRemoveSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
    expect(sectionRemoveSpy).toHaveBeenCalledWith('touchstart', expect.any(Function));
    expect(windowRemoveSpy).toHaveBeenCalledWith('deviceorientation', expect.any(Function));

    // Events while off-screen do nothing
    act(() => {
      dispatchMouseMove(section, 900, 600, 6000);
      dispatchDeviceOrientation(0, 0);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');

    // Re-entering viewport treats next orientation reading (60, -20) as fresh baseline (offset 0)
    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchDeviceOrientation(60, -20);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
  });

  it('cleans up observer, media query listeners, DOM/window listeners, pending rAF, and inline CSS properties on StrictMode remount and unmount', () => {
    const mqlCtrl = installMatchMediaMock([
      POINTER_PARALLAX_MEDIA_QUERY,
      COARSE_POINTER_MEDIA_QUERY,
    ]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const winRemoveSpy = vi.spyOn(window, 'removeEventListener');

    const { section, grid } = renderTheShift(true);
    mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });
    const sectionRemoveSpy = vi.spyOn(section, 'removeEventListener');

    // StrictMode mounts, unmounts, and remounts cleanly: exactly 1 live listener per media query
    expect(mqlCtrl.getChangeListenerCount(POINTER_PARALLAX_MEDIA_QUERY)).toBe(1);
    expect(mqlCtrl.getChangeListenerCount(COARSE_POINTER_MEDIA_QUERY)).toBe(1);

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchMouseMove(section, 900, 600);
      rafCtrl.flushNext(100);
    });
    expect(rafCtrl.pendingCount()).toBe(1);
    expect(grid.style.getPropertyValue('--parallax-x')).not.toBe('');

    const latestObserver = observerCtrl.instances[observerCtrl.instances.length - 1]!;
    sectionRemoveSpy.mockClear();
    docRemoveSpy.mockClear();
    winRemoveSpy.mockClear();

    act(() => {
      root?.unmount();
      root = null;
    });

    expect(latestObserver.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(mqlCtrl.getChangeListenerCount()).toBe(0);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');
    expect(sectionRemoveSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
    expect(sectionRemoveSpy).toHaveBeenCalledWith('mouseleave', expect.any(Function));
    expect(sectionRemoveSpy).toHaveBeenCalledWith('touchstart', expect.any(Function));
    expect(sectionRemoveSpy).toHaveBeenCalledWith('touchmove', expect.any(Function));
    expect(sectionRemoveSpy).toHaveBeenCalledWith('touchend', expect.any(Function));
    expect(sectionRemoveSpy).toHaveBeenCalledWith('touchcancel', expect.any(Function));
    expect(docRemoveSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(winRemoveSpy).toHaveBeenCalledWith('deviceorientation', expect.any(Function));
  });

  it('preserves the default ±48 px amplitude when maxOffsetPx is omitted and scales pointer & tilt offsets when a custom maxOffsetPx is passed', () => {
    expect(PARALLAX_MAX_OFFSET_PX).toBe(48);
    expect(AUDIT_GRID_PARALLAX_MAX_OFFSET_PX).toBe(16);

    installMatchMediaMock([POINTER_PARALLAX_MEDIA_QUERY, COARSE_POINTER_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();
    setScreenOrientationAngle(0);

    // 1. Omitted 3rd parameter in TheShift still resolves to exact ±48 px on pointer and tilt
    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { left: 100, top: 200, width: 800, height: 400 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchMouseMove(section, 900, 200); // (+1, -1) -> (+48, -48)
      rafCtrl.flushUntilSettled(100, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: 48, y: -48 });

    act(() => {
      dispatchMouseLeave(section);
      rafCtrl.flushUntilSettled(2000, 16, 120);
      dispatchDeviceOrientation(30, 0); // calibrate baseline
      dispatchDeviceOrientation(15, 15); // Δβ = -15° -> y = -48, Δγ = +15° -> x = +48
      rafCtrl.flushUntilSettled(4000, 16, 120);
    });
    expect(readParallaxOffsets(grid)).toEqual({ x: 48, y: -48 });

    // 2. Explicit custom maxOffsetPx updates effect and scales pointer & tilt amplitudes accordingly
    function CustomOffsetHarness({ maxOffsetPx }: { readonly maxOffsetPx?: number }) {
      const areaRef = useRef<HTMLDivElement>(null);
      const targetRef = useRef<HTMLDivElement>(null);
      usePointerParallax(areaRef, targetRef, maxOffsetPx);
      return (
        <div ref={areaRef} data-testid="custom-area">
          <div ref={targetRef} data-testid="custom-target" />
        </div>
      );
    }

    act(() => {
      root?.render(<CustomOffsetHarness maxOffsetPx={AUDIT_GRID_PARALLAX_MAX_OFFSET_PX} />);
    });
    const customArea = host!.querySelector<HTMLDivElement>('[data-testid="custom-area"]')!;
    const customTarget = host!.querySelector<HTMLDivElement>('[data-testid="custom-target"]')!;
    mockSectionBounds(customArea, { left: 0, top: 0, width: 400, height: 200 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchMouseMove(customArea, 400, 0); // (+1, -1) -> (+16, -16)
      rafCtrl.flushUntilSettled(6000, 16, 120);
    });
    expect(readParallaxOffsets(customTarget)).toEqual({ x: 16, y: -16 });

    act(() => {
      root?.render(<CustomOffsetHarness />);
    });
    act(() => {
      observerCtrl.setLatestIntersecting(true);
      dispatchMouseMove(customArea, 400, 200); // (+1, +1) -> (+48, +48)
      rafCtrl.flushUntilSettled(8000, 16, 120);
    });
    expect(readParallaxOffsets(customTarget)).toEqual({ x: 48, y: 48 });
  });

  describe('CSS contract for .section-shift .shift-grid::before translate composition', () => {
    it('defines translate rule under prefers-reduced-motion: no-preference after reduced-motion rule without touching drift transform or forbidden properties', () => {
      const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf8');
      const rules = parseCssRules(sectionsCss);

      const sectionShiftRule = rules.find(
        (rule) => rule.mediaQuery === null && rule.selector === '.section-shift',
      );
      expect(sectionShiftRule).toBeDefined();
      expect(sectionShiftRule!.declarations).toContain('overflow: hidden;');

      const baseGlowRule = rules.find(
        (rule) =>
          rule.mediaQuery === null && rule.selector === '.section-shift .shift-grid::before',
      );
      const reducedMotionGlowRule = rules.find(
        (rule) =>
          rule.mediaQuery === '(prefers-reduced-motion: reduce)' &&
          rule.selector === '.section-shift .shift-grid::before',
      );
      const parallaxGlowRule = rules.find(
        (rule) =>
          rule.mediaQuery === POINTER_PARALLAX_MEDIA_QUERY &&
          rule.selector === '.section-shift .shift-grid::before',
      );

      expect(baseGlowRule).toBeDefined();
      expect(reducedMotionGlowRule).toBeDefined();
      expect(parallaxGlowRule).toBeDefined();

      // Placed strictly after base glow rule and reduced-motion block
      expect(parallaxGlowRule!.startIndex).toBeGreaterThan(baseGlowRule!.startIndex);
      expect(parallaxGlowRule!.startIndex).toBeGreaterThan(reducedMotionGlowRule!.startIndex);

      // Uses individual CSS translate property with 0px fallbacks, preserving shiftGlowDrift animation
      expect(parallaxGlowRule!.declarations).toBe(
        'translate: var(--parallax-x, 0px) var(--parallax-y, 0px);',
      );
      expect(baseGlowRule!.declarations).toContain(
        'animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate;',
      );

      // Forbidden properties per spec FR-003 / FR-005 / ui-spec §2.1
      const shiftGlowRules = rules.filter((rule) =>
        rule.selector.includes('.section-shift .shift-grid::before'),
      );
      for (const rule of shiftGlowRules) {
        expect(rule.declarations).not.toMatch(/\btransition\s*:/);
        expect(rule.declarations).not.toMatch(/\bwill-change\s*:/);
        expect(rule.declarations).not.toMatch(/\bperspective\s*:/);
        expect(rule.declarations).not.toMatch(/\bbackground-attachment\s*:/);
        expect(rule.declarations).not.toMatch(/\btransform\s*:/);
      }
    });
  });
});
