import { defineConfig } from 'vite';
import cesium from 'vite-plugin-cesium';

const base = '/gods-eye-view-browser/';
const cesiumBaseUrl = `${base}cesium/`;

export default defineConfig({
  base,
  plugins: [
    cesium(),
    // Run after vite-plugin-cesium: its legacy default is /cesium/,
    // while GitHub Pages serves this project below /gods-eye-view-browser/.
    {
      name: 'cesium-github-pages-base',
      enforce: 'post',
      config() {
        return {
          define: {
            CESIUM_BASE_URL: JSON.stringify(cesiumBaseUrl)
          }
        };
      }
    }
  ],
  build: { sourcemap: false }
});
