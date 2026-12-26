import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Estantes",
        short_name: "Estantes",
        lang: "es",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#854022",
        theme_color: "#854022",
        icons: [192, 512].map((s) => ({
          src: "/" + s + ".png",
          sizes: s + "x" + s,
          type: "image/png",
        })),
      },
      workbox: { globPatterns: ["**/*.{html,js,css,woff2,mp3,webp,png}"] },
    }),
  ],
});
