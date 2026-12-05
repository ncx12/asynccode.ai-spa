import { useEffect, type RefObject } from 'react';

export const SCROLL_PARALLAX_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)';
export const SCROLL_PARALLAX_CSS_VAR = '--scroll-parallax-y';

const PASSIVE_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true };

export function computeScrollParallaxOffset(
  top: number,
  height: number,
  viewportHeight: number,
  maxOffsetPx: number,
): number | null {
  if (
    !Number.isFinite(top) ||
    !Number.isFinite(height) ||
    height <= 0 ||
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0 ||
    !Number.isFinite(maxOffsetPx) ||
    maxOffsetPx <= 0
  ) {
    return null;
  }

  const totalTravel = viewportHeight + height;
  if (!Number.isFinite(totalTravel) || totalTravel <= 0) {
    return null;
  }

  const rawProgress = (viewportHeight - top) / totalTravel;
  const progress = Math.max(0, Math.min(1, rawProgress));
  const offset = (2 * progress - 1) * maxOffsetPx;
  return offset === 0 ? 0 : offset;
}

export function useScrollParallax(
  sectionRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  maxOffsetPx: number,
  { onlyWhileVisible = false }: { onlyWhileVisible?: boolean } = {},
): void {
  useEffect(() => {
    const section = sectionRef.current;
    const target = targetRef.current;

    if (
      !section ||
      !target ||
      !Number.isFinite(maxOffsetPx) ||
      maxOffsetPx <= 0 ||
      typeof window.matchMedia !== 'function' ||
      typeof window.IntersectionObserver !== 'function'
    ) {
      return;
    }

    const motionQuery = window.matchMedia(SCROLL_PARALLAX_MEDIA_QUERY);
    let observer: IntersectionObserver | null = null;
    let frameId: number | null = null;
    let isIntersecting = false;
    let areWindowListenersAttached = false;
    let lastAppliedValue: string | null = null;

    const clearProperty = (): void => {
      if (
        lastAppliedValue !== null ||
        target.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR) !== ''
      ) {
        target.style.removeProperty(SCROLL_PARALLAX_CSS_VAR);
        lastAppliedValue = null;
      }
    };

    const cancelFrame = (): void => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const updateFrame = (): void => {
      frameId = null;
      const bounds = section.getBoundingClientRect();
      const offset = computeScrollParallaxOffset(
        bounds.top,
        bounds.height,
        window.innerHeight,
        maxOffsetPx,
      );

      if (offset === null) {
        return;
      }

      const nextValue = `${offset}px`;
      if (nextValue !== lastAppliedValue) {
        target.style.setProperty(SCROLL_PARALLAX_CSS_VAR, nextValue);
        lastAppliedValue = nextValue;
      }
    };

    const scheduleUpdate = (): void => {
      if (frameId !== null) {
        return;
      }
      frameId = window.requestAnimationFrame(updateFrame);
    };

    const attachWindowListeners = (): void => {
      if (areWindowListenersAttached) {
        return;
      }
      window.addEventListener('scroll', scheduleUpdate, PASSIVE_LISTENER_OPTIONS);
      window.addEventListener('resize', scheduleUpdate, PASSIVE_LISTENER_OPTIONS);
      areWindowListenersAttached = true;
    };

    const detachWindowListeners = (): void => {
      if (!areWindowListenersAttached) {
        return;
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      areWindowListenersAttached = false;
    };

    const teardownActiveTracking = (): void => {
      observer?.disconnect();
      observer = null;
      isIntersecting = false;
      detachWindowListeners();
      cancelFrame();
      clearProperty();
    };

    const syncMotionState = (): void => {
      teardownActiveTracking();

      if (!motionQuery.matches) {
        return;
      }

      observer = new IntersectionObserver((entries, source) => {
        const latestEntry = entries[entries.length - 1];
        if (source !== observer || !latestEntry) {
          return;
        }
        const nowIntersecting = Boolean(latestEntry.isIntersecting);
        if (nowIntersecting === isIntersecting) {
          return;
        }

        isIntersecting = nowIntersecting;
        if (onlyWhileVisible) {
          if (!isIntersecting) {
            detachWindowListeners();
            cancelFrame();
            return;
          }
          attachWindowListeners();
        }
        scheduleUpdate();
      });

      observer.observe(section);
      if (!onlyWhileVisible) {
        attachWindowListeners();
      }
    };

    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', syncMotionState);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(syncMotionState);
    }
    syncMotionState();

    return () => {
      if (typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', syncMotionState);
      } else if (typeof motionQuery.removeListener === 'function') {
        motionQuery.removeListener(syncMotionState);
      }
      teardownActiveTracking();
    };
  }, [sectionRef, targetRef, maxOffsetPx, onlyWhileVisible]);
}
