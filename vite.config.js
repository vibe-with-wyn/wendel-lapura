import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const APP_BUILD_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function emitVersionManifest() {
  return {
    name: 'emit-version-manifest',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ buildId: APP_BUILD_ID }),
      });
    },
  };
}

export default defineConfig({
  define: {
    __APP_BUILD_ID__: JSON.stringify(APP_BUILD_ID),
  },
  plugins: [
    react(),
    tailwindcss(),
    emitVersionManifest(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        name: 'Wendel T. Lapura | Portfolio',
        short_name: 'Wendel Lapura',
        description:
          'Full-Stack & Freelance Software Developer portfolio featuring offline-first PWAs, backend systems, Unity games, and bespoke client websites.',
        theme_color: '#0e0f12',
        background_color: '#0e0f12',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      injectManifest: {
        rollupFormat: 'iife',
        // Keep SW precache lean & fast (index.html is handled NetworkFirst in src/sw.js)
        globPatterns: [
          'manifest.webmanifest',
          'favicon.png',
          'apple-touch-icon.png',
          'pwa-*.png',
          'assets/index-*.{js,css}',
          'assets/profile*.webp',
        ],
      },
    }),
  ],
});
