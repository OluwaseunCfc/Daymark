import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      // registerType: 'autoUpdate',
      registerType: "autoUpdate",
      strategies: "generateSW",
      filename: "sw.js",

      manifest: {
        name: "Daymark - Organize. Focus. Achieve.",
        short_name: "Daymark",
        description:
          "Organize your tasks, stay focused and achieve your goals.",
        theme_color: "#003c2d",
        background_color: "#f5f7fb",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});
