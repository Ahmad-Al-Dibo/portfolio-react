import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  // Pad waarop de site op GitHub Pages draait (repo-naam).
  // Voor lokaal gebruik of een eigen domein: verander naar "".
  base: "/portfolio-react/",

  plugins: [react()],

  preview: {
    port: 4173,
    host: "127.0.0.1",
  },
});
