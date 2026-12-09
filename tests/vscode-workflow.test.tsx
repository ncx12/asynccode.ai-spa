import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import VsCodeWorkflow from '../src/components/VsCodeWorkflow';

const css = readFileSync(resolve(__dirname, '../src/styles/vscode-workflow.css'), 'utf-8');

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<VsCodeWorkflow />));
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const tabs = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
const activePanel = () => host.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')!;

function pressKey(el: HTMLElement, key: string): void {
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

describe('#vscode section', () => {
  it('renders the header, eyebrow, and H2', () => {
    const section = host.querySelector('section#vscode');
    expect(section).not.toBeNull();
    expect(section?.querySelector('.section-eyebrow')?.textContent).toBe(
      'VS CODE EXTENSION · MCP · CODE WIKI',
    );
    expect(section?.querySelector('h2')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Product delegates from the browser. Engineers supervise, diff, and merge straight from VS Code.',
    );
    expect(section?.getAttribute('aria-labelledby')).toBe('vscode-heading');
  });

  it('shows four numbered steps with the first selected', () => {
    expect(tabs().map((t) => t.querySelector('.vscode-tab-num')?.textContent)).toEqual([
      '01', '02', '03', '04',
    ]);
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual([
      'true', 'false', 'false', 'false',
    ]);
    expect(host.querySelectorAll('[role="tabpanel"]:not([hidden])')).toHaveLength(1);
  });

  it('switches steps on click', () => {
    act(() => tabs()[2]!.click());
    expect(tabs()[2]!.getAttribute('aria-selected')).toBe('true');
    expect(activePanel().id).toBe(tabs()[2]!.getAttribute('aria-controls'));
    expect(activePanel().textContent).toContain('isolated git worktree');
  });

  it('switches steps with arrow, Home, End keys and roving tabindex', () => {
    pressKey(tabs()[0]!, 'ArrowRight');
    expect(tabs()[1]!.getAttribute('aria-selected')).toBe('true');
    expect(tabs()[1]!.tabIndex).toBe(0);
    expect(tabs()[0]!.tabIndex).toBe(-1);
    pressKey(tabs()[1]!, 'End');
    expect(tabs()[3]!.getAttribute('aria-selected')).toBe('true');
    pressKey(tabs()[3]!, 'Home');
    expect(tabs()[0]!.getAttribute('aria-selected')).toBe('true');
    pressKey(tabs()[0]!, 'Enter');
    expect(tabs()[0]!.getAttribute('aria-selected')).toBe('true');
  });

  it('shows both surfaces in every step', () => {
    tabs().forEach((tab) => {
      act(() => tab.click());
      const panel = activePanel();
      expect(panel.querySelector('[data-surface="web"]')?.textContent).toContain(
        'Product Owner / Client (Web)',
      );
      expect(panel.querySelector('[data-surface="vscode"]')?.textContent).toContain(
        'Engineer / Tech Lead (VS Code)',
      );
    });
    act(() => tabs()[3]!.click());
    expect(activePanel().textContent).toContain('asyncode-worktree://');
    expect(activePanel().textContent).toContain('Checkout in New Local Worktree');
  });

  it('renders all six capability cards', () => {
    const cards = Array.from(host.querySelectorAll('.vscode-capability-card'));
    expect(cards).toHaveLength(6);
    const text = cards.map((c) => c.textContent ?? '').join('|');
    for (const copy of [
      'ZERO GIT STASH',
      '5-SECOND DELEGATION',
      'Cmd+Alt+A / Ctrl+Alt+A',
      'COLLISION PROTECTION',
      'MULTI-PROJECT COCKPIT',
      'CODE WIKI & CODEBASE Q&A',
      'asyncode-wiki://',
      '@sfaas/mcp-server',
      '7 stdio tools',
      'Antigravity',
    ]) {
      expect(text).toContain(copy);
    }
  });

  it('renders the CTAs', () => {
    expect(
      host.querySelector('a[href="https://panel.asyncode.ai/en/register?plan=free"]')?.textContent,
    ).toBe('Start free ($0)');
    expect(host.querySelector('a[href="#contact"]')?.textContent).toBe('Book a live demo');
  });

  it('uses no inline styles and no h5/h6', () => {
    expect(host.querySelectorAll('[style]')).toHaveLength(0);
    expect(host.querySelectorAll('h5, h6')).toHaveLength(0);
  });
});

describe('vscode-workflow.css contracts', () => {
  it('uses theme tokens only (no hex colors)', () => {
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '').match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
  });

  it('is mobile-first with split-screen at 1024px and a 4-tab row', () => {
    expect(css).toMatch(/\.vscode-tablist\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    expect(css).toMatch(
      /@media \(min-width: 1024px\)[\s\S]*\.vscode-panel\s*\{[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/,
    );
    expect(css).toMatch(/@media \(min-width: 1024px\)[\s\S]*\.vscode-tablist\s*\{[^}]*repeat\(4,/);
  });

  it('prevents horizontal overflow and hides inactive panels', () => {
    expect(css).toMatch(/\.section-vscode\s*\{[^}]*overflow-x:\s*clip/);
    expect(css).toMatch(/\.vscode-panel\[hidden\]\s*\{\s*display:\s*none/);
    expect(css).toContain('prefers-reduced-motion: reduce');
  });
});
