import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
// TaskFlow production build config
export default defineConfig({
  plugins: [react()],
  base: '/taskflow/',
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
});
