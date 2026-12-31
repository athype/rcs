import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite-plus";
import type { PluginOption } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";
import { seoPlugin } from "./build/seo-plugin";

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools() as PluginOption, seoPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
