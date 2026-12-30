// @vitest-environment jsdom
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AiAssistantShowcase, {
  AI_ASSISTANT_POSTER_SRC,
  AI_ASSISTANT_VIDEO_SRC,
} from '../src/components/AiAssistantShowcase';
import Hero from '../src/components/Hero';
import HeroProductWindow, {
  HERO_DEMO_POSTER_SRC,
  HERO_DEMO_VIDEO_SRC,
  HERO_VSCODE_POSTER_SRC,
  HERO_VSCODE_VIDEO_SRC,
} from '../src/components/HeroProductWindow';
import HowItWorks from '../src/components/HowItWorks';
import ProductVisuals, {
  TIME_POINTS_POSTER_SRC,
  TIME_POINTS_VIDEO_SRC,
} from '../src/components/ProductVisuals';
import QualityGate, {
  QUALITY_CODE_DIFF_IMG,
  QUALITY_LIVE_STREAM_IMG,
} from '../src/components/QualityGate';
import SdlcLoopDiagram from '../src/components/how-it-works/SdlcLoopDiagram';
import CodeHealthDiagram from '../src/components/quality/CodeHealthDiagram';
import { VideoLightboxProvider } from '../src/components/video/VideoLightboxProvider';
import EnvironmentsClickToPr, {
  VSCODE_ENV_POSTER_SRC,
  VSCODE_ENV_VIDEO_SRC,
} from '../src/components/vscode/EnvironmentsClickToPr';
import VsCodeCinemaShowcase, {
  VSCODE_EXTENSION_POSTER_SRC,
  VSCODE_EXTENSION_VIDEO_SRC,
  VSCODE_VIDEO_CHAPTERS,
} from '../src/components/vscode/VsCodeCinemaShowcase';
import { HOW_STAGES } from '../src/constants/howItWorks';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const WORKSPACE_ROOT = resolve(__dirname, '..');
const PUBLIC_DIR = resolve(WORKSPACE_ROOT, 'public');

const FORBIDDEN_BRIEF_PHRASES = [
  /debt\s+scan/i,
  /scheduled\s+refactor/i,
  /\bguaranteed\b/i,
  /conflict-free/i,
] as const;

function stubMatchMedia(reducedMotion = false): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reducedMotion && query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

describe('Media refresh integrity, SDLC metadata, and UI/SVG visualizations', () => {
  let container: HTMLDivElement;
  let root: Root;
  let originalPlay: typeof HTMLMediaElement.prototype.play;
  let originalPause: typeof HTMLMediaElement.prototype.pause;
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext;

  beforeEach(() => {
    stubMatchMedia(false);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    originalPlay = HTMLMediaElement.prototype.play;
    originalPause = HTMLMediaElement.prototype.pause;
    originalGetContext = HTMLCanvasElement.prototype.getContext;

    HTMLMediaElement.prototype.play = vi
      .fn()
      .mockResolvedValue(undefined) as unknown as typeof HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.pause = vi.fn() as unknown as typeof HTMLMediaElement.prototype.pause;
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => null,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.unstubAllGlobals();
    HTMLMediaElement.prototype.play = originalPlay;
    HTMLMediaElement.prototype.pause = originalPause;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  function renderInProvider(element: ReactElement): void {
    act(() => {
      root.render(<VideoLightboxProvider>{element}</VideoLightboxProvider>);
    });
  }

  describe('Asset integrity in public/assets/ and Hero LCP preload', () => {
    const referencedAssets = [
      HERO_DEMO_VIDEO_SRC,
      HERO_DEMO_POSTER_SRC,
      HERO_VSCODE_VIDEO_SRC,
      HERO_VSCODE_POSTER_SRC,
      AI_ASSISTANT_VIDEO_SRC,
      AI_ASSISTANT_POSTER_SRC,
      VSCODE_EXTENSION_VIDEO_SRC,
      VSCODE_EXTENSION_POSTER_SRC,
      VSCODE_ENV_VIDEO_SRC,
      VSCODE_ENV_POSTER_SRC,
      TIME_POINTS_VIDEO_SRC,
      TIME_POINTS_POSTER_SRC,
      QUALITY_LIVE_STREAM_IMG,
      QUALITY_CODE_DIFF_IMG,
      '/assets/img/telemetry-decisions.png',
      ...HOW_STAGES.map((stage) => stage.screenshot.src),
    ] as const;

    it.each(referencedAssets)('resolves existing non-empty asset file %s', (assetPath) => {
      expect(assetPath.startsWith('/assets/')).toBe(true);
      const diskPath = resolve(PUBLIC_DIR, assetPath.slice(1));
      expect(existsSync(diskPath)).toBe(true);
      expect(statSync(diskPath).size).toBeGreaterThan(0);
    });

    it('preloads the Hero VS Code poster image in index.html for LCP', () => {
      const html = readFileSync(resolve(WORKSPACE_ROOT, 'index.html'), 'utf8');
      expect(html).toContain(
        `<link rel="preload" as="image" href="${HERO_VSCODE_POSTER_SRC}" />`,
      );
    });
  });

  describe('Updated SDLC & Code Health media metadata, alt/aria-label, dimensions, and brief compliance', () => {
    it('renders descriptive alt, aria-label, width, and height across all refreshed media sections with zero forbidden phrases', () => {
      renderInProvider(
        <>
          <Hero />
          <HeroProductWindow />
          <AiAssistantShowcase />
          <VsCodeCinemaShowcase />
          <EnvironmentsClickToPr />
          <QualityGate />
          <HowItWorks />
          <ProductVisuals />
        </>,
      );

      const videos = Array.from(container.querySelectorAll<HTMLVideoElement>('video'));
      expect(videos).toHaveLength(6);
      for (const video of videos) {
        const ariaLabel = video.getAttribute('aria-label') ?? '';
        const poster = video.getAttribute('poster') ?? '';
        const width = Number(video.getAttribute('width'));
        const height = Number(video.getAttribute('height'));

        expect(ariaLabel.trim().length).toBeGreaterThan(20);
        expect(poster.startsWith('/assets/')).toBe(true);
        expect(width).toBeGreaterThan(0);
        expect(height).toBeGreaterThan(0);

        for (const forbidden of FORBIDDEN_BRIEF_PHRASES) {
          expect(ariaLabel).not.toMatch(forbidden);
        }
      }

      const images = Array.from(container.querySelectorAll<HTMLImageElement>('img'));
      expect(images.length).toBeGreaterThanOrEqual(4);
      for (const img of images) {
        const alt = img.getAttribute('alt') ?? '';
        const src = img.getAttribute('src') ?? '';
        const width = Number(img.getAttribute('width'));
        const height = Number(img.getAttribute('height'));

        expect(src.startsWith('/assets/')).toBe(true);
        expect(alt.trim().length).toBeGreaterThan(20);
        expect(width).toBeGreaterThan(0);
        expect(height).toBeGreaterThan(0);

        for (const forbidden of FORBIDDEN_BRIEF_PHRASES) {
          expect(alt).not.toMatch(forbidden);
        }
      }

      const figcaptions = Array.from(container.querySelectorAll<HTMLElement>('figcaption'));
      expect(figcaptions.length).toBeGreaterThanOrEqual(7);
      for (const caption of figcaptions) {
        const text = caption.textContent ?? '';
        expect(text.trim().length).toBeGreaterThan(20);
        for (const forbidden of FORBIDDEN_BRIEF_PHRASES) {
          expect(text).not.toMatch(forbidden);
        }
      }

      // Check full rendered text across refreshed media sections for forbidden brief phrases
      const fullText = container.textContent ?? '';
      for (const forbidden of FORBIDDEN_BRIEF_PHRASES) {
        expect(fullText).not.toMatch(forbidden);
      }
    });

    it('keeps VSCODE_VIDEO_CHAPTERS aligned with SDLC, multi-project, and Code Health timestamps', () => {
      expect(VSCODE_VIDEO_CHAPTERS).toHaveLength(4);
      expect(VSCODE_VIDEO_CHAPTERS.map((c) => c.startSec)).toEqual([0, 5, 10, 15]);
      expect(VSCODE_VIDEO_CHAPTERS[1]!.title).toMatch(/Multi-Project/i);
      expect(VSCODE_VIDEO_CHAPTERS[2]!.title).toMatch(/Code Health/i);
      expect(VSCODE_VIDEO_CHAPTERS[2]!.caption).toContain('asyncode-wiki://');
      expect(VSCODE_VIDEO_CHAPTERS[3]!.title).toMatch(/Virtual Diff/i);
    });

    it('keeps HOW_STAGES screenshot dimensions, paths, and SDLC contract captions intact', () => {
      expect(HOW_STAGES).toHaveLength(4);
      for (const stage of HOW_STAGES) {
        expect(stage.screenshot.width).toBe(1200);
        expect(stage.screenshot.height).toBe(750);
        expect(stage.screenshot.alt.length).toBeGreaterThan(20);
        expect(stage.screenshot.caption.length).toBeGreaterThan(20);
        for (const forbidden of FORBIDDEN_BRIEF_PHRASES) {
          expect(stage.screenshot.alt).not.toMatch(forbidden);
          expect(stage.screenshot.caption).not.toMatch(forbidden);
        }
      }

      expect(HOW_STAGES[0]!.screenshot.caption).toContain('AI Intake Assistant');
      expect(HOW_STAGES[1]!.screenshot.caption).toContain(
        'spec.md, plan.md, tasks.md, and ui-spec.md',
      );
      expect(HOW_STAGES[2]!.screenshot.caption).toContain('isolated git worktree');
      expect(HOW_STAGES[3]!.screenshot.caption).toContain('Auto-merge');
    });
  });

  describe('CodeHealthDiagram & SdlcLoopDiagram structure, A11y, and CSS token contract', () => {
    it('renders CodeHealthDiagram with 4 ordered nodes, decorative SVGs, zero h4-h6, zero links, and zero inline styles', () => {
      renderInProvider(<CodeHealthDiagram />);

      const figure = container.querySelector<HTMLElement>('figure.code-health-diagram');
      expect(figure).not.toBeNull();
      expect(figure?.getAttribute('aria-label')?.trim().length).toBeGreaterThan(10);

      const figcaption = figure?.querySelector('figcaption');
      expect(figcaption?.textContent?.trim().length).toBeGreaterThan(20);

      const nodes = Array.from(figure?.querySelectorAll<HTMLLIElement>('ol > li[data-node]') ?? []);
      expect(nodes.map((node) => node.getAttribute('data-node'))).toEqual([
        'code-graph',
        'code-wiki',
        'constitutions',
        'run-evidence',
      ]);

      const svgs = Array.from(figure?.querySelectorAll('svg') ?? []);
      expect(svgs.length).toBeGreaterThanOrEqual(5);
      for (const svg of svgs) {
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }

      expect(figure?.querySelectorAll('h4, h5, h6').length).toBe(0);
      expect(figure?.querySelectorAll('a').length).toBe(0);
      expect(figure?.querySelectorAll('[style]').length).toBe(0);

      const text = figure?.textContent ?? '';
      for (const forbidden of FORBIDDEN_BRIEF_PHRASES) {
        expect(text).not.toMatch(forbidden);
      }
    });

    it('renders SdlcLoopDiagram with 3 Git sources, 3 worktrees, 7 SDLC stages, return loop, and zero inline styles', () => {
      renderInProvider(<SdlcLoopDiagram />);

      const figure = container.querySelector<HTMLElement>('figure.sdlc-loop-diagram');
      expect(figure).not.toBeNull();
      expect(figure?.getAttribute('aria-label')?.trim().length).toBeGreaterThan(10);

      const figcaption = figure?.querySelector('figcaption');
      expect(figcaption?.textContent?.trim().length).toBeGreaterThan(20);

      const sources = Array.from(figure?.querySelectorAll('.sdlc-source-chip') ?? []).map((el) =>
        el.textContent?.trim(),
      );
      expect(sources).toEqual(['GitHub', 'GitLab', 'Local Git']);

      const worktrees = Array.from(figure?.querySelectorAll('.sdlc-worktree-item') ?? []);
      expect(worktrees).toHaveLength(3);

      const stagePills = Array.from(
        figure?.querySelectorAll<HTMLLIElement>('ol.sdlc-stage-pills > li[data-stage]') ?? [],
      );
      expect(stagePills.map((pill) => pill.getAttribute('data-stage'))).toEqual([
        'intake',
        'spec',
        'implement',
        'quality-gate',
        'preview',
        'merge',
        'maintenance',
      ]);
      expect(stagePills[6]?.getAttribute('data-loops-back')).toBe('true');

      const svgs = Array.from(figure?.querySelectorAll('svg') ?? []);
      expect(svgs.length).toBeGreaterThanOrEqual(6);
      for (const svg of svgs) {
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }

      expect(figure?.querySelectorAll('h4, h5, h6').length).toBe(0);
      expect(figure?.querySelectorAll('[style]').length).toBe(0);
      expect(figure?.querySelector('.media-diagram-return')?.textContent).toContain(
        'Maintenance → Intake',
      );
    });

    it('enforces token-only colors, RWD breakpoints, reduced-motion, and forced-colors in media-visuals.css', () => {
      const css = readFileSync(resolve(WORKSPACE_ROOT, 'src/styles/media-visuals.css'), 'utf8');

      expect(css).toContain('var(--color-bg-soft)');
      expect(css).toContain('var(--color-bg-card)');
      expect(css).toContain('var(--color-border)');
      expect(css).toContain('var(--color-accent-brand)');
      expect(css).toContain('var(--color-accent-info)');
      expect(css).toContain('var(--color-accent-success)');
      expect(css).toContain('@media (max-width: 1023px)');
      expect(css).toContain('@media (max-width: 639px)');
      expect(css).toContain('@media (prefers-reduced-motion: reduce)');
      expect(css).toContain('@media (forced-colors: active)');

      // No hardcoded hex, rgb(), or hsl() color literals
      expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
      expect(css).not.toMatch(/\brgba?\(/i);
      expect(css).not.toMatch(/\bhsla?\(/i);
    });
  });
});
