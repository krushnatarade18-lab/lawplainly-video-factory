import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this project from /lawplainly-video-factory/.
export default defineConfig({
  base: '/lawplainly-video-factory/',
  plugins: [react()],
});
