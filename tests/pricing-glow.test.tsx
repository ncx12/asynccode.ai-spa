import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Pricing from '../src/components/Pricing';
import {
  PRICING_GLOW_MEDIA_QUERY,
  PRICING_GLOW_X_CSS_VAR,
  PRICING_GLOW_Y_CSS_VAR,
  computePricingGlowPosition,
} from '../src/hooks/usePricingGlow';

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

interface RafController {
  readonly requestSpy: ReturnType<typeof vi.fn>;
  readonly cancelSpy: ReturnType<typeof vi.fn>;
  readonly pendingCount: () => number;
  readonly flushNext: (timestamp?: number) => void;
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
  initialMatchingQueries: readonly string[] = [PRICING_GLOW_MEDIA_QUERY],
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

function createPointerEvent(
  type: string,
  init: {
    pointerType?: string;
    clientX?: number;
    clientY?: number;
    bubbles?: boolean;
    relatedTarget?: EventTarget | null;
  } = {},
): PointerEvent {
  const event = new MouseEvent(type, {
    bubbles: init.bubbles ?? type !== 'pointerleave',
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
    relatedTarget: init.relatedTarget ?? null,
  });
  Object.defineProperty(event, 'pointerType', {
    configurable: true,
    value: init.pointerType ?? 'mouse',
  });
  return event as unknown as PointerEvent;
}

function mockElementRect(
  element: Element,
  rect: { left: number; top: number; width: number; height: number },
): void {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    x: rect.left,
    y: rect.top,
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    right: rect.left + rect.width,
    bottom: rect.top + rect.height,
    toJSON: () => ({}),
  });
}

describe('pricing section ambient glow (CSS contract)', () => {
  const css = readFileSync(resolve(__dirname, '../src/styles/sections.css'), 'utf-8')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const section = css.match(/(?:^|\n)\.section-pricing\s*\{([^{}]*)\}/)?.[1];
  const ambient = css.match(/(?:^|\n)\.section-pricing::before\s*\{([^{}]*)\}/)?.[1];
  const lightSection = css.match(
    /:root\[data-theme='light'\]\s+\.section-pricing\s*\{([^{}]*)\}/,
  )?.[1];
  const hoverMedia = css.match(
    /@media\s*\(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/,
  );

  it('places the gradient behind the content without affecting layout or pointer events', () => {
    expect(section).toMatch(/position:\s*relative\s*;/);
    expect(section).toMatch(/isolation:\s*isolate\s*;/);
    expect(section).not.toMatch(/\boverflow(?:-[xy])?:[^;]*\bhidden\b/);
    expect(ambient).toMatch(/content:\s*''\s*;/);
    expect(ambient).toMatch(/position:\s*absolute\s*;/);
    expect(ambient).toMatch(/inset:\s*0\s*;/);
    expect(ambient).toMatch(/z-index:\s*-1\s*;/);
    expect(ambient).toMatch(/pointer-events:\s*none\s*;/);
    expect(ambient).toMatch(
      /radial-gradient\([^;]*at 50% \d+px[^;]*var\(--color-accent-brand\)[^;]*var\(--color-accent-brand-soft\)[^;]*transparent 100%/,
    );
    expect(ambient).toMatch(/background-repeat:\s*no-repeat\s*;/);
    expect(ambient).toMatch(/opacity:\s*var\(--pricing-ambient-strength\)\s*;/);
  });

  it('centers the glow above the cards and extends it across the section', () => {
    const ellipse = ambient?.match(
      /background-image:\s*radial-gradient\(\s*ellipse\s+min\((\d+)px,\s*(\d+)%\)\s+\d+px\s+at\s+50%\s+(\d+)px\s*,/,
    );

    expect(Number(ellipse?.[1])).toBeGreaterThanOrEqual(1000);
    expect(Number(ellipse?.[2])).toBeGreaterThanOrEqual(100);
    expect(Number(ellipse?.[3])).toBeLessThan(400);
  });

  it('keeps the peak glow within the light contrast budget and visible in dark mode', () => {
    const strength = /--pricing-ambient-strength:\s*(\d+(?:\.\d+)?)\s*;/;
    const darkStrength = Number(section?.match(strength)?.[1]);
    const lightStrength = Number(lightSection?.match(strength)?.[1]);
    const peakStop = ambient?.match(
      /color-mix\(\s*in srgb,\s*var\(--color-accent-brand\)\s+(\d+)%,\s*transparent\s*\)\s+0%\s*,/,
    );
    const peakAlpha = Number(peakStop?.[1]) / 100;

    expect(darkStrength).toBe(0.9);
    expect(lightStrength).toBe(0.5);
    expect(peakAlpha * lightStrength).toBeLessThanOrEqual(0.15);
    expect(peakAlpha * darkStrength).toBeGreaterThanOrEqual(0.2);
  });

  it('fades out immediately and delays the return only for fine hover without reduced motion', () => {
    expect(hoverMedia?.[1]).toMatch(
      /\.section-pricing::before\s*\{[^{}]*transition:\s*opacity 400ms ease-out 120ms\s*;/,
    );
    expect(hoverMedia?.[1]).toMatch(
      /\.section-pricing:has\(\.pricing-card:hover\)::before\s*\{[^{}]*opacity:\s*0\s*;[^{}]*transition:\s*opacity 240ms ease-out 0s\s*;/,
    );

    const cssOutsideHover = css.replace(hoverMedia?.[0] ?? '', '');
    expect(cssOutsideHover).not.toMatch(/\.section-pricing:has\(\.pricing-card:hover\)::before/);
    expect(cssOutsideHover).not.toMatch(
      /\.section-pricing::before[^{}]*\{[^{}]*\b(?:transition|animation)(?:-[\w-]+)?\s*:/,
    );
  });

  it('hides the ambient glow in forced colors', () => {
    expect(css).toMatch(
      /@media\s*\(forced-colors:\s*active\)\s*\{(?:[^{}]|\{[^{}]*\})*?\.section-pricing::before[^{}]*\{[^{}]*display:\s*none\s*;/,
    );
  });
});

describe('computePricingGlowPosition', () => {
  const rect = { left: 100, top: 200, width: 200, height: 400 };

  it('computes 50.00% at the center of the card', () => {
    expect(computePricingGlowPosition(200, 400, rect)).toEqual({
      x: '50.00%',
      y: '50.00%',
    });
  });

  it('computes 0.00% and 100.00% on the card edges', () => {
    expect(computePricingGlowPosition(100, 200, rect)).toEqual({
      x: '0.00%',
      y: '0.00%',
    });
    expect(computePricingGlowPosition(300, 600, rect)).toEqual({
      x: '100.00%',
      y: '100.00%',
    });
  });

  it('clamps pointer coordinates outside the card rect', () => {
    expect(computePricingGlowPosition(10, -50, rect)).toEqual({
      x: '0.00%',
      y: '0.00%',
    });
    expect(computePricingGlowPosition(900, 1200, rect)).toEqual({
      x: '100.00%',
      y: '100.00%',
    });
  });

  it('returns 50.00% on any axis where size is <= 0 or inputs are non-finite', () => {
    expect(
      computePricingGlowPosition(150, 250, { left: 100, top: 200, width: 0, height: 400 }),
    ).toEqual({
      x: '50.00%',
      y: '12.50%',
    });
    expect(
      computePricingGlowPosition(150, 250, { left: 100, top: 200, width: 200, height: -10 }),
    ).toEqual({
      x: '25.00%',
      y: '50.00%',
    });
    expect(
      computePricingGlowPosition(150, 250, { left: 100, top: 200, width: 0, height: 0 }),
    ).toEqual({
      x: '50.00%',
      y: '50.00%',
    });
    expect(
      computePricingGlowPosition(Number.NaN, Number.POSITIVE_INFINITY, {
        left: 100,
        top: 200,
        width: 200,
        height: 400,
      }),
    ).toEqual({
      x: '50.00%',
      y: '50.00%',
    });
  });
});

describe('usePricingGlow', () => {
  let snapshots: GlobalPropertySnapshot[];
  let container: HTMLDivElement;
  let root: Root | null;

  beforeEach(() => {
    snapshots = [
      snapshotProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT'),
      snapshotProperty(window, 'matchMedia'),
      snapshotProperty(window, 'requestAnimationFrame'),
      snapshotProperty(window, 'cancelAnimationFrame'),
    ];
    Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
      configurable: true,
      writable: true,
      value: true,
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    vi.restoreAllMocks();
    for (const snap of snapshots) {
      restoreProperty(snap);
    }
  });

  function renderPricing() {
    act(() => {
      root?.render(<Pricing />);
    });
    const grid = container.querySelector<HTMLUListElement>('ul.pricing-grid');
    const cards = Array.from(container.querySelectorAll<HTMLLIElement>('.pricing-card'));
    if (!grid || cards.length < 2) {
      throw new Error('Expected Pricing grid with at least 2 cards');
    }
    return { grid, cards };
  }

  it('tracks mouse pointermove via rAF, updates the hovered card, and clears on card switch and pointerleave', () => {
    installMatchMediaMock([PRICING_GLOW_MEDIA_QUERY]);
    const raf = installRafMock();
    const { grid, cards } = renderPricing();

    expect(container.querySelectorAll('[style]')).toHaveLength(0);

    const [firstCard, secondCard] = cards;
    mockElementRect(firstCard, { left: 100, top: 200, width: 200, height: 400 });
    mockElementRect(secondCard, { left: 320, top: 200, width: 200, height: 400 });

    const firstHeading = firstCard.querySelector('h3');
    expect(firstHeading).not.toBeNull();

    // Dispatch on nested child to verify closest('.pricing-card') delegation
    act(() => {
      firstHeading?.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 150,
          clientY: 300,
        }),
      );
      // Second move before rAF flushes should coalesce into a single rAF
      firstHeading?.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 250,
          clientY: 500,
        }),
      );
    });

    expect(raf.requestSpy).toHaveBeenCalledTimes(1);
    expect(raf.pendingCount()).toBe(1);
    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');

    act(() => {
      raf.flushNext();
    });

    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('75.00%');
    expect(firstCard.style.getPropertyValue(PRICING_GLOW_Y_CSS_VAR)).toBe('75.00%');
    expect(secondCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');

    // Moving to second card clears the first card and updates the second
    act(() => {
      secondCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 420,
          clientY: 400,
        }),
      );
    });

    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');
    expect(firstCard.style.getPropertyValue(PRICING_GLOW_Y_CSS_VAR)).toBe('');
    expect(firstCard.hasAttribute('style')).toBe(false);

    act(() => {
      raf.flushNext();
    });

    expect(secondCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('50.00%');
    expect(secondCard.style.getPropertyValue(PRICING_GLOW_Y_CSS_VAR)).toBe('50.00%');

    // Leaving the grid clears the active card variables
    act(() => {
      grid.dispatchEvent(createPointerEvent('pointerleave', { pointerType: 'mouse' }));
    });

    expect(secondCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');
    expect(secondCard.style.getPropertyValue(PRICING_GLOW_Y_CSS_VAR)).toBe('');
    expect(container.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('ignores touch and pen pointer events', () => {
    installMatchMediaMock([PRICING_GLOW_MEDIA_QUERY]);
    const raf = installRafMock();
    const { cards } = renderPricing();

    const [firstCard] = cards;
    mockElementRect(firstCard, { left: 0, top: 0, width: 200, height: 200 });

    act(() => {
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'touch',
          clientX: 100,
          clientY: 100,
        }),
      );
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'pen',
          clientX: 100,
          clientY: 100,
        }),
      );
    });

    expect(raf.requestSpy).not.toHaveBeenCalled();
    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');
    expect(container.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('attaches no pointer listeners and sets no styles when media query does not match', () => {
    installMatchMediaMock([]);
    const raf = installRafMock();
    const addListenerSpy = vi.spyOn(HTMLUListElement.prototype, 'addEventListener');
    const { cards } = renderPricing();

    const pointerListenerCalls = addListenerSpy.mock.calls.filter(([type]) =>
      ['pointermove', 'pointerleave', 'pointerout'].includes(String(type)),
    );
    expect(pointerListenerCalls).toHaveLength(0);

    const [firstCard] = cards;
    mockElementRect(firstCard, { left: 0, top: 0, width: 200, height: 200 });

    act(() => {
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 100,
          clientY: 100,
        }),
      );
    });

    expect(raf.requestSpy).not.toHaveBeenCalled();
    expect(container.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('clears glow variables and detaches listeners when media query changes to false', () => {
    const media = installMatchMediaMock([PRICING_GLOW_MEDIA_QUERY]);
    const raf = installRafMock();
    const { cards } = renderPricing();

    const [firstCard] = cards;
    mockElementRect(firstCard, { left: 0, top: 0, width: 200, height: 200 });

    act(() => {
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 100,
          clientY: 100,
        }),
      );
      raf.flushNext();
    });

    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('50.00%');

    act(() => {
      media.setQueryMatches(PRICING_GLOW_MEDIA_QUERY, false);
    });

    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');
    expect(firstCard.style.getPropertyValue(PRICING_GLOW_Y_CSS_VAR)).toBe('');
    expect(container.querySelectorAll('[style]')).toHaveLength(0);

    // Subsequent mouse moves are ignored while media query does not match
    act(() => {
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 50,
          clientY: 50,
        }),
      );
    });
    expect(raf.pendingCount()).toBe(0);
  });

  it('cleans up glow variables, pending frames, and matchMedia change listener on unmount', () => {
    const media = installMatchMediaMock([PRICING_GLOW_MEDIA_QUERY]);
    const raf = installRafMock();
    const { cards } = renderPricing();

    expect(media.getChangeListenerCount(PRICING_GLOW_MEDIA_QUERY)).toBe(1);

    const [firstCard] = cards;
    mockElementRect(firstCard, { left: 0, top: 0, width: 200, height: 200 });

    act(() => {
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 100,
          clientY: 100,
        }),
      );
      raf.flushNext();
      // Queue another pending rAF to verify cancelAnimationFrame on unmount
      firstCard.dispatchEvent(
        createPointerEvent('pointermove', {
          pointerType: 'mouse',
          clientX: 150,
          clientY: 150,
        }),
      );
    });

    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('50.00%');
    expect(raf.pendingCount()).toBe(1);

    act(() => {
      root?.unmount();
      root = null;
    });

    expect(firstCard.style.getPropertyValue(PRICING_GLOW_X_CSS_VAR)).toBe('');
    expect(firstCard.style.getPropertyValue(PRICING_GLOW_Y_CSS_VAR)).toBe('');
    expect(raf.cancelSpy).toHaveBeenCalledTimes(1);
    expect(media.getChangeListenerCount(PRICING_GLOW_MEDIA_QUERY)).toBe(0);
  });

  it('no-ops cleanly when matchMedia is unavailable', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    installRafMock();

    expect(() => renderPricing()).not.toThrow();
    expect(container.querySelectorAll('[style]')).toHaveLength(0);
  });
});
