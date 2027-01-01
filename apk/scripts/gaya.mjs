// Menulis src/web/gaya.json: semua kelas gaya game (Tailwind) sebagai data, supaya bisa dipakai tampilan Android.
// Jalankan ulang setiap kelas di app/src berubah. Perlu `npm install` di folder app.   node scripts/gaya.mjs
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const app = fileURLToPath(new URL("../../app/", import.meta.url)), need = createRequire(app + "package.json"), postcss = need("postcss"), tailwind = need("@tailwindcss/postcss");
const file = app + "src/styles/globals.css", css = (await postcss([(tailwind.default ?? tailwind)({ optimize: false, base: app })]).process(readFileSync(file, "utf8"), { from: file })).css, root = postcss.parse(css);
const vars = {}, rules = [], frames = {}, skipped = {};
const unescape = (s) => s.replace(/\\([0-9a-f]{1,6}) ?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\(.)/g, "$1");
const parts = (s) => { const out = []; let deep = 0, now = ""; for (const c of s) { if ("([".includes(c)) deep++; if (")]".includes(c)) deep--; if (c === "," && !deep) { out.push(now.trim()); now = ""; } else now += c; } out.push(now.trim()); return out; };
function add(selector, media, decls) {
  // "*:contents" ditulis Tailwind sebagai :is(.kelas > *).
  selector = selector.replace(/^:is\((\.(?:\\.|[^\s>])+) > \*\)/, "$1 > *");
  // Jarak antar-anak (space-y-3 dan kawan-kawan): yang positif menjadi jarak baris atau kolom milik induknya, sisanya gaya untuk semua anak kecuali yang terakhir.
  const near = selector.match(/^:where\((\.(?:\\.|[^\s>])+) > :not\(:last-child\)\)/);
  if (near) { const own = decls.find(([p]) => /^margin-(block|inline)-end$/.test(p)), side = own?.[0] === "margin-block-end" ? "row-gap" : "column-gap", value = own?.[1].replace(/ \* calc\(1 - var\(--tw-space-[xy]-reverse\)\)/, ""); if (own && !/\.-|\.[a-z\\:]*-space/.test(near[1])) decls = [[side, value]], selector = near[1]; else { selector = `${near[1]} > :not(:last-child)`; decls = own ? [["margin-right", value]] : decls.flatMap(([p, v]) => (p === "border-block-start-width" || p === "border-top-width" || p.startsWith("--tw-divide") ? [] : p === "border-block-end-width" || p === "border-bottom-width" ? [["border-bottom-width", v.replace(/ \* calc\(1 - var\(--tw-divide-y-reverse\)\)/, "")]] : [[p, v]])); } }
  if (/::|:hover|:focus|:active|group|peer|body|scrollbar/.test(selector.replace(/^\.(\\.|[^\s:[>.])+/, ""))) { skipped[selector.slice(0, 70)] = 1; return; }
  const m = selector.match(/^\.((?:\\[0-9a-f]{1,6} ?|\\.|[\w-])+)(.*)$/i); if (!m) { skipped[selector.slice(0, 70)] = 1; return; }
  rules.push([unescape(m[1]), m[2].trim() ? m[2].replace(/"/g, "") : "", media, decls]);
}
function walk(node, selector, media) {
  if (node.type === "atrule") {
    if (node.name === "keyframes") { frames[node.params] = node.nodes.map((r) => [r.selector, r.nodes.filter((d) => d.type === "decl").map((d) => [d.prop, d.value])]); return; }
    if (node.name === "property") { const v = node.nodes.find((d) => d.prop === "initial-value"); if (v) vars[node.params] ??= v.value; return; }
    if (node.name === "font-face" || node.name === "supports" && !selector) return;
    const next = node.name === "media" ? [...media, node.params] : media;
    block(node, selector, next); return;
  }
  if (node.type !== "rule") return;
  for (const s of parts(node.selector)) { const full = selector ? (s.includes("&") ? s.replaceAll("&", selector) : `${selector} ${s}`) : s; if (/^(:root|:host|html)$/.test(full)) { if (!media.length) for (const d of node.nodes) if (d.type === "decl") vars[d.prop] = d.value; continue; } block(node, full, media); }
}
function block(node, selector, media) { let run = []; const flush = () => { if (run.length && selector) add(selector, media, run); run = []; }; for (const n of node.nodes ?? []) { if (n.type === "decl") run.push(n.important ? [n.prop, n.value, 1] : [n.prop, n.value]); else { flush(); walk(n, selector, media); } } flush(); }
for (const n of root.nodes) walk(n, "", []);
for (const k of ["--st", "--sr", "--sb", "--sl"]) delete vars[k];
writeFileSync(new URL("../src/web/gaya.json", import.meta.url), JSON.stringify({ vars, rules, frames }));
console.log(`${rules.length} aturan, ${Object.keys(vars).length} warna dan ukuran, ${Object.keys(frames).length} animasi`); if (process.argv[2]) console.log(Object.keys(skipped).join("\n"));
