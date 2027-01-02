const DEFAULT_REDDIT_PIXEL_ID = 'a2_k9xk8hxs2xb1';
const REDDIT_PIXEL_SCRIPT_SRC = 'https://www.redditstatic.com/ads/pixel.js';
const REDDIT_CID_COOKIE = 'rdt_cid';
const REDDIT_CID_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days
const SAFE_CID_PATTERN = /^[A-Za-z0-9._-]{4,128}$/;

type RedditPixelFn = ((...args: unknown[]) => void) & {
  callQueue?: unknown[][];
  sendEvent?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    rdt?: RedditPixelFn;
  }
}

let initializedPixelId: string | null = null;

function resolvePixelId(): string {
  const configured = import.meta.env.VITE_REDDIT_PIXEL_ID;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim();
  }
  return DEFAULT_REDDIT_PIXEL_ID;
}

export function persistRedditClickId(search: string = window.location.search, hostname: string = window.location.hostname): string | null {
  const params = new URLSearchParams(search);
  const cid = params.get('rdt_cid')?.trim();
  if (!cid || !SAFE_CID_PATTERN.test(cid)) {
    return null;
  }

  const domainAttr = hostname === 'asyncode.ai' || hostname.endsWith('.asyncode.ai')
    ? '; Domain=.asyncode.ai'
    : '';
  const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${REDDIT_CID_COOKIE}=${encodeURIComponent(cid)}; Path=/; Max-Age=${REDDIT_CID_MAX_AGE_SECONDS}; SameSite=Lax${domainAttr}${secureAttr}`;
  return cid;
}

function ensureRedditPixelStub(): RedditPixelFn {
  if (window.rdt) {
    return window.rdt;
  }

  const stub: RedditPixelFn = (...args: unknown[]) => {
    if (stub.sendEvent) {
      stub.sendEvent(...args);
    } else {
      stub.callQueue?.push(args);
    }
  };
  stub.callQueue = [];
  window.rdt = stub;
  return stub;
}

export function activateRedditPixel(pixelId: string = resolvePixelId()): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !pixelId) {
    return () => {};
  }

  persistRedditClickId();

  const rdt = ensureRedditPixelStub();
  if (initializedPixelId !== pixelId) {
    initializedPixelId = pixelId;
    rdt('init', pixelId, { optOut: false, useDecimalCurrencyValues: true });
    rdt('track', 'PageVisit');
  }

  if (!document.head.querySelector(`script[src="${REDDIT_PIXEL_SCRIPT_SRC}"]`)) {
    const script = document.createElement('script');
    script.src = REDDIT_PIXEL_SCRIPT_SRC;
    script.async = true;
    document.head.append(script);
  }

  return () => {
    // Pixel script stays loaded once accepted; no active listeners to detach.
  };
}
