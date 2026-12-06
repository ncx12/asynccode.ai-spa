// @vitest-environment node
import { gtmTagManager } from '../vite.config';
import type { HtmlTagDescriptor, IndexHtmlTransformContext } from 'vite';

function runTransform(gtmId?: string): HtmlTagDescriptor[] {
  const hook = gtmTagManager(gtmId).transformIndexHtml;
  if (typeof hook !== 'function') throw new Error('Expected a transform function');
  const result = hook.call(
    {} as never,
    '<html></html>',
    {} as IndexHtmlTransformContext,
  );
  if (!Array.isArray(result)) throw new Error('Expected tag descriptors');
  return result;
}

describe('gtmTagManager Vite plugin', () => {
  it('injects the bootstrap and noscript fallback for a valid ID', () => {
    const id = 'GTM-PZK28L6G';
    const tags = runTransform(id);
    expect(tags).toHaveLength(2);
    const script = tags.find(tag => tag.tag === 'script');
    const noscript = tags.find(tag => tag.tag === 'noscript');
    expect(script?.injectTo).toBe('head');
    expect(script?.children).toContain("event:'gtm.js'");
    expect(script?.children).toContain('https://www.googletagmanager.com/gtm.js?id=');
    expect(script?.children).toContain(`'${id}'`);
    expect(noscript?.injectTo).toBe('body-prepend');
    expect(noscript?.children).toContain(`src="https://www.googletagmanager.com/ns.html?id=${id}"`);
  });

  it('initializes dataLayer and inserts the asynchronous GTM script', () => {
    const script = runTransform('GTM-UNITTEST1').find(tag => tag.tag === 'script');
    if (typeof script?.children !== 'string') throw new Error('Missing bootstrap script');
    const target: { dataLayer?: { event: string; 'gtm.start': number }[] } = {};
    const inserted = { src: '', async: false };
    const doc = {
      getElementsByTagName: () => [],
      createElement: () => inserted,
      head: { appendChild: (element: typeof inserted) => expect(element).toBe(inserted) },
    };
    new Function('window', 'document', script.children)(target, doc);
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
