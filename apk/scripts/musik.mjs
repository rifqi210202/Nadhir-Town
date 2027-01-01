// Merekam musik garasi dan musik balapan dari synth.ts menjadi assets/musik-*.mp3, supaya HP tidak perlu meracik ratusan nada setiap detik.
// Jalankan lagi kalau lagu di app/src/game/synth.ts berubah: node scripts/musik.mjs (perlu playwright dan ffmpeg)
import { execFileSync } from "node:child_process"; import { readFileSync, rmSync, writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), need = createRequire(path.join(root, "index.js")), ts = need("typescript"), { chromium } = createRequire(path.join(root, "../app/package.json"))("playwright");
const js = ts.transpileModule(readFileSync(path.join(root, "../app/src/game/synth.ts"), "utf8"), { compilerOptions: { module: "ESNext", target: "ES2022" } }).outputText;
const b = await chromium.launch(), p = await b.newPage();
for (const mood of ["garage", "race"]) {
  const data = await p.evaluate(async ([js, mood]) => {
    const m = await import(URL.createObjectURL(new Blob([js], { type: "text/javascript" }))), rate = 44100, bars = m.tunes[mood].chords.length, len = m.barLength(mood), n = Math.round(bars * len * rate), c = new OfflineAudioContext(1, n + rate, rate); for (let i = 0; i < bars; i++) m.playBar(c, c.destination, mood, i, i * len);
    const d = (await c.startRendering()).getChannelData(0), loop = d.slice(0, n); for (let i = 0; i < rate; i++) loop[i] += d[n + i]; const pad = Math.round(rate / 4), out = new Int16Array(n + pad * 2); let top = 0; for (const x of loop) top = Math.max(top, Math.abs(x)); if (top >= 1) throw new Error("terlalu keras: " + top);
    for (let i = 0; i < out.length; i++) out[i] = loop[(i - pad + n) % n] * 32767; const u = new Uint8Array(out.buffer); let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  }, [js, mood]);
  const raw = path.join(root, `assets/${mood}.raw`); writeFileSync(raw, Buffer.from(data, "base64")); execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", raw, "-b:a", "112k", path.join(root, `assets/musik-${mood}.mp3`)]); rmSync(raw); console.log(mood, "siap");
}
await b.close();
