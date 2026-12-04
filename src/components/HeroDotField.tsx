import { type RefObject, useEffect, useRef } from 'react';
import {
  DEFAULT_WAVE,
  type DotInteractionMode,
  MAX_DOTS,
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
import {
  HERO_TILT_MEDIA_QUERY,
  type HeroOrientationReading,
  useHeroTiltController,
} from '../hooks/useHeroTilt';
import {
  HERO_DOTS_PARALLAX_MAX_OFFSET_PX,
  TOUCH_MOUSE_GUARD_MS,
  parallaxEngageGain,
  parallaxSmoothingAlpha,
} from '../lib/parallax';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const HERO_DOT_FIELD_MEDIA_QUERY = '(prefers-reduced-motion: no-preference)';
export const HERO_DOT_ELEVATION_BUCKETS = 24;
export const HERO_DOT_TROUGH_BAND_END = 0.3;

const ENABLE_WAVE = true;
const WAVE_CONFIG = WAVE_DEFAULTS;
const DRIFT_AMPLITUDE_PX = 8;
const DEFAULT_DRIFT_PERIOD_S = 56;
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

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const DEFAULT_BASE_RGB: RgbColor = { r: 255, g: 255, b: 255 };

// ---------------------------------------------------------------------------
// CSS color parser & token reader
// ---------------------------------------------------------------------------

function clampColorChannel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function parseCssColorToRgb(value: string): RgbColor | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (/^[0-9a-fA-F]{3}$/.test(hex)) {
      return {
        r: parseInt(hex[0]! + hex[0]!, 16),
        g: parseInt(hex[1]! + hex[1]!, 16),
        b: parseInt(hex[2]! + hex[2]!, 16),
      };
    }
    if (/^[0-9a-fA-F]{6}$/.test(hex)) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }
    return null;
  }

  const commaMatch =
    /^rgba?\(\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*,\s*([+-]?\d*\.?\d+)(?:\s*,\s*[+-]?\d*\.?\d+\s*)?\)$/i.exec(
      trimmed,
    );
  const spaceMatch =
    commaMatch ??
    /^rgba?\(\s*([+-]?\d*\.?\d+)\s+([+-]?\d*\.?\d+)\s+([+-]?\d*\.?\d+)(?:\s*\/\s*[+-]?\d*\.?\d+%?\s*)?\)$/i.exec(
      trimmed,
    );
  if (spaceMatch) {
    const r = Number(spaceMatch[1]);
    const g = Number(spaceMatch[2]);
    const b = Number(spaceMatch[3]);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return {
        r: clampColorChannel(r),
        g: clampColorChannel(g),
        b: clampColorChannel(b),
      };
    }
  }

  return null;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (!(edge1 > edge0)) return x < edge0 ? 0 : 1;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function readCssTokens(canvas: HTMLCanvasElement): {
  color: string;
  alpha: number;
  troughAlpha: number;
  radius: number;
  gap: number;
  driftPeriodS: number;
} {
  const style = window.getComputedStyle(canvas);

  const colorRaw = style.getPropertyValue('--hero-dot-field-color').trim();
  const parsedBase = colorRaw !== '' ? parseCssColorToRgb(colorRaw) : null;
  const color = parsedBase !== null ? colorRaw : DEFAULT_COLOR;
  const baseColorRgb = parsedBase ?? DEFAULT_BASE_RGB;

  const alphaRaw = parseFloat(style.getPropertyValue('--hero-dot-field-alpha').trim());
  const alpha = Number.isFinite(alphaRaw) ? Math.max(0, Math.min(1, alphaRaw)) : DEFAULT_ALPHA;

  const relativeLuminance =
    (0.2126 * baseColorRgb.r + 0.7152 * baseColorRgb.g + 0.0722 * baseColorRgb.b) / 255;
  const isLightDotsOnDarkBg = relativeLuminance >= 0.5;

  const defaultTroughAlpha = Math.max(
    0,
    Math.min(1, isLightDotsOnDarkBg ? alpha * 0.4 : alpha * 1.4),
  );
  const troughAlphaStr = style.getPropertyValue('--hero-dot-field-trough-alpha').trim();
  const troughAlphaRaw = troughAlphaStr !== '' ? Number(troughAlphaStr) : Number.NaN;
  const troughAlpha =
    Number.isFinite(troughAlphaRaw) && troughAlphaRaw >= 0 && troughAlphaRaw <= 1
      ? troughAlphaRaw
      : defaultTroughAlpha;

  const radiusRaw = parseFloat(style.getPropertyValue('--hero-dot-field-radius').trim());
  const radius = Number.isFinite(radiusRaw) && radiusRaw > 0 ? radiusRaw : DEFAULT_RADIUS;

  const gapRaw = parseFloat(style.getPropertyValue('--hero-dot-field-gap').trim());
  const gap = Number.isFinite(gapRaw) && gapRaw >= 12 ? gapRaw : DEFAULT_GAP;

  const periodRaw = parseFloat(style.getPropertyValue('--hero-dots-speed-parallax').trim());
  const driftPeriodS = Number.isFinite(periodRaw)
    ? Math.max(28, Math.min(56, periodRaw))
    : DEFAULT_DRIFT_PERIOD_S;

  return {
    color,
    alpha,
    troughAlpha,
    radius,
    gap,
    driftPeriodS,
  };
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

export interface HeroDotFieldProps {
  areaRef: RefObject<HTMLElement | null>;
  enableParallax?: boolean;
  mouseInteractionMode?: DotInteractionMode;
}

function resolveEventNowMs(event?: Event): number {
  if (
    event &&
    typeof event.timeStamp === 'number' &&
    Number.isFinite(event.timeStamp) &&
    event.timeStamp > 0
  ) {
    return event.timeStamp;
  }
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

export default function HeroDotField({
  areaRef,
  enableParallax = true,
  mouseInteractionMode = 'wave',
}: HeroDotFieldProps): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tiltCtrl = useHeroTiltController();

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
    let engageMs = 0;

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

    const paletteColors = new Array<string>(HERO_DOT_ELEVATION_BUCKETS).fill(DEFAULT_COLOR);
    const paletteAlphas = new Float64Array(HERO_DOT_ELEVATION_BUCKETS);
    paletteAlphas.fill(DEFAULT_ALPHA);
    const bucketHead = new Int32Array(HERO_DOT_ELEVATION_BUCKETS);
    const bucketNext = new Int32Array(MAX_DOTS);

    const driftConfig = {
      amplitude: DRIFT_AMPLITUDE_PX,
      period: DEFAULT_DRIFT_PERIOD_S,
      phase: 1.0471975511965976,
    };
    const driftOut = { x: 0, y: 0 };

    let ioObserver: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let desktopTiltMq: MediaQueryList | null = null;
    let hasOrientationListener = false;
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

      // 2D Parallax via canonical useHeroTiltController & PARALLAX_PX_PER_DEG (~180 ms exponential smoothing + ~600 ms engage ramp)
      if (!enableParallax) {
        smoothParaX = 0;
        smoothParaY = 0;
        engageMs = 0;
      } else {
        let paraAlpha = parallaxSmoothingAlpha(dtMs);
        let targetParaX = 0;
        let targetParaY = 0;
        let hasParallaxInput = false;
        if (hasPointer && cachedBoundsWidth > 0 && cachedBoundsHeight > 0) {
          if (
            tiltCtrl.updateFromCursor(
              pointerX,
              pointerY,
              cachedBoundsLeft,
              cachedBoundsTop,
              cachedBoundsWidth,
              cachedBoundsHeight,
              pointerKind === 'touch',
            )
          ) {
            targetParaX = tiltCtrl.tiltXDeg * PARALLAX_PX_PER_DEG;
            targetParaY = tiltCtrl.tiltYDeg * PARALLAX_PX_PER_DEG;
            hasParallaxInput = true;
          }
        } else if (tiltCtrl.hasOrientation) {
          targetParaX = tiltCtrl.tiltXDeg * PARALLAX_PX_PER_DEG;
          targetParaY = tiltCtrl.tiltYDeg * PARALLAX_PX_PER_DEG;
          hasParallaxInput = true;
        }
        if (hasParallaxInput) {
          engageMs += dtMs;
          paraAlpha *= parallaxEngageGain(engageMs);
        } else {
          engageMs = 0;
        }
        smoothParaX += (targetParaX - smoothParaX) * paraAlpha;
        smoothParaY += (targetParaY - smoothParaY) * paraAlpha;
      }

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
        const activeInteractionMode: DotInteractionMode =
          follower.kind === 'mouse' ? mouseInteractionMode : 'wave';
        stepDots(field, dtSec, undefined, ENABLE_WAVE ? follower : null, activeInteractionMode);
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

      const activePulses = pulsePool.count;
      const baseX = field.baseX;
      const baseY = field.baseY;
      const offsetX = field.offsetX;
      const offsetY = field.offsetY;
      const elevations = field.waveElevation;
      const count = field.count <= MAX_DOTS ? field.count : MAX_DOTS;
      const pulseDotIndex = pulsePool.dotIndex;
      const r = dotRadius;
      const maxBucket = HERO_DOT_ELEVATION_BUCKETS - 1;

      bucketHead.fill(-1);

      // Traverse backwards (count - 1 -> 0) so each bucket's linked list yields ascending dot indices
      if (activePulses === 0) {
        for (let i = count - 1; i >= 0; i -= 1) {
          const elev = elevations[i]!;
          const rawB = elev > 0 ? Math.round(elev * maxBucket) : 0;
          const b = rawB <= 0 ? 0 : rawB >= maxBucket ? maxBucket : rawB;
          bucketNext[i] = bucketHead[b]!;
          bucketHead[b] = i;
        }
      } else {
        for (let i = count - 1; i >= 0; i -= 1) {
          let isPulsed = false;
          for (let p = 0; p < activePulses; p += 1) {
            if (pulseDotIndex[p] === i) {
              isPulsed = true;
              break;
            }
          }
          if (isPulsed) continue;

          const elev = elevations[i]!;
          const rawB = elev > 0 ? Math.round(elev * maxBucket) : 0;
          const b = rawB <= 0 ? 0 : rawB >= maxBucket ? maxBucket : rawB;
          bucketNext[i] = bucketHead[b]!;
          bucketHead[b] = i;
        }
      }

      // Up to HERO_DOT_ELEVATION_BUCKETS (24) batched paths per frame
      for (let b = 0; b <= maxBucket; b += 1) {
        let idx = bucketHead[b]!;
        if (idx < 0) continue;

        safeCtx.beginPath();
        safeCtx.fillStyle = paletteColors[b]!;
        safeCtx.globalAlpha = paletteAlphas[b]!;

        while (idx >= 0) {
          const cx = baseX[idx]! + offsetX[idx]! + driftX;
          const cy = baseY[idx]! + offsetY[idx]! + driftY;
          safeCtx.moveTo(cx + r, cy);
          safeCtx.arc(cx, cy, r, 0, TWO_PI);
          idx = bucketNext[idx]!;
        }

        safeCtx.fill();
      }

      if (activePulses === 0) return;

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

      const maxBucket = HERO_DOT_ELEVATION_BUCKETS - 1;
      for (let b = 0; b <= maxBucket; b += 1) {
        paletteColors[b] = tokens.color;
        const t = b / maxBucket;
        if (t >= HERO_DOT_TROUGH_BAND_END) {
          paletteAlphas[b] = tokens.alpha;
        } else {
          const u = smoothstep(0, HERO_DOT_TROUGH_BAND_END, t);
          paletteAlphas[b] = tokens.troughAlpha + u * (tokens.alpha - tokens.troughAlpha);
        }
      }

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
              overscanPx: HERO_DOTS_PARALLAX_MAX_OFFSET_PX + WAVE_CONFIG.amplitudePx,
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

    // ── Pointer, touch, orientation & scroll handling ─────────────────────
    function applyPrimaryTouch(touch: Touch, timeStamp: number): void {
      if (!Number.isFinite(touch.clientX) || !Number.isFinite(touch.clientY)) return;
      pointerX = touch.clientX;
      pointerY = touch.clientY;
      pointerKind = 'touch';
      hasPointer = true;
      if (enableParallax) {
        tiltCtrl.hasPointer = true;
        tiltCtrl.hasOrientation = false;
      }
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
      if (enableParallax) {
        tiltCtrl.hasPointer = true;
        tiltCtrl.hasOrientation = false;
        tiltCtrl.touchScrollSuppressed = false;
      }
    }

    function handleMouseLeave(): void {
      pointerX = 0;
      pointerY = 0;
      hasPointer = false;
      engageMs = 0;
      tiltCtrl.releasePointer(false);
    }

    function handleTouchStart(event: TouchEvent): void {
      const touch = event.touches?.[0];
      if (!touch) return;
      if (!Number.isFinite(touch.clientX) || !Number.isFinite(touch.clientY)) return;
      if (enableParallax) {
        tiltCtrl.startTouch();
      }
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
        engageMs = 0;
        tiltCtrl.releasePointer(true);
        return;
      }
      applyPrimaryTouch(touch, event.timeStamp);
    }

    function handleDeviceOrientation(event: Event): void {
      if (!enableParallax || hasPointer || !intersecting || document.hidden) return;
      tiltCtrl.updateFromOrientation(
        event as Event & HeroOrientationReading,
        resolveEventNowMs(event),
      );
    }

    function handleScroll(event: Event): void {
      boundsDirty = true;
      if (!enableParallax) return;

      const isMobileContext =
        pointerKind === 'touch' ||
        tiltCtrl.hasOrientation ||
        !(desktopTiltMq?.matches ?? false);

      if (isMobileContext) {
        tiltCtrl.suppressOnMobileScroll(resolveEventNowMs(event));
        if (!hasPointer) {
          tiltCtrl.releasePointer(true);
        }
        smoothParaX = 0;
        smoothParaY = 0;
        engageMs = 0;
      }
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
      desktopTiltMq = window.matchMedia(HERO_TILT_MEDIA_QUERY);
      tiltCtrl.reset();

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
          pointerX = 0;
          pointerY = 0;
          hasPointer = false;
          releasePointer(follower);
          tiltCtrl.reset();
          smoothParaX = 0;
          smoothParaY = 0;
          engageMs = 0;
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
      if (enableParallax) {
        window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
        hasOrientationListener = true;
      }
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

      desktopTiltMq = null;

      if (isActive) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('scroll', handleScroll);
        if (hasOrientationListener) {
          window.removeEventListener('deviceorientation', handleDeviceOrientation);
          hasOrientationListener = false;
        }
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
      engageMs = 0;
      field = null;
      lastCssWidth = 0;
      lastCssHeight = 0;
      lastGap = 0;
      lastDpr = 0;
      tiltCtrl.reset();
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
  }, [areaRef, enableParallax, mouseInteractionMode, tiltCtrl]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-dot-field"
      aria-hidden="true"
    />
  );
}

export { PARALLAX_PX_PER_DEG };
