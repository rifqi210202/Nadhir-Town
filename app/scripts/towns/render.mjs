// Photographs the towns to public/story: for the twenty of the story a tall picture (card) and a wide one, and for every race
// the long view behind it (back) and the street (road), which repeats. Needs Playwright with Chromium. More words pick towns: `node scripts/towns/render.mjs temple bay`. ONLY=back,road picks pictures, QUICK=1 is rougher and faster, OUT=/some/folder keeps the real ones as they are.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/story/"), words = process.argv.slice(2), browsers = [];
await mkdir(out, { recursive: true });
async function open() {
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); browsers.push(browser);
  const page = await browser.newPage(); if (process.env.QUICK) await page.addInitScript(() => { window.quick = true; }); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e)));
  await page.route("http://towns.local/**", async (route) => {
    const path = new URL(route.request().url()).pathname, js = async (file) => route.fulfill({ contentType: "text/javascript", body: await readFile(file) });
    if (path === "/") return route.fulfill({ contentType: "text/html", body: `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/towns.js"></script>` });
    if (["/towns.js", "/toys.js", "/nusantara.js"].includes(path)) return js(at(`.${path}`));
    return path.startsWith("/three/") ? js(at(`../../node_modules${path}`)) : route.fulfill({ status: 404 });
  });
  await page.goto("http://towns.local/"); await page.waitForFunction(() => window.towns, null, { timeout: 20000 }); return page;
}
const first = await open(), queue = (await first.evaluate(() => window.towns)).filter((t) => !words.length || words.includes(t)); let count = 0;
const work = async (page) => { for (let town; (town = queue.shift()); ) for (const [name, url] of Object.entries(await page.evaluate(([t, only]) => window.renderTown(t, only), [town, process.env.ONLY?.split(",")]))) { await writeFile(new URL(`${name}.webp`, out), Buffer.from(url.split(",")[1], "base64")); count++; } };
await Promise.all([work(first), ...(await Promise.all(queue.length > 1 ? [open(), open()] : [])).map(work)]); await Promise.all(browsers.map((b) => b.close()));
console.log(`${count} pictures written`);
