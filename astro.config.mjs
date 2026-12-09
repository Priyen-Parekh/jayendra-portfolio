// @ts-check
import { defineConfig } from 'astro/config';

// Static-first build: every page is pre-rendered to plain HTML at build time.
// No server, database or API is required at runtime.
export default defineConfig({
  site: 'https://northbridge.fit',
  trailingSlash: 'never',
  build: {
    // Emit /about.html rather than /about/index.html so Vercel's cleanUrls
    // serves https://northbridge.fit/about without a trailing slash.
    format: 'file',
    // Keep CSS in external files so the Content-Security-Policy can stay strict.
    inlineStylesheets: 'never',
  },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  vite: {
    build: {
      // Never inline fonts or scripts as data URIs.
      assetsInlineLimit: 0,
    },
  },
});
