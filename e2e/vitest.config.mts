import { defineConfig } from "vitest/config";
import path from "node:path";

/** Plays the real app in a browser: `npm run play`. See e2e/README.md. */
export default defineConfig({
  root: path.resolve(import.meta.dirname, ".."),
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "../src") } },
  test: { include: ["e2e/**/*.play.ts"], testTimeout: 600_000, hookTimeout: 60_000, maxWorkers: 4 },
});
