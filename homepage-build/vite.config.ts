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
    viteSingleFile({
      overrideConfig: {
        build: {
          // Keep JS/CSS inlined in the single HTML file, but do not
          // base64-inline fonts: they already exist in assets/fonts/,
          // are shared with every other page, and can be cached.
          // overrideConfig shallow-assigns over the plugin's build
          // config, so restate the values it would otherwise drop.
          assetsInlineLimit: (filePath: string) => !filePath.endsWith(".woff2"),
          cssCodeSplit: false,
          assetsDir: "",
          chunkSizeWarningLimit: 100000000,
          rollupOptions: {
            output: {
              assetFileNames: (info: { name?: string }) =>
                info.name?.endsWith(".woff2")
                  ? "assets/fonts/[name][extname]"
                  : "[name][extname]",
            },
          },
        },
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
