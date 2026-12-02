import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this project from https://<user>.github.io/DSA-for-interview/,
// so production asset URLs need that prefix. The dev server keeps using "/".
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/DSA-for-interview/' : '/',
  plugins: [react()],
}));
