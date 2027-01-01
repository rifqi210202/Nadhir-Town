// Memeriksa aturan native dan rahasia sebelum commit, dan isi APK kalau alamatnya diberikan.
//   node .claude/skills/garasi-gembul-apk/scripts/periksa.mjs [berkas.apk]
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../../", import.meta.url)), bad = [], ok = (test, good, wrong) => (test ? console.log(`ok    ${good}`) : (bad.push(wrong), console.log(`GAGAL ${wrong}`)));
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));
if (existsSync(`${root}apk`)) {
  const web = /webview|["']use dom["']|expo\/dom|capacitor|cordova|bubblewrap|androidbrowserhelper/i, pack = JSON.parse(readFileSync(`${root}apk/package.json`, "utf8")), deps = Object.keys({ ...pack.dependencies, ...pack.devDependencies });
  ok(!deps.some((d) => web.test(d)), "tidak ada paket WebView", "ada paket WebView di apk/package.json");
  ok(pack.expo?.autolinking?.exclude?.includes("@expo/dom-webview"), "modul WebView bawaan Expo dikeluarkan", 'package.json harus punya expo.autolinking.exclude: ["@expo/dom-webview"]');
  const hits = walk(`${root}apk/src`).filter((f) => /\.tsx?$/.test(f) && web.test(readFileSync(f, "utf8"))); ok(!hits.length, "kode tidak memakai WebView", `WebView disebut di ${hits.join(", ")}`);
  const react = walk(`${root}apk/src`).filter((f) => /\.tsx?$/.test(f) && [...readFileSync(f, "utf8").replace(/import type .*/g, "").matchAll(/@game\/(api|i18n|store|pictures|songs|sound|screen)["']/g)].some((m) => !["ts", "tsx"].some((x) => existsSync(`${root}apk/src/ganti/game/${m[1]}.${x}`))));   // Yang punya pengganti di src/ganti diarahkan ke sana oleh metro.config.js. ok(!react.length, "file web tidak ikut dimuat", `memakai file khusus web: ${react.join(", ")}`);
}
const kept = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter((f) => /\.(jks|keystore|p12|apk|aab)$/.test(f) || f.startsWith("apk/android/")); ok(!kept.length, "tidak ada kunci atau APK di git", `jangan di-commit: ${kept.join(", ")}`);
const file = process.argv[2];
if (file) {
  const names = execFileSync("unzip", ["-Z1", file], { encoding: "utf8", maxBuffer: 1e8 }).split("\n"), dex = names.filter((n) => /^classes\d*\.dex$/.test(n)).map((n) => execFileSync("unzip", ["-p", file, n], { maxBuffer: 1e9 }).toString("latin1")).join("");
  console.log(`      ${(statSync(file).size / 1e6).toFixed(1)} MB, prosesor: ${[...new Set(names.map((n) => n.match(/^lib\/([^/]+)\//)?.[1]).filter(Boolean))].join(", ")}`);
  ok(names.includes("assets/index.android.bundle"), "kode game ada di dalam APK", "kode game tidak ada di dalam APK");
  ok(!names.some((n) => /\.html?$/.test(n) && !n.startsWith("META-INF")), "tidak ada halaman HTML", `ada HTML: ${names.filter((n) => /\.html?$/.test(n)).join(", ")}`);
  ok(!/expo\/modules\/webview|com\/reactnativecommunity\/webview|ExpoDomWebViewModule/.test(dex), "tidak ada modul WebView", "modul WebView masih ikut di APK");
  const cars = names.filter((n) => /cars_.*\.webp$|\.webp$/.test(n)).length; ok(cars >= readdirSync(`${root}app/public/cars`).length, `${cars} gambar ada di dalam APK`, `baru ${cars} gambar yang masuk APK`);
}
console.log(bad.length ? `\n${bad.length} masalah` : "\nBersih"); process.exit(bad.length ? 1 : 0);
