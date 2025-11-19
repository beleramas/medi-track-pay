import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  // Cargar lovable-tagger dinámicamente solo si es necesario
  let componentTaggerPlugin = null;
  if (mode === "development") {
    try {
      const { componentTagger } = await import("lovable-tagger");
      componentTaggerPlugin = componentTagger();
    } catch (e) {
      console.warn("lovable-tagger no disponible, continuando sin él");
    }
  }

  return {
    server: {
      host: "::",
      port: 8081,
      proxy: {
        "/api": {
          target: "http://localhost:3002",
          changeOrigin: true,
        },
      },
    },
    plugins: [react(), componentTaggerPlugin].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
