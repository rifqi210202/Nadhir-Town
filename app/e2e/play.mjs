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
  // S19 the avatar: free choices first, as part of the tutorial
  const radio = (name) => page.getByRole("dialog").getByRole("radio", { name }).check({ force: true });
  await page.getByText("Buka Avatar dan pilih").waitFor(); const purse0 = (await save()).coins; await menu("Avatar"); await shot("S19"); await fits("avatar window"); await radio("Cokelat tua"); await radio("Tertawa"); await tab("Rambut"); await radio("Keriting"); await shot("S19-rambut"); await button("Pakai gaya ini").click(); await page.getByText("ambil hadiahmu").waitFor();
  s = await save(); check(s.avatar.skin === "#8a5430" && s.avatar.face === "grin" && s.avatar.hair === "curly" && s.coins === purse0, "a new face and hair are free and stay"); await shot("S04-avatar");
  await menu(/Misi/); await shot("S15"); await button("Ambil hadiah Terima bayaran pertama").click(); await page.waitForTimeout(200); await close();
  await page.getByRole("dialog", { name: "Bonus harian" }).waitFor(); check((await save()).tutorial === 6, "the tutorial ends"); await shot("S22"); const c0 = (await save()).coins; await button(/Ambil 100 koin/).click(); await page.waitForTimeout(150); check((await save()).coins === c0 + 100, "the daily bonus pays 100");
  // Races for real
  await menu("Balapan"); await tab("Lawan harian"); await shot("S12-list"); await button("Tantang Bu Sari").click(); await page.getByText("Tunggu hijau").waitFor(); await drive(true); await page.getByText("Start terlalu cepat").waitFor(); await shot("S14-early");
  const c1 = (await save()).coins; await button("Balapan lagi").click(); await page.getByText("Tunggu hijau").waitFor(); await drive(); await page.getByText("Reaksi").waitFor({ timeout: 12000 }); await shot("S14"); s = await save();
  check(await page.getByText("Kamu menang").isVisible() && s.coins === c1 + 300 && s.wins.by.sari === 1, "a win pays 300 coins once"); check(s.fuel.amount === 6, "two races use 4 of 10 fuel, practice used none"); await close();
  // S19 again: buying clothes
  await button("Tester1, ubah avatar").click(); await tab("Baju"); await radio(/Baju Balap/); check(await button("Terbuka di level 8").isDisabled(), "clothes above your level stay locked"); await shot("S19-baju-locked"); await radio(/Kaos Belang/); await tab("Topi"); await radio(/Topi Garasi/); await shot("S19-topi");
  const cash = (await save()).coins; await button("Beli dan pakai").dblclick(); await page.getByText("Gaya ini sedang dipakai").waitFor(); s = await save(); check(s.coins === cash - 600 && s.avatar.top === "stripe" && s.avatar.hat === "cap" && s.wardrobe.length === 2, "two pieces of clothing are paid once"); await shot("S19-dipakai");
  await radio(/Tanpa Topi/); await button("Pakai gaya ini").click(); await page.waitForTimeout(150); s = await save(); check(s.avatar.hat === "nohat" && s.coins === cash - 600, "changing back is free"); await close();
  // F03 buy a car, with a double click
  await patch((s) => { s.coins = 20000; s.level = 5; s.xp = 1000; }); await menu("Mobil"); await shot("S08"); check(await page.getByRole("dialog").locator(".stage").count() === 20, "the shop shows all 20 cars"); await tab("Sport"); await page.getByText("Lamborghini Countach").waitFor(); await fits("car shop"); await tab("Semua"); await button("Beli Mini Cooper").first().dblclick(); await page.getByText("jadi milikmu").first().waitFor(); s = await save();
  check(s.coins === 20000 - 1200 && s.cars.length === 2, "a double click buys one car"); await close();
  // S09 rims and engine
  await button("Toyota Veloz", true).click(); await button("Pelek", true).click(); await page.getByRole("dialog", { name: "Pelek Toyota Veloz" }).waitFor(); await page.getByRole("radio", { name: /Garis Merah/ }).check({ force: true }); check(await button("Terbuka di level 8").isDisabled(), "locked rims can be tried on, not bought");
  await page.getByRole("radio", { name: /Turbin/ }).check({ force: true }); await shot("S09-rims"); await fits("rims"); await button("Beli dan pasang").click(); await page.getByRole("status").filter({ hasText: "Turbin terpasang" }).waitFor(); s = await save(); check(s.coins === 18800 - 1400 && s.cars[0].rim === "turbine", "new rims are paid for and stay on");
  await page.getByRole("radio", { name: /Bawaan/ }).check({ force: true }); await button("Pasang", true).click(); await page.getByRole("status").filter({ hasText: "Bawaan terpasang" }).waitFor(); await page.getByRole("radio", { name: /Turbin/ }).check({ force: true }); await page.waitForTimeout(600); await button("Pasang", true).click(); await button("Sedang dipakai").waitFor(); check((await save()).coins === s.coins, "swapping rims you own is free"); await close();
  await button("Mesin", true).click(); await button("Pasang Filter udara").dblclick(); await page.getByRole("status").filter({ hasText: "Tenaga253" }).waitFor(); s = await save(); check(s.coins === 17400 - 500 && s.cars[0].engine === 1, "a double click buys one engine stage"); await shot("S09-engine"); await close(); await shot("S07-tuned"); await close(); check((await page.getByRole("button", { name: "Toyota Veloz", exact: true }).locator("xpath=..").innerHTML()).includes("rims-2"), "the car in the garage wears the new rims"); await shot("S04-rims");
  // S09 the five part slots
  await button("Toyota Veloz", true).click(); const purse = (await save()).coins;
  for (const [tab, locked, part, price] of [["Bodi", /Paket Balap/, /Rak Petualang/, 1800], ["Lampu", /Neon Pink/, /Lampu Reli/, 2200], ["Ban", /Cincin Cahaya/, /Lis Putih/, 400], ["Suspensi", /Monster/, /Agak Tinggi/, 900], ["Kaca", /Ungu Malam/, /Riben Gelap/, 700]]) {
    await button(tab, true).click(); await page.getByRole("dialog", { name: `${tab} Toyota Veloz` }).waitFor(); await page.getByRole("radio", { name: locked }).check({ force: true }); check(await button(/Terbuka di level/).isDisabled(), `locked ${tab} can be tried on, not bought`); await shot(`S09-${tab.toLowerCase()}-locked`);
    if (tab !== "Ban") { { const p = await page.getByRole("dialog").last().locator(".stage").first().boundingBox(), b = await button("Lihat dari belakang").boundingBox(); check(b.x >= p.x && b.y >= p.y && b.x + b.width <= p.x + p.width && b.y + b.height <= p.y + p.height, `${tab}: the turn button sits on the preview`); } await button("Lihat dari belakang").click(); await page.getByRole("img", { name: /dari belakang/ }).waitFor(); await shot(`S09-${tab.toLowerCase()}-back`); await button("Lihat dari depan").click(); }
    const before = (await save()).coins; await page.getByRole("radio", { name: part }).check({ force: true }); await fits(`${tab} window`); await button("Beli dan pasang").dblclick(); await page.getByRole("status").filter({ hasText: "terpasang" }).waitFor(); await shot(`S09-${tab.toLowerCase()}`); check((await save()).coins === before - price, `${tab} is paid for once, also on a double click`); await close();
  }
  s = await save(); check(s.coins === purse - 6000 && s.cars[0].fit.body === "rack" && s.cars[0].fit.lights === "rally" && s.cars[0].fit.tires === "whitewall" && s.cars[0].fit.suspension === "high" && s.cars[0].fit.glass === "black", "one part per slot stays on the car"); await shot("S07-parts"); await close();
  { const html = await page.getByRole("button", { name: "Toyota Veloz", exact: true }).locator("xpath=..").innerHTML(); check(["body-rack", "lights-rally", "tires-1", "-glass", "translateY(-"].every((x) => html.includes(x)), "the car in the garage wears its parts"); } await shot("S04-parts");
  await patch((s) => { s.coins += 4400; });
  // Garage photo: drawn in the browser, so look at the file itself
  { await button("Foto garasi").click(); const img = page.getByRole("dialog").getByRole("img", { name: /^Foto Garasi/ }); await img.waitFor(); await shot("S26"); await fits("photo window"); const first = await img.getAttribute("src");
    await radio(/Cerita/); await radio(/Malam/); await page.waitForFunction((u) => { const i = document.querySelector("[role=dialog] img"); return i && i.src !== u && !i.className.includes("opacity-60"); }, first);
    const look = await img.evaluate(async (i) => { await i.decode(); const c = document.createElement("canvas"); c.width = 27; c.height = 48; const g = c.getContext("2d"); g.drawImage(i, 0, 0, 27, 48); const d = g.getImageData(0, 0, 27, 48).data, seen = new Set(); for (let k = 0; k < d.length; k += 4) seen.add(`${d[k] >> 4},${d[k + 1] >> 4},${d[k + 2] >> 4}`); return { w: i.naturalWidth, h: i.naturalHeight, colors: seen.size }; });
    check(look.w === 1080 && look.h === 1920 && look.colors > 60, `the photo has its size and a real picture (${look.colors} colors)`); const taken = (await save()).counts.photo_taken ?? 0;
    await button("Jepret").dblclick(); await button("Simpan").waitFor(); check((await save()).counts.photo_taken === taken + 1, "one photo counts once"); await shot("S26-jadi"); const file = page.waitForEvent("download"); await button("Simpan").click(); check(/^garasi-.+\.jpg$/.test((await file).suggestedFilename()), "the photo is saved as a file"); await page.getByText("Foto tersimpan").waitFor(); await close(); }
  // Stories and the room: a step opens, a floor is bought, the last step hands over a wall
  await patch((s) => { s.tmp = { coins: s.coins, counts: s.counts }; s.coins = 10000; s.chains = {}; s.counts = { ...s.counts, job_collected: 3 }; delete s.counts.style_bought; }); const story = page.getByRole("dialog").getByRole("listitem").filter({ hasText: "Garasi Baru" }).first();
  await menu(/Misi/); await tab(/^Berantai/); await shot("S15-berantai"); await fits("stories"); await button("Ambil hadiah Selesaikan 3 pekerjaan").first().click(); await story.getByText("Buka Tata, lalu Ruangan").waitFor(); check((await save()).coins === 10150, "a finished step pays and opens the next"); await close();
  await menu("Tata"); await button("Ruangan").click(); await radio(/Neon Malam/); check(await button("Tamatkan ceritanya").isDisabled(), "a story reward cannot be bought"); await shot("S10-ruangan-hadiah"); await radio(/Papan Kayu/); await radio(/Batik Kawung/); await shot("S10-ruangan"); await fits("room window");
  await button("Beli dan pasang").dblclick(); await page.getByText("Sedang terpasang").waitFor(); s = await save(); check(s.coins === 10150 - 2900 && s.room.floor === "planks" && s.room.wall === "kawung", "a floor and a wall are paid once"); await close(); await button("Batal").click(); await shot("S04-ruangan");
  await patch((s) => { s.chains.start = { step: 3, from: 0 }; s.counts.delivery_done = 2; }); const k0 = (await save()).credits; await menu(/Misi/); await tab(/^Berantai/); await button("Ambil hadiah Antar 2 barang").click(); await page.getByText("Tamat. Papan Perkakas sudah milikmu.").waitFor(); s = await save(); check(s.credits === k0 + 2 && s.styles.includes("tools"), "the last step pays credits and a wall"); await shot("S15-tamat"); await tab(/^Tetap/); await shot("S15-tetap"); await close();
  await patch((s) => { s.coins = s.tmp.coins; s.counts = s.tmp.counts; delete s.tmp; });
  // Deliveries: the car leaves, cannot race, comes back and pays
  await button("Toyota Veloz", true).click(); await button("Antar barang", true).click(); await shot("S25"); await fits("deliveries"); const f0 = (await save()).fuel.amount; await button("Berangkat Antar pizza").click(); await button(/^Toyota Veloz: Antar pizza, sisa/).waitFor(); await page.waitForTimeout(300); await shot("S25-away"); s = await save();
  check(s.trips.length === 1 && s.fuel.amount === f0 - 1 && s.trips[0].endsAt - s.trips[0].startedAt === 285000, "a delivery uses 1 fuel and a tuned engine is quicker");
  await menu("Balapan"); check(await page.getByRole("option", { name: /Toyota Veloz, sedang mengantar/ }).evaluate((o) => o.disabled), "a car on a delivery cannot race"); await close();
  await patch((s) => { s.trips[0].endsAt = Date.now() - 1; }); const c3 = (await save()).coins; await button("Toyota Veloz: ambil bayaran Antar pizza").click(); await page.waitForTimeout(200); s = await save(); check(s.coins === c3 + 70 && s.trips.length === 0, "the car comes back and pays 70 coins");
  // F06 a street race from the map
  await menu("Balapan"); await button(/^Bandara, terbuka di level 10/).click(); check((await page.getByRole("button", { name: /Tantang/ }).count()) === 0, "a closed place can be looked at, not raced"); await shot("S12-locked"); await button(/^Warung Kopi, 0 dari 3/).click(); await shot("S12"); await fits("town map"); const bar = await button("Tutup", true).boundingBox(), high = page.viewportSize().height; check(bar && bar.y > 0 && bar.y < high / 2 && (await page.getByRole("dialog").evaluate((d) => d.scrollTop)) === 0, "the title bar and close button stay in view");
  await button("Tantang Dodi").click(); await page.getByText("Tunggu hijau").waitFor(); await drive(); await page.getByText("Reaksi").waitFor({ timeout: 12000 }); s = await save(); check(s.street.coffee === 1 && s.coins === c3 + 70 + 150, "the first street win pays its prize"); await button("Ganti lawan").click(); await button("Tantang Rina").waitFor(); check(await button("Ulang Dodi").isVisible(), "the next racer opens and the last one offers a rematch"); await shot("S12-won"); await close();
  // Today's missions
  await patch((s) => { s.today = { day: new Date().toISOString().slice(0, 10), counts: Object.fromEntries(["job_collected", "delivery_done", "race_won", "street_won", "perfect_shift", "race_run"].map((e) => [e, 9])), claimed: [] }; }); await menu(/Misi/); await shot("S15-today"); const g0 = (await save()).credits, today = page.getByRole("region", { name: "Misi hari ini" });
  for (let i = 0; i < 3; i++) { await today.getByRole("button", { name: /Ambil hadiah/ }).first().click(); await page.waitForTimeout(120); } check(await today.getByText("3 dari 3").last().isVisible() && (await save()).credits === g0, "three daily missions can be claimed"); await button("Ambil hadiah Bonus tiga misi").click(); await page.waitForTimeout(150); check((await save()).credits === g0 + 1, "all three pay one credit"); await close();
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
  // A new car takes the same parts as the old ones. The save goes back to how it was afterwards.
  { const keep = await save(); await patch((s) => { s.level = 14; s.xp = 9100; s.coins = 60000; }); await menu("Mobil"); await tab("Sport"); await shot("S08-sport"); await button("Beli Lamborghini Countach").click(); await page.getByText("Lamborghini Countach jadi milikmu").first().waitFor();
    await page.getByRole("tab", { name: /Mobilku/ }).click(); await page.getByRole("dialog").getByRole("button", { name: /Countach/ }).first().click(); await button("Bodi", true).click(); await page.getByRole("radio", { name: /Paket Balap/ }).check({ force: true }); await button("Beli dan pasang").click(); await page.getByRole("status").filter({ hasText: "terpasang" }).waitFor(); await shot("S09-countach");
    s = await save(); check(s.cars.some((c) => c.model === "lamborghini-countach-1985" && c.fit.body === "race"), "a new car can be bought and takes a body kit"); await close(); await close(); await close(); await patch((s, a) => { for (const k in s) delete s[k]; Object.assign(s, a); }, keep); await page.getByRole("navigation").waitFor(); }
  const cars = (await save()).cars.length; await menu("Mobil"); await page.getByRole("tab", { name: /Mobilku/ }).click(); await shot("S08-mine"); await page.getByRole("dialog").getByRole("button", { name: /Mini Cooper/ }).first().click(); await button("Jual", true).click(); await button("Jual mobil").click(); await page.getByText("terjual").first().waitFor(); check((await save()).cars.length === cars - 1, "a car can be sold after confirming");
  await menu("Atur"); await page.getByLabel("English").check(); check(await page.getByRole("dialog", { name: "Settings" }).isVisible(), "the language switches"); await page.getByLabel("Indonesia").check(); await shot("S04-settings"); await close(); await page.waitForTimeout(250); await shot("S04");
  await patch((s) => { s.fuel = { amount: 1, at: Date.now() }; s.credits = 3; }); await menu("Balapan"); await tab("Lawan harian"); check(await button("Tantang Bu Sari").isDisabled() && (await button("Latihan").isEnabled()), "an empty tank stops races, not practice"); await shot("S12-dry");
  await button(/Isi penuh/).click(); await page.getByText("Tangki penuh").waitFor(); s = await save(); check(s.credits === 1 && s.fuel.amount === 14, "2 credits fill the tank"); await close();
  await patch((s) => { delete s.fuel; }); await page.getByRole("navigation").waitFor(); await menu("Balapan"); check(await page.getByText("Bensin 14 dari 14").isVisible(), "a save from before fuel still opens"); await close();
  await patch((s) => { s.coins = 0; s.level = 1; s.xp = 0; }); await button("Lapak 1: mulai kerja").click(); check(await button("Cuci kilat, koin kurang").isDisabled(), "a job you cannot afford is off"); await shot("S06-poor"); await close();
  await page.goto(url + (process.env.GUIDE ?? "/how-to-play")); await shot("S24"); await fits("guide");
  check(errors.length === 0, `no console errors ${errors.slice(0, 3).join(" | ").slice(0, 400)}`); await ctx.close();
}
const runs = [["desktop", { viewport: { width: 1440, height: 900 } }], ["phone", devices["iPhone 13"]]];
for (const r of await Promise.allSettled(runs.map((x) => play(...x)))) if (r.status === "rejected") { failed++; console.log("FAIL", String(r.reason).slice(0, 900)); }
await browser.close(); console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
