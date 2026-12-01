import { useEffect, useState } from 'react';

export type HowLayoutMode = 'tabs' | 'list';

export const HOW_LAYOUT_MEDIA_QUERY = '(min-width: 1024px)';

function supportsLayoutTracking(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    typeof window.IntersectionObserver === 'function'
  );
}

function computeHowLayoutMode(): HowLayoutMode {
  if (!supportsLayoutTracking()) {
    return 'list';
  }
  return window.matchMedia(HOW_LAYOUT_MEDIA_QUERY).matches ? 'tabs' : 'list';
}

export function useHowLayoutMode(): HowLayoutMode {
  const [mode, setMode] = useState<HowLayoutMode>(computeHowLayoutMode);

  useEffect(() => {
    if (!supportsLayoutTracking()) {
      return;
    }

    const query = window.matchMedia(HOW_LAYOUT_MEDIA_QUERY);
    const sync = (): void => {
      setMode(computeHowLayoutMode());
    };

    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', sync);
    } else if (typeof query.addListener === 'function') {
      query.addListener(sync);
    }
    sync();

    return () => {
      if (typeof query.removeEventListener === 'function') {
        query.removeEventListener('change', sync);
      } else if (typeof query.removeListener === 'function') {
        query.removeListener(sync);
      }
    };
  }, []);

  return mode;
}
