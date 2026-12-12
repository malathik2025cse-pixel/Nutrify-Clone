import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
    proxy: {
      '/api': {
        target: 'https://nutrify-clone-yh7c.onrender.com',
        changeOrigin: true,
      },
    },
  },
});
