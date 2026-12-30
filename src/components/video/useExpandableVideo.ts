import {
  createElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type MouseEvent,
  type RefObject,
  type SetStateAction,
} from 'react';
import StrokeIcon from '../icons/StrokeIcon';
import { useVideoLightbox } from './VideoLightboxProvider';

export function prefersReducedMotionNow(): boolean {
  return Boolean(
    typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)')?.matches,
  );
}

export function VideoPlayIcon({ size }: { readonly size: number }) {
  return createElement(StrokeIcon, {
    size,
    children: createElement('polygon', { points: '6 4 20 12 6 20 6 4' }),
  });
}

export function VideoPauseIcon({ size }: { readonly size: number }) {
  return createElement(StrokeIcon, {
    size,
    children: [
      createElement('rect', { key: 'l', x: '6', y: '4', width: '4', height: '16' }),
      createElement('rect', { key: 'r', x: '14', y: '4', width: '4', height: '16' }),
    ],
  });
}

export function VideoExpandIcon({ size }: { readonly size: number }) {
  return createElement(StrokeIcon, {
    size,
    children: [
      createElement('polyline', { key: 'tr', points: '15 3 21 3 21 9' }),
      createElement('polyline', { key: 'bl', points: '9 21 3 21 3 15' }),
      createElement('line', { key: 'l1', x1: '21', y1: '3', x2: '14', y2: '10' }),
      createElement('line', { key: 'l2', x1: '3', y1: '21', x2: '10', y2: '14' }),
    ],
  });
}

export interface UseExpandableVideoOptions {
  readonly src: string;
  readonly type?: string;
  readonly poster?: string;
  readonly title: string;
  readonly ariaLabel: string;
  readonly width?: number;
  readonly height?: number;
  readonly eager?: boolean;
  readonly onSyncTime?: (currentTime: number) => void;
}

export interface UseExpandableVideoResult {
  readonly videoRef: RefObject<HTMLVideoElement>;
  readonly expandTriggerRef: RefObject<HTMLButtonElement>;
  readonly isPlaying: boolean;
  readonly setIsPlaying: Dispatch<SetStateAction<boolean>>;
  readonly prefersReducedMotion: boolean;
  readonly preload: 'metadata' | 'none';
  readonly handleTogglePlayback: (event?: MouseEvent<HTMLButtonElement>) => void;
  readonly handleOpenLightbox: (event?: MouseEvent<HTMLElement>) => void;
  readonly handleMediaClick: (event: MouseEvent<HTMLElement>) => void;
}

const VIEWPORT_OBSERVER_ROOT_MARGIN = '250px 0px';

export function useExpandableVideo({
  src,
  type,
  poster,
  title,
  ariaLabel,
  width,
  height,
  eager = false,
  onSyncTime,
}: UseExpandableVideoOptions): UseExpandableVideoResult {
  const { openVideoLightbox } = useVideoLightbox();
  const videoRef = useRef<HTMLVideoElement>(null);
  const expandTriggerRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = prefersReducedMotionNow();
  const [isPlaying, setIsPlayingState] = useState<boolean>(() => !prefersReducedMotion);
  const [preload, setPreload] = useState<'metadata' | 'none'>(() =>
    eager ? 'metadata' : 'none',
  );
  const isPlayingRef = useRef<boolean>(isPlaying);
  const userPausedRef = useRef<boolean>(false);
  const isLightboxOpenRef = useRef<boolean>(false);
  const onSyncTimeRef = useRef(onSyncTime);

  onSyncTimeRef.current = onSyncTime;

  const setIsPlaying = useCallback<Dispatch<SetStateAction<boolean>>>((value) => {
    setIsPlayingState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      isPlayingRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    if (eager) {
      setPreload('metadata');
    }
  }, [eager]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !prefersReducedMotionNow()) return;

    video.pause?.();
    setIsPlaying(false);
  }, [setIsPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver !== 'function') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;

        if (entry.isIntersecting) {
          setPreload('metadata');
          if (
            !userPausedRef.current &&
            !isLightboxOpenRef.current &&
            !prefersReducedMotionNow() &&
            !isPlayingRef.current
          ) {
            const playPromise = video.play?.();
            setIsPlaying(true);
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                setIsPlaying(false);
              });
            }
          }
        } else if (isPlayingRef.current) {
          video.pause?.();
          setIsPlaying(false);
        }
      },
      { rootMargin: VIEWPORT_OBSERVER_ROOT_MARGIN },
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
    };
  }, [setIsPlaying]);

  const handleTogglePlayback = useCallback(
    (event?: MouseEvent<HTMLButtonElement>) => {
      event?.stopPropagation();
      const video = videoRef.current;
      if (!video) return;

      if (isPlayingRef.current) {
        userPausedRef.current = true;
        video.pause?.();
        setIsPlaying(false);
      } else {
        userPausedRef.current = false;
        setPreload('metadata');
        const playPromise = video.play?.();
        setIsPlaying(true);
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setIsPlaying(false);
          });
        }
      }
    },
    [setIsPlaying],
  );

  const handleOpenLightbox = useCallback(
    (event?: MouseEvent<HTMLElement>) => {
      event?.stopPropagation();
      const video = videoRef.current;
      const currentTime =
        video && Number.isFinite(video.currentTime) ? video.currentTime : 0;

      isLightboxOpenRef.current = true;

      openVideoLightbox({
        src,
        type,
        poster,
        title,
        ariaLabel,
        width,
        height,
        initialTime: currentTime,
        initialPlaying: isPlayingRef.current,
        sourceVideo: video,
        triggerElement: expandTriggerRef.current,
        onSyncBack: ({ currentTime: syncedTime, isPlaying: syncedPlaying }) => {
          isLightboxOpenRef.current = false;
          userPausedRef.current = !syncedPlaying;

          const targetVideo = videoRef.current;
          if (targetVideo && Number.isFinite(syncedTime)) {
            try {
              targetVideo.currentTime = syncedTime;
            } catch {
              // Ignore seek errors in environments without media playback (e.g. jsdom).
            }
          }

          onSyncTimeRef.current?.(syncedTime);

          if (!targetVideo) {
            setIsPlaying(syncedPlaying);
            return;
          }

          if (syncedPlaying) {
            setPreload('metadata');
            const playPromise = targetVideo.play?.();
            setIsPlaying(true);
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                setIsPlaying(false);
              });
            }
          } else {
            targetVideo.pause?.();
            setIsPlaying(false);
          }
        },
      });
    },
    [ariaLabel, height, openVideoLightbox, poster, setIsPlaying, src, title, type, width],
  );

  const handleMediaClick = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('button')) return;
      handleOpenLightbox();
    },
    [handleOpenLightbox],
  );

  return {
    videoRef: videoRef as RefObject<HTMLVideoElement>,
    expandTriggerRef: expandTriggerRef as RefObject<HTMLButtonElement>,
    isPlaying,
    setIsPlaying,
    prefersReducedMotion,
    preload,
    handleTogglePlayback,
    handleOpenLightbox,
    handleMediaClick,
  };
}
