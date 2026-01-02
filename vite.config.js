import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Compatibility shim: prefer `import.meta.env` in Vite code.
    "process.env": {},
  },
});
