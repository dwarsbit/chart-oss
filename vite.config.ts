import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { inBuild } from "@scholarkit/features/vite";
import { buildVersion } from "@scholarkit/updates/vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { version } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as { version: string };

// A browser app only, for the root of its own host. Charts stay in the browser; the server is only
// asked who is signed in, and takes what someone saves to a project.
// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: "/",
  build: { outDir: "dist-web" },
  // The build names itself, for "A new version is available".
  plugins: [react(), tailwindcss(), buildVersion()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __CHART_TESTS__: inBuild("chart-tests", command),
  },
  resolve: {
    alias: [
      { find: "@", replacement: fileURLToPath(new URL("./src", import.meta.url)) },
    ],
  },
  clearScreen: false,
  server: {
    port: 1530,
    strictPort: true,
    // The account and projects go to a Scholarkit server on this computer (`pnpm dev` in apps/api).
    proxy: { "/api": process.env.CHART_SERVER ?? "http://localhost:4000" },
  },
}));
