import { useEffect } from 'react';

export const SECTION_FADE_PRETRIGGER_PX = 80;
export const SECTION_FADE_ROOT_MARGIN = `0px 0px ${SECTION_FADE_PRETRIGGER_PX}px 0px`;

const PASSIVE_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true };

function isInOrAboveViewport(
  el: HTMLElement,
  pretriggerPx: number = SECTION_FADE_PRETRIGGER_PX,
): boolean {
  const viewportHeight = window.innerHeight;
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return true;
  }

  return el.getBoundingClientRect().top <= viewportHeight + pretriggerPx;
}

function resolveHashTargetSection(rawHash: string): HTMLElement | null {
  if (!rawHash || !rawHash.startsWith('#') || rawHash.length <= 1) {
    return null;
  }

  let targetId: string;
  try {
    targetId = decodeURIComponent(rawHash.slice(1));
  } catch {
    targetId = rawHash.slice(1);
  }

  if (!targetId) {
    return null;
  }

  const target = document.getElementById(targetId);
  if (!target) {
    return null;
  }

  return target.closest<HTMLElement>('.section-fade');
}

export function useSectionFade(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    const fadeElements = Array.from(document.querySelectorAll<HTMLElement>('.section-fade'));
    if (fadeElements.length === 0) {
      return;
    }

    const pending = new Set<HTMLElement>();
    let frameId: number | null = null;
    let isCleanedUp = false;

    const cancelPendingFrame = (): void => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target instanceof HTMLElement) {
            revealElement(entry.target);
          }
        }
      },
      {
        threshold: 0,
        rootMargin: SECTION_FADE_ROOT_MARGIN,
      },
    );

    const revealPendingInOrAboveViewport = (): void => {
      for (const el of Array.from(pending)) {
        if (isInOrAboveViewport(el)) {
          revealElement(el);
        }
      }
    };

    const scheduleRevealCheck = (): void => {
      if (isCleanedUp || pending.size === 0 || frameId !== null) {
        return;
      }

      if (typeof window.requestAnimationFrame === 'function') {
        frameId = window.requestAnimationFrame(() => {
          frameId = null;
          revealPendingInOrAboveViewport();
        });
      } else {
        revealPendingInOrAboveViewport();
      }
    };

    const revealHashTarget = (rawHash: string): void => {
      const targetSection = resolveHashTargetSection(rawHash);
      if (targetSection && pending.has(targetSection)) {
        revealElement(targetSection);
      }
      scheduleRevealCheck();
    };

    const handleHashChange = (): void => {
      revealHashTarget(window.location.hash);
    };

    const handleAnchorClick = (event: MouseEvent): void => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) {
        return;
      }
      const href = anchor.getAttribute('href');
      if (!href) {
        return;
      }
      const hashIndex = href.indexOf('#');
      if (hashIndex === -1) {
        return;
      }
      const prefix = href.slice(0, hashIndex);
      if (prefix !== '' && prefix !== window.location.pathname) {
        return;
      }
      revealHashTarget(href.slice(hashIndex));
    };

    const cleanup = (): void => {
      if (isCleanedUp) {
        return;
      }
      isCleanedUp = true;
      cancelPendingFrame();
      observer.disconnect();
      window.removeEventListener('scroll', scheduleRevealCheck);
      window.removeEventListener('scrollend', revealPendingInOrAboveViewport);
      window.removeEventListener('resize', scheduleRevealCheck);
      window.removeEventListener('hashchange', handleHashChange);
      document.removeEventListener('click', handleAnchorClick);
    };

    function revealElement(el: HTMLElement): void {
      el.classList.add('is-visible');
      observer.unobserve(el);
      pending.delete(el);
      if (pending.size === 0) {
        cleanup();
      }
    }

    const initialHashSection = resolveHashTargetSection(window.location.hash);

    for (const el of fadeElements) {
      el.classList.add('will-animate');
      if (
        el.classList.contains('is-visible') ||
        el === initialHashSection ||
        isInOrAboveViewport(el)
      ) {
        el.classList.add('is-visible');
      } else {
        pending.add(el);
        observer.observe(el);
      }
    }

    if (pending.size === 0) {
      cleanup();
      return;
    }

    window.addEventListener('scroll', scheduleRevealCheck, PASSIVE_LISTENER_OPTIONS);
    window.addEventListener('scrollend', revealPendingInOrAboveViewport, PASSIVE_LISTENER_OPTIONS);
    window.addEventListener('resize', scheduleRevealCheck, PASSIVE_LISTENER_OPTIONS);
    window.addEventListener('hashchange', handleHashChange);
    document.addEventListener('click', handleAnchorClick, PASSIVE_LISTENER_OPTIONS);

    return cleanup;
  }, []);
}
