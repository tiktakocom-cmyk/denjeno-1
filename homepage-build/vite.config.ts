import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "homepage-no-client-react",
      apply: "build",
      generateBundle(_, bundle) {
        for (const asset of Object.values(bundle)) {
          if (asset.type !== "chunk") continue;
          const reactModule = Object.keys(asset.modules).find((id) =>
            /[/\\]node_modules[/\\](react|react-dom|scheduler)[/\\]/.test(id),
          );
          if (reactModule) this.error(`React must stay build-only: ${reactModule}`);
        }
      },
    },
    viteSingleFile(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
