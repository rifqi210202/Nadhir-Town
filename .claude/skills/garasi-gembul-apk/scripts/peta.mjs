// Menulis references/peta-kode.md dan references/layar.md dari kode yang sekarang. Jalankan dari mana saja:
//   node .claude/skills/garasi-gembul-apk/scripts/peta.mjs          tulis ulang
//   node .claude/skills/garasi-gembul-apk/scripts/peta.mjs --cek    hanya memeriksa apakah petanya masih cocok
// Keterangannya diambil dari komentar di kode, jadi bahasanya Inggris. Jangan mengedit hasilnya, edit komentarnya.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../../../", import.meta.url), out = new URL("../references/", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8"), list = (p) => readdirSync(new URL(p, root)).sort();
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s\S*$/, "")} …` : s), cell = (s) => s.replace(/\s+/g, " ").replaceAll("|", "\\|").trim();
const lineOf = (text, at) => text.slice(0, at).split("\n").length;
/** Komentar di awal file, setelah "use client" dan import. */
const head = (text) => { const m = text.replace(/^"use client";\n/, "").match(/^(?:\/\/.*\n)+/); return m ? cell(m[0].replace(/^\/\/ ?/gm, "")) : ""; };
/** Nama yang diekspor, tanpa tipenya. */
const names = (text) => [...text.matchAll(/^export (?:default )?(?:async )?(?:const|let|function|class) ([\w$]+)(.*)/gm)].flatMap((m) => [m[1], ...[...(m[2].match(/^ = [\w.]+(?:, \w+ = [\w.]+)+;/)?.[0] ?? "").matchAll(/, (\w+) =/g)].map((x) => x[1])]);
const types = (text) => [...text.matchAll(/^export (?:type|interface) (\w+)/gm)].map((m) => m[1]);
/** Yang hanya ada di browser. File yang memakainya butuh versi Android. */
const browser = /\b(localStorage|indexedDB|document\.|window\.|AudioContext\b(?!;)|navigator\.|useSyncExternalStore|addEventListener|new Image\(|createElement\()/;

const game = list("app/src/game/").filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."));
const modules = game.map((f) => { const text = read(`app/src/game/${f}`), code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "").replace(/"[^"\n]*"/g, '""'); return { f, text, about: head(text), names: names(text), types: types(text), web: f.endsWith(".tsx") || browser.test(code) }; });
const engine = read("app/src/game/engine.ts");

const start = engine.indexOf("export const actions = {"), end = engine.indexOf("\n};", start);
const actions = [...engine.slice(start, end).matchAll(/(?:^  \/\*\* ([^\n]*?) \*\/\n)?^  (\w+)\(s: State, (?:i|_): (object|\{[\s\S]*?\})(?:, _?now: number)?\): Outcome/gm)].map((m) => ({ about: m[1] ?? "", name: m[2], input: m[3] === "object" ? "{}" : m[3], line: lineOf(engine, start + m.index + m[0].lastIndexOf(m[2])) }));
const block = (from) => { const at = engine.indexOf(from); return { line: lineOf(engine, at), text: engine.slice(at, engine.indexOf("\n};", at) + 3) }; };
const state = block("export type State = {");
const codes = engine.match(/export type ErrorCode = ([^;]+);/)?.[1] ?? "", outcome = engine.match(/export type Outcome = [\s\S]*?\n?\};/)?.[0] ?? "";
const events = read("app/src/game/catalog.ts").match(/export type EventName =([\s\S]*?);/)?.[1] ?? "";

const note = "<!-- Dibuat oleh scripts/peta.mjs. Jangan diedit, jalankan skripnya lagi. -->";
const map = `# Peta kode aturan game

${note}

Semua di \`app/src/game\`. ${modules.filter((m) => !m.web).length} modul dipakai langsung oleh APK lewat \`@game/<nama>\`, ${modules.filter((m) => m.web).length} modul butuh versi Android. Nomor baris menunjuk ke \`engine.ts\`.

## Butuh versi Android

| File | Ekspor | Keterangan |
|---|---|---|
${modules.filter((m) => m.web).map((m) => `| \`${m.f}\` | ${m.names.map((n) => `\`${n}\``).join(", ")} | ${short(cell(m.about), 200)} |`).join("\n")}

## Dipakai apa adanya

${modules.filter((m) => !m.web).map((m) => `- **\`${m.f}\`** (${Math.round(m.text.length / 1000)} KB). ${short(m.about, 330)}\n  Ekspor: ${short(m.names.join(", "), 520)}${m.types.length ? `. Tipe: ${short(m.types.join(", "), 220)}` : ""}`).join("\n")}

## Aksi (${actions.length})

Dipanggil lewat \`run(state, aksi, input, now)\`. \`now\` adalah milidetik. Hasilnya \`{ state, ...Outcome }\`, atau melempar \`GameError(kode)\`.

| Baris | Aksi | Input | Keterangan |
|---|---|---|---|
${actions.map((a) => `| ${a.line} | \`${a.name}\` | \`${cell(a.input.replace(/\/\*\*.*?\*\//g, ""))}\` | ${short(cell(a.about), 170)} |`).join("\n")}

## Kode kesalahan

${cell(codes)}

Teks dua bahasanya ada di \`messages\` pada \`store.tsx\`.

## Kejadian yang dihitung (EventName)

${cell(events)}

## Outcome

\`\`\`ts
${outcome}
\`\`\`

## State (engine.ts baris ${state.line})

\`\`\`ts
${state.text}
\`\`\`
`;

const parts = ["game", "ui"].flatMap((d) => list(`app/src/components/${d}/`).filter((f) => /\.tsx?$/.test(f)).map((f) => ({ f: `${d}/${f}`, text: read(`app/src/components/${d}/${f}`) })));
const screens = parts.flatMap(({ f, text }) => [...text.matchAll(/\/\*\* ?((?:S\d+(?:, | and )?)+)\.?,? ?([\s\S]*?)\*\/\s*(?:export )?(?:default )?(?:function|const) (\w+)/g)].flatMap((m) => m[1].match(/S\d+/g).map((id) => ({ id, name: m[3], about: cell(m[2]).replace(/^\.|\.$/g, "").trim(), f, line: lineOf(text, m.index) })))).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
const windows = read("app/src/components/game/garage.tsx");
const uses = (text) => [...new Set([...text.matchAll(/\bact\("(\w+)"/g)].map((m) => m[1]))];
/** Kalimat pertama dari komentar di atas ekspor pertama. */
const says = (text) => head(text) || cell(text.match(/\/\*\* ?([^*]*?)\*\/\s*export/)?.[1] ?? "");
const pages = `# Peta layar

${note}

Kode tampilan web ada di \`app/src/components\`. Baca file layarnya sebelum membuat versi Android layar itu, karena susunan, teks dua bahasa, dan kondisi tombolnya ada di sana. Teksnya dipakai ulang kata demi kata.

## Layar bernomor

| Layar | Komponen | File | Isi |
|---|---|---|---|
${screens.map((s) => `| ${s.id} | \`${s.name}\` | \`${s.f}:${s.line}\` | ${short(s.about, 220)} |`).join("\n")}

## Semua file tampilan

Kolom aksi: aksi \`engine.ts\` yang dipanggil file itu.

| File | KB | Aksi | Isi |
|---|---|---|---|
${parts.map(({ f, text }) => `| \`${f}\` | ${Math.max(1, Math.round(text.length / 1000))} | ${uses(text).join(", ")} | ${short(says(text), 190)} |`).join("\n")}
`;

if (!actions.length || !screens.length || !windows) throw new Error("Bentuk kodenya berubah, perbaiki peta.mjs");
let stale = false;
for (const [name, text] of [["peta-kode.md", map], ["layar.md", pages]]) {
  const file = new URL(name, out); if (process.argv.includes("--cek")) { if (!existsSync(file) || readFileSync(file, "utf8") !== text) { stale = true; console.log(`${name} sudah lama, jalankan peta.mjs`); } continue; }
  writeFileSync(file, text); console.log(`${name}: ${Math.round(text.length / 1000)} KB`);
}
if (!stale) console.log(`${modules.length} modul, ${actions.length} aksi, ${new Set(screens.map((s) => s.id)).size} layar, ${parts.length} file tampilan, commit ${execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: new URL(root), encoding: "utf8" }).trim()}`);
process.exit(stale ? 1 : 0);
