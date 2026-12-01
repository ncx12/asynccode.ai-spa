import { useEffect, type RefObject } from 'react';
import {
  PARALLAX_MAX_OFFSET_PX,
  TOUCH_MOUSE_GUARD_MS,
  normalizePointerAxis,
  parallaxSmoothingAlpha,
} from '../lib/parallax';

export const POINTER_PARALLAX_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)';

const PARALLAX_STOP_EPSILON_PX = 0.05;
const PARALLAX_INITIAL_DT_MS = 1000 / 60;
const PARALLAX_MAX_DT_MS = 100;
const PASSIVE_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true };

export function usePointerParallax(
  areaRef: RefObject<HTMLElement>,
  targetRef: RefObject<HTMLElement>,
): void {
  useEffect(() => {
    const area = areaRef.current;
    const target = targetRef.current;

    if (
      !area ||
      !target ||
      typeof window.matchMedia !== 'function' ||
      typeof window.IntersectionObserver !== 'function'
    ) {
      return;
    }

    const motionQuery = window.matchMedia(POINTER_PARALLAX_MEDIA_QUERY);
    let observer: IntersectionObserver | null = null;
    let frameId: number | null = null;
    let lastTimestamp: number | null = null;
    let isIntersecting = false;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    let pointerX = 0;
    let pointerY = 0;
    let pointerDirty = false;
    let isTouching = false;
    let lastTouchAt = -Infinity;

    const clearStyleProperties = (): void => {
      target.style.removeProperty('--parallax-x');
      target.style.removeProperty('--parallax-y');
    };

    const writeStyleProperties = (x: number, y: number): void => {
      const normalizedX = x === 0 ? 0 : x;
      const normalizedY = y === 0 ? 0 : y;
      target.style.setProperty('--parallax-x', `${normalizedX}px`);
      target.style.setProperty('--parallax-y', `${normalizedY}px`);
    };

    const cancelLoop = (): void => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      lastTimestamp = null;
    };

    const hasPendingWork = (): boolean =>
      pointerDirty || currentX !== targetX || currentY !== targetY;

    const tick = (timestamp: number): void => {
      frameId = null;

      if (!isIntersecting || document.hidden) {
        lastTimestamp = null;
        return;
      }

      if (pointerDirty) {
        pointerDirty = false;
        const bounds = area.getBoundingClientRect();
        if (bounds.width > 0 && bounds.height > 0) {
          const nx = normalizePointerAxis(pointerX, bounds.left, bounds.width);
          const ny = normalizePointerAxis(pointerY, bounds.top, bounds.height);
          targetX = nx * PARALLAX_MAX_OFFSET_PX;
          targetY = ny * PARALLAX_MAX_OFFSET_PX;
        } else {
          targetX = 0;
          targetY = 0;
        }
      }

      let dtMs = PARALLAX_INITIAL_DT_MS;
      if (lastTimestamp !== null && Number.isFinite(timestamp) && timestamp > lastTimestamp) {
        dtMs = Math.min(timestamp - lastTimestamp, PARALLAX_MAX_DT_MS);
      }
      if (Number.isFinite(timestamp)) {
        lastTimestamp = timestamp;
      }

      const alpha = parallaxSmoothingAlpha(dtMs);
      currentX += (targetX - currentX) * alpha;
      currentY += (targetY - currentY) * alpha;

      if (
        Math.abs(targetX - currentX) < PARALLAX_STOP_EPSILON_PX &&
        Math.abs(targetY - currentY) < PARALLAX_STOP_EPSILON_PX
      ) {
        currentX = targetX === 0 ? 0 : targetX;
        currentY = targetY === 0 ? 0 : targetY;
        lastTimestamp = null;

        if (currentX === 0 && currentY === 0) {
          clearStyleProperties();
        } else {
          writeStyleProperties(currentX, currentY);
        }
        return;
      }

      writeStyleProperties(currentX, currentY);
      frameId = window.requestAnimationFrame(tick);
    };

    const scheduleFrame = (): void => {
      if (!isIntersecting || document.hidden || frameId !== null || !hasPendingWork()) {
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    };

    const releasePointerTarget = (): void => {
      pointerDirty = false;
      pointerX = 0;
      pointerY = 0;
      targetX = 0;
      targetY = 0;

      if (currentX === 0 && currentY === 0) {
        cancelLoop();
        clearStyleProperties();
        return;
      }

      scheduleFrame();
    };

    const applyTouchPoint = (touch: Touch): void => {
      if (!Number.isFinite(touch.clientX) || !Number.isFinite(touch.clientY)) {
        return;
      }
      isTouching = true;
      pointerX = touch.clientX;
      pointerY = touch.clientY;
      pointerDirty = true;
      scheduleFrame();
    };

    const handleMouseMove = (event: MouseEvent): void => {
      if (isTouching || event.timeStamp - lastTouchAt < TOUCH_MOUSE_GUARD_MS) {
        return;
      }
      if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) {
        return;
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerDirty = true;
      scheduleFrame();
    };

    const handleMouseLeave = (event: MouseEvent): void => {
      if (isTouching || event.timeStamp - lastTouchAt < TOUCH_MOUSE_GUARD_MS) {
        return;
      }
      releasePointerTarget();
    };

    const handleTouchStart = (event: TouchEvent): void => {
      if (Number.isFinite(event.timeStamp)) {
        lastTouchAt = event.timeStamp;
      }
      const touch = event.touches?.[0];
      if (!touch) return;
      applyTouchPoint(touch);
    };

    const handleTouchMove = (event: TouchEvent): void => {
      if (Number.isFinite(event.timeStamp)) {
        lastTouchAt = event.timeStamp;
      }
      const touch = event.touches?.[0];
      if (!touch) return;
      applyTouchPoint(touch);
    };

    const handleTouchEnd = (event: TouchEvent): void => {
      if (Number.isFinite(event.timeStamp)) {
        lastTouchAt = event.timeStamp;
      }
      const remainingTouch = event.touches?.[0];
      if (
        remainingTouch &&
        event.touches.length > 0 &&
        Number.isFinite(remainingTouch.clientX) &&
        Number.isFinite(remainingTouch.clientY)
      ) {
        applyTouchPoint(remainingTouch);
        return;
      }
      isTouching = false;
      releasePointerTarget();
    };

    const handleTouchCancel = (event: TouchEvent): void => {
      if (Number.isFinite(event.timeStamp)) {
        lastTouchAt = event.timeStamp;
      }
      isTouching = false;
      releasePointerTarget();
    };

    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        cancelLoop();
      } else {
        scheduleFrame();
      }
    };

    const attachSectionListeners = (): void => {
      area.addEventListener('mousemove', handleMouseMove, PASSIVE_LISTENER_OPTIONS);
      area.addEventListener('mouseleave', handleMouseLeave, PASSIVE_LISTENER_OPTIONS);
      area.addEventListener('touchstart', handleTouchStart, PASSIVE_LISTENER_OPTIONS);
      area.addEventListener('touchmove', handleTouchMove, PASSIVE_LISTENER_OPTIONS);
      area.addEventListener('touchend', handleTouchEnd, PASSIVE_LISTENER_OPTIONS);
      area.addEventListener('touchcancel', handleTouchCancel, PASSIVE_LISTENER_OPTIONS);
      document.addEventListener('visibilitychange', handleVisibilityChange);
    };

    const detachSectionListeners = (): void => {
      area.removeEventListener('mousemove', handleMouseMove);
      area.removeEventListener('mouseleave', handleMouseLeave);
      area.removeEventListener('touchstart', handleTouchStart);
      area.removeEventListener('touchmove', handleTouchMove);
      area.removeEventListener('touchend', handleTouchEnd);
      area.removeEventListener('touchcancel', handleTouchCancel);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };

    const resetSectionState = (): void => {
      if (isIntersecting) {
        detachSectionListeners();
        isIntersecting = false;
      }
      cancelLoop();
      clearStyleProperties();
      currentX = 0;
      currentY = 0;
      targetX = 0;
      targetY = 0;
      pointerX = 0;
      pointerY = 0;
      pointerDirty = false;
      isTouching = false;
      lastTouchAt = -Infinity;
    };

    const syncMotionState = (): void => {
      observer?.disconnect();
      observer = null;
      resetSectionState();

      if (!motionQuery.matches) {
        return;
      }

      observer = new IntersectionObserver((entries) => {
        const latestEntry = entries[entries.length - 1];
        const nowIntersecting = Boolean(latestEntry?.isIntersecting);
        if (nowIntersecting === isIntersecting) {
          return;
        }

        if (!nowIntersecting) {
          resetSectionState();
          return;
        }

        isIntersecting = true;
        attachSectionListeners();
      });

      observer.observe(area);
    };

    motionQuery.addEventListener('change', syncMotionState);
    syncMotionState();

    return () => {
      motionQuery.removeEventListener('change', syncMotionState);
      observer?.disconnect();
      observer = null;
      resetSectionState();
    };
  }, [areaRef, targetRef]);
}
