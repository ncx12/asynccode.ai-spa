import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';


let host: HTMLDivElement | null = null;
let root: Root | null = null;

async function renderApp() {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  // Reset module cache so themeBoot re-runs with current localStorage state
  vi.resetModules();
  const { default: App } = await import('../src/App');
  act(() => {
    root?.render(<App />);
  });
  return host;
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  root = null;
  host = null;
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('theme boot and default', () => {
  it('defaults to dark when no local preference is set', async () => {
    await renderApp();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('respects saved light preference from localStorage', async () => {
    localStorage.setItem('ui.theme', 'light');
    await renderApp();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
});
