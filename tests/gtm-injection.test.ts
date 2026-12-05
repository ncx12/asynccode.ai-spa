import { gtmTagManager } from '../vite.config';
import { HtmlTagDescriptor } from 'vite';

describe('gtmTagManager Vite plugin', () => {
  function runTransform(gtmId?: string) {
    // The plugin instance under test:
    const plugin = gtmTagManager(gtmId);
    // Simulate Vite calling transformIndexHtml:
    const tags = plugin.transformIndexHtml!();
    return tags as HtmlTagDescriptor[];
  }

  it('injects correct tags with valid GTM ID', () => {
    const GTM_ID = 'GTM-PZK28L6G'; // valid format
    const tags = runTransform(GTM_ID);
    expect(tags).toHaveLength(2);

    // Find script and noscript");
    const scriptTag = tags.find(t => t.tag === 'script');
    const noscriptTag = tags.find(t => t.tag === 'noscript');
    expect(scriptTag).toBeDefined();
    expect(scriptTag?.injectTo).toBe('head');
    expect(typeof scriptTag?.children).toBe('string');
    // Script should mention window.dataLayer and right GTM id
    expect(scriptTag?.children).toMatch(/window\[l\]=window\[l\]\|\|\[\]/);
    expect(scriptTag?.children).toContain(`'${GTM_ID}'`); // Should use the right id
    expect(scriptTag?.children).toContain('event:\'gtm.js\'');
    expect(scriptTag?.children).toContain("www.googletagmanager.com/gtm.js?id=");

    // Check fallback iframe (noscript)
    expect(noscriptTag).toBeDefined();
    expect(noscriptTag?.injectTo).toBe('body-prepend');
    expect(typeof noscriptTag?.children).toBe('string');
    expect(noscriptTag?.children).toContain(`src=\"https://www.googletagmanager.com/ns.html?id=${GTM_ID}\"`);
  });

  it('executes snippet: pushes gtm.js event to dataLayer', () => {
    const GTM_ID = 'GTM-UNITTEST1';
    const tags = runTransform(GTM_ID);
    const scriptTag = tags.find(t => t.tag === 'script');
    expect(scriptTag).toBeDefined();
    // Simulate window for bootstrap snippet
    // eslint-disable-next-line no-undef
    const w: any = {};
    const d: any = { getElementsByTagName: () => [null], createElement: () => ({}), head: {}, documentElement: {}, addEventListener: () => {} };
    // Patch methods used by snippet
    const parentNodeInsert = jest.fn();
    d.getElementsByTagName = () => [{ parentNode: { insertBefore: parentNodeInsert } }];
    d.createElement = () => ({ set async(v: boolean) {}, src: '' });
    
    // Actually eval script (replacing window/document args with mocks)
    // Extract inner function to execute with mocks
    const fnBody = scriptTag!.children?.match(/^\(function\(([^)]*)\)\{([\s\S]*)\}\)\(window,document,'script','dataLayer','[^']+'\);$/);
    expect(fnBody).toBeTruthy();
    // eslint-disable-next-line no-new-func
    const runner = new Function('w','d','s','l','i', fnBody![3]);
    runner(w, d, 'script', 'dataLayer', GTM_ID);
    expect(w['dataLayer']).toBeDefined();
    expect(Array.isArray(w['dataLayer'])).toBe(true);
    expect(w['dataLayer'].length).toBeGreaterThan(0);
    expect(w['dataLayer'][0].event).toBe('gtm.js');
  });

  it('does nothing for missing or blank GTM ID', () => {
    expect(runTransform()).toHaveLength(0);
    expect(runTransform('')).toHaveLength(0);
  });

  it('does nothing for invalid GTM format', () => {
    expect(runTransform('xyz')).toHaveLength(0);
    expect(runTransform('gtm-nonstandard')).toHaveLength(0);
    expect(runTransform('GTM-!!INVALID!!')).toHaveLength(0);
    expect(runTransform('GTM-123 456')).toHaveLength(0);
    expect(runTransform('GTM- ')).toHaveLength(0);
  });
});
