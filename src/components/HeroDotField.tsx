import { type RefObject, useEffect, useRef } from 'react';
import {
  PARALLAX_PX_PER_DEG,
  PULSE_ALPHA_BOOST,
  PULSE_RADIUS_BOOST_PX,
  createDotField,
  createPulsePool,
  globalDrift,
  pulseEnvelope,
  stepDots,
  stepPulses,
} from '../lib/heroDotSimulation';
import {
  HERO_TILT_MAX_DEG,
  HERO_TILT_MEDIA_QUERY,
} from '../hooks/useHeroTilt';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DRIFT_AMPLITUDE_PX = 8;
const DRIFT_PERIOD_S = 56;
const PARALLAX_SMOOTH_MS = 180;
const CAP_FPS = 60;
const MIN_FRAME_MS = 1000 / CAP_FPS;
const MAX_DPR = 2;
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
} {
  const style = window.getComputedStyle(canvas);

  const colorRaw = style.getPropertyValue('--hero-dot-field-color').trim();
  const color = colorRaw !== '' ? colorRaw : DEFAULT_COLOR;

  const alphaRaw = parseFloat(style.getPropertyValue('--hero-dot-field-alpha').trim());
  const alpha = Number.isFinite(alphaRaw) ? Math.max(0, Math.min(1, alphaRaw)) : DEFAULT_ALPHA;

  const radiusRaw = parseFloat(style.getPropertyValue('--hero-dot-field-radius').trim());
  const radius = Number.isFinite(radiusRaw) && radiusRaw > 0 ? radiusRaw : DEFAULT_RADIUS;

  const gapRaw = parseFloat(style.getPropertyValue('--hero-dot-field-gap').trim());
  const gap = Number.isFinite(gapRaw) && gapRaw > 0 ? gapRaw : DEFAULT_GAP;

  return { color, alpha, radius, gap };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface HeroDotFieldProps {
  areaRef: RefObject<HTMLElement | null>;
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

    // getContext can throw in jsdom / environments that don't support canvas
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (ctx === null) return;

    // Narrow to non-null for use in closures
    const safeCanvas: HTMLCanvasElement = canvas;
    const safeArea: HTMLElement = area;
    const safeCtx: CanvasRenderingContext2D = ctx;

    // ── Mutable state ─────────────────────────────────────────────────────
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let intersecting = false;
    let startTime = 0;

    let cachedBoundsLeft = 0;
    let cachedBoundsTop = 0;
    let cachedBoundsWidth = 0;
    let cachedBoundsHeight = 0;

    let pointerX = 0;
    let pointerY = 0;

    let smoothParaX = 0;
    let smoothParaY = 0;

    let field: ReturnType<typeof createDotField> | null = null;
    let pulsePool = createPulsePool();

    let dotColor = DEFAULT_COLOR;
    let dotAlpha = DEFAULT_ALPHA;
    let dotRadius = DEFAULT_RADIUS;

    let ioObserver: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    // ── rAF tick ─────────────────────────────────────────────────────────
    function tick(ts: number): void {
      if (startTime === 0) {
        startTime = ts;
        lastTimestamp = ts;
      }

      const dtMs = Math.min(ts - lastTimestamp, 100);
      const dtSec = dtMs / 1000;
      lastTimestamp = ts;

      if (dtMs < MIN_FRAME_MS && ts !== startTime) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (field !== null) {
        stepDots(field, dtSec);
        stepPulses(pulsePool, dtSec, field.count, Math.random, PULSE_LAMBDA);
      }

      // Parallax smoothing (~180 ms exponential)
      const paraAlpha = 1 - Math.exp(-dtMs / PARALLAX_SMOOTH_MS);
      let targetParaX = 0;
      let targetParaY = 0;
      if (cachedBoundsWidth > 0 && cachedBoundsHeight > 0) {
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

      // Global drift
      const tMs = ts - startTime;
      const drift = globalDrift(tMs / 1000, {
        amplitude: DRIFT_AMPLITUDE_PX,
        period: DRIFT_PERIOD_S,
        phase: 0,
      });

      draw(drift.x + smoothParaX, drift.y + smoothParaY);

      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop(): void {
      if (rafId !== null || !intersecting || document.hidden) return;
      startTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop(): void {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // ── Drawing ───────────────────────────────────────────────────────────
    function draw(driftX: number, driftY: number): void {
      if (field === null) return;

      const w = safeCanvas.width;
      const h = safeCanvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      safeCtx.clearRect(0, 0, w, h);
      safeCtx.save();
      safeCtx.scale(dpr, dpr);

      // Build set of dot indices with active pulses for the skip check
      const pulsedIndices = new Set<number>();
      for (let p = 0; p < pulsePool.count; p += 1) {
        pulsedIndices.add(pulsePool.dotIndex[p]!);
      }

      // Batch base pass: all non-pulsed dots in a single path
      safeCtx.beginPath();
      safeCtx.fillStyle = dotColor;
      safeCtx.globalAlpha = dotAlpha;

      for (let i = 0; i < field.count; i += 1) {
        if (pulsedIndices.has(i)) continue;
        const cx = field.baseX[i]! + field.offsetX[i]! + driftX;
        const cy = field.baseY[i]! + field.offsetY[i]! + driftY;
        safeCtx.moveTo(cx + dotRadius, cy);
        safeCtx.arc(cx, cy, dotRadius, 0, 2 * Math.PI);
      }

      safeCtx.fill();

      // Individual pulse passes (up to PULSE_POOL_SIZE)
      for (let p = 0; p < pulsePool.count; p += 1) {
        const idx = pulsePool.dotIndex[p]!;
        const age = pulsePool.age[p]!;
        const dur = pulsePool.duration[p]!;
        const progress = dur > 0 ? Math.min(1, age / dur) : 1;
        const env = pulseEnvelope(progress);

        const pulseAlpha = Math.min(1, dotAlpha * (1 + PULSE_ALPHA_BOOST * env));
        const pulseRadius = dotRadius + PULSE_RADIUS_BOOST_PX * env;

        const cx = field.baseX[idx]! + field.offsetX[idx]! + driftX;
        const cy = field.baseY[idx]! + field.offsetY[idx]! + driftY;

        safeCtx.beginPath();
        safeCtx.fillStyle = dotColor;
        safeCtx.globalAlpha = pulseAlpha;
        safeCtx.arc(cx, cy, pulseRadius, 0, 2 * Math.PI);
        safeCtx.fill();
      }

      safeCtx.restore();
    }

    // ── Resize / sync ─────────────────────────────────────────────────────
    function syncSize(): void {
      const rect = safeArea.getBoundingClientRect();
      cachedBoundsLeft = rect.left;
      cachedBoundsTop = rect.top;
      cachedBoundsWidth = rect.width;
      cachedBoundsHeight = rect.height;

      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const newW = Math.round(rect.width * dpr);
      const newH = Math.round(rect.height * dpr);

      if (safeCanvas.width !== newW || safeCanvas.height !== newH) {
        safeCanvas.width = newW;
        safeCanvas.height = newH;
      }

      const tokens = readCssTokens(safeCanvas);
      dotColor = tokens.color;
      dotAlpha = tokens.alpha;
      dotRadius = tokens.radius;

      field = createDotField({ width: rect.width, height: rect.height, gap: tokens.gap });
      pulsePool = createPulsePool();
    }

    // ── Pointer handling ──────────────────────────────────────────────────
    function handleMouseMove(event: MouseEvent): void {
      pointerX = event.clientX;
      pointerY = event.clientY;
    }

    function handleMouseLeave(): void {
      pointerX = 0;
      pointerY = 0;
      smoothParaX = 0;
      smoothParaY = 0;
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
      safeArea.dataset['dotField'] = 'active';
      syncSize();

      ioObserver = new IntersectionObserver(([entry]) => {
        const nowIntersecting = entry?.isIntersecting ?? false;
        if (nowIntersecting === intersecting) return;
        intersecting = nowIntersecting;
        if (intersecting) {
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

      document.addEventListener('visibilitychange', handleVisibilityChange);
      safeArea.addEventListener('mousemove', handleMouseMove, { passive: true });
      safeArea.addEventListener('mouseleave', handleMouseLeave);
    }

    function deactivate(): void {
      stopLoop();

      ioObserver?.disconnect();
      ioObserver = null;

      resizeObserver?.disconnect();
      resizeObserver = null;

      document.removeEventListener('visibilitychange', handleVisibilityChange);
      safeArea.removeEventListener('mousemove', handleMouseMove);
      safeArea.removeEventListener('mouseleave', handleMouseLeave);

      intersecting = false;
      smoothParaX = 0;
      smoothParaY = 0;

      safeCtx.clearRect(0, 0, safeCanvas.width, safeCanvas.height);
      delete safeArea.dataset['dotField'];
    }

    // ── MQ listener ───────────────────────────────────────────────────────
    const mq = window.matchMedia(HERO_TILT_MEDIA_QUERY);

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
