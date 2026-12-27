// Membuat folder apk/ dari template, dengan nomor versi dari game. Tidak menimpa folder yang sudah ada.
//   node .claude/skills/garasi-gembul-apk/scripts/mulai.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const root = new URL("../../../../", import.meta.url), apk = new URL("apk/", root);
if (existsSync(apk)) { console.error("Folder apk/ sudah ada. Lanjutkan yang itu, jangan dibuat ulang."); process.exit(1); }
cpSync(new URL("../template/", import.meta.url), apk, { recursive: true }); renameSync(new URL("gitignore.txt", apk), new URL(".gitignore", apk));
const version = readFileSync(new URL("app/src/game/versions.ts", root), "utf8").match(/id: "([\d.]+)"/)?.[1], file = new URL("app.json", apk);
if (version) writeFileSync(file, readFileSync(file, "utf8").replace('"version": "1.0.0"', `"version": "${version.split(".").length < 3 ? `${version}.0` : version}"`));
const flow = new URL(".github/workflows/apk.yml", root); if (!existsSync(flow)) { mkdirSync(new URL("./", flow), { recursive: true }); cpSync(new URL("../apk.yml", import.meta.url), flow); }
writeFileSync(new URL("CATATAN.md", apk), "# Catatan APK\n\nTahap yang selesai: belum ada. Folder ini baru dibuat dari template.\n");
console.log(`apk/ dibuat, versi ${version ?? "1.0.0"}. Berikutnya: cd apk && npm install && npm run typecheck`);
