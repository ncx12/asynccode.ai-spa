import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import StrokeIcon from '../icons/StrokeIcon';
import { VideoPauseIcon, VideoPlayIcon } from './useExpandableVideo';
import type { VideoLightboxItem, VideoSyncState } from './VideoLightboxProvider';
import '../../styles/video-lightbox.css';

export interface VideoLightboxProps {
  readonly item: VideoLightboxItem;
  readonly onClose: (syncState: VideoSyncState) => void;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
  );
}

export default function VideoLightbox({ item, onClose }: VideoLightboxProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(() => item.initialPlaying);
  const isPlayingRef = useRef<boolean>(item.initialPlaying);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const backdropMouseDownRef = useRef(false);
  const appliedInitialTimeRef = useRef(false);
  const closingRef = useRef(false);

  const updatePlaying = useCallback((nextPlaying: boolean) => {
    isPlayingRef.current = nextPlaying;
    setIsPlaying(nextPlaying);
  }, []);

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;

    const video = videoRef.current;
    const currentTime =
      video && Number.isFinite(video.currentTime) ? video.currentTime : item.initialTime;
    const playingAtClose = isPlayingRef.current;

    video?.pause?.();
    onClose({
      currentTime,
      isPlaying: playingAtClose,
    });
  }, [item.initialTime, onClose]);

  // Initial focus on close button when lightbox mounts
  useEffect(() => {
    closeBtnRef.current?.focus();
  }, []);

  // Sync initial playback time and play/pause state on mount
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (Number.isFinite(item.initialTime) && item.initialTime > 0) {
      try {
        video.currentTime = item.initialTime;
      } catch {
        // Ignore seek errors in environments without media playback (e.g. jsdom).
      }
    }

    if (item.initialPlaying) {
      const playPromise = video.play?.();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          updatePlaying(false);
        });
      }
    } else {
      video.pause?.();
    }
  }, [item.initialPlaying, item.initialTime, updatePlaying]);

  // Lock body scroll while lightbox is open and restore previous styles on unmount
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  // Escape key & focus trap (Tab / Shift+Tab)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusables = getFocusableElements(dialog);
      if (focusables.length === 0) {
        event.preventDefault();
        titleRef.current?.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleClose]);

  const handleLoadedMetadata = () => {
    if (appliedInitialTimeRef.current) return;
    appliedInitialTimeRef.current = true;

    const video = videoRef.current;
    if (
      video &&
      Number.isFinite(item.initialTime) &&
      item.initialTime > 0 &&
      Math.abs(video.currentTime - item.initialTime) > 0.1
    ) {
      try {
        video.currentTime = item.initialTime;
      } catch {
        // Ignore seek errors in environments without media playback (e.g. jsdom).
      }
    }
  };

  const handleTogglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlayingRef.current) {
      video.pause?.();
      updatePlaying(false);
    } else {
      const playPromise = video.play?.();
      updatePlaying(true);
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          updatePlaying(false);
        });
      }
    }
  };

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    backdropMouseDownRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = backdropMouseDownRef.current;
    backdropMouseDownRef.current = false;
    if (startedOnBackdrop && event.target === event.currentTarget) {
      handleClose();
    }
  };

  const videoWidth = item.width ?? 1200;
  const videoHeight = item.height ?? 750;
  const videoAspect = videoWidth / videoHeight > 1.7 ? '16-9' : '16-10';

  return createPortal(
    <div
      className="video-lightbox"
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        className="video-lightbox__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-lightbox-title"
      >
        <header className="video-lightbox__bar">
          <h2 id="video-lightbox-title" ref={titleRef} tabIndex={-1} className="video-lightbox__title">
            {item.title}
          </h2>
          <div className="video-lightbox__controls">
            <button
              type="button"
              className="video-lightbox__playback-btn"
              onClick={handleTogglePlayback}
              aria-label={isPlaying ? 'Pause expanded video' : 'Play expanded video'}
              aria-pressed={!isPlaying}
            >
              {isPlaying ? <VideoPauseIcon size={14} /> : <VideoPlayIcon size={14} />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className="video-lightbox__close"
              aria-label="Close expanded video"
              onClick={handleClose}
            >
              <StrokeIcon size={20}>
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </StrokeIcon>
            </button>
          </div>
        </header>

        <div className="video-lightbox__stage">
          <video
            ref={videoRef}
            className="video-lightbox__video"
            data-aspect={videoAspect}
            muted
            loop
            playsInline
            preload="auto"
            poster={item.poster}
            width={videoWidth}
            height={videoHeight}
            onLoadedMetadata={handleLoadedMetadata}
            aria-label={item.ariaLabel}
          >
            <source src={item.src} type={item.type ?? 'video/webm'} />
          </video>
        </div>
      </div>
    </div>,
    document.body,
  );
}
