import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, StrictMode, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HeroDotField, { HERO_DOT_FIELD_MEDIA_QUERY } from '../src/components/HeroDotField';
import {
  HERO_TILT_MAX_DEG,
  HERO_TILT_MEDIA_QUERY,
} from '../src/hooks/useHeroTilt';
import {
  createDotField,
  PARALLAX_PX_PER_DEG,
  stepDots,
  WAVE_DEFAULTS,
} from '../src/lib/heroDotSimulation';

const projectRoot = resolve(__dirname, '..');

type GlobalPropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

interface MatchMediaController {
  readonly mockFn: ReturnType<typeof vi.fn>;
  readonly getChangeListenerCount: () => number;
  readonly setMatches: (nextMatches: boolean) => void;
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

interface ResizeObserverRecord {
  readonly target: Element;
  readonly disconnectSpy: ReturnType<typeof vi.fn>;
  readonly trigger: () => void;
}

interface ResizeObserverController {
  readonly mockCtor: ReturnType<typeof vi.fn>;
  readonly instances: ResizeObserverRecord[];
  readonly triggerAll: () => void;
}

interface RafController {
  readonly requestSpy: ReturnType<typeof vi.fn>;
  readonly cancelSpy: ReturnType<typeof vi.fn>;
  readonly pendingCount: () => number;
  readonly flushNext: (timestamp?: number) => void;
}

interface Canvas2dStub {
  readonly setTransform: ReturnType<typeof vi.fn>;
  readonly clearRect: ReturnType<typeof vi.fn>;
  readonly beginPath: ReturnType<typeof vi.fn>;
  readonly moveTo: ReturnType<typeof vi.fn>;
  readonly arc: ReturnType<typeof vi.fn>;
  readonly fill: ReturnType<typeof vi.fn>;
  readonly save: ReturnType<typeof vi.fn>;
  readonly restore: ReturnType<typeof vi.fn>;
  readonly scale: ReturnType<typeof vi.fn>;
  fillStyle: string;
  globalAlpha: number;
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
  initialMatches: boolean,
  matchingQueries: readonly string[] = [HERO_DOT_FIELD_MEDIA_QUERY, HERO_TILT_MEDIA_QUERY],
): MatchMediaController {
  let matches = initialMatches;
  const changeListeners = new Map<(event: MediaQueryListEvent) => void, string>();

  const mockFn = vi.fn((query: string): MediaQueryList => {
    const mql: MediaQueryList = {
      get matches() {
        return matches && matchingQueries.includes(query);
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
    getChangeListenerCount: () => changeListeners.size,
    setMatches: (nextMatches: boolean) => {
      matches = nextMatches;
      for (const [listener, query] of Array.from(changeListeners.entries())) {
        const event = {
          matches: nextMatches && matchingQueries.includes(query),
          media: query,
        } as MediaQueryListEvent;
        listener(event);
      }
    },
  };
}

function installIntersectionObserverMock(autoTriggerIntersecting?: boolean): IntersectionObserverController {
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
        const record: ObserverRecord = {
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
        };
        instances.push(record);
        if (typeof autoTriggerIntersecting === 'boolean') {
          record.trigger(autoTriggerIntersecting);
        }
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

function installResizeObserverMock(): ResizeObserverController {
  const instances: ResizeObserverRecord[] = [];

  const mockCtor = vi.fn((callback: ResizeObserverCallback) => {
    let observedTarget: Element | null = null;
    let disconnected = false;

    const disconnectSpy = vi.fn(() => {
      disconnected = true;
    });

    const observer: ResizeObserver = {
      observe: vi.fn((element: Element) => {
        observedTarget = element;
        instances.push({
          target: element,
          disconnectSpy,
          trigger: () => {
            if (disconnected || !observedTarget) return;
            callback([], observer);
          },
        });
      }),
      unobserve: vi.fn(),
      disconnect: disconnectSpy,
    };

    return observer;
  });

  Object.defineProperty(window, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });
  Object.defineProperty(globalThis, 'ResizeObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });

  return {
    mockCtor,
    instances,
    triggerAll: () => {
      for (const inst of instances) {
        inst.trigger();
      }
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

  return {
    requestSpy,
    cancelSpy,
    pendingCount: () => callbacks.size,
    flushNext: (timestamp = 16) => {
      const firstEntry = callbacks.entries().next();
      if (firstEntry.done) return;
      const [id, callback] = firstEntry.value;
      callbacks.delete(id);
      callback(timestamp);
    },
  };
}

function installCanvas2dStub(): {
  ctx: Canvas2dStub;
  getContextSpy: ReturnType<typeof vi.fn>;
} {
  const ctx: Canvas2dStub = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    fillStyle: '#ffffff',
    globalAlpha: 1,
  };

  const getContextSpy = vi.fn((contextId: string) =>
    contextId === '2d' ? (ctx as unknown as CanvasRenderingContext2D) : null,
  );

  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    writable: true,
    value: getContextSpy,
  });

  return { ctx, getContextSpy };
}

function setDocumentHidden(hidden: boolean): void {
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    get: () => hidden,
  });
}

function mockSectionBounds(section: HTMLElement, width = 800, height = 400): void {
  const fullRect: DOMRect = {
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    toJSON: () => ({}),
  };
  vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(fullRect);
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

interface ParsedCssRule {
  readonly mediaQuery: string | null;
  readonly selector: string;
  readonly declarations: string;
  readonly startIndex: number;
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

function DotFieldHarness() {
  const areaRef = useRef<HTMLElement>(null);
  return (
    <section ref={areaRef} id="hero" className="section-hero has-gradient section-fade">
      <HeroDotField areaRef={areaRef} />
    </section>
  );
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: GlobalPropertySnapshot[] = [];

function renderHarness(inStrictMode = true): {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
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
    root?.render(inStrictMode ? <StrictMode><DotFieldHarness /></StrictMode> : <DotFieldHarness />);
  });

  const section = host.querySelector<HTMLElement>('section#hero');
  const canvas = host.querySelector<HTMLCanvasElement>('canvas.hero-dot-field');
  if (!section || !canvas) {
    throw new Error('Expected section#hero and canvas.hero-dot-field to render');
  }
  return { section, canvas };
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'ResizeObserver'),
    snapshotProperty(globalThis, 'ResizeObserver'),
    snapshotProperty(window, 'requestAnimationFrame'),
    snapshotProperty(window, 'cancelAnimationFrame'),
    snapshotProperty(HTMLCanvasElement.prototype, 'getContext'),
    snapshotProperty(document, 'hidden'),
  ];
  setDocumentHidden(false);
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

describe('HeroDotField – activation, lifecycle, and Canvas 2D drawing', () => {
  it('mounts with aria-hidden="true", activates data-dot-field="active", schedules rAF, draws batch dots, and sets no inline style', () => {
    installMatchMediaMock(true);
    const ioCtrl = installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const { section, canvas } = renderHarness();
    mockSectionBounds(section, 600, 320);

    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect(section.dataset['dotField']).toBe('active');
    expect(canvas.getAttribute('style')).toBeNull();
    expect(section.getAttribute('style')).toBeNull();
    expect(ioCtrl.instances.length).toBeGreaterThan(0);
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(32);
    });

    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();
    expect(rafCtrl.pendingCount()).toBe(1);
  });

  it('draws a single-pass coherent wave without invoking Math.random, reproduces deterministic initial coordinates across mounts, and applies smooth parallax without artifacts', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const randomSpy = vi.spyOn(Math, 'random');

    const { section } = renderHarness(false);
    mockSectionBounds(section, 600, 320);
    act(() => {
      roCtrl.triggerAll();
    });

    const expectedField = createDotField({
      width: 600,
      height: 320,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 1,
      ...WAVE_DEFAULTS,
    });
    expect(expectedField.count).toBeGreaterThan(0);

    // Frame 1 (timestamp = 16ms -> startTime = 16ms, dt = 0)
    ctx.fill.mockClear();
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(ctx.fill).toHaveBeenCalledTimes(1);
    expect(ctx.arc).toHaveBeenCalledTimes(expectedField.count);

    const frame1Coords = ctx.arc.mock.calls.map((call) => ({
      x: call[0] as number,
      y: call[1] as number,
    }));

    // Frame 2 & 3: single fill per frame (no pulse passes), coordinates advance smoothly with wave
    ctx.fill.mockClear();
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(48);
    });
    expect(ctx.fill).toHaveBeenCalledTimes(1);
    expect(ctx.arc).toHaveBeenCalledTimes(expectedField.count);

    const frame2Coords = ctx.arc.mock.calls.map((call) => ({
      x: call[0] as number,
      y: call[1] as number,
    }));
    const changedDots = frame2Coords.filter(
      (pt, i) => Math.hypot(pt.x - frame1Coords[i]!.x, pt.y - frame1Coords[i]!.y) > 1e-4,
    ).length;
    expect(changedDots).toBeGreaterThan(0);

    // Zero calls to Math.random across mount and multiple frames
    expect(randomSpy).not.toHaveBeenCalled();

    // Verify closed-form match against stepDots(expectedField, 0.032)
    stepDots(expectedField, 0.032);
    for (let i = 0; i < expectedField.count; i += 1) {
      expect(frame2Coords[i]!.x).toBeCloseTo(expectedField.baseX[i]! + expectedField.offsetX[i]!, 5);
      expect(frame2Coords[i]!.y).toBeCloseTo(expectedField.baseY[i]! + expectedField.offsetY[i]!, 5);
    }

    // Re-mounting produces identical initial frame coordinates for the same bounds
    const remount = renderHarness(false);
    mockSectionBounds(remount.section, 600, 320);
    act(() => {
      roCtrl.triggerAll();
    });
    ctx.fill.mockClear();
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(16);
    });
    const remountFrame1Coords = ctx.arc.mock.calls.map((call) => ({
      x: call[0] as number,
      y: call[1] as number,
    }));
    expect(remountFrame1Coords).toEqual(frame1Coords);

    const centroidBefore = remountFrame1Coords.reduce(
      (acc, pt) => ({ x: acc.x + pt.x / remountFrame1Coords.length, y: acc.y + pt.y / remountFrame1Coords.length }),
      { x: 0, y: 0 },
    );

    // Move pointer to bottom-right edge of section (600, 320) and advance ~30 frames
    act(() => {
      remount.section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: 600, clientY: 320 }),
      );
    });

    for (let frame = 1; frame <= 30; frame += 1) {
      ctx.fill.mockClear();
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(16 + frame * 20);
      });
      expect(ctx.fill).toHaveBeenCalledTimes(1);
      expect(ctx.arc).toHaveBeenCalledTimes(expectedField.count);
    }

    const postParallaxCoords = ctx.arc.mock.calls.map((call) => ({
      x: call[0] as number,
      y: call[1] as number,
    }));
    for (const pt of postParallaxCoords) {
      expect(Number.isFinite(pt.x)).toBe(true);
      expect(Number.isFinite(pt.y)).toBe(true);
    }

    const centroidAfter = postParallaxCoords.reduce(
      (acc, pt) => ({ x: acc.x + pt.x / postParallaxCoords.length, y: acc.y + pt.y / postParallaxCoords.length }),
      { x: 0, y: 0 },
    );
    const maxAxisParallax = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG;
    const shiftX = centroidAfter.x - centroidBefore.x;
    const shiftY = centroidAfter.y - centroidBefore.y;

    expect(shiftX).toBeGreaterThan(0);
    expect(shiftX).toBeLessThanOrEqual(maxAxisParallax + 2 * WAVE_DEFAULTS.amplitudePx);
    expect(shiftY).toBeGreaterThan(0);
    expect(shiftY).toBeLessThanOrEqual(maxAxisParallax + 2 * WAVE_DEFAULTS.amplitudePx);
    expect(randomSpy).not.toHaveBeenCalled();
  });

  it('cleans up event listeners, observers, data-dot-field attribute, and rAF on unmount in StrictMode', () => {
    const mqlCtrl = installMatchMediaMock(true);
    const ioCtrl = installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    installCanvas2dStub();

    const docAddSpy = vi.spyOn(document, 'addEventListener');
    const docRemoveSpy = vi.spyOn(document, 'removeEventListener');
    const eventTargetAddSpy = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const eventTargetRemoveSpy = vi.spyOn(EventTarget.prototype, 'removeEventListener');

    const { section } = renderHarness(true);
    expect(section.dataset['dotField']).toBe('active');
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      root?.unmount();
    });
    root = null;

    expect(section.dataset['dotField']).toBeUndefined();
    expect(mqlCtrl.getChangeListenerCount()).toBe(0);
    expect(rafCtrl.pendingCount()).toBe(0);

    for (const inst of ioCtrl.instances) {
      expect(inst.disconnectSpy).toHaveBeenCalled();
    }
    for (const inst of roCtrl.instances) {
      expect(inst.disconnectSpy).toHaveBeenCalled();
    }

    const visAdded = docAddSpy.mock.calls.filter(([name]) => name === 'visibilitychange').length;
    const visRemoved = docRemoveSpy.mock.calls.filter(([name]) => name === 'visibilitychange').length;
    expect(visAdded).toBeGreaterThan(0);
    expect(visRemoved).toBe(visAdded);

    const mouseMoveAdded = eventTargetAddSpy.mock.calls.filter(
      ([name], idx) =>
        (eventTargetAddSpy.mock.instances[idx] as unknown) === section && name === 'mousemove',
    ).length;
    const mouseMoveRemoved = eventTargetRemoveSpy.mock.calls.filter(
      ([name], idx) =>
        (eventTargetRemoveSpy.mock.instances[idx] as unknown) === section && name === 'mousemove',
    ).length;
    expect(mouseMoveAdded).toBeGreaterThan(0);
    expect(mouseMoveRemoved).toBe(mouseMoveAdded);

    const mouseLeaveAdded = eventTargetAddSpy.mock.calls.filter(
      ([name], idx) =>
        (eventTargetAddSpy.mock.instances[idx] as unknown) === section && name === 'mouseleave',
    ).length;
    const mouseLeaveRemoved = eventTargetRemoveSpy.mock.calls.filter(
      ([name], idx) =>
        (eventTargetRemoveSpy.mock.instances[idx] as unknown) === section && name === 'mouseleave',
    ).length;
    expect(mouseLeaveAdded).toBeGreaterThan(0);
    expect(mouseLeaveRemoved).toBe(mouseLeaveAdded);
  });

  it('refreshes dot color and alpha via MutationObserver when html[data-theme] changes and disconnects on unmount', async () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    document.documentElement.setAttribute('data-theme', 'dark');
    const nativeGetComputedStyle = window.getComputedStyle.bind(window);
    const getComputedStyleSpy = vi
      .spyOn(window, 'getComputedStyle')
      .mockImplementation((elt: Element) => {
        const base = nativeGetComputedStyle(elt);
        const theme = document.documentElement.getAttribute('data-theme');
        return {
          ...base,
          getPropertyValue: (prop: string) => {
            if (prop === '--hero-dot-field-color') {
              return theme === 'light' ? '#000' : '#ffffff';
            }
            if (prop === '--hero-dot-field-alpha') {
              return theme === 'light' ? '0.14' : '0.2';
            }
            return base.getPropertyValue(prop);
          },
        } as CSSStyleDeclaration;
      });

    renderHarness(false);

    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(ctx.fillStyle).toBe('#ffffff');

    // Mutating data-theme to 'light' updates canvas tokens without requiring ResizeObserver
    ctx.fill.mockClear();
    await act(async () => {
      document.documentElement.setAttribute('data-theme', 'light');
    });
    expect(ctx.fill).toHaveBeenCalled();
    expect(ctx.fillStyle).toBe('#000');
    expect(ctx.globalAlpha).toBeCloseTo(0.14, 5);

    // Mutating data-theme back to 'dark' restores dark tokens
    await act(async () => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });
    expect(ctx.fillStyle).toBe('#ffffff');

    // Unmount disconnects MutationObserver so further data-theme changes are ignored
    act(() => {
      root?.unmount();
    });
    root = null;

    getComputedStyleSpy.mockClear();
    ctx.fill.mockClear();
    await act(async () => {
      document.documentElement.setAttribute('data-theme', 'light');
    });
    expect(getComputedStyleSpy).not.toHaveBeenCalled();
    expect(ctx.fill).not.toHaveBeenCalled();
    document.documentElement.removeAttribute('data-theme');
  });
});

describe('HeroDotField – deactivation and fallback scenarios', () => {
  it('exits early without observers, listeners, or errors when matchMedia, IntersectionObserver, or getContext("2d") is unavailable', () => {
    const rafCtrl = installRafMock();

    // 1. No window.matchMedia
    Reflect.deleteProperty(window, 'matchMedia');
    const ioCtrl1 = installIntersectionObserverMock(true);
    installCanvas2dStub();
    const first = renderHarness();
    expect(first.section.dataset['dotField']).toBeUndefined();
    expect(ioCtrl1.mockCtor).not.toHaveBeenCalled();
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();

    // 2. No IntersectionObserver
    const mqlCtrl2 = installMatchMediaMock(true);
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    const second = renderHarness();
    expect(second.section.dataset['dotField']).toBeUndefined();
    expect(mqlCtrl2.getChangeListenerCount()).toBe(0);
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();

    // 3. getContext('2d') returns null
    const mqlCtrl3 = installMatchMediaMock(true);
    const ioCtrl3 = installIntersectionObserverMock(true);
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      writable: true,
      value: vi.fn(() => null),
    });
    const third = renderHarness();
    expect(third.section.dataset['dotField']).toBeUndefined();
    expect(mqlCtrl3.getChangeListenerCount()).toBe(0);
    expect(ioCtrl3.mockCtor).not.toHaveBeenCalled();
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
  });

  it('does not activate when prefers-reduced-motion makes HERO_DOT_FIELD_MEDIA_QUERY false (no IO, rAF, arc, or touch/scroll listeners)', () => {
    const mqlCtrl = installMatchMediaMock(false);
    const ioCtrl = installIntersectionObserverMock(true);
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const windowAddSpy = vi.spyOn(window, 'addEventListener');
    const eventTargetAddSpy = vi.spyOn(EventTarget.prototype, 'addEventListener');

    const { section } = renderHarness();
    expect(mqlCtrl.mockFn).toHaveBeenCalledWith(HERO_DOT_FIELD_MEDIA_QUERY);
    expect(section.dataset['dotField']).toBeUndefined();
    expect(ioCtrl.instances).toHaveLength(0);
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
    expect(ctx.beginPath).not.toHaveBeenCalled();
    expect(ctx.arc).not.toHaveBeenCalled();
    expect(ctx.fill).not.toHaveBeenCalled();

    const scrollListeners = windowAddSpy.mock.calls.filter(([name]) => name === 'scroll');
    expect(scrollListeners).toHaveLength(0);

    const sectionListeners = eventTargetAddSpy.mock.calls.filter(
      ([name], idx) =>
        (eventTargetAddSpy.mock.instances[idx] as unknown) === section &&
        (name === 'touchstart' ||
          name === 'touchmove' ||
          name === 'touchend' ||
          name === 'touchcancel' ||
          name === 'mousemove' ||
          name === 'mouseleave'),
    );
    expect(sectionListeners).toHaveLength(0);
  });

  it('activates data-dot-field="active" and draws on mobile viewports when HERO_TILT_MEDIA_QUERY is false but HERO_DOT_FIELD_MEDIA_QUERY is true (FR-4)', () => {
    installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
    const ioCtrl = installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const { section } = renderHarness();
    mockSectionBounds(section, 390, 844);

    expect(window.matchMedia(HERO_TILT_MEDIA_QUERY).matches).toBe(false);
    expect(window.matchMedia(HERO_DOT_FIELD_MEDIA_QUERY).matches).toBe(true);
    expect(section.dataset['dotField']).toBe('active');
    expect(ioCtrl.instances.length).toBeGreaterThan(0);
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(32);
    });

    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();
  });

  it('pauses rAF when IntersectionObserver reports isIntersecting=false and resumes when re-entering viewport', () => {
    installMatchMediaMock(true);
    const ioCtrl = installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    installCanvas2dStub();

    const { section } = renderHarness();
    expect(section.dataset['dotField']).toBe('active');
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      ioCtrl.setLatestIntersecting(false);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(rafCtrl.cancelSpy).toHaveBeenCalled();

    act(() => {
      ioCtrl.setLatestIntersecting(true);
    });
    expect(rafCtrl.pendingCount()).toBe(1);
  });

  it('pauses rAF when document becomes hidden and resumes when visible again', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    installCanvas2dStub();

    renderHarness();
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      setDocumentHidden(true);
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(rafCtrl.pendingCount()).toBe(0);

    act(() => {
      setDocumentHidden(false);
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(rafCtrl.pendingCount()).toBe(1);
  });

  it('deactivates dynamically on media query change (e.g. reduced-motion enabled) and clears canvas & attribute', () => {
    const mqlCtrl = installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const { section } = renderHarness();
    expect(section.dataset['dotField']).toBe('active');
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(ctx.arc).toHaveBeenCalled();

    ctx.clearRect.mockClear();
    ctx.arc.mockClear();
    ctx.fill.mockClear();
    act(() => {
      mqlCtrl.setMatches(false);
    });

    expect(section.dataset['dotField']).toBeUndefined();
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.arc).not.toHaveBeenCalled();
    expect(ctx.fill).not.toHaveBeenCalled();
  });
});

describe('HeroDotField – CSS and DOM contract assertions', () => {
  it('verifies .hero-dot-field has pointer-events: none, top 96px mask, reduced-motion display: none, and no will-change outside HERO_TILT_MEDIA_QUERY', () => {
    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    const rules = parseCssRules(sectionsCss);

    expect(tokensCss).toContain('--hero-dot-field-color: #ffffff;');
    expect(tokensCss).toContain('--hero-dot-field-alpha: 0.2;');
    expect(tokensCss).toContain('--hero-dot-field-radius: 1.25;');
    expect(tokensCss).toContain('--hero-dot-field-gap: var(--hero-dots-size);');

    const dotFieldRule = rules.find(
      (r) => r.mediaQuery === null && r.selector === '.section-hero .hero-dot-field',
    );
    expect(dotFieldRule).toBeDefined();
    expect(dotFieldRule!.declarations).toContain('position: absolute;');
    expect(dotFieldRule!.declarations).toContain('inset: 0;');
    expect(dotFieldRule!.declarations).toContain('z-index: -1;');
    expect(dotFieldRule!.declarations).toContain('pointer-events: none;');
    expect(dotFieldRule!.declarations).toContain(
      'mask-image: linear-gradient(180deg, transparent 0%, #000000 96px);',
    );
    expect(dotFieldRule!.declarations).not.toContain('will-change');

    const reducedMotionDotFieldRule = rules.find(
      (r) =>
        r.mediaQuery === '(prefers-reduced-motion: reduce)' &&
        r.selector === '.section-hero .hero-dot-field',
    );
    expect(reducedMotionDotFieldRule).toBeDefined();
    expect(reducedMotionDotFieldRule!.declarations).toContain('display: none;');

    const reducedMotionAfterRule = rules.find(
      (r) =>
        r.mediaQuery === '(prefers-reduced-motion: reduce)' &&
        r.selector === '.section-hero.has-gradient::after',
    );
    expect(reducedMotionAfterRule).toBeDefined();
    expect(reducedMotionAfterRule!.declarations).toContain('animation: none;');
    expect(reducedMotionAfterRule!.declarations).toContain('opacity: 0.4;');

    const willChangeRules = rules.filter((r) => /\bwill-change\s*:/.test(r.declarations));
    const bgAttachmentRules = rules.filter((r) => /\bbackground-attachment\s*:/.test(r.declarations));
    for (const rule of [...willChangeRules, ...bgAttachmentRules]) {
      expect(rule.mediaQuery).toBe(HERO_TILT_MEDIA_QUERY);
    }
  });

  it('verifies .section-hero[data-dot-field="active"]::after hides the CSS dot fallback after base and desktop ::after rules', () => {
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    const rules = parseCssRules(sectionsCss);

    const baseAfterRule = rules.find(
      (r) => r.mediaQuery === null && r.selector === '.section-hero.has-gradient::after',
    );
    const desktopAfterRule = rules.find(
      (r) =>
        r.mediaQuery === HERO_TILT_MEDIA_QUERY &&
        r.selector === '.section-hero.has-gradient::after',
    );
    const activeAfterRule = rules.find(
      (r) =>
        r.mediaQuery === null &&
        r.selector === ".section-hero[data-dot-field='active']::after",
    );

    expect(baseAfterRule).toBeDefined();
    expect(desktopAfterRule).toBeDefined();
    expect(activeAfterRule).toBeDefined();
    expect(activeAfterRule!.startIndex).toBeGreaterThan(baseAfterRule!.startIndex);
    expect(activeAfterRule!.startIndex).toBeGreaterThan(desktopAfterRule!.startIndex);
    expect(activeAfterRule!.declarations).toContain('opacity: 0;');
    expect(activeAfterRule!.declarations).toContain('animation: none;');
  });
});
