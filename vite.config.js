import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  base: './', plugins: [viteSingleFile()], css: { postcss: { plugins: [] } },
  build: { target: 'esnext', outDir: fileURLToPath(new URL('./dist', import.meta.url)), emptyOutDir: true, chunkSizeWarningLimit: 2000 },
});
