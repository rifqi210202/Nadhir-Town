// What both browser tests share: a page, checks, screenshots, and short names for the things a player does.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
export const { chromium, devices } = createRequire(import.meta.url)("playwright");
export const score = { failed: 0 };

export async function open(browser, shots, kind, options, url) {
  const ctx = await browser.newContext({ ...options, locale: "id-ID" }), page = await ctx.newPage(), errors = [];
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const check = (ok, name) => { console.log(`${ok ? "ok  " : "FAIL"} ${kind}: ${name}`); if (!ok) score.failed++; };
  const shot = async (id) => { if (!shots) return; await page.waitForTimeout(280); await page.screenshot({ path: `${shots}/${id}${kind === "phone" ? "-phone" : ""}.png` }); };
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("garage-save-v1")));
  const patch = async (f, arg) => { await page.evaluate(([src, a]) => { const s = JSON.parse(localStorage.getItem("garage-save-v1")); new Function("s", "a", `(${src})(s,a)`)(s, a); localStorage.setItem("garage-save-v1", JSON.stringify(s)); }, [f.toString(), arg]); await page.reload(); await page.getByRole("navigation").waitFor(); };
  const menu = (name) => page.getByRole("navigation").getByRole("button", { name }).click();
  const button = (name, exact = false) => page.getByRole("button", { name, exact });
  const tab = (name) => page.getByRole("tab", { name }).click();
  const close = () => page.keyboard.press("Escape");
  const fits = async (name) => { const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(over <= 0, `${name} has no sideways scroll`); };
  /** Presses the pedal like a careful player: on green, then on each line. */
  const drive = (early) => page.evaluate((early) => new Promise((done) => {
    const pedal = [...document.querySelectorAll("[role=dialog] button")].find((b) => b.className.includes("h-16")), press = () => pedal.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    if (early) { press(); return done(); }
    const [bar, line] = pedal.previousElementSibling.children; let shifts = 0, armed = false;
    const tick = () => { if (!pedal.isConnected) return done(); const go = pedal.textContent; if (go === "Gas!") press(); else if (go === "Oper gigi") { const r = parseFloat(bar.style.width), at = parseFloat(line.style.left); if (r < 40) armed = true; if (armed && r >= at - 1) { press(); armed = false; if (++shifts === 3) return done(); } } requestAnimationFrame(tick); };
    tick();
  }), early);

  const radio = (name) => page.getByRole("dialog").getByRole("radio", { name }).check({ force: true });
  /** Opens a garage written earlier by another part, as if it was played today. */
  const resume = async (name) => {
    const s = JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url), "utf8")), day = new Date().toISOString().slice(0, 10); s.daily.day = day; s.wins.day = s.today.day = day; s.fuel.at = Date.now();
    await page.goto(url); await page.evaluate((s) => localStorage.setItem("garage-save-v1", s), JSON.stringify(s)); await page.reload(); await page.getByRole("link", { name: "Buka garasi" }).click(); await page.getByRole("navigation").waitFor(); return save();
  };
  return { url, resume, ctx, page, errors, check, shot, save, patch, menu, button, tab, close, fits, drive, radio };
}
