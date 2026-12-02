import { useEffect, useState } from 'react';

// Top offset (-64px) matches --topbar-h so sections enter the active band just below the sticky topbar.
export const ACTIVE_SECTION_ROOT_MARGIN = '-64px 0px -60% 0px';

export function resolveActiveSection(
  orderedIds: readonly string[],
  intersecting: ReadonlySet<string>,
): string | null {
  for (const id of orderedIds) {
    if (intersecting.has(id)) {
      return id;
    }
  }
  return null;
}

export function useActiveSection(ids: readonly string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);
  const idsKey = ids.join('|');

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver !== 'function') {
      return;
    }

    const orderedIds = idsKey ? idsKey.split('|') : [];
    const elements = orderedIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) {
      setActiveId(null);
      return;
    }

    const intersecting = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          if (!id) {
            continue;
          }
          if (entry.isIntersecting) {
            intersecting.add(id);
          } else {
            intersecting.delete(id);
          }
        }
        setActiveId(resolveActiveSection(orderedIds, intersecting));
      },
      { rootMargin: ACTIVE_SECTION_ROOT_MARGIN },
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
    };
  }, [idsKey]);

  return activeId;
}
