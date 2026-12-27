// vite.config.mjs

import { defineConfig } from "vite";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

export default defineConfig({
  // 🌐 Allow Arena's ephemeral preview hosts while keeping local preview available.
  preview: {
    allowedHosts: ["localhost", "127.0.0.1", ".e2b.app"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/src/data/realEstateDataBase.ts")) return "property-data";
          if (id.includes("/src/data/realEstateDataAgents.ts")) return "agent-data";
          if (id.includes("/src/data/realEstateDataCard.ts")) return "listing-data";
        },
      },
    },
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