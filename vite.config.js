import { defineConfig } from 'vite';
import cesium from 'vite-plugin-cesium';

export default defineConfig({
  base: '/gods-eye-view-browser/',
  plugins: [cesium()],
  build: { sourcemap: false }
});