import vercel from "./vercel.json";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Les en-têtes de sécurité de production (vercel.json) sont aussi appliqués à
// `npm run preview`, pour tester la CSP en local avant de déployer.
const previewHeaders = Object.fromEntries(
  vercel.headers[0].headers.map(({ key, value }) => [
    key,
    key === "Content-Security-Policy" ? value.replace("; upgrade-insecure-requests", "") : value,
  ])
);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: { headers: previewHeaders },
  build: {
    chunkSizeWarningLimit: 900,
    sourcemap: false,
    rollupOptions: {
      output: {
        // téléchargés en parallèle et mis en cache séparément
        manualChunks: {
          three: ["three", "three-stdlib"],
          gsap: ["gsap"],
        },
      },
    },
  },
});
