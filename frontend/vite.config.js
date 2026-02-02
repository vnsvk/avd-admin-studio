import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/config": "http://localhost:3000",
      "/saved-configs": "http://localhost:3000",
      "/settings": "http://localhost:3000",
      "/vms": "http://localhost:3000",
      "/run": "http://localhost:3000"
    }
  },
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});
