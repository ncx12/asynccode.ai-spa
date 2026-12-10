import { defineConfig } from 'vitest/config';

// Test runs must never inherit NODE_ENV=production from the host shell:
// it makes React load its production build (where `act` is unsupported)
// and makes Vite stub Node built-ins (`node:path`, `node:url`) for the browser.
process.env.NODE_ENV = 'test';

export default defineConfig({
  mode: 'test',
  // Keep Vite from loading PostCSS configuration outside this worktree.
  css: { postcss: { plugins: [] } },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    env: { NODE_ENV: 'test' },
    testTimeout: 15000,
  },
});
