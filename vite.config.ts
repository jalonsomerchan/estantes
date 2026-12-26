import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      manifest: {
        name: "Estantes",
        short_name: "Estantes",
        lang: "es",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#854022",
        theme_color: "#854022",
        icons: [
          { src: "/192.png", sizes: "192x192", type: "image/png" },
          { src: "/512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: { globPatterns: ["**/*.{html,js,css,woff2,mp3,webp,png}"], cleanupOutdatedCaches: true, skipWaiting: true, clientsClaim: true },
    }),
  ],
});
