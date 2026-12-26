// Puts four angles of one or more cars in a single picture, to compare them with the real ones.
// From the app folder: node ../.claude/skills/garasi-gembul/scripts/look.mjs out.png toyota-veloz-2022 fiat-500-1957=#d3202a
// Needs Playwright with Chromium, and the `base` pictures of each car.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const [out, ...wanted] = process.argv.slice(2), app = process.cwd();
if (!out || !wanted.length) { console.error("Usage: node look.mjs out.png <car-id>[=#rrggbb] ..."); process.exit(1); }
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); }
catch { try { ({ chromium } = createRequire(join(app, "package.json"))("playwright")); } catch { console.error("Playwright is missing. Install it with: npm install --no-save playwright && npx playwright install chromium"); process.exit(1); } }

const catalog = await readFile(join(app, "src/game/catalog.ts"), "utf8");
const own = (id) => catalog.match(new RegExp(`id: "${id}".*?paint: "(#[0-9a-f]{6})"`))?.[1] ?? "#d3202a";
const sheet = async (id, name) => `url(data:image/webp;base64,${(await readFile(join(app, "public/cars", `${id}-${name}.webp`))).toString("base64")})`;

const W = 400, H = 350, rows = [];
for (const word of wanted) {
  const [id, color = own(id)] = word.split("="), show = await sheet(id, "show"), turn = await sheet(id, "turn");
  // Each sheet has three rows: grey paint, the rest of the body, and what stays on the ground.
  const cell = (pic, cols, col) => [2, 0, 1].map((row) => {
    const size = `${cols * W}px ${3 * H}px`, at = `${-col * W}px ${-row * H}px`;
    return `<i style="background:${pic} ${at}/${size}${row ? "" : `,${color};background-blend-mode:multiply;-webkit-mask:${pic} ${at}/${size}`}"></i>`;
  }).join("");
  rows.push(`<section><b>${id}</b>${[[show, 1, 0], [turn, 3, 0], [turn, 3, 1], [turn, 3, 2]].map((x) => `<div>${cell(...x)}</div>`).join("")}</section>`);
}
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 4 * W, height: rows.length * H } });
await page.setContent(`<style>body{margin:0;background:#9ad761;font:bold 18px sans-serif}section{display:flex;position:relative}b{position:absolute;left:12px;top:8px;z-index:1}div{position:relative;width:${W}px;height:${H}px}i{position:absolute;inset:0}</style>${rows.join("")}`);
await page.screenshot({ path: resolve(out) });
await browser.close();
console.log(`${rows.length} car(s) in ${resolve(out)}`);
