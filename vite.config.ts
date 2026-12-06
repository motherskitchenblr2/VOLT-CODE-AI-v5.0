import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: ["sb-qkod6cpuu796.vercel.run"],
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules")) {
            const cleanId = id.split("?")[0];
            if (/\.(?:css|scss|sass|less)$/i.test(cleanId)) {
              return;
            }
            return "vendor";
          }
        },
      },
    },
  },
});
