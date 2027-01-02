import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HowItWorks from '../src/components/HowItWorks';
import { HOW_LAYOUT_MEDIA_QUERY } from '../src/components/how-it-works/useHowLayoutMode';
import {
  HOW_PROGRESS_CSS_VAR,
  computeStageProgress,
  computeStageRootMargin,
} from '../src/components/how-it-works/useStageScroll';
import {
  FACTORY_CONSTITUTION_PRINCIPLES,
  HOW_PILLARS,
  HOW_SDLC_LOOP,
  HOW_STAGES,
} from '../src/constants/howItWorks';
import { SCROLL_PARALLAX_CSS_VAR, SCROLL_PARALLAX_MEDIA_QUERY } from '../src/hooks/useScrollParallax';
import { HOW_GRID_SCROLL_PARALLAX_PX } from '../src/lib/parallax';

const projectRoot = resolve(__dirname, '..');
const expectedIntakeFactoryDescription =
  'AI Intake clarifies scope, flags gaps, and scores complexity 1–10, then drafts either a single Feature Request or a stacked set of FRs when the scope warrants it.';

type PropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

interface ObserverRecord {
  readonly options: IntersectionObserverInit | undefined;
  readonly observedElements: Element[];
  readonly disconnectSpy: ReturnType<typeof vi.fn>;
  readonly triggerEntries: (
    items: readonly { readonly target: Element; readonly isIntersecting: boolean }[],
  ) => void;
}

interface ObserverController {
  readonly instances: ObserverRecord[];
}

interface MediaController {
  readonly setMatches: (query: string, matches: boolean) => void;
  readonly listenerCount: (query: string) => number;
}

interface FrameController {
  readonly flush: () => void;
}

function snapshotProperty(target: object, key: PropertyKey): PropertySnapshot {
  return { target, key, descriptor: Object.getOwnPropertyDescriptor(target, key) };
}

function restoreProperty({ target, key, descriptor }: PropertySnapshot): void {
  if (descriptor) {
    Object.defineProperty(target, key, descriptor);
  } else {
    Reflect.deleteProperty(target, key);
  }
}

function defineGlobal(target: object, key: PropertyKey, value: unknown): void {
  Object.defineProperty(target, key, { configurable: true, writable: true, value });
}

function emptyRect(): DOMRect {
  return {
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
}

function rectAt(top: number, height: number): DOMRect {
  return { ...emptyRect(), y: top, top, height, bottom: top + height };
}

function installIntersectionObserverMock(): ObserverController {
  const instances: ObserverRecord[] = [];

  const mockCtor = vi.fn(
    (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
      const observedElements: Element[] = [];
      let disconnected = false;
      const disconnectSpy = vi.fn(() => {
        disconnected = true;
      });

      const observer: IntersectionObserver = {
        root: options?.root ?? null,
        rootMargin: options?.rootMargin ?? '0px',
        thresholds: [0],
        observe: vi.fn((element: Element) => {
          observedElements.push(element);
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
                boundingClientRect: emptyRect(),
                intersectionRect: emptyRect(),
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

  defineGlobal(window, 'IntersectionObserver', mockCtor);
  defineGlobal(globalThis, 'IntersectionObserver', mockCtor);
  return { instances };
}

function installMatchMediaMock(initial: { desktop: boolean; motion: boolean }): MediaController {
  const matches = new Map<string, boolean>([
    [HOW_LAYOUT_MEDIA_QUERY, initial.desktop],
    [SCROLL_PARALLAX_MEDIA_QUERY, initial.motion],
  ]);
  const listeners = new Map<string, Set<() => void>>();

  const listenersFor = (query: string): Set<() => void> => {
    const existing = listeners.get(query);
    if (existing) {
      return existing;
    }
    const created = new Set<() => void>();
    listeners.set(query, created);
    return created;
  };

  const mockFn = vi.fn((query: string) => ({
    get matches() {
      return matches.get(query) ?? false;
    },
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((type: string, listener: () => void) => {
      if (type === 'change') {
        listenersFor(query).add(listener);
      }
    }),
    removeEventListener: vi.fn((type: string, listener: () => void) => {
      if (type === 'change') {
        listenersFor(query).delete(listener);
      }
    }),
    dispatchEvent: vi.fn(() => true),
  }));

  defineGlobal(window, 'matchMedia', mockFn);

  return {
    setMatches: (query, next) => {
      matches.set(query, next);
      for (const listener of Array.from(listenersFor(query))) {
        listener();
      }
    },
    listenerCount: (query) => listenersFor(query).size,
  };
}

function installFrameQueue(): FrameController {
  const callbacks = new Map<number, FrameRequestCallback>();
  let nextId = 1;

  defineGlobal(
    window,
    'requestAnimationFrame',
    vi.fn((callback: FrameRequestCallback): number => {
      const id = nextId;
      nextId += 1;
      callbacks.set(id, callback);
      return id;
    }),
  );
  defineGlobal(
    window,
    'cancelAnimationFrame',
    vi.fn((id: number): void => {
      callbacks.delete(id);
    }),
  );

  return {
    flush: () => {
      const pending = Array.from(callbacks.values());
      callbacks.clear();
      for (const callback of pending) {
        callback(16);
      }
    },
  };
}

function findStepperObserver(instances: readonly ObserverRecord[]): ObserverRecord {
  const observer = instances.find((record) =>
    record.observedElements.some((element) => element.getAttribute('role') === 'tab'),
  );
  if (!observer) {
    throw new Error('Stepper IntersectionObserver not found');
  }
  return observer;
}

interface SplitCss {
  readonly inside: string[];
  readonly outside: string;
}

function splitMediaBlocks(css: string, prelude: string): SplitCss {
  const inside: string[] = [];
  let outside = '';
  let cursor = 0;
  let start = css.indexOf(prelude, cursor);

  while (start !== -1) {
    outside += css.slice(cursor, start);
    const open = css.indexOf('{', start + prelude.length);
    let depth = 0;
    let end = css.length - 1;
    for (let i = open; i < css.length; i += 1) {
      const ch = css[i];
      if (ch === '{') {
        depth += 1;
      } else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    inside.push(css.slice(open + 1, end));
    cursor = end + 1;
    start = css.indexOf(prelude, cursor);
  }

  outside += css.slice(cursor);
  return { inside, outside };
}

function readSectionsCss(): string {
  return readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
}

let host: HTMLDivElement | null = null;
let root: Root | null = null;
let snapshots: PropertySnapshot[] = [];
let frames: FrameController | null = null;

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  snapshots = [
    snapshotProperty(window, 'IntersectionObserver'),
    snapshotProperty(globalThis, 'IntersectionObserver'),
    snapshotProperty(window, 'matchMedia'),
    snapshotProperty(window, 'requestAnimationFrame'),
    snapshotProperty(window, 'cancelAnimationFrame'),
    snapshotProperty(window, 'innerHeight'),
  ];
  defineGlobal(window, 'innerHeight', 800);
  frames = installFrameQueue();
});

afterEach(() => {
  unmountRoot();
  host = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  for (const snapshot of snapshots) {
    restoreProperty(snapshot);
  }
  snapshots = [];
  frames = null;
});

function unmountRoot(): void {
  if (root) {
    const current = root;
    root = null;
    act(() => {
      current.unmount();
    });
  }
}

function arrange(options: { io?: boolean; desktop?: boolean; motion?: boolean } = {}) {
  const { io = true, desktop = true, motion = true } = options;
  const observers: ObserverController | null = io ? installIntersectionObserverMock() : null;
  if (!io) {
    defineGlobal(window, 'IntersectionObserver', undefined);
    defineGlobal(globalThis, 'IntersectionObserver', undefined);
  }
  const media = installMatchMediaMock({ desktop, motion });
  return { observers, media };
}

function mountHowItWorks(): HTMLDivElement {
  host = document.createElement('div');
  document.body.innerHTML = '';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root?.render(<HowItWorks />);
  });
  return host;
}

function getTabs(container: HTMLElement): HTMLButtonElement[] {
  return Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
}

function getPanels(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
}

function selectedStates(container: HTMLElement): string[] {
  return getTabs(container).map((tab) => tab.getAttribute('aria-selected') ?? '');
}

function pressKey(target: HTMLElement, key: string, init: KeyboardEventInit = {}): boolean {
  let notPrevented = true;
  act(() => {
    notPrevented = target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
    );
  });
  return notPrevented;
}

function activeRoleLabels(container: HTMLElement): string[] {
  return Array.from(
    container.querySelectorAll<HTMLLIElement>('.how-panel-column .how-role[data-active="true"]'),
  ).map((item) => item.childNodes[0]?.textContent?.trim() ?? '');
}

describe('HowItWorks section structure and copy (#281 T010)', () => {
  it('renders the #how section with the multi-model header, Factory Constitutions lead, and labelled landmark', () => {
    arrange();
    const container = mountHowItWorks();

    const section = container.querySelector<HTMLElement>('section#how');
    expect(section).not.toBeNull();
    expect(section!.classList.contains('section-fade')).toBe(true);
    expect(section!.getAttribute('aria-labelledby')).toBe('how-heading');

    expect(section!.querySelector('.section-eyebrow')?.textContent).toBe('CLOSED-LOOP SDLC');
    expect(section!.querySelector('#how-heading')?.textContent).toBe(
      'One closed loop, from intake to merge-and back into the next ticket.',
    );
    expect(section!.querySelector('.section-lead')?.textContent).toContain('remote repositories');
    expect(section!.querySelector('.section-lead code')?.textContent).toBe(
      'Architect → Designer → Developer → Reviewer',
    );
    expect(section!.querySelector('.section-lead strong:last-of-type')?.textContent).toBe(
      'Factory Constitutions',
    );
  });

  it('defines the 7 closed-loop SDLC steps and 3 non-duplicative pillars', () => {
    expect(HOW_SDLC_LOOP.map((step) => step.id)).toEqual([
      'intake',
      'spec',
      'implementation',
      'quality-gate',
      'preview',
      'merge',
      'maintenance',
    ]);
    expect(HOW_PILLARS.map((pillar) => pillar.id)).toEqual([
      'parallel-delivery',
      'multi-project',
      'closed-loop',
    ]);
  });

  it.each([{ desktop: true }, { desktop: false }])(
    'places the three pillars and 7-step closed loop before the workflow (desktop: $desktop)',
    ({ desktop }) => {
      arrange({ desktop });
      const container = mountHowItWorks();
      const pillars = container.querySelector('.how-pillars')!;
      expect(Array.from(pillars.querySelectorAll('.how-pillar-title'), (el) => el.textContent)).toEqual(
        HOW_PILLARS.map((pillar) => pillar.title),
      );
      expect(pillars.querySelectorAll('.how-pillar')).toHaveLength(3);

      const loop = container.querySelector<HTMLOListElement>('ol.how-loop');
      expect(loop).not.toBeNull();
      expect(loop!.getAttribute('aria-label')).toBe('Closed-loop SDLC');
      expect(loop!.querySelectorAll('h4')).toHaveLength(0);

      const loopSteps = Array.from(loop!.querySelectorAll<HTMLLIElement>('li.how-loop-step'));
      expect(loopSteps).toHaveLength(7);
      expect(loopSteps.map((step) => step.getAttribute('data-step'))).toEqual(
        HOW_SDLC_LOOP.map((step) => step.id),
      );
      loopSteps.forEach((step, index) => {
        const num = step.querySelector('.how-loop-num');
        expect(num?.getAttribute('aria-hidden')).toBe('true');
        expect(num?.textContent).toBe(String(index + 1).padStart(2, '0'));
        expect(step.querySelector('strong.how-loop-label')?.textContent).toContain(
          HOW_SDLC_LOOP[index]!.label,
        );
        expect(step.querySelector('.how-loop-desc')?.textContent?.trim()).toBeTruthy();
      });

      const lastStep = loopSteps[loopSteps.length - 1]!;
      expect(lastStep.getAttribute('data-loops-back')).toBe('true');
      expect(lastStep.querySelector('.how-loop-return')?.getAttribute('aria-hidden')).toBe('true');
      expect(lastStep.querySelector('.how-loop-return svg')?.getAttribute('aria-hidden')).toBe('true');

      const workflow = container.querySelector(desktop ? '.how-stepper' : '.how-list')!;
      expect(pillars.compareDocumentPosition(loop!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(loop!.compareDocumentPosition(workflow) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(container.querySelector('article.how-constitutions')).not.toBeNull();
    },
  );

  it('renders all three differentiators for each mobile stage', () => {
    arrange({ desktop: false });
    const container = mountHowItWorks();
    const stages = container.querySelectorAll('.how-stage');
    expect(stages).toHaveLength(4);
    stages.forEach((stage, index) => {
      const edge = HOW_STAGES[index]!.contract.edge;
      const items = stage.querySelectorAll('.how-edge-item');
      expect(items).toHaveLength(3);
      expect(Array.from(items, (item) => item.getAttribute('data-kind'))).toEqual(['agent', 'gate', 'oneshot']);
      expect(stage.querySelector('[data-kind="agent"] .how-edge-value')?.textContent).toBe(edge.agent);
      expect(stage.querySelector('[data-kind="gate"] .how-edge-value')?.textContent?.trim()).toBeTruthy();
      expect(edge.gate).toBeTruthy();
      expect(edge.vsOneshot.trim()).toBeTruthy();
      expect(stage.querySelector('[data-kind="oneshot"] .how-edge-value')?.textContent).toBe(edge.vsOneshot);
    });
  });

  it('updates the active tab differentiators for every stage', () => {
    arrange({ desktop: true });
    const container = mountHowItWorks();
    const tabs = getTabs(container);
    let previous = '';
    tabs.forEach((tab, index) => {
      act(() => tab.click());
      const panel = container.querySelector('[role="tabpanel"][data-active="true"]')!;
      const edge = panel.querySelector('.how-edge')!;
      expect(edge.querySelectorAll('.how-edge-item')).toHaveLength(3);
      expect(edge.querySelector('[data-kind="agent"] .how-edge-value')?.textContent).toBe(HOW_STAGES[index]!.contract.edge.agent);
      expect(edge.textContent).not.toBe(previous);
      previous = edge.textContent ?? '';
    });
  });

  it('renders exactly four stages in order, each wired to a tab, its tabpanel and its title', () => {
    arrange();
    const container = mountHowItWorks();

    const tabs = getTabs(container);
    const panels = getPanels(container);
    expect(tabs).toHaveLength(4);
    expect(panels).toHaveLength(4);
    expect(tabs[0]?.querySelector('.how-step-desc')?.textContent?.trim()).toMatch(
      /^Connect your GitHub, GitLab or local Git repository,/,
    );

    tabs.forEach((tab, index) => {
      const stage = HOW_STAGES[index]!;
      const titleId = tab.getAttribute('aria-labelledby');
      expect(titleId).toBe(`how-tab-title-${stage.id}`);
      expect(document.getElementById(titleId!)?.textContent).toBe(stage.title);
      expect(tab.querySelector('.how-step-num')?.textContent).toBe(stage.number);

      const controlled = tab.getAttribute('aria-controls');
      expect(controlled).toBe(`how-panel-${stage.id}`);
      const panel = document.getElementById(controlled!);
      expect(panel).toBe(panels[index]);
      expect(panel?.getAttribute('aria-labelledby')).toBe(titleId);
    });

    expect(HOW_STAGES.map((stage) => stage.number)).toEqual(['01', '02', '03', '04']);
  });

  it('shows the real panel screenshot and caption that matches the brief for each stage', () => {
    arrange();
    const container = mountHowItWorks();
    const panels = getPanels(container);

    const expectedWindows = [
      {
        title: 'new-ticket',
        src: '/assets/img/how/stage-01-delegate.png',
        captionSnippet: 'AI Intake Assistant',
      },
      {
        title: 'spec artifacts',
        src: '/assets/img/how/stage-02-spec.png',
        captionSnippet: 'spec.md, plan.md, tasks.md, and ui-spec.md',
      },
      {
        title: 'parallel worktrees',
        src: '/assets/img/how/stage-03-implement.png',
        captionSnippet: 'isolated git worktree',
      },
      {
        title: 'review & merge',
        src: '/assets/img/how/stage-04-merge.png',
        captionSnippet: 'Auto-merge',
      },
    ];

    expectedWindows.forEach((expected, index) => {
      const panel = panels[index]!;
      expect(panel.querySelector('.how-window-title')?.textContent).toBe(expected.title);
      expect(panel.querySelector('.how-window-note')?.textContent).toBe('Live panel UI');

      const img = panel.querySelector<HTMLImageElement>('img.how-screenshot-img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('src')).toBe(expected.src);
      expect(img?.getAttribute('width')).toBe('1200');
      expect(img?.getAttribute('height')).toBe('750');
      expect(img?.getAttribute('alt')?.trim().length).toBeGreaterThan(20);

      const caption = panel.querySelector('figcaption.how-screenshot-caption')?.textContent ?? '';
      expect(caption).toContain(expected.captionSnippet);
    });
  });

  it('renders the You / Factory / Artifacts stage contract in every tabpanel', () => {
    arrange();
    const container = mountHowItWorks();
    const panels = getPanels(container);

    expect(panels).toHaveLength(4);
    expect(panels[0]?.querySelectorAll('dl.how-contract dd')[1]?.textContent).toBe(
      expectedIntakeFactoryDescription,
    );
    panels.forEach((panel, index) => {
      const stage = HOW_STAGES[index]!;
      const contract = panel.querySelector('dl.how-contract');
      expect(contract).not.toBeNull();
      const terms = Array.from(contract!.querySelectorAll('dt')).map((dt) => dt.textContent?.trim());
      expect(terms).toEqual(['You', 'Factory', 'Artifacts']);

      const descs = Array.from(contract!.querySelectorAll('dd'));
      expect(descs).toHaveLength(3);
      expect(descs[0]?.textContent).toBe(stage.contract.you);

      const artifactCodes = Array.from(descs[2]!.querySelectorAll('code')).map(
        (code) => code.textContent,
      );
      expect(artifactCodes).toEqual([...stage.contract.artifacts]);
    });
  });

  it.each([
    { mode: 'tabs', desktop: true },
    { mode: 'list', desktop: false },
  ])('renders the Designer description and Factory contract in $mode mode', ({ desktop }) => {
    arrange({ desktop });
    const container = mountHowItWorks();
    const specTab = getTabs(container)[1];
    if (desktop) {
      act(() => specTab!.click());
    }

    const specStage = desktop
      ? container.querySelector('[role="tabpanel"][data-active="true"]')
      : container.querySelector('.how-stage:nth-child(2)');
    const description = desktop
      ? specTab?.querySelector('.how-step-desc')
      : specStage?.querySelector('.how-stage-desc');
    expect(description?.querySelector('code:last-of-type')?.textContent).toBe('ui-spec.md');
    expect(description?.textContent).toContain(
      'For UI work, the Designer uses ui-spec.md to define design tokens, reusable components, and responsive layouts.',
    );
    expect(specStage?.querySelectorAll('dl.how-contract dd')[1]?.textContent).toBe(
      'The Architect reads your Code Graph, computes blast radius, and compiles the Execution Blueprint under built-in Factory Constitutions (SOLID, DRY, zero placeholders). The Designer defines token and responsive rules in ui-spec.md.',
    );
  });

  function reviewContractSnapshot(desktop: boolean) {
    arrange({ desktop });
    const container = mountHowItWorks();
    if (desktop) {
      act(() => getTabs(container)[3]!.click());
    }

    const stage = desktop
      ? container.querySelector('[role="tabpanel"][data-active="true"]')
      : container.querySelector('.how-stage:last-child');
    const contract = stage?.querySelector('dl.how-contract');
    expect(contract).toBeInstanceOf(HTMLDListElement);
    const children = Array.from(contract!.children);
    expect(children.map(({ tagName }) => tagName)).toEqual(['DT', 'DD', 'DT', 'DD', 'DT', 'DD']);

    const badge = contract?.querySelector('dt[data-actor="you"] > .how-contract-actor-badge');
    expect(badge?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(badge?.textContent).toBe('You');
    const verdict = children[5]?.querySelector('code[data-tone="success"]');
    expect(verdict?.textContent).toBe('APPROVED');

    return children.map((child) =>
      child.classList.contains('how-contract-artifacts')
        ? [...child.children].map((artifact) => artifact.textContent).join(', ')
        : child.textContent,
    );
  }

  it('snapshots the visible review contract in tabs mode', () => {
    expect(reviewContractSnapshot(true)).toMatchInlineSnapshot(`
      [
        "You",
        "Open the preview, merge, and approve staging-to-production release with 1-click Rollback.",
        "Factory",
        "Visual UI audit, cross-model review, Release Risk Card, Post-Deploy Smoke Tests, and Sentry incident correlation.",
        "Artifacts",
        "APPROVED, *.asyncode.dev, Release Risk Card, Smoke Tests",
      ]
    `);
  });

  it('snapshots the review contract in list mode', () => {
    expect(reviewContractSnapshot(false)).toMatchInlineSnapshot(`
      [
        "You",
        "Open the preview, merge, and approve staging-to-production release with 1-click Rollback.",
        "Factory",
        "Visual UI audit, cross-model review, Release Risk Card, Post-Deploy Smoke Tests, and Sentry incident correlation.",
        "Artifacts",
        "APPROVED, *.asyncode.dev, Release Risk Card, Smoke Tests",
      ]
    `);
  });

  it('uses WCAG AA badge colors and the existing success token in both themes', () => {
    const flow = readFileSync(resolve(projectRoot, 'src/styles/sections-flow.css'), 'utf-8');
    const badgeRule = flow.match(/\.how-contract-actor-badge\s*\{([^}]*)\}/)?.[1];
    const foreground = badgeRule?.match(/\n\s*color: var\((--[\w-]+)\)/)?.[1];
    const background = badgeRule?.match(/\n\s*background: var\((--[\w-]+)\)/)?.[1];
    expect(foreground).toBeDefined();
    expect(background).toBeDefined();
    expect(flow).toMatch(/\.how-contract-artifact\[data-tone='success'\]\s*\{\s*color: var\(--color-accent-success\);/);

    const tokens = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    function luminance(token: string, theme: string): number {
      const hex = theme.match(new RegExp(`\\s${token}: #([0-9a-f]{6});`, 'i'))?.[1];
      expect(hex).toBeDefined();
      const channels = [0, 2, 4].map((offset) => {
        const value = Number.parseInt(hex!.slice(offset, offset + 2), 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
    }

    const themes = tokens.split(":root[data-theme='light']");
    expect(themes).toHaveLength(2);
    for (const theme of themes) {
      const colors = [luminance(foreground!, theme), luminance(background!, theme)];
      expect((Math.max(...colors) + 0.05) / (Math.min(...colors) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('marks the Architect → Designer → Developer → Reviewer role chip per active stage', () => {
    arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);

    const expectedRolesByStage: string[][] = [
      [],
      ['Architect', 'Designer'],
      ['Developer'],
      ['Designer', 'Reviewer'],
    ];

    expectedRolesByStage.forEach((roles, index) => {
      act(() => {
        tabs[index]!.click();
      });
      expect(activeRoleLabels(container)).toEqual(roles);
    });
  });
});

describe('HowItWorks Factory Constitutions panel (#337 T004)', () => {
  const EXPECTED_PRINCIPLES = [
    'SOLID',
    'DRY',
    'KISS',
    'YAGNI',
    'Zero Placeholder Policy',
    'Regression tests',
    '.specify/memory/constitution.md',
  ];

  function assertConstitutionsPanel(container: HTMLElement): void {
    const section = container.querySelector<HTMLElement>('section#how');
    const panel = section!.querySelector<HTMLElement>('.container > article.how-constitutions');
    expect(panel).not.toBeNull();
    expect(panel!.getAttribute('aria-labelledby')).toBe('how-constitutions-heading');

    const heading = panel!.querySelector('h3#how-constitutions-heading');
    expect(heading?.textContent).toBe(
      'Battle-tested Factory Constitutions - start building immediately',
    );
    const lead = panel!.querySelector('.how-constitutions-lead')?.textContent ?? '';
    expect(lead).toContain('built-in engineering constitutions from minute one');
    expect(lead).toContain('zero tedious system-prompt writing');

    const list = panel!.querySelector('ul.how-constitutions-principles');
    expect(list?.getAttribute('aria-label')).toBe('Built-in engineering principles');
    const chips = Array.from(list!.querySelectorAll<HTMLLIElement>(':scope > li.how-constitutions-chip'));
    expect(chips.map((chip) => chip.textContent?.trim())).toEqual(EXPECTED_PRINCIPLES);
    chips.forEach((chip, index) => {
      expect(chip.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      expect(chip.querySelector('code')?.textContent ?? null).toBe(
        index === EXPECTED_PRINCIPLES.length - 1 ? '.specify/memory/constitution.md' : null,
      );
    });

    const plan = panel!.querySelector('p.how-constitutions-plan');
    expect(plan?.querySelector('span.plan-tag')?.textContent).toBe('Team+');
    expect(plan?.textContent).toContain(
      'Team and above: fully edit constitutions per role and per project, and tune complexity bands 1–10.',
    );
    expect(plan?.textContent).toContain('complexity bands 1–10');

    // Rendered after the stepper / stage list, never inside it.
    expect(panel!.closest('[role="tabpanel"], ol.how-list')).toBeNull();
    expect(panel!.previousElementSibling?.classList.contains('section-header')).toBe(false);
  }

  it('keeps the principle data in the specified order with the constitution path flagged as code', () => {
    expect(FACTORY_CONSTITUTION_PRINCIPLES.map((principle) => principle.label)).toEqual(
      EXPECTED_PRINCIPLES,
    );
    expect(
      FACTORY_CONSTITUTION_PRINCIPLES.filter((principle) => principle.isCode).map((p) => p.label),
    ).toEqual(['.specify/memory/constitution.md']);
    expect(new Set(FACTORY_CONSTITUTION_PRINCIPLES.map((p) => p.id)).size).toBe(7);
  });

  it('renders the panel below the stepper in tabs mode', () => {
    arrange({ desktop: true });
    const container = mountHowItWorks();

    expect(container.querySelector('[role="tablist"]')).not.toBeNull();
    assertConstitutionsPanel(container);
    expect(container.querySelectorAll('article.how-constitutions')).toHaveLength(1);
  });

  it('renders the same panel below the stage list in list mode', () => {
    arrange({ desktop: false });
    const container = mountHowItWorks();

    expect(container.querySelector('ol.how-list')).not.toBeNull();
    assertConstitutionsPanel(container);
    expect(container.querySelectorAll('article.how-constitutions')).toHaveLength(1);
  });
});

describe('HowItWorks click and keyboard activation (#281 T010)', () => {
  it('exposes exactly one Tab stop on the active tabpanel without extra nested focus stops', () => {
    arrange();
    const container = mountHowItWorks();
    const panels = getPanels(container);
    const bodies = Array.from(container.querySelectorAll<HTMLElement>('.how-window-body'));

    expect(panels.map((panel) => panel.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(bodies).toHaveLength(4);
    for (const panel of panels) {
      expect(
        panel.querySelectorAll('[tabindex], button, a, input, select, textarea'),
      ).toHaveLength(0);
    }
    for (const body of bodies) {
      expect(body.hasAttribute('tabindex')).toBe(false);
      expect(body.getAttribute('role')).toBeNull();
    }
  });

  it('switches the active stage on click, updating aria-selected, data-active, roving tabIndex and role chips', () => {
    arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);
    const panels = getPanels(container);

    expect(selectedStates(container)).toEqual(['true', 'false', 'false', 'false']);

    act(() => {
      tabs[2]!.click();
    });

    expect(selectedStates(container)).toEqual(['false', 'false', 'true', 'false']);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, -1, 0, -1]);
    expect(panels.map((panel) => panel.getAttribute('data-active'))).toEqual([
      'false',
      'false',
      'true',
      'false',
    ]);
    expect(activeRoleLabels(container)).toEqual(['Developer']);
  });

  it('moves selection and focus with arrow keys, Home and End, wrapping at the ends', () => {
    arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);

    act(() => {
      tabs[0]!.focus();
    });

    expect(pressKey(tabs[0]!, 'ArrowDown')).toBe(false);
    expect(document.activeElement).toBe(tabs[1]);
    expect(selectedStates(container)).toEqual(['false', 'true', 'false', 'false']);

    pressKey(tabs[1]!, 'ArrowRight');
    expect(document.activeElement).toBe(tabs[2]);
    expect(selectedStates(container)).toEqual(['false', 'false', 'true', 'false']);

    pressKey(tabs[2]!, 'End');
    expect(document.activeElement).toBe(tabs[3]);
    expect(selectedStates(container)).toEqual(['false', 'false', 'false', 'true']);

    pressKey(tabs[3]!, 'ArrowDown');
    expect(document.activeElement).toBe(tabs[0]);
    expect(selectedStates(container)).toEqual(['true', 'false', 'false', 'false']);

    pressKey(tabs[0]!, 'ArrowUp');
    expect(document.activeElement).toBe(tabs[3]);
    expect(selectedStates(container)).toEqual(['false', 'false', 'false', 'true']);

    pressKey(tabs[3]!, 'Home');
    expect(document.activeElement).toBe(tabs[0]);
    expect(selectedStates(container)).toEqual(['true', 'false', 'false', 'false']);
  });

  it('activates the focused tab with Enter and Space and keeps focus on it', () => {
    arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);

    act(() => {
      tabs[1]!.focus();
    });
    pressKey(tabs[1]!, 'Enter');
    expect(selectedStates(container)).toEqual(['false', 'true', 'false', 'false']);

    act(() => {
      tabs[3]!.focus();
    });
    pressKey(tabs[3]!, ' ');
    expect(selectedStates(container)).toEqual(['false', 'false', 'false', 'true']);
    expect(document.activeElement).toBe(tabs[3]);
  });

  it('ignores unrelated keys and modifier-combined arrows without changing selection', () => {
    arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);

    expect(pressKey(tabs[0]!, 'Tab')).toBe(true);
    expect(pressKey(tabs[0]!, 'ArrowDown', { ctrlKey: true })).toBe(true);
    expect(pressKey(tabs[0]!, 'ArrowDown', { metaKey: true })).toBe(true);
    expect(selectedStates(container)).toEqual(['true', 'false', 'false', 'false']);
  });
});

describe('HowItWorks IntersectionObserver activation (#281 T010)', () => {
  it('observes the four tab buttons with the stage root margin and activates the intersecting stage without stealing focus', () => {
    const { observers } = arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);

    const observer = findStepperObserver(observers!.instances);
    expect(observer.options?.rootMargin).toBe(computeStageRootMargin(window.innerHeight));
    expect(observer.observedElements).toHaveLength(4);
    observer.observedElements.forEach((element, index) => {
      expect(element).toBe(tabs[index]);
    });

    act(() => {
      observer.triggerEntries([{ target: tabs[2]!, isIntersecting: true }]);
    });

    expect(selectedStates(container)).toEqual(['false', 'false', 'true', 'false']);
    expect(document.activeElement).not.toBe(tabs[2]);
  });

  it('picks the last intersecting stage when several entries arrive together and ignores non-intersecting entries', () => {
    const { observers } = arrange();
    const container = mountHowItWorks();
    const tabs = getTabs(container);
    const observer = findStepperObserver(observers!.instances);

    act(() => {
      observer.triggerEntries([
        { target: tabs[0]!, isIntersecting: true },
        { target: tabs[3]!, isIntersecting: true },
      ]);
    });
    expect(selectedStates(container)).toEqual(['false', 'false', 'false', 'true']);

    act(() => {
      observer.triggerEntries([{ target: tabs[1]!, isIntersecting: false }]);
    });
    expect(selectedStates(container)).toEqual(['false', 'false', 'false', 'true']);
  });
});

describe('computeStageProgress (#281 T010)', () => {
  it('maps the viewport-centre position to a clamped 0..1 progress value', () => {
    expect(computeStageProgress(400, 1000, 800)).toBe(0);
    expect(computeStageProgress(-100, 1000, 800)).toBe(0.5);
    expect(computeStageProgress(-600, 1000, 800)).toBe(1);
    expect(computeStageProgress(-2000, 1000, 800)).toBe(1);
    expect(computeStageProgress(900, 1000, 800)).toBe(0);
  });

  it('returns null for non-finite or non-positive geometry', () => {
    expect(computeStageProgress(0, 0, 800)).toBeNull();
    expect(computeStageProgress(0, -10, 800)).toBeNull();
    expect(computeStageProgress(Number.NaN, 1000, 800)).toBeNull();
    expect(computeStageProgress(0, Number.POSITIVE_INFINITY, 800)).toBeNull();
    expect(computeStageProgress(0, 1000, 0)).toBeNull();
    expect(computeStageProgress(0, 1000, Number.NaN)).toBeNull();
  });

  it('writes the computed progress to the track on scroll and clears it on unmount', () => {
    arrange();
    const container = mountHowItWorks();
    const track = container.querySelector<HTMLDivElement>('.how-track')!;
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(rectAt(-100, 1000));

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      frames!.flush();
    });
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('0.5');

    unmountRoot();
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('');
  });
});

describe('HowItWorks fallbacks (#281 T010)', () => {
  it('renders the static stage list without tabs when IntersectionObserver is unavailable', () => {
    arrange({ io: false, desktop: true });
    const container = mountHowItWorks();

    expect(container.querySelector('[role="tablist"]')).toBeNull();
    expect(container.querySelector('[role="tabpanel"]')).toBeNull();
    expect(container.querySelector('.how-track')).toBeNull();

    const items = Array.from(container.querySelectorAll('ol.how-list > li.how-stage'));
    expect(items).toHaveLength(4);
    expect(container.querySelectorAll('ol.how-list .how-window')).toHaveLength(4);
    expect(container.querySelector('.how-grid, .how-card')).toBeNull();
    HOW_STAGES.forEach((stage, index) => {
      expect(items[index]!.querySelector('.how-stage-title')?.textContent).toBe(stage.title);
    });
  });

  it('renders the static stage list and creates no observers when matchMedia is unavailable', () => {
    const { observers } = arrange({ desktop: true });
    defineGlobal(window, 'matchMedia', undefined);

    const container = mountHowItWorks();

    expect(container.querySelector('[role="tablist"]')).toBeNull();
    expect(container.querySelectorAll('ol.how-list > li.how-stage')).toHaveLength(4);
    expect(observers!.instances).toHaveLength(0);
  });
});

describe('HowItWorks mobile layout and breakpoint switch (#281 T010)', () => {
  it('renders all stages inline with their role chips and artifact panels below 1024px', () => {
    arrange({ desktop: false });
    const container = mountHowItWorks();

    expect(container.querySelector('[role="tablist"]')).toBeNull();
    expect(container.querySelector('.how-panel-column')).toBeNull();

    const items = Array.from(container.querySelectorAll('ol.how-list > li.how-stage'));
    expect(items).toHaveLength(4);
    expect(items[0]?.querySelector('.how-stage-desc')?.textContent?.trim()).toMatch(
      /^Connect your GitHub, GitLab or local Git repository,/,
    );
    expect(items[0]?.querySelectorAll('dl.how-contract dd')[1]?.textContent).toBe(
      expectedIntakeFactoryDescription,
    );
    for (const item of items) {
      expect(item.querySelectorAll('ul.how-roles > li.how-role')).toHaveLength(4);
      expect(item.querySelector('dl.how-contract')).not.toBeNull();
      expect(item.querySelectorAll('.how-window')).toHaveLength(1);
    }
  });

  it('switches between tabs and list at the 1024px breakpoint and restarts on the first stage', () => {
    expect(HOW_LAYOUT_MEDIA_QUERY).toBe('(min-width: 1024px)');

    const { observers, media } = arrange({ desktop: true });
    const container = mountHowItWorks();
    const firstObserver = findStepperObserver(observers!.instances);
    const tabs = getTabs(container);

    act(() => {
      tabs[2]!.click();
    });
    expect(selectedStates(container)).toEqual(['false', 'false', 'true', 'false']);

    act(() => {
      media.setMatches(HOW_LAYOUT_MEDIA_QUERY, false);
    });
    expect(container.querySelector('[role="tablist"]')).toBeNull();
    expect(container.querySelectorAll('ol.how-list > li.how-stage')).toHaveLength(4);
    expect(firstObserver.disconnectSpy).toHaveBeenCalled();

    act(() => {
      media.setMatches(HOW_LAYOUT_MEDIA_QUERY, true);
    });
    expect(container.querySelector('ol.how-list')).toBeNull();
    expect(selectedStates(container)).toEqual(['true', 'false', 'false', 'false']);
    expect(observers!.instances.length).toBeGreaterThan(1);
  });
});

describe('HowItWorks reduced motion (#281 T010)', () => {
  it('does not create the parallax observer or write the backdrop variable when motion is reduced', () => {
    const { observers } = arrange({ motion: false });
    const container = mountHowItWorks();
    const section = container.querySelector<HTMLElement>('#how')!;
    const backdrop = container.querySelector<HTMLDivElement>('.how-backdrop')!;

    expect(observers!.instances.some((record) => record.observedElements.includes(section))).toBe(
      false,
    );

    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue(rectAt(0, 2000));
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      frames!.flush();
    });
    expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe('');
  });

  it('drives backdrop parallax from scroll and clamps it to ±112 px', () => {
    expect(HOW_GRID_SCROLL_PARALLAX_PX).toBe(112);
    const { observers } = arrange({ motion: true });
    const container = mountHowItWorks();
    const section = container.querySelector<HTMLElement>('#how')!;
    const backdrop = container.querySelector<HTMLDivElement>('.how-backdrop')!;

    const parallaxObserver = observers!.instances.find((record) =>
      record.observedElements.includes(section),
    );
    expect(parallaxObserver).toBeDefined();

    act(() => {
      parallaxObserver!.triggerEntries([{ target: section, isIntersecting: true }]);
    });
    const bounds = vi.spyOn(section, 'getBoundingClientRect');
    for (const [top, offset] of [[900, '-112px'], [100, '-56px'], [-2100, '112px']] as const) {
      bounds.mockReturnValue(rectAt(top, 2000));
      act(() => {
        window.dispatchEvent(new Event('scroll'));
        frames!.flush();
      });
      expect(backdrop.style.getPropertyValue(SCROLL_PARALLAX_CSS_VAR)).toBe(offset);
    }
  });

  it('keeps the How It Works backdrop extended by 128 px for scroll parallax', () => {
    const backdropRule = readSectionsCss().match(/\.section-how \.how-backdrop\s*\{([^}]+)\}/)?.[1];
    expect(backdropRule).toContain('inset: calc(-1 * var(--space-128));');
    expect(backdropRule).toContain('transform: translate3d(0, var(--scroll-parallax-y, 0px), 0);');
  });

  it('removes parallax tracking when motion is reduced at runtime', () => {
    const { observers, media } = arrange({ motion: true });
    const container = mountHowItWorks();
    const section = container.querySelector<HTMLElement>('#how')!;
    const parallaxObserver = observers!.instances.find((record) =>
      record.observedElements.includes(section),
    );

    act(() => {
      media.setMatches(SCROLL_PARALLAX_MEDIA_QUERY, false);
    });

    expect(parallaxObserver!.disconnectSpy).toHaveBeenCalled();
    expect(media.listenerCount(SCROLL_PARALLAX_MEDIA_QUERY)).toBe(1);
  });

  it('switches the active stage immediately on click, without timers or transitions in JS', () => {
    arrange({ motion: false });
    const container = mountHowItWorks();
    const tabs = getTabs(container);
    const panels = getPanels(container);

    act(() => {
      tabs[1]!.click();
    });

    expect(panels[1]!.getAttribute('data-active')).toBe('true');
    expect(panels[0]!.getAttribute('data-active')).toBe('false');
  });

  it('keeps typing, crossfade and parallax animations inside the no-preference media block only', () => {
    const { inside, outside: staticCss } = splitMediaBlocks(
      readSectionsCss(),
      '@media (prefers-reduced-motion: no-preference)',
    );
    const motionCss = inside.join('\n');

    expect(motionCss).toContain('@keyframes howType');
    expect(motionCss).toMatch(/\.how-panel\s*\{[^}]*transition:[^}]*opacity 240ms/);
    expect(motionCss).toMatch(
      /\.how-panel\[data-active='true'\] \.how-log-line\s*\{\s*animation:\s*howType/,
    );

    expect(staticCss).not.toContain('@keyframes howType');
    expect(staticCss).not.toMatch(/\.how-log-line\s*\{[^}]*animation\s*:/);
    expect(staticCss).not.toMatch(/\.how-panel\s*\{[^}]*transition\s*:/);
  });
});

describe('Section 4 CSS contract (#281 T010)', () => {
  it('keeps the decorative backdrop separate from the workflow content', () => {
    arrange({ motion: false });
    const container = mountHowItWorks();
    const fade = container.querySelector('#how > .how-backdrop-fade')!;

    expect(fade.getAttribute('aria-hidden')).toBe('true');
    expect(fade.firstElementChild?.className).toBe('how-backdrop');
    expect(fade.childElementCount).toBe(1);
    expect(container.querySelector('#how > .container #how-heading')).not.toBeNull();
  });

  it('anchors the alpha mask to both section edges behind the content', () => {
    const css = readSectionsCss();
    const sectionRule = /(?:^|\n)\.section-how\s*\{([^}]*)\}/.exec(css)?.[1];
    const fadeRule = /(?:^|\n)\.section-how \.how-backdrop-fade\s*\{([^}]*)\}/.exec(css)?.[1];

    expect(sectionRule).toContain('isolation: isolate;');
    expect(fadeRule).toContain('position: absolute;');
    expect(fadeRule).toContain('inset: 0;');
    expect(fadeRule).toContain('z-index: -1;');
    expect(fadeRule).toContain('pointer-events: none;');
    expect(fadeRule).toContain('--how-fade-length: clamp(var(--space-24), 10%, var(--space-96));');
    expect(fadeRule?.replace(/\s+/g, ' ')).toContain(
      'linear-gradient( to bottom, transparent 0%, black var(--how-fade-length) calc(100% - var(--how-fade-length)), transparent 100% );',
    );
    expect(fadeRule).toContain('-webkit-mask-image: var(--how-fade-mask);');
    expect(fadeRule).toMatch(/^\s*mask-image: var\(--how-fade-mask\);/m);
  });

  it('layers two static, masked dot bands on the How It Works backdrop', () => {
    const css = readSectionsCss();
    const sharedRule = css.match(
      /\.section-how \.how-backdrop::before,\s*\.section-how \.how-backdrop::after\s*\{([^}]+)\}/,
    )?.[1];

    expect(sharedRule).toContain('background-size: var(--hero-dots-size);');
    expect(sharedRule).toContain('pointer-events: none;');
    expect(sharedRule).toContain('mask-size: 100% 100%;');
    expect(sharedRule).toContain('mask-repeat: no-repeat;');
    expect(sharedRule).toContain('-webkit-mask-image: var(--how-wave-mask);');
    expect(sharedRule).toMatch(/^\s*mask-image: var\(--how-wave-mask\);/m);

    for (const [pseudo, layers] of [['before', 3], ['after', 2]] as const) {
      const bandRule = css.match(
        new RegExp(`(?:^|})\\s*\\.section-how \\.how-backdrop::${pseudo}\\s*\\{([^}]+)\\}`),
      )?.[1];
      const background = bandRule?.match(/background-image:\s*([^;]+);/)?.[1];

      expect(background?.split(',').map((layer) => layer.trim())).toEqual(
        Array.from({ length: layers }, () => 'var(--hero-dots)'),
      );
      expect(bandRule).toContain("preserveAspectRatio='none'");
      expect(bandRule).toContain('feGaussianBlur');
      expect(`${sharedRule}\n${bandRule}`).not.toMatch(/^\s*(?:animation|transition|background-color)\b/m);
    }
  });

  it('uses a sticky artifact panel with stage-04 tail clearance, natural tabpanel overflow, forced-colors backdrop hiding, and no legacy grid selectors', () => {
    const css = readSectionsCss();

    const sectionRule = /(?:^|\n)\.section-how\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(sectionRule).toContain('overflow: clip;');
    expect(sectionRule).not.toContain('overflow: hidden');

    const { inside: [fitCss = ''], outside } = splitMediaBlocks(
      css,
      '@media (min-width: 1280px) and (min-height: 800px)',
    );
    const layoutRule = /\.how-layout\s*\{([^}]*)\}/.exec(fitCss)?.[1] ?? '';
    expect(layoutRule).toContain('--how-panel-h:');
    expect(outside).toContain('--how-tail:');

    const stepperRule = /\.how-stepper\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(stepperRule).toContain('padding-bottom: var(--how-tail);');

    const trackRule = /\.how-track\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(trackRule).toContain('bottom: var(--how-tail);');

    const panelColumnRule = /\.how-panel-column\s*\{([^}]*)\}/.exec(fitCss)?.[1] ?? '';
    expect(outside).toMatch(/\.how-panel-column\s*\{[^}]*position: sticky;/);
    expect(outside).toMatch(/\.how-panel-column\s*\{[^}]*align-self: start;/);
    expect(panelColumnRule).toContain('height: var(--how-panel-h);');

    const panelRule = /(?:^|\n)\.how-panel\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(panelRule).not.toMatch(/overflow(?:-[xy])?:/);
    expect(css).not.toMatch(/\.how-panel \.how-window-bar\s*\{[^}]*position: sticky/);

    const { inside: forcedColorsBlocks } = splitMediaBlocks(css, '@media (forced-colors: active)');
    const forcedColorsCss = forcedColorsBlocks.join('\n');
    expect(forcedColorsCss).toMatch(/\.section-how \.how-backdrop-fade\s*\{\s*display:\s*none;\s*\}/);

    expect(css).not.toMatch(/\.how-grid\b/);
    expect(css).not.toMatch(/\.how-card\b/);
  });
});

describe('How It Works artifact glow (#295 T001)', () => {
  const glowRule = /\.how-panel-stack::before,\s*\.how-window-glow::before\s*\{([^}]*)\}/;

  it('layers a static, token-based dot glow behind both artifact layouts', () => {
    const css = readSectionsCss();
    expect(css).toMatch(/\.how-panel-stack,\s*\.how-window-glow\s*\{\s*position: relative;/);

    const { inside, outside } = splitMediaBlocks(css, '@media (prefers-reduced-motion: no-preference)');
    expect(inside.join('\n')).not.toMatch(/\.how-(?:panel-stack|window-glow)::before/);

    const mask = 'radial-gradient(closest-side, var(--color-fg) 70%, transparent 100%)';
    const declarations = outside.match(glowRule)?.[1].trim().split(/\n\s*/);
    expect(declarations?.sort()).toEqual([
      "content: '';",
      'position: absolute;',
      'inset: calc(-1 * var(--space-32));',
      'z-index: -1;',
      'pointer-events: none;',
      'background-image: var(--hero-dots);',
      'background-size: var(--hero-dots-size);',
      'opacity: var(--how-glow-dots-opacity);',
      `-webkit-mask-image: ${mask};`,
      `mask-image: ${mask};`,
      'mask-repeat: no-repeat;',
    ].sort());
  });

  it('hides both glow layers in forced colors', () => {
    const { inside } = splitMediaBlocks(readSectionsCss(), '@media (forced-colors: active)');
    expect(inside.join('\n').match(glowRule)?.[1].trim()).toBe('display: none;');
  });

  it('sets the glow opacity in both themes', () => {
    const css = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
    expect(css).toMatch(/(?:^|\n):root\s*\{[^}]*--how-glow-dots-opacity:\s*0\.7;/);
    expect(css).toMatch(/html\[data-theme='light'\]\s*\{[^}]*--how-glow-dots-opacity:\s*0\.4;/);
  });
});

describe('HowItWorks listener and observer cleanup (#281 T010)', () => {
  it('disconnects observers, removes window and media listeners, and clears state on unmount', () => {
    const { observers, media } = arrange({ desktop: true, motion: true });
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const container = mountHowItWorks();
    const track = container.querySelector<HTMLDivElement>('.how-track')!;
    vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(rectAt(-100, 1000));

    act(() => {
      window.dispatchEvent(new Event('scroll'));
      frames!.flush();
    });
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).not.toBe('');

    expect(media.listenerCount(HOW_LAYOUT_MEDIA_QUERY)).toBe(1);
    expect(media.listenerCount(SCROLL_PARALLAX_MEDIA_QUERY)).toBe(1);

    unmountRoot();

    for (const record of observers!.instances) {
      expect(record.disconnectSpy).toHaveBeenCalled();
    }
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(media.listenerCount(HOW_LAYOUT_MEDIA_QUERY)).toBe(0);
    expect(media.listenerCount(SCROLL_PARALLAX_MEDIA_QUERY)).toBe(0);
    expect(track.style.getPropertyValue(HOW_PROGRESS_CSS_VAR)).toBe('');

    expect(() => {
      window.dispatchEvent(new Event('scroll'));
      frames!.flush();
    }).not.toThrow();
  });
});
