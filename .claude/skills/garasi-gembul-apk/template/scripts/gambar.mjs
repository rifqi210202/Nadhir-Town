// Menggambar mobil dengan Skia di komputer, tanpa HP atau emulator, memakai kode yang sama dengan APK (src/ui/car-drawing.tsx).
// node scripts/gambar.mjs hasil.png <id mobil> <warna> [show|front|rear|side] [pelek] ['{"body":"race"}']
import { build } from "esbuild";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const [out = "mobil.png", model = "toyota-ae86", paint = "#e02d2d", view = "show", rim, fit] = process.argv.slice(2), here = new URL("../", import.meta.url), path = (p) => fileURLToPath(new URL(p, here)), require = createRequire(import.meta.url);
const file = path("node_modules/.gambar.cjs"), entry = `
  export { makeCarDrawing, sheetsOf, CAR } from "./src/ui/car-drawing";
  export * as Skia from "@shopify/react-native-skia/lib/module/headless";
  export { createElement } from "react";`;
await build({ stdin: { contents: entry, resolveDir: path("."), loader: "ts" }, bundle: true, platform: "node", format: "cjs", outfile: file, jsx: "automatic", alias: { "@ui": path("../app/src/components/ui") }, external: ["react-native", "canvaskit-wasm", "react-native-reanimated"], nodePaths: [path("node_modules")], define: { "process.env.NEXT_PUBLIC_ASSETS": '"/"' }, logLevel: "error" });
globalThis.CanvasKit = await require("canvaskit-wasm/bin/full/canvaskit")();
const { makeCarDrawing, sheetsOf, CAR, Skia: S, createElement } = require(file), { Skia } = S.getSkiaExports(), look = { model, paint, ...(rim && rim !== "-" && { rim }), ...(fit && { fit: JSON.parse(fit) }) };
const images = Object.fromEntries(sheetsOf(look, view).map((n) => [n, Skia.Image.MakeImageFromEncoded(Skia.Data.fromBytes(new Uint8Array(readFileSync(path(`../app/public/cars/${n}.webp`)))))]));
const surface = S.makeOffscreenSurface(CAR.width, CAR.height), picture = await S.drawOffscreen(surface, createElement(makeCarDrawing(S), { look, view, images }));
writeFileSync(out, picture.encodeToBytes()); rmSync(file); console.log(out); process.exit(0);
