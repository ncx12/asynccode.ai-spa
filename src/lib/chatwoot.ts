interface ChatwootConfig {
  baseUrl: string;
  websiteToken: string;
}

interface ChatwootWidget {
  toggle: (state: 'close') => void;
  toggleBubbleVisibility: (state: 'show' | 'hide') => void;
}

declare global {
  interface Window {
    chatwootSDK?: { run: (config: ChatwootConfig) => void };
    $chatwoot?: ChatwootWidget;
  }
}

const configTimeoutMs = 6000;
const configPath = '/api/integrations/chatwoot/config?surface=marketing';
const sfaasOrigin = import.meta.env.VITE_SFAAS_ORIGIN || 'https://panel.asyncode.ai';
const readyWidgets = new WeakSet<ChatwootWidget>();
let allowedWidget: ChatwootWidget | undefined;

function parseConfig(value: unknown): ChatwootConfig | undefined {
  if (!value || typeof value !== 'object') return;

  const { enabled, baseUrl, websiteToken } = value as Record<string, unknown>;
  if (enabled !== true || typeof baseUrl !== 'string' ||
      !/^https:\/\//i.test(baseUrl) || typeof websiteToken !== 'string' || !websiteToken.trim()) return;

  const url = new URL(baseUrl);
  if (url.protocol !== 'https:' || url.username || url.password ||
      url.search || url.hash) return;

  return { baseUrl: url.href.replace(/\/+$/, ''), websiteToken: websiteToken.trim() };
}

async function fetchConfig(signal: AbortSignal): Promise<ChatwootConfig | undefined> {
  if (signal.aborted) return;

  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(abort, configTimeoutMs);
  const request = { signal: controller.signal, credentials: 'omit', cache: 'no-store' } as const;
  let config: ChatwootConfig | undefined;

  try {
    if (import.meta.env.DEV) console.debug('Chatwoot: requesting same-origin config');
    let response = await fetch('/api/chatwoot/config', request).catch(() => undefined);
    if (controller.signal.aborted) return;

    const localRouteMissing = response && response.headers.get('X-Chatwoot-Proxy') !== '1' &&
      (response.status === 404 || response.status === 405 ||
        (response.status === 200 && /^text\/html(?:\s*;|$)/i.test(response.headers.get('Content-Type') ?? '')));

    if (!response || localRouteMissing) {
      if (import.meta.env.DEV) console.debug('Chatwoot: requesting fallback config');
      void response?.body?.cancel().catch(() => undefined);
      if (controller.signal.aborted) return;
      response = await fetch(new URL(configPath, sfaasOrigin).href, request);
    }

    if (controller.signal.aborted || response.status !== 200) return;
    const value: unknown = await response.json();
    if (controller.signal.aborted) return;
    config = parseConfig(value);
    return config;
  } catch {
    return;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
    if (import.meta.env.DEV) {
      console.debug(config ? 'Chatwoot: config accepted' : 'Chatwoot: config unavailable');
    }
  }
}

function loadSdk(baseUrl: string, signal: AbortSignal): Promise<boolean> {
  if (window.chatwootSDK) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = `${baseUrl}/packs/js/sdk.js`;
    script.async = true;

    function finish(loaded: boolean) {
      signal.removeEventListener('abort', abort);
      script.onload = null;
      script.onerror = null;
      if (!loaded) script.remove();
      resolve(loaded);
    }

    const abort = () => finish(false);
    signal.addEventListener('abort', abort, { once: true });
    script.onload = () => finish(true);
    script.onerror = abort;
    document.head.append(script);
  });
}

function updateVisibility(widget: ChatwootWidget) {
  const visible = widget === allowedWidget;
  document.documentElement.toggleAttribute('data-chatwoot-visible', visible);
  if (!visible) widget.toggle('close');
  widget.toggleBubbleVisibility(visible ? 'show' : 'hide');
}

async function startWidget(signal: AbortSignal) {
  if (signal.aborted) return;
  const config = await fetchConfig(signal);
  if (!config || signal.aborted) return;

  if (!window.$chatwoot) {
    if (!await loadSdk(config.baseUrl, signal) || signal.aborted || !window.chatwootSDK) return;
    window.chatwootSDK.run(config);
    if (window.$chatwoot) {
      const widget = window.$chatwoot;
      window.addEventListener('chatwoot:ready', () => {
        readyWidgets.add(widget);
        updateVisibility(widget);
      }, { once: true });
    }
  }

  allowedWidget = window.$chatwoot;
  if (allowedWidget && readyWidgets.has(allowedWidget)) updateVisibility(allowedWidget);
}

export function activateChatwoot(): () => void {
  const controller = new AbortController();
  // React StrictMode cleans up the first effect before this microtask runs.
  queueMicrotask(() => {
    void startWidget(controller.signal).catch(() => {
      // A failed configuration or SDK leaves the optional widget hidden.
    });
  });

  return () => {
    controller.abort();
    const widget = allowedWidget;
    allowedWidget = undefined;
    document.documentElement.removeAttribute('data-chatwoot-visible');
    if (widget && readyWidgets.has(widget)) updateVisibility(widget);
  };
}
