import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import VideoLightbox from './VideoLightbox';

export interface VideoSyncState {
  readonly currentTime: number;
  readonly isPlaying: boolean;
}

export interface VideoLightboxItem {
  readonly src: string;
  readonly type?: string;
  readonly poster?: string;
  readonly title: string;
  readonly ariaLabel: string;
  readonly width?: number;
  readonly height?: number;
  readonly initialTime: number;
  readonly initialPlaying: boolean;
  readonly sourceVideo?: HTMLVideoElement | null;
  readonly triggerElement?: HTMLElement | null;
  readonly onSyncBack?: (state: VideoSyncState) => void;
}

export interface VideoLightboxContextValue {
  readonly openVideoLightbox: (item: VideoLightboxItem) => void;
}

const VideoLightboxContext = createContext<VideoLightboxContextValue>({
  openVideoLightbox: () => {},
});

export interface VideoLightboxProviderProps {
  readonly children: ReactNode;
}

export function VideoLightboxProvider({ children }: VideoLightboxProviderProps) {
  const [activeItem, setActiveItem] = useState<VideoLightboxItem | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const activeItemRef = useRef<VideoLightboxItem | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openVideoLightbox = useCallback((item: VideoLightboxItem) => {
    if (activeItemRef.current === null) {
      if (item.triggerElement) {
        returnFocusRef.current = item.triggerElement;
      } else if (document.activeElement instanceof HTMLElement) {
        returnFocusRef.current = document.activeElement;
      }
    }

    item.sourceVideo?.pause?.();
    activeItemRef.current = item;
    setActiveItem(item);
    setOpenCount((count) => count + 1);
  }, []);

  const handleClose = useCallback((syncState: VideoSyncState) => {
    const closingItem = activeItemRef.current;
    activeItemRef.current = null;
    setActiveItem(null);
    closingItem?.onSyncBack?.(syncState);
  }, []);

  useEffect(() => {
    if (activeItem !== null) return;
    const trigger = returnFocusRef.current;
    if (!trigger) return;
    returnFocusRef.current = null;
    if (trigger.isConnected) {
      trigger.focus({ preventScroll: true });
    }
  }, [activeItem]);

  const contextValue = useMemo<VideoLightboxContextValue>(
    () => ({ openVideoLightbox }),
    [openVideoLightbox],
  );

  return (
    <VideoLightboxContext.Provider value={contextValue}>
      {children}
      {activeItem !== null && (
        <VideoLightbox key={openCount} item={activeItem} onClose={handleClose} />
      )}
    </VideoLightboxContext.Provider>
  );
}

export function useVideoLightbox(): VideoLightboxContextValue {
  return useContext(VideoLightboxContext);
}
