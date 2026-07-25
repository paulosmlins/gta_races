import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const API = "https://interceptor.cidadealta.gg/api/public/races";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Proxy the live API through the dev server to dodge browser CORS.
    proxy: {
      "/api/races": {
        target: API,
        changeOrigin: true,
        rewrite: () => "",
        headers: { "User-Agent": "Mozilla/5.0" },
      },
    },
  },
});
