import { useEffect, useRef, type RefObject } from 'react';
import {
  SPARKLE_TUNING,
  createSparkleField,
  drawSparkleField,
  resizeSparkleField,
  stepSparkles,
  type SparkleTuning,
} from '../../lib/telemetryDotSparkles';

function getCanvasContext(canvas: HTMLCanvasElement) {
  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}

export interface TelemetryDotFieldProps {
  areaRef: RefObject<HTMLElement | null>;
  tuning?: SparkleTuning;
  className?: string;
}

export default function TelemetryDotField({
  areaRef,
  tuning = SPARKLE_TUNING,
  className = 'telemetry-dot-field',
}: TelemetryDotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;
    if (!canvas || !area) return;

    const context = getCanvasContext(canvas);
    if (!context) return;

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = motion?.matches ?? false;
    let state = createSparkleField(0, 0, Math.random, tuning);
    let frameId: number | null = null;
    let previousTime: number | null = null;
    let disposed = false;
    let inView = false;

    function canAnimate() {
      return !disposed && !reducedMotion && inView && !document.hidden;
    }

    function stop() {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = null;
      previousTime = null;
    }

    const frame = (time: number) => {
      frameId = null;
      if (!canAnimate()) return;

      if (previousTime !== null) {
        stepSparkles(state, (time - previousTime) / 1000);
      }
      previousTime = time;
      drawSparkleField(context, state, true);
      frameId = window.requestAnimationFrame(frame);
    };

    function start() {
      if (!canAnimate() || frameId !== null) return;
      previousTime = null;
      frameId = window.requestAnimationFrame(frame);
    }

    const resize = () => {
      if (disposed) return;
      const { width, height } = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio;
      const dpr = Number.isFinite(pixelRatio) ? Math.min(Math.max(pixelRatio, 1), 2) : 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (typeof (context as any).setTransform === 'function') (context as any).setTransform(dpr, 0, 0, dpr, 0, 0);
      state = resizeSparkleField(state, width, height);
      // Always draw a base static frame on resize (animate flag depends on reducedMotion)
      drawSparkleField(context, state, !reducedMotion && inView && !document.hidden);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
        return;
      }
      start();
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (!reducedMotion) {
        start();
        return;
      }
      stop();
      drawSparkleField(context, state, false);
    };

    // Initial sizing and a first paint
    resize();

    // Observers
    const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(area);

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'function') {
      intersectionObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        const nextInView = Boolean(entry?.isIntersecting);
        if (nextInView === inView) return;
        inView = nextInView;
        if (inView) start(); else stop();
      });
      intersectionObserver.observe(area);
    } else {
      // Without IO we keep inView=false and only render static frames
      inView = false;
    }

    // Global listeners
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (motion?.addEventListener) motion.addEventListener('change', onMotionChange);
    else motion?.addListener?.(onMotionChange);

    start();

    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (motion?.removeEventListener) motion.removeEventListener('change', onMotionChange);
      else motion?.removeListener?.(onMotionChange);
    };
  }, [areaRef, tuning]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
