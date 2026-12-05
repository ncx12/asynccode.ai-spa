import { act, StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

const key = 'asyncode.chatwoot-consent.v1';
const config = { enabled: true, baseUrl: 'https://chat.example', websiteToken: 'website' };
const endpoint = 'https://panel.asyncode.ai/api/integrations/chatwoot/config?surface=marketing';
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

  it('restores rejection, focuses the settings and returns focus to the banner', async () => {
    mount();
    await click('Reject chat cookies');
    expect(localStorage.getItem(key)).toBe('rejected');
    expect(document.activeElement).toBe(button('Cookie settings'));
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
    localStorage.setItem(key, 'accepted');
    await act(async () => mount());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(endpoint, expect.objectContaining({
      credentials: 'omit', signal: expect.any(AbortSignal),
    }));
    expect(sdkScript()?.src).toBe('https://chat.example/packs/js/sdk.js');
    const { run, widget } = installSdk();
    await act(async () => sdkScript()?.dispatchEvent(new Event('load')));
    ready();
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
    () => Response.json(config, { status: 503 }),
    () => new Response('invalid json'),
  ])('leaves chat disabled for an unusable HTTP response', async (response) => {
    fetchMock.mockResolvedValueOnce(response());
    mount();
    await click('Accept chat cookies');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sdkScript()).toBeNull();
  });

  it.each([true, false])('tries the proxy once after a transport failure (working proxy: %s)', async (works) => {
    fetchMock.mockRejectedValueOnce(new TypeError('CORS'));
    if (!works) fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    mount();
    await click('Accept chat cookies');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith('/api/chatwoot/config', expect.objectContaining({
      credentials: 'omit',
    }));
    expect(Boolean(sdkScript())).toBe(works);
  });
});
