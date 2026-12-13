import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const src = fileURLToPath(new URL('./src/index.ts', import.meta.url));
const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig(({ command }) =>
  command === 'serve'
    ? {
        // Dev app: renders content/example against the player source.
        root: 'dev',
        plugins: [react()],
        resolve: { alias: { '@teach-me/player': src } },
        server: { fs: { allow: [repoRoot] } },
      }
    : {
        plugins: [react()],
        build: {
          lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'style' },
          rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'gsap'] },
        },
      },
);
