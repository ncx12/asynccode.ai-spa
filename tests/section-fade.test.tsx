import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SECTION_FADE_ROOT_MARGIN,
  useSectionFade,
} from '../src/hooks/useSectionFade';

interface MockObserverInstance {
  readonly options: IntersectionObserverInit | undefined;
  readonly observed: Set<Element>;
  readonly disconnectSpy: ReturnType<typeof vi.fn>;
  readonly unobserveSpy: ReturnType<typeof vi.fn>;
  readonly trigger: (target: Element, isIntersecting: boolean) => void;
}

function makeRect(top: number, height: number): DOMRect {
  return {
    x: 0,
    y: top,
    left: 0,
    top,
    width: 390,
    height,
    right: 390,
    bottom: top + height,
    toJSON: () => ({}),
  };
}

function Harness() {
  useSectionFade();
  return (
    <>
      <nav>
        <a href="#pricing">Pricing</a>
        <a href="#contact">Contact</a>
      </nav>
      <main>
        <section id="hero" className="section-fade" />
        <section id="comparison" className="section-fade" />
        <section id="pricing" className="section-fade" />
        <section id="contact" className="section-fade" />
      </main>
    </>
  );
}

describe('useSectionFade', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;
  let observers: MockObserverInstance[];
  let originalIO: typeof window.IntersectionObserver;
  let originalMatchMedia: typeof window.matchMedia;
  let originalInnerHeight: PropertyDescriptor | undefined;
  let originalRaf: typeof window.requestAnimationFrame;
  let originalCancelRaf: typeof window.cancelAnimationFrame;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    observers = [];
    originalIO = window.IntersectionObserver;
    originalMatchMedia = window.matchMedia;
    originalInnerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight');
    originalRaf = window.requestAnimationFrame;
    originalCancelRaf = window.cancelAnimationFrame;

    Object.defineProperty(window, 'innerHeight', {
      value: 800,
      configurable: true,
      writable: true,
    });

    window.history.replaceState(null, '', '/');

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    }) as typeof window.requestAnimationFrame;
    window.cancelAnimationFrame = vi.fn();

    const mockIO = vi.fn(
      (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
        const observed = new Set<Element>();
        const unobserveSpy = vi.fn((el: Element) => {
          observed.delete(el);
        });
        const disconnectSpy = vi.fn(() => {
          observed.clear();
        });

        const instance: IntersectionObserver = {
          root: options?.root ?? null,
          rootMargin: options?.rootMargin ?? '0px',
          thresholds: Array.isArray(options?.threshold)
            ? options.threshold
            : [options?.threshold ?? 0],
          observe: vi.fn((el: Element) => {
            observed.add(el);
          }),
          unobserve: unobserveSpy,
          disconnect: disconnectSpy,
          takeRecords: vi.fn(() => []),
        };

        observers.push({
          options,
          observed,
          disconnectSpy,
          unobserveSpy,
          trigger(target: Element, isIntersecting: boolean) {
            callback(
              [
                {
                  target,
                  isIntersecting,
                  intersectionRatio: isIntersecting ? 0.05 : 0,
                  boundingClientRect: target.getBoundingClientRect(),
                  intersectionRect: makeRect(0, isIntersecting ? 40 : 0),
                  rootBounds: makeRect(0, window.innerHeight),
                  time: 0,
                },
              ],
              instance,
            );
          },
        });

        return instance;
      },
    );

    Object.defineProperty(window, 'IntersectionObserver', {
      value: mockIO,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      value: mockIO,
      configurable: true,
      writable: true,
    });

    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
      root = null;
    }
    host.remove();
    Object.defineProperty(window, 'IntersectionObserver', {
      value: originalIO,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'IntersectionObserver', {
      value: originalIO,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, 'matchMedia', {
      value: originalMatchMedia,
      configurable: true,
      writable: true,
    });
    if (originalInnerHeight) {
      Object.defineProperty(window, 'innerHeight', originalInnerHeight);
    }
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCancelRaf;
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
  });

  function mountWithRects(rects: Record<string, { top: number; height: number }>) {
    const getRectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const entry = rects[this.id];
        return entry ? makeRect(entry.top, entry.height) : makeRect(0, 0);
      });

    root = createRoot(host);
    act(() => {
      root?.render(<Harness />);
    });

    return {
      updateRects(next: Record<string, { top: number; height: number }>) {
        Object.assign(rects, next);
      },
      restore() {
        getRectSpy.mockRestore();
      },
    };
  }

  it('uses threshold 0 with pre-trigger rootMargin so very tall sections still reveal', () => {
    const { restore } = mountWithRects({
      hero: { top: 0, height: 900 },
      comparison: { top: 2000, height: 5500 },
      pricing: { top: 7500, height: 7900 },
      contact: { top: 15400, height: 900 },
    });

    try {
      expect(observers).toHaveLength(1);
      expect(observers[0]?.options).toEqual({
        threshold: 0,
        rootMargin: SECTION_FADE_ROOT_MARGIN,
      });

      const hero = host.querySelector<HTMLElement>('#hero')!;
      const pricing = host.querySelector<HTMLElement>('#pricing')!;
      expect(hero.classList.contains('is-visible')).toBe(true);
      expect(pricing.classList.contains('is-visible')).toBe(false);

      act(() => {
        observers[0]?.trigger(pricing, true);
      });

      expect(pricing.classList.contains('is-visible')).toBe(true);
      expect(observers[0]?.unobserveSpy).toHaveBeenCalledWith(pricing);
    } finally {
      restore();
    }
  });

  it('immediately reveals the target section when clicking a menu anchor link (#pricing)', () => {
    const { restore } = mountWithRects({
      hero: { top: 0, height: 900 },
      comparison: { top: 2000, height: 5500 },
      pricing: { top: 7500, height: 7900 },
      contact: { top: 15400, height: 900 },
    });

    try {
      const pricing = host.querySelector<HTMLElement>('#pricing')!;
      const pricingLink = host.querySelector<HTMLAnchorElement>('a[href="#pricing"]')!;
      expect(pricing.classList.contains('is-visible')).toBe(false);

      act(() => {
        pricingLink.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      });

      expect(pricing.classList.contains('is-visible')).toBe(true);
    } finally {
      restore();
    }
  });

  it('reveals sections in or above the viewport on fast scroll even if IntersectionObserver never fires', () => {
    const { updateRects, restore } = mountWithRects({
      hero: { top: 0, height: 900 },
      comparison: { top: 2000, height: 5500 },
      pricing: { top: 7500, height: 7900 },
      contact: { top: 15400, height: 900 },
    });

    try {
      const comparison = host.querySelector<HTMLElement>('#comparison')!;
      const pricing = host.querySelector<HTMLElement>('#pricing')!;
      const contact = host.querySelector<HTMLElement>('#contact')!;

      expect(comparison.classList.contains('is-visible')).toBe(false);
      expect(pricing.classList.contains('is-visible')).toBe(false);
      expect(contact.classList.contains('is-visible')).toBe(false);

      // Simulate fast jump directly to #pricing (e.g. smooth scroll / scrollbar drag)
      updateRects({
        hero: { top: -7436, height: 900 },
        comparison: { top: -5436, height: 5500 },
        pricing: { top: 64, height: 7900 },
        contact: { top: 7964, height: 900 },
      });

      act(() => {
        window.dispatchEvent(new Event('scroll'));
      });

      expect(comparison.classList.contains('is-visible')).toBe(true);
      expect(pricing.classList.contains('is-visible')).toBe(true);
      expect(contact.classList.contains('is-visible')).toBe(false);

      // Scrolling down to #contact reveals it and disconnects observer once nothing is pending
      updateRects({
        contact: { top: 400, height: 900 },
      });

      act(() => {
        window.dispatchEvent(new Event('scrollend'));
      });

      expect(contact.classList.contains('is-visible')).toBe(true);
      expect(observers[0]?.disconnectSpy).toHaveBeenCalledTimes(1);
    } finally {
      restore();
    }
  });

  it('reveals hash target immediately on initial load and on hashchange', () => {
    window.history.replaceState(null, '', '/#pricing');

    const { restore } = mountWithRects({
      hero: { top: 0, height: 900 },
      comparison: { top: 2000, height: 5500 },
      pricing: { top: 7500, height: 7900 },
      contact: { top: 15400, height: 900 },
    });

    try {
      const pricing = host.querySelector<HTMLElement>('#pricing')!;
      const contact = host.querySelector<HTMLElement>('#contact')!;

      expect(pricing.classList.contains('is-visible')).toBe(true);
      expect(contact.classList.contains('is-visible')).toBe(false);

      window.history.replaceState(null, '', '/#contact');
      act(() => {
        window.dispatchEvent(new Event('hashchange'));
      });

      expect(contact.classList.contains('is-visible')).toBe(true);
    } finally {
      restore();
    }
  });

  it('skips will-animate completely when prefers-reduced-motion is enabled', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    const { restore } = mountWithRects({
      hero: { top: 0, height: 900 },
      pricing: { top: 7500, height: 7900 },
    });

    try {
      expect(host.querySelectorAll('.will-animate')).toHaveLength(0);
      expect(observers).toHaveLength(0);
    } finally {
      restore();
    }
  });
});
