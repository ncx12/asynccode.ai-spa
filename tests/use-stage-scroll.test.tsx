import { act, StrictMode, createRef, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HOW_PROGRESS_CSS_VAR,
  computeStageProgress,
  computeStageRootMargin,
  useStageScroll,
} from '../src/components/how-it-works/useStageScroll';

type GlobalPropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

interface MockObserverInstance {
  readonly options: IntersectionObserverInit | undefined;
  readonly observedElements: Element[];
  readonly disconnectSpy: ReturnType<typeof vi.fn>;
  readonly triggerEntries: (
    items: readonly { readonly target: Element; readonly isIntersecting: boolean }[],
  ) => void;
}

interface IntersectionObserverController {
  readonly mockCtor: ReturnType<typeof vi.fn>;
  readonly instances: MockObserverInstance[];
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

function setViewportHeight(height: number): void {
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    writable: true,
    value: height,
  });
}

function installIntersectionObserverMock(): IntersectionObserverController {
  const instances: MockObserverInstance[] = [];

  const mockCtor = vi.fn(
    (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
      const observedElements: Element[] = [];
      let disconnected = false;

      const disconnectSpy = vi.fn(() => {
        disconnected = true;
      });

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

      const observer: IntersectionObserver = {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? '0px',
        thresholds: [0],
        observe: vi.fn((element: Element) => {
          observedElements.push(element);
        }),
        unobserve: vi.fn(),
        disconnect: disconnectSpy,
        takeRecords: vi.fn(() => []),
      };

      instances.push({
        options,
        observedElements,
        disconnectSpy,
        triggerEntries: (items) => {
          if (disconnected) {
            return;
          }
          const entries = items.map(
            ({ target, isIntersecting }) =>
              ({
                target,
                isIntersecting,
                intersectionRatio: isIntersecting ? 1 : 0,
                boundingClientRect: emptyRect,
                intersectionRect: emptyRect,
                rootBounds: null,
                time: 0,
              }) as IntersectionObserverEntry,
          );
          callback(entries, observer);
        },
      });

      return observer;
    },
  );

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

  return { mockCtor, instances };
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
      const first = callbacks.entries().next();
      if (first.done) {
        return;
      }
      const [id, callback] = first.value;
      callbacks.delete(id);
      callback(timestamp);
    },
  };
}

function mockElementBounds(
  element: HTMLElement,
  rect: { readonly top: number; readonly height: number },
): ReturnType<typeof vi.spyOn> {
  const fullRect: DOMRect = {
    x: 0,
    y: rect.top,
    left: 0,
    top: rect.top,
    width: 400,
    height: rect.height,
    right: 400,
    bottom: rect.top + rect.height,
    toJSON: () => ({}),
  };
  return vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(fullRect);
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: GlobalPropertySnapshot[] = [];

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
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

interface HarnessProps {
  readonly onStageChange: (index: number) => void;
}

function StageScrollHarness({ onStageChange }: HarnessProps) {
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);

  useStageScroll(stepRefs, trackRef, onStageChange);

  return (
    <div>
      <div ref={trackRef} data-testid="how-track" />
      {[0, 1, 2, 3].map((index) => (
        <button
          key={index}
          type="button"
          data-testid={`step-${index}`}
          ref={(el) => {
            stepRefs.current[index] = el;
          }}
        >
          Step {index}
        </button>
      ))}
    </div>
  );
}

function renderHarness(onStageChange: (index: number) => void, strict = false) {
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);

  act(() => {
    root?.render(
      strict ? (
        <StrictMode>
          <StageScrollHarness onStageChange={onStageChange} />
        </StrictMode>
      ) : (
        <StageScrollHarness onStageChange={onStageChange} />
      ),
    );
  });

  const track = host.querySelector<HTMLDivElement>('[data-testid="how-track"]')!;
  const steps = [0, 1, 2, 3].map(
    (index) => host!.querySelector<HTMLButtonElement>(`[data-testid="step-${index}"]`)!,
  );

  return { track, steps };
}

describe('computeStageProgress pure helper (#281 T006)', () => {
  it('computes progress relative to viewport center and clamps to [0, 1]', () => {
    const vh = 800; // center = 400
    const height = 1000;

    // Below viewport center -> clamped to +0
    expect(Object.is(computeStageProgress(600, height, vh), 0)).toBe(true);
    // At viewport center -> +0
    expect(Object.is(computeStageProgress(400, height, vh), 0)).toBe(true);
    // Quarter way -> 0.25
    expect(computeStageProgress(150, height, vh)).toBe(0.25);
    // Halfway -> 0.5
    expect(computeStageProgress(-100, height, vh)).toBe(0.5);
    // Bottom at viewport center -> 1
    expect(computeStageProgress(-600, height, vh)).toBe(1);
    // Scrolled past viewport center -> clamped to 1
    expect(computeStageProgress(-950, height, vh)).toBe(1);
  });

  it('returns null for non-positive height/viewportHeight or non-finite values', () => {
    expect(computeStageProgress(200, 0, 800)).toBeNull();
    expect(computeStageProgress(200, -500, 800)).toBeNull();
    expect(computeStageProgress(200, 500, 0)).toBeNull();
    expect(computeStageProgress(200, 500, -800)).toBeNull();
    expect(computeStageProgress(Number.NaN, 500, 800)).toBeNull();
    expect(computeStageProgress(200, Number.NaN, 800)).toBeNull();
    expect(computeStageProgress(200, 500, Number.NaN)).toBeNull();
    expect(computeStageProgress(Number.POSITIVE_INFINITY, 500, 800)).toBeNull();
    expect(computeStageProgress(200, Number.POSITIVE_INFINITY, 800)).toBeNull();
    expect(computeStageProgress(200, 500, Number.POSITIVE_INFINITY)).toBeNull();
    expect(computeStageProgress(-Number.MAX_VALUE, 1, Number.MAX_VALUE)).toBeNull();
  });
});

describe('useStageScroll hook (#281 T006)', () => {
  it('observes all 4 steps with central rootMargin, ignores non-intersecting entries, and selects the last intersecting stage', () => {
    const observerCtrl = installIntersectionObserverMock();
    installRafMock();
    const onStageChange = vi.fn();

    const { steps } = renderHarness(onStageChange);

    expect(observerCtrl.instances).toHaveLength(1);
    const activeObserver = observerCtrl.instances[0]!;
    expect(activeObserver.options?.rootMargin).toBe(computeStageRootMargin(window.innerHeight));
    expect(computeStageRootMargin(650)).toBe('-292px 0px -292px 0px');
    expect(computeStageRootMargin(0)).toBe('0px 0px 0px 0px');
    expect(computeStageRootMargin(Number.NaN)).toBe('0px 0px 0px 0px');
    expect(activeObserver.observedElements).toEqual(steps);

    // Initial observer batch with zero intersections -> no state change
    act(() => {
      activeObserver.triggerEntries(
        steps.map((target) => ({ target, isIntersecting: false })),
      );
    });
    expect(onStageChange).not.toHaveBeenCalled();

    // Initial batch where step 0 intersects and steps 1..3 do not -> selects 0
    act(() => {
      activeObserver.triggerEntries([
        { target: steps[0]!, isIntersecting: true },
        { target: steps[1]!, isIntersecting: false },
        { target: steps[2]!, isIntersecting: false },
        { target: steps[3]!, isIntersecting: false },
      ]);
    });
    expect(onStageChange).toHaveBeenCalledTimes(1);
    expect(onStageChange).toHaveBeenLastCalledWith(0);

    // Multiple intersecting entries in one batch -> takes the last intersecting entry
    act(() => {
      activeObserver.triggerEntries([
        { target: steps[1]!, isIntersecting: true },
        { target: steps[2]!, isIntersecting: true },
        { target: steps[3]!, isIntersecting: false },
      ]);
    });
    expect(onStageChange).toHaveBeenCalledTimes(2);
    expect(onStageChange).toHaveBeenLastCalledWith(2);

    // Leaving band without a new intersecting step -> preserves manual/previous selection
    act(() => {
      activeObserver.triggerEntries([{ target: steps[2]!, isIntersecting: false }]);
    });
    expect(onStageChange).toHaveBeenCalledTimes(2);
  });

  it('computes --how-progress on mount, coalesces scroll/resize into one rAF, skips height <= 0 and redundant writes', () => {
    installIntersectionObserverMock();
    const rafCtrl = installRafMock();
    const onStageChange = vi.fn();

    // Pre-mock prototype so initial mount sees non-zero track geometry (top = 150, height = 1000, vh = 800 -> 0.25)
    const protoBoundsSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({
        x: 0,
        y: 150,
        left: 0,
        top: 150,
        width: 400,
        height: 1000,
        right: 400,
        bottom: 1150,
        toJSON: () => ({}),
      });

    const { track } = renderHarness(onStageChange);
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('0.25');
    expect(rafCtrl.pendingCount()).toBe(0);

    protoBoundsSpy.mockRestore();

    const setPropertySpy = vi.spyOn(track.style, 'setProperty');
    mockElementBounds(track, { top: -100, height: 1000 }); // -> 0.5

    // Burst of scroll events schedules exactly 1 rAF
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      rafCtrl.flushNext(16);
    });
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('0.5');
    expect(setPropertySpy).toHaveBeenCalledTimes(1);

    // Identical geometry on scroll skips redundant setProperty write
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(32);
    });
    expect(setPropertySpy).toHaveBeenCalledTimes(1);

    // Resize updates progress (vh = 400 -> center 200; (200 - (-100)) / 1000 = 0.3)
    setViewportHeight(400);
    act(() => {
      window.dispatchEvent(new Event('resize'));
      rafCtrl.flushNext(48);
    });
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('0.3');

    // Degenerate height <= 0 is skipped without overwriting
    mockElementBounds(track, { top: 0, height: 0 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(64);
    });
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('0.3');
  });

  it('cleans up observer, passive listeners, pending rAF, and --how-progress on StrictMode remount and unmount, and degrades safely without IntersectionObserver', () => {
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();
    const winRemoveSpy = vi.spyOn(window, 'removeEventListener');
    const onStageChange = vi.fn();

    const { track } = renderHarness(onStageChange, true);
    mockElementBounds(track, { top: -100, height: 1000 });

    // StrictMode ran mount -> cleanup -> remount: first observer disconnected, second active
    expect(observerCtrl.instances).toHaveLength(2);
    expect(observerCtrl.instances[0]!.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(observerCtrl.instances[1]!.disconnectSpy).not.toHaveBeenCalled();

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(16);
    });
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('0.5');

    // Leave a pending rAF right before unmount
    mockElementBounds(track, { top: -600, height: 1000 });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    winRemoveSpy.mockClear();
    rafCtrl.cancelSpy.mockClear();

    act(() => {
      root?.unmount();
      root = null;
    });

    expect(observerCtrl.instances[1]!.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('');
    expect(track.getAttribute('style')).toBeNull();
    expect(winRemoveSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(winRemoveSpy).toHaveBeenCalledWith('resize', expect.any(Function));

    // Degrades without throwing when IntersectionObserver or refs are absent
    Reflect.deleteProperty(window, 'IntersectionObserver');
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');

    function EmptyRefsHarness() {
      const emptySteps = createRef<readonly (HTMLElement | null)[]>();
      const emptyTrack = createRef<HTMLElement>();
      useStageScroll(emptySteps, emptyTrack, onStageChange);
      return <div />;
    }

    const fallbackHost = document.createElement('div');
    const fallbackRoot = createRoot(fallbackHost);
    expect(() => {
      act(() => {
        fallbackRoot.render(<EmptyRefsHarness />);
      });
      act(() => {
        fallbackRoot.unmount();
      });
    }).not.toThrow();
  });
});
