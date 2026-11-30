import { type RefObject, useEffect, useRef } from 'react';
import {
  DEFAULT_WAVE,
  PARALLAX_PX_PER_DEG,
  PULSE_ALPHA_BOOST,
  PULSE_RADIUS_BOOST_PX,
  WAVE_DEFAULTS,
  createDotField,
  createPulsePool,
  globalDrift,
  pulseEnvelope,
  stepDots,
  stepPulses,
  transferDotFieldState,
} from '../lib/heroDotSimulation';
import {
  type PointerKind,
  createPointerFollower,
  releasePointer,
  resetPointerFollower,
  setPointerTarget,
  stepPointerFollower,
} from '../lib/heroPointerFollower';
import { HERO_TILT_MAX_DEG } from '../hooks/useHeroTilt';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)';

const ENABLE_WAVE = true;
const WAVE_CONFIG = WAVE_DEFAULTS;
const DRIFT_AMPLITUDE_PX = 8;
const DEFAULT_DRIFT_PERIOD_S = 56;
const PARALLAX_SMOOTH_MS = 180;
const TOUCH_MOUSE_GUARD_MS = 800;
const CAP_FPS = 60;
const MIN_FRAME_MS = 1000 / CAP_FPS;
const FRAME_TOLERANCE_MS = 1;
const MAX_DPR = 2;
const TWO_PI = 2 * Math.PI;
const PULSE_LAMBDA = 1.2;
const DEFAULT_ALPHA = 0.2;
const DEFAULT_RADIUS = 1.25;
const DEFAULT_GAP = 24;
const DEFAULT_COLOR = '#ffffff';

// ---------------------------------------------------------------------------
// CSS token reader
// ---------------------------------------------------------------------------

function readCssTokens(canvas: HTMLCanvasElement): {
  color: string;
  alpha: number;
  radius: number;
  gap: number;
  driftPeriodS: number;
} {
  const style = window.getComputedStyle(canvas);

  const colorRaw = style.getPropertyValue('--hero-dot-field-color').trim();
  const color = colorRaw !== '' ? colorRaw : DEFAULT_COLOR;

  const alphaRaw = parseFloat(style.getPropertyValue('--hero-dot-field-alpha').trim());
  const alpha = Number.isFinite(alphaRaw) ? Math.max(0, Math.min(1, alphaRaw)) : DEFAULT_ALPHA;

  const radiusRaw = parseFloat(style.getPropertyValue('--hero-dot-field-radius').trim());
  const radius = Number.isFinite(radiusRaw) && radiusRaw > 0 ? radiusRaw : DEFAULT_RADIUS;

  const gapRaw = parseFloat(style.getPropertyValue('--hero-dot-field-gap').trim());
  const gap = Number.isFinite(gapRaw) && gapRaw >= 12 ? gapRaw : DEFAULT_GAP;

  const periodRaw = parseFloat(style.getPropertyValue('--hero-dots-speed-parallax').trim());
  const driftPeriodS = Number.isFinite(periodRaw)
    ? Math.max(28, Math.min(56, periodRaw))
    : DEFAULT_DRIFT_PERIOD_S;

  return { color, alpha, radius, gap, driftPeriodS };
}

// ---------------------------------------------------------------------------
// JSDOM / Canvas 2D support detection without noisy console.error
// ---------------------------------------------------------------------------

function acquireCanvas2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    // In jsdom, native HTMLCanvasElement.prototype.getContext logs "Not implemented" to stderr
    // unless a test explicitly replaced or spied on getContext.
    const protoGetContext = HTMLCanvasElement.prototype.getContext;
    const isMockedOrReplaced =
      canvas.getContext !== protoGetContext ||
      'mock' in (protoGetContext as unknown as Record<string, unknown>);
    if (!isMockedOrReplaced) {
      return null;
    }
  }

  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface HeroDotFieldProps {
  areaRef: RefObject<HTMLElement>;
}

export default function HeroDotField({ areaRef }: HeroDotFieldProps): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;

    // ── Early exits — before any observer / listener creation ─────────────
    if (canvas === null || area === null) return;
    if (typeof window.matchMedia !== 'function') return;
    if (typeof window.IntersectionObserver !== 'function') return;

    const ctx = acquireCanvas2dContext(canvas);
    if (ctx === null) return;

    const safeCanvas: HTMLCanvasElement = canvas;
    const safeArea: HTMLElement = area;
    const safeCtx: CanvasRenderingContext2D = ctx;

    // ── Mutable state (pre-allocated for zero-allocation loop) ────────────
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let nextFrameTimestamp = 0;
    let loopInitialized = false;
    let intersecting = false;
    let startTime = 0;

    let cachedBoundsLeft = 0;
    let cachedBoundsTop = 0;
    let cachedBoundsWidth = 0;
    let cachedBoundsHeight = 0;
    let boundsDirty = false;

    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;
    let pointerKind: PointerKind = 'mouse';
    let lastTouchAt = -Infinity;

    const baseThetaRad = (DEFAULT_WAVE.directionDeg * Math.PI) / 180;
    const follower = createPointerFollower(
      Math.cos(baseThetaRad) || 0,
      -Math.sin(baseThetaRad) || 0,
    );

    let smoothParaX = 0;
    let smoothParaY = 0;

    let field: ReturnType<typeof createDotField> | null = null;
    let pulsePool = createPulsePool();

    let dotColor = DEFAULT_COLOR;
    let dotAlpha = DEFAULT_ALPHA;
    let dotRadius = DEFAULT_RADIUS;
    let currentDpr = 1;
    let lastCssWidth = 0;
    let lastCssHeight = 0;
    let lastGap = 0;
    let lastDpr = 0;

    const driftConfig = {
      amplitude: DRIFT_AMPLITUDE_PX,
      period: DEFAULT_DRIFT_PERIOD_S,
      phase: 1.0471975511965976,
    };
    const driftOut = { x: 0, y: 0 };

    let ioObserver: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let isActive = false;

    function refreshBounds(): void {
      const rect = safeArea.getBoundingClientRect();
      cachedBoundsLeft = rect.left;
      cachedBoundsTop = rect.top;
      cachedBoundsWidth = rect.width;
      cachedBoundsHeight = rect.height;
      boundsDirty = false;
    }

    // ── rAF tick (zero object / array allocations) ────────────────────────
    function tick(ts: number): void {
      if (!loopInitialized) {
        loopInitialized = true;
        startTime = ts;
        lastTimestamp = ts;
        nextFrameTimestamp = ts + MIN_FRAME_MS;
      } else if (ts !== startTime) {
        if (ts + FRAME_TOLERANCE_MS < nextFrameTimestamp) {
          rafId = window.requestAnimationFrame(tick);
          return;
        }
        const overrunMs = ts - nextFrameTimestamp;
        nextFrameTimestamp =
          overrunMs < MIN_FRAME_MS
            ? nextFrameTimestamp + MIN_FRAME_MS
            : ts - (overrunMs % MIN_FRAME_MS) + MIN_FRAME_MS;
      }

      const rawDtMs = ts - lastTimestamp;
      const dtMs = Math.min(Math.max(0, rawDtMs), 100);
      const dtSec = dtMs / 1000;
      lastTimestamp = ts;

      if (hasPointer && boundsDirty) {
        refreshBounds();
      }

      // Parallax smoothing (~180 ms exponential)
      const paraAlpha = dtMs > 0 ? 1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS) : 1;
      let targetParaX = 0;
      let targetParaY = 0;
      if (hasPointer && cachedBoundsWidth > 0 && cachedBoundsHeight > 0) {
        const nx = Math.max(
          -1,
          Math.min(1, ((pointerX - cachedBoundsLeft) / cachedBoundsWidth) * 2 - 1),
        );
        const ny = Math.max(
          -1,
          Math.min(1, ((pointerY - cachedBoundsTop) / cachedBoundsHeight) * 2 - 1),
        );
        targetParaX = nx * HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG;
        targetParaY = ny * HERO_TILT_MAX_DEG * PARALLAX_PX_PER_DEG;
      }
      smoothParaX += (targetParaX - smoothParaX) * paraAlpha;
      smoothParaY += (targetParaY - smoothParaY) * paraAlpha;

      if (hasPointer && cachedBoundsWidth > 0 && cachedBoundsHeight > 0) {
        setPointerTarget(
          follower,
          pointerX - cachedBoundsLeft - smoothParaX,
          pointerY - cachedBoundsTop - smoothParaY,
          pointerKind,
        );
      } else {
        releasePointer(follower);
      }
      stepPointerFollower(follower, dtSec);

      if (field !== null) {
        stepDots(field, dtSec, undefined, ENABLE_WAVE ? follower : null);
        if (!ENABLE_WAVE) {
          stepPulses(pulsePool, dtSec, field.count, Math.random, PULSE_LAMBDA);
        }
      }

      // Global drift (writes into pre-allocated driftOut when wave is disabled)
      if (!ENABLE_WAVE) {
        const tMs = ts - startTime;
        globalDrift(tMs / 1000, driftConfig, driftOut);
      }

      const drawOffsetX = ENABLE_WAVE ? smoothParaX : driftOut.x + smoothParaX;
      const drawOffsetY = ENABLE_WAVE ? smoothParaY : driftOut.y + smoothParaY;
      draw(drawOffsetX, drawOffsetY);

      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop(): void {
      if (rafId !== null || !intersecting || document.hidden) return;
      lastTimestamp = 0;
      nextFrameTimestamp = 0;
      loopInitialized = false;
      startTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop(): void {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // ── Drawing (zero allocations per frame) ──────────────────────────────
    function draw(driftX: number, driftY: number): void {
      if (field === null) return;

      const w = safeCanvas.width;
      const h = safeCanvas.height;

      safeCtx.setTransform(1, 0, 0, 1, 0, 0);
      safeCtx.clearRect(0, 0, w, h);
      safeCtx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);

      // Batch base pass: all non-pulsed dots in a single path
      safeCtx.beginPath();
      safeCtx.fillStyle = dotColor;
      safeCtx.globalAlpha = dotAlpha;

      const activePulses = pulsePool.count;
      const baseX = field.baseX;
      const baseY = field.baseY;
      const offsetX = field.offsetX;
      const offsetY = field.offsetY;
      const count = field.count;
      const pulseDotIndex = pulsePool.dotIndex;
      const r = dotRadius;

      if (activePulses === 0) {
        for (let i = 0; i < count; i += 1) {
          const cx = baseX[i]! + offsetX[i]! + driftX;
          const cy = baseY[i]! + offsetY[i]! + driftY;
          safeCtx.moveTo(cx + r, cy);
          safeCtx.arc(cx, cy, r, 0, TWO_PI);
        }
        safeCtx.fill();
        return;
      }

      for (let i = 0; i < count; i += 1) {
        let isPulsed = false;
        for (let p = 0; p < activePulses; p += 1) {
          if (pulseDotIndex[p] === i) {
            isPulsed = true;
            break;
          }
        }
        if (isPulsed) continue;

        const cx = baseX[i]! + offsetX[i]! + driftX;
        const cy = baseY[i]! + offsetY[i]! + driftY;
        safeCtx.moveTo(cx + r, cy);
        safeCtx.arc(cx, cy, r, 0, TWO_PI);
      }

      safeCtx.fill();

      // Individual pulse passes (up to PULSE_POOL_SIZE = 8)
      for (let p = 0; p < activePulses; p += 1) {
        const idx = pulseDotIndex[p]!;
        const age = pulsePool.age[p]!;
        const dur = pulsePool.duration[p]!;
        const progress = dur > 0 ? Math.min(1, age / dur) : 1;
        const env = pulseEnvelope(progress);

        const pulseAlpha = Math.min(1, dotAlpha * (1 + PULSE_ALPHA_BOOST * env));
        const pulseRadius = r + PULSE_RADIUS_BOOST_PX * env;

        const cx = baseX[idx]! + offsetX[idx]! + driftX;
        const cy = baseY[idx]! + offsetY[idx]! + driftY;

        safeCtx.beginPath();
        safeCtx.fillStyle = dotColor;
        safeCtx.globalAlpha = pulseAlpha;
        safeCtx.arc(cx, cy, pulseRadius, 0, TWO_PI);
        safeCtx.fill();
      }
    }

    // ── Resize / sync ─────────────────────────────────────────────────────
    function syncTokens(): ReturnType<typeof readCssTokens> {
      const tokens = readCssTokens(safeCanvas);
      dotColor = tokens.color;
      dotAlpha = tokens.alpha;
      dotRadius = tokens.radius;
      driftConfig.period = tokens.driftPeriodS;
      return tokens;
    }

    function syncSize(): void {
      refreshBounds();

      const tokens = syncTokens();

      currentDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      const cssWidth = cachedBoundsWidth > 0 ? cachedBoundsWidth : 1200;
      const cssHeight = cachedBoundsHeight > 0 ? cachedBoundsHeight : 640;

      const newW = Math.round(cssWidth * currentDpr);
      const newH = Math.round(cssHeight * currentDpr);

      if (safeCanvas.width !== newW || safeCanvas.height !== newH) {
        safeCanvas.width = newW;
        safeCanvas.height = newH;
      }

      if (
        field !== null &&
        cssWidth === lastCssWidth &&
        cssHeight === lastCssHeight &&
        tokens.gap === lastGap &&
        currentDpr === lastDpr
      ) {
        return;
      }

      const prevField = field;
      const nextField = createDotField(
        ENABLE_WAVE
          ? {
              width: cssWidth,
              height: cssHeight,
              gap: tokens.gap,
              devicePixelRatio: currentDpr,
              mode: 'grid',
              ...WAVE_CONFIG,
            }
          : { width: cssWidth, height: cssHeight, gap: tokens.gap },
      );

      if (prevField !== null) {
        transferDotFieldState(prevField, nextField, ENABLE_WAVE ? follower : null);
      }

      field = nextField;
      lastCssWidth = cssWidth;
      lastCssHeight = cssHeight;
      lastGap = tokens.gap;
      lastDpr = currentDpr;
      stepDots(field, 0, undefined, ENABLE_WAVE ? follower : null);
      pulsePool = createPulsePool();
    }

    // ── Pointer, touch & scroll handling ──────────────────────────────────
    function applyPrimaryTouch(touch: Touch, timeStamp: number): void {
      if (!Number.isFinite(touch.clientX) || !Number.isFinite(touch.clientY)) return;
      pointerX = touch.clientX;
      pointerY = touch.clientY;
      pointerKind = 'touch';
      hasPointer = true;
      if (Number.isFinite(timeStamp)) {
        lastTouchAt = timeStamp;
      }
    }

    function handleMouseMove(event: MouseEvent): void {
      if (event.timeStamp - lastTouchAt < TOUCH_MOUSE_GUARD_MS) return;
      if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerKind = 'mouse';
      hasPointer = true;
    }

    function handleMouseLeave(): void {
      pointerX = 0;
      pointerY = 0;
      hasPointer = false;
    }

    function handleTouchStart(event: TouchEvent): void {
      const touch = event.touches?.[0];
      if (!touch) return;
      applyPrimaryTouch(touch, event.timeStamp);
    }

    function handleTouchMove(event: TouchEvent): void {
      const touch = event.touches?.[0];
      if (!touch) return;
      applyPrimaryTouch(touch, event.timeStamp);
    }

    function handleTouchEnd(event: TouchEvent): void {
      if (Number.isFinite(event.timeStamp)) {
        lastTouchAt = event.timeStamp;
      }
      const touch = event.touches?.[0];
      if (!touch || event.touches.length === 0) {
        pointerX = 0;
        pointerY = 0;
        hasPointer = false;
        return;
      }
      applyPrimaryTouch(touch, event.timeStamp);
    }

    function handleScroll(): void {
      boundsDirty = true;
    }

    function handleVisibilityChange(): void {
      if (document.hidden) {
        stopLoop();
      } else if (intersecting) {
        startLoop();
      }
    }

    // ── Activation / deactivation ─────────────────────────────────────────
    function activate(): void {
      if (isActive) {
        deactivate();
      }
      isActive = true;

      safeArea.dataset['dotField'] = 'active';
      syncSize();

      ioObserver = new IntersectionObserver(([entry]) => {
        const nowIntersecting = entry?.isIntersecting ?? false;
        if (nowIntersecting === intersecting) return;
        intersecting = nowIntersecting;
        if (intersecting) {
          refreshBounds();
          startLoop();
        } else {
          stopLoop();
        }
      });
      ioObserver.observe(safeArea);

      if (typeof ResizeObserver === 'function') {
        resizeObserver = new ResizeObserver(() => {
          syncSize();
        });
        resizeObserver.observe(safeArea);
      }

      if (typeof MutationObserver === 'function') {
        themeObserver = new MutationObserver(() => {
          syncTokens();
          if (intersecting && !document.hidden) {
            const drawOffsetX = ENABLE_WAVE ? smoothParaX : driftOut.x + smoothParaX;
            const drawOffsetY = ENABLE_WAVE ? smoothParaY : driftOut.y + smoothParaY;
            draw(drawOffsetX, drawOffsetY);
          }
        });
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });
      }

      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('scroll', handleScroll, { passive: true });
      safeArea.addEventListener('mousemove', handleMouseMove, { passive: true });
      safeArea.addEventListener('mouseleave', handleMouseLeave);
      safeArea.addEventListener('touchstart', handleTouchStart, { passive: true });
      safeArea.addEventListener('touchmove', handleTouchMove, { passive: true });
      safeArea.addEventListener('touchend', handleTouchEnd);
      safeArea.addEventListener('touchcancel', handleTouchEnd);
    }

    function deactivate(): void {
      stopLoop();

      ioObserver?.disconnect();
      ioObserver = null;

      resizeObserver?.disconnect();
      resizeObserver = null;

      themeObserver?.disconnect();
      themeObserver = null;

      if (isActive) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('scroll', handleScroll);
        safeArea.removeEventListener('mousemove', handleMouseMove);
        safeArea.removeEventListener('mouseleave', handleMouseLeave);
        safeArea.removeEventListener('touchstart', handleTouchStart);
        safeArea.removeEventListener('touchmove', handleTouchMove);
        safeArea.removeEventListener('touchend', handleTouchEnd);
        safeArea.removeEventListener('touchcancel', handleTouchEnd);
        isActive = false;
      }

      intersecting = false;
      pointerX = 0;
      pointerY = 0;
      hasPointer = false;
      pointerKind = 'mouse';
      lastTouchAt = -Infinity;
      boundsDirty = false;
      smoothParaX = 0;
      smoothParaY = 0;
      field = null;
      lastCssWidth = 0;
      lastCssHeight = 0;
      lastGap = 0;
      lastDpr = 0;
      resetPointerFollower(follower);

      safeCtx.setTransform(1, 0, 0, 1, 0, 0);
      safeCtx.clearRect(0, 0, safeCanvas.width, safeCanvas.height);
      delete safeArea.dataset['dotField'];
    }

    // ── MQ listener ───────────────────────────────────────────────────────
    const mq = window.matchMedia(HERO_DOT_FIELD_MEDIA_QUERY);

    function handleMqChange(): void {
      if (mq.matches) {
        activate();
      } else {
        deactivate();
      }
    }

    mq.addEventListener('change', handleMqChange);

    if (mq.matches) {
      activate();
    }

    // ── Cleanup ───────────────────────────────────────────────────────────
    return () => {
      mq.removeEventListener('change', handleMqChange);
      deactivate();
    };
  }, [areaRef]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-dot-field"
      aria-hidden="true"
    />
  );
}

export { PARALLAX_PX_PER_DEG };
