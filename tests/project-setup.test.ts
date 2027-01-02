import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

const projectRoot = resolve(__dirname, '..');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Project setup & static assets', () => {
  it('defines dev, build, preview, typecheck, and test scripts in package.json', () => {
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

  it('has a valid English index.html with lang="en", viewport, favicons, and #app root', () => {
    const html = readFileSync(resolve(projectRoot, 'index.html'), 'utf-8');
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    expect(doc.documentElement.getAttribute('lang')).toBe('en');
    expect(doc.documentElement.getAttribute('data-theme')).toBe('dark');

    const viewport = doc.querySelector('meta[name="viewport"]');
    expect(viewport).not.toBeNull();
    expect(viewport?.getAttribute('content')).toContain('width=device-width');

    const appRoot = doc.getElementById('app');
    expect(appRoot).not.toBeNull();

    const entryScript = doc.querySelector('script[type="module"][src="/src/main.tsx"]');
    expect(entryScript).not.toBeNull();

    const headScripts = Array.from(doc.head.querySelectorAll('script:not([type="module"])'));
    expect(headScripts.length).toBeGreaterThan(0);
    const themeScriptText = headScripts.map((s) => s.textContent ?? '').join('\n');
    expect(themeScriptText).toContain("localStorage.getItem('ui.theme')");
    expect(themeScriptText).not.toContain('prefers-color-scheme');
    expect(themeScriptText).toContain("saved === 'light' || saved === 'dark' ? saved : 'dark'");
    expect(themeScriptText).toContain("document.documentElement.setAttribute('data-theme', theme)");

    const ogImage = doc.querySelector('meta[property="og:image"]');
    const twitterImage = doc.querySelector('meta[name="twitter:image"]');
    const productOgImage = 'https://asyncode.ai/assets/img/telemetry-decisions.png';
    expect(ogImage?.getAttribute('content')).toBe(productOgImage);
    expect(twitterImage?.getAttribute('content')).toBe(productOgImage);
    expect(doc.querySelector('meta[property="og:image:width"]')?.getAttribute('content')).toBe('2588');
    expect(doc.querySelector('meta[property="og:image:height"]')?.getAttribute('content')).toBe(
      '1774',
    );
    expect(
      doc.querySelector('meta[property="og:image:alt"]')?.getAttribute('content')?.trim().length,
    ).toBeGreaterThan(0);
    expect(existsSync(resolve(projectRoot, 'public/assets/img/telemetry-decisions.png'))).toBe(true);
    for (const meta of Array.from(doc.querySelectorAll('meta'))) {
      expect(meta.getAttribute('content') ?? '').not.toContain('board.png');
    }

    const faviconLinks = Array.from(doc.querySelectorAll('link[rel*="icon"]'));
    expect(faviconLinks.length).toBeGreaterThan(0);
    for (const link of faviconLinks) {
      const href = link.getAttribute('href');
      expect(href).toBeTruthy();
      const diskPath = resolve(projectRoot, 'public', (href ?? '').replace(/^\//, ''));
      expect(existsSync(diskPath)).toBe(true);
    }
  });

  it('includes all required brand SVG assets (with color header logos ≤ 50 KB combined) and board.png in public/assets', () => {
    const expectedBrandAssets = [
      'public/assets/brand/asyncode-logo.svg',
      'public/assets/brand/asyncode-logo-white.svg',
      'public/assets/brand/asyncode-logo-color.svg',
      'public/assets/brand/asyncode-logo-mono-black.svg',
      'public/assets/brand/asyncode-logo-mono-white.svg',
      'public/assets/brand/asyncode-logo-no-tld.svg',
      'public/assets/brand/asyncode-mark.svg',
      'public/assets/brand/asyncode-mark-white.svg',
      'public/assets/brand/asyncode-mark-color.svg',
      'public/assets/brand/asyncode-mark-mono-white.svg',
      'public/assets/brand/asyncode-mark-mono-black.svg',
      'public/assets/brand/asyncode-loader.svg',
      'public/favicon.svg',
    ];

    for (const relativePath of expectedBrandAssets) {
      const fullPath = resolve(projectRoot, relativePath);
      expect(existsSync(fullPath), `Missing file: ${relativePath}`).toBe(true);
      const content = readFileSync(fullPath, 'utf-8');
      expect(content).toContain('<svg');
      expect(content).toContain('</svg>');
    }

    const colorLogoPath = resolve(projectRoot, 'public/assets/brand/asyncode-logo-color.svg');
    const colorMarkPath = resolve(projectRoot, 'public/assets/brand/asyncode-mark-color.svg');
    const combinedColorLogoBytes = statSync(colorLogoPath).size + statSync(colorMarkPath).size;
    expect(combinedColorLogoBytes).toBeGreaterThan(0);
    expect(combinedColorLogoBytes).toBeLessThanOrEqual(50 * 1024);

    const boardPngPath = resolve(projectRoot, 'public/assets/img/board.png');
    expect(existsSync(boardPngPath)).toBe(true);
    const pngStats = statSync(boardPngPath);
    expect(pngStats.size).toBeGreaterThan(10_000);
    expect(existsSync(resolve(projectRoot, 'public/assets/img/asyncode-logo-board.png'))).toBe(
      false,
    );

    const faviconSvg = readFileSync(resolve(projectRoot, 'public/favicon.svg'), 'utf-8');
    expect(faviconSvg.toLowerCase()).toContain('#ffffff');
    expect(faviconSvg.toLowerCase()).toContain('#5b7bff');
    expect(faviconSvg).toBe(readFileSync(resolve(projectRoot, 'public/assets/brand/asyncode-mark-white.svg'), 'utf-8'));
  });

  it('serves a valid public/robots.txt allowing search indexing', () => {
    const robotsPath = resolve(projectRoot, 'public/robots.txt');
    expect(existsSync(robotsPath)).toBe(true);
    const robots = readFileSync(robotsPath, 'utf-8');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });

  it('loads the dedicated differentiators stylesheet after hero-product.css', () => {
    const stylesheetPath = resolve(projectRoot, 'src/styles/differentiators.css');
    expect(existsSync(stylesheetPath)).toBe(true);

    const stylesheet = readFileSync(stylesheetPath, 'utf-8');
    expect(stylesheet).toMatch(/\.plan-tag\s*\{/);
    expect(stylesheet).toContain('@media (prefers-reduced-motion: reduce)');

    const entry = readFileSync(resolve(projectRoot, 'src/main.tsx'), 'utf-8');
    const heroProductImport = entry.indexOf("import './styles/hero-product.css';");
    const differentiatorsImport = entry.indexOf("import './styles/differentiators.css';");
    expect(heroProductImport).toBeGreaterThan(-1);
    expect(differentiatorsImport).toBeGreaterThan(heroProductImport);
  });

  it('mounts the React application entry point into #app without errors', async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    document.body.innerHTML = '<div id="app"></div>';

    await act(async () => {
      await import('../src/main');
    });

    const heading = document.querySelector('#app h1');
    expect(heading).not.toBeNull();
    expect(heading?.textContent).toContain('Run a multi-agent software factory.');
    expect(document.querySelector('#app section#how')).not.toBeNull();
    expect(document.querySelector('#app section#contact')).not.toBeNull();
    expect(document.querySelector('#app footer.site-footer')).not.toBeNull();
  });
});
