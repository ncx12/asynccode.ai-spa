import { useEffect, type RefObject } from 'react';
import { normalizePointerAxis } from '../lib/parallax';

export const PRICING_GLOW_MEDIA_QUERY =
  '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
export const PRICING_GLOW_X_CSS_VAR = '--pricing-glow-x';
export const PRICING_GLOW_Y_CSS_VAR = '--pricing-glow-y';

const PRICING_CARD_SELECTOR = '.pricing-card';
const PASSIVE_LISTENER_OPTIONS: AddEventListenerOptions = { passive: true };

export interface PricingGlowPosition {
  readonly x: string;
  readonly y: string;
}

export interface PricingGlowRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export function computePricingGlowPosition(
  clientX: number,
  clientY: number,
  rect: PricingGlowRect,
): PricingGlowPosition {
  const normX = normalizePointerAxis(clientX, rect.left, rect.width);
  const normY = normalizePointerAxis(clientY, rect.top, rect.height);
  const percentX = ((normX + 1) / 2) * 100;
  const percentY = ((normY + 1) / 2) * 100;

  return {
    x: `${percentX.toFixed(2)}%`,
    y: `${percentY.toFixed(2)}%`,
  };
}

function clearCardGlow(card: HTMLElement | null): void {
  if (!card) {
    return;
  }
  card.style.removeProperty(PRICING_GLOW_X_CSS_VAR);
  card.style.removeProperty(PRICING_GLOW_Y_CSS_VAR);
  if (card.style.cssText.trim() === '') {
    card.removeAttribute('style');
  }
}

export function usePricingGlow(gridRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const grid = gridRef.current;

    if (
      !grid ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      typeof window.requestAnimationFrame !== 'function' ||
      typeof window.cancelAnimationFrame !== 'function'
    ) {
      return;
    }

    const glowQuery = window.matchMedia(PRICING_GLOW_MEDIA_QUERY);
    if (!glowQuery) {
      return;
    }
    let activeCard: HTMLElement | null = null;
    let pendingCard: HTMLElement | null = null;
    let pendingClientX = 0;
    let pendingClientY = 0;
    let frameId: number | null = null;
    let areListenersAttached = false;

    const cancelPendingFrame = (): void => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
      pendingCard = null;
    };

    const resetActiveCard = (): void => {
      cancelPendingFrame();
      clearCardGlow(activeCard);
      activeCard = null;
    };

    const flushGlowUpdate = (): void => {
      frameId = null;
      const targetCard = pendingCard;
      pendingCard = null;

      if (!targetCard || !grid.contains(targetCard)) {
        return;
      }

      if (activeCard && activeCard !== targetCard) {
        clearCardGlow(activeCard);
      }
      activeCard = targetCard;

      const position = computePricingGlowPosition(
        pendingClientX,
        pendingClientY,
        targetCard.getBoundingClientRect(),
      );
      targetCard.style.setProperty(PRICING_GLOW_X_CSS_VAR, position.x);
      targetCard.style.setProperty(PRICING_GLOW_Y_CSS_VAR, position.y);
    };

    const handlePointerMove = (event: PointerEvent): void => {
      if (event.pointerType !== 'mouse') {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest<HTMLElement>(PRICING_CARD_SELECTOR) ?? null;

      if (!card || !grid.contains(card)) {
        resetActiveCard();
        return;
      }

      if (activeCard && activeCard !== card) {
        clearCardGlow(activeCard);
        activeCard = null;
      }

      pendingCard = card;
      pendingClientX = event.clientX;
      pendingClientY = event.clientY;

      if (frameId === null) {
        frameId = window.requestAnimationFrame(flushGlowUpdate);
      }
    };

    const handlePointerLeave = (): void => {
      resetActiveCard();
    };

    const handlePointerOut = (event: PointerEvent): void => {
      if (!activeCard) {
        return;
      }
      const related = event.relatedTarget instanceof Element ? event.relatedTarget : null;
      const nextCard = related?.closest<HTMLElement>(PRICING_CARD_SELECTOR) ?? null;
      if (nextCard !== activeCard) {
        resetActiveCard();
      }
    };

    const attachListeners = (): void => {
      if (areListenersAttached) {
        return;
      }
      grid.addEventListener('pointermove', handlePointerMove, PASSIVE_LISTENER_OPTIONS);
      grid.addEventListener('pointerleave', handlePointerLeave, PASSIVE_LISTENER_OPTIONS);
      grid.addEventListener('pointerout', handlePointerOut, PASSIVE_LISTENER_OPTIONS);
      areListenersAttached = true;
    };

    const detachListeners = (): void => {
      if (!areListenersAttached) {
        return;
      }
      grid.removeEventListener('pointermove', handlePointerMove);
      grid.removeEventListener('pointerleave', handlePointerLeave);
      grid.removeEventListener('pointerout', handlePointerOut);
      areListenersAttached = false;
    };

    const teardown = (): void => {
      detachListeners();
      resetActiveCard();
    };

    const syncMediaState = (): void => {
      teardown();
      if (!glowQuery.matches) {
        return;
      }
      attachListeners();
    };

    if (typeof glowQuery.addEventListener === 'function') {
      glowQuery.addEventListener('change', syncMediaState);
    } else if (typeof glowQuery.addListener === 'function') {
      glowQuery.addListener(syncMediaState);
    }
    syncMediaState();

    return () => {
      if (typeof glowQuery.removeEventListener === 'function') {
        glowQuery.removeEventListener('change', syncMediaState);
      } else if (typeof glowQuery.removeListener === 'function') {
        glowQuery.removeListener(syncMediaState);
      }
      teardown();
    };
  }, [gridRef]);
}
