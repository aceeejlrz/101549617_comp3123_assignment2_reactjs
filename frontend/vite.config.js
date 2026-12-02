import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  // MUI + React in one bundle is ~210 kB gzipped, which is fine for this app.
  build: { chunkSizeWarningLimit: 800 },
});
