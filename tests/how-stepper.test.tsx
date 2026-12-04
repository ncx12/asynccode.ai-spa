import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HowItWorks from '../src/components/HowItWorks';
import HowStepper, { resolveNextStageIndex } from '../src/components/how-it-works/HowStepper';
import { HOW_LAYOUT_MEDIA_QUERY } from '../src/components/how-it-works/useHowLayoutMode';
import { HOW_PROGRESS_CSS_VAR } from '../src/components/how-it-works/useStageScroll';

const projectRoot = resolve(__dirname, '..');

type GlobalPropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

interface MockObserverInstance {
  readonly options: IntersectionObserverInit | undefined;
  readonly observedElements: Element[];
  readonly disconnectSpy: ReturnType<typeof vi.fn>;
  readonly triggerEntries: (
    items: readonly { readonly target: Element; readonly isIntersecting: boolean }[],
  ) => void;
}

function snapshotProperty(target: object, key: PropertyKey): GlobalPropertySnapshot {
  return {
    target,
    key,
    descriptor: Object.getOwnPropertyDescriptor(target, key),
  };
}

function restoreProperty({ target, key, descriptor }: GlobalPropertySnapshot): void {
  if (descriptor) {
    Object.defineProperty(target, key, descriptor);
  } else {
    Reflect.deleteProperty(target, key);
  }
}

function installIntersectionObserverMock() {
  const instances: MockObserverInstance[] = [];

  const mockCtor = vi.fn(
    (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
      const observedElements: Element[] = [];
      let disconnected = false;
      const disconnectSpy = vi.fn(() => {
        disconnected = true;
      });

      const emptyRect: DOMRect = {
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        right: 0,
        bottom: 0,
        toJSON: () => ({}),
      };

      const observer: IntersectionObserver = {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? '0px',
        thresholds: [0],
        observe: vi.fn((el: Element) => {
          observedElements.push(el);
        }),
        unobserve: vi.fn(),
        disconnect: disconnectSpy,
        takeRecords: vi.fn(() => []),
      };

      instances.push({
        options,
        observedElements,
        disconnectSpy,
        triggerEntries: (items) => {
          if (disconnected) {
            return;
          }
          const entries = items.map(
            ({ target, isIntersecting }) =>
              ({
                target,
                isIntersecting,
                intersectionRatio: isIntersecting ? 1 : 0,
                boundingClientRect: emptyRect,
                intersectionRect: emptyRect,
                rootBounds: null,
                time: 0,
              }) as IntersectionObserverEntry,
          );
          callback(entries, observer);
        },
      });

      return observer;
    },
  );

  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });
  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });

  return { instances, mockCtor };
}

function installDesktopMatchMediaMock(initialDesktop: boolean) {
  let isDesktop = initialDesktop;
  const listeners = new Set<() => void>();

  const matchMediaMock = vi.fn((query: string) => ({
    get matches() {
      return query === HOW_LAYOUT_MEDIA_QUERY ? isDesktop : false;
    },
    media: query,
    onchange: null,
    addListener: vi.fn((cb: () => void) => {
      if (query === HOW_LAYOUT_MEDIA_QUERY) {
        listeners.add(cb);
      }
    }),
    removeListener: vi.fn((cb: () => void) => {
      listeners.delete(cb);
    }),
    addEventListener: vi.fn((event: string, cb: () => void) => {
      if (event === 'change' && query === HOW_LAYOUT_MEDIA_QUERY) {
        listeners.add(cb);
      }
    }),
    removeEventListener: vi.fn((_event: string, cb: () => void) => {
      listeners.delete(cb);
    }),
    dispatchEvent: vi.fn(() => true),
  }));

  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMediaMock,
  });

  return {
    setDesktop: (next: boolean) => {
      isDesktop = next;
      for (const cb of Array.from(listeners)) {
        cb();
      }
    },
  };
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: GlobalPropertySnapshot[] = [];

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'innerHeight'),
    snapshotProperty(HTMLElement.prototype, 'scrollIntoView'),
  ];
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    writable: true,
    value: 800,
  });
});

afterEach(() => {
  if (root) {
    act(() => {
      root?.unmount();
    });
    root = null;
  }
  host = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  for (const snapshot of snapshots) {
    restoreProperty(snapshot);
  }
  snapshots = [];
});

function mountElement(element: ReactElement): HTMLDivElement {
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(element);
  });
  return host;
}

describe('resolveNextStageIndex pure helper (#281 T007)', () => {
  it('handles vertical/horizontal arrows with wrap-around, Home/End, and ignores unrelated keys', () => {
    expect(resolveNextStageIndex('ArrowDown', 0, 4)).toBe(1);
    expect(resolveNextStageIndex('ArrowRight', 3, 4)).toBe(0);
    expect(resolveNextStageIndex('ArrowUp', 0, 4)).toBe(3);
    expect(resolveNextStageIndex('ArrowLeft', 2, 4)).toBe(1);
    expect(resolveNextStageIndex('Home', 3, 4)).toBe(0);
    expect(resolveNextStageIndex('End', 0, 4)).toBe(3);
    expect(resolveNextStageIndex('Tab', 1, 4)).toBeNull();
    expect(resolveNextStageIndex('ArrowDown', 0, 0)).toBeNull();
  });
});

describe('HowStepper ARIA, roving tabIndex, keyboard focus, and scroll sync (#281 T007)', () => {
  it('renders vertical tablist with phrasing-only tab children, 4 tabpanels with data-active, and switches via click and keyboard', () => {
    installIntersectionObserverMock();
    installDesktopMatchMediaMock(true);

    const container = mountElement(<HowStepper />);

    const tablist = container.querySelector<HTMLDivElement>('[role="tablist"]')!;
    expect(tablist).not.toBeNull();
    expect(tablist.getAttribute('aria-orientation')).toBe('vertical');
    expect(tablist.getAttribute('aria-labelledby')).toBe('how-heading');

    // Only role="tab" buttons inside tablist
    const tabs = Array.from(tablist.children) as HTMLButtonElement[];
    expect(tabs).toHaveLength(4);
    for (const tab of tabs) {
      expect(tab.tagName).toBe('BUTTON');
      expect(tab.getAttribute('role')).toBe('tab');
      expect(tab.getAttribute('type')).toBe('button');
      expect(tab.querySelectorAll('div, p, h1, h2, h3, h4, h5, h6, ul, ol')).toHaveLength(0);
    }

    const panels = Array.from(container.querySelectorAll<HTMLDivElement>('[role="tabpanel"]'));
    expect(panels).toHaveLength(4);
    for (const panel of panels) {
      expect(panel.querySelector('dl.how-contract')).not.toBeNull();
    }

    // Default active stage: 01 (delegate)
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(panels.map((p) => p.getAttribute('data-active'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(panels.map((p) => p.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(panels[0]?.getAttribute('aria-labelledby')).toBe('how-tab-title-delegate');

    // Click stage 03 (implement)
    const scrollIntoViewSpy = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      writable: true,
      value: scrollIntoViewSpy,
    });

    act(() => {
      tabs[2]!.click();
    });
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual([
      'false',
      'false',
      'true',
      'false',
    ]);
    expect(panels.map((p) => p.getAttribute('data-active'))).toEqual([
      'false',
      'false',
      'true',
      'false',
    ]);
    expect(scrollIntoViewSpy).not.toHaveBeenCalled();

    // Active role chips reflect Developer on stage 03
    const activeRoles = Array.from(
      container.querySelectorAll('.how-panel-column .how-role[data-active="true"]'),
    ).map((el) => el.childNodes[0]?.textContent?.trim());
    expect(activeRoles).toEqual(['Developer']);

    // Keyboard navigation: focus without scroll when inside viewport, scrollIntoView when outside
    vi.spyOn(tabs[3]!, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 100,
      left: 0,
      top: 100,
      width: 300,
      height: 300,
      right: 300,
      bottom: 400,
      toJSON: () => ({}),
    });

    act(() => {
      tabs[2]!.focus();
      tabs[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(document.activeElement).toBe(tabs[3]);
    expect(tabs[3]!.getAttribute('aria-selected')).toBe('true');
    expect(panels[3]!.getAttribute('data-active')).toBe('true');
    expect(scrollIntoViewSpy).not.toHaveBeenCalled();

    // Wrap-around ArrowRight from 04 -> 01 when tab 01 is above viewport (top < 0)
    vi.spyOn(tabs[0]!, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: -350,
      left: 0,
      top: -350,
      width: 300,
      height: 300,
      right: 300,
      bottom: -50,
      toJSON: () => ({}),
    });

    act(() => {
      tabs[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(document.activeElement).toBe(tabs[0]);
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true');
    expect(scrollIntoViewSpy).toHaveBeenCalledTimes(1);
    expect(scrollIntoViewSpy).toHaveBeenCalledWith({ block: 'center' });

    // End -> 04, Home -> 01, ArrowUp -> 04, Ctrl+ArrowDown ignored
    act(() => {
      tabs[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(tabs[3]!.getAttribute('aria-selected')).toBe('true');

    act(() => {
      tabs[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    });
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true');

    act(() => {
      tabs[0]!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', ctrlKey: true, bubbles: true }),
      );
    });
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true');
  });

  it('switches HowItWorks between tabs and list modes across the 1024px breakpoint and updates progress without stealing focus', () => {
    const observerCtrl = installIntersectionObserverMock();
    const mediaCtrl = installDesktopMatchMediaMock(true);

    const container = mountElement(<HowItWorks />);
    expect(container.querySelector('[role="tablist"]')).not.toBeNull();
    expect(container.querySelector('ol.how-list')).toBeNull();

    const track = container.querySelector<HTMLDivElement>('.how-track')!;
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: -100,
      left: 0,
      top: -100,
      width: 2,
      height: 1000,
      right: 2,
      bottom: 900,
      toJSON: () => ({}),
    });

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    const tabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

    // IntersectionObserver activates stage 02 without moving focus
    act(() => {
      observerCtrl.instances[0]!.triggerEntries([{ target: tabs[1]!, isIntersecting: true }]);
    });
    expect(tabs[1]!.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).not.toBe(tabs[1]);

    // Resize below 1024px switches cleanly to static list mode with inline RoleChips + ArtifactPanel
    act(() => {
      mediaCtrl.setDesktop(false);
    });
    expect(container.querySelector('[role="tablist"]')).toBeNull();
    const stageItems = Array.from(container.querySelectorAll('ol.how-list > li.how-stage'));
    expect(stageItems).toHaveLength(4);
    expect(container.querySelectorAll('ol.how-list dl.how-contract')).toHaveLength(4);
    expect(container.querySelectorAll('ol.how-list .how-window')).toHaveLength(4);
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('');
  });
});

describe('Section 4 (#how) CSS layout, sticky panel, and reduced-motion contract (#281 T008)', () => {
  it('removes legacy .how-grid/.how-card*, sets overflow: clip + sticky panel, and isolates all .how-* transitions/animations to prefers-reduced-motion: no-preference', () => {
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');

    // Legacy static card selectors removed everywhere (including media queries)
    expect(sectionsCss).not.toMatch(/\.how-grid\b/);
    expect(sectionsCss).not.toMatch(/\.how-card\b/);
    expect(sectionsCss).not.toMatch(/\.how-card-title\b/);
    expect(sectionsCss).not.toMatch(/\.how-card-desc\b/);

    // Section container uses overflow: clip (never overflow: hidden, preserving sticky)
    const sectionHowMatch = sectionsCss.match(/(?:^|\n)\.section-how\s*\{([\s\S]*?)\}/);
    expect(sectionHowMatch).not.toBeNull();
    expect(sectionHowMatch![1]).toContain('position: relative;');
    expect(sectionHowMatch![1]).toContain('isolation: isolate;');
    expect(sectionHowMatch![1]).toContain('overflow: clip;');
    expect(sectionHowMatch![1]).not.toContain('overflow: hidden');

    // Sticky right column + desktop 5fr / 7fr layout + mobile static list + role chips + focus-visible
    expect(sectionsCss).toMatch(
      /\.how-layout\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*5fr\)\s+minmax\(0,\s*7fr\);/,
    );
    expect(sectionsCss).toMatch(
      /\.how-panel-column\s*\{[\s\S]*?position:\s*sticky;[\s\S]*?top:\s*calc\(var\(--topbar-h\)\s*\+\s*var\(--space-24\)\);/,
    );
    expect(sectionsCss).toMatch(
      /\.how-track-fill\s*\{[\s\S]*?transform:\s*scaleY\(var\(--how-progress,\s*0\)\);[\s\S]*?transform-origin:\s*top;/,
    );
    expect(sectionsCss).not.toMatch(/\.how-track-fill\s*\{[^}]*transition\s*:/);
    expect(sectionsCss).toMatch(/\.how-list\s*\{[\s\S]*?max-width:\s*720px;/);
    expect(sectionsCss).toMatch(
      /\.how-role\[data-active='true'\]\s*\{[\s\S]*?border:\s*1px solid var\(--color-fg\);[\s\S]*?font-weight:\s*700;/,
    );
    expect(sectionsCss).toMatch(
      /\.how-tab:focus-visible,\s*\.how-panel:focus-visible\s*\{[\s\S]*?outline-offset:\s*-2px;/,
    );

    // Crossfade and @keyframes howType exist inside @media (prefers-reduced-motion: no-preference)
    expect(sectionsCss).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[\s\S]*?@keyframes\s+howType\s*\{[\s\S]*?\.how-panel\[data-active='true'\]\s+\.how-log-line\s*\{\s*animation:\s*howType\s+500ms\s+steps\(24,\s*end\)\s+both;/,
    );

    // Zero transitions or animations on .how-* rules outside @media (prefers-reduced-motion: no-preference)
    const withoutNoPreferenceBlocks = sectionsCss.replace(
      /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g,
      '',
    );
    const howBlocksOutsideNoPreference = Array.from(
      withoutNoPreferenceBlocks.matchAll(/([^{}]*\.how-[^{}]*)\{([^{}]*)\}/g),
    );
    expect(howBlocksOutsideNoPreference.length).toBeGreaterThan(0);
    for (const match of howBlocksOutsideNoPreference) {
      const selector = match[1]?.trim() ?? '';
      const body = match[2] ?? '';
      expect(body, `Unexpected transition/animation outside no-preference in ${selector}`).not.toMatch(
        /\b(transition|animation)\s*:/,
      );
    }
  });
});
