import { useEffect, useRef, type RefObject } from 'react';
import { HERO_TILT_MAX_DEG, normalizePointerAxis } from '../lib/parallax';

export const HERO_TILT_MEDIA_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
export { HERO_TILT_MAX_DEG };
export const HERO_DEVICE_TILT_MAX_DEG = 30;
export const HERO_MOBILE_SCROLL_COOLDOWN_MS = 180;

export interface HeroTiltAngles {
  tiltXDeg: number;
  tiltYDeg: number;
}

export interface HeroOrientationReading {
  readonly gamma?: number | null;
  readonly beta?: number | null;
}

export interface HeroTiltController extends HeroTiltAngles {
  hasPointer: boolean;
  hasOrientation: boolean;
  touchScrollSuppressed: boolean;
  lastMobileScrollAt: number;
  startTouch: () => void;
  updateFromCursor: (
    clientX: number,
    clientY: number,
    left: number,
    top: number,
    width: number,
    height: number,
    isTouch?: boolean,
  ) => boolean;
  updateFromOrientation: (
    event: HeroOrientationReading | null | undefined,
    nowMs?: number,
  ) => boolean;
  suppressOnMobileScroll: (nowMs?: number) => void;
  releasePointer: (isTouchEnded?: boolean) => void;
  reset: () => void;
}

function clampUnit(value: number): number {
  if (value <= -1) return -1;
  if (value >= 1) return 1;
  return value === 0 ? 0 : value;
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

function wrapAngleDeltaDeg(delta: number): number {
  let wrapped = delta % 360;
  if (wrapped > 180) {
    wrapped -= 360;
  } else if (wrapped < -180) {
    wrapped += 360;
  }
  return wrapped === 0 ? 0 : wrapped;
}

export function computeHeroCursorTilt(
  clientX: number,
  clientY: number,
  left: number,
  top: number,
  width: number,
  height: number,
  out: HeroTiltAngles,
): boolean {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(clientY) ||
    !Number.isFinite(left) ||
    !Number.isFinite(top) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return false;
  }

  const nx = normalizePointerAxis(clientX, left, width);
  const ny = normalizePointerAxis(clientY, top, height);
  out.tiltXDeg = normalizeZero(nx * HERO_TILT_MAX_DEG);
  out.tiltYDeg = normalizeZero(ny * HERO_TILT_MAX_DEG);
  return true;
}

export function computeHeroOrientationTilt(
  gamma: number | null | undefined,
  beta: number | null | undefined,
  out: HeroTiltAngles,
): boolean {
  if (
    typeof gamma !== 'number' ||
    typeof beta !== 'number' ||
    !Number.isFinite(gamma) ||
    !Number.isFinite(beta)
  ) {
    return false;
  }

  const nx = clampUnit(gamma / HERO_DEVICE_TILT_MAX_DEG);
  const ny = clampUnit(beta / HERO_DEVICE_TILT_MAX_DEG);
  out.tiltXDeg = normalizeZero(nx * HERO_TILT_MAX_DEG);
  out.tiltYDeg = normalizeZero(ny * HERO_TILT_MAX_DEG);
  return true;
}

export function createHeroTiltController(): HeroTiltController {
  let baseGamma: number | null = null;
  let baseBeta: number | null = null;

  const controller: HeroTiltController = {
    tiltXDeg: 0,
    tiltYDeg: 0,
    hasPointer: false,
    hasOrientation: false,
    touchScrollSuppressed: false,
    lastMobileScrollAt: -Infinity,

    startTouch() {
      controller.hasPointer = true;
      controller.hasOrientation = false;
      controller.touchScrollSuppressed = false;
    },

    updateFromCursor(
      clientX: number,
      clientY: number,
      left: number,
      top: number,
      width: number,
      height: number,
      isTouch = false,
    ): boolean {
      if (isTouch) {
        controller.hasPointer = true;
        if (controller.touchScrollSuppressed) {
          controller.tiltXDeg = 0;
          controller.tiltYDeg = 0;
          return false;
        }
      } else {
        controller.hasPointer = true;
        controller.touchScrollSuppressed = false;
      }

      if (!computeHeroCursorTilt(clientX, clientY, left, top, width, height, controller)) {
        controller.tiltXDeg = 0;
        controller.tiltYDeg = 0;
        return false;
      }

      controller.hasOrientation = false;
      return true;
    },

    updateFromOrientation(
      event: HeroOrientationReading | null | undefined,
      nowMs?: number,
    ): boolean {
      if (!event || typeof event !== 'object') {
        return false;
      }
      if (controller.hasPointer) {
        return false;
      }
      if (typeof nowMs === 'number' && Number.isFinite(nowMs)) {
        const elapsedSinceScroll = nowMs - controller.lastMobileScrollAt;
        if (elapsedSinceScroll >= 0 && elapsedSinceScroll < HERO_MOBILE_SCROLL_COOLDOWN_MS) {
          return false;
        }
      }

      const { gamma, beta } = event;
      if (
        typeof gamma !== 'number' ||
        typeof beta !== 'number' ||
        !Number.isFinite(gamma) ||
        !Number.isFinite(beta)
      ) {
        return false;
      }

      if (baseGamma === null || baseBeta === null) {
        baseGamma = gamma;
        baseBeta = beta;
      }

      const deltaGamma = wrapAngleDeltaDeg(gamma - baseGamma);
      const deltaBeta = wrapAngleDeltaDeg(beta - baseBeta);

      if (!computeHeroOrientationTilt(deltaGamma, deltaBeta, controller)) {
        return false;
      }

      controller.hasOrientation = true;
      return true;
    },

    suppressOnMobileScroll(nowMs?: number) {
      controller.tiltXDeg = 0;
      controller.tiltYDeg = 0;
      controller.hasOrientation = false;
      controller.touchScrollSuppressed = true;
      if (typeof nowMs === 'number' && Number.isFinite(nowMs)) {
        controller.lastMobileScrollAt = nowMs;
      }
    },

    releasePointer(isTouchEnded = false) {
      controller.hasPointer = false;
      controller.hasOrientation = false;
      controller.tiltXDeg = 0;
      controller.tiltYDeg = 0;
      if (isTouchEnded) {
        controller.touchScrollSuppressed = false;
      }
    },

    reset() {
      controller.tiltXDeg = 0;
      controller.tiltYDeg = 0;
      controller.hasPointer = false;
      controller.hasOrientation = false;
      controller.touchScrollSuppressed = false;
      controller.lastMobileScrollAt = -Infinity;
      baseGamma = null;
      baseBeta = null;
    },
  };

  return controller;
}

export function useHeroTiltController(): HeroTiltController {
  const controllerRef = useRef<HeroTiltController | null>(null);
  if (controllerRef.current === null) {
    controllerRef.current = createHeroTiltController();
  }
  return controllerRef.current;
}

export function useHeroTilt(
  areaRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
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

    const mediaQuery = window.matchMedia(HERO_TILT_MEDIA_QUERY);
    const angles: HeroTiltAngles = { tiltXDeg: 0, tiltYDeg: 0 };
    let observer: IntersectionObserver | null = null;
    let frame: number | null = null;
    let pointerX = 0;
    let pointerY = 0;

    const reset = () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
      target.style.removeProperty('--hero-tilt-x');
      target.style.removeProperty('--hero-tilt-y');
    };

    const detach = () => {
      area.removeEventListener('mousemove', handleMouseMove);
      area.removeEventListener('mouseleave', reset);
      reset();
    };

    const handleMouseMove = (event: MouseEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame !== null) return;

      frame = window.requestAnimationFrame(() => {
        frame = null;
        const bounds = area.getBoundingClientRect();
        if (
          !computeHeroCursorTilt(
            pointerX,
            pointerY,
            bounds.left,
            bounds.top,
            bounds.width,
            bounds.height,
            angles,
          )
        ) {
          return;
        }

        target.style.setProperty('--hero-tilt-y', `${angles.tiltXDeg}deg`);
        target.style.setProperty(
          '--hero-tilt-x',
          `${angles.tiltYDeg === 0 ? 0 : -angles.tiltYDeg}deg`,
        );
      });
    };

    const observeArea = () => {
      observer?.disconnect();
      observer = null;
      detach();

      if (!mediaQuery.matches) return;

      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) {
          detach();
          return;
        }

        area.addEventListener('mousemove', handleMouseMove, { passive: true });
        area.addEventListener('mouseleave', reset);
      });
      observer.observe(area);
    };

    mediaQuery.addEventListener('change', observeArea);
    observeArea();

    return () => {
      mediaQuery.removeEventListener('change', observeArea);
      observer?.disconnect();
      observer = null;
      detach();
    };
  }, [areaRef, targetRef]);
}
