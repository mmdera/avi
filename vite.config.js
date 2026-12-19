import { defineConfig } from "vite";

export default defineConfig({
  // Vite rewrites module and stylesheet assets for the deployed GitHub Pages URL.
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});
