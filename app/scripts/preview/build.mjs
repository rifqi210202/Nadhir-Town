// Packs the game into app/preview: plain files any static host can serve. Uses the CSS from the last `next build`.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const root = fileURLToPath(new URL("../../", import.meta.url)), out = root + "preview/";
await rm(out, { recursive: true, force: true }); await mkdir(out + "fonts", { recursive: true });
const live = { name: "live", setup: (b) => b.onResolve({ filter: /scripts\/((cars|bench|strip|dyno|school|taxi|carwash|ac|volt|repair|audio|interior|dealer|fair)\/live|(dealer|fair)\/soft|nascar\/(live|soft|hall-live|hall-soft)|cars\/shell)\.js$/ }, () => ({ path: root + "scripts/preview/car-3d.ts" })) };
await build({ entryPoints: [root + "scripts/preview/three.ts"], bundle: true, minify: true, format: "iife", globalName: "GarasiMobil3d", target: "es2022", outfile: out + "car-3d.js", logLevel: "error" });
await build({ plugins: [live], entryPoints: [root + "scripts/preview/main.tsx"], bundle: true, minify: true, format: "iife", target: "es2022", jsx: "automatic", outfile: out + "game.js", alias: { "next/link": root + "scripts/preview/link.tsx" }, define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_ASSETS": '""' }, logLevel: "error" });
const chunks = root + ".next/static/", files = (await readdir(chunks, { recursive: true })).filter((f) => /\.(css|woff2?)$/.test(f));
let css = ""; for (const f of files.filter((x) => x.endsWith(".css"))) css += await readFile(chunks + f, "utf8");
css = css.replace(/url\(["']?[^)"']*?([^/)"']+\.woff2?)["']?\)/g, "url(fonts/$1)"); await writeFile(out + "style.css", css);
for (const f of files.filter((x) => /woff2?$/.test(x))) await cp(chunks + f, out + "fonts/" + f.split("/").pop());
// Every folder, so a new one cannot be forgotten: the game would then work here and lack its pictures on the public site.
for (const x of await readdir(root + "public", { withFileTypes: true })) if (x.isDirectory()) await cp(root + "public/" + x.name, out + x.name, { recursive: true });
await cp(root + "public/icon.png", out + "icon.png"); await writeFile(out + "manifest.webmanifest", (await readFile(root + "public/manifest.webmanifest", "utf8")).replace("./play", "./index.html#play"));
await writeFile(out + "index.html", `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8"><title>Garasi Gembul</title>
<meta name="claude:search" content="A playable garage management game in Indonesian and English. The player takes timed service jobs, collects coins, buys and paints chubby versions of real cars, arranges an isometric garage and runs reflex drag races against computer rivals. Tycoon, idle and car collecting game.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#0b3a73"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Garasi Gembul"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png"><style>:root{color-scheme:light}</style><link rel="stylesheet" href="style.css"></head>
<body class="font-sans text-base"><div id="root"><p style="padding:24px">Membuka garasi</p></div><script src="game.js"></script></body></html>
`);
console.log((await readdir(out, { recursive: true })).length, "files in app/preview");
