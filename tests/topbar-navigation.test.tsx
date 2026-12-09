import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { NAV_LINKS } from '../src/constants/navigation';
import { ACTIVE_SECTION_ROOT_MARGIN, resolveActiveSection } from '../src/hooks/useActiveSection';

const projectRoot = resolve(__dirname, '..');

type GlobalPropertySnapshot = {
  target: object;
  key: PropertyKey;
  descriptor: PropertyDescriptor | undefined;
};

interface MockObserverInstance {
  readonly options: IntersectionObserverInit | undefined;
  readonly observedElements: Element[];
  readonly observeSpy: ReturnType<typeof vi.fn>;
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

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

interface ParsedCssRule {
  selector: string;
  body: string;
}

function parseTopLevelAndMediaRules(css: string): ParsedCssRule[] {
  const cleaned = stripCssComments(css);
  const rules: ParsedCssRule[] = [];
  const regex = /([^{}@]+)\{([^{}]*)\}/g;
  for (const match of cleaned.matchAll(regex)) {
    const selector = (match[1] ?? '').trim();
    const body = (match[2] ?? '').trim();
    if (selector) {
      rules.push({ selector, body });
    }
  }
  return rules;
}

function installIntersectionObserverMock() {
  const instances: MockObserverInstance[] = [];

  const mockCtor = vi.fn(
    (callback: IntersectionObserverCallback, options?: IntersectionObserverInit) => {
      const observedElements: Element[] = [];
      let disconnected = false;
      const observeSpy = vi.fn((el: Element) => {
        observedElements.push(el);
      });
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
        observe: observeSpy,
        unobserve: vi.fn(),
        disconnect: disconnectSpy,
        takeRecords: vi.fn(() => []),
      };

      instances.push({
        options,
        observedElements,
        observeSpy,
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

  Object.defineProperty(globalThis, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: mockCtor,
  });

  return { instances, mockCtor };
}

describe('resolveActiveSection', () => {
  const orderedIds = ['how', 'quality', 'cost-control', 'telemetry', 'proof', 'comparison', 'pricing'];

  it('returns null for an empty intersecting set', () => {
    expect(resolveActiveSection(orderedIds, new Set())).toBeNull();
  });

  it('returns the single intersecting section id', () => {
    expect(resolveActiveSection(orderedIds, new Set(['pricing']))).toBe('pricing');
  });

  it('returns the first section according to orderedIds when multiple sections intersect', () => {
    expect(resolveActiveSection(orderedIds, new Set(['cost-control', 'how']))).toBe('how');
  });

  it('ignores section ids that are not in orderedIds', () => {
    expect(resolveActiveSection(orderedIds, new Set(['hero', 'contact', 'unknown']))).toBeNull();
    expect(resolveActiveSection(orderedIds, new Set(['hero', 'pricing']))).toBe('pricing');
  });
});

describe('Topbar active-section scroll-spy integration', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;
  let snapshots: GlobalPropertySnapshot[] = [];

  beforeEach(() => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    snapshots = [snapshotProperty(globalThis, 'IntersectionObserver')];
  });

  afterEach(() => {
    if (root) {
      act(() => {
        root?.unmount();
      });
    }
    root = null;
    host = null;
    document.body.innerHTML = '';
    for (const snapshot of snapshots.reverse()) {
      restoreProperty(snapshot);
    }
    snapshots = [];
    vi.restoreAllMocks();
  });

  function mountApp() {
    host = document.createElement('div');
    document.body.innerHTML = '';
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => {
      root?.render(<App />);
    });
    return host;
  }

  it('marks the VS Code & MCP link active when a #vscode section intersects', () => {
    const { instances } = installIntersectionObserverMock();
    const vscodeSection = document.createElement('section');
    vscodeSection.id = 'vscode';
    try {
      host = document.createElement('div');
      document.body.innerHTML = '';
      document.body.appendChild(host);
      document.body.appendChild(vscodeSection);
      root = createRoot(host);
      act(() => {
        root?.render(<App />);
      });
      const container = host;
      const activeObserver = instances.find(
        (instance) => instance.options?.rootMargin === ACTIVE_SECTION_ROOT_MARGIN,
      );
      expect(activeObserver!.observedElements.map((el) => el.id)).toContain('vscode');
      const nav = container.querySelector<HTMLElement>('.topbar-nav')!;
      act(() => activeObserver!.triggerEntries([{ target: vscodeSection, isIntersecting: true }]));
      const active = nav.querySelectorAll('a.is-active');
      expect(active).toHaveLength(1);
      expect(active[0]?.getAttribute('href')).toBe('#vscode');
      expect(active[0]?.getAttribute('aria-current')).toBe('location');
      expect(active[0]?.textContent).toBe('VS Code & MCP');
    } finally {
      vscodeSection.remove();
    }
  });

  it('tracks active section via IntersectionObserver, updates .is-active and aria-current="location", and disconnects on unmount', () => {
    const { instances } = installIntersectionObserverMock();
    const container = mountApp();

    const activeObserver = instances.find(
      (instance) => instance.options?.rootMargin === ACTIVE_SECTION_ROOT_MARGIN,
    );
    expect(activeObserver).toBeDefined();
    expect(activeObserver!.observedElements).toHaveLength(8);
    expect(activeObserver!.observedElements.map((el) => el.id)).toEqual(
      ['how', 'quality', 'cost-control', 'telemetry', 'proof', 'comparison', 'pricing', 'contact'],
    );

    const nav = container.querySelector<HTMLElement>('.topbar-nav')!;
    const pricingSection = container.querySelector<HTMLElement>('section#pricing')!;
    const howSection = container.querySelector<HTMLElement>('section#how')!;
    const costSection = container.querySelector<HTMLElement>('section#cost-control')!;

    // 1. Intersecting #pricing -> only a[href="#pricing"] is active
    act(() => {
      activeObserver!.triggerEntries([{ target: pricingSection, isIntersecting: true }]);
    });

    const activeLinksAfterPricing = Array.from(nav.querySelectorAll('a.is-active'));
    const currentLinksAfterPricing = Array.from(nav.querySelectorAll('a[aria-current]'));
    expect(activeLinksAfterPricing).toHaveLength(1);
    expect(activeLinksAfterPricing[0]?.getAttribute('href')).toBe('#pricing');
    expect(currentLinksAfterPricing).toHaveLength(1);
    expect(currentLinksAfterPricing[0]?.getAttribute('href')).toBe('#pricing');
    expect(currentLinksAfterPricing[0]?.getAttribute('aria-current')).toBe('location');

    // 2. #pricing leaves; #how and #cost-control intersect simultaneously -> #how wins (earlier in NAV_LINKS)
    act(() => {
      activeObserver!.triggerEntries([
        { target: pricingSection, isIntersecting: false },
        { target: costSection, isIntersecting: true },
        { target: howSection, isIntersecting: true },
      ]);
    });

    const activeLinksAfterDual = Array.from(nav.querySelectorAll('a.is-active'));
    const currentLinksAfterDual = Array.from(nav.querySelectorAll('a[aria-current]'));
    expect(activeLinksAfterDual).toHaveLength(1);
    expect(activeLinksAfterDual[0]?.getAttribute('href')).toBe('#how');
    expect(currentLinksAfterDual).toHaveLength(1);
    expect(currentLinksAfterDual[0]?.getAttribute('href')).toBe('#how');
    expect(currentLinksAfterDual[0]?.getAttribute('aria-current')).toBe('location');

    function expectActiveLink(href: string, label: string) {
      const activeLinks = nav.querySelectorAll('a.is-active, a[aria-current]');
      expect(activeLinks).toHaveLength(1);
      expect(activeLinks[0]?.getAttribute('href')).toBe(href);
      expect(activeLinks[0]?.getAttribute('aria-current')).toBe('location');
      expect(activeLinks[0]?.textContent).toBe(label);
    }

    act(() => activeObserver!.triggerEntries([{ target: howSection, isIntersecting: false }]));
    expectActiveLink('#quality', 'Quality & Cost');

    const proofSection = container.querySelector('section#proof')!;
    act(() => activeObserver!.triggerEntries([
      { target: costSection, isIntersecting: false },
      { target: proofSection, isIntersecting: true },
    ]));
    expectActiveLink('#telemetry', 'Telemetry & Proof');

    const contactSection = container.querySelector('section#contact')!;
    act(() => activeObserver!.triggerEntries([
      { target: proofSection, isIntersecting: false },
      { target: contactSection, isIntersecting: true },
    ]));
    expectActiveLink('#contact', 'Contact');

    // Leaving the last observed section clears the active state.
    act(() => {
      activeObserver!.triggerEntries([
        { target: contactSection, isIntersecting: false },
      ]);
    });

    expect(nav.querySelectorAll('a.is-active')).toHaveLength(0);
    expect(nav.querySelectorAll('a[aria-current]')).toHaveLength(0);

    // 4. Unmount disconnects observer
    expect(activeObserver!.disconnectSpy).not.toHaveBeenCalled();
    act(() => {
      root?.unmount();
    });
    root = null;
    expect(activeObserver!.disconnectSpy).toHaveBeenCalledTimes(1);
  });

  it('renders cleanly with zero [aria-current] links when IntersectionObserver is unavailable', () => {
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');

    const container = mountApp();
    const nav = container.querySelector<HTMLElement>('.topbar-nav')!;
    expect(nav.querySelectorAll('a.topbar-link')).toHaveLength(NAV_LINKS.length);
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(0);
    expect(nav.querySelectorAll('a.is-active')).toHaveLength(0);
  });
});

describe('Topbar CSS & design-token contracts (AC-2 through AC-6)', () => {
  const sectionsCssRaw = readFileSync(resolve(projectRoot, 'src/styles/sections.css'), 'utf-8');
  const tokensCssRaw = readFileSync(resolve(projectRoot, 'src/styles/tokens.css'), 'utf-8');
  const sectionsCss = stripCssComments(sectionsCssRaw);
  const tokensCss = stripCssComments(tokensCssRaw);
  const allRules = parseTopLevelAndMediaRules(sectionsCss);

  it('AC-2: keeps .topbar-link in sentence case with normal letter-spacing and 14px base size (no --text-eyebrow)', () => {
    const topbarLinkRules = allRules.filter((rule) => rule.selector.includes('.topbar-link'));
    expect(topbarLinkRules.length).toBeGreaterThan(0);

    for (const rule of topbarLinkRules) {
      expect(
        rule.body,
        `Unexpected text-transform: uppercase in ${rule.selector}`,
      ).not.toMatch(/text-transform:\s*uppercase/i);

      const letterSpacingMatches = Array.from(
        rule.body.matchAll(/letter-spacing:\s*([^;]+);/gi),
      );
      for (const match of letterSpacingMatches) {
        expect(
          match[1]?.trim(),
          `Non-normal letter-spacing in ${rule.selector}`,
        ).toBe('normal');
      }

      expect(
        rule.body,
        `Disallowed --text-eyebrow in ${rule.selector}`,
      ).not.toContain('--text-eyebrow');
    }

    const baseTopbarLinkRule = allRules.find((rule) => rule.selector === '.topbar-link');
    expect(baseTopbarLinkRule).toBeDefined();
    expect(baseTopbarLinkRule!.body).toContain('font-size: var(--text-small);');
    expect(baseTopbarLinkRule!.body).toContain('letter-spacing: normal;');
  });

  it('AC-3: enforces ghost .topbar-login and solid .topbar-cta with non-transparent hover', () => {
    const loginRule = allRules.find((rule) => rule.selector === '.topbar-login');
    expect(loginRule).toBeDefined();
    expect(loginRule!.body).toContain('background-color: transparent;');
    expect(loginRule!.body).toContain('border-color: transparent;');

    const ctaRule = allRules.find((rule) => rule.selector === '.topbar-cta');
    expect(ctaRule).toBeDefined();
    expect(ctaRule!.body).toContain('font-weight: 600;');
    expect(ctaRule!.body).toContain('background-color: var(--color-fg);');

    const ctaHoverRule = allRules.find((rule) => rule.selector === '.topbar-cta:hover');
    expect(ctaHoverRule).toBeDefined();
    expect(ctaHoverRule!.body).not.toContain('transparent');
  });

  it('AC-4: unifies topbar control height to --topbar-control-h: 44px and pill shape for icon controls', () => {
    const topbarRule = allRules.find((rule) => rule.selector === '.topbar');
    expect(topbarRule).toBeDefined();
    expect(topbarRule!.body).toContain('--topbar-control-h: 44px;');

    const menuToggleRule = allRules.find((rule) => rule.selector === '.topbar-menu-toggle');
    expect(menuToggleRule).toBeDefined();
    expect(menuToggleRule!.body).toContain('width: var(--topbar-control-h);');
    expect(menuToggleRule!.body).toContain('height: var(--topbar-control-h);');
    expect(menuToggleRule!.body).toContain('border-radius: var(--radius-pill);');

    const themeToggleRule = allRules.find((rule) => rule.selector === '.theme-toggle');
    expect(themeToggleRule).toBeDefined();
    expect(themeToggleRule!.body).toContain('width: var(--topbar-control-h);');
    expect(themeToggleRule!.body).toContain('height: var(--topbar-control-h);');
    expect(themeToggleRule!.body).toContain('border-radius: var(--radius-pill);');
  });

  it('AC-5: defines topbar rest separation tokens in dark and light themes and clears scrim when scrolled', () => {
    const darkRootMatch = tokensCss.match(/(?:^|\n):root\s*\{([\s\S]*?)\}/);
    const lightRootMatch = tokensCss.match(/:root\[data-theme='light'\]\s*\{([\s\S]*?)\}/);
    expect(darkRootMatch).not.toBeNull();
    expect(lightRootMatch).not.toBeNull();

    for (const [label, body] of [
      [':root', darkRootMatch![1]!],
      [":root[data-theme='light']", lightRootMatch![1]!],
    ] as const) {
      expect(body, `Missing --color-topbar-rest-border in ${label}`).toMatch(
        /--color-topbar-rest-border:\s*[^;]+;/,
      );
      expect(body, `Missing --color-topbar-rest-scrim in ${label}`).toMatch(
        /--color-topbar-rest-scrim:\s*[^;]+;/,
      );
    }

    const topbarRule = sectionsCss.match(/(?:^|\n)\.topbar\s*\{([\s\S]*?)\}/);
    expect(topbarRule).not.toBeNull();
    expect(topbarRule![1]).toContain('var(--color-topbar-rest-scrim)');
    expect(topbarRule![1]).toContain('var(--color-topbar-rest-border)');

    const scrolledRule = sectionsCss.match(
      /\.topbar\.is-scrolled[^{]*\{([\s\S]*?)\}/,
    );
    expect(scrolledRule).not.toBeNull();
    expect(scrolledRule![1]).toContain('background-image: none;');
  });

  it('AC-6: disables topbar transitions in a @media (prefers-reduced-motion: reduce) block', () => {
    const reducedMotionBlocks = Array.from(
      sectionsCss.matchAll(
        /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g,
      ),
    ).map((match) => match[1] ?? '');

    const topbarReducedMotion = reducedMotionBlocks.find((block) =>
      block.includes('.topbar-link'),
    );
    expect(topbarReducedMotion).toBeDefined();
    expect(topbarReducedMotion).toContain('transition: none;');
    expect(topbarReducedMotion).toMatch(/\.topbar-cta:active\s*\{[^}]*transform:\s*none;/);
  });
});
