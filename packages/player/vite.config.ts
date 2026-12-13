import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build. The lesson app (`app/`) is served/built by packages/tools (`npm run dev:lesson`).
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'style' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'gsap'] },
  },
});
