import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  sourcemap: true,
  dts: { resolve: ['@maily-to/shared', 'react-email'] },
  clean: true,
  minify: true,
  external: ['react'],
});
