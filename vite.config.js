import { defineConfig } from 'vite';
import cesium from 'vite-plugin-cesium';

const base = '/gods-eye-view-browser/';

export default defineConfig({
  base,
  // vite-plugin-cesium otherwise defaults to /cesium/, which breaks on
  // GitHub Pages project sites because the app is hosted below /<repo>/.
  define: {
    CESIUM_BASE_URL: JSON.stringify(`${base}cesium/`)
  },
  plugins: [cesium()],
  build: { sourcemap: false }
});
