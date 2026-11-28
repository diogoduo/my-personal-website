import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// As demos são publicadas dentro do portfólio, na pasta demos/.
// base "./" deixa todos os caminhos relativos: funciona em
// diogoduo.github.io/my-personal-website/demos/ e também localmente.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../demos",
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: "node",
  },
});
