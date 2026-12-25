import { defineConfig } from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    sourcemap: true,
    deps: {
      onlyBundle: ['react-email'],
    },
    dts: {
      tsgo: true,
    },
    exports: true,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    passWithNoTests: true,
  },
});
