import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

const key = 'asyncode.chatwoot-consent.v1';
const config = { enabled: true, baseUrl: 'https://chat.example', websiteToken: 'website' };
const sameOriginEndpoint = '/api/chatwoot/config';
const fallbackEndpoint = 'https://panel.asyncode.ai/api/integrations/chatwoot/config?surface=marketing';
const fetchMock = vi.fn<typeof fetch>();
let container: HTMLDivElement;
let root: Root | undefined;

function mount() {
  root = createRoot(container);
  act(() => root?.render(<StrictMode><App /></StrictMode>));
}

function button(label: string) {
  const element = [...container.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
  if (!element) throw new Error(`Missing button: ${label}`);
  return element;
}

async function click(label: string) {
  await act(async () => {
    const element = button(label);
    element.focus();
    element.click();
  });
}

function sdkScript() {
  return document.head.querySelector<HTMLScriptElement>('script[src$="/packs/js/sdk.js"]');
}

function installSdk() {
  const widget = { toggle: vi.fn(), toggleBubbleVisibility: vi.fn() };
  const run = vi.fn(() => { window.$chatwoot = widget; });
  window.chatwootSDK = { run };
  return { run, widget };
}

function ready() {
  window.dispatchEvent(new Event('chatwoot:ready'));
}

function storeFromAnotherTab(value: string | null) {
  if (value === null) localStorage.clear();
  else localStorage.setItem(key, value);
  window.dispatchEvent(new StorageEvent('storage', {
    key: value === null ? null : key, newValue: value, storageArea: localStorage,
  }));
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  fetchMock.mockReset().mockImplementation(async () => Response.json(config));
  window.history.replaceState({}, '', '/privacy');
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  ready();
  container.remove();
  sdkScript()?.remove();
  delete window.chatwootSDK;
  delete window.$chatwoot;
  window.history.replaceState({}, '', '/');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('cookie consent', () => {
  it.each(['/', '/privacy', '/terms'])('offers an accessible decision at %s before making requests', (path) => {
    window.history.replaceState({}, '', path);
    localStorage.setItem(key, 'invalid');
    mount();
    const banner = container.querySelector('[aria-labelledby="cookie-consent-heading"]');
    expect(banner?.querySelector('h2')?.textContent).toBe('Chat cookies');
    expect(banner?.querySelector('a')?.getAttribute('href')).toBe('/privacy');
    expect(banner?.contains(button('Accept chat cookies'))).toBe(true);
    expect(banner?.contains(button('Reject chat cookies'))).toBe(true);
    expect(document.activeElement).toBe(document.body);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sdkScript()).toBeNull();
  });

  it('restores rejection, focuses the settings without scrolling and returns focus to the banner', async () => {
    mount();
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus');
    await click('Reject chat cookies');
    expect(localStorage.getItem(key)).toBe('rejected');
    expect(document.activeElement).toBe(button('Cookie settings'));
    expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    focusSpy.mockRestore();
    await click('Cookie settings');
    expect(document.activeElement).toBe(container.querySelector('#cookie-consent-heading'));
    act(() => root?.unmount());
    mount();
    expect(button('Cookie settings')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the choice in memory when storage reads and writes throw', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error(); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error(); });
    mount();
    await click('Reject chat cookies');
    expect(button('Cookie settings')).toBeTruthy();
    act(() => root?.unmount());
    mount();
    expect(button('Reject chat cookies')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('updates the view and widget attempt when another tab changes or clears the choice', async () => {
    mount();
    button('Accept chat cookies').focus();
    await act(async () => storeFromAnotherTab('accepted'));
    expect(document.activeElement).toBe(button('Cookie settings'));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sdkScript()).toBeTruthy();
    await act(async () => storeFromAnotherTab(null));
    expect(document.activeElement).toBe(container.querySelector('#cookie-consent-heading'));
    expect(sdkScript()).toBeNull();
  });
});

describe('Chatwoot activation', () => {
  it('restores acceptance in StrictMode and reuses a ready widget after revocation', async () => {
    vi.stubGlobal('matchMedia', vi.fn((media: string) => ({
      media,
      matches: media === '(prefers-reduced-motion: reduce)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    localStorage.setItem(key, 'accepted');
    await act(async () => mount());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(sameOriginEndpoint, expect.objectContaining({
      credentials: 'omit', cache: 'no-store', signal: expect.any(AbortSignal),
    }));
    expect(sdkScript()?.src).toBe('https://chat.example/packs/js/sdk.js');
    const { run, widget } = installSdk();
    await act(async () => sdkScript()?.dispatchEvent(new Event('load')));
    expect(document.documentElement.hasAttribute('data-chatwoot-visible')).toBe(false);
    ready();
    expect(document.documentElement.hasAttribute('data-chatwoot-visible')).toBe(true);
    expect(run).toHaveBeenCalledTimes(1);
    expect(run).toHaveBeenCalledWith({ baseUrl: config.baseUrl, websiteToken: config.websiteToken });
    expect(widget.toggleBubbleVisibility).toHaveBeenLastCalledWith('show');

    await click('Cookie settings');
    await click('Reject chat cookies');
    expect(widget.toggle).toHaveBeenLastCalledWith('close');
    expect(widget.toggleBubbleVisibility).toHaveBeenLastCalledWith('hide');
    expect(document.documentElement.hasAttribute('data-chatwoot-visible')).toBe(false);

    await click('Cookie settings');
    await click('Accept chat cookies');
    expect(localStorage.getItem(key)).toBe('accepted');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(run).toHaveBeenCalledTimes(1);
    expect(widget.toggleBubbleVisibility).toHaveBeenLastCalledWith('show');
  });

  it('ignores a configuration response arriving after revocation', async () => {
    let resolveResponse: (response: Response) => void = () => { throw new Error('Fetch did not start'); };
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => { resolveResponse = resolve; }));
    mount();
    await click('Accept chat cookies');
    await click('Cookie settings');
    await click('Reject chat cookies');
    await act(async () => resolveResponse(Response.json(config)));
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sdkScript()).toBeNull();
  });

  it('ignores a stale SDK load and hides the widget when readiness arrives after revocation', async () => {
    mount();
    await click('Accept chat cookies');
    const firstScript = sdkScript();
    await click('Cookie settings');
    await click('Reject chat cookies');
    expect(firstScript?.isConnected).toBe(false);
    const { run, widget } = installSdk();
    await act(async () => firstScript?.dispatchEvent(new Event('load')));
    expect(run).not.toHaveBeenCalled();
    await click('Cookie settings');
    await click('Accept chat cookies');
    expect(run).toHaveBeenCalledTimes(1);
    await click('Cookie settings');
    await click('Reject chat cookies');
    ready();
    expect(widget.toggleBubbleVisibility.mock.calls).toEqual([['hide']]);
    expect(document.documentElement.hasAttribute('data-chatwoot-visible')).toBe(false);
    await click('Cookie settings');
    await click('Accept chat cookies');
    expect(run).toHaveBeenCalledTimes(1);
    expect(widget.toggleBubbleVisibility).toHaveBeenLastCalledWith('show');
  });

  it.each([
    () => Response.json({ ...config, enabled: false }),
    () => Response.json({ ...config, enabled: 'true' }),
    () => Response.json({ ...config, baseUrl: 'http://chat.example' }),
    () => Response.json({ ...config, baseUrl: '/chat' }),
    () => Response.json({ ...config, websiteToken: ' ' }),
    ...[201, 403, 500, 502, 503].map((status) => () => Response.json(config, { status })),
    ...[404, 405].map((status) => () => Response.json(config, {
      status, headers: { 'X-Chatwoot-Proxy': '1' },
    })),
    () => new Response('<html></html>', {
      headers: { 'Content-Type': 'text/html', 'X-Chatwoot-Proxy': '1' },
    }),
    () => new Response('invalid json'),
  ])('leaves chat disabled for an unusable HTTP response', async (response) => {
    fetchMock.mockResolvedValueOnce(response());
    mount();
    await click('Accept chat cookies');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sdkScript()).toBeNull();
  });

  it.each([
    ['transport failure', () => Promise.reject(new TypeError('offline'))],
    ['local 404', async () => new Response(null, { status: 404 })],
    ['local 405', async () => new Response(null, { status: 405 })],
    ['SPA HTML', async () => new Response('<html></html>', {
      headers: { 'Content-Type': 'Text/HTML; charset=utf-8' },
    })],
  ] as const)('tries the fallback once after %s', async (_, localResponse) => {
    fetchMock.mockImplementationOnce(localResponse);
    mount();
    await click('Accept chat cookies');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(1, sameOriginEndpoint, expect.objectContaining({
      credentials: 'omit', cache: 'no-store',
    }));
    expect(fetchMock).toHaveBeenNthCalledWith(2, fallbackEndpoint, fetchMock.mock.calls[0]?.[1]);
    expect(sdkScript()?.src).toBe('https://chat.example/packs/js/sdk.js');
  });

  it.each([
    () => Promise.reject(new TypeError('offline')),
    async () => Response.json(config, { status: 201 }),
    async () => Response.json({ ...config, enabled: false }),
  ])('stops after an unusable fallback response', async (fallbackResponse) => {
    fetchMock.mockRejectedValueOnce(new TypeError('offline')).mockImplementationOnce(fallbackResponse);
    mount();
    await click('Accept chat cookies');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sdkScript()).toBeNull();
  });

  it('aborts a pending same-origin fetch at 6 seconds without falling back', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce((_url, request) => new Promise((_resolve, reject) => {
      request?.signal?.addEventListener('abort', () => reject(request.signal?.reason), { once: true });
    }));
    mount();
    await click('Accept chat cookies');
    const signal = fetchMock.mock.calls[0]?.[1]?.signal;
    await act(async () => { await vi.advanceTimersByTimeAsync(5999); });
    expect(signal?.aborted).toBe(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(signal?.aborted).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sdkScript()).toBeNull();
  });

  it('shares the 6-second deadline with fallback JSON parsing', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => {
      setTimeout(() => resolve(new Response(null, { status: 404 })), 5000);
    }));
    const response = Response.json(config);
    const json = vi.spyOn(response, 'json').mockImplementation(() => new Promise((resolve) => {
      setTimeout(() => resolve(config), 1100);
    }));
    fetchMock.mockResolvedValueOnce(response);
    mount();
    await click('Accept chat cookies');
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(json).toHaveBeenCalledOnce();
    const signal = fetchMock.mock.calls[1]?.[1]?.signal;
    expect(signal?.aborted).toBe(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(signal?.aborted).toBe(true);
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    expect(sdkScript()).toBeNull();
  });

  it.each([true, false])('logs fixed diagnostics only when DEV is %s', async (dev) => {
    vi.stubEnv('DEV', dev);
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    mount();
    await click('Accept chat cookies');
    expect(debug.mock.calls).toEqual(dev ? [
      ['Chatwoot: requesting same-origin config'],
      ['Chatwoot: requesting fallback config'],
      ['Chatwoot: config accepted'],
    ] : []);
  });
});
