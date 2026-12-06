import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let root: Root | undefined;
let host: HTMLDivElement;

async function renderApp(path = '/') {
  window.history.replaceState(null, '', path);
  vi.resetModules();
  const { default: App } = await import('../src/App');
  root = createRoot(host);
  act(() => root!.render(<App />));
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  host = document.createElement('div');
  document.body.appendChild(host);
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  host.remove();
  document.documentElement.removeAttribute('data-theme');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('default theme', () => {
  it('starts dark without a saved preference, regardless of system preference', async () => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-color-scheme: light)', media: query,
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
      addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
    })));
    await renderApp();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    const toggle = host.querySelector<HTMLButtonElement>('.theme-toggle')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.querySelector('circle')).not.toBeNull();
  });

  it('restores a saved light preference', async () => {
    localStorage.setItem('ui.theme', 'light');
    await renderApp();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    const toggle = host.querySelector<HTMLButtonElement>('.theme-toggle')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.querySelector('path')).not.toBeNull();
  });

  it('persists a toggle selection across a fresh application load', async () => {
    await renderApp();
    act(() => host.querySelector<HTMLButtonElement>('.theme-toggle')!.click());
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('ui.theme')).toBe('light');
    act(() => root!.unmount());
    root = undefined;
    document.documentElement.removeAttribute('data-theme');
    await renderApp();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(host.querySelector('.theme-toggle')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('initializes the legal page with the saved theme', async () => {
    localStorage.setItem('ui.theme', 'light');
    await renderApp('/privacy');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(host.querySelector('.theme-toggle')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('defaults to dark when storage is inaccessible', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage denied'); });
    await renderApp();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(host.querySelector('.theme-toggle')?.getAttribute('aria-pressed')).toBe('false');
  });
});
