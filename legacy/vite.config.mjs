// vite.config.mjs

import { defineConfig } from "vite";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

// 🔀 Dev and preview forward /api to the Express server (API_PORT in .env.local, default 3001).
const apiTarget = `http://localhost:${process.env.API_PORT || 3001}`;
const apiProxy = { "/api": { target: apiTarget, changeOrigin: true } };

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: ["localhost", "127.0.0.1", ".e2b.app"],
    proxy: apiProxy,
  },
  // 🌐 Allow Arena's ephemeral preview hosts while keeping local preview available.
  preview: {
    allowedHosts: ["localhost", "127.0.0.1", ".e2b.app"],
    proxy: apiProxy,
  },
  css: {
    postcss: {
      plugins: [tailwindcss(), autoprefixer()],
    },
    optimizeDeps: {
      include: ["leaflet", "leaflet/dist/leaflet.css"],
    },
  },
});
