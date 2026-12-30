import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import VsCodeWorkflow from '../src/components/VsCodeWorkflow';
import {
  VSCODE_ENV_POSTER_SRC,
  VSCODE_ENV_VIDEO_SRC,
} from '../src/components/vscode/EnvironmentsClickToPr';
import { VSCODE_MARKETPLACE_URL } from '../src/constants/navigation';
import {
  VSCODE_CARDS,
  VSCODE_ENV_EYEBROW,
  VSCODE_ENV_HEADING,
  VSCODE_ENV_POINTS,
  VSCODE_HEADING,
  VSCODE_STEPS,
} from '../src/constants/vscodeWorkflow';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const css = readFileSync(resolve(__dirname, '../src/styles/vscode-workflow.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

const envCss = readFileSync(
  resolve(__dirname, '../src/styles/vscode-environments.css'),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

describe('#vscode section', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<VsCodeWorkflow />);
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const tabs = () => Array.from(container.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panelText = (kind: 'web' | 'vscode') =>
    container.querySelector(`.vscode-panel[data-active="true"] [data-surface="${kind}"]`)?.textContent ?? '';

  it('renders the section heading, eyebrow and lead', () => {
    const section = container.querySelector('section#vscode')!;
    expect(section).not.toBeNull();
    expect(section.querySelector('.vscode-eyebrow')?.textContent).toBe(
      'VS CODE EXTENSION · MCP · CODE WIKI',
    );
    expect(section.querySelector('h2')?.textContent).toBe(VSCODE_HEADING);
    expect(VSCODE_HEADING).toBe(
      'Product delegates from the browser. Engineers stay in the process across multiple remotes from VS Code.',
    );
    const lead = section.querySelector('.vscode-lead')?.textContent ?? '';
    for (const phrase of [
      'closed-loop SDLC from requirements and repository analysis through spec',
      'isolated git worktree runs, Virtual Diffs, and merge',
      'zero git stash',
      'file-collision',
      'multiple cloud and local projects from one window',
      'remote preview environments',
      'Code Wiki',
    ]) {
      expect(lead).toContain(phrase);
    }
  });

  it('offers the Marketplace listing and manual installation command below the lead', () => {
    const strip = container.querySelector('#vscode .vscode-header > .vscode-lead + .vscode-install-strip');
    const link = strip?.querySelector('a.vscode-marketplace-link');

    expect(link?.textContent?.trim()).toBe('Install from VS Code Marketplace');
    expect(link?.getAttribute('href')).toBe(VSCODE_MARKETPLACE_URL);
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(strip?.textContent).toContain('Or press Cmd+P / Ctrl+P in VS Code and run:');
    expect(strip?.querySelector('code')?.textContent).toBe('ext install asyncode.asyncode-vscode');
  });

  it.each(['success', 'rejected', 'unavailable'] as const)(
    'handles clipboard access when it is %s',
    async (outcome) => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      if (outcome === 'rejected') writeText.mockRejectedValue(new Error('Permission denied'));

      const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: outcome === 'unavailable' ? undefined : { writeText },
      });
      vi.useFakeTimers();
      try {
        const button = container.querySelector<HTMLButtonElement>('.vscode-copy-btn')!;
        const status = button.querySelector('[aria-live="polite"]');
        expect(status?.textContent).toBe('Copy');

        await act(async () => button.click());
        if (outcome === 'unavailable') {
          expect(writeText).not.toHaveBeenCalled();
          expect(status?.textContent).toBe('Copy');
          return;
        }

        expect(writeText).toHaveBeenCalledTimes(1);
        expect(writeText).toHaveBeenCalledWith('ext install asyncode.asyncode-vscode');
        expect(status?.textContent).toBe(outcome === 'success' ? 'Copied' : 'Copy failed');

        act(() => vi.advanceTimersByTime(2000));
        expect(status?.textContent).toBe('Copy');
      } finally {
        vi.useRealTimers();
        if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard);
        else Reflect.deleteProperty(navigator, 'clipboard');
      }
    },
  );

  it('renders the interactive VS Code cinema video showcase with 4 clickable chapters', () => {
    expect(
      existsSync(resolve(__dirname, '../public/assets/video/vscode-extension-demo.webm')),
    ).toBe(true);
    expect(
      existsSync(resolve(__dirname, '../public/assets/video/vscode-extension-poster.png')),
    ).toBe(true);

    const video = container.querySelector<HTMLVideoElement>('video.vscode-cinema-video');
    expect(video).not.toBeNull();
    expect(video?.getAttribute('poster')).toBe('/assets/video/vscode-extension-poster.png');
    expect(video?.getAttribute('width')).toBe('1200');
    expect(video?.getAttribute('height')).toBe('750');
    expect(video?.muted).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.playsInline).toBe(true);
    expect(video?.querySelector('source')?.getAttribute('src')).toBe(
      '/assets/video/vscode-extension-demo.webm',
    );

    const chapterBtns = Array.from(
      container.querySelectorAll<HTMLButtonElement>('.vscode-chapter-btn'),
    );
    expect(chapterBtns).toHaveLength(4);
    expect(chapterBtns[0]?.getAttribute('data-active')).toBe('true');

    act(() => {
      chapterBtns[2]!.click();
    });
    expect(chapterBtns[2]?.getAttribute('data-active')).toBe('true');
    expect(chapterBtns[0]?.getAttribute('data-active')).toBe('false');
  });

  it('shows four numbered steps with the first selected', () => {
    expect(tabs().map((t) => t.querySelector('.vscode-tab-number')?.textContent)).toEqual([
      '01', '02', '03', '04',
    ]);
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false']);
    expect(panelText('web')).toContain('Product Owner / Client (Web)');
    expect(panelText('vscode')).toContain('Engineer / Tech Lead (VS Code)');
    expect(panelText('web')).toContain('AI Intake');
  });

  it('switches steps on click', () => {
    act(() => tabs()[3]!.click());
    expect(tabs()[3]!.getAttribute('aria-selected')).toBe('true');
    expect(panelText('vscode')).toContain('asyncode-worktree://');
    expect(panelText('vscode')).toContain('Merge PR');
    expect(panelText('vscode')).toContain('Checkout in New Local Worktree');
    expect(panelText('web')).toContain('*.asyncode.dev');
  });

  it('switches steps with the keyboard and moves focus', () => {
    const press = (index: number, key: string) =>
      act(() => {
        tabs()[index]!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      });
    press(0, 'ArrowRight');
    expect(tabs()[1]!.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(tabs()[1]);
    expect(panelText('vscode')).toContain('spec.md');
    expect(panelText('vscode')).toContain('ui-spec.md');
    expect(panelText('vscode')).toContain('Swap Agent');

    press(1, 'ArrowRight');
    expect(panelText('vscode')).toContain('File-Collision Radar');
    expect(panelText('vscode')).toContain('SSE');

    press(2, 'End');
    expect(tabs()[3]!.getAttribute('aria-selected')).toBe('true');
    press(3, 'Home');
    expect(tabs()[0]!.getAttribute('aria-selected')).toBe('true');
    press(0, 'ArrowLeft');
    expect(tabs()[3]!.getAttribute('aria-selected')).toBe('true');
    press(3, 'Enter');
    expect(tabs()[3]!.getAttribute('aria-selected')).toBe('true');
  });

  it('wires tabs to a labelled tabpanel with roving tabindex', () => {
    const panel = container.querySelector('[role="tabpanel"]')!;
    const selected = tabs().find((t) => t.getAttribute('aria-selected') === 'true')!;
    expect(panel.getAttribute('aria-labelledby')).toBe(selected.id);
    expect(selected.getAttribute('aria-controls')).toBe(panel.id);
    expect(tabs().map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(VSCODE_STEPS).toHaveLength(4);
  });

  it('keeps all four panels in the DOM so every aria-controls resolves', () => {
    const panels = Array.from(container.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
    expect(panels.map((p) => p.id)).toEqual(tabs().map((t) => t.getAttribute('aria-controls')));
    expect(panels.map((p) => p.getAttribute('data-active'))).toEqual(['true', 'false', 'false', 'false']);
    expect(panels.map((p) => p.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(container.querySelectorAll('.vscode-split-note')).toHaveLength(1);
    expect(container.querySelectorAll('.vscode-handoff')).toHaveLength(4);
  });

  it('renders six capability cards with stroke icons', () => {
    const cards = Array.from(container.querySelectorAll('#vscode .vscode-cards .vscode-cap-card'));
    expect(cards).toHaveLength(6);
    expect(VSCODE_CARDS).toHaveLength(6);
    expect(cards.map((card) => card.getAttribute('data-card'))).toEqual([
      'multi-project-cockpit',
      'zero-git-stash',
      'five-second-delegation',
      'collision-protection',
      'code-wiki',
      'ai-stack',
    ]);
    expect(cards.map((c) => c.querySelector('.vscode-card-eyebrow')?.textContent)).toEqual([
      'MULTI-PROJECT COCKPIT',
      'ZERO GIT STASH',
      '5-SECOND DELEGATION',
      'COLLISION PROTECTION',
      'CODE WIKI & CODEBASE Q&A',
      'WORKS WITH YOUR AI STACK',
    ]);
    expect(cards.map((c) => c.querySelector('h3')?.textContent)).toEqual([
      'Work Across Multiple Projects in One Window',
      'Virtual Diffs & 1-Click Worktree Takeover',
      'Code Dispatch & Unified Intake Chat',
      'Live File-Collision Radar',
      'DeepWiki-Style Onboarding & Blast-Radius',
      'Companion MCP Server (@sfaas/mcp-server)',
    ]);
    expect(cards.map((c) => c.querySelectorAll('.assistant-mode-chip').length)).toEqual([2, 0, 2, 0, 1, 5]);
    expect(
      Array.from(cards[0]!.querySelectorAll('.assistant-mode-chip')).map((chip) => chip.textContent),
    ).toEqual(['Multi-project select', 'No local clone needed']);
    expect(cards.filter((card) => card.classList.contains('vscode-cap-card--featured'))).toEqual([cards[0]]);
    expect(cards.map((card) => card.getAttribute('data-featured'))).toEqual(['true', null, null, null, null, null]);
    expect(cards.map((card) => card.querySelector('.vscode-card-badge')?.textContent)).toEqual([
      'KEY DIFFERENTIATOR', undefined, undefined, undefined, undefined, undefined,
    ]);
    expect(cards[0]!.querySelector('.vscode-card-head > .vscode-card-badge')).not.toBeNull();
    for (const card of cards) {
      const svg = card.querySelector('.vscode-card-icon svg');
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.getAttribute('stroke')).toBe('currentColor');
    }
    const text = cards.map((c) => c.textContent).join(' ');
    for (const term of ['asyncode-wiki://', '@sfaas/mcp-server', 'Ctrl+Alt+A', 'Cursor', 'Windsurf', 'Claude Code', 'Antigravity']) {
      expect(text).toContain(term);
    }
  });

  it('renders both CTAs', () => {
    const primary = container.querySelector<HTMLAnchorElement>('.vscode-cta-bar a.cta-btn')!;
    const secondary = container.querySelector<HTMLAnchorElement>('.vscode-cta-bar a.cta-btn-secondary')!;
    expect(primary.textContent).toBe('Start free ($0)');
    expect(primary.getAttribute('href')).toBe('https://panel.asyncode.ai/en/register?plan=free');
    expect(secondary.textContent).toBe('Book a live demo');
    expect(secondary.getAttribute('href')).toBe('#contact');
  });

  it('has no inline styles and no h4-h6 headings across all steps', () => {
    for (let i = 0; i < 4; i += 1) {
      act(() => tabs()[i]!.click());
      expect(container.querySelectorAll('[style]')).toHaveLength(0);
      expect(container.querySelectorAll('h4, h5, h6')).toHaveLength(0);
    }
  });

  it('embeds the decorative emerging dot field canvas under section content with isolation and vertical fade mask', () => {
    const section = container.querySelector('section#vscode')!;
    const canvas = section.querySelector<HTMLCanvasElement>('canvas.vscode-dot-field');
    expect(canvas).not.toBeNull();
    expect(canvas?.getAttribute('aria-hidden')).toBe('true');
    expect(section.firstElementChild).toBe(canvas);
    expect(section.children[1]?.classList.contains('container')).toBe(true);

    const sectionRule = css.match(/\.section-vscode\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(sectionRule).toMatch(/position\s*:\s*relative/);
    expect(sectionRule).toMatch(/isolation\s*:\s*isolate/);
    expect(sectionRule).toMatch(/overflow\s*:\s*hidden/);

    const dotFieldRule = css.match(/\.vscode-dot-field\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(dotFieldRule).toMatch(/z-index\s*:\s*-1/);
    expect(dotFieldRule).toMatch(/pointer-events\s*:\s*none/);
    expect(dotFieldRule).toMatch(/(?:^|[;\s])mask-image\s*:\s*linear-gradient\(/);
    expect(dotFieldRule).toMatch(/-webkit-mask-image\s*:\s*linear-gradient\(/);
    expect(dotFieldRule).toMatch(/--vscode-dots-fade\s*:\s*clamp\(96px,\s*18%,\s*240px\)/);
  });

  it('keeps a token-based, responsive CSS contract', () => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\brgba?\(/);
    expect(css).toMatch(/var\(--color-/);
    expect(css).toMatch(/@media \(max-width: 1023px\)/);
    expect(css).toMatch(/@media \(max-width: 639px\)/);
    expect(css).not.toMatch(/overflow-x:\s*(hidden|clip)/);
    expect(css).toMatch(/@media \(max-width: 480px\)/);
    expect(css).toMatch(/\.vscode-cap-card--featured\s*\{[^}]*border-color:[^;]*var\(--color-accent-brand\)/);
    expect(css).toMatch(/\.vscode-cap-card--featured::before\s*\{[^}]*radial-gradient\(/);
    expect(css).toMatch(/\.vscode-card-head\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.vscode-cap-card--featured\s*\{[^}]*transition:\s*none/);
    expect(css).toMatch(/\.vscode-tab:focus-visible/);
    expect(css).toMatch(/\.vscode-cards\s*\{[^}]*grid-template-columns:\s*repeat\(3/);
    expect(css).toMatch(/\.vscode-panel\s*\{[^}]*grid-area:\s*1 \/ 1/);
  });

  it('renders the Live Environments & Click-to-PR block with video demo, assets, and 4 value points', () => {
    expect(existsSync(resolve(__dirname, '../public/assets/video/vscode-envs-demo.mp4'))).toBe(true);
    expect(existsSync(resolve(__dirname, '../public/assets/video/vscode-envs-poster.png'))).toBe(
      true,
    );

    const containerEl = container.querySelector('#vscode .container')!;
    const children = Array.from(containerEl.children);
    const walkthroughIdx = children.findIndex((el) => el.classList.contains('vscode-walkthrough'));
    const envBlockIdx = children.findIndex((el) => el.classList.contains('vscode-env-block'));
    const cardsIdx = children.findIndex((el) => el.classList.contains('vscode-cards'));
    expect(walkthroughIdx).toBeGreaterThan(-1);
    expect(envBlockIdx).toBeGreaterThan(walkthroughIdx);
    expect(cardsIdx).toBeGreaterThan(envBlockIdx);

    const envBlock = children[envBlockIdx]!;
    expect(envBlock.querySelector('.vscode-env-eyebrow')?.textContent).toBe(VSCODE_ENV_EYEBROW);
    expect(envBlock.querySelector('h3#vscode-env-heading')?.textContent).toBe(VSCODE_ENV_HEADING);
    expect(envBlock.querySelector('.vscode-env-lead')?.textContent?.trim().length).toBeGreaterThan(
      0,
    );

    const video = envBlock.querySelector<HTMLVideoElement>('video.vscode-env-video');
    expect(video).not.toBeNull();
    expect(video?.getAttribute('poster')).toBe(VSCODE_ENV_POSTER_SRC);
    expect(video?.getAttribute('width')).toBe('1920');
    expect(video?.getAttribute('height')).toBe('1080');
    expect(video?.muted).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.playsInline).toBe(true);
    const source = video?.querySelector('source');
    expect(source?.getAttribute('src')).toBe(VSCODE_ENV_VIDEO_SRC);
    expect(source?.getAttribute('type')).toBe('video/mp4');

    const points = Array.from(envBlock.querySelectorAll<HTMLLIElement>('.vscode-env-point'));
    expect(points).toHaveLength(4);
    expect(VSCODE_ENV_POINTS).toHaveLength(4);
    expect(points.map((point) => point.getAttribute('data-env-point'))).toEqual([
      'remote-multi-project',
      'one-click-logs',
      'simple-browser-auth',
      'click-to-pr',
    ]);
    expect(points.map((point) => point.querySelector('.vscode-env-point-num')?.textContent)).toEqual(
      ['01', '02', '03', '04'],
    );
    for (const point of points) {
      const svg = point.querySelector('.vscode-env-point-icon svg');
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.getAttribute('stroke')).toBe('currentColor');
    }

    const pointsText = points.map((point) => point.textContent).join(' ');
    for (const term of ['VS Code Output Channel', 'Simple Browser', 'DOM selector', 'Playwright']) {
      expect(pointsText).toContain(term);
    }

    const multiProjectCard = container.querySelector('[data-card="multi-project-cockpit"]');
    expect(multiProjectCard?.textContent).toContain('remote preview environments');
  });

  it('keeps a token-based, responsive CSS contract for vscode-environments.css', () => {
    expect(envCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(envCss).not.toMatch(/\brgba?\(/);
    expect(envCss).toMatch(/var\(--color-/);
    expect(envCss).toMatch(/@media \(max-width: 899px\)/);
    expect(envCss).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(envCss).not.toMatch(/overflow-x:\s*(hidden|clip)/);
  });
});
