import { defineConfig } from 'vite';
import { cp } from 'node:fs/promises';
import { resolve } from 'node:path';

const base = '/gods-eye-view-browser/';
const cesiumSource = resolve('node_modules/cesium/Build/Cesium');
const cesiumOutput = resolve('dist/cesium');

export default defineConfig({
  base,
  define: {
    CESIUM_BASE_URL: JSON.stringify(base + 'cesium/')
  },
  plugins: [{
    name: 'copy-cesium-static-assets',
    async closeBundle() {
      for (const folder of ['Assets', 'ThirdParty', 'Workers', 'Widgets']) {
        await cp(resolve(cesiumSource, folder), resolve(cesiumOutput, folder), { recursive: true });
      }
    }
  }],
  build: { sourcemap: false, target: 'esnext' }
});
