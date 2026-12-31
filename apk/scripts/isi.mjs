// Menulis src/web/files.ts (semua gambar dan suara game) dan src/web/icons.json (ikon yang dipakai). node scripts/isi.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const root = new URL("../../app/", import.meta.url), out = new URL("../src/web/", import.meta.url), walk = (d) => readdirSync(new URL(d, root), { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}${f.name}/`) : [`${d}${f.name}`]));
const files = walk("public/").filter((f) => /\.(webp|png|mp3)$/.test(f)).sort();
writeFileSync(new URL("files.ts", out), `// Dibuat oleh scripts/isi.mjs. Jangan diedit.\nexport const files: Record<string, number> = {\n${files.map((f) => `  "${f.slice(7)}": require("../../../app/${f}"),`).join("\n")}\n};\n`);
const need = createRequire(new URL("package.json", root)), names = new Set(), dir = new URL("node_modules/lucide-react/dist/esm/", root), icons = {};
for (const f of walk("src/")) if (/\.tsx?$/.test(f)) for (const m of readFileSync(new URL(f, root), "utf8").matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from "lucide-react"/g)) for (const x of m[1].split(",")) { const n = x.trim().split(/\s+as\s+/)[0]; if (n && !/^type |^Lucide/.test(n)) names.add(n); }
for (const n of ["Eye", "EyeOff", "User", "KeyRound", "LogIn", "LogOut", "UserPlus", "Download", "Upload", "Trash2", "FileUp", "FileDown", "Smartphone", "ShieldCheck", "Music", "VolumeX", "Volume2", "Languages", "Check", "X", "ChevronLeft", "Lock"]) names.add(n);
void need; const index = readFileSync(new URL("lucide-react.mjs", dir), "utf8"), at = {}; for (const m of index.matchAll(/export \{([^}]*)\} from '\.\/icons\/([\w-]+)\.mjs'/g)) for (const x of m[1].split(",")) at[x.trim().replace(/^default as /, "")] = m[2];
for (const n of [...names].sort()) { if (!at[n]) throw new Error(`Ikon tidak ada: ${n}`); const x = await import(new URL(`icons/${at[n]}.mjs`, dir)); icons[n] = x.__iconData.node.map(([t, { key: _, ...a }]) => [t, a]); }
writeFileSync(new URL("icons.json", out), JSON.stringify(icons)); console.log(`${files.length} berkas, ${names.size} ikon`);
