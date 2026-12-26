// Plays the game in a real browser, once on a desktop window and once as a phone.
// Start the app first, then: node e2e/play.mjs http://localhost:4111 [folder for screenshots]
// For the one-page preview set GUIDE=#how-to-play.
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const [url = "http://localhost:3000", shots] = process.argv.slice(2);
const browser = await chromium.launch(); let failed = 0;

async function play(kind, options) {
  const ctx = await browser.newContext({ ...options, locale: "id-ID" }), page = await ctx.newPage(), errors = [];
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => errors.push(String(e))); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const check = (ok, name) => { console.log(`${ok ? "ok  " : "FAIL"} ${kind}: ${name}`); if (!ok) failed++; };
  const shot = async (id) => { if (!shots) return; await page.waitForTimeout(280); await page.screenshot({ path: `${shots}/${id}${kind === "phone" ? "-phone" : ""}.png` }); };
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem("garage-save-v1")));
  const patch = async (f, arg) => { await page.evaluate(([src, a]) => { const s = JSON.parse(localStorage.getItem("garage-save-v1")); new Function("s", "a", `(${src})(s,a)`)(s, a); localStorage.setItem("garage-save-v1", JSON.stringify(s)); }, [f.toString(), arg]); await page.reload(); await page.getByRole("navigation").waitFor(); };
  const menu = (name) => page.getByRole("navigation").getByRole("button", { name }).click();
  const button = (name, exact = false) => page.getByRole("button", { name, exact });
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

  await page.goto(url); await shot("S01"); await fits("landing"); await page.getByRole("link", { name: "Buka garasi" }).click();
  await page.getByLabel("Nama pemain").fill("a"); await button("Buka garasi").click(); check(await page.getByText("tanpa spasi").isVisible(), "a bad name is explained"); await shot("S02");
  await page.getByLabel("Nama pemain").fill("Tester1"); await button("Buka garasi").click();
  // Tutorial: F01, F02, F04, F05, F08
  await button("Lapak 1: mulai kerja").waitFor(); await shot("S05"); await fits("garage");
  await button("Lapak 1: mulai kerja").click(); await shot("S06"); await button("Mulai Cuci kilat").click(); await page.getByText("Pekerja sedang sibuk").waitFor(); await shot("S04-working");
  const before = await save(); await button(/Lapak 1: ambil bayaran/).click({ timeout: 12000 }); await page.getByText("Klik mobilmu").waitFor(); let s = await save();
  check(s.coins === before.coins + 35 && s.xp === 8 && s.runs.length === 0, "a finished job pays 35 coins and 8 XP");
  await button("Toyota Veloz", true).click(); await shot("S07"); await button("Cat", true).click(); await page.getByLabel("Laut").check({ force: true }); await shot("S09"); await button("Cat mobil").click(); await page.getByText("coba Latihan").waitFor();
  check((await save()).cars[0].paint === "#2b6a8c" && (await save()).coins === s.coins, "the first coat of paint is free and stays"); await shot("S04-painted");
  await menu("Balapan"); await shot("S12"); await button("Latihan").click(); await page.getByText("Tunggu hijau").waitFor(); const run = drive(); await page.waitForTimeout(5200); await shot("S13"); await run; await page.getByText("Reaksi").waitFor({ timeout: 12000 }); await shot("S14-practice"); await close();
  await menu(/Misi/); await shot("S15"); await button("Ambil hadiah Terima bayaran pertama").click(); await page.waitForTimeout(200); await close();
  await page.getByRole("dialog", { name: "Bonus harian" }).waitFor(); check((await save()).tutorial === 5, "the tutorial ends"); await shot("S22"); const c0 = (await save()).coins; await button(/Ambil 100 koin/).click(); await page.waitForTimeout(150); check((await save()).coins === c0 + 100, "the daily bonus pays 100");
  // Races for real
  await menu("Balapan"); await button("Tantang Bu Sari").click(); await page.getByText("Tunggu hijau").waitFor(); await drive(true); await page.getByText("Start terlalu cepat").waitFor(); await shot("S14-early");
  const c1 = (await save()).coins; await button("Balapan lagi").click(); await page.getByText("Tunggu hijau").waitFor(); await drive(); await page.getByText("Reaksi").waitFor({ timeout: 12000 }); await shot("S14"); s = await save();
  check(await page.getByText("Kamu menang").isVisible() && s.coins === c1 + 300 && s.wins.by.sari === 1, "a win pays 300 coins once"); check(s.fuel.amount === 6, "two races use 4 of 10 fuel, practice used none"); await close();
  // F03 buy a car, with a double click
  await patch((s) => { s.coins = 20000; s.level = 5; s.xp = 1000; }); await menu("Mobil"); await shot("S08"); await button("Beli Mini Cooper").first().dblclick(); await page.getByText("jadi milikmu").first().waitFor(); s = await save();
  check(s.coins === 20000 - 1200 && s.cars.length === 2, "a double click buys one car"); await close();
  // S09 rims and engine
  await button("Toyota Veloz", true).click(); await button("Pelek", true).click(); await page.getByRole("dialog", { name: "Pelek Toyota Veloz" }).waitFor(); await page.getByRole("radio", { name: /Garis Merah/ }).check({ force: true }); check(await button("Terbuka di level 8").isDisabled(), "locked rims can be tried on, not bought");
  await page.getByRole("radio", { name: /Turbin/ }).check({ force: true }); await shot("S09-rims"); await fits("rims"); await button("Beli dan pasang").click(); await page.getByRole("status").filter({ hasText: "Turbin terpasang" }).waitFor(); s = await save(); check(s.coins === 18800 - 1400 && s.cars[0].rim === "turbine", "new rims are paid for and stay on");
  await page.getByRole("radio", { name: /Bawaan/ }).check({ force: true }); await button("Pasang", true).click(); await page.getByRole("status").filter({ hasText: "Bawaan terpasang" }).waitFor(); await page.getByRole("radio", { name: /Turbin/ }).check({ force: true }); await page.waitForTimeout(600); await button("Pasang", true).click(); await button("Sedang dipakai").waitFor(); check((await save()).coins === s.coins, "swapping rims you own is free"); await close();
  await button("Mesin", true).click(); await button("Pasang Filter udara").dblclick(); await page.getByRole("status").filter({ hasText: "Tenaga253" }).waitFor(); s = await save(); check(s.coins === 17400 - 500 && s.cars[0].engine === 1, "a double click buys one engine stage"); await shot("S09-engine"); await close(); await shot("S07-tuned"); await close(); check((await page.getByRole("button", { name: "Toyota Veloz", exact: true }).locator("xpath=..").innerHTML()).includes("rim-turbine"), "the car in the garage wears the new rims"); await shot("S04-rims");
  // F07 edit the garage by keyboard, by drag, and buy an item
  await menu("Tata"); await shot("S10"); const cone = async () => (await save()).items.find((i) => i.item === "cone");
  await button("Tambah").click(); await shot("S10-shop"); await button("Beli Kerucut jalan").click(); await page.getByRole("dialog").waitFor({ state: "detached" }); const start = (await cone()).place;
  await button(/^Kerucut jalan 1/).focus(); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown");
  const car = button(/^Toyota Veloz, kolom/), b = await car.boundingBox(), label = await car.getAttribute("aria-label"); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x - 400, b.y - 400, { steps: 6 }); await page.waitForTimeout(100);
  check(await button("Simpan", true).isDisabled() && (await page.getByText("Barang yang merah").isVisible()), "overlapping things cannot be saved"); await shot("S10-conflict");
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); await page.mouse.up(); check((await car.getAttribute("aria-label")) === label, "dragging back returns the car to its tile");
  await button("Simpan", true).click(); await page.getByText("Tata letak tersimpan").first().waitFor(); s = await save(); check((await cone()).place.y === start.y + 2, "the keyboard moves an item and Save keeps it");
  await menu("Tata"); await button("Tambah").click(); await page.getByRole("tab", { name: "Perluas" }).click(); await shot("S10-expand"); await button("Perluas garasi").click(); await page.getByText("lebih luas").first().waitFor(); await button("Simpan", true).click(); check((await save()).lot === 1, "the garage expands");
  // Spoiled, rushed, sold, language, reload
  await patch((s) => { const now = Date.now(), bay = s.items.find((i) => i.item === "bay").id; s.runs = [{ id: "old", job: "oil", bay, startedAt: now - 9e6, endsAt: now - 8e6, expiresAt: now - 7e6, coins: 80, xp: 15 }]; });
  const c2 = (await save()).coins; await button(/hangus, bersihkan/).click(); await page.getByText("Pekerjaan hangus").first().waitFor(); check((await save()).coins === c2, "spoiled work pays nothing");
  await button("Lapak 1: mulai kerja").click(); await button("Mulai Setel mesin").click(); await page.reload(); await button(/Lapak 1: Setel mesin, sisa/).click(); await shot("S06-running"); const k = (await save()).credits; await button(/Selesaikan sekarang/).click(); await button(/ambil bayaran Setel mesin/).click(); await page.waitForTimeout(200); check((await save()).credits === k - 2 && !(await save()).runs.length, "a job survives a reload and can be rushed for 2 credits");
  const cars = (await save()).cars.length; await menu("Mobil"); await page.getByRole("tab", { name: /Mobilku/ }).click(); await shot("S08-mine"); await page.getByRole("dialog").getByRole("button", { name: /Mini Cooper/ }).first().click(); await button("Jual", true).click(); await button("Jual mobil").click(); await page.getByText("terjual").first().waitFor(); check((await save()).cars.length === cars - 1, "a car can be sold after confirming");
  await menu("Atur"); await page.getByLabel("English").check(); check(await page.getByRole("dialog", { name: "Settings" }).isVisible(), "the language switches"); await page.getByLabel("Indonesia").check(); await shot("S04-settings"); await close(); await page.waitForTimeout(250); await shot("S04");
  await patch((s) => { s.fuel = { amount: 1, at: Date.now() }; s.credits = 3; }); await menu("Balapan"); check(await button("Tantang Bu Sari").isDisabled() && (await button("Latihan").isEnabled()), "an empty tank stops races, not practice"); await shot("S12-dry");
  await button(/Isi penuh/).click(); await page.getByText("Tangki penuh").waitFor(); s = await save(); check(s.credits === 1 && s.fuel.amount === 14, "2 credits fill the tank"); await close();
  await patch((s) => { delete s.fuel; }); await page.getByRole("navigation").waitFor(); await menu("Balapan"); check(await page.getByText("Bensin 14 dari 14").isVisible(), "a save from before fuel still opens"); await close();
  await patch((s) => { s.coins = 0; s.level = 1; s.xp = 0; }); await button("Lapak 1: mulai kerja").click(); check(await button("Cuci kilat, koin kurang").isDisabled(), "a job you cannot afford is off"); await shot("S06-poor"); await close();
  await page.goto(url + (process.env.GUIDE ?? "/how-to-play")); await shot("S24"); await fits("guide");
  check(errors.length === 0, `no console errors ${errors.slice(0, 3).join(" | ").slice(0, 400)}`); await ctx.close();
}
const runs = [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", devices["iPhone 13"]]];
for (const r of await Promise.allSettled(runs.map((x) => play(...x)))) if (r.status === "rejected") { failed++; console.log("FAIL", String(r.reason).slice(0, 900)); }
await browser.close(); console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
