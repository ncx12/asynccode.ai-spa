import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import USP from '../src/components/USP';
import AuditRail, { getAuditRailClassName } from '../src/components/audit-pipeline/AuditRail';
import {
  AUDIT_PIPELINE_MAX_STEPS,
  AUDIT_PIPELINE_MIN_STEPS,
  AUDIT_PIPELINE_STEPS,
  type AuditPipelineStep,
} from '../src/constants/auditPipeline';
import {
  SCROLL_PARALLAX_CSS_VAR,
  SCROLL_PARALLAX_MEDIA_QUERY,
} from '../src/hooks/useScrollParallax';
import {
  AUDIT_GRID_SCROLL_PARALLAX_PX,
  SHIFT_GLOW_SCROLL_PARALLAX_PX,
} from '../src/lib/parallax';

const projectRoot = resolve(__dirname, '..');

type GlobalPropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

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

let snapshots: GlobalPropertySnapshot[] = [];

let host: HTMLDivElement | null = null;
let root: Root | null = null;

function renderAuditRail(steps: readonly AuditPipelineStep[]): HTMLDivElement {
  if (root) {
    act(() => {
      root?.unmount();
    });
  }
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(<AuditRail steps={steps} />);
  });
  return host;
}

function countWords(text: string): number {
  return text
    .replace(/[—–]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function assertRenderedSteps(
  container: HTMLElement,
  expectedSteps: readonly AuditPipelineStep[],
  expectedModifierClass: string | null,
): void {
  const rail = container.querySelector('ol.audit-rail');
  expect(rail).not.toBeNull();

  if (expectedModifierClass) {
    expect(rail?.className).toBe(`audit-rail ${expectedModifierClass}`);
  } else {
    expect(rail?.className).toBe('audit-rail');
  }

  expect(container.querySelectorAll('[style]')).toHaveLength(0);

  const stepItems = Array.from(container.querySelectorAll<HTMLLIElement>('ol.audit-rail > li.audit-step'));
  expect(stepItems).toHaveLength(expectedSteps.length);

  const stepNumbers = stepItems.map((item) => item.querySelector('.audit-step-num')?.textContent?.trim());
  expect(stepNumbers).toEqual(
    expectedSteps.map((_, idx) => String(idx + 1).padStart(2, '0')),
  );

  stepItems.forEach((item, index) => {
    const expectedStep = expectedSteps[index]!;

    const numEl = item.querySelector('.audit-step-num');
    expect(numEl).not.toBeNull();
    expect(numEl?.getAttribute('aria-hidden')).toBe('true');

    // Node is the first child of li.audit-step (visual connector geometry contract)
    expect(item.firstElementChild?.classList.contains('audit-node')).toBe(true);

    const svg = item.querySelector('.audit-node svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('width')).toBe('32');
    expect(svg?.getAttribute('height')).toBe('32');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');

    const heading = item.querySelector('h3.audit-step-title');
    expect(heading?.textContent?.trim()).toBe(expectedStep.title);

    const desc = item.querySelector('p.audit-step-desc');
    expect(desc?.textContent?.trim()).toBe(expectedStep.description);

    const artifactList = item.querySelector('ul.audit-artifacts');
    if (expectedStep.artifacts.length === 0) {
      expect(artifactList).toBeNull();
      return;
    }

    expect(artifactList).not.toBeNull();
    expect(artifactList?.getAttribute('aria-label')).toBe('Artifacts');

    const chips = Array.from(artifactList!.querySelectorAll<HTMLLIElement>('li.audit-artifact'));
    expect(chips).toHaveLength(expectedStep.artifacts.length);

    chips.forEach((chip, chipIndex) => {
      const expectedArtifact = expectedStep.artifacts[chipIndex]!;
      const codeEl = chip.querySelector('code');
      const spanEl = chip.querySelector('span');

      if (expectedArtifact.kind === 'code') {
        expect(codeEl).not.toBeNull();
        expect(codeEl?.textContent).toBe(expectedArtifact.label);
        expect(spanEl).toBeNull();
      } else {
        expect(spanEl).not.toBeNull();
        expect(spanEl?.textContent).toBe(expectedArtifact.label);
        expect(codeEl).toBeNull();
      }
    });
  });
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'requestAnimationFrame'),
    snapshotProperty(window, 'cancelAnimationFrame'),
    snapshotProperty(window, 'innerHeight'),
    snapshotProperty(document, 'hidden'),
    snapshotProperty(window.screen, 'orientation'),
  ];
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    writable: true,
    value: 800,
  });
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  host = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  for (const snapshot of snapshots) {
    restoreProperty(snapshot);
  }
  snapshots = [];
});

describe('Audit pipeline module — data invariants, helper, and AuditRail rendering', () => {
  it('enforces AUDIT_PIPELINE_STEPS count in [3, 5], unique kebab-case IDs, word-count budgets, and artifacts per step', () => {
    expect(AUDIT_PIPELINE_MIN_STEPS).toBe(3);
    expect(AUDIT_PIPELINE_MAX_STEPS).toBe(5);
    expect(AUDIT_PIPELINE_STEPS.length).toBeGreaterThanOrEqual(AUDIT_PIPELINE_MIN_STEPS);
    expect(AUDIT_PIPELINE_STEPS.length).toBeLessThanOrEqual(AUDIT_PIPELINE_MAX_STEPS);

    const ids = AUDIT_PIPELINE_STEPS.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const step of AUDIT_PIPELINE_STEPS) {
      expect(step.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

      const titleWords = countWords(step.title);
      expect(titleWords, `Step "${step.id}" title exceeds 7 words`).toBeGreaterThan(0);
      expect(titleWords, `Step "${step.id}" title exceeds 7 words`).toBeLessThanOrEqual(7);

      const descriptionWords = countWords(step.description);
      expect(descriptionWords, `Step "${step.id}" description exceeds 26 words`).toBeGreaterThan(0);
      expect(descriptionWords, `Step "${step.id}" description exceeds 26 words`).toBeLessThanOrEqual(
        26,
      );

      expect(step.artifacts.length, `Step "${step.id}" must declare at least 1 artifact`).toBeGreaterThanOrEqual(
        1,
      );
      for (const artifact of step.artifacts) {
        expect(artifact.label.trim().length).toBeGreaterThan(0);
        expect(['code', 'text']).toContain(artifact.kind);
      }

      expect(step.icon).toBeTruthy();
    }
  });

  it('computes modifier classes in getAuditRailClassName for 2, 3, 4, 5, and 6 steps', () => {
    expect(getAuditRailClassName(2)).toBe('audit-rail');
    expect(getAuditRailClassName(3)).toBe('audit-rail audit-rail--steps-3');
    expect(getAuditRailClassName(4)).toBe('audit-rail audit-rail--steps-4');
    expect(getAuditRailClassName(5)).toBe('audit-rail audit-rail--steps-5');
    expect(getAuditRailClassName(6)).toBe('audit-rail');

    expect(getAuditRailClassName(0)).toBe('audit-rail');
    expect(getAuditRailClassName(-1)).toBe('audit-rail');
    expect(getAuditRailClassName(3.5)).toBe('audit-rail');
  });

  it('renders AuditRail with the 4 default steps including code and text artifact chips, 32x32 aria-hidden SVGs, and zero inline styles', () => {
    const container = renderAuditRail(AUDIT_PIPELINE_STEPS);
    assertRenderedSteps(container, AUDIT_PIPELINE_STEPS, 'audit-rail--steps-4');

    const codeLabels = Array.from(container.querySelectorAll('.audit-artifact code')).map(
      (el) => el.textContent,
    );
    const textLabels = Array.from(container.querySelectorAll('.audit-artifact span')).map(
      (el) => el.textContent,
    );
    expect(codeLabels).toEqual(['spec.md', 'plan.md', 'tasks.md', 'APPROVED', '*.asyncode.dev']);
    expect(textLabels).toEqual(['per-step cost log']);
  });

  it('renders AuditRail with a 3-step slice and applies the audit-rail--steps-3 modifier class', () => {
    const threeStepSlice = AUDIT_PIPELINE_STEPS.slice(0, 3);
    const container = renderAuditRail(threeStepSlice);
    assertRenderedSteps(container, threeStepSlice, 'audit-rail--steps-3');

    // Also verify a 3-step slice that includes both code and text artifacts
    const trailingThreeSlice = AUDIT_PIPELINE_STEPS.slice(1, 4);
    const trailingContainer = renderAuditRail(trailingThreeSlice);
    assertRenderedSteps(trailingContainer, trailingThreeSlice, 'audit-rail--steps-3');
  });

  it('handles empty steps, empty step artifacts, and out-of-range step counts gracefully', () => {
    const emptyContainer = renderAuditRail([]);
    expect(emptyContainer.querySelector('ol.audit-rail')).toBeNull();
    expect(emptyContainer.innerHTML).toBe('');

    const stepWithoutArtifacts: AuditPipelineStep = {
      ...AUDIT_PIPELINE_STEPS[0]!,
      id: 'no-artifacts-step',
      artifacts: [],
    };
    const sixSteps: readonly AuditPipelineStep[] = [
      ...AUDIT_PIPELINE_STEPS,
      stepWithoutArtifacts,
      { ...AUDIT_PIPELINE_STEPS[1]!, id: 'extra-step-six' },
    ];
    const fallbackContainer = renderAuditRail(sixSteps);
    assertRenderedSteps(fallbackContainer, sixSteps, null);
  });
});

describe('Section 3 (#capabilities) grid backdrop parallax — USP & CSS contract (T002)', () => {
  function installMatchMediaMock(
    initialMatchingQueries: readonly string[] = [SCROLL_PARALLAX_MEDIA_QUERY],
  ) {
    const activeQueries = new Set<string>(initialMatchingQueries);
    const changeListeners = new Map<(event: MediaQueryListEvent) => void, string>();

    const mockFn = vi.fn((query: string): MediaQueryList => ({
      get matches() {
        return activeQueries.has(query);
      },
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof listener === 'function') {
          changeListeners.set(listener as (event: MediaQueryListEvent) => void, query);
        }
      }),
      removeEventListener: vi.fn((type: string, listener: EventListenerOrEventListenerObject) => {
        if (type === 'change' && typeof listener === 'function') {
          changeListeners.delete(listener as (event: MediaQueryListEvent) => void);
        }
      }),
      dispatchEvent: vi.fn(() => true),
    }));

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: mockFn,
    });

    return {
      setQueryMatches: (query: string, nextMatches: boolean) => {
        if (nextMatches) {
          activeQueries.add(query);
        } else {
          activeQueries.delete(query);
        }
        for (const [listener, registeredQuery] of Array.from(changeListeners.entries())) {
          if (registeredQuery === query) {
            listener({
              matches: activeQueries.has(registeredQuery),
              media: registeredQuery,
            } as MediaQueryListEvent);
          }
        }
      },
    };
  }

  function installIntersectionObserverMock() {
    const instances: Array<{
      readonly disconnectSpy: ReturnType<typeof vi.fn>;
      readonly trigger: (isIntersecting: boolean) => void;
    }> = [];

    const mockCtor = vi.fn((callback: IntersectionObserverCallback) => {
      let observedTarget: Element | null = null;
      let disconnected = false;
      const disconnectSpy = vi.fn(() => {
        disconnected = true;
      });

      const observer: IntersectionObserver = {
        root: null,
        rootMargin: '0px',
        thresholds: [0],
        observe: vi.fn((element: Element) => {
          observedTarget = element;
          instances.push({
            disconnectSpy,
            trigger: (isIntersecting: boolean) => {
              if (disconnected || !observedTarget) return;
              callback(
                [
                  {
                    isIntersecting,
                    target: observedTarget,
                    intersectionRatio: isIntersecting ? 1 : 0,
                    boundingClientRect: observedTarget.getBoundingClientRect(),
                    intersectionRect: observedTarget.getBoundingClientRect(),
                    rootBounds: null,
                    time: 0,
                  } as IntersectionObserverEntry,
                ],
                observer,
              );
            },
          });
        }),
        unobserve: vi.fn(),
        disconnect: disconnectSpy,
        takeRecords: vi.fn(() => []),
      };
      return observer;
    });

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

    return {
      instances,
      setLatestIntersecting: (isIntersecting: boolean) => {
        const latest = instances[instances.length - 1];
        if (!latest) {
          throw new Error('Expected at least one IntersectionObserver instance');
        }
        latest.trigger(isIntersecting);
      },
    };
  }

  function installRafMock() {
    let nextId = 1;
    const callbacks = new Map<number, FrameRequestCallback>();

    const requestSpy = vi.fn((callback: FrameRequestCallback): number => {
      const id = nextId++;
      callbacks.set(id, callback);
      return id;
    });
    const cancelSpy = vi.fn((id: number): void => {
      callbacks.delete(id);
    });

    Object.defineProperty(window, 'requestAnimationFrame', {
      configurable: true,
      writable: true,
      value: requestSpy,
    });
    Object.defineProperty(window, 'cancelAnimationFrame', {
      configurable: true,
      writable: true,
      value: cancelSpy,
    });

    const flushNext = (timestamp = 16): void => {
      const first = callbacks.entries().next();
      if (first.done) return;
      const [id, callback] = first.value;
      callbacks.delete(id);
      callback(timestamp);
    };

    return {
      requestSpy,
      cancelSpy,
      pendingCount: () => callbacks.size,
      flushNext,
      flushUntilSettled: (startTimestamp = 16, stepMs = 16, maxFrames = 120): number => {
        let frames = 0;
        let ts = startTimestamp;
        while (callbacks.size > 0 && frames < maxFrames) {
          flushNext(ts);
          ts += stepMs;
          frames += 1;
        }
        return frames;
      },
    };
  }

  function renderUsp() {
    if (root) {
      act(() => {
        root?.unmount();
      });
    }
    host = document.createElement('div');
    document.body.innerHTML = '';
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root?.render(<USP />);
    });

    const section = host.querySelector<HTMLElement>('section#capabilities.section-audit');
    const backdrop = section?.querySelector<HTMLDivElement>(':scope > div.audit-grid-backdrop');
    const container = section?.querySelector<HTMLDivElement>(':scope > div.container');
    const header = section?.querySelector<HTMLElement>('header.section-header');
    const rail = section?.querySelector<HTMLOListElement>('ol.audit-rail');
    const steps = Array.from(section?.querySelectorAll<HTMLLIElement>('li.audit-step') ?? []);

    if (!section || !backdrop || !container || !header || !rail || steps.length !== 4) {
      throw new Error('Expected USP section, backdrop, container, header, rail, and 4 steps');
    }

    const left = 100;
    const top = 200;
    const width = 800;
    const height = 400;
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      x: left,
      y: top,
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      toJSON: () => ({}),
    });

    return { section, backdrop, container, header, rail, steps };
  }

  function readScrollOffset(el: HTMLElement): number {
    const rawY = el.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR);
    return rawY === '' ? Number.NaN : Number.parseFloat(rawY);
  }

  it('renders decorative .audit-grid-backdrop with aria-hidden="true", clamps vertical scroll amplitude strictly to ±96 px, ignores pointer/tilt, and writes --scroll-parallax-y only on the backdrop layer', () => {
    expect(AUDIT_GRID_SCROLL_PARALLAX_PX).toBe(96);
    expect(AUDIT_GRID_SCROLL_PARALLAX_PX).toBeGreaterThan(0);
    expect(AUDIT_GRID_SCROLL_PARALLAX_PX).toBeLessThanOrEqual(128);
    expect(AUDIT_GRID_SCROLL_PARALLAX_PX).toBeLessThan(SHIFT_GLOW_SCROLL_PARALLAX_PX);

    installMatchMediaMock([SCROLL_PARALLAX_MEDIA_QUERY, '(pointer: coarse)']);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, backdrop, container, header, rail, steps } = renderUsp();
    const sectionAddSpy = vi.spyOn(section, 'addEventListener');

    // Decorative backdrop semantics & initial zero-inline-style invariant
    expect(section.firstElementChild).toBe(backdrop);
    expect(backdrop.getAttribute('aria-hidden')).toBe('true');
    expect(backdrop.getAttribute('role')).toBeNull();
    expect(backdrop.hasAttribute('tabindex')).toBe(false);
    expect(backdrop.childElementCount).toBe(0);
    expect(backdrop.textContent).toBe('');
    expect(section.querySelectorAll('[style]')).toHaveLength(0);

    // Centered initially (top = 200, height = 400, vh = 800) -> 0px
    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('0px');
    expect(sectionAddSpy).not.toHaveBeenCalled();

    // Entering from bottom (top = 800) & below viewport (top = 1600) -> clamped to -96px
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      x: 100,
      y: 1600,
      left: 100,
      top: 1600,
      width: 800,
      height: 400,
      right: 900,
      bottom: 2000,
      toJSON: () => ({}),
    });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(32);
    });
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-96px');
    expect(readScrollOffset(backdrop)).toBe(-96);

    // Exiting top (top = -400) & above viewport (top = -1200) -> clamped to +96px
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      x: 100,
      y: -1200,
      left: 100,
      top: -1200,
      width: 800,
      height: 400,
      right: 900,
      bottom: -800,
      toJSON: () => ({}),
    });
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      rafCtrl.flushNext(48);
    });
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('96px');
    expect(readScrollOffset(backdrop)).toBe(96);

    // Mouse, touch, and deviceorientation events have zero effect on Section 3 backdrop
    const rafCallsBeforePointer = rafCtrl.requestSpy.mock.calls.length;
    act(() => {
      section.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: 900, clientY: 600 }),
      );
      const touchStart = new Event('touchstart', { bubbles: true, cancelable: true });
      Object.defineProperty(touchStart, 'touches', {
        configurable: true,
        value: [{ clientX: 900, clientY: 200 }],
      });
      section.dispatchEvent(touchStart);

      const tilted = new Event('deviceorientation');
      Object.defineProperty(tilted, 'beta', { configurable: true, value: 50 });
      Object.defineProperty(tilted, 'gamma', { configurable: true, value: -20 });
      window.dispatchEvent(tilted);
    });
    expect(rafCtrl.requestSpy).toHaveBeenCalledTimes(rafCallsBeforePointer);
    expect(backdrop.style.getPropertyValue('--parallax-x')).toBe('');
    expect(backdrop.style.getPropertyValue('--parallax-y')).toBe('');
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('96px');

    // Only the decorative backdrop receives inline styles; section & content stay completely untouched
    expect(section.getAttribute('style')).toBeNull();
    expect(container.getAttribute('style')).toBeNull();
    expect(header.getAttribute('style')).toBeNull();
    expect(rail.getAttribute('style')).toBeNull();
    for (const step of steps) {
      expect(step.getAttribute('style')).toBeNull();
    }
    expect(Array.from(section.querySelectorAll('[style]'))).toEqual([backdrop]);
  });

  it('keeps .audit-grid-backdrop completely static without --scroll-parallax-y under prefers-reduced-motion: reduce (initial and runtime toggle)', () => {
    const mqlCtrl = installMatchMediaMock([]);
    const observerCtrl = installIntersectionObserverMock();
    const rafCtrl = installRafMock();

    const { section, backdrop } = renderUsp();

    // Initially reduced motion: no observer, no scheduled rAF, no --scroll-parallax-y property
    expect(observerCtrl.instances).toHaveLength(0);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.requestSpy).not.toHaveBeenCalled();
    expect(backdrop.getAttribute('style')).toBeNull();
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');

    // Enabling motion at runtime activates scroll parallax, and toggling back to reduce cancels rAF & clears var
    act(() => {
      mqlCtrl.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, true);
    });
    expect(observerCtrl.instances).toHaveLength(1);

    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({
      x: 100,
      y: 500,
      left: 100,
      top: 500,
      width: 800,
      height: 400,
      right: 900,
      bottom: 900,
      toJSON: () => ({}),
    });

    act(() => {
      observerCtrl.setLatestIntersecting(true);
      rafCtrl.flushNext(16);
    });
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('-48px');

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    expect(rafCtrl.pendingCount()).toBe(1);

    act(() => {
      mqlCtrl.setQueryMatches(SCROLL_PARALLAX_MEDIA_QUERY, false);
    });
    expect(observerCtrl.instances[0]!.disconnectSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.cancelSpy).toHaveBeenCalledTimes(1);
    expect(rafCtrl.pendingCount()).toBe(0);
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');
  });

  it('enforces the CSS contract for .section-audit .audit-grid-backdrop overscan, phase, vertical transform-only motion, and removal of .section-audit::before', () => {
    const sectionsCss = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf8');

    expect(sectionsCss).not.toMatch(/\.section-audit::before\b/);

    const sectionAuditMatch = sectionsCss.match(/(?:^|\n)\.section-audit\s*\{([\s\S]*?)\}/);
    expect(sectionAuditMatch).not.toBeNull();
    const sectionAuditBody = sectionAuditMatch![1]!;
    expect(sectionAuditBody).toContain('position: relative;');
    expect(sectionAuditBody).toContain('isolation: isolate;');
    expect(sectionAuditBody).toContain('overflow: hidden;');

    const backdropMatch = sectionsCss.match(
      /(?:^|\n)\.section-audit\s+\.audit-grid-backdrop\s*\{([\s\S]*?)\}/,
    );
    expect(backdropMatch).not.toBeNull();
    const backdropBody = backdropMatch![1]!;
    expect(backdropBody).not.toMatch(/\bcontent\s*:/);
    expect(backdropBody).toContain('position: absolute;');
    expect(backdropBody).toContain('inset: calc(-1 * var(--space-128));');
    expect(backdropBody).toContain('z-index: -1;');
    expect(backdropBody).toContain('pointer-events: none;');
    expect(backdropBody).toContain('linear-gradient(var(--audit-grid-line) 1px, transparent 1px)');
    expect(backdropBody).toContain(
      'linear-gradient(90deg, var(--audit-grid-line) 1px, transparent 1px)',
    );
    expect(backdropBody).toContain('background-size: var(--space-32) var(--space-32);');
    expect(backdropBody).toContain('background-position: center top;');
    expect(backdropBody).toContain(
      '-webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 55%, #000000 35%, transparent 80%);',
    );
    expect(backdropBody).toContain(
      'mask-image: radial-gradient(ellipse 70% 60% at 50% 55%, #000000 35%, transparent 80%);',
    );
    expect(backdropBody).toContain(
      'transform: translate3d(0, calc(var(--scroll-parallax-y, 0px) * -1), 0);',
    );
    expect(backdropBody).toContain('* -1');
    expect(backdropBody).not.toContain('--parallax-x');
    expect(backdropBody).not.toContain('--parallax-y');

    // Invariants: no will-change, transition, animation, animation-timeline, perspective, or background-attachment
    expect(backdropBody).not.toMatch(/\bwill-change\s*:/);
    expect(backdropBody).not.toMatch(/\btransition\s*:/);
    expect(backdropBody).not.toMatch(/\banimation\s*:/);
    expect(backdropBody).not.toMatch(/\banimation-timeline\s*:/);
    expect(backdropBody).not.toMatch(/\bperspective\s*:/);
    expect(backdropBody).not.toMatch(/\bbackground-attachment\s*:/);

    // Glow ::after remains intact
    const glowAfterMatch = sectionsCss.match(/(?:^|\n)\.section-audit::after\s*\{([\s\S]*?)\}/);
    expect(glowAfterMatch).not.toBeNull();
    expect(glowAfterMatch![1]).toContain('z-index: -1;');
    expect(glowAfterMatch![1]).toContain('pointer-events: none;');
    expect(glowAfterMatch![1]).toContain('var(--audit-glow)');
  });
});
