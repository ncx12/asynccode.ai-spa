import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, StrictMode, createRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Hero from '../src/components/Hero';
import { HERO_DOT_FIELD_MEDIA_QUERY } from '../src/components/HeroDotField';
import {
  HERO_DEVICE_TILT_MAX_DEG,
  HERO_MOBILE_SCROLL_COOLDOWN_MS,
  HERO_TILT_MAX_DEG,
  HERO_TILT_MEDIA_QUERY,
  type HeroTiltController,
  computeHeroCursorTilt,
  computeHeroOrientationTilt,
  createHeroTiltController,
  useHeroTilt,
  useHeroTiltController,
} from '../src/hooks/useHeroTilt';
import {
  DEFAULT_WAVE,
  type DotField,
  type DotFieldConfig,
  PARALLAX_PX_PER_DEG,
  createDotField,
  stepDots,
} from '../src/lib/heroDotSimulation';
import { HERO_DOTS_PARALLAX_MAX_OFFSET_PX } from '../src/lib/parallax';

let lastCreatedField: DotField | null = null;

vi.mock('../src/lib/heroDotSimulation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/lib/heroDotSimulation')>();
  return {
    ...actual,
    createDotField: (config: DotFieldConfig, rng?: () => number) => {
      const created = actual.createDotField(config, rng);
      lastCreatedField = created;
      return created;
    },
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

interface RafController {
  readonly requestSpy: ReturnType<typeof vi.fn>;
  readonly cancelSpy: ReturnType<typeof vi.fn>;
  readonly pendingCount: () => number;
  readonly flushNext: (timestamp?: number) => void;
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

function mockHeroBounds(section: HTMLElement, rect: Partial<DOMRect> = {}): void {
  const fullRect: DOMRect = {
    x: rect.left ?? 100,
    y: rect.top ?? 200,
    left: rect.left ?? 100,
    top: rect.top ?? 200,
    width: rect.width ?? 800,
    height: rect.height ?? 400,
    right: (rect.left ?? 100) + (rect.width ?? 800),
    bottom: (rect.top ?? 200) + (rect.height ?? 400),
    toJSON: () => ({}),
  };
  vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(fullRect);
}

function dispatchMouseMove(target: Element, clientX: number, clientY: number): void {
  target.dispatchEvent(
    new MouseEvent('mousemove', {
      bubbles: true,
      clientX,
      clientY,
    }),
  );
}

function dispatchMouseLeave(target: Element): void {
  target.dispatchEvent(
    new MouseEvent('mouseleave', {
      bubbles: false,
    }),
  );
}

function getHeroMouseListenerCalls(
  addListenerSpy: ReturnType<typeof vi.spyOn>,
  section: HTMLElement,
): unknown[][] {
  return addListenerSpy.mock.calls.filter(
    ([eventName], idx) =>
      addListenerSpy.mock.instances[idx] === section &&
      (eventName === 'mousemove' || eventName === 'mouseleave'),
  );
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: GlobalPropertySnapshot[] = [];

function renderHero(inStrictMode = true): {
  section: HTMLElement;
  productWindow: HTMLDivElement;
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
    root?.render(inStrictMode ? <StrictMode><Hero /></StrictMode> : <Hero />);
  });

  const section = host.querySelector<HTMLElement>('section#hero');
  const productWindow = host.querySelector<HTMLDivElement>('.hero-product-window');
  if (!section || !productWindow) {
    throw new Error('Expected Hero section and .hero-product-window to render');
  }
  return { section, productWindow };
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'requestAnimationFrame'),
    snapshotProperty(window, 'cancelAnimationFrame'),
  ];
});

afterEach(() => {
  lastCreatedField = null;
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

describe('Hero parallax & subtle 3D tilt (FR #251)', () => {
  describe('useHeroTilt hook & Hero integration', () => {
    it('exports canonical desktop media query and ±3° limit, and adds no inline styles on initial render', () => {
      expect(HERO_TILT_MEDIA_QUERY).toBe(
        '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      );
      expect(HERO_TILT_MAX_DEG).toBe(3);

      installMatchMediaMock(true);
      const observerCtrl = installIntersectionObserverMock();
      installRafMock();

      const { section, productWindow } = renderHero();
      act(() => {
        observerCtrl.setLatestIntersecting(true);
      });

      expect(section.getAttribute('style')).toBeNull();
      expect(productWindow.getAttribute('style')).toBeNull();
      expect(host?.querySelectorAll('[style]')).toHaveLength(0);
    });

    it('gracefully skips listeners without errors when matchMedia, IntersectionObserver, or refs are unavailable', () => {
      const addSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

      // 1. Missing window.matchMedia
      Reflect.deleteProperty(window, 'matchMedia');
      const observerCtrl = installIntersectionObserverMock();
      const rafCtrl = installRafMock();

      const firstRender = renderHero();
      expect(observerCtrl.mockCtor).not.toHaveBeenCalled();
      expect(getHeroMouseListenerCalls(addSpy, firstRender.section)).toHaveLength(0);

      act(() => {
        dispatchMouseMove(firstRender.section, 400, 300);
      });
      expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
      expect(firstRender.productWindow.getAttribute('style')).toBeNull();

      // 2. Missing IntersectionObserver
      const mqlCtrl = installMatchMediaMock(true);
      Reflect.deleteProperty(window, 'IntersectionObserver');
      Reflect.deleteProperty(globalThis, 'IntersectionObserver');

      const secondRender = renderHero();
      expect(mqlCtrl.getChangeListenerCount()).toBe(0);
      expect(getHeroMouseListenerCalls(addSpy, secondRender.section)).toHaveLength(0);
      act(() => {
        dispatchMouseMove(secondRender.section, 400, 300);
      });
      expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
      expect(secondRender.productWindow.getAttribute('style')).toBeNull();

      // 3. Unpopulated refs passed directly to useHeroTilt
      const observerCtrlAfterRestore = installIntersectionObserverMock();
      mqlCtrl.mockFn.mockClear();

      function EmptyRefsHarness() {
        const emptyAreaRef = createRef<HTMLElement>();
        const emptyTargetRef = createRef<HTMLElement>();
        useHeroTilt(emptyAreaRef, emptyTargetRef);
        return <div />;
      }

      const emptyHost = document.createElement('div');
      const emptyRoot = createRoot(emptyHost);
      act(() => {
        emptyRoot.render(<EmptyRefsHarness />);
      });
      expect(mqlCtrl.mockFn).not.toHaveBeenCalled();
      expect(observerCtrlAfterRestore.mockCtor).not.toHaveBeenCalled();
      act(() => {
        emptyRoot.unmount();
      });
    });

    it('attaches no mouse listeners or observer when HERO_TILT_MEDIA_QUERY does not match or hero is off-screen', () => {
      const mqlCtrl = installMatchMediaMock(false);
      const observerCtrl = installIntersectionObserverMock();
      const rafCtrl = installRafMock();

      const addSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');
      const { section, productWindow } = renderHero();
      mockHeroBounds(section);

      expect(mqlCtrl.mockFn).toHaveBeenCalledWith(HERO_TILT_MEDIA_QUERY);
      expect(observerCtrl.instances).toHaveLength(0);
      expect(getHeroMouseListenerCalls(addSpy, section)).toHaveLength(0);

      act(() => {
        dispatchMouseMove(section, 500, 400);
      });
      expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');

      // Enable desktop query, but keep Hero outside viewport initially (e.g. direct #pricing entry)
      act(() => {
        mqlCtrl.setMatches(true);
      });
      expect(observerCtrl.instances).toHaveLength(1);
      act(() => {
        observerCtrl.setLatestIntersecting(false);
        dispatchMouseMove(section, 700, 300);
      });
      expect(getHeroMouseListenerCalls(addSpy, section)).toHaveLength(0);
      expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');
    });

    it('keeps mockup tilt (--hero-tilt-x/y) gated strictly by HERO_TILT_MEDIA_QUERY and unresponsive to touch events even when HERO_DOT_FIELD_MEDIA_QUERY is active', () => {
      // 1. Mobile viewport: HERO_DOT_FIELD_MEDIA_QUERY matches, HERO_TILT_MEDIA_QUERY does not
      installMatchMediaMock(true, [HERO_DOT_FIELD_MEDIA_QUERY]);
      const mobileObserverCtrl = installIntersectionObserverMock();
      const mobileRafCtrl = installRafMock();
      const addSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

      const mobileRender = renderHero(false);
      mockHeroBounds(mobileRender.section, { left: 0, top: 0, width: 390, height: 844 });

      expect(getHeroMouseListenerCalls(addSpy, mobileRender.section)).toHaveLength(0);
      // useHeroTilt creates no IntersectionObserver when HERO_TILT_MEDIA_QUERY is false
      expect(mobileObserverCtrl.instances).toHaveLength(0);

      const dispatchTouch = (
        target: Element,
        type: 'touchstart' | 'touchmove' | 'touchend',
        touches: ReadonlyArray<{ clientX: number; clientY: number }>,
      ) => {
        const evt = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(evt, 'touches', { configurable: true, value: touches });
        target.dispatchEvent(evt);
      };

      act(() => {
        dispatchTouch(mobileRender.section, 'touchstart', [{ clientX: 350, clientY: 120 }]);
        dispatchTouch(mobileRender.section, 'touchmove', [{ clientX: 380, clientY: 40 }]);
        dispatchMouseMove(mobileRender.section, 380, 40);
      });
      expect(mobileRafCtrl.requestSpy).not.toHaveBeenCalled();
      expect(mobileRender.productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(mobileRender.productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');
      expect(mobileRender.productWindow.getAttribute('style')).toBeNull();

      // 2. Desktop viewport: HERO_TILT_MEDIA_QUERY matches, but touch events never schedule tilt or mutate --hero-tilt-x/y
      installMatchMediaMock(true);
      const desktopObserverCtrl = installIntersectionObserverMock();
      const desktopRafCtrl = installRafMock();

      const desktopRender = renderHero(false);
      mockHeroBounds(desktopRender.section, { left: 100, top: 200, width: 800, height: 400 });
      act(() => {
        desktopObserverCtrl.setLatestIntersecting(true);
      });

      act(() => {
        dispatchTouch(desktopRender.section, 'touchstart', [{ clientX: 900, clientY: 200 }]);
        dispatchTouch(desktopRender.section, 'touchmove', [{ clientX: 900, clientY: 200 }]);
        dispatchTouch(desktopRender.section, 'touchend', []);
      });
      expect(desktopRafCtrl.requestSpy).not.toHaveBeenCalled();
      expect(desktopRender.productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(desktopRender.productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');
      expect(desktopRender.productWindow.getAttribute('style')).toBeNull();
    });

    it('throttles rapid mousemove bursts to a single rAF frame and registers passive mousemove listener', () => {
      installMatchMediaMock(true);
      const observerCtrl = installIntersectionObserverMock();
      const rafCtrl = installRafMock();
      const windowAddSpy = vi.spyOn(window, 'addEventListener');

      const { section, productWindow } = renderHero(false);
      mockHeroBounds(section, { left: 100, top: 200, width: 800, height: 400 });
      const sectionAddSpy = vi.spyOn(section, 'addEventListener');

      act(() => {
        observerCtrl.setLatestIntersecting(true);
      });

      expect(sectionAddSpy).toHaveBeenCalledWith('mousemove', expect.any(Function), {
        passive: true,
      });
      expect(sectionAddSpy).toHaveBeenCalledWith('mouseleave', expect.any(Function));
      expect(
        windowAddSpy.mock.calls.filter(([eventName]) => eventName === 'scroll'),
      ).toHaveLength(0);

      // Burst of 4 mousemove events before frame runs -> exactly 1 scheduled rAF
      act(() => {
        dispatchMouseMove(section, 100, 200);
        dispatchMouseMove(section, 300, 250);
        dispatchMouseMove(section, 650, 350);
        dispatchMouseMove(section, 900, 200);
      });

      expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(1);
      expect(rafCtrl.pendingCount()).toBe(1);

      act(() => {
        rafCtrl.flushNext();
      });

      expect(rafCtrl.pendingCount()).toBe(0);
      // Uses the latest coordinates from the burst: (900, 200) -> nx = +1, ny = -1 -> +3deg, +3deg
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('3deg');
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('3deg');

      // A subsequent move after flush schedules a fresh frame
      act(() => {
        dispatchMouseMove(section, 500, 400);
      });
      expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(2);
      act(() => {
        rafCtrl.flushNext();
      });
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('0deg');
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('0deg');
    });

    it('maps pointer offsets with accurate X/Y signs, clamps strictly to ±3°, and skips zero-sized bounds', () => {
      installMatchMediaMock(true);
      const observerCtrl = installIntersectionObserverMock();
      const rafCtrl = installRafMock();

      const { section, productWindow } = renderHero();
      mockHeroBounds(section, { left: 100, top: 200, width: 800, height: 400 });

      act(() => {
        observerCtrl.setLatestIntersecting(true);
      });

      const moveAndFlush = (clientX: number, clientY: number) => {
        act(() => {
          dispatchMouseMove(section, clientX, clientY);
          rafCtrl.flushNext();
        });
        return {
          tiltX: Number.parseFloat(productWindow.style.getPropertyValue('--hero-tilt-x')),
          tiltY: Number.parseFloat(productWindow.style.getPropertyValue('--hero-tilt-y')),
        };
      };

      // Center (500, 400) -> neutral 0deg / 0deg
      const center = moveAndFlush(500, 400);
      expect(center.tiltX).toBe(0);
      expect(center.tiltY).toBe(0);

      // Top-right corner (900, 200): right -> +rotateY, top -> +rotateX ("looks" toward cursor)
      const topRight = moveAndFlush(900, 200);
      expect(topRight).toEqual({ tiltX: 3, tiltY: 3 });

      // Bottom-left corner (100, 600): left -> -rotateY, bottom -> -rotateX
      const bottomLeft = moveAndFlush(100, 600);
      expect(bottomLeft).toEqual({ tiltX: -3, tiltY: -3 });

      // Quarter offset (700, 500): nx = +0.5 -> +1.5deg, ny = +0.5 -> -1.5deg
      const quarterOffset = moveAndFlush(700, 500);
      expect(quarterOffset).toEqual({ tiltX: -1.5, tiltY: 1.5 });

      // Far outside hero bounds -> clamped strictly to [-3, 3]
      const farTopRight = moveAndFlush(4000, -1200);
      expect(farTopRight).toEqual({ tiltX: 3, tiltY: 3 });
      expect(Math.abs(farTopRight.tiltX)).toBeLessThanOrEqual(HERO_TILT_MAX_DEG);
      expect(Math.abs(farTopRight.tiltY)).toBeLessThanOrEqual(HERO_TILT_MAX_DEG);

      const farBottomLeft = moveAndFlush(-2000, 3000);
      expect(farBottomLeft).toEqual({ tiltX: -3, tiltY: -3 });

      // Zero-dimension rect safely leaves variables untouched
      act(() => {
        dispatchMouseLeave(section);
      });
      mockHeroBounds(section, { left: 0, top: 0, width: 0, height: 0 });
      act(() => {
        dispatchMouseMove(section, 250, 250);
        rafCtrl.flushNext();
      });
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');
    });

    it('cancels pending frames and resets tilt on mouseleave, leaving viewport, media query change, and unmount', () => {
      const mqlCtrl = installMatchMediaMock(true);
      const observerCtrl = installIntersectionObserverMock();
      const rafCtrl = installRafMock();

      const { section, productWindow } = renderHero();
      mockHeroBounds(section, { left: 100, top: 200, width: 800, height: 400 });

      act(() => {
        observerCtrl.setLatestIntersecting(true);
      });

      const applyTilt = () => {
        act(() => {
          dispatchMouseMove(section, 900, 200);
          rafCtrl.flushNext();
        });
        expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('3deg');
        expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('3deg');
      };

      // 1. Reset on mouseleave (including cancelling a queued rAF frame)
      applyTilt();
      act(() => {
        dispatchMouseMove(section, 100, 600);
      });
      expect(rafCtrl.pendingCount()).toBe(1);
      act(() => {
        dispatchMouseLeave(section);
      });
      expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
      expect(rafCtrl.pendingCount()).toBe(0);
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');

      // 2. Reset & detach when Hero leaves viewport via IntersectionObserver
      applyTilt();
      act(() => {
        dispatchMouseMove(section, 100, 600);
      });
      expect(rafCtrl.pendingCount()).toBe(1);
      act(() => {
        observerCtrl.setLatestIntersecting(false);
      });
      expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(2);
      expect(rafCtrl.pendingCount()).toBe(0);
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');

      // While outside viewport, mousemove is detached
      const requestCountBeforeOffscreenMove = rafCtrl.requestSpy.mock.calls.length;
      act(() => {
        dispatchMouseMove(section, 800, 250);
      });
      expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(requestCountBeforeOffscreenMove);

      // Re-entering viewport restores tilt listeners
      act(() => {
        observerCtrl.setLatestIntersecting(true);
      });
      applyTilt();

      // 3. Reset & observer disconnect when media query changes to non-matching
      const observerBeforeChange = observerCtrl.instances[observerCtrl.instances.length - 1]!;
      act(() => {
        dispatchMouseMove(section, 100, 600);
      });
      expect(rafCtrl.pendingCount()).toBe(1);
      act(() => {
        mqlCtrl.setMatches(false);
      });
      expect(observerBeforeChange.disconnectSpy).toHaveBeenCalled();
      expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(3);
      expect(rafCtrl.pendingCount()).toBe(0);
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');

      // Switching media query back to matching re-enables observer & tilt without reload
      act(() => {
        mqlCtrl.setMatches(true);
        observerCtrl.setLatestIntersecting(true);
      });
      applyTilt();

      // 4. Full cleanup and reset on unmount
      const latestObserver = observerCtrl.instances[observerCtrl.instances.length - 1]!;
      act(() => {
        dispatchMouseMove(section, 100, 600);
      });
      expect(rafCtrl.pendingCount()).toBe(1);
      act(() => {
        root?.unmount();
      });
      root = null;

      expect(mqlCtrl.getChangeListenerCount()).toBe(0);
      expect(latestObserver.disconnectSpy).toHaveBeenCalled();
      expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(4);
      expect(rafCtrl.pendingCount()).toBe(0);
      expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('');
      expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('');
    });
  });

  describe('CSS parallax, desktop scoping, and token rules', () => {
    it('defines --hero-dots-speed-parallax: 56s in tokens.css while preserving base --hero-dots-speed', () => {
      const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
      expect(tokensCss).toMatch(/--hero-dots-speed:\s*28s;/);
      expect(tokensCss).toMatch(/--hero-dots-speed-parallax:\s*56s;/);
    });

    it('restricts background-attachment: fixed, perspective, and will-change strictly to HERO_TILT_MEDIA_QUERY and overrides hero section-fade transform', () => {
      const tokensCss = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
      const globalsCss = readFileSync(resolve(projectRoot, 'src/styles/globals.css'), 'utf-8');
      const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
      const heroProductCss = readFileSync(
        resolve(projectRoot, 'src/styles/hero-product.css'),
        'utf-8',
      );

      const allRules = [
        ...parseCssRules(tokensCss),
        ...parseCssRules(globalsCss),
        ...parseCssRules(sectionsCss),
        ...parseCssRules(heroProductCss),
      ];
      const heroProductRules = parseCssRules(heroProductCss);
      const sectionsRules = parseCssRules(sectionsCss);

      const fixedRules = allRules.filter((rule) =>
        /\bbackground-attachment\s*:\s*fixed\b/.test(rule.declarations),
      );
      const anyBgAttachmentRules = allRules.filter((rule) =>
        /\bbackground-attachment\s*:/.test(rule.declarations),
      );
      const perspectiveRules = allRules.filter((rule) =>
        /\bperspective\s*:/.test(rule.declarations),
      );
      const willChangeRules = allRules.filter((rule) =>
        /\bwill-change\s*:/.test(rule.declarations),
      );

      expect(fixedRules.length).toBeGreaterThan(0);
      expect(anyBgAttachmentRules).toEqual(fixedRules);
      expect(perspectiveRules.length).toBeGreaterThan(0);
      expect(willChangeRules.length).toBeGreaterThan(0);

      for (const rule of [...fixedRules, ...perspectiveRules, ...willChangeRules]) {
        expect(rule.mediaQuery).toBe(HERO_TILT_MEDIA_QUERY);
      }

      // Base and reduced-motion ::after rules precede the desktop parallax override
      const baseAfterRule = sectionsRules.find(
        (rule) => rule.mediaQuery === null && rule.selector === '.section-hero.has-gradient::after',
      );
      const reducedMotionAfterRule = sectionsRules.find(
        (rule) =>
          rule.mediaQuery === '(prefers-reduced-motion: reduce)' &&
          rule.selector === '.section-hero.has-gradient::after',
      );
      const desktopAfterRule = sectionsRules.find(
        (rule) =>
          rule.mediaQuery === HERO_TILT_MEDIA_QUERY &&
          rule.selector === '.section-hero.has-gradient::after',
      );

      expect(baseAfterRule).toBeDefined();
      expect(reducedMotionAfterRule).toBeDefined();
      expect(desktopAfterRule).toBeDefined();
      expect(desktopAfterRule!.startIndex).toBeGreaterThan(baseAfterRule!.startIndex);
      expect(desktopAfterRule!.startIndex).toBeGreaterThan(reducedMotionAfterRule!.startIndex);
      expect(desktopAfterRule!.declarations).toContain('background-attachment: fixed;');
      expect(desktopAfterRule!.declarations).toContain(
        'animation-duration: var(--hero-dots-speed-parallax);',
      );

      // Hero section-fade transform override so background-attachment: fixed works on desktop
      const heroTransformOverride = sectionsRules.find(
        (rule) =>
          rule.mediaQuery === HERO_TILT_MEDIA_QUERY &&
          rule.selector === '.section-hero.section-fade.will-animate.is-visible',
      );
      expect(heroTransformOverride).toBeDefined();
      expect(heroTransformOverride!.declarations).toContain('transform: none;');

      // Desktop 3D tilt container & product window rules placed after base .hero-product-window rule
      const baseWindowRule = heroProductRules.find(
        (rule) => rule.mediaQuery === null && rule.selector === '.hero-product-window',
      );
      const desktopVisualRule = heroProductRules.find(
        (rule) => rule.mediaQuery === HERO_TILT_MEDIA_QUERY && rule.selector === '.hero-visual',
      );
      const desktopWindowRule = heroProductRules.find(
        (rule) =>
          rule.mediaQuery === HERO_TILT_MEDIA_QUERY && rule.selector === '.hero-product-window',
      );
      const reducedMotionWindowRule = heroProductRules.find(
        (rule) =>
          rule.mediaQuery === '(prefers-reduced-motion: reduce)' &&
          rule.selector.split(',').map((part) => part.trim()).includes('.hero-product-window'),
      );

      expect(baseWindowRule).toBeDefined();
      expect(desktopVisualRule).toBeDefined();
      expect(desktopWindowRule).toBeDefined();
      expect(reducedMotionWindowRule).toBeDefined();
      expect(desktopWindowRule!.startIndex).toBeGreaterThan(baseWindowRule!.startIndex);
      expect(desktopVisualRule!.declarations).toContain('perspective: 1000px;');
      expect(desktopWindowRule!.declarations).toContain(
        'transform: rotateX(var(--hero-tilt-x, 0deg)) rotateY(var(--hero-tilt-y, 0deg)) translateZ(0);',
      );
      expect(desktopWindowRule!.declarations).toContain('transition: transform 240ms ease-out;');
      expect(desktopWindowRule!.declarations).toContain('will-change: transform;');
      expect(reducedMotionWindowRule!.declarations).toContain('transform: none;');
      expect(sectionsCss).not.toMatch(/\.hero-board-/);
    });
  });

  function readCanonicalArcCoords(
    arcSpy: ReturnType<typeof vi.fn>,
  ): Array<{ x: number; y: number }> {
    const raw = arcSpy.mock.calls.map((call) => ({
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

    let columns = 0;
    let bestCost = Number.POSITIVE_INFINITY;
    for (let cols = 2; cols <= n; cols += 1) {
      if (n % cols !== 0) continue;
      const rows = n / cols;
      if (rows < 2) continue;
      const cost = Math.abs(spanX / (cols - 1) - spanY / (rows - 1));
      if (cost < bestCost) {
        bestCost = cost;
        columns = cols;
      }
    }

    const rows = n / columns;
    const canonical = new Array<{ x: number; y: number }>(n);
    for (let col = 0; col < columns; col += 1) {
      const colSlice = sortedByX.slice(col * rows, (col + 1) * rows).sort((a, b) => a.y - b.y);
      for (let row = 0; row < rows; row += 1) {
        canonical[row * columns + col] = colSlice[row]!;
      }
    }
    return canonical;
  }

  describe('Parallax composition with traveling wave (FR #255)', () => {
    it('preserves wave offsets independently of parallax constants and translates every dot by an identical vector (≤ HERO_DOTS_PARALLAX_MAX_OFFSET_PX per axis)', () => {
      expect(HERO_TILT_MAX_DEG).toBe(3);
      expect(PARALLAX_PX_PER_DEG).toBe(HERO_DOTS_PARALLAX_MAX_OFFSET_PX / HERO_TILT_MAX_DEG);

      const maxAxisParallax = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG;
      expect(maxAxisParallax).toBe(HERO_DOTS_PARALLAX_MAX_OFFSET_PX);

      const fieldA = createDotField({
        width: 800,
        height: 400,
        gap: 24,
        mode: 'grid',
        devicePixelRatio: 1,
        ...DEFAULT_WAVE,
      });
      const fieldB = createDotField({
        width: 800,
        height: 400,
        gap: 24,
        mode: 'grid',
        devicePixelRatio: 1,
        ...DEFAULT_WAVE,
      });

      stepDots(fieldA, 0.08);
      stepDots(fieldB, 0.08);

      expect(fieldA.wavePhase).toBe(fieldB.wavePhase);

      const parallaxVectors = [
        { x: maxAxisParallax, y: maxAxisParallax },
        { x: -maxAxisParallax, y: -maxAxisParallax },
        { x: maxAxisParallax, y: -maxAxisParallax },
        { x: -maxAxisParallax, y: maxAxisParallax },
      ];

      for (let i = 0; i < fieldA.count; i += 1) {
        expect(fieldA.offsetX[i]).toBe(fieldB.offsetX[i]);
        expect(fieldA.offsetY[i]).toBe(fieldB.offsetY[i]);

        const basePlusWaveX = fieldA.baseX[i]! + fieldA.offsetX[i]!;
        const basePlusWaveY = fieldA.baseY[i]! + fieldA.offsetY[i]!;

        for (const para of parallaxVectors) {
          const composedX = fieldB.baseX[i]! + fieldB.offsetX[i]! + para.x;
          const composedY = fieldB.baseY[i]! + fieldB.offsetY[i]! + para.y;
          expect(composedX - basePlusWaveX).toBeCloseTo(para.x, 6);
          expect(composedY - basePlusWaveY).toBeCloseTo(para.y, 6);
        }
      }
    });

    it('renders Hero with active HeroDotField where mousemove clamps --hero-tilt-x/y to ±3° and shifts all dot arc coordinates by a uniform vector ≤ HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG * √2', () => {
      const getContextSnapshot = snapshotProperty(HTMLCanvasElement.prototype, 'getContext');
      try {
        const arcSpy = vi.fn();
        const canvas2dStub = {
          setTransform: vi.fn(),
          clearRect: vi.fn(),
          beginPath: vi.fn(),
          moveTo: vi.fn(),
          arc: arcSpy,
          fill: vi.fn(),
          fillStyle: '#ffffff',
          globalAlpha: 1,
        };

        Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
          configurable: true,
          writable: true,
          value: vi.fn((contextId: string) =>
            contextId === '2d' ? (canvas2dStub as unknown as CanvasRenderingContext2D) : null,
          ),
        });

        installMatchMediaMock(true);
        const observerCtrl = installIntersectionObserverMock();
        const rafCtrl = installRafMock();

        const { section, productWindow } = renderHero(false);
        mockHeroBounds(section, { left: 100, top: 200, width: 800, height: 400 });

        // Trigger intersection on all registered observers (both useHeroTilt and HeroDotField)
        act(() => {
          for (const instance of observerCtrl.instances) {
            instance.trigger(true);
          }
        });

        expect(section.dataset['dotField']).toBe('active');
        expect(rafCtrl.pendingCount()).toBe(1);

        let nowTs = 16;
        const flushAllAt = (ts: number) => {
          const pending = rafCtrl.pendingCount();
          for (let step = 0; step < pending; step += 1) {
            rafCtrl.flushNext(ts);
          }
        };

        // Baseline frame without cursor at t = 16ms (dt = 0)
        act(() => {
          flushAllAt(nowTs);
        });
        expect(lastCreatedField).not.toBeNull();
        const activeField = lastCreatedField!;
        expect(arcSpy.mock.calls.length).toBe(activeField.count);

        // Move cursor to bottom-right corner (900, 600) -> nx = +1, ny = +1
        // At dt = 0 (frozen t = 16ms), board tilt updates immediately while dot parallax has zero entry jump
        arcSpy.mockClear();
        act(() => {
          dispatchMouseMove(section, 900, 600);
          flushAllAt(nowTs);
        });

        // 1. useHeroTilt still sets --hero-tilt-x/y clamped to ±3° on the board mockup
        expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('3deg');
        expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('-3deg');

        const zeroJumpPts = readCanonicalArcCoords(arcSpy);
        expect(zeroJumpPts[0]!.x - (activeField.baseX[0]! + activeField.offsetX[0]!)).toBeCloseTo(
          0,
          5,
        );
        expect(zeroJumpPts[0]!.y - (activeField.baseY[0]! + activeField.offsetY[0]!)).toBeCloseTo(
          0,
          5,
        );

        // Advance initial 20 ms frames: tiny first step & monotonically growing step sizes
        const earlySteps: number[] = [];
        let prevParaMag = 0;
        for (let f = 0; f < 4; f += 1) {
          nowTs += 20;
          arcSpy.mockClear();
          act(() => {
            flushAllAt(nowTs);
          });
          const pts = readCanonicalArcCoords(arcSpy);
          const px = pts[0]!.x - (activeField.baseX[0]! + activeField.offsetX[0]!);
          const py = pts[0]!.y - (activeField.baseY[0]! + activeField.offsetY[0]!);
          const mag = Math.hypot(px, py);
          earlySteps.push(mag - prevParaMag);
          prevParaMag = mag;
        }
        expect(earlySteps[0]!).toBeGreaterThan(0);
        expect(earlySteps[0]!).toBeLessThan(0.05);
        expect(earlySteps[1]!).toBeGreaterThan(earlySteps[0]!);
        expect(earlySteps[2]!).toBeGreaterThan(earlySteps[1]!);
        expect(earlySteps[3]!).toBeGreaterThan(earlySteps[2]!);

        // Converge across 35 frames of 100 ms -> full amplitude preserved
        for (let step = 0; step < 35; step += 1) {
          nowTs += 100;
          arcSpy.mockClear();
          act(() => {
            flushAllAt(nowTs);
          });
        }

        // 2. HeroDotField arc coordinates shift by a uniform parallax vector across all dots
        const cornerArcs = readCanonicalArcCoords(arcSpy);
        expect(cornerArcs).toHaveLength(activeField.count);

        const firstDx = cornerArcs[0]!.x - (activeField.baseX[0]! + activeField.offsetX[0]!);
        const firstDy = cornerArcs[0]!.y - (activeField.baseY[0]! + activeField.offsetY[0]!);
        const maxShiftMagnitude = HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG * Math.SQRT2;

        expect(firstDx).toBeGreaterThan(0);
        expect(firstDy).toBeGreaterThan(0);
        expect(Math.hypot(firstDx, firstDy)).toBeLessThanOrEqual(maxShiftMagnitude + 1e-4);
        expect(Math.hypot(firstDx, firstDy)).toBeCloseTo(maxShiftMagnitude, 3);

        for (let i = 1; i < cornerArcs.length; i += 1) {
          const dx = cornerArcs[i]!.x - (activeField.baseX[i]! + activeField.offsetX[i]!);
          const dy = cornerArcs[i]!.y - (activeField.baseY[i]! + activeField.offsetY[i]!);
          expect(dx).toBeCloseTo(firstDx, 4);
          expect(dy).toBeCloseTo(firstDy, 4);
        }

        // Far beyond top-right corner (4000, -1200) -> clamped to nx = +1, ny = -1
        act(() => {
          dispatchMouseMove(section, 4000, -1200);
          for (let step = 0; step < 35; step += 1) {
            nowTs += 100;
            arcSpy.mockClear();
            flushAllAt(nowTs);
          }
        });
        expect(productWindow.style.getPropertyValue('--hero-tilt-y')).toBe('3deg');
        expect(productWindow.style.getPropertyValue('--hero-tilt-x')).toBe('3deg');

        const clampedArcs = readCanonicalArcCoords(arcSpy);
        expect(clampedArcs).toHaveLength(activeField.count);
        const clampedDx = clampedArcs[0]!.x - (activeField.baseX[0]! + activeField.offsetX[0]!);
        const clampedDy = clampedArcs[0]!.y - (activeField.baseY[0]! + activeField.offsetY[0]!);
        expect(clampedDx).toBeCloseTo(HERO_DOTS_PARALLAX_MAX_OFFSET_PX, 3);
        expect(clampedDy).toBeCloseTo(-HERO_DOTS_PARALLAX_MAX_OFFSET_PX, 3);
        expect(Math.hypot(clampedDx, clampedDy)).toBeLessThanOrEqual(maxShiftMagnitude + 1e-4);
      } finally {
        restoreProperty(getContextSnapshot);
      }
    });
  });

  describe('canonical 2D tilt helpers and useHeroTiltController', () => {
    it('computes zero-allocation cursor and orientation 2D angles while safely ignoring invalid or null readings', () => {
      expect(HERO_DEVICE_TILT_MAX_DEG).toBe(30);
      expect(HERO_MOBILE_SCROLL_COOLDOWN_MS).toBe(180);

      const out = { tiltXDeg: 99, tiltYDeg: -99 };
      expect(computeHeroCursorTilt(500, 400, 100, 200, 0, 400, out)).toBe(false);
      expect(computeHeroCursorTilt(Number.NaN, 400, 100, 200, 800, 400, out)).toBe(false);
      expect(out).toEqual({ tiltXDeg: 99, tiltYDeg: -99 });

      expect(computeHeroCursorTilt(500, 400, 100, 200, 800, 400, out)).toBe(true);
      expect(Object.is(out.tiltXDeg, 0)).toBe(true);
      expect(Object.is(out.tiltYDeg, 0)).toBe(true);

      expect(computeHeroCursorTilt(700, 300, 100, 200, 800, 400, out)).toBe(true);
      expect(out).toEqual({ tiltXDeg: 1.5, tiltYDeg: -1.5 });

      expect(computeHeroCursorTilt(2500, -500, 100, 200, 800, 400, out)).toBe(true);
      expect(out).toEqual({ tiltXDeg: 3, tiltYDeg: -3 });

      // Plain JSDOM-compatible objects without DeviceOrientationEvent instance checks
      expect(computeHeroOrientationTilt(null, null, out)).toBe(false);
      expect(computeHeroOrientationTilt(15, null, out)).toBe(false);
      expect(computeHeroOrientationTilt(Number.NaN, 10, out)).toBe(false);
      expect(out).toEqual({ tiltXDeg: 3, tiltYDeg: -3 });

      expect(computeHeroOrientationTilt(15, -15, out)).toBe(true);
      expect(out).toEqual({ tiltXDeg: 1.5, tiltYDeg: -1.5 });

      expect(computeHeroOrientationTilt(-75, 60, out)).toBe(true);
      expect(out).toEqual({ tiltXDeg: -3, tiltYDeg: 3 });
    });

    it('manages stable 2D tilt state, pointer priority, and mobile scroll cooldown in useHeroTiltController', () => {
      const mqlCtrl = installMatchMediaMock(true);
      const captured: HeroTiltController[] = [];

      function ControllerHarness({ step }: { step: number }) {
        captured.push(useHeroTiltController());
        return <div data-step={step} />;
      }

      const localHost = document.createElement('div');
      const localRoot = createRoot(localHost);
      act(() => {
        localRoot.render(<ControllerHarness step={1} />);
      });
      act(() => {
        localRoot.render(<ControllerHarness step={2} />);
      });

      expect(mqlCtrl.mockFn).not.toHaveBeenCalled();
      expect(captured).toHaveLength(2);
      expect(captured[0]).toBe(captured[1]);

      const ctrl = captured[0]!;
      // First valid orientation reading calibrates neutral baseline (0, 0)
      expect(ctrl.updateFromOrientation({ gamma: 10, beta: -5 }, 90)).toBe(true);
      expect(ctrl.hasOrientation).toBe(true);
      expect(Object.is(ctrl.tiltXDeg, 0)).toBe(true);
      expect(Object.is(ctrl.tiltYDeg, 0)).toBe(true);

      // Subsequent reading uses relative delta (+15, +10)
      expect(ctrl.updateFromOrientation({ gamma: 25, beta: 5 }, 100)).toBe(true);
      expect(ctrl.hasOrientation).toBe(true);
      expect(ctrl.tiltXDeg).toBeCloseTo(1.5, 5);
      expect(ctrl.tiltYDeg).toBeCloseTo(1, 5);

      // Active pointer overrides orientation until released
      expect(ctrl.updateFromCursor(900, 600, 100, 200, 800, 400, false)).toBe(true);
      expect(ctrl.hasPointer).toBe(true);
      expect(ctrl.hasOrientation).toBe(false);
      expect(ctrl.updateFromOrientation({ gamma: -30, beta: -30 }, 120)).toBe(false);
      expect({ x: ctrl.tiltXDeg, y: ctrl.tiltYDeg }).toEqual({ x: 3, y: 3 });

      ctrl.releasePointer(false);
      expect({ x: ctrl.tiltXDeg, y: ctrl.tiltYDeg, p: ctrl.hasPointer }).toEqual({
        x: 0,
        y: 0,
        p: false,
      });

      // Touch + mobile scroll suppression and 180ms orientation cooldown preserve baseline (10, -5)
      ctrl.startTouch();
      expect(ctrl.updateFromCursor(900, 200, 100, 200, 800, 400, true)).toBe(true);
      ctrl.suppressOnMobileScroll(1000);
      expect({ x: ctrl.tiltXDeg, y: ctrl.tiltYDeg, s: ctrl.touchScrollSuppressed }).toEqual({
        x: 0,
        y: 0,
        s: true,
      });
      expect(ctrl.updateFromCursor(900, 200, 100, 200, 800, 400, true)).toBe(false);
      ctrl.releasePointer(true);
      expect(ctrl.touchScrollSuppressed).toBe(false);
      expect(ctrl.updateFromOrientation({ gamma: 40, beta: -5 }, 1179)).toBe(false);
      expect(ctrl.updateFromOrientation({ gamma: 40, beta: -5 }, 1180)).toBe(true);
      expect(ctrl.tiltXDeg).toBe(3);
      expect(Object.is(ctrl.tiltYDeg, 0)).toBe(true);

      // reset() clears baseline so next reading recalibrates to neutral 0
      ctrl.reset();
      expect(ctrl.lastMobileScrollAt).toBe(-Infinity);
      expect(ctrl.updateFromOrientation({ gamma: -42, beta: 68 }, 1200)).toBe(true);
      expect(Object.is(ctrl.tiltXDeg, 0)).toBe(true);
      expect(Object.is(ctrl.tiltYDeg, 0)).toBe(true);

      act(() => {
        localRoot.unmount();
      });
    });

    it('calibrates first valid orientation reading to 0, ignores invalid/blocked readings before calibration, wraps ±180° deltas, and recalibrates on reset()', () => {
      const ctrl = createHeroTiltController();

      // Invalid, pointer-blocked, and cooldown-blocked readings do not set baseline
      expect(ctrl.updateFromOrientation(null, 10)).toBe(false);
      expect(ctrl.updateFromOrientation(undefined, 20)).toBe(false);
      expect(ctrl.updateFromOrientation({ gamma: null, beta: 45 }, 30)).toBe(false);
      expect(ctrl.updateFromOrientation({ gamma: Number.NaN, beta: 45 }, 40)).toBe(false);
      expect(ctrl.updateFromOrientation({ gamma: 15, beta: Number.POSITIVE_INFINITY }, 50)).toBe(
        false,
      );

      ctrl.updateFromCursor(500, 400, 100, 200, 800, 400, false);
      expect(ctrl.updateFromOrientation({ gamma: 80, beta: 80 }, 60)).toBe(false);
      ctrl.releasePointer(false);

      ctrl.suppressOnMobileScroll(100);
      ctrl.releasePointer(true);
      expect(ctrl.updateFromOrientation({ gamma: 85, beta: -85 }, 250)).toBe(false);

      // First valid reading after cooldown (phone held at 170°, -170°) -> neutral (0, 0)
      expect(ctrl.updateFromOrientation({ gamma: 170, beta: -170 }, 280)).toBe(true);
      expect(ctrl.hasOrientation).toBe(true);
      expect(Object.is(ctrl.tiltXDeg, 0)).toBe(true);
      expect(Object.is(ctrl.tiltYDeg, 0)).toBe(true);

      // Crossing ±180° seam: 170 -> -175 wraps to +15°, -170 -> 175 wraps to -15°
      expect(ctrl.updateFromOrientation({ gamma: -175, beta: 175 }, 300)).toBe(true);
      expect(ctrl.tiltXDeg).toBeCloseTo(1.5, 6);
      expect(ctrl.tiltYDeg).toBeCloseTo(-1.5, 6);

      // releasePointer & suppressOnMobileScroll preserve baseline (170, -170)
      ctrl.releasePointer(false);
      ctrl.suppressOnMobileScroll(400);
      expect(ctrl.updateFromOrientation({ gamma: -160, beta: -140 }, 580)).toBe(true);
      expect(ctrl.tiltXDeg).toBe(3);
      expect(ctrl.tiltYDeg).toBe(3);

      // reset() clears baseline so a new phone angle (-35°, 52°) becomes neutral 0
      ctrl.reset();
      expect(ctrl.updateFromOrientation({ gamma: -35, beta: 52 }, 600)).toBe(true);
      expect(Object.is(ctrl.tiltXDeg, 0)).toBe(true);
      expect(Object.is(ctrl.tiltYDeg, 0)).toBe(true);
      expect(ctrl.updateFromOrientation({ gamma: -20, beta: 22 }, 620)).toBe(true);
      expect(ctrl.tiltXDeg).toBeCloseTo(1.5, 6);
      expect(ctrl.tiltYDeg).toBe(-3);
    });

    it('matches deterministic 2D parallax snapshots (PARALLAX_PX_PER_DEG) for mouse positions and deviceorientation readings', () => {
      const getContextSnapshot = snapshotProperty(HTMLCanvasElement.prototype, 'getContext');
      try {
        const arcSpy = vi.fn();
        const canvas2dStub = {
          setTransform: vi.fn(),
          clearRect: vi.fn(),
          beginPath: vi.fn(),
          moveTo: vi.fn(),
          arc: arcSpy,
          fill: vi.fn(),
          fillStyle: '#ffffff',
          globalAlpha: 1,
        };
        Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
          configurable: true,
          writable: true,
          value: vi.fn((id: string) =>
            id === '2d' ? (canvas2dStub as unknown as CanvasRenderingContext2D) : null,
          ),
        });

        installMatchMediaMock(true);
        const observerCtrl = installIntersectionObserverMock();
        const rafCtrl = installRafMock();
        const { section } = renderHero(false);
        mockHeroBounds(section, { left: 100, top: 200, width: 320, height: 200 });

        let nowTs = 16;
        act(() => {
          for (const instance of observerCtrl.instances) instance.trigger(true);
          rafCtrl.flushNext(nowTs);
        });
        expect(lastCreatedField).not.toBeNull();
        const activeField = lastCreatedField!;

        const measureShift = (trigger: () => void) => {
          act(() => {
            trigger();
            for (let step = 0; step < 35; step += 1) {
              nowTs += 100;
              arcSpy.mockClear();
              const pending = rafCtrl.pendingCount();
              for (let s = 0; s < pending; s += 1) {
                rafCtrl.flushNext(nowTs);
              }
            }
          });
          const pts = readCanonicalArcCoords(arcSpy);
          const dx = pts[0]!.x - (activeField.baseX[0]! + activeField.offsetX[0]!);
          const dy = pts[0]!.y - (activeField.baseY[0]! + activeField.offsetY[0]!);
          for (let i = 1; i < pts.length; i += 1) {
            expect(pts[i]!.x - (activeField.baseX[i]! + activeField.offsetX[i]!)).toBeCloseTo(
              dx,
              4,
            );
            expect(pts[i]!.y - (activeField.baseY[i]! + activeField.offsetY[i]!)).toBeCloseTo(
              dy,
              4,
            );
          }
          const fmtX = Math.abs(dx) < 0.005 ? 0 : dx;
          const fmtY = Math.abs(dy) < 0.005 ? 0 : dy;
          return `${fmtX.toFixed(2)}, ${fmtY.toFixed(2)}`;
        };

        const dispatchOrientation = (gamma: number | null, beta: number | null, ts = 500) => {
          const evt = new Event('deviceorientation');
          Object.defineProperty(evt, 'gamma', { configurable: true, value: gamma });
          Object.defineProperty(evt, 'beta', { configurable: true, value: beta });
          Object.defineProperty(evt, 'timeStamp', { configurable: true, value: ts });
          window.dispatchEvent(evt);
        };

        // Hero bounds: left=100, top=200, width=320, height=200 -> center=(260, 300), bottomRight=(420, 400), quarter=(340, 250)
        const snapshot = {
          mouseCenter: measureShift(() => dispatchMouseMove(section, 260, 300)),
          mouseBottomRight: measureShift(() => dispatchMouseMove(section, 420, 400)),
          mouseTopLeft: measureShift(() => dispatchMouseMove(section, 100, 200)),
          mouseTopRightQuarter: measureShift(() => dispatchMouseMove(section, 340, 250)),
          mouseOutsideClamped: measureShift(() => dispatchMouseMove(section, 2500, -500)),
          afterMouseLeave: measureShift(() => dispatchMouseLeave(section)),
          orientationNullIgnored: measureShift(() => dispatchOrientation(null, null, 510)),
          orientationBaselineCalibrated: measureShift(() => dispatchOrientation(20, -10, 515)),
          orientationQuarter: measureShift(() => dispatchOrientation(35, -25, 520)),
          orientationFull30: measureShift(() => dispatchOrientation(50, 20, 530)),
          orientationClampedBeyond30: measureShift(() => dispatchOrientation(-55, 50, 540)),
          orientationNaNIgnored: measureShift(() => dispatchOrientation(Number.NaN, 10, 550)),
        };

        expect(snapshot).toMatchInlineSnapshot(`
          {
            "afterMouseLeave": "0.00, 0.00",
            "mouseBottomRight": "24.00, 24.00",
            "mouseCenter": "0.00, 0.00",
            "mouseOutsideClamped": "24.00, -24.00",
            "mouseTopLeft": "-24.00, -24.00",
            "mouseTopRightQuarter": "12.00, -12.00",
            "orientationBaselineCalibrated": "0.00, 0.00",
            "orientationClampedBeyond30": "-24.00, 24.00",
            "orientationFull30": "24.00, 24.00",
            "orientationNaNIgnored": "-24.00, 24.00",
            "orientationNullIgnored": "0.00, 0.00",
            "orientationQuarter": "12.00, -12.00",
          }
        `);
      } finally {
        restoreProperty(getContextSnapshot);
      }
    });
  });
});
