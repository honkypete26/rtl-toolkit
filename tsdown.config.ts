import { defineConfig } from "tsdown";

export default defineConfig([
  { entry: "src/index.ts", format: ["esm", "cjs"], dts: true, target: "es2022" },
  // One plain script, so the demo page opens with a double-click and no server.
  {
    entry: { "rtl-toolkit": "src/index.ts" },
    format: "iife",
    globalName: "RtlToolkit",
    outDir: "demo",
    clean: false,
    dts: false,
    target: "es2022",
  },
]);
