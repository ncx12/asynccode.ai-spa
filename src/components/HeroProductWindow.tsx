import { forwardRef, useEffect, useRef, useState } from 'react';
import StrokeIcon from './icons/StrokeIcon';

export const HERO_DEMO_VIDEO_SRC = '/assets/video/hero-demo.webm';
export const HERO_DEMO_POSTER_SRC = '/assets/video/hero-demo-poster.png';
export const HERO_PRODUCT_BRANCH = 'panel.asyncode.ai — #42 onboarding-walkthrough';
export const HERO_PRODUCT_PREVIEW_URL = 'https://acme--42.asyncode.dev';
export const HERO_PRODUCT_COST = '$2.84 · 89% KV-Cache';

function CheckIcon({ size }: { readonly size: number }) {
  return (
    <StrokeIcon size={size}>
      <path d="M20 6 9 17l-5-5" />
    </StrokeIcon>
  );
}

function PlayIcon({ size }: { readonly size: number }) {
  return (
    <StrokeIcon size={size}>
      <polygon points="6 4 20 12 6 20 6 4" />
    </StrokeIcon>
  );
}

function PauseIcon({ size }: { readonly size: number }) {
  return (
    <StrokeIcon size={size}>
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </StrokeIcon>
  );
}

function prefersReducedMotionNow(): boolean {
  return Boolean(
    typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)')?.matches,
  );
}

const HeroProductWindow = forwardRef<HTMLDivElement>(function HeroProductWindow(_props, ref) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotionNow());

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !prefersReducedMotionNow()) return;

    video.pause?.();
    setIsPlaying(false);
  }, []);

  function handleTogglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause?.();
      setIsPlaying(false);
    } else {
      const playPromise = video.play?.();
      setIsPlaying(true);
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }

  return (
    <div ref={ref} className="hero-product-window">
      <div className="hero-product-chrome">
        <span className="hero-product-dots" aria-hidden="true">
          <span className="hero-product-dot" />
          <span className="hero-product-dot" />
          <span className="hero-product-dot" />
        </span>
        <span className="hero-product-title">{HERO_PRODUCT_BRANCH}</span>
        <span className="hero-product-live">
          <span className="hero-product-live-dot" aria-hidden="true" />
          Live
        </span>
      </div>

      <div className="hero-product-media">
        <video
          ref={videoRef}
          className="hero-product-video"
          autoPlay={!prefersReducedMotionNow()}
          muted
          loop
          playsInline
          preload="metadata"
          poster={HERO_DEMO_POSTER_SRC}
          width={1200}
          height={750}
          aria-label="Live walkthrough of asyncode.ai turning a plain-language onboarding walkthrough ticket into an approved, merge-ready pull request"
        >
          <source src={HERO_DEMO_VIDEO_SRC} type="video/webm" />
        </video>
        <button
          type="button"
          className="hero-product-playback-btn"
          onClick={handleTogglePlayback}
          aria-label={isPlaying ? 'Pause product walkthrough' : 'Play product walkthrough'}
          aria-pressed={!isPlaying}
        >
          {isPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
      </div>

      <div className="hero-product-result">
        <p className="hero-product-status">
          <CheckIcon size={14} />
          APPROVED
        </p>
        <dl className="hero-product-meta">
          <dt>Preview</dt>
          <dd>
            <code className="hero-product-url">{HERO_PRODUCT_PREVIEW_URL}</code>
          </dd>
          <dt>Cost</dt>
          <dd>
            <span className="hero-product-cost">{HERO_PRODUCT_COST}</span>
          </dd>
        </dl>
      </div>
    </div>
  );
});

export default HeroProductWindow;
