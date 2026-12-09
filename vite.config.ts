import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
 plugins: [react()],
 build: {
  target: 'es2020',
  minify: 'esbuild',
  cssMinify: 'esbuild',
  sourcemap: false,
  // GalleryCanvas is split at its React.lazy import; avoid manual vendor chunks that preload 3D code in the entry.
 },
});
