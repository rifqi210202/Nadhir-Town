// Photographs the interior shop to public/interior/station.webp and every part in every material to public/interior/pieces.webp. The camera and the bays are those of the audio shop, so src/components/ui/audio-sheet.json says where they are. Needs Playwright with Chromium. OUT=/some/folder writes elsewhere; `room` or `pieces` makes only one of the two.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { colorOf, materials } from "../../src/game/interior.ts";
const { chromium } = createRequire(import.meta.url)("playwright"), at = (p) => new URL(p, import.meta.url), out = process.env.OUT ? new URL(`file://${process.env.OUT}/`) : at("../../public/interior/"); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), page = await browser.newPage(); page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600))); page.on("pageerror", (e) => console.log(String(e.stack ?? e)));
await page.route("http://interior.local/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/") return r.fulfill({ contentType: "text/html", body: `<style>@font-face{font-family:"Lilita One";src:url(/font.woff2)}</style><p style="font-family:'Lilita One'">K</p><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module" src="/interior/scene.js"></script>` });
  if (path === "/font.woff2") return r.fulfill({ contentType: "font/woff2", body: await readFile(at("../../node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2")) });
  const file = /^\/(interior|audio|carwash|towns)\/[a-z-]+\.js$/.test(path) ? at(`..${path}`) : path.startsWith("/three/") ? at(`../../node_modules${path}`) : null;
  return file ? r.fulfill({ contentType: "text/javascript", body: await readFile(file) }) : r.fulfill({ status: 404 });
});
page.setDefaultTimeout(0); await page.goto("http://interior.local/"); await page.waitForFunction(() => window.ready, null, { timeout: 20000 }); await page.evaluate(() => document.fonts.ready);
const only = process.argv[2], write = (name, url) => writeFile(new URL(name, out), Buffer.from(url.split(",")[1], "base64"));
if (only !== "pieces") { await write("station.webp", (await page.evaluate(() => window.room())).url); console.log("the room"); }
if (only !== "room") { await write("pieces.webp", (await page.evaluate((b) => window.pieces(b), materials.map((m) => ({ mat: m.id, id: m.colors[0], hex: colorOf(m.colors[0]).hex, makes: m.makes })))).url); console.log("the pieces"); }
await browser.close();
