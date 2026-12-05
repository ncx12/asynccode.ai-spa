import { useEffect, useRef, type RefObject } from 'react';
import {
  createLoginDotSimulation,
  drawLoginDots,
  resizeLoginDotSimulation,
  stepLoginDots,
  type LoginDotPointer,
} from '../lib/loginDotSimulation';

function getCanvasContext(canvas: HTMLCanvasElement) {
  try {
    return canvas.getContext('2d');
  } catch {
    return null;
  }
}

export default function LoginDotField({ areaRef }: { areaRef: RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = areaRef.current;
    if (!canvas || !area) return;

    const context = getCanvasContext(canvas);
    if (!context) return;

    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reducedMotion = motion?.matches ?? false;
    let simulation = createLoginDotSimulation(0, 0);
    let frameId: number | null = null;
    let previousTime: number | null = null;
    let disposed = false;
    const pointer: LoginDotPointer = { x: 0, y: 0, active: false };

    function canAnimate() {
      return !disposed && !reducedMotion && !document.hidden;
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
        const { left, top } = canvas.getBoundingClientRect();
        stepLoginDots(simulation, (time - previousTime) / 1000, {
          x: pointer.x - left,
          y: pointer.y - top,
          active: pointer.active,
        });
      }
      previousTime = time;
      drawLoginDots(context, simulation, reducedMotion);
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
      if (typeof context.setTransform === 'function') context.setTransform(dpr, 0, 0, dpr, 0, 0);
      simulation = resizeLoginDotSimulation(simulation, width, height);
      drawLoginDots(context, simulation, reducedMotion);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (disposed || reducedMotion) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        pointer.active = false;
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
      pointer.active = false;
      simulation.pointer.intensity = 0;
      stop();
      drawLoginDots(context, simulation, reducedMotion);
    };

    resize();
    start();

    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    observer?.observe(area);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    if (motion?.addEventListener) motion.addEventListener('change', onMotionChange);
    else motion?.addListener?.(onMotionChange);

    return () => {
      disposed = true;
      stop();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      if (motion?.removeEventListener) motion.removeEventListener('change', onMotionChange);
      else motion?.removeListener?.(onMotionChange);
    };
  }, [areaRef]);

  return <canvas ref={canvasRef} className="hero-dot-field" aria-hidden="true" />;
}
