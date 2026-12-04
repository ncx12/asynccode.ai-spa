import { useEffect, useRef, type RefObject } from 'react';

export const HOW_PROGRESS_CSS_VAR = '--how-progress';

const PASSIVE_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true };

export function computeStageRootMargin(viewportHeight: number): string {
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return '0px 0px 0px 0px';
  }
  const marginPx = Math.floor(viewportHeight * 0.45);
  return `-${marginPx}px 0px -${marginPx}px 0px`;
}

export function computeStageProgress(
  top: number,
  height: number,
  viewportHeight: number,
): number | null {
  if (
    !Number.isFinite(top) ||
    !Number.isFinite(height) ||
    height <= 0 ||
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0
  ) {
    return null;
  }

  const rawProgress = (viewportHeight / 2 - top) / height;
  if (!Number.isFinite(rawProgress)) {
    return null;
  }

  const clamped = Math.max(0, Math.min(1, rawProgress));
  return clamped === 0 ? 0 : clamped;
}

export function useStageScroll(
  stepRefs: RefObject<readonly (HTMLElement | null)[] | null>,
  trackRef: RefObject<HTMLElement | null>,
  onStageChange: (index: number) => void,
): void {
  const onStageChangeRef = useRef(onStageChange);

  useEffect(() => {
    onStageChangeRef.current = onStageChange;
  }, [onStageChange]);

  useEffect(() => {
    const track = trackRef.current;
    const steps = stepRefs.current;

    let observer: IntersectionObserver | null = null;
    let frameId: number | null = null;
    let isScrollListenerAttached = false;
    let isResizeListenerAttached = false;
    let lastAppliedValue: string | null = null;
    let lastObserverMargin: string | null = null;

    const clearProperty = (): void => {
      if (!track) {
        return;
      }
      if (
        lastAppliedValue !== null ||
        track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR) !== ''
      ) {
        track.style.removeProperty(HOW_PROGRESS_CSS_VAR);
        if (track.getAttribute('style') === '') {
          track.removeAttribute('style');
        }
        lastAppliedValue = null;
      }
    };

    const cancelFrame = (): void => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const applyProgress = (): void => {
      if (!track) {
        return;
      }
      const bounds = track.getBoundingClientRect();
      const progress = computeStageProgress(bounds.top, bounds.height, window.innerHeight);
      if (progress === null) {
        return;
      }

      const nextValue = String(progress);
      if (nextValue !== lastAppliedValue) {
        track.style.setProperty(HOW_PROGRESS_CSS_VAR, nextValue);
        lastAppliedValue = nextValue;
      }
    };

    const updateFrame = (): void => {
      frameId = null;
      applyProgress();
    };

    const scheduleUpdate = (): void => {
      if (frameId !== null) {
        return;
      }
      if (typeof window.requestAnimationFrame === 'function') {
        frameId = window.requestAnimationFrame(updateFrame);
      } else {
        applyProgress();
      }
    };

    const indexByElement = new Map<Element, number>();
    if (steps && typeof window.IntersectionObserver === 'function') {
      steps.forEach((stepElement, index) => {
        if (stepElement) {
          indexByElement.set(stepElement, index);
        }
      });
    }

    const setupObserver = (): void => {
      if (indexByElement.size === 0) {
        return;
      }
      const nextMargin = computeStageRootMargin(window.innerHeight);
      if (observer && nextMargin === lastObserverMargin) {
        return;
      }

      observer?.disconnect();
      lastObserverMargin = nextMargin;
      observer = new IntersectionObserver(
        (entries) => {
          let nextIndex: number | null = null;
          for (let i = entries.length - 1; i >= 0; i -= 1) {
            const entry = entries[i];
            if (entry?.isIntersecting) {
              const mappedIndex = indexByElement.get(entry.target);
              if (mappedIndex !== undefined) {
                nextIndex = mappedIndex;
                break;
              }
            }
          }

          if (nextIndex !== null) {
            onStageChangeRef.current(nextIndex);
          }
        },
        { rootMargin: nextMargin },
      );

      for (const stepElement of indexByElement.keys()) {
        observer.observe(stepElement);
      }
    };

    const handleResize = (): void => {
      if (track) {
        scheduleUpdate();
      }
      setupObserver();
    };

    if (track) {
      window.addEventListener('scroll', scheduleUpdate, PASSIVE_LISTENER_OPTIONS);
      isScrollListenerAttached = true;
      applyProgress();
    }

    if (indexByElement.size > 0) {
      setupObserver();
    }

    if (track || indexByElement.size > 0) {
      window.addEventListener('resize', handleResize, PASSIVE_LISTENER_OPTIONS);
      isResizeListenerAttached = true;
    }

    return () => {
      observer?.disconnect();
      observer = null;
      if (isScrollListenerAttached) {
        window.removeEventListener('scroll', scheduleUpdate);
        isScrollListenerAttached = false;
      }
      if (isResizeListenerAttached) {
        window.removeEventListener('resize', handleResize);
        isResizeListenerAttached = false;
      }
      cancelFrame();
      clearProperty();
    };
  }, [stepRefs, trackRef]);
}
