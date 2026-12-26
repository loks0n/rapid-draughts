import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: './src/core/index.ts',
    english: './src/english/index.ts',
    international: './src/international/index.ts',
    italian: './src/italian/index.ts',
    russian: './src/russian/index.ts',
  },
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2020',
  dts: true,
  sourcemap: true,
});
