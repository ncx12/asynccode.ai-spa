import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

const projectRoot = resolve(__dirname, '..');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('T001 — Inicjalizacja projektu i assety', () => {
  it('zawiera poprawne skrypty dev, build i preview w package.json', () => {
    const pkgRaw = readFileSync(resolve(projectRoot, 'package.json'), 'utf-8');
    const pkg = JSON.parse(pkgRaw) as {
      scripts?: Record<string, string>;
      dependencies?: Record<string, string>;
    };

    expect(pkg.scripts?.dev).toBeDefined();
    expect(pkg.scripts?.build).toBeDefined();
    expect(pkg.scripts?.preview).toBeDefined();
    expect(pkg.dependencies?.react).toMatch(/^\^?18\./);
    expect(pkg.dependencies?.['react-dom']).toMatch(/^\^?18\./);
  });

  it('posiada poprawny plik index.html z lang="pl", viewport, favicon i kontenerem #app', () => {
    const html = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    expect(doc.documentElement.getAttribute('lang')).toBe('pl');

    const viewport = doc.querySelector('meta[name="viewport"]');
    expect(viewport).not.toBeNull();
    expect(viewport?.getAttribute('content')).toContain('width=device-width');

    const appRoot = doc.getElementById('app');
    expect(appRoot).not.toBeNull();

    const entryScript = doc.querySelector('script[type="module"][src="/src/main.tsx"]');
    expect(entryScript).not.toBeNull();

    const ogImage = doc.querySelector('meta[property="og:image"]');
    const twitterImage = doc.querySelector('meta[name="twitter:image"]');
    expect(ogImage?.getAttribute('content')).toBe(
      'https://asyncode.ai/assets/img/asyncode-logo-board.png',
    );
    expect(twitterImage?.getAttribute('content')).toBe(
      'https://asyncode.ai/assets/img/asyncode-logo-board.png',
    );

    const faviconLinks = Array.from(doc.querySelectorAll('link[rel*="icon"]'));
    expect(faviconLinks.length).toBeGreaterThan(0);
    for (const link of faviconLinks) {
      const href = link.getAttribute('href');
      expect(href).toBeTruthy();
      const diskPath = resolve(projectRoot, 'public', (href ?? '').replace(/^\//, ''));
      expect(existsSync(diskPath)).toBe(true);
    }
  });

  it('zawiera wszystkie wymagane zasoby brandowe SVG oraz ilustrację PNG w public/assets', () => {
    const expectedBrandAssets = [
      'public/assets/brand/asyncode-logo.svg',
      'public/assets/brand/asyncode-logo-white.svg',
      'public/assets/brand/asyncode-logo-mono-black.svg',
      'public/assets/brand/asyncode-logo-mono-white.svg',
      'public/assets/brand/asyncode-logo-no-tld.svg',
      'public/assets/brand/asyncode-mark.svg',
      'public/assets/brand/asyncode-mark-white.svg',
      'public/assets/brand/asyncode-loader.svg',
      'public/favicon.svg',
    ];

    for (const relativePath of expectedBrandAssets) {
      const fullPath = resolve(projectRoot, relativePath);
      expect(existsSync(fullPath), `Brak pliku: ${relativePath}`).toBe(true);
      const content = readFileSync(fullPath, 'utf-8');
      expect(content).toContain('<svg');
      expect(content).toContain('</svg>');
    }

    const boardPngPath = resolve(projectRoot, 'public/assets/img/asyncode-logo-board.png');
    expect(existsSync(boardPngPath)).toBe(true);
    const pngStats = statSync(boardPngPath);
    expect(pngStats.size).toBeGreaterThan(10_000);

    const markSvg = readFileSync(resolve(projectRoot, 'public/assets/brand/asyncode-mark.svg'), 'utf-8');
    const faviconSvg = readFileSync(resolve(projectRoot, 'public/favicon.svg'), 'utf-8');
    expect(faviconSvg).toBe(markSvg);
  });

  it('udostępnia poprawny public/robots.txt zezwalający na indeksowanie (audyt SEO Lighthouse)', () => {
    const robotsPath = resolve(projectRoot, 'public/robots.txt');
    expect(existsSync(robotsPath)).toBe(true);
    const robots = readFileSync(robotsPath, 'utf-8');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });

  it('montuje punkt wejścia aplikacji React w kontenerze #app bez błędów', async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    document.body.innerHTML = '<div id="app"></div>';

    await act(async () => {
      await import('../src/main');
    });

    const heading = document.querySelector('#app h1');
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toContain(
      'asyncode.ai – Twój asystent AI do generowania backlogów i wdrożeń.',
    );
    expect(document.querySelector('#app section#usp')).not.toBeNull();
    expect(document.querySelector('#app footer#contact')).not.toBeNull();
  });
});
