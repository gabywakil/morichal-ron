import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' para publicar en GitHub Pages dentro de cualquier subcarpeta
export default defineConfig({
  base: './',
  plugins: [react()],
});
