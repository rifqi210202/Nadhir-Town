// What both browser tests share: a page, checks, screenshots, and short names for the things a player does.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
export const { chromium, devices } = createRequire(import.meta.url)("playwright");
/** Draws 3D without a graphics card. */
export const GL = { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] };
export const score = { failed: 0 };
// The game follows the calendar, so the test always plays on the same quiet Saturday, at the real time of day. `on` moves a page to another date.
const DAY = 86_400_000, shift = (day) => Date.parse(day) + (Date.now() % DAY) - Date.now(), QUIET = "2027-02-06";

export async function open(browser, shots, kind, options, url) {
  const ctx = await browser.newContext({ ...options, locale: "id-ID" }), page = await ctx.newPage(), errors = [];
  await page.addInitScript(([quiet]) => { const real = Date, go = () => Number(sessionStorage.getItem("test-shift") ?? quiet), now = () => real.now() + go(); window.Date = class extends real { constructor(...a) { if (a.length) super(...a); else super(now()); } static now() { return now(); } }; }, [shift(QUIET)]);
  // The garage follows the clock, and the picture of a test should not. A test about the time of day chooses for itself.
  await page.addInitScript(() => { try { if (!localStorage.getItem("garage-sky")) localStorage.setItem("garage-sky", "day"); /* the news about bills and promotions covers buttons */ if (!localStorage.getItem("garage-audio-news")) localStorage.setItem("garage-audio-news", "off"); } catch {} });
  const on = async (day) => { await page.evaluate((x) => sessionStorage.setItem("test-shift", x), String(shift(day))); };
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const check = (ok, name) => { console.log(`${ok ? "ok  " : "FAIL"} ${kind}: ${name}`); if (!ok) score.failed++; };
  const shot = async (id) => { if (!shots) return; await page.waitForTimeout(280); await page.screenshot({ path: `${shots}/${id}${kind === "phone" ? "-phone" : ""}.png`, timeout: 30_000 }); };   // taking a picture says nothing about the speed of the game, and a small machine that also draws 3D can be slow at it
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("garage-save-v1")));
  const patch = async (f, arg) => { await page.evaluate(([src, a]) => { const s = JSON.parse(localStorage.getItem("garage-save-v1")); new Function("s", "a", `(${src})(s,a)`)(s, a); /* every plot in town is bought, unless a part is about that */ if (s.landless) delete s.landless; else s.land = ["taxi", "travel", "tow", "hospital", "truck", "angkot", "bus", "wash", "audio", "interior", "ac", "volt", "repair"].map((id, spot) => ({ id, spot, ready: 0 })); if (s.dare?.at > 1) s.dare.at = 4e12; /* nothing happens to a car, unless a part is about that */ if (s.insure && s.insure.left !== 1) s.insure.left = 1e6; if (s.tow && s.tow.at !== 1) s.tow.at = 4e12; if (s.bench?.at !== 1) s.bench = { seed: 77, n: 0, day: "", done: 0, stars: 0, jobs: 0, best: {}, ...s.bench, at: 4e12 }; if (s.celeb && s.celeb.at !== 1) s.celeb.at = 4e12; if (s.expo && !s.loud) s.expo.said = 9e8; if (s.kopdar && !s.loud) s.kopdar.said = 9e8; if (s.arisan && !s.loud) s.arisan.said = 9e8; delete s.loud; localStorage.setItem("garage-save-v1", JSON.stringify(s)); }, [f.toString(), arg]); await page.reload(); await page.getByRole("navigation").waitFor(); };
  const menu = (name) => page.getByRole("navigation").getByRole("button", { name }).click();
  const button = (name, exact = false) => page.getByRole("button", { name, exact });
  const tab = (name) => page.getByRole("tab", { name }).click();
  const close = () => page.keyboard.press("Escape");
  const fits = async (name) => { const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); check(over <= 0, `${name} has no sideways scroll`); };
  /** Presses the pedal like a careful player: on green, then on each line. `hold` keeps the first press until the tires "bite" or "slip"; without it that press is a tap. Every race has a speedometer, so it fails without one. */
  const drive = (early, hold) => page.evaluate(([early, hold]) => new Promise((done, fail) => {
    setTimeout(() => fail(new Error("the race never ended")), 45_000); let last = Infinity;
    const pedal = [...document.querySelectorAll("[role=dialog] button")].find((b) => b.className.includes("h-16")), press = () => pedal.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), release = () => pedal.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })); let held = false; window.stall = 0; window.smoked = false; let frame = performance.now();
    if (document.querySelector("[role=dialog] [data-speed]")?.dataset.speed !== "0") throw new Error("a race without a speedometer at 0");
    if (early) return setTimeout(() => { press(); done(); }, 600);
    const [bar, line, zone] = pedal.previousElementSibling.children; let shifts = 0, armed = false, gone = false;   // a stall right after a shift can hide the low revs, so time arms it too; the gas once: on a machine that stalls the button still says "Gas!" for a while, and a second press is a shift
    const tick = () => { if (!pedal.isConnected) return done(); const go = pedal.textContent; if (document.querySelector("[data-smoke='2']")) window.smoked = true; if (held) { window.stall = Math.max(window.stall, performance.now() - frame); const r = parseFloat(bar.style.width), from = parseFloat(zone.style.left), wide = parseFloat(zone.style.width); if (r >= from + (hold === "slip" ? wide + 12 : wide * 0.4)) { held = false; release(); } } frame = performance.now(); if (go === "Gas!") { if (!gone) { gone = true; last = performance.now(); press(); if (hold) held = true; else release(); } } else if (go === "Oper gigi") { const r = parseFloat(bar.style.width), at = parseFloat(line.style.left); if (r < 40 || performance.now() - last > 700) armed = true; if (armed && r >= at - 1) { press(); release(); last = performance.now(); armed = false; if (++shifts === 3) return done(); } } requestAnimationFrame(tick); };
    tick();
  }), [early, hold]);

  const radio = (name) => page.getByRole("dialog").getByRole("radio", { name }).check({ force: true });
  /** Opens a garage written earlier by another part, as if it was played today. */
  const resume = async (name) => {
    const s = JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url), "utf8")), day = QUIET; s.daily.day = day; s.wins.day = s.today.day = day; s.expo = { said: 9e8, entry: null }; if (s.insure) s.insure.left = 1e6; s.kopdar = { said: 9e8, entry: null, fame: 0, friends: {} }; s.arisan = { seed: 7, said: 9e8, group: null, done: 0, got: 0 }; s.dare = { seed: 7, n: 0, at: 4e12, day: "", done: 0 };
    await page.goto(url); await page.evaluate((s) => localStorage.setItem("garage-save-v1", s), JSON.stringify(s)); await page.reload(); await page.getByRole("link", { name: "Buka garasi" }).click(); await page.getByRole("navigation").waitFor(); return save();
  };
  return { kind, on, url, resume, ctx, page, errors, check, shot, save, patch, menu, button, tab, close, fits, drive, radio };
}

/** Drives a written list of keys (pairs of a tick and the keys from then on) in a window that runs 60 steps a second. The clock of the page stands still in between, so a slow machine drives it just the same. `until` stops early at that tick. */
export const byTheClock = (page, moves, until = Infinity) => page.evaluate(async ([moves, until]) => {
  const names = [[1, "ArrowUp"], [2, "ArrowDown"], [4, "ArrowLeft"], [8, "ArrowRight"]], real = Performance.prototype.now, start = real.call(performance); let now = start, held = 0; performance.now = () => now;
  const frame = () => new Promise((r) => requestAnimationFrame(() => r())), key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })); await frame(); await frame();
  const go = async (tick) => { const to = start + ((tick + 0.5) * 1000) / 60; while (to - now > 240) { now += 200; await frame(); } now = to; };
  for (let i = 0; i < moves.length && moves[i] < until; i += 2) { if (i) await go(moves[i]); for (const [bit, k] of names) if (held & bit && !(moves[i + 1] & bit)) key("keyup", k); for (const [bit, k] of names) if (!(held & bit) && moves[i + 1] & bit) key("keydown", k); held = moves[i + 1]; }
  if (until < 1e9) { await go(until); await frame(); await frame(); return; } for (let i = 0; i < 20; i++) { now += 200; await frame(); } const gap = now - real.call(performance); performance.now = () => real.call(performance) + gap;
}, [moves, Number.isFinite(until) ? until : 1e9]).then(() => {});
