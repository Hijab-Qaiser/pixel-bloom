// Builds the client on its own into dist/readme-client for the README capture,
// so it never collides with `npm run dev` rebuilding dist/client.
import { resolve } from 'node:path';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const repo = resolve(import.meta.dirname, '../..');
const client = resolve(repo, 'src/client');

export default defineConfig({
  root: client,
  publicDir: resolve(repo, 'public'),
  plugins: [react(), tailwind()],
  logLevel: 'warn',
  build: {
    outDir: resolve(repo, 'dist/readme-client'),
    emptyOutDir: true,
    rollupOptions: {
      // README_ENTRIES=splash builds only the feed card (handy while the game is mid-change).
      input: Object.fromEntries(
        (process.env.README_ENTRIES ?? 'splash,game')
          .split(',')
          .map((name) => [name, resolve(client, `${name}.html`)])
      ),
    },
  },
});
