// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';

vi.mock('@vitejs/plugin-react', () => ({ default: () => ({ name: 'mock-react-plugin' }) }));
const { gtmTagManager } = await import('../vite.config');

function runTransform(gtmId?: string) {
  const plugin = gtmTagManager(gtmId);
  const hook = plugin.transformIndexHtml as any;
  return hook('<html></html>', {} as any);
}

describe('gtmTagManager plugin', () => {
  it('injects dataLayer/gtag init, GTM bootstrap, and noscript iframe for valid container id', async () => {
    const tags = runTransform('GTM-54G9ZXDS');

    expect(Array.isArray(tags)).toBe(true);
    expect(tags.length).toBe(3);

    const [initScript, bootstrapScript, noScript] = tags as any[];

    // 1) Inline init snippet in head
    expect(initScript.tag).toBe('script');
    expect(initScript.injectTo).toBe('head');
    const initChildren = String(initScript.children);
    expect(initChildren).toContain('window.dataLayer = window.dataLayer || []');
    expect(initChildren).toContain("function gtag(){dataLayer.push(arguments);}");
    expect(initChildren).toContain("gtag('js', new Date())");

    // 2) Bootstrap script in head loading async gtm.js with the container id
    expect(bootstrapScript.tag).toBe('script');
    expect(bootstrapScript.injectTo).toBe('head');
    const bootChildren = String(bootstrapScript.children);
    // Constructed via concatenation: check base path and the quoted id separately
    expect(bootChildren).toContain('googletagmanager.com/gtm.js?id=');
    expect(bootChildren).toContain("'GTM-54G9ZXDS'");
    // ensure async flag presence in IIFE content
    expect(bootChildren).toContain('j.async=true');

    // 3) noscript iframe prepended to body
    expect(noScript.tag).toBe('noscript');
    expect(noScript.injectTo).toBe('body-prepend');
    const noScriptChildren = String(noScript.children);
    expect(noScriptChildren).toContain('googletagmanager.com/ns.html?id=GTM-54G9ZXDS');
  });
});
