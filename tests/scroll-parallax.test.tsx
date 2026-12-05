import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, StrictMode, createRef, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import QualityGate from '../src/components/QualityGate';
import TheShift from '../src/components/TheShift';
import {
  SCROLL_PARALLAX_CSS_VAR,
  SCROLL_PARALLAX_MEDIA_QUERY,
  computeScrollParallaxOffset,
  useScrollParallax,
} from '../src/hooks/useScrollParallax';
import {
  COST_GLARE_SCROLL_PARALLAX_PX,
  QUALITY_GLARE_SCROLL_PARALLAX_PX,
  SHIFT_GLOW_SCROLL_PARALLAX_PX,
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

function setViewportHeight(height: number): void {
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    writable: true,
    value: height,
  });
}

function installMatchMediaMock(
  initialMatchingQueries: readonly string[] = [SCROLL_PARALLAX_MEDIA_QUERY],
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
            const emptyRect: DOMRect = {
              x: 0,
              y: 0,
              left: 0,
              top: 0,
              width: 0,
              height: 0,
              right: 0,
              bottom: 0,
              toJSON: () => ({}),
            };
            callback(
              [
                {
                  isIntersecting,
                  target: observedTarget,
                  intersectionRatio: isIntersecting ? 1 : 0,
                  boundingClientRect: emptyRect,
                  intersectionRect: emptyRect,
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

function readScrollOffsetY(el: HTMLElement): number {
  const raw = el.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR);
  return raw === '' ? Number.NaN : Number.parseFloat(raw);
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
    root?.render(
      inStrictMode ? (
        <StrictMode>
          <TheShift />
        </StrictMode>
      ) : (
        <TheShift />
      ),
    );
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

function renderQualityGate() {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root?.render(<QualityGate />));
  const section = host.querySelector<HTMLElement>('section#quality');
  const target = host.querySelector<HTMLElement>(
    'section#quality > .quality-backdrop > .quality-backdrop-motion',
  );
  const wrapper = target?.parentElement;
  if (!section || !wrapper || !target) {
    throw new Error('Expected Quality Gate and its section backdrop');
  }
  expect(section.querySelector('header.section-header .quality-glare')).toBeNull();
  return { section, wrapper, target };
}

it('calibrates the Adaptive Cost Engine scroll parallax to 72 px', () => {
  expect(COST_GLARE_SCROLL_PARALLAX_PX).toBe(72);
});

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'requestAnimationFrame'),
    snapshotProperty(window, 'cancelAnimationFrame'),
    snapshotProperty(window, 'innerHeight'),
  ];
  setViewportHeight(800);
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

describe('computeScrollParallaxOffset pure helper (#273)', () => {
  it('maps section travel across viewport linearly from -A (entering bottom) through 0 (centered) to +A (exiting top) and clamps outside bounds', () => {
    const vh = 800;
    const height = 400;
    const max = 32;

    // Entering at bottom edge (top === vh -> progress 0 -> -max)
    expect(computeScrollParallaxOffset(800, height, vh, max)).toBe(-32);
    // Below viewport -> clamped to -max
    expect(computeScrollParallaxOffset(1400, height, vh, max)).toBe(-32);

    // 25% of travel: vh - top = 300 => top = 500 -> offset = -16
    expect(computeScrollParallaxOffset(500, height, vh, max)).toBe(-16);

    // Centered in viewport: top + height / 2 === vh / 2 => top = 200 -> exact +0
    const centered = computeScrollParallaxOffset(200, height, vh, max);
    expect(Object.is(centered, 0)).toBe(true);

    // 75% of travel: vh - top = 900 => top = -100 -> offset = +16
    expect(computeScrollParallaxOffset(-100, height, vh, max)).toBe(16);

    // Exiting at top edge (bottom === 0 => top = -height -> progress 1 -> +max)
    expect(computeScrollParallaxOffset(-400, height, vh, max)).toBe(32);
    // Above viewport -> clamped to +max
    expect(computeScrollParallaxOffset(-2500, height, vh, max)).toBe(32);
  });

  it('returns null for zero, negative, non-finite, or overflowing parameters', () => {
    expect(computeScrollParallaxOffset(200, 0, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, -400, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, 0, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, -800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, 800, 0)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, 800, -16)).toBeNull();

    expect(computeScrollParallaxOffset(Number.NaN, 400, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, Number.NaN, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, Number.NaN, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, 800, Number.NaN)).toBeNull();
    expect(computeScrollParallaxOffset(Number.POSITIVE_INFINITY, 400, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(Number.NEGATIVE_INFINITY, 400, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, Number.POSITIVE_INFINITY, 800, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, Number.POSITIVE_INFINITY, 32)).toBeNull();
    expect(computeScrollParallaxOffset(200, 400, 800, Number.POSITIVE_INFINITY)).toBeNull();
    expect(computeScrollParallaxOffset(0, Number.MAX_VALUE, Number.MAX_VALUE, 32)).toBeNull();
  });
});

describe('Quality Gate scroll parallax', () => {
  it('tracks current geometry only while visible and releases tracking on exit or unmount', () => {
    const motion = installMatchMediaMock();
    const observer = installIntersectionObserverMock();
    const raf = installRafMock();
    const addListener = vi.spyOn(window, 'addEventListener');
    const removeListener = vi.spyOn(window, 'removeEventListener');
    const { section, target } = renderQualityGate();
    const bounds = mockSectionBounds(section, { top: 500, height: 400 });
    expect(observer.instances[0].target).toBe(section);

    const fireScrollAndResize = () => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('resize'));
    };
    observer.setLatestIntersecting(false);
    fireScrollAndResize();
    expect(raf.requestSpy).not.toHaveBeenCalled();
    expect(bounds).not.toHaveBeenCalled();
    expect(addListener).not.toHaveBeenCalledWith('scroll', expect.any(Function), expect.anything());

    observer.setLatestIntersecting(true);
    expect(raf.pendingCount()).toBe(1);
    fireScrollAndResize();
    fireScrollAndResize();
    expect(raf.requestSpy).toHaveBeenCalledTimes(1);
    raf.flushNext();
    expect(bounds).toHaveBeenCalledTimes(1);
    expect(readScrollOffsetY(target)).toBe(-48);

    for (const type of ['mousemove', 'pointermove', 'touchmove', 'deviceorientation']) {
      section.dispatchEvent(new Event(type, { bubbles: true }));
    }
    expect(raf.pendingCount()).toBe(0);

    fireScrollAndResize();
    observer.setLatestIntersecting(false);
    expect(raf.cancelSpy).toHaveBeenCalledTimes(1);
    fireScrollAndResize();
    expect(raf.pendingCount()).toBe(0);
    expect(bounds).toHaveBeenCalledTimes(1);
    expect(readScrollOffsetY(target)).toBe(-48);

    bounds.mockReturnValue({ ...bounds.mock.results[0].value, top: -100 });
    observer.setLatestIntersecting(true);
    raf.flushNext();
    expect(bounds).toHaveBeenCalledTimes(2);
    expect(readScrollOffsetY(target)).toBe(48);

    expect(QUALITY_GLARE_SCROLL_PARALLAX_PX).toBe(96);
    for (const [top, offset] of [[1400, -96], [-1400, 96]]) {
      bounds.mockReturnValue({ ...bounds.mock.results[0].value, top });
      fireScrollAndResize();
      raf.flushNext();
      expect(readScrollOffsetY(target)).toBe(offset);
    }

    fireScrollAndResize();
    removeListener.mockClear();
    act(() => root?.unmount());
    root = null;
    for (const type of ['scroll', 'resize']) {
      const registration = addListener.mock.calls.find(([name]) => name === type);
      expect(registration?.[2]).toEqual({ passive: true });
      expect(removeListener).toHaveBeenCalledWith(type, registration?.[1]);
    }
    fireScrollAndResize();
    expect(raf.pendingCount()).toBe(0);
    expect(raf.cancelSpy).toHaveBeenCalledTimes(2);
    expect(observer.instances[0].disconnectSpy).toHaveBeenCalledTimes(1);
    expect(motion.getChangeListenerCount()).toBe(0);
    expect(target.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');
  });

  it('keeps the decoration static in reduced motion and tracks again from the current position', () => {
    const motion = installMatchMediaMock([]);
    const observer = installIntersectionObserverMock();
    const raf = installRafMock();
    const { section, target } = renderQualityGate();
    const bounds = mockSectionBounds(section, { top: 500, height: 400 });
    window.dispatchEvent(new Event('scroll'));
    expect(observer.mockCtor).not.toHaveBeenCalled();
    expect(bounds).not.toHaveBeenCalled();
    expect(raf.requestSpy).not.toHaveBeenCalled();
    expect(target.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    motion.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, true);
    observer.setLatestIntersecting(true);
    raf.flushNext();
    expect(readScrollOffsetY(target)).toBe(-48);
    window.dispatchEvent(new Event('scroll'));
    motion.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, false);
    window.dispatchEvent(new Event('scroll'));
    expect(observer.instances[0].disconnectSpy).toHaveBeenCalledTimes(1);
    expect(raf.cancelSpy).toHaveBeenCalledTimes(1);
    expect(raf.pendingCount()).toBe(0);
    expect(target.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    bounds.mockReturnValue({ ...bounds.mock.results[0].value, top: -100 });
    motion.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, true);
    expect(raf.pendingCount()).toBe(0);
    observer.setLatestIntersecting(true);
    raf.flushNext();
    expect(readScrollOffsetY(target)).toBe(48);
  });

  it('uses an aria-hidden decoration with no focusable elements', () => {
    const { section, wrapper, target } = renderQualityGate();
    expect(section.getAttribute('aria-labelledby')).toBe('quality-heading');
    expect(wrapper.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper.tagName).toBe('DIV');
    expect(target.tagName).toBe('DIV');
    expect(wrapper.tabIndex).toBe(-1);
    expect(target.tabIndex).toBe(-1);
    expect(wrapper.childElementCount).toBe(1);
    expect(target.childNodes).toHaveLength(0);
    expect(wrapper.matches('[tabindex], [contenteditable]')).toBe(false);
    expect(wrapper.querySelector('[tabindex], [contenteditable]')).toBeNull();
  });

  it('layers a masked, non-interactive backdrop behind the section content', () => {
    const css = readFileSync(resolve(projectRoot, 'src/styles/sections-flow.css'), 'utf8');
    const rules = parseCssRules(css);
    const declarations = (selector: string, mediaQuery: string | null = null) =>
      rules.find((rule) => rule.selector === selector && rule.mediaQuery === mediaQuery)?.declarations;
    const wrapper = '.section-quality .quality-backdrop';
    const target = '.section-quality .quality-backdrop-motion';

    expect(declarations('.section-quality')).toContain('isolation: isolate;');
    expect(declarations('.section-quality')).toContain('overflow: clip;');
    expect(declarations(wrapper)).toContain('position: absolute;');
    expect(declarations(wrapper)).toContain('z-index: -1;');
    expect(declarations(wrapper)).toContain('pointer-events: none;');
    expect(declarations(wrapper)).not.toMatch(/overflow:\s*hidden|height:\s*88px/);
    expect(declarations(target)).toContain('inset: calc(-1 * var(--space-128)) 0;');
    expect(declarations(target)).not.toContain('transform:');
    expect(declarations(target, SCROLL_PARALLAX_MEDIA_QUERY)).toBe(
      'transform: translate3d(0, var(--scroll-parallax-y, 0px), 0);',
    );
    expect(declarations(target)).toContain('radial-gradient');
    expect(declarations(`${target}::before, ${target}::after`)).toContain('radial-gradient');
    for (const pseudoElement of ['before', 'after']) {
      expect(declarations(`${target}::${pseudoElement}`)).toContain(
        '--quality-dot-mask: radial-gradient(',
      );
    }
    expect(declarations(`:root[data-theme='light'] ${wrapper}`)).toContain(
      '--quality-glare-opacity: 0.5;',
    );
    expect(declarations(wrapper, '(forced-colors: active)')).toContain('display: none;');
  });
});

describe('Section 2 (#shift) scroll parallax — useScrollParallax & TheShift integration (#273)', () => {
  it('computes initial offset on viewport entry (restored scroll), maps scroll directly without lerp, clamps to ±128 px, skips redundant writes, and leaves other elements untouched', () => {
    expect(SHIFT_GLOW_SCROLL_PARALLAX_PX).toBe(128);
    expect(existsSync(resolve(projectRoot, 'src/hooks/usePointerParallax.ts'))).toBe(false);

    installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, header, grid, cards } = renderTheShift(false);
    // Simulate page loaded partway through #shift (25% travel: top = 500 -> -64 px)
    let currentBoundsSpy = mockSectionBounds(section, { top: 500, height: 400 });
    const setPropertySpy = vi.spyOn(grid.style, 'setProperty');

    expect(section.getAttribute('style')).toBeNull();
    expect(header.getAttribute('style')).toBeNull();
    expect(grid.getAttribute('style')).toBeNull();
    expect(rafCtrl.pendingCount()).toBe(0);

    // Entering viewport immediately schedules 1 rAF without waiting for a scroll event
    act(() => {
      observerCtrl.setLatestIntersecting(true);
    });
    expect(currentBoundsSpy).not.toHaveBeenCalled();
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(currentBoundsSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0); // zero lerp: no follow-up rAF frames
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-64px');
    expect(readScrollOffsetY(grid)).toBe(-64);
    expect(setPropertySpy).toHaveBeenCalledTimes(1);

    // Scrolling with identical geometry skips setProperty write
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(32);
    });
    expect(setPropertySpy).toHaveBeenCalledTimes(1);

    // Centered in viewport (top = 200 -> 0px)
    currentBoundsSpy = mockSectionBounds(section, { top: 200, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(48);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');
    expect(rafCtrl.pendingCount()).toBe(0);

    // Exiting top (top = -400 -> +128px) and beyond (top = -1800 -> clamped +128px)
    currentBoundsSpy = mockSectionBounds(section, { top: -1800, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(64);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('128px');

    // Far below viewport (top = 2400 -> clamped -128px)
    currentBoundsSpy = mockSectionBounds(section, { top: 2400, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(80);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-128px');

    // Legacy pointer parallax variables are never written, and content elements stay untouched
    expect(grid.style.getPropertyValue('--parallax-x')).toBe('');
    expect(grid.style.getPropertyValue('--parallax-y')).toBe('');
    expect(section.getAttribute('style')).toBeNull();
    expect(header.getAttribute('style')).toBeNull();
    for (const card of cards) {
      expect(card.getAttribute('style')).toBeNull();
    }
  });

  it('attaches zero pointer, touch, or deviceorientation listeners and ignores cursor/touch/tilt events completely', () => {
    installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY, '(pointer: coarse)']);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const winAddSpy = vi.spyOn(window, 'addEventListener');
    const docAddSpy = vi.spyOn(document, 'addEventListener');

    const { section, grid } = renderTheShift(false);
    const sectionAddSpy = vi.spyOn(section, 'addEventListener');
    const gridAddSpy = vi.spyOn(grid, 'addEventListener');
    mockSectionBounds(section, { top: 200, height: 400 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');

    // Window only receives passive scroll and resize listeners; zero pointer/touch/tilt anywhere
    const windowEvents = winAddSpy.mock.calls.map(([type, , options]) => ({ type, options }));
    expect(windowEvents).toEqual([
      { type: 'scroll', options: { passive: true } },
      { type: 'resize', options: { passive: true } },
    ]);
    expect(sectionAddSpy).not.toHaveBeenCalled();
    expect(gridAddSpy).not.toHaveBeenCalled();
    expect(docAddSpy).not.toHaveBeenCalled();

    const requestsAfterEntry = rafCtrl.requestSpy.mock.calls.length;

    // Dispatch mouse, touch, and deviceorientation events -> 0 rAFs scheduled, offset stays 0px
    act(() => {
      section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: 900, clientY: 600 }),
      );
      section.dispatchEvent(new MouseEvent('mouseleave', { bubbles: false }));

      const touchStart = new Event('touchstart', { bubbles: true, cancelable: true });
      Object.defineProperty(touchStart, 'touches', {
        configurable: true,
        value: [{ clientX: 900, clientY: 600 }],
      });
      section.dispatchEvent(touchStart);

      const tiltEvent = new Event('deviceorientation');
      Object.defineProperty(tiltEvent, 'beta', { configurable: true, value: 45 });
      Object.defineProperty(tiltEvent, 'gamma', { configurable: true, value: -30 });
      window.dispatchEvent(tiltEvent);
    });

    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(requestsAfterEntry);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');
  });

  it('coalesces a burst of scroll events into a single rAF with one getBoundingClientRect read and recalculates on resize without scroll', () => {
    installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, grid } = renderTheShift(false);
    const boundsSpy = mockSectionBounds(section, { top: 200, height: 400 });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');

    boundsSpy.mockClear();
    rafCtrl.requestSpy.mockClear();

    // Burst of 8 scroll events in one frame -> 1 rAF scheduled, 0 synchronous layout reads
    mockSectionBounds(section, { top: -100, height: 400 }); // 75% travel -> +64px
    act(() => {
      for (let i = 0; i < 8; i += 1) {
        window.dispatchEvent(new Event('scroll'));
      }
    });
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(1);
    expect(boundsSpy).not.toHaveBeenCalled();

    const latestBoundsSpy = vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      x: 100,
      y: -100,
      left: 100,
      top: -100,
      width: 800,
      height: 400,
      right: 900,
      bottom: 300,
      toJSON: () => ({}),
    });

    act(() => {
      rafCtrl.flushNext(32);
    });
    expect(latestBoundsSpy).toHaveBeenCalledTimes(1);
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('64px');
    expect(rafCtrl.pendingCount()).toBe(0);

    // Viewport resize (e.g. orientation change: innerHeight 800 -> 200) recalculates without scroll
    // With top = -100, height = 400, vh = 200: p = (200 - (-100)) / 600 = 0.5 -> 0px
    setViewportHeight(200);
    act(() => {
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new Event('resize'));
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(48);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');
  });

  it('performs one final clamped update when leaving viewport (fast anchor jump), updates when jumping across section off-screen, and resumes on re-entry', () => {
    installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { top: 200, height: 400 }); // centered -> 0px

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');

    // Fast anchor jump far past section (top = -1500) + scroll + viewport exit in the same frame:
    // coalesces into 1 single final rAF
    mockSectionBounds(section, { top: -1500, height: 400 });
    rafCtrl.requestSpy.mockClear();

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      observerCtrl.setLatestIntersecting(false);
    });
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(32);
    });
    // Offset settles at extreme +128px rather than remaining stale at 0px
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('128px');
    expect(rafCtrl.pendingCount()).toBe(0);

    // Anchor jump across the entire section while remaining off-screen (above -> below viewport)
    // IntersectionObserver does not fire because isIntersecting stays false, but scroll updates it to -128px
    mockSectionBounds(section, { top: 1500, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(40);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-128px');

    // Re-entering from bottom (top = 500 -> -64px), then exiting downward without prior scroll event
    mockSectionBounds(section, { top: 500, height: 400 });
    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(48);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-64px');

    mockSectionBounds(section, { top: 1200, height: 400 });
    act(() => {
      observerCtrl.setLatestIntersecting(false);
      rafCtrl.flushNext(64);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-128px');
  });

  it('respects prefers-reduced-motion: reduce (initial and runtime toggle) and removes --scroll-parallax-y', () => {
    const mqlCtrl = installMatchMediaMock([]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();
    const winAddSpy = vi.spyOn(window, 'addEventListener');

    const { section, grid } = renderTheShift(false);
    mockSectionBounds(section, { top: 500, height: 400 });

    // 1. Initially reduced motion: no observer, no window listeners, no rAF, no CSS variable
    expect(observerCtrl.instances).toHaveLength(0);
    expect(winAddSpy).not.toHaveBeenCalled();
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
    expect(grid.getAttribute('style')).toBeNull();
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    // 2. Enabling motion at runtime attaches observer and updates variable
    act(() => {
      mqlCtrl.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, true);
    });
    expect(observerCtrl.instances).toHaveLength(1);

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-64px');

    // Queue a pending scroll frame, then toggle reduced motion -> cancels rAF, disconnects, clears var
    mockSectionBounds(section, { top: -100, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      mqlCtrl.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, false);
    });
    expect(observerCtrl.instances[0]!.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.pendingCount()).toBe(0);
  });

  it('degrades gracefully without matchMedia/IntersectionObserver, ignores degenerate dimensions or invalid amplitudes, and supports custom maxOffsetPx', () => {
    // 1. Missing matchMedia
    Reflect.deleteProperty(window, 'matchMedia');
    expect(() => renderTheShift(false)).not.toThrow();

    // 2. Missing IntersectionObserver
    installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY]);
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    expect(() => renderTheShift(false)).not.toThrow();

    // 3. Empty refs, degenerate bounds/viewport, and configurable/invalid maxOffsetPx
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    function EmptyRefsHarness() {
      const emptySectionRef = createRef<HTMLElement>();
      const emptyTargetRef = createRef<HTMLElement>();
      useScrollParallax(emptySectionRef, emptyTargetRef, 32);
      return <div />;
    }

    const emptyHost = document.createElement('div');
    const emptyRoot = createRoot(emptyHost);
    act(() => {
      emptyRoot.render(<EmptyRefsHarness />);
    });
    expect(observerCtrl.instances).toHaveLength(0);
    act(() => {
      emptyRoot.unmount();
    });

    function ConfigurableHarness({ maxOffsetPx }: { readonly maxOffsetPx: number }) {
      const areaRef = useRef<HTMLDivElement>(null);
      const targetRef = useRef<HTMLDivElement>(null);
      useScrollParallax(areaRef, targetRef, maxOffsetPx);
      return (
        <div ref={areaRef} data-testid="scroll-area">
          <div ref={targetRef} data-testid="scroll-target" />
        </div>
      );
    }

    act(() => {
      root?.render(<ConfigurableHarness maxOffsetPx={20} />);
    });
    const customArea = host!.querySelector<HTMLDivElement>('[data-testid="scroll-area"]')!;
    const customTarget = host!.querySelector<HTMLDivElement>('[data-testid="scroll-target"]')!;

    // Zero section height -> no write
    mockSectionBounds(customArea, { top: 200, height: 0 });
    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(customTarget.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    // Zero viewport height -> no write
    mockSectionBounds(customArea, { top: 200, height: 400 });
    setViewportHeight(0);
    act(() => {
      window.dispatchEvent(new Event('resize'));
      rafCtrl.flushNext(32);
    });
    expect(customTarget.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    // Valid viewport height (800) with top = -400, height = 400 -> +maxOffsetPx (+20px)
    setViewportHeight(800);
    mockSectionBounds(customArea, { top: -400, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('resize'));
      rafCtrl.flushNext(48);
    });
    expect(customTarget.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('20px');

    // Re-rendering with invalid maxOffsetPx (<= 0 or NaN) cleans up previous CSS var and skips observer
    const instancesBeforeInvalid = observerCtrl.instances.length;
    for (const invalidMax of [0, -10, Number.NaN, Number.POSITIVE_INFINITY]) {
      act(() => {
        root?.render(<ConfigurableHarness maxOffsetPx={invalidMax} />);
      });
      expect(observerCtrl.instances).toHaveLength(instancesBeforeInvalid);
      expect(customTarget.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');
    }
  });

  it('cleans up observer, media query listener, window listeners, pending rAF, and --scroll-parallax-y on StrictMode remount and unmount', () => {
    const mqlCtrl = installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();
    const winRemoveSpy = vi.spyOn(window, 'removeEventListener');

    const { section, grid } = renderTheShift(true);
    mockSectionBounds(section, { top: 500, height: 400 });

    // StrictMode mount -> unmount -> remount leaves exactly 1 live matchMedia listener
    expect(mqlCtrl.getChangeListenerCount(SCROLL_PARALLAX_MEDIA_QUERY)).toBe(1);

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-64px');

    // Schedule another pending rAF right before unmount
    mockSectionBounds(section, { top: -100, height: 400 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    const latestObserver = observerCtrl.instances[observerCtrl.instances.length - 1]!;
    winRemoveSpy.mockClear();
    rafCtrl.cancelSpy.mockClear();

    act(() => {
      root?.unmount();
      root = null;
    });

    expect(latestObserver.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(mqlCtrl.getChangeListenerCount()).toBe(0);
    expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(grid.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');
    expect(winRemoveSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(winRemoveSpy).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  describe('CSS contract for scroll parallax in sections 2 and 3 (#273)', () => {
    it('uses vertical-only --scroll-parallax-y transforms without animation-timeline, --parallax-x/y, or layout-triggering properties', () => {
      const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf8');
      const rules = parseCssRules(sectionsCss);

      expect(sectionsCss).not.toContain('--parallax-x');
      expect(sectionsCss).not.toContain('--parallax-y');
      expect(sectionsCss).not.toMatch(/\b(?:animation|scroll|view)-timeline\s*:/);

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
          rule.mediaQuery === SCROLL_PARALLAX_MEDIA_QUERY &&
          rule.selector === '.section-shift .shift-grid::before',
      );

      expect(baseGlowRule).toBeDefined();
      expect(reducedMotionGlowRule).toBeDefined();
      expect(parallaxGlowRule).toBeDefined();

      expect(parallaxGlowRule!.startIndex).toBeGreaterThan(baseGlowRule!.startIndex);
      expect(parallaxGlowRule!.startIndex).toBeGreaterThan(reducedMotionGlowRule!.startIndex);
      expect(parallaxGlowRule!.declarations).toBe('translate: 0 var(--scroll-parallax-y, 0px);');
      expect(baseGlowRule!.declarations).toContain(
        'animation: shiftGlowDrift var(--shift-glow-speed) ease-in-out infinite alternate;',
      );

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
