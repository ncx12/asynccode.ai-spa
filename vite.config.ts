import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const OUT_DIR = 'dist';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

// Keep in sync with the legal routes resolved in `src/lib/route.ts`.
const STATIC_ROUTE_ENTRIES = ['terms', 'privacy'] as const;

/**
 * Conditionally injects the official Google Tag Manager bootstrap `<script>` in `<head>`
 * and `<noscript>` iframe fallback at the start of `<body>` when `gtmId` matches `GTM-*`.
 */
export function gtmTagManager(gtmId?: string): Plugin {
  const containerId = gtmId?.trim();
  const isValidId = Boolean(containerId && GTM_CONTAINER_ID_PATTERN.test(containerId));

  return {
    name: 'asyncode-gtm-tag-manager',
    transformIndexHtml(): HtmlTagDescriptor[] {
      if (!isValidId || !containerId) {
        return [];
      }

      const bootstrapScript =
        `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});` +
        `var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';` +
        `j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;` +
        `if(f&&f.parentNode){f.parentNode.insertBefore(j,f);}else{(d.head||d.documentElement).appendChild(j);}` +
        `})(window,document,'script','dataLayer','${containerId}');`;

      return [
        // 1) Inline initialization snippet required by spec: dataLayer + gtag() + initial 'js' event
        {
          tag: 'script',
          injectTo: 'head',
          children:
            `window.dataLayer = window.dataLayer || [];` +
            `function gtag(){dataLayer.push(arguments);}` +
            `gtag('js', new Date());`,
        },
        // 2) Official GTM bootstrap IIFE that asynchronously loads gtm.js for the container
        {
          tag: 'script',
          injectTo: 'head',
          children: bootstrapScript,
        },
        // 3) <noscript> iframe fallback at the start of <body>
        {
          tag: 'noscript',
          injectTo: 'body-prepend',
          children: `<iframe src="https://www.googletagmanager.com/ns.html?id=${containerId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
        },
      ];
    },
  };
}

/**
 * Emits `dist/<route>/index.html` copies of the SPA shell so deep links such as
 * `/terms` resolve on static hosting without an SPA fallback.
 */
function staticRouteEntries(): Plugin {
  return {
    name: 'asyncode-static-route-entries',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(__dirname, OUT_DIR);
      const indexHtml = resolve(outDir, 'index.html');
      for (const route of STATIC_ROUTE_ENTRIES) {
        const routeDir = resolve(outDir, route);
        mkdirSync(routeDir, { recursive: true });
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'));
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const gtmId = env.VITE_GTM_CONTAINER_ID;

  return {
    base: '/',
    plugins: [react(), gtmTagManager(gtmId), staticRouteEntries()],
    publicDir: 'public',
    build: {
      outDir: OUT_DIR,
      assetsDir: 'assets',
      sourcemap: false,
    },
    preview: {
      allowedHosts: ['.asyncode.dev'],
    },
  };
});
