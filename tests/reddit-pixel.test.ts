import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { activateRedditPixel, persistRedditClickId } from '../src/lib/redditPixel';

describe('Reddit Pixel integration', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.cookie = 'rdt_cid=; Max-Age=0; Path=/';
    delete window.rdt;
  });

  afterEach(() => {
    document.head.innerHTML = '';
    delete window.rdt;
  });

  it('persists valid rdt_cid query parameter into a cookie and rejects invalid values', () => {
    expect(persistRedditClickId('?utm_source=reddit&rdt_cid=abc123_XYZ-9', 'localhost')).toBe(
      'abc123_XYZ-9',
    );
    expect(document.cookie).toContain('rdt_cid=abc123_XYZ-9');
    expect(persistRedditClickId('?rdt_cid=bad<script>', 'localhost')).toBeNull();
  });

  it('injects Reddit pixel script and queues init + PageVisit once activated', () => {
    activateRedditPixel('a2_test_pixel_123');

    const scripts = document.head.querySelectorAll(
      'script[src="https://www.redditstatic.com/ads/pixel.js"]',
    );
    expect(scripts).toHaveLength(1);
    expect(window.rdt?.callQueue).toEqual([
      ['init', 'a2_test_pixel_123', { optOut: false, useDecimalCurrencyValues: true }],
      ['track', 'PageVisit'],
    ]);
  });
});
