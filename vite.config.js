import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig(({ mode }) => {
  const { VITE_API_PROXY_TARGET } = loadEnv(mode, process.cwd(), 'VITE_');
  const api = { target: VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000', changeOrigin: false };

  return {
    plugins: [react()],
    server: { port: 5173, proxy: { '/api': api, '/uploads': api } },
    preview: { port: 4173, proxy: { '/api': api, '/uploads': api } },
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          admin: resolve(__dirname, 'admin.html'),
        },
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            charts: ['recharts'],
          },
        },
      },
    },
  };
});
