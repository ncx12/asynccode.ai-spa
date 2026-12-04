import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, StrictMode, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Hero from '../src/components/Hero';
import HeroDotField, {
  HERO_DOT_ELEVATION_BUCKETS,
  HERO_DOT_FIELD_MEDIA_QUERY,
  HERO_DOT_TROUGH_BAND_END,
  type HeroDotFieldProps,
} from '../src/components/HeroDotField';
import { LOCAL_DOT_BULGE_DEFAULTS } from '../src/lib/heroDotBulge';
import {
  HERO_TILT_MAX_DEG,
  HERO_TILT_MEDIA_QUERY,
} from '../src/hooks/useHeroTilt';
import {
  createDotField,
  type DotField,
  type DotFieldConfig,
  PARALLAX_PX_PER_DEG,
  PULSE_ALPHA_BOOST,
  PULSE_RADIUS_BOOST_PX,
  pulseEnvelope,
  type PulsePool,
  stepDots,
  WAVE_DEFAULTS,
  WAVE_ELEVATION_NEUTRAL,
  WAVE_INTERACTION_DEFAULTS,
} from '../src/lib/heroDotSimulation';
import { POINTER_FOLLOWER_DEFAULTS } from '../src/lib/heroPointerFollower';
import {
  HERO_DOTS_PARALLAX_MAX_OFFSET_PX,
  PARALLAX_SMOOTH_MS,
  parallaxSmoothingAlpha,
} from '../src/lib/parallax';

const HERO_GRID_OVERSCAN_PX = HERO_DOTS_PARALLAX_MAX_OFFSET_PX + WAVE_DEFAULTS.amplitudePx;

let createDotFieldOverride:
  | ((
      config: DotFieldConfig,
      rng: (() => number) | undefined,
      actualCreate: (config: DotFieldConfig, rng?: () => number) => DotField,
    ) => DotField)
  | null = null;
let createPulsePoolOverride: ((actualCreate: () => PulsePool) => PulsePool) | null = null;

vi.mock('../src/lib/heroDotSimulation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/lib/heroDotSimulation')>();
  return {
    ...actual,
    createDotField: (config: DotFieldConfig, rng?: () => number) =>
      createDotFieldOverride
        ? createDotFieldOverride(config, rng, actual.createDotField)
        : actual.createDotField(config, rng),
    createPulsePool: () =>
      createPulsePoolOverride
        ? createPulsePoolOverride(actual.createPulsePool)
        : actual.createPulsePool(),
  };
});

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

function mockSectionBounds(
  section: HTMLElement,
  width = 800,
  height = 400,
  left = 0,
  top = 0,
) {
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

function DotFieldHarness({
  enableParallax,
}: Pick<HeroDotFieldProps, 'enableParallax'>) {
  const areaRef = useRef<HTMLElement>(null);
  return (
    <section ref={areaRef} id="hero" className="section-hero has-gradient section-fade">
      <HeroDotField
        areaRef={areaRef}
        {...(enableParallax !== undefined ? { enableParallax } : {})}
      />
    </section>
  );
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: GlobalPropertySnapshot[] = [];

function renderHarness(
  inStrictMode = true,
  enableParallax?: boolean,
): {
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
  const element = <DotFieldHarness enableParallax={enableParallax} />;
  act(() => {
    root?.render(inStrictMode ? <StrictMode>{element}</StrictMode> : element);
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
  createDotFieldOverride = null;
  createPulsePoolOverride = null;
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

interface Point2D {
  readonly x: number;
  readonly y: number;
}

interface RecordedFillPass {
  readonly fillStyle: string;
  readonly globalAlpha: number;
  readonly dots: Point2D[];
  readonly radii: number[];
}

/**
 * Reconstructs canonical row-major (`row * columns + col`) dot coordinates from
 * bucketed `ctx.arc` calls using strict column monotonicity in `x` and row
 * monotonicity in `y` within each column.
 */
function readArcCoords(ctx: Canvas2dStub, explicitColumns?: number): Point2D[] {
  const raw: Point2D[] = ctx.arc.mock.calls.map((call) => ({
    x: call[0] as number,
    y: call[1] as number,
  }));
  const n = raw.length;
  if (n <= 1) return raw;

  const sortedByX = raw.slice().sort((a, b) => a.x - b.x);
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < n; i += 1) {
    const y = sortedByX[i]!.y;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const spanX = sortedByX[n - 1]!.x - sortedByX[0]!.x;
  const spanY = maxY - minY;

  let columns = explicitColumns ?? 0;
  if (columns <= 0 || n % columns !== 0) {
    let bestCost = Number.POSITIVE_INFINITY;
    for (let cols = 2; cols <= n; cols += 1) {
      if (n % cols !== 0) continue;
      const rows = n / cols;
      if (rows < 2) continue;
      const stepX = spanX / (cols - 1);
      const stepY = spanY / (rows - 1);
      const cost = Math.abs(stepX - stepY);
      if (cost < bestCost) {
        bestCost = cost;
        columns = cols;
      }
    }
  }

  const rows = n / columns;
  const canonical = new Array<Point2D>(n);
  for (let col = 0; col < columns; col += 1) {
    const colSlice = sortedByX.slice(col * rows, (col + 1) * rows).sort((a, b) => a.y - b.y);
    for (let row = 0; row < rows; row += 1) {
      canonical[row * columns + col] = colSlice[row]!;
    }
  }
  return canonical;
}

function recordCanvasFillPasses(ctx: Canvas2dStub): RecordedFillPass[] {
  const passes: RecordedFillPass[] = [];
  let currentDots: Point2D[] = [];
  let currentRadii: number[] = [];

  ctx.beginPath.mockImplementation(() => {
    currentDots = [];
    currentRadii = [];
  });
  ctx.arc.mockImplementation((x: number, y: number, r: number) => {
    currentDots.push({ x, y });
    currentRadii.push(r);
  });
  ctx.fill.mockImplementation(() => {
    passes.push({
      fillStyle: ctx.fillStyle,
      globalAlpha: ctx.globalAlpha,
      dots: currentDots,
      radii: currentRadii,
    });
    currentDots = [];
    currentRadii = [];
  });

  return passes;
}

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

  it('draws a bucketed coherent wave (<= HERO_DOT_ELEVATION_BUCKETS fills/frame) without invoking Math.random, reproduces deterministic initial coordinates across mounts, and applies smooth parallax without artifacts', () => {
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
      overscanPx: HERO_GRID_OVERSCAN_PX,
      ...WAVE_DEFAULTS,
    });
    expect(expectedField.count).toBeGreaterThan(0);

    // Frame 1 (timestamp = 16ms -> startTime = 16ms, dt = 0)
    ctx.beginPath.mockClear();
    ctx.fill.mockClear();
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
    expect(ctx.beginPath.mock.calls.length).toBe(ctx.fill.mock.calls.length);
    expect(ctx.arc).toHaveBeenCalledTimes(expectedField.count);

    const frame1Coords = readArcCoords(ctx);

    // Frame 2: <= HERO_DOT_ELEVATION_BUCKETS fills per frame (no pulse passes), coordinates advance smoothly with wave
    ctx.beginPath.mockClear();
    ctx.fill.mockClear();
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(48);
    });
    expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
    expect(ctx.beginPath.mock.calls.length).toBe(ctx.fill.mock.calls.length);
    expect(ctx.arc).toHaveBeenCalledTimes(expectedField.count);

    const frame2Coords = readArcCoords(ctx);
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
    ctx.beginPath.mockClear();
    ctx.fill.mockClear();
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(16);
    });
    const remountFrame1Coords = readArcCoords(ctx);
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
      ctx.beginPath.mockClear();
      ctx.fill.mockClear();
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(16 + frame * 20);
      });
      expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
      expect(ctx.beginPath.mock.calls.length).toBe(ctx.fill.mock.calls.length);
      expect(ctx.arc).toHaveBeenCalledTimes(expectedField.count);
    }

    const postParallaxCoords = readArcCoords(ctx);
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
    const recordedPasses = recordCanvasFillPasses(ctx);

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
              return theme === 'light' ? '0.26' : '0.2';
            }
            if (prop === '--hero-dot-field-trough-alpha') {
              return theme === 'light' ? '0.36' : '0.08';
            }
            return base.getPropertyValue(prop);
          },
        } as CSSStyleDeclaration;
      });

    renderHarness(false);

    recordedPasses.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(recordedPasses.length).toBeGreaterThanOrEqual(2);
    expect(recordedPasses.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
    expect(recordedPasses[0]!.fillStyle).toBe('#ffffff');
    expect(recordedPasses[0]!.globalAlpha).toBeCloseTo(0.08, 5);
    expect(recordedPasses[recordedPasses.length - 1]!.fillStyle).toBe('#ffffff');
    expect(recordedPasses[recordedPasses.length - 1]!.globalAlpha).toBeCloseTo(0.2, 5);

    // Mutating data-theme to 'light' updates canvas LUT tokens (trough 0.36 -> base #000 @ 0.26) without ResizeObserver
    ctx.fill.mockClear();
    recordedPasses.length = 0;
    await act(async () => {
      document.documentElement.setAttribute('data-theme', 'light');
    });
    expect(ctx.fill).toHaveBeenCalled();
    expect(recordedPasses.length).toBeGreaterThanOrEqual(2);
    expect(recordedPasses.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
    expect(recordedPasses[0]!.fillStyle).toBe('#000');
    expect(recordedPasses[0]!.globalAlpha).toBeCloseTo(0.36, 5);
    expect(recordedPasses[recordedPasses.length - 1]!.fillStyle).toBe('#000');
    expect(recordedPasses[recordedPasses.length - 1]!.globalAlpha).toBeCloseTo(0.26, 5);

    // Mutating data-theme back to 'dark' restores dark tokens untouched
    recordedPasses.length = 0;
    await act(async () => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });
    expect(recordedPasses[0]!.fillStyle).toBe('#ffffff');
    expect(recordedPasses[0]!.globalAlpha).toBeCloseTo(0.08, 5);
    expect(recordedPasses[recordedPasses.length - 1]!.fillStyle).toBe('#ffffff');
    expect(recordedPasses[recordedPasses.length - 1]!.globalAlpha).toBeCloseTo(0.2, 5);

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

  it('deactivates dynamically on media query change during active interaction (e.g. reduced-motion enabled): stops rAF, removes touch/mouse/scroll listeners, and clears canvas & attribute', () => {
    const mqlCtrl = installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const windowAddSpy = vi.spyOn(window, 'addEventListener');
    const windowRemoveSpy = vi.spyOn(window, 'removeEventListener');
    const eventTargetAddSpy = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const eventTargetRemoveSpy = vi.spyOn(EventTarget.prototype, 'removeEventListener');

    const { section } = renderHarness(false);
    mockSectionBounds(section, 600, 320);
    expect(section.dataset['dotField']).toBe('active');
    expect(rafCtrl.pendingCount()).toBe(1);

    // Engage active touch + scroll interaction and advance frames before enabling RMW
    act(() => {
      const touchEvt = new Event('touchmove', { bubbles: true, cancelable: true });
      Object.defineProperty(touchEvt, 'touches', {
        configurable: true,
        value: [{ clientX: 300, clientY: 160 }],
      });
      section.dispatchEvent(touchEvt);
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(16);
      rafCtrl.flushNext(36);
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
    expect(rafCtrl.cancelSpy).toHaveBeenCalled();
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(ctx.arc).not.toHaveBeenCalled();
    expect(ctx.fill).not.toHaveBeenCalled();

    for (const evtName of [
      'touchstart',
      'touchmove',
      'touchend',
      'touchcancel',
      'mousemove',
      'mouseleave',
    ] as const) {
      const added = eventTargetAddSpy.mock.calls.filter(
        ([name], idx) =>
          (eventTargetAddSpy.mock.instances[idx] as unknown) === section && name === evtName,
      );
      const removed = eventTargetRemoveSpy.mock.calls.filter(
        ([name], idx) =>
          (eventTargetRemoveSpy.mock.instances[idx] as unknown) === section && name === evtName,
      );
      expect(added.length).toBeGreaterThan(0);
      expect(removed.length).toBe(added.length);
      for (let i = 0; i < added.length; i += 1) {
        expect(removed[i]![1]).toBe(added[i]![1]);
      }
    }

    const scrollAdded = windowAddSpy.mock.calls.filter(([name]) => name === 'scroll');
    const scrollRemoved = windowRemoveSpy.mock.calls.filter(([name]) => name === 'scroll');
    expect(scrollAdded.length).toBeGreaterThan(0);
    expect(scrollRemoved.length).toBe(scrollAdded.length);
    for (let i = 0; i < scrollAdded.length; i += 1) {
      expect(scrollRemoved[i]![1]).toBe(scrollAdded[i]![1]);
    }
  });
});

describe('HeroDotField – CSS and DOM contract assertions', () => {
  it('verifies .hero-dot-field has pointer-events: none, top 96px mask, reduced-motion display: none, and no will-change outside HERO_TILT_MEDIA_QUERY', () => {
    const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
    const rules = parseCssRules(sectionsCss);

    const tokenRules = parseCssRules(tokensCss);
    const rootTokensRule = tokenRules.find((r) => r.mediaQuery === null && r.selector === ':root');
    const lightTokensRule = tokenRules.find(
      (r) => r.mediaQuery === null && r.selector === ":root[data-theme='light']",
    );
    expect(tokensCss).not.toContain('--hero-dot-field-crest-');
    expect(rootTokensRule).toBeDefined();
    expect(rootTokensRule!.declarations).toContain('--hero-dot-field-color: #ffffff;');
    expect(rootTokensRule!.declarations).toContain('--hero-dot-field-alpha: 0.2;');
    expect(rootTokensRule!.declarations).toContain('--hero-dot-field-trough-alpha: 0.08;');
    expect(rootTokensRule!.declarations).toContain('--hero-dot-field-radius: 1.25;');
    expect(rootTokensRule!.declarations).toContain('--hero-dot-field-gap: var(--hero-dots-size);');
    expect(rootTokensRule!.declarations).toContain("fill='white' fill-opacity='0.2'");

    expect(lightTokensRule).toBeDefined();
    expect(lightTokensRule!.declarations).toContain('--hero-dot-field-color: #000;');
    expect(lightTokensRule!.declarations).toContain('--hero-dot-field-alpha: 0.26;');
    expect(lightTokensRule!.declarations).not.toContain('--hero-dot-field-alpha: 0.14;');
    expect(lightTokensRule!.declarations).toContain('--hero-dot-field-trough-alpha: 0.36;');
    expect(lightTokensRule!.declarations).toContain("fill='black' fill-opacity='0.2'");

    const dotFieldRule = rules.find(
      (r) => r.mediaQuery === null && r.selector === '.section-hero .hero-dot-field',
    );
    expect(dotFieldRule).toBeDefined();
    expect(dotFieldRule!.declarations).toContain('position: absolute;');
    expect(dotFieldRule!.declarations).toContain('inset: 0;');
    expect(dotFieldRule!.declarations).toContain('z-index: -1;');
    expect(dotFieldRule!.declarations).toContain('pointer-events: none;');
    expect(dotFieldRule!.declarations).toContain(
      'mask-image: linear-gradient(180deg, transparent 0%, #000000 96px, #000000 calc(100% - var(--section-blend-height)), transparent 100%);',
    );
    expect(dotFieldRule!.declarations).not.toContain('will-change');

    const activeBlendAfterRule = rules.find(
      (r) =>
        r.mediaQuery === null &&
        r.selector === ".section-hero[data-dot-field='active'] .hero-section-blend::after",
    );
    expect(activeBlendAfterRule).toBeDefined();
    expect(activeBlendAfterRule!.declarations).toContain('display: none;');

    const shiftBeforeRule = rules.find(
      (r) => r.mediaQuery === null && r.selector === '.section-shift::before',
    );
    expect(shiftBeforeRule).toBeDefined();
    expect(shiftBeforeRule!.declarations).toContain(
      'mask-image: linear-gradient(180deg, transparent 0%, #000000 50%, transparent 100%);',
    );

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

describe('HeroDotField – pointer & touch attraction', () => {
  function assertAllCoordsFinite(coords: readonly Point2D[]): void {
    for (const pt of coords) {
      expect(Number.isFinite(pt.x)).toBe(true);
      expect(Number.isFinite(pt.y)).toBe(true);
    }
  }

  function selectDotIndicesWithinRadius(
    width: number,
    height: number,
    focusX: number,
    focusY: number,
    radiusPx: number,
  ): { fieldCount: number; indices: number[] } {
    const field = createDotField({
      width,
      height,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 1,
      overscanPx: HERO_GRID_OVERSCAN_PX,
      ...WAVE_DEFAULTS,
    });
    const indices: number[] = [];
    for (let i = 0; i < field.count; i += 1) {
      const dist = Math.hypot(field.baseX[i]! - focusX, field.baseY[i]! - focusY);
      if (dist > 0 && dist <= radiusPx) {
        indices.push(i);
      }
    }
    return { fieldCount: field.count, indices };
  }

  function meanDistanceForIndices(
    coords: readonly Point2D[],
    indices: readonly number[],
    targetX: number,
    targetY: number,
  ): number {
    let sum = 0;
    for (const idx of indices) {
      const pt = coords[idx]!;
      sum += Math.hypot(pt.x - targetX, pt.y - targetY);
    }
    return sum / indices.length;
  }

  function createTouchEvent(
    type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel',
    touches: ReadonlyArray<{ clientX: number; clientY: number }>,
    timeStamp?: number,
  ): Event {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'touches', {
      configurable: true,
      value: touches,
    });
    if (timeStamp !== undefined) {
      Object.defineProperty(event, 'timeStamp', {
        configurable: true,
        value: timeStamp,
      });
    }
    return event;
  }

  function createTimedMouseEvent(
    type: 'mousemove' | 'mouseleave',
    clientX: number,
    clientY: number,
    timeStamp?: number,
  ): MouseEvent {
    const event = new MouseEvent(type, {
      bubbles: type === 'mousemove',
      cancelable: true,
      clientX,
      clientY,
    });
    if (timeStamp !== undefined) {
      Object.defineProperty(event, 'timeStamp', {
        configurable: true,
        value: timeStamp,
      });
    }
    return event;
  }

  function flushFramesVerified(
    rafCtrl: RafController,
    ctx: Canvas2dStub,
    timestamps: readonly number[],
    expectedCount: number,
  ): Point2D[] {
    let latest: Point2D[] = [];
    for (const ts of timestamps) {
      ctx.beginPath.mockClear();
      ctx.fill.mockClear();
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(ts);
      });
      expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
      expect(ctx.beginPath.mock.calls.length).toBe(ctx.fill.mock.calls.length);
      expect(ctx.arc).toHaveBeenCalledTimes(expectedCount);
      latest = readArcCoords(ctx);
      assertAllCoordsFinite(latest);
    }
    return latest;
  }

  it('attracts dots within lens radius R on mousemove over ~30 frames (<= HERO_DOT_ELEVATION_BUCKETS fills/frame, finite coords, no Math.random) and settles to baseline within 0.05 px after mouseleave + ~120 frames with parallax decayed', () => {
    const width = 600;
    const height = 320;
    const centerX = width / 2;
    const centerY = height / 2;
    const { fieldCount, indices: lensIndices } = selectDotIndicesWithinRadius(
      width,
      height,
      centerX,
      centerY,
      WAVE_INTERACTION_DEFAULTS.lensRadiusPx,
    );
    expect(lensIndices.length).toBeGreaterThan(20);

    const engageTimestamps = Array.from({ length: 30 }, (_, i) => 16 + (i + 1) * 20);
    const releaseStartTs = engageTimestamps[engageTimestamps.length - 1]!;
    const releaseDurationMs = Math.max(
      10 * POINTER_FOLLOWER_DEFAULTS.releaseTauMs,
      PARALLAX_SMOOTH_MS * Math.log(Math.max(1, HERO_DOTS_PARALLAX_MAX_OFFSET_PX) / 0.005),
    );
    const releaseFrames = Math.ceil(releaseDurationMs / 50);
    const releaseTimestamps = Array.from(
      { length: releaseFrames },
      (_, i) => releaseStartTs + (i + 1) * 50,
    );

    const randomSpy = vi.spyOn(Math, 'random');

    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    // 1. Reference run without pointer interaction (identical frame timestamps)
    const refMount = renderHarness(false);
    mockSectionBounds(refMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    const refAt30 = flushFramesVerified(rafCtrl, ctx, engageTimestamps, fieldCount);
    const refAt150 = flushFramesVerified(rafCtrl, ctx, releaseTimestamps, fieldCount);

    // 2. Interactive run: mousemove at center + 30 frames -> mouseleave + 120 frames
    const liveMount = renderHarness(false);
    mockSectionBounds(liveMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    act(() => {
      liveMount.section.dispatchEvent(createTimedMouseEvent('mousemove', centerX, centerY));
    });
    const liveAt30 = flushFramesVerified(rafCtrl, ctx, engageTimestamps, fieldCount);

    const differingCount = liveAt30.filter(
      (pt, i) => Math.hypot(pt.x - refAt30[i]!.x, pt.y - refAt30[i]!.y) > 0.5,
    ).length;
    expect(differingCount).toBeGreaterThan(20);

    const liveMeanRadiusDist = meanDistanceForIndices(liveAt30, lensIndices, centerX, centerY);
    const refMeanRadiusDist = meanDistanceForIndices(refAt30, lensIndices, centerX, centerY);
    expect(liveMeanRadiusDist).toBeLessThan(refMeanRadiusDist);

    // Release via mouseleave + 120 frames -> returns to reference within 0.05 px
    act(() => {
      liveMount.section.dispatchEvent(createTimedMouseEvent('mouseleave', 0, 0));
    });
    const liveAt150 = flushFramesVerified(rafCtrl, ctx, releaseTimestamps, fieldCount);

    for (let i = 0; i < fieldCount; i += 1) {
      expect(Math.abs(liveAt150[i]!.x - refAt150[i]!.x)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(liveAt150[i]!.y - refAt150[i]!.y)).toBeLessThanOrEqual(0.05);
    }

    // 3. Also verify off-center mousemove (active non-zero parallax) decays within 0.05 px after mouseleave + 120 frames
    const paraMount = renderHarness(false);
    mockSectionBounds(paraMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    act(() => {
      paraMount.section.dispatchEvent(createTimedMouseEvent('mousemove', width - 20, height - 20));
    });
    flushFramesVerified(rafCtrl, ctx, engageTimestamps, fieldCount);
    act(() => {
      paraMount.section.dispatchEvent(createTimedMouseEvent('mouseleave', 0, 0));
    });
    const paraReleased = flushFramesVerified(rafCtrl, ctx, releaseTimestamps, fieldCount);
    for (let i = 0; i < fieldCount; i += 1) {
      expect(Math.abs(paraReleased[i]!.x - refAt150[i]!.x)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(paraReleased[i]!.y - refAt150[i]!.y)).toBeLessThanOrEqual(0.05);
    }

    expect(randomSpy).not.toHaveBeenCalled();
  }, 15_000);

  it('engages attraction on touchstart/touchmove events and decays back to baseline within 0.05 px after touchend with empty touches', () => {
    const width = 600;
    const height = 320;
    const centerX = width / 2;
    const centerY = height / 2;
    const { fieldCount, indices: lensIndices } = selectDotIndicesWithinRadius(
      width,
      height,
      centerX,
      centerY,
      WAVE_INTERACTION_DEFAULTS.lensRadiusPx,
    );

    const engageTimestamps = Array.from({ length: 30 }, (_, i) => 16 + (i + 1) * 20);
    const releaseStartTs = engageTimestamps[engageTimestamps.length - 1]!;
    const releaseDurationMs = Math.max(
      10 * POINTER_FOLLOWER_DEFAULTS.releaseTauMs,
      PARALLAX_SMOOTH_MS * Math.log(Math.max(1, HERO_DOTS_PARALLAX_MAX_OFFSET_PX) / 0.005),
    );
    const releaseFrames = Math.ceil(releaseDurationMs / 50);
    const releaseTimestamps = Array.from(
      { length: releaseFrames },
      (_, i) => releaseStartTs + (i + 1) * 50,
    );

    const randomSpy = vi.spyOn(Math, 'random');

    // Mobile viewport media query configuration (only HERO_DOT_FIELD_MEDIA_QUERY matches)
    installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    // Reference run without touch
    const refMount = renderHarness(false);
    mockSectionBounds(refMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    const refAt30 = flushFramesVerified(rafCtrl, ctx, engageTimestamps, fieldCount);
    const refAt150 = flushFramesVerified(rafCtrl, ctx, releaseTimestamps, fieldCount);

    // Touch run: touchstart + touchmove at section center -> 30 frames -> touchend([]) -> 120 frames
    const touchMount = renderHarness(false);
    mockSectionBounds(touchMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    act(() => {
      touchMount.section.dispatchEvent(
        createTouchEvent('touchstart', [{ clientX: centerX + 12, clientY: centerY - 8 }], 100),
      );
      touchMount.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: centerX, clientY: centerY }], 108),
      );
    });

    const touchAt30 = flushFramesVerified(rafCtrl, ctx, engageTimestamps, fieldCount);

    const differingCount = touchAt30.filter(
      (pt, i) => Math.hypot(pt.x - refAt30[i]!.x, pt.y - refAt30[i]!.y) > 0.5,
    ).length;
    expect(differingCount).toBeGreaterThan(20);

    const touchMeanRadiusDist = meanDistanceForIndices(touchAt30, lensIndices, centerX, centerY);
    const refMeanRadiusDist = meanDistanceForIndices(refAt30, lensIndices, centerX, centerY);
    expect(touchMeanRadiusDist).toBeLessThan(refMeanRadiusDist);

    act(() => {
      touchMount.section.dispatchEvent(createTouchEvent('touchend', [], 700));
    });

    const touchAt150 = flushFramesVerified(rafCtrl, ctx, releaseTimestamps, fieldCount);
    for (let i = 0; i < fieldCount; i += 1) {
      expect(Math.abs(touchAt150[i]!.x - refAt150[i]!.x)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(touchAt150[i]!.y - refAt150[i]!.y)).toBeLessThanOrEqual(0.05);
    }

    expect(randomSpy).not.toHaveBeenCalled();
  }, 15_000);

  it('registers touchstart, touchmove, and mousemove with { passive: true } on section and never calls preventDefault on touch events', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    installCanvas2dStub();

    const eventTargetAddSpy = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const windowAddSpy = vi.spyOn(window, 'addEventListener');

    const { section } = renderHarness(false);
    mockSectionBounds(section, 600, 320);
    act(() => {
      roCtrl.triggerAll();
    });

    for (const eventName of ['touchstart', 'touchmove', 'mousemove'] as const) {
      const matchingCalls = eventTargetAddSpy.mock.calls.filter(
        ([name], idx) =>
          (eventTargetAddSpy.mock.instances[idx] as unknown) === section && name === eventName,
      );
      expect(matchingCalls.length).toBeGreaterThan(0);
      for (const [, , options] of matchingCalls) {
        expect(options).toEqual(expect.objectContaining({ passive: true }));
      }
    }

    const scrollCalls = windowAddSpy.mock.calls.filter(([name]) => name === 'scroll');
    expect(scrollCalls.length).toBeGreaterThan(0);
    for (const [, , options] of scrollCalls) {
      expect(options).toEqual(expect.objectContaining({ passive: true }));
    }

    const touchEvents = [
      createTouchEvent('touchstart', [{ clientX: 200, clientY: 120 }], 100),
      createTouchEvent('touchmove', [{ clientX: 240, clientY: 150 }], 120),
      createTouchEvent('touchend', [], 160),
      createTouchEvent('touchcancel', [], 180),
    ];
    const preventSpies = touchEvents.map((evt) => vi.spyOn(evt, 'preventDefault'));

    act(() => {
      for (const evt of touchEvents) {
        section.dispatchEvent(evt);
      }
      rafCtrl.flushNext(32);
    });

    for (const spy of preventSpies) {
      expect(spy).not.toHaveBeenCalled();
    }
  });

  it('ignores emulated mousemove events within 800 ms after touchend and accepts mousemove once 800 ms have elapsed', () => {
    const width = 600;
    const height = 320;
    const centerX = width / 2;
    const centerY = height / 2;
    const { fieldCount } = selectDotIndicesWithinRadius(
      width,
      height,
      centerX,
      centerY,
      WAVE_INTERACTION_DEFAULTS.lensRadiusPx,
    );
    const frameTimestamps = Array.from({ length: 20 }, (_, i) => 16 + (i + 1) * 20);

    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    // Baseline reference with no pointer activity
    const refMount = renderHarness(false);
    mockSectionBounds(refMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    const refCoords = flushFramesVerified(rafCtrl, ctx, frameTimestamps, fieldCount);

    // Quick tap (touchstart -> touchend) followed by emulated mousemove within 800 ms
    const guardedMount = renderHarness(false);
    mockSectionBounds(guardedMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    act(() => {
      guardedMount.section.dispatchEvent(
        createTouchEvent('touchstart', [{ clientX: centerX, clientY: centerY }], 1000),
      );
      guardedMount.section.dispatchEvent(createTouchEvent('touchend', [], 1050));
      // Emulated mousemove 350 ms and 799 ms after touchend (< 800 ms guard)
      guardedMount.section.dispatchEvent(
        createTimedMouseEvent('mousemove', centerX, centerY, 1400),
      );
      guardedMount.section.dispatchEvent(
        createTimedMouseEvent('mousemove', centerX, centerY, 1849),
      );
    });

    const guardedCoords = flushFramesVerified(rafCtrl, ctx, frameTimestamps, fieldCount);
    for (let i = 0; i < fieldCount; i += 1) {
      expect(guardedCoords[i]!.x).toBeCloseTo(refCoords[i]!.x, 5);
      expect(guardedCoords[i]!.y).toBeCloseTo(refCoords[i]!.y, 5);
    }

    // Real mousemove at >= 800 ms after touchend engages attraction
    const postGuardTimestamps = Array.from(
      { length: 20 },
      (_, i) => frameTimestamps[frameTimestamps.length - 1]! + (i + 1) * 20,
    );
    act(() => {
      guardedMount.section.dispatchEvent(
        createTimedMouseEvent('mousemove', centerX, centerY, 1850),
      );
    });
    const engagedCoords = flushFramesVerified(rafCtrl, ctx, postGuardTimestamps, fieldCount);

    // Compare against advancing baseline over the same postGuardTimestamps
    const refMount2 = renderHarness(false);
    mockSectionBounds(refMount2.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16, ...frameTimestamps], fieldCount);
    const refCoordsAfter = flushFramesVerified(rafCtrl, ctx, postGuardTimestamps, fieldCount);

    const movedDots = engagedCoords.filter(
      (pt, i) => Math.hypot(pt.x - refCoordsAfter[i]!.x, pt.y - refCoordsAfter[i]!.y) > 0.5,
    ).length;
    expect(movedDots).toBeGreaterThan(20);
  });

  it('lazily refreshes bounds on window scroll at most once per frame so subsequent touchmove computes focus from updated bounds', () => {
    const width = 600;
    const height = 320;
    const newLeft = 120;
    const newTop = 40;
    const touchClientX = newLeft + width / 2;
    const touchClientY = newTop + height / 2;
    const { fieldCount } = selectDotIndicesWithinRadius(
      width,
      height,
      width / 2,
      height / 2,
      WAVE_INTERACTION_DEFAULTS.lensRadiusPx,
    );
    const engageTimestamps = Array.from({ length: 25 }, (_, i) => 16 + (i + 1) * 20);

    installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    // Expected coordinates when mounted directly with the scrolled bounds (left=120, top=40)
    const directMount = renderHarness(false);
    mockSectionBounds(directMount.section, width, height, newLeft, newTop);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    act(() => {
      directMount.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: touchClientX, clientY: touchClientY }], 200),
      );
    });
    const expectedNewBoundsCoords = flushFramesVerified(
      rafCtrl,
      ctx,
      engageTimestamps,
      fieldCount,
    );

    // Expected coordinates if stale bounds (left=0, top=260) had been used instead
    const staleMount = renderHarness(false);
    mockSectionBounds(staleMount.section, width, height, 0, 260);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    act(() => {
      staleMount.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: touchClientX, clientY: touchClientY }], 200),
      );
    });
    const staleBoundsCoords = flushFramesVerified(rafCtrl, ctx, engageTimestamps, fieldCount);

    // Live mount: starts at (left=0, top=260), then window scrolls and bounds change to (left=120, top=40)
    const scrolledMount = renderHarness(false);
    const boundsSpy = mockSectionBounds(scrolledMount.section, width, height, 0, 260);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    // Update mocked rect as if page scrolled; fire multiple scroll events before next rAF
    boundsSpy.mockReturnValue({
      x: newLeft,
      y: newTop,
      left: newLeft,
      top: newTop,
      width,
      height,
      right: newLeft + width,
      bottom: newTop + height,
      toJSON: () => ({}),
    });
    boundsSpy.mockClear();

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
    });
    // Lazy invalidation: scroll handler itself must not call getBoundingClientRect synchronously
    expect(boundsSpy).toHaveBeenCalledTimes(0);

    // Also flush one idle frame with no active pointer: bounds refresh is deferred until pointer is active
    flushFramesVerified(rafCtrl, ctx, [36], fieldCount);
    expect(boundsSpy).toHaveBeenCalledTimes(0);

    // Now touchmove arrives; align timestamps for comparison against directMount (restart loop cleanly or step identically)
    // Re-test on clean scrolled mount aligned to timestamp 16 -> engageTimestamps
    const alignedMount = renderHarness(false);
    const alignedBoundsSpy = mockSectionBounds(alignedMount.section, width, height, 0, 260);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    alignedBoundsSpy.mockReturnValue({
      x: newLeft,
      y: newTop,
      left: newLeft,
      top: newTop,
      width,
      height,
      right: newLeft + width,
      bottom: newTop + height,
      toJSON: () => ({}),
    });
    alignedBoundsSpy.mockClear();

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      alignedMount.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: touchClientX, clientY: touchClientY }], 200),
      );
    });
    expect(alignedBoundsSpy).toHaveBeenCalledTimes(0);

    let actualCoords: Point2D[] = [];
    for (let idx = 0; idx < engageTimestamps.length; idx += 1) {
      alignedBoundsSpy.mockClear();
      // Fire multiple scrolls mid-flight on frame 5 to confirm <= 1 refresh/frame even under repeated scroll
      if (idx === 5) {
        act(() => {
          window.dispatchEvent(new Event('scroll'));
          window.dispatchEvent(new Event('scroll'));
        });
      }
      actualCoords = flushFramesVerified(rafCtrl, ctx, [engageTimestamps[idx]!], fieldCount);
      expect(alignedBoundsSpy.mock.calls.length).toBeLessThanOrEqual(1);
      if (idx === 0 || idx === 5) {
        expect(alignedBoundsSpy).toHaveBeenCalledTimes(1);
      } else {
        expect(alignedBoundsSpy).toHaveBeenCalledTimes(0);
      }
    }

    for (let i = 0; i < fieldCount; i += 1) {
      expect(actualCoords[i]!.x).toBeCloseTo(expectedNewBoundsCoords[i]!.x, 5);
      expect(actualCoords[i]!.y).toBeCloseTo(expectedNewBoundsCoords[i]!.y, 5);
    }

    const diffVsStale = actualCoords.filter(
      (pt, i) => Math.hypot(pt.x - staleBoundsCoords[i]!.x, pt.y - staleBoundsCoords[i]!.y) > 0.5,
    ).length;
    expect(diffVsStale).toBeGreaterThan(20);
  });

  it('balances add/remove for touchstart, touchmove, touchend, touchcancel on section and scroll on window when unmounted in StrictMode without invoking Math.random', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    installResizeObserverMock();
    const rafCtrl = installRafMock();
    installCanvas2dStub();

    const randomSpy = vi.spyOn(Math, 'random');
    const windowAddSpy = vi.spyOn(window, 'addEventListener');
    const windowRemoveSpy = vi.spyOn(window, 'removeEventListener');
    const eventTargetAddSpy = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const eventTargetRemoveSpy = vi.spyOn(EventTarget.prototype, 'removeEventListener');

    const { section } = renderHarness(true);
    mockSectionBounds(section, 600, 320);

    act(() => {
      section.dispatchEvent(createTouchEvent('touchstart', [{ clientX: 300, clientY: 160 }], 100));
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(32);
      section.dispatchEvent(createTouchEvent('touchend', [], 140));
    });

    act(() => {
      root?.unmount();
    });
    root = null;

    for (const touchEventName of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) {
      const added = eventTargetAddSpy.mock.calls.filter(
        ([name], idx) =>
          (eventTargetAddSpy.mock.instances[idx] as unknown) === section && name === touchEventName,
      );
      const removed = eventTargetRemoveSpy.mock.calls.filter(
        ([name], idx) =>
          (eventTargetRemoveSpy.mock.instances[idx] as unknown) === section &&
          name === touchEventName,
      );
      expect(added.length).toBeGreaterThan(0);
      expect(removed.length).toBe(added.length);
      for (let i = 0; i < added.length; i += 1) {
        expect(removed[i]![1]).toBe(added[i]![1]);
      }
    }

    const scrollAdded = windowAddSpy.mock.calls.filter(([name]) => name === 'scroll');
    const scrollRemoved = windowRemoveSpy.mock.calls.filter(([name]) => name === 'scroll');
    expect(scrollAdded.length).toBeGreaterThan(0);
    expect(scrollRemoved.length).toBe(scrollAdded.length);
    for (let i = 0; i < scrollAdded.length; i += 1) {
      expect(scrollRemoved[i]![1]).toBe(scrollAdded[i]![1]);
    }

    expect(randomSpy).not.toHaveBeenCalled();
  });

  it('preserves dot positions without jump across ResizeObserver callbacks during active interaction (same geometry, DPR change, and viewport resize)', () => {
    const width = 600;
    const height = 320;
    const centerX = width / 2;
    const centerY = height / 2;
    const { fieldCount } = selectDotIndicesWithinRadius(
      width,
      height,
      centerX,
      centerY,
      WAVE_INTERACTION_DEFAULTS.lensRadiusPx,
    );

    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const dprSnap = snapshotProperty(window, 'devicePixelRatio');

    try {
      Object.defineProperty(window, 'devicePixelRatio', {
        configurable: true,
        writable: true,
        value: 1,
      });

      // Reference run without ResizeObserver firing mid-interaction
      const refMount = renderHarness(false);
      mockSectionBounds(refMount.section, width, height);
      act(() => {
        roCtrl.triggerAll();
      });
      flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
      act(() => {
        refMount.section.dispatchEvent(createTimedMouseEvent('mousemove', centerX, centerY, 50));
      });
      const engageTs = Array.from({ length: 30 }, (_, i) => 16 + (i + 1) * 20);
      flushFramesVerified(rafCtrl, ctx, engageTs, fieldCount);
      const refNextTs = engageTs[engageTs.length - 1]! + 20;
      const refAfterNext = flushFramesVerified(rafCtrl, ctx, [refNextTs], fieldCount);

      // Live run: ResizeObserver fires mid-interaction (1) at identical geometry, then (2) with DPR 1 -> 2, then (3) viewport resize
      const liveMount = renderHarness(false);
      const boundsSpy = mockSectionBounds(liveMount.section, width, height);
      act(() => {
        roCtrl.triggerAll();
      });
      flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
      act(() => {
        liveMount.section.dispatchEvent(createTimedMouseEvent('mousemove', centerX, centerY, 50));
      });
      const beforeRoCoords = flushFramesVerified(rafCtrl, ctx, engageTs, fieldCount);

      // (1) Unchanged geometry ResizeObserver callback -> exact match with uninterrupted reference frame
      act(() => {
        roCtrl.triggerAll();
      });
      const afterSameRoCoords = flushFramesVerified(rafCtrl, ctx, [refNextTs], fieldCount);
      for (let i = 0; i < fieldCount; i += 1) {
        expect(afterSameRoCoords[i]!.x).toBeCloseTo(refAfterNext[i]!.x, 5);
        expect(afterSameRoCoords[i]!.y).toBeCloseTo(refAfterNext[i]!.y, 5);
        const stepFromPrev = Math.hypot(
          afterSameRoCoords[i]!.x - beforeRoCoords[i]!.x,
          afterSameRoCoords[i]!.y - beforeRoCoords[i]!.y,
        );
        expect(stepFromPrev).toBeLessThanOrEqual(3);
      }

      // (2) DPR change 1 -> 2 during active interaction -> no planar reset jump (max shift < 1.5 px across 20 ms frame + DPR snap)
      Object.defineProperty(window, 'devicePixelRatio', {
        configurable: true,
        writable: true,
        value: 2,
      });
      act(() => {
        roCtrl.triggerAll();
      });
      const afterDprCoords = flushFramesVerified(rafCtrl, ctx, [refNextTs + 20], fieldCount);
      for (let i = 0; i < fieldCount; i += 1) {
        const delta = Math.hypot(
          afterDprCoords[i]!.x - afterSameRoCoords[i]!.x,
          afterDprCoords[i]!.y - afterSameRoCoords[i]!.y,
        );
        expect(delta).toBeLessThanOrEqual(1.5);
      }

      // (3) Viewport resize (600x320 -> 648x368, +2 grid cells -> centered grid shares interior coordinates)
      const resizedWidth = 648;
      const resizedHeight = 368;
      boundsSpy.mockReturnValue({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: resizedWidth,
        height: resizedHeight,
        right: resizedWidth,
        bottom: resizedHeight,
        toJSON: () => ({}),
      });
      act(() => {
        roCtrl.triggerAll();
      });
      const resizedField = createDotField({
        width: resizedWidth,
        height: resizedHeight,
        gap: 24,
        mode: 'grid',
        devicePixelRatio: 2,
        overscanPx: HERO_GRID_OVERSCAN_PX,
        ...WAVE_DEFAULTS,
      });
      const afterResizeCoords = flushFramesVerified(
        rafCtrl,
        ctx,
        [refNextTs + 40],
        resizedField.count,
      );
      const prevField = createDotField({
        width,
        height,
        gap: 24,
        mode: 'grid',
        devicePixelRatio: 2,
        overscanPx: HERO_GRID_OVERSCAN_PX,
        ...WAVE_DEFAULTS,
      });

      // Match overlapping dots by identical base coordinates and verify smooth < 2 px single-frame motion
      let matchedDots = 0;
      for (let i = 0; i < prevField.count; i += 1) {
        const bx = prevField.baseX[i]!;
        const by = prevField.baseY[i]!;
        for (let j = 0; j < resizedField.count; j += 1) {
          if (
            Math.abs(resizedField.baseX[j]! - bx) < 1e-3 &&
            Math.abs(resizedField.baseY[j]! - by) < 1e-3
          ) {
            matchedDots += 1;
            const delta = Math.hypot(
              afterResizeCoords[j]!.x - afterDprCoords[i]!.x,
              afterResizeCoords[j]!.y - afterDprCoords[i]!.y,
            );
            expect(delta).toBeLessThanOrEqual(2);
            break;
          }
        }
      }
      expect(matchedDots).toBe(prevField.count);

      // (4) Production 1920x1080 DPR 1 -> 2 rebuild right after a 600 px pointer jump (mouse & touch)
      for (const kind of ['mouse', 'touch'] as const) {
        Object.defineProperty(window, 'devicePixelRatio', {
          configurable: true,
          writable: true,
          value: 1,
        });
        const prodMount = renderHarness(false);
        mockSectionBounds(prodMount.section, 1920, 1080);
        act(() => {
          roCtrl.triggerAll();
        });
        const prodCount = createDotField({
          width: 1920,
          height: 1080,
          gap: 24,
          mode: 'grid',
          devicePixelRatio: 1,
          overscanPx: HERO_GRID_OVERSCAN_PX,
          ...WAVE_DEFAULTS,
        }).count;

        const frameMs = 1000 / 60;
        let tsNow = frameMs;
        flushFramesVerified(rafCtrl, ctx, [tsNow], prodCount);
        act(() => {
          if (kind === 'mouse') {
            prodMount.section.dispatchEvent(createTimedMouseEvent('mousemove', 400, 540, 20));
          } else {
            prodMount.section.dispatchEvent(
              createTouchEvent('touchstart', [{ clientX: 400, clientY: 540 }], 20),
            );
          }
        });

        const settleStamps = Array.from({ length: 18 }, () => {
          tsNow += frameMs;
          return tsNow;
        });
        for (const stamp of settleStamps) {
          act(() => {
            rafCtrl.flushNext(stamp);
          });
        }
        ctx.fill.mockClear();
        ctx.arc.mockClear();

        // Jump pointer by 600 px and flush 2 frames so offset rate-limiting is actively clamping
        act(() => {
          if (kind === 'mouse') {
            prodMount.section.dispatchEvent(
              createTimedMouseEvent('mousemove', 1000, 540, tsNow + 4),
            );
          } else {
            prodMount.section.dispatchEvent(
              createTouchEvent('touchmove', [{ clientX: 1000, clientY: 540 }], tsNow + 4),
            );
          }
        });
        tsNow += frameMs;
        flushFramesVerified(rafCtrl, ctx, [tsNow], prodCount);
        tsNow += frameMs;
        const beforeDprJumpCoords = flushFramesVerified(rafCtrl, ctx, [tsNow], prodCount);

        // Trigger DPR 1 -> 2 rebuild mid-jump via ResizeObserver and flush next 60 Hz frame
        Object.defineProperty(window, 'devicePixelRatio', {
          configurable: true,
          writable: true,
          value: 2,
        });
        act(() => {
          roCtrl.triggerAll();
        });
        tsNow += frameMs;
        const afterDprJumpCoords = flushFramesVerified(rafCtrl, ctx, [tsNow], prodCount);

        // Max 16.67 ms dot step (<= 2.92 px) + parallax smoothing step stays bounded (no 17.64 px reset jump)
        const maxDotStepPx = (175 * frameMs) / 1000;
        const maxParaStepPx = (600 / 960) * HERO_DOTS_PARALLAX_MAX_OFFSET_PX * parallaxSmoothingAlpha(frameMs);
        let maxCanvasStep = 0;
        for (let i = 0; i < prodCount; i += 1) {
          const step = Math.hypot(
            afterDprJumpCoords[i]!.x - beforeDprJumpCoords[i]!.x,
            afterDprJumpCoords[i]!.y - beforeDprJumpCoords[i]!.y,
          );
          if (step > maxCanvasStep) maxCanvasStep = step;
        }
        expect(maxCanvasStep).toBeLessThanOrEqual(maxDotStepPx + maxParaStepPx + 0.6);
      }
    } finally {
      restoreProperty(dprSnap);
    }
  });

  it('sustains full 60 FPS across 600 callbacks at 1000/60 ms (with float rounding and VSync jitter) while capping 120 Hz at 60 FPS', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    // 1. Exact 60 Hz: 600 callbacks after initialization spaced by 1000 / 60 ms
    const mount60 = renderHarness(false);
    mockSectionBounds(mount60.section, 600, 320);
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(1000 / 60);
    });

    ctx.clearRect.mockClear();
    ctx.fill.mockClear();
    let ts60 = 1000 / 60;
    act(() => {
      for (let f = 1; f <= 600; f += 1) {
        ts60 += 1000 / 60;
        rafCtrl.flushNext(ts60);
      }
    });
    expect(ctx.clearRect).toHaveBeenCalledTimes(600);
    expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(600);
    expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(600 * HERO_DOT_ELEVATION_BUCKETS);

    // 2. 60 Hz with realistic +-0.7 ms VSync jitter: interval remainder prevents frame drops
    const mountJitter = renderHarness(false);
    mockSectionBounds(mountJitter.section, 600, 320);
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(0);
    });

    ctx.clearRect.mockClear();
    ctx.fill.mockClear();
    act(() => {
      for (let f = 1; f <= 120; f += 1) {
        const jitter = Math.sin(f * 1.7) * 0.7;
        rafCtrl.flushNext(f * (1000 / 60) + jitter);
      }
    });
    expect(ctx.clearRect).toHaveBeenCalledTimes(120);
    expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(120);
    expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(120 * HERO_DOT_ELEVATION_BUCKETS);

    // 3. 120 Hz display (1000 / 120 ms per callback): 240 callbacks over 2 s -> capped to 120 draws (60 FPS)
    const mount120 = renderHarness(false);
    mockSectionBounds(mount120.section, 600, 320);
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(0);
    });

    ctx.clearRect.mockClear();
    ctx.fill.mockClear();
    act(() => {
      for (let f = 1; f <= 240; f += 1) {
        rafCtrl.flushNext(f * (1000 / 120));
      }
    });
    expect(ctx.clearRect).toHaveBeenCalledTimes(120);
    expect(ctx.fill.mock.calls.length).toBeGreaterThanOrEqual(120);
    expect(ctx.fill.mock.calls.length).toBeLessThanOrEqual(120 * HERO_DOT_ELEVATION_BUCKETS);
  });

  it('disables 2D parallax and deviceorientation listener when enableParallax={false} while preserving wave motion and pointer attraction', () => {
    const width = 600;
    const height = 320;
    const cornerX = width;
    const cornerY = height;
    const { fieldCount, indices: cornerLensIndices } = selectDotIndicesWithinRadius(
      width,
      height,
      cornerX - 48,
      cornerY - 48,
      WAVE_INTERACTION_DEFAULTS.lensRadiusPx,
    );

    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const windowAddSpy = vi.spyOn(window, 'addEventListener');

    const disabledMount = renderHarness(false, false);
    mockSectionBounds(disabledMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    expect(windowAddSpy.mock.calls.filter(([name]) => name === 'deviceorientation')).toHaveLength(
      0,
    );

    const baseline = flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    const dispatchOrientation = (gamma: number, beta: number, ts: number) => {
      const evt = new Event('deviceorientation');
      Object.defineProperty(evt, 'gamma', { configurable: true, value: gamma });
      Object.defineProperty(evt, 'beta', { configurable: true, value: beta });
      Object.defineProperty(evt, 'timeStamp', { configurable: true, value: ts });
      window.dispatchEvent(evt);
    };

    act(() => {
      disabledMount.section.dispatchEvent(createTimedMouseEvent('mousemove', cornerX, cornerY, 50));
    });
    const afterMouseDt0 = flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    act(() => {
      disabledMount.section.dispatchEvent(
        createTouchEvent('touchstart', [{ clientX: 0, clientY: 0 }], 60),
      );
      disabledMount.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: 0, clientY: 0 }], 65),
      );
    });
    const afterTouchDt0 = flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    act(() => {
      disabledMount.section.dispatchEvent(createTouchEvent('touchend', [], 70));
      dispatchOrientation(30, -30, 80);
    });
    const afterOrientationDt0 = flushFramesVerified(rafCtrl, ctx, [16], fieldCount);

    const maxShift = (pts: readonly Point2D[]) =>
      pts
        .reduce((m, p, i) => Math.max(m, Math.hypot(p.x - baseline[i]!.x, p.y - baseline[i]!.y)), 0)
        .toFixed(4);

    expect({
      mouseDt0MaxShift: maxShift(afterMouseDt0),
      touchDt0MaxShift: maxShift(afterTouchDt0),
      orientationDt0MaxShift: maxShift(afterOrientationDt0),
    }).toMatchInlineSnapshot(`
      {
        "mouseDt0MaxShift": "0.0000",
        "orientationDt0MaxShift": "0.0000",
        "touchDt0MaxShift": "0.0000",
      }
    `);

    // Wave and cursor attraction still operate across advancing frames
    const stamps = Array.from({ length: 20 }, (_, i) => 16 + (i + 1) * 20);
    act(() => {
      disabledMount.section.dispatchEvent(
        createTimedMouseEvent('mousemove', cornerX - 48, cornerY - 48, 1000),
      );
    });
    const attractedCoords = flushFramesVerified(rafCtrl, ctx, stamps, fieldCount);

    const waveOnlyMount = renderHarness(false, false);
    mockSectionBounds(waveOnlyMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    const waveOnlyCoords = flushFramesVerified(rafCtrl, ctx, stamps, fieldCount);

    expect(
      waveOnlyCoords.some((p, i) => Math.hypot(p.x - baseline[i]!.x, p.y - baseline[i]!.y) > 0.05),
    ).toBe(true);
    expect(
      meanDistanceForIndices(attractedCoords, cornerLensIndices, cornerX - 48, cornerY - 48),
    ).toBeLessThan(
      meanDistanceForIndices(waveOnlyCoords, cornerLensIndices, cornerX - 48, cornerY - 48),
    );
  });

  it('immediately zeroes mobile parallax on scroll without post-scroll floating (for both deviceorientation and touch) and cleans up deviceorientation in StrictMode', () => {
    const width = 390;
    const height = 844;
    const { fieldCount } = selectDotIndicesWithinRadius(width, height, 195, 422, 120);

    installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
    const ioCtrl = installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const dispatchOrientation = (gamma: number, beta: number, ts: number) => {
      const evt = new Event('deviceorientation');
      Object.defineProperty(evt, 'gamma', { configurable: true, value: gamma });
      Object.defineProperty(evt, 'beta', { configurable: true, value: beta });
      Object.defineProperty(evt, 'timeStamp', { configurable: true, value: ts });
      window.dispatchEvent(evt);
    };
    const dispatchScroll = (ts: number) => {
      const evt = new Event('scroll');
      Object.defineProperty(evt, 'timeStamp', { configurable: true, value: ts });
      window.dispatchEvent(evt);
    };

    const preScrollStamps = Array.from({ length: 20 }, (_, i) => 16 + (i + 1) * 40);
    const postScrollStamps = Array.from({ length: 8 }, (_, i) => 816 + (i + 1) * 20);

    // 1. Reference zero-parallax wave run on mobile
    const refMount = renderHarness(false, false);
    mockSectionBounds(refMount.section, width, height);
    act(() => roCtrl.triggerAll());
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    const refBeforeScroll = flushFramesVerified(rafCtrl, ctx, preScrollStamps, fieldCount);
    const refPostFrames = postScrollStamps.map(
      (ts) => flushFramesVerified(rafCtrl, ctx, [ts], fieldCount),
    );

    // 2. Mobile deviceorientation tilt (calibrated baseline + relative ±30°) -> scroll -> immediate 0.00px & zero floating across frames (even with <180ms sensor noise)
    const liveOrient = renderHarness(false, true);
    mockSectionBounds(liveOrient.section, width, height);
    act(() => roCtrl.triggerAll());
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    act(() => {
      dispatchOrientation(10, -5, 90); // calibrates neutral baseline
      dispatchOrientation(40, -35, 100); // +30°, -30° relative delta
    });
    const tiltedBeforeScroll = flushFramesVerified(rafCtrl, ctx, preScrollStamps, fieldCount);
    expect(tiltedBeforeScroll[0]!.x - refBeforeScroll[0]!.x).toBeGreaterThan(
      HERO_DOTS_PARALLAX_MAX_OFFSET_PX * 0.75,
    );
    expect(tiltedBeforeScroll[0]!.y - refBeforeScroll[0]!.y).toBeLessThan(
      -HERO_DOTS_PARALLAX_MAX_OFFSET_PX * 0.75,
    );

    act(() => {
      dispatchScroll(820);
      dispatchOrientation(35, -30, 950); // within 180 ms cooldown -> ignored
    });

    const orientPostResiduals = postScrollStamps.map((ts, fIdx) => {
      const pts = flushFramesVerified(rafCtrl, ctx, [ts], fieldCount);
      const dx = pts[0]!.x - refPostFrames[fIdx]![0]!.x;
      const dy = pts[0]!.y - refPostFrames[fIdx]![0]!.y;
      return `${Math.abs(dx).toFixed(4)},${Math.abs(dy).toFixed(4)}`;
    });

    expect(orientPostResiduals).toMatchInlineSnapshot(`
      [
        "0.0000,0.0000",
        "0.0000,0.0000",
        "0.0000,0.0000",
        "0.0000,0.0000",
        "0.0000,0.0000",
        "0.0000,0.0000",
        "0.0000,0.0000",
        "0.0000,0.0000",
      ]
    `);

    // 3. Mobile touch gesture -> scroll -> immediate zero parallax while touch follower stays aligned
    const refTouch = renderHarness(false, false);
    mockSectionBounds(refTouch.section, width, height);
    act(() => roCtrl.triggerAll());
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    act(() => {
      refTouch.section.dispatchEvent(
        createTouchEvent('touchstart', [{ clientX: 380, clientY: 800 }], 50),
      );
      refTouch.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: 380, clientY: 800 }], 60),
      );
    });
    flushFramesVerified(rafCtrl, ctx, [36, 56, 76], fieldCount);
    act(() => {
      dispatchScroll(80);
      refTouch.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: 380, clientY: 760 }], 85),
      );
    });
    const refTouchPost = flushFramesVerified(rafCtrl, ctx, [96, 116], fieldCount);

    const liveTouch = renderHarness(false, true);
    mockSectionBounds(liveTouch.section, width, height);
    act(() => roCtrl.triggerAll());
    flushFramesVerified(rafCtrl, ctx, [16], fieldCount);
    act(() => {
      liveTouch.section.dispatchEvent(
        createTouchEvent('touchstart', [{ clientX: 380, clientY: 800 }], 50),
      );
      liveTouch.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: 380, clientY: 800 }], 60),
      );
    });
    flushFramesVerified(rafCtrl, ctx, [36, 56, 76], fieldCount);
    act(() => {
      dispatchScroll(80);
      liveTouch.section.dispatchEvent(
        createTouchEvent('touchmove', [{ clientX: 380, clientY: 760 }], 85),
      );
    });
    const liveTouchPost = flushFramesVerified(rafCtrl, ctx, [96, 116], fieldCount);
    expect(Math.abs(liveTouchPost[0]!.x - refTouchPost[0]!.x)).toBeLessThan(0.05);
    expect(Math.abs(liveTouchPost[0]!.y - refTouchPost[0]!.y)).toBeLessThan(0.05);

    // Viewport exit (isIntersecting = false) resets parallax cleanly
    act(() => {
      liveTouch.section.dispatchEvent(createTouchEvent('touchend', [], 130));
      dispatchOrientation(30, 30, 500);
    });
    flushFramesVerified(rafCtrl, ctx, [136], fieldCount);
    act(() => {
      ioCtrl.setLatestIntersecting(false);
      ioCtrl.setLatestIntersecting(true);
    });
    const afterReenter = flushFramesVerified(rafCtrl, ctx, [200], fieldCount);
    expect(Number.isFinite(afterReenter[0]!.x)).toBe(true);

    // 4. Symmetric passive add/remove of window 'deviceorientation' in StrictMode
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    const windowAddSpy = vi.spyOn(window, 'addEventListener');
    const windowRemoveSpy = vi.spyOn(window, 'removeEventListener');
    renderHarness(true, true);
    act(() => {
      root?.unmount();
    });
    root = null;

    const orientAdded = windowAddSpy.mock.calls.filter(([name]) => name === 'deviceorientation');
    const orientRemoved = windowRemoveSpy.mock.calls.filter(
      ([name]) => name === 'deviceorientation',
    );
    expect(orientAdded.length).toBeGreaterThan(0);
    expect(orientRemoved.length).toBe(orientAdded.length);
    for (let i = 0; i < orientAdded.length; i += 1) {
      expect(orientAdded[i]![2]).toEqual(expect.objectContaining({ passive: true }));
      expect(orientRemoved[i]![1]).toBe(orientAdded[i]![1]);
    }
  });
});

describe('HeroDotField – original color restoration, darker troughs & LUT snapshots', () => {
  interface RgbTuple {
    readonly r: number;
    readonly g: number;
    readonly b: number;
  }

  function parseTestCssColor(raw: string): RgbTuple {
    const trimmed = raw.trim();
    if (trimmed.startsWith('#')) {
      const hex = trimmed.slice(1);
      if (hex.length === 3) {
        return {
          r: parseInt(hex[0]! + hex[0]!, 16),
          g: parseInt(hex[1]! + hex[1]!, 16),
          b: parseInt(hex[2]! + hex[2]!, 16),
        };
      }
      if (hex.length === 6) {
        return {
          r: parseInt(hex.slice(0, 2), 16),
          g: parseInt(hex.slice(2, 4), 16),
          b: parseInt(hex.slice(4, 6), 16),
        };
      }
    }
    const match = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(trimmed);
    if (match) {
      return {
        r: Number(match[1]),
        g: Number(match[2]),
        b: Number(match[3]),
      };
    }
    throw new Error(`Unexpected CSS fillStyle in test: ${raw}`);
  }

  function compositedLuminance(fillStyle: string, alpha: number, bg: RgbTuple): number {
    const fg = parseTestCssColor(fillStyle);
    const outR = alpha * fg.r + (1 - alpha) * bg.r;
    const outG = alpha * fg.g + (1 - alpha) * bg.g;
    const outB = alpha * fg.b + (1 - alpha) * bg.b;
    return (0.2126 * outR + 0.7152 * outG + 0.0722 * outB) / 255;
  }

  it('QA 1 & QA 3 (dark): matches 24-bucket LUT snapshot, darkens troughs via smoothstep (0.08 -> 0.2), and keeps original #ffffff @ 0.2 for elev >= 0.3 with zero rgb(...) crest colors', () => {
    expect(HERO_DOT_TROUGH_BAND_END).toBe(0.3);

    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const passes = recordCanvasFillPasses(ctx);

    const nativeGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((elt: Element) => {
      const base = nativeGetComputedStyle(elt);
      return {
        ...base,
        getPropertyValue: (prop: string) => {
          if (prop === '--hero-dot-field-color') return '#ffffff';
          if (prop === '--hero-dot-field-alpha') return '0.2';
          if (prop === '--hero-dot-field-trough-alpha') return '0.08';
          return base.getPropertyValue(prop);
        },
      } as CSSStyleDeclaration;
    });

    const width = 800;
    const height = 400;
    const { section } = renderHarness(false);
    mockSectionBounds(section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });

    const simField = createDotField({
      width,
      height,
      gap: 24,
      mode: 'grid',
      devicePixelRatio: 1,
      overscanPx: HERO_GRID_OVERSCAN_PX,
      ...WAVE_DEFAULTS,
    });

    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });

    // All 24 buckets populated on 800x400 grid
    expect(passes.length).toBe(HERO_DOT_ELEVATION_BUCKETS);

    const darkSnapshot = passes.map((p) => `${p.fillStyle} @ ${p.globalAlpha.toFixed(4)}`);
    expect(darkSnapshot).toMatchInlineSnapshot(`
      [
        "#ffffff @ 0.0800",
        "#ffffff @ 0.0868",
        "#ffffff @ 0.1044",
        "#ffffff @ 0.1283",
        "#ffffff @ 0.1542",
        "#ffffff @ 0.1777",
        "#ffffff @ 0.1944",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
        "#ffffff @ 0.2000",
      ]
    `);

    const maxBucket = HERO_DOT_ELEVATION_BUCKETS - 1;
    const darkBg: RgbTuple = { r: 9, g: 9, b: 11 }; // --hero-bg: #09090b
    const baseDarkLum = compositedLuminance('#ffffff', 0.2, darkBg);

    expect(passes[0]!.globalAlpha).toBeCloseTo(0.08, 6);
    expect(compositedLuminance(passes[0]!.fillStyle, passes[0]!.globalAlpha, darkBg)).toBeLessThan(
      baseDarkLum,
    );

    for (let b = 0; b <= maxBucket; b += 1) {
      const t = b / maxBucket;
      expect(passes[b]!.fillStyle).toBe('#ffffff');
      expect(passes[b]!.fillStyle).not.toMatch(/^rgb\(/i);

      if (t >= HERO_DOT_TROUGH_BAND_END) {
        expect(passes[b]!.globalAlpha).toBe(0.2);
      } else if (b > 0) {
        // Strictly monotonically increasing alpha across the trough band (b = 0..6) and into b = 7
        expect(passes[b]!.globalAlpha).toBeGreaterThan(passes[b - 1]!.globalAlpha);
        expect(passes[b]!.globalAlpha).toBeLessThan(0.2);
      }
      if (b === 7) {
        expect(passes[b]!.globalAlpha).toBeGreaterThan(passes[b - 1]!.globalAlpha);
      }
    }

    // Verify every drawn dot maps to the exact bucket for its simulated waveElevation[i]
    let totalMatched = 0;
    for (let b = 0; b < passes.length; b += 1) {
      for (const dot of passes[b]!.dots) {
        let matchedIdx = -1;
        for (let i = 0; i < simField.count; i += 1) {
          const ex = simField.baseX[i]! + simField.offsetX[i]!;
          const ey = simField.baseY[i]! + simField.offsetY[i]!;
          if (Math.hypot(dot.x - ex, dot.y - ey) < 1e-3) {
            matchedIdx = i;
            break;
          }
        }
        expect(matchedIdx).toBeGreaterThanOrEqual(0);
        const expectedBucket = Math.round(simField.waveElevation[matchedIdx]! * maxBucket);
        expect(b).toBe(expectedBucket);
        totalMatched += 1;
      }
    }
    expect(totalMatched).toBe(simField.count);

    // Engage cursor lens at center and advance 20 frames -> never emits rgb(...) crest colors or exceeds base 0.2
    act(() => {
      section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: width / 2, clientY: height / 2 }),
      );
    });
    for (let f = 1; f <= 20; f += 1) {
      passes.length = 0;
      act(() => {
        rafCtrl.flushNext(16 + f * 20);
      });
      expect(passes.length).toBeGreaterThanOrEqual(2);
      expect(passes.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
      for (let b = 0; b < passes.length; b += 1) {
        expect(passes[b]!.fillStyle).toBe('#ffffff');
        expect(passes[b]!.fillStyle).not.toMatch(/^rgb\(/i);
        expect(passes[b]!.globalAlpha).toBeGreaterThanOrEqual(0.08);
        expect(passes[b]!.globalAlpha).toBeLessThanOrEqual(0.2);
        if (b > 0) {
          expect(passes[b]!.globalAlpha).toBeGreaterThanOrEqual(passes[b - 1]!.globalAlpha);
        }
      }
    }
  });

  it('QA 2 & QA 3 (light): matches 24-bucket LUT snapshot, darkens troughs via higher alpha (0.36 -> 0.26), and keeps #000 @ 0.26 for elev >= 0.3 without #71717a or rgb(...)', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const passes = recordCanvasFillPasses(ctx);

    const nativeGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((elt: Element) => {
      const base = nativeGetComputedStyle(elt);
      return {
        ...base,
        getPropertyValue: (prop: string) => {
          if (prop === '--hero-dot-field-color') return '#000';
          if (prop === '--hero-dot-field-alpha') return '0.26';
          if (prop === '--hero-dot-field-trough-alpha') return '0.36';
          return base.getPropertyValue(prop);
        },
      } as CSSStyleDeclaration;
    });

    const { section } = renderHarness(false);
    mockSectionBounds(section, 800, 400);
    act(() => {
      roCtrl.triggerAll();
    });

    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });

    expect(passes.length).toBe(HERO_DOT_ELEVATION_BUCKETS);

    const lightSnapshot = passes.map((p) => `${p.fillStyle} @ ${p.globalAlpha.toFixed(4)}`);
    expect(lightSnapshot).toMatchInlineSnapshot(`
      [
        "#000 @ 0.3600",
        "#000 @ 0.3543",
        "#000 @ 0.3397",
        "#000 @ 0.3197",
        "#000 @ 0.2981",
        "#000 @ 0.2786",
        "#000 @ 0.2647",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
        "#000 @ 0.2600",
      ]
    `);

    const maxBucket = HERO_DOT_ELEVATION_BUCKETS - 1;
    const lightBg: RgbTuple = { r: 255, g: 255, b: 255 }; // --hero-bg: #ffffff
    const baseLightLum = compositedLuminance('#000', 0.26, lightBg); // 0.74
    const troughLightLum = compositedLuminance(passes[0]!.fillStyle, passes[0]!.globalAlpha, lightBg); // 0.64

    // Troughs are distinctly darker on white background than base 0.26
    expect(troughLightLum).toBeLessThan(baseLightLum - 0.09);

    for (let b = 0; b <= maxBucket; b += 1) {
      const t = b / maxBucket;
      expect(passes[b]!.fillStyle).toBe('#000');
      expect(passes[b]!.fillStyle).not.toMatch(/^rgb\(/i);

      if (t >= HERO_DOT_TROUGH_BAND_END) {
        expect(passes[b]!.globalAlpha).toBe(0.26);
      } else if (b > 0) {
        // Strictly monotonically decreasing alpha across trough band (0.36 -> 0.26)
        expect(passes[b]!.globalAlpha).toBeLessThan(passes[b - 1]!.globalAlpha);
        expect(passes[b]!.globalAlpha).toBeGreaterThan(0.26);
      }
      if (b === 7) {
        expect(passes[b]!.globalAlpha).toBeLessThan(passes[b - 1]!.globalAlpha);
      }
    }
  });

  it('QA 4 (INV-3 neutrality): draws a single batched path in exact base color and base alpha when waveAmplitude is 0', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const passes = recordCanvasFillPasses(ctx);

    let theme: 'dark' | 'light' = 'dark';
    const nativeGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((elt: Element) => {
      const base = nativeGetComputedStyle(elt);
      return {
        ...base,
        getPropertyValue: (prop: string) => {
          if (prop === '--hero-dot-field-color') return theme === 'light' ? '#000' : '#ffffff';
          if (prop === '--hero-dot-field-alpha') return theme === 'light' ? '0.26' : '0.2';
          if (prop === '--hero-dot-field-trough-alpha') return theme === 'light' ? '0.36' : '0.08';
          return base.getPropertyValue(prop);
        },
      } as CSSStyleDeclaration;
    });

    const createdFields: DotField[] = [];
    createDotFieldOverride = (cfg, rng, actualCreate) => {
      const f = actualCreate({ ...cfg, amplitudePx: 0 }, rng);
      createdFields.push(f);
      return f;
    };

    for (const currentTheme of ['dark', 'light'] as const) {
      theme = currentTheme;
      createdFields.length = 0;

      const { section } = renderHarness(false);
      mockSectionBounds(section, 600, 320);
      act(() => {
        roCtrl.triggerAll();
      });

      const activeField = createdFields[createdFields.length - 1]!;
      expect(activeField.count).toBeGreaterThan(0);
      for (let i = 0; i < activeField.count; i += 1) {
        expect(activeField.waveElevation[i]).toBe(WAVE_ELEVATION_NEUTRAL);
      }

      passes.length = 0;
      act(() => {
        rafCtrl.flushNext(16);
      });

      // Exactly 1 batched path in base color & base alpha covering 100% of dots (zero darkened dots)
      expect(passes).toHaveLength(1);
      expect(passes[0]!.fillStyle).toBe(currentTheme === 'light' ? '#000' : '#ffffff');
      expect(passes[0]!.globalAlpha).toBe(currentTheme === 'light' ? 0.26 : 0.2);
      expect(passes[0]!.dots).toHaveLength(activeField.count);
    }
  });

  it('INV-4 (pulses): renders active pulses in base color and base-modulated alpha regardless of trough or crest elevation', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const passes = recordCanvasFillPasses(ctx);

    const nativeGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((elt: Element) => {
      const base = nativeGetComputedStyle(elt);
      return {
        ...base,
        getPropertyValue: (prop: string) => {
          if (prop === '--hero-dot-field-color') return '#ffffff';
          if (prop === '--hero-dot-field-alpha') return '0.2';
          if (prop === '--hero-dot-field-trough-alpha') return '0.08';
          return base.getPropertyValue(prop);
        },
      } as CSSStyleDeclaration;
    });

    let latestField: DotField | null = null;
    createDotFieldOverride = (cfg, rng, actualCreate) => {
      const f = actualCreate(cfg, rng);
      latestField = f;
      return f;
    };

    let troughIdx = 0;
    let crestIdx = 1;
    createPulsePoolOverride = (actualCreate) => {
      const pool = actualCreate();
      if (latestField) {
        let minElev = Number.POSITIVE_INFINITY;
        let maxElev = Number.NEGATIVE_INFINITY;
        for (let i = 0; i < latestField.count; i += 1) {
          const e = latestField.waveElevation[i]!;
          if (e < minElev) {
            minElev = e;
            troughIdx = i;
          }
          if (e > maxElev) {
            maxElev = e;
            crestIdx = i;
          }
        }
        pool.count = 2;
        pool.dotIndex[0] = troughIdx;
        pool.age[0] = 0.1;
        pool.duration[0] = 0.2; // progress 0.5 -> env = 1
        pool.dotIndex[1] = crestIdx;
        pool.age[1] = 0.05;
        pool.duration[1] = 0.2; // progress 0.25 -> env = 0.5
      }
      return pool;
    };

    const { section } = renderHarness(false);
    mockSectionBounds(section, 800, 400);
    act(() => {
      roCtrl.triggerAll();
    });

    expect(latestField).not.toBeNull();
    expect(latestField!.waveElevation[troughIdx]!).toBeLessThan(0.05);
    expect(latestField!.waveElevation[crestIdx]!).toBeGreaterThan(0.95);

    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });

    const pulsePasses = passes.slice(-2);
    const bucketPasses = passes.slice(0, -2);
    const bucketDotCount = bucketPasses.reduce((sum, p) => sum + p.dots.length, 0);
    expect(bucketDotCount).toBe(latestField!.count - 2);

    const env0 = pulseEnvelope(0.5);
    const env1 = pulseEnvelope(0.25);
    expect(pulsePasses[0]!.fillStyle).toBe('#ffffff');
    expect(pulsePasses[0]!.globalAlpha).toBeCloseTo(
      Math.min(1, 0.2 * (1 + PULSE_ALPHA_BOOST * env0)),
      6,
    );
    expect(pulsePasses[0]!.radii[0]).toBeCloseTo(1.25 + PULSE_RADIUS_BOOST_PX * env0, 6);

    expect(pulsePasses[1]!.fillStyle).toBe('#ffffff');
    expect(pulsePasses[1]!.globalAlpha).toBeCloseTo(
      Math.min(1, 0.2 * (1 + PULSE_ALPHA_BOOST * env1)),
      6,
    );
    expect(pulsePasses[1]!.radii[0]).toBeCloseTo(1.25 + PULSE_RADIUS_BOOST_PX * env1, 6);
  });

  it('derives luminance-aware trough-alpha defaults when CSS token is omitted or out-of-range and handles malformed CSS tokens safely', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const passes = recordCanvasFillPasses(ctx);

    let mockMode: 'dark-fallback' | 'light-fallback' | 'out-of-range' | 'malformed' =
      'dark-fallback';
    const nativeGetComputedStyle = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((elt: Element) => {
      const base = nativeGetComputedStyle(elt);
      return {
        ...base,
        getPropertyValue: (prop: string) => {
          if (mockMode === 'dark-fallback') {
            if (prop === '--hero-dot-field-color') return '#ffffff';
            if (prop === '--hero-dot-field-alpha') return '0.2';
            if (prop === '--hero-dot-field-trough-alpha') return '';
          } else if (mockMode === 'light-fallback') {
            if (prop === '--hero-dot-field-color') return 'rgb(0, 0, 0)';
            if (prop === '--hero-dot-field-alpha') return '0.26';
            if (prop === '--hero-dot-field-trough-alpha') return '';
          } else if (mockMode === 'out-of-range') {
            if (prop === '--hero-dot-field-color') return '#000';
            if (prop === '--hero-dot-field-alpha') return '0.8';
            if (prop === '--hero-dot-field-trough-alpha') return '99';
          } else {
            if (prop === '--hero-dot-field-color') return 'not-a-valid-color';
            if (prop === '--hero-dot-field-alpha') return '-5';
            if (prop === '--hero-dot-field-trough-alpha') return 'invalid-alpha';
          }
          return base.getPropertyValue(prop);
        },
      } as CSSStyleDeclaration;
    });

    // 1. Dark fallback without trough token -> troughAlpha = 0.2 * 0.4 = 0.08, base = 0.2
    const darkMount = renderHarness(false);
    mockSectionBounds(darkMount.section, 800, 400);
    act(() => {
      roCtrl.triggerAll();
    });
    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(passes[0]!.fillStyle).toBe('#ffffff');
    expect(passes[0]!.globalAlpha).toBeCloseTo(0.2 * 0.4, 6);
    expect(passes[passes.length - 1]!.fillStyle).toBe('#ffffff');
    expect(passes[passes.length - 1]!.globalAlpha).toBeCloseTo(0.2, 6);

    // 2. Light fallback without trough token -> troughAlpha = min(1, 0.26 * 1.4) = 0.364, base = 0.26
    mockMode = 'light-fallback';
    const lightMount = renderHarness(false);
    mockSectionBounds(lightMount.section, 800, 400);
    act(() => {
      roCtrl.triggerAll();
    });
    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(passes[0]!.fillStyle).toBe('rgb(0, 0, 0)');
    expect(passes[0]!.globalAlpha).toBeCloseTo(0.26 * 1.4, 6);
    expect(passes[passes.length - 1]!.fillStyle).toBe('rgb(0, 0, 0)');
    expect(passes[passes.length - 1]!.globalAlpha).toBeCloseTo(0.26, 6);

    // 3. Out-of-range trough token ('99') falls back to min(1, 0.8 * 1.4) = 1
    mockMode = 'out-of-range';
    const rangeMount = renderHarness(false);
    mockSectionBounds(rangeMount.section, 800, 400);
    act(() => {
      roCtrl.triggerAll();
    });
    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(passes[0]!.fillStyle).toBe('#000');
    expect(passes[0]!.globalAlpha).toBe(1);
    expect(passes[passes.length - 1]!.globalAlpha).toBeCloseTo(0.8, 6);

    // 4. Malformed CSS tokens clamp alpha to [0, 1] and fall back to #ffffff without throwing
    mockMode = 'malformed';
    const badMount = renderHarness(false);
    mockSectionBounds(badMount.section, 800, 400);
    act(() => {
      roCtrl.triggerAll();
    });
    passes.length = 0;
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(passes.length).toBeGreaterThanOrEqual(1);
    expect(passes.length).toBeLessThanOrEqual(HERO_DOT_ELEVATION_BUCKETS);
    expect(passes[0]!.fillStyle).toBe('#ffffff');
    expect(passes[0]!.globalAlpha).toBe(0);
    expect(passes[passes.length - 1]!.globalAlpha).toBe(0);
  });
});

describe('HeroDotField – 2D parallax integration, enableParallax prop & mobile scroll reset', () => {
  function dispatchOrientation(gamma: number | null, beta: number | null, timeStamp = 100): void {
    const evt = new Event('deviceorientation');
    Object.defineProperties(evt, {
      gamma: { configurable: true, value: gamma },
      beta: { configurable: true, value: beta },
      timeStamp: { configurable: true, value: timeStamp },
    });
    window.dispatchEvent(evt);
  }

  it('applies 2D deviceorientation parallax via PARALLAX_PX_PER_DEG and immediately zeroes offset on mobile scroll and viewport exit', () => {
    installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
    const ioCtrl = installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const convergeStamps = Array.from({ length: 35 }, (_, i) => 16 + (i + 1) * 100);
    const postScrollTs = convergeStamps[convergeStamps.length - 1]! + 20;

    const refMount = renderHarness(false, false);
    mockSectionBounds(refMount.section, 400, 300);
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(16);
    });
    const baseAt16 = readArcCoords(ctx);
    for (const ts of convergeStamps) {
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(ts);
      });
    }
    const baseConverged = readArcCoords(ctx);
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(postScrollTs);
    });
    const baseAfterScroll = readArcCoords(ctx);

    const liveMount = renderHarness(false);
    mockSectionBounds(liveMount.section, 400, 300);
    ctx.arc.mockClear();
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(16);
    });
    const liveBaseAt16 = readArcCoords(ctx);
    expect(liveBaseAt16).toEqual(baseAt16);

    // First reading calibrates neutral baseline; second reading tilts (+30°, -15°) relative to baseline
    act(() => {
      dispatchOrientation(15, 10, 90);
      dispatchOrientation(45, -5, 100);
      for (const ts of convergeStamps) {
        ctx.arc.mockClear();
        rafCtrl.flushNext(ts);
      }
    });
    const tilted = readArcCoords(ctx);
    expect(tilted[0]!.x - baseConverged[0]!.x).toBeCloseTo(3 * PARALLAX_PX_PER_DEG, 4);
    expect(tilted[0]!.y - baseConverged[0]!.y).toBeCloseTo(-1.5 * PARALLAX_PX_PER_DEG, 4);

    ctx.arc.mockClear();
    act(() => {
      const scrollEvt = Object.defineProperty(new Event('scroll'), 'timeStamp', {
        configurable: true,
        value: 3600,
      });
      window.dispatchEvent(scrollEvt);
      dispatchOrientation(45, 40, 3700); // within 180ms cooldown
      rafCtrl.flushNext(postScrollTs);
    });
    const afterScroll = readArcCoords(ctx);
    expect(afterScroll[0]!.x).toBeCloseTo(baseAfterScroll[0]!.x, 5);
    expect(afterScroll[0]!.y).toBeCloseTo(baseAfterScroll[0]!.y, 5);

    act(() => {
      dispatchOrientation(45, 40, 3900);
      ioCtrl.setLatestIntersecting(false);
      ioCtrl.setLatestIntersecting(true);
    });
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(Math.abs(readArcCoords(ctx)[0]!.x - afterScroll[0]!.x)).toBeLessThan(2);
  });

  it('ramps cursor parallax smoothly from 0 (tiny first step, strictly growing steps), decays with full alpha on mouseleave, and ramps again on re-entry without lowering max amplitude', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    let liveField: DotField | null = null;
    createDotFieldOverride = (cfg, rng, actualCreate) => {
      const created = actualCreate(cfg, rng);
      liveField = created;
      return created;
    };

    const { section } = renderHarness(false, true);
    mockSectionBounds(section, 320, 200);
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(16);
    });
    expect(liveField).not.toBeNull();
    const field = liveField!;

    const readParaOffset = (): Point2D => {
      const pts = readArcCoords(ctx);
      return {
        x: pts[0]!.x - (field.baseX[0]! + field.offsetX[0]!),
        y: pts[0]!.y - (field.baseY[0]! + field.offsetY[0]!),
      };
    };

    const frameDt = 1000 / 60;
    let nowTs = 16;

    // Enter bottom-right corner (320, 200) -> target (+24, +24)
    // At dt = 0 (same timestamp), parallax jump is 0
    ctx.arc.mockClear();
    act(() => {
      section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: 320, clientY: 200 }),
      );
      rafCtrl.flushNext(nowTs);
    });
    const atDt0 = readParaOffset();
    expect(atDt0.x).toBeCloseTo(0, 6);
    expect(atDt0.y).toBeCloseTo(0, 6);

    // Consecutive 60 FPS frames: tiny first step (< 0.02 px vs un-ramped > 2 px) and strictly growing steps
    const engageStepsX: number[] = [];
    let prevX = 0;
    for (let f = 0; f < 6; f += 1) {
      nowTs += frameDt;
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(nowTs);
      });
      const cur = readParaOffset();
      engageStepsX.push(cur.x - prevX);
      prevX = cur.x;
    }
    expect(engageStepsX[0]!).toBeGreaterThan(0);
    expect(engageStepsX[0]!).toBeLessThan(0.02);
    for (let i = 1; i < engageStepsX.length; i += 1) {
      expect(engageStepsX[i]!).toBeGreaterThan(engageStepsX[i - 1]!);
    }

    // Converge to full HERO_DOTS_PARALLAX_MAX_OFFSET_PX (24 px) — amplitude unchanged
    for (let f = 0; f < 35; f += 1) {
      nowTs += 100;
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(nowTs);
      });
    }
    const converged = readParaOffset();
    expect(converged.x).toBeCloseTo(HERO_DOTS_PARALLAX_MAX_OFFSET_PX, 3);
    expect(converged.y).toBeCloseTo(HERO_DOTS_PARALLAX_MAX_OFFSET_PX, 3);

    // Leave hero: decay uses full parallaxSmoothingAlpha (~180 ms, un-throttled by engageMs)
    nowTs += frameDt;
    ctx.arc.mockClear();
    act(() => {
      section.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
      rafCtrl.flushNext(nowTs);
    });
    const firstAfterLeave = readParaOffset();
    const firstDecayStep = converged.x - firstAfterLeave.x;
    expect(firstDecayStep).toBeCloseTo(
      HERO_DOTS_PARALLAX_MAX_OFFSET_PX * parallaxSmoothingAlpha(frameDt),
      3,
    );
    expect(firstDecayStep).toBeGreaterThan(1.5);

    // Finish decay back to ~0
    for (let f = 0; f < 35; f += 1) {
      nowTs += 100;
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(nowTs);
      });
    }
    expect(Math.abs(readParaOffset().x)).toBeLessThan(0.001);

    // Re-enter top-left corner (0, 0) -> target (-24, -24): engageMs ramps from 0 again!
    act(() => {
      section.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 0, clientY: 0 }));
    });
    const reenterSteps: number[] = [];
    let prevReenterAbsX = Math.abs(readParaOffset().x);
    for (let f = 0; f < 5; f += 1) {
      nowTs += frameDt;
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(nowTs);
      });
      const curAbsX = Math.abs(readParaOffset().x);
      reenterSteps.push(curAbsX - prevReenterAbsX);
      prevReenterAbsX = curAbsX;
    }
    expect(reenterSteps[0]!).toBeGreaterThan(0);
    expect(reenterSteps[0]!).toBeLessThan(0.02);
    for (let i = 1; i < reenterSteps.length; i += 1) {
      expect(reenterSteps[i]!).toBeGreaterThan(reenterSteps[i - 1]!);
    }
  });

  it('calibrates first deviceorientation reading to 0, ramps relative tilt smoothly from 0, re-ramps after mobile scroll, and recalibrates on viewport exit', () => {
    installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
    const ioCtrl = installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    let liveField: DotField | null = null;
    createDotFieldOverride = (cfg, rng, actualCreate) => {
      const created = actualCreate(cfg, rng);
      liveField = created;
      return created;
    };

    const { section } = renderHarness(false, true);
    mockSectionBounds(section, 320, 200);
    act(() => {
      roCtrl.triggerAll();
      rafCtrl.flushNext(16);
    });
    expect(liveField).not.toBeNull();
    const field = liveField!;

    const readParaOffset = (): Point2D => {
      const pts = readArcCoords(ctx);
      return {
        x: pts[0]!.x - (field.baseX[0]! + field.offsetX[0]!),
        y: pts[0]!.y - (field.baseY[0]! + field.offsetY[0]!),
      };
    };

    const frameDt = 1000 / 60;
    let nowTs = 16;

    // 1. Phone held at 45° / 50° on first reading -> neutral 0 px offset (zero initial jump)
    act(() => {
      dispatchOrientation(45, 50, 50);
    });
    nowTs += frameDt;
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(nowTs);
    });
    const afterFirstReading = readParaOffset();
    expect(afterFirstReading.x).toBeCloseTo(0, 6);
    expect(afterFirstReading.y).toBeCloseTo(0, 6);

    // 2. Reset via mobile scroll at t=100 -> preserves baseline (45, 50) & resets engageMs = 0
    // After 180 ms cooldown (t=300), tilt to (75, 20) (+30°, -30° relative -> target +24, -24 px)
    // Verify tiny first step and strictly growing steps on tilt engagement!
    act(() => {
      const scrollEvt = Object.defineProperty(new Event('scroll'), 'timeStamp', {
        configurable: true,
        value: 100,
      });
      window.dispatchEvent(scrollEvt);
      dispatchOrientation(75, 20, 300);
    });

    const tiltStepsX: number[] = [];
    let prevTiltX = 0;
    for (let f = 0; f < 6; f += 1) {
      nowTs += frameDt;
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(nowTs);
      });
      const cur = readParaOffset();
      tiltStepsX.push(cur.x - prevTiltX);
      prevTiltX = cur.x;
    }
    expect(tiltStepsX[0]!).toBeGreaterThan(0);
    expect(tiltStepsX[0]!).toBeLessThan(0.02);
    for (let i = 1; i < tiltStepsX.length; i += 1) {
      expect(tiltStepsX[i]!).toBeGreaterThan(tiltStepsX[i - 1]!);
    }

    // Converge to full (+24, -24) px
    for (let f = 0; f < 35; f += 1) {
      nowTs += 100;
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(nowTs);
      });
    }
    const convergedTilt = readParaOffset();
    expect(convergedTilt.x).toBeCloseTo(HERO_DOTS_PARALLAX_MAX_OFFSET_PX, 3);
    expect(convergedTilt.y).toBeCloseTo(-HERO_DOTS_PARALLAX_MAX_OFFSET_PX, 3);

    // 3. Viewport exit + re-entry resets baseline calibration AND engageMs ramp
    act(() => {
      ioCtrl.setLatestIntersecting(false);
      ioCtrl.setLatestIntersecting(true);
    });
    nowTs = 5000;
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(nowTs);
    });

    // New phone posture (-25°, 65°) calibrates as fresh neutral (0, 0)
    act(() => {
      dispatchOrientation(-25, 65, 5010);
    });
    nowTs += frameDt;
    ctx.arc.mockClear();
    act(() => {
      rafCtrl.flushNext(nowTs);
    });
    expect(readParaOffset().x).toBeCloseTo(0, 6);
    expect(readParaOffset().y).toBeCloseTo(0, 6);
  });

  it('skips deviceorientation listener and keeps zero parallax when enableParallax={false}, and balances listener in StrictMode when true', () => {
    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();
    const winAdd = vi.spyOn(window, 'addEventListener');
    const winRemove = vi.spyOn(window, 'removeEventListener');

    const disabledMount = renderHarness(false, false);
    mockSectionBounds(disabledMount.section, 600, 320);
    act(() => { roCtrl.triggerAll(); rafCtrl.flushNext(16); });
    const baseline = readArcCoords(ctx);
    expect(winAdd.mock.calls.filter(([n]) => n === 'deviceorientation')).toHaveLength(0);

    ctx.arc.mockClear();
    act(() => {
      disabledMount.section.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 600, clientY: 320 }));
      rafCtrl.flushNext(16);
    });
    const noPara = readArcCoords(ctx);
    expect(noPara[0]!.x).toBeCloseTo(baseline[0]!.x, 5);
    expect(noPara[0]!.y).toBeCloseTo(baseline[0]!.y, 5);

    winAdd.mockClear();
    winRemove.mockClear();
    renderHarness(true, true);
    act(() => { root?.unmount(); });
    root = null;
    const oriAdded = winAdd.mock.calls.filter(([n]) => n === 'deviceorientation');
    const oriRemoved = winRemove.mock.calls.filter(([n]) => n === 'deviceorientation');
    expect(oriAdded.length).toBeGreaterThan(0);
    expect(oriRemoved.map((c) => c[1])).toEqual(oriAdded.map((c) => c[1]));
  });
});

describe('Hero local cursor bulge integration', () => {
  function renderHeroComponent(): { section: HTMLElement; canvas: HTMLCanvasElement } {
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
      root?.render(<Hero />);
    });
    const section = host.querySelector<HTMLElement>('section#hero');
    const canvas = host.querySelector<HTMLCanvasElement>('canvas.hero-dot-field');
    if (!section || !canvas) {
      throw new Error('Expected Hero section#hero and canvas.hero-dot-field to render');
    }
    return { section, canvas };
  }

  function readArcPoints(ctx: Canvas2dStub): Array<{ x: number; y: number }> {
    return ctx.arc.mock.calls.map(([x, y]) => ({ x: x as number, y: y as number }));
  }

  function flushTimestamps(
    rafCtrl: RafController,
    ctx: Canvas2dStub,
    timestamps: readonly number[],
  ): Array<{ x: number; y: number }> {
    let points: Array<{ x: number; y: number }> = [];
    for (const ts of timestamps) {
      ctx.arc.mockClear();
      act(() => {
        rafCtrl.flushNext(ts);
      });
      points = readArcPoints(ctx);
    }
    return points;
  }

  function sortPoints(points: readonly { x: number; y: number }[]): Array<{ x: number; y: number }> {
    return [...points].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));
  }

  function expectArcMatchesFieldZeroGlobalOffset(
    arcPoints: readonly { x: number; y: number }[],
    field: DotField,
  ): void {
    const expected: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < field.count; i += 1) {
      expected.push({
        x: field.baseX[i]! + field.offsetX[i]!,
        y: field.baseY[i]! + field.offsetY[i]!,
      });
    }
    const sortedActual = sortPoints(arcPoints);
    const sortedExpected = sortPoints(expected);
    expect(sortedActual.length).toBe(sortedExpected.length);
    for (let i = 0; i < sortedActual.length; i += 1) {
      expect(Math.abs(sortedActual[i]!.x - sortedExpected[i]!.x)).toBeLessThanOrEqual(1e-4);
      expect(Math.abs(sortedActual[i]!.y - sortedExpected[i]!.y)).toBeLessThanOrEqual(1e-4);
    }
  }

  function snapshotFieldCoords(field: DotField): Array<{ x: number; y: number }> {
    const out: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < field.count; i += 1) {
      out.push({
        x: field.baseX[i]! + field.offsetX[i]!,
        y: field.baseY[i]! + field.offsetY[i]!,
      });
    }
    return out;
  }

  it('follows the cursor locally on Hero, stays visible while stationary, decays on leave, and keeps zero global field offset', () => {
    const width = 640;
    const height = 360;
    const pointA = { x: 160, y: 180 };
    const pointB = { x: 480, y: 180 };
    const radius = LOCAL_DOT_BULGE_DEFAULTS.lensRadiusPx;

    const moveATimestamps = Array.from({ length: 30 }, (_, i) => 16 + (i + 1) * 20);
    const tAfterA = moveATimestamps[moveATimestamps.length - 1]!;
    const moveBTimestamps = Array.from({ length: 35 }, (_, i) => tAfterA + (i + 1) * 20);
    const tAfterB = moveBTimestamps[moveBTimestamps.length - 1]!;
    // Stationary hold for ~2 seconds with no mousemove events
    const holdTimestamps = Array.from({ length: 40 }, (_, i) => tAfterB + (i + 1) * 50);
    const tAfterHold = holdTimestamps[holdTimestamps.length - 1]!;
    const releaseFrames = Math.ceil((10 * POINTER_FOLLOWER_DEFAULTS.releaseTauMs) / 50);
    const releaseTimestamps = Array.from({ length: releaseFrames }, (_, i) => tAfterHold + (i + 1) * 50);

    installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    let capturedField: DotField | null = null;
    createDotFieldOverride = (cfg, rng, actualCreate) => {
      const created = actualCreate(cfg, rng);
      capturedField = created;
      return created;
    };

    // 1. Reference Hero run without cursor interaction
    const refMount = renderHeroComponent();
    mockSectionBounds(refMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    const refField = capturedField!;
    expect(refField).not.toBeNull();
    flushTimestamps(rafCtrl, ctx, [16]);
    flushTimestamps(rafCtrl, ctx, moveATimestamps);
    const refAtA = snapshotFieldCoords(refField);
    flushTimestamps(rafCtrl, ctx, moveBTimestamps);
    const refAtB = snapshotFieldCoords(refField);
    flushTimestamps(rafCtrl, ctx, holdTimestamps);
    const refAfterHold = snapshotFieldCoords(refField);
    flushTimestamps(rafCtrl, ctx, releaseTimestamps);
    const refAfterRelease = snapshotFieldCoords(refField);

    // 2. Interactive Hero run
    const liveMount = renderHeroComponent();
    mockSectionBounds(liveMount.section, width, height);
    act(() => {
      roCtrl.triggerAll();
    });
    const liveField = capturedField!;
    expect(liveField).not.toBeNull();
    flushTimestamps(rafCtrl, ctx, [16]);

    // Move cursor to point A
    act(() => {
      liveMount.section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: pointA.x, clientY: pointA.y }),
      );
    });
    const arcAtA = flushTimestamps(rafCtrl, ctx, moveATimestamps);
    expectArcMatchesFieldZeroGlobalOffset(arcAtA, liveField);
    const liveAtA = snapshotFieldCoords(liveField);

    expect(liveAtA.length).toBe(refField.count);
    let nearADeformed = 0;
    let farFromAChecked = 0;
    let maxFarFromADiff = 0;
    for (let i = 0; i < refField.count; i += 1) {
      const distA = Math.hypot(refField.baseX[i]! - pointA.x, refField.baseY[i]! - pointA.y);
      const diff = Math.hypot(liveAtA[i]!.x - refAtA[i]!.x, liveAtA[i]!.y - refAtA[i]!.y);
      if (distA < radius - 10) {
        if (diff > 0.25) nearADeformed += 1;
      } else if (distA >= radius + 1) {
        farFromAChecked += 1;
        if (diff > maxFarFromADiff) maxFarFromADiff = diff;
      }
    }
    expect(nearADeformed).toBeGreaterThan(20);
    expect(farFromAChecked).toBeGreaterThan(40);
    // Zero global parallax/shift offset outside the local bulge radius
    expect(maxFarFromADiff).toBeLessThanOrEqual(1e-4);

    // Move cursor to point B -> bulge follows to B
    act(() => {
      liveMount.section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: pointB.x, clientY: pointB.y }),
      );
    });
    const arcAtB = flushTimestamps(rafCtrl, ctx, moveBTimestamps);
    expectArcMatchesFieldZeroGlobalOffset(arcAtB, liveField);
    const liveAtB = snapshotFieldCoords(liveField);

    let nearBDeformed = 0;
    let maxFarFromBDiff = 0;
    for (let i = 0; i < refField.count; i += 1) {
      const distB = Math.hypot(refField.baseX[i]! - pointB.x, refField.baseY[i]! - pointB.y);
      const diff = Math.hypot(liveAtB[i]!.x - refAtB[i]!.x, liveAtB[i]!.y - refAtB[i]!.y);
      if (distB < radius - 10) {
        if (diff > 0.25) nearBDeformed += 1;
      } else if (distB >= radius + 1) {
        if (diff > maxFarFromBDiff) maxFarFromBDiff = diff;
      }
    }
    expect(nearBDeformed).toBeGreaterThan(20);
    expect(maxFarFromBDiff).toBeLessThanOrEqual(1e-4);

    // Keep cursor stationary at point B for ~2s (no further events) -> bulge persists
    const arcAfterHold = flushTimestamps(rafCtrl, ctx, holdTimestamps);
    expectArcMatchesFieldZeroGlobalOffset(arcAfterHold, liveField);
    const liveAfterHold = snapshotFieldCoords(liveField);

    let nearBStillDeformed = 0;
    for (let i = 0; i < refField.count; i += 1) {
      const distB = Math.hypot(refField.baseX[i]! - pointB.x, refField.baseY[i]! - pointB.y);
      if (distB < radius - 10) {
        const diff = Math.hypot(
          liveAfterHold[i]!.x - refAfterHold[i]!.x,
          liveAfterHold[i]!.y - refAfterHold[i]!.y,
        );
        if (diff > 0.25) nearBStillDeformed += 1;
      }
    }
    expect(nearBStillDeformed).toBeGreaterThan(20);

    // Leave section -> smoothly decays back to exact planar reference
    act(() => {
      liveMount.section.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));
    });
    const arcAfterRelease = flushTimestamps(rafCtrl, ctx, releaseTimestamps);
    expectArcMatchesFieldZeroGlobalOffset(arcAfterRelease, liveField);
    const liveAfterRelease = snapshotFieldCoords(liveField);

    for (let i = 0; i < refField.count; i += 1) {
      expect(Math.abs(liveAfterRelease[i]!.x - refAfterRelease[i]!.x)).toBeLessThanOrEqual(0.05);
      expect(Math.abs(liveAfterRelease[i]!.y - refAfterRelease[i]!.y)).toBeLessThanOrEqual(0.05);
    }
  }, 15_000);

  it('switches Hero dot field to static immediately when prefers-reduced-motion is enabled mid-interaction', () => {
    const mqCtrl = installMatchMediaMock(true);
    installIntersectionObserverMock(true);
    const roCtrl = installResizeObserverMock();
    const rafCtrl = installRafMock();
    const { ctx } = installCanvas2dStub();

    const { section } = renderHeroComponent();
    mockSectionBounds(section, 640, 360);
    act(() => {
      roCtrl.triggerAll();
    });
    flushTimestamps(rafCtrl, ctx, [16]);
    expect(section.dataset['dotField']).toBe('active');

    act(() => {
      section.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 320, clientY: 180 }));
    });
    flushTimestamps(rafCtrl, ctx, [36, 56]);
    expect(rafCtrl.pendingCount()).toBeGreaterThan(0);

    // Enable prefers-reduced-motion: reduce dynamically
    ctx.arc.mockClear();
    ctx.clearRect.mockClear();
    act(() => {
      mqCtrl.setMatches(false);
    });

    expect(section.dataset['dotField']).toBeUndefined();
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(ctx.clearRect).toHaveBeenCalled();

    // Subsequent pointer movement does not restart animation or draw dots
    act(() => {
      section.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 120, clientY: 120 }));
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(ctx.arc).not.toHaveBeenCalled();
  });
});
