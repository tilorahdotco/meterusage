import "vite-plus/test/config";
import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { realpathSync } from "node:fs";
import { tmpdir } from "node:os";

// macOS temp roots sit under /var, a symlink to /private/var. Product code rejects symlinked
// ancestors, so tests must create fixtures under the resolved root. os.tmpdir() reads TMPDIR on POSIX.
// A TMPDIR that names a missing folder must not stop the config from loading (dev and build read it too).
const resolvedTmp = (() => { try { return realpathSync(tmpdir()); } catch { return tmpdir(); } })();
const testTempRoot = process.platform === "win32" ? {} : { TMPDIR: resolvedTmp };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  publicDir: "Resources",
  build: { outDir: "dist/renderer" },
  test: { include: ["tests/**/*.test.ts"], testTimeout: 15000, env: testTempRoot },
  pack: [
    { entry: ["src/main/api-usage-helper.ts"], outDir: "dist/api-helper", format: "cjs", outExtensions: () => ({ js: ".cjs" }) },
    { entry: ["src/main/cli.ts", "src/main/electron.ts"], outDir: "dist/main", format: "cjs", deps: { neverBundle: ["electron"] }, outExtensions: () => ({ js: ".cjs" }) },
    { entry: ["src/main/preload.ts"], outDir: "dist/preload", format: "cjs", deps: { neverBundle: ["electron"] }, outExtensions: () => ({ js: ".cjs" }) },
  ],
});
