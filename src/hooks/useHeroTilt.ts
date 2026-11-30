import { useEffect, type RefObject } from 'react';

export const HERO_TILT_MEDIA_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
export const HERO_TILT_MAX_DEG = 3;

export function useHeroTilt(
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

    const mediaQuery = window.matchMedia(HERO_TILT_MEDIA_QUERY);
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
        if (bounds.width <= 0 || bounds.height <= 0) return;

        const nx = Math.max(-1, Math.min(1, ((pointerX - bounds.left) / bounds.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((pointerY - bounds.top) / bounds.height) * 2 - 1));
        target.style.setProperty('--hero-tilt-y', `${nx * HERO_TILT_MAX_DEG}deg`);
        target.style.setProperty('--hero-tilt-x', `${-ny * HERO_TILT_MAX_DEG}deg`);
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
