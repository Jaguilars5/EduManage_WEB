import path from "path";
import { defineConfig } from "vite";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

const proxyTarget = process.env.VITE_DEV_PROXY_TARGET || "http://127.0.0.1:8000";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@scheduling': path.resolve(__dirname, 'src/features/scheduling'),
      '@scheduling/*': path.resolve(__dirname, 'src/features/scheduling/*'),
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@shared/*': path.resolve(__dirname, 'src/shared/*'),
      '@features': path.resolve(__dirname, 'src/features'),
      '@features/*': path.resolve(__dirname, 'src/features/*'),
      '@app': path.resolve(__dirname, 'src/app'),
      '@app/*': path.resolve(__dirname, 'src/app/*'),
    },
  },
  server: {
    allowedHosts: true,
    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
      },
      '/socket.io': {
        target: proxyTarget,
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
