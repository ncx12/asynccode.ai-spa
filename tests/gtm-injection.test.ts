// @vitest-environment node
import { vi } from 'vitest';
vi.mock('@vitejs/plugin-react', () => ({ default: () => ({ name: 'mock-react-plugin' }) }));
import type { HtmlTagDescriptor, IndexHtmlTransformContext } from 'vite';
const { gtmTagManager } = await import('../vite.config');

function runTransform(gtmId?: string): HtmlTagDescriptor[] {
  const hook = gtmTagManager(gtmId).transformIndexHtml as any;
  const result = hook('<html></html>', {} as IndexHtmlTransformContext);
  if (!Array.isArray(result)) throw new Error('Expected tag descriptors');
  return result;
}

describe('gtmTagManager Vite plugin', () => {
  it('injects the init snippet, bootstrap, and noscript fallback for a valid ID', () => {
    const id = 'GTM-PZK28L6G';
    const tags = runTransform(id);
    expect(tags).toHaveLength(3);
    const init = tags.find(tag => tag.tag === 'script' && String(tag.children).includes('window.dataLayer'));
    const bootstrap = tags.find(tag => tag.tag === 'script' && String(tag.children).includes('googletagmanager.com/gtm.js'));
    const noscript = tags.find(tag => tag.tag === 'noscript');

    // init script in head
    expect(init?.injectTo).toBe('head');
    expect(String(init?.children)).toContain('window.dataLayer = window.dataLayer || []');
    expect(String(init?.children)).toContain("function gtag(){dataLayer.push(arguments);}");
    expect(String(init?.children)).toContain("gtag('js', new Date())");

    // bootstrap script in head
    expect(bootstrap?.injectTo).toBe('head');
    expect(String(bootstrap?.children)).toContain("event:'gtm.js'");
    expect(String(bootstrap?.children)).toContain('https://www.googletagmanager.com/gtm.js?id=');
    expect(String(bootstrap?.children)).toContain(`'${id}'`);

    // noscript in body-prepend
    expect(noscript?.injectTo).toBe('body-prepend');
    expect(String(noscript?.children)).toContain(`src=\"https://www.googletagmanager.com/ns.html?id=${id}\"`);
  });

  it('initializes dataLayer and inserts the asynchronous GTM script', () => {
    const tags = runTransform('GTM-UNITTEST1');
    const bootstrap = tags.find(tag => tag.tag === 'script' && String(tag.children).includes('googletagmanager.com/gtm.js'));
    if (typeof bootstrap?.children !== 'string') throw new Error('Missing bootstrap script');
    const target: { dataLayer?: { event: string; 'gtm.start': number }[] } = {};
    const inserted = { src: '', async: false };
    const doc = {
      getElementsByTagName: () => [],
      createElement: () => inserted,
      head: { appendChild: (element: typeof inserted) => expect(element).toBe(inserted) },
    };
    new Function('window', 'document', bootstrap.children)(target, doc as any);
    expect(target.dataLayer?.[0]).toMatchObject({ event: 'gtm.js', 'gtm.start': expect.any(Number) });
    expect(inserted.src).toBe('https://www.googletagmanager.com/gtm.js?id=GTM-UNITTEST1');
    expect(inserted.async).toBe(true);
  });

  it.each([undefined, '', 'xyz', 'GTM-!!INVALID!!', 'GTM-123 456', 'GTM- '])(
    'does not inject tags for invalid or missing ID %s', id => {
      expect(runTransform(id)).toEqual([]);
    },
  );
});
