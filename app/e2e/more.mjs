// Features that do not need the long game: each starts from a garage of its own.
export async function more({ url, ctx, page, errors, check, shot, save, patch, menu, button, tab, close, fits, drive, radio }) {
  const settle = (ms = 250) => page.waitForTimeout(ms), dialog = page.getByRole("dialog");
  // Counts what the page asks of the sound card, since nobody can listen here
  await page.addInitScript(() => { const Real = window.AudioContext, heard = (window.heard = { made: 0, notes: 0, all: [] }); window.AudioContext = class extends Real { constructor() { super(); heard.made++; heard.all.push(this); } createOscillator() { heard.notes++; return super.createOscillator(); } }; });
  await page.goto(url); await page.getByRole("link", { name: "Buka garasi" }).click(); await page.getByLabel("Nama pemain").fill("Penguji"); check((await page.evaluate(() => window.heard.made)) === 0, "no sound before the garage opens"); await button("Buka garasi").click(); await button("Lewati").click(); await dialog.waitFor(); await button(/Ambil 100 koin/).click(); await dialog.waitFor({ state: "detached" });

  // S20 the mystery box: one free, then credits, and never twice for a double click
  await patch((s) => { s.credits = 7; s.box = { day: "", last: "" }; }); await button("Kotak kejutan, satu gratis").click(); await shot("S20"); await fits("mystery box"); const odds = await dialog.getByRole("region", { name: "Isi dan peluangnya" }).getByRole("listitem").allInnerTexts();
  check(odds.reduce((a, x) => a + Number(x.match(/(\d+)%/)[1]), 0) === 100, "the chances are shown and add up to 100%");
  await button("Buka gratis").dblclick(); await button(/^Buka lagi/).waitFor(); let s = await save(); check(s.counts.box_opened === 1 && s.credits >= 7, "the first box of the day is free, and a double click opens one"); await shot("S20-hadiah");
  await settle(600); const had = s.credits; await button(/^Buka lagi/).click(); await settle(1200); s = await save(); check(s.counts.box_opened === 2 && [had - 3, had - 2, had + 2].includes(s.credits), "the next box costs 3 credits"); await close();
  await patch((s) => { s.credits = 2; }); await button("Kotak kejutan", true).click(); check(await button("Kredit kurang").isDisabled(), "without credits there is no second box"); await close();
  await menu("Tata"); await button("Tambah").click(); check((await dialog.getByText("Piala emas").count()) === 0, "box items are not for sale"); await close(); await button("Batal").click();

  // S21 the map adventure: drive, pick a road, beat the one who blocks it, and take the souvenir home
  await patch((s) => { s.level = 1; s.xp = 0; s.trail = { season: -1, picks: [] }; }); await button("Petualangan, terbuka di level 2").click(); check((await button(/^Jalan:/).count()) === 0, "the adventure is closed at level 1"); await close();
  await patch((s) => { s.level = 4; s.xp = 600; s.fuel = { amount: 40, at: Date.now() }; }); await button("Petualangan").click(); await dialog.getByText(/Peta berganti dalam/).waitFor(); await fits("adventure"); await shot("S21");
  const steps = async () => (await save()).trail.picks.length, drive1 = async (i = 0) => { const n = await steps(); await button(/^Jalan:/).nth(i).click(); await page.waitForFunction((n) => JSON.parse(localStorage.getItem("garage-save-v1")).trail.picks.length > n, n); await settle(650); };
  const before = (await save()).coins; await button(/^Jalan:/).dblclick(); await settle(700); check((await steps()) === 1 && (await save()).coins > before, "one step on the map, also with a double click");
  await drive1(); await dialog.getByText("Persimpangan: pilih jalanmu").waitFor(); check((await button(/^Jalan:/).count()) === 2, "a fork gives two roads"); await shot("S21-simpang"); await dialog.locator("button.absolute").nth(1).click(); await settle(700); check((await save()).trail.picks[2] === 1, "a stop on the map itself can be clicked");
  await patch((s) => { s.trail.picks = Array(29).fill(0); s.fuel = { amount: 40, at: Date.now() }; }); await button("Petualangan").click(); await dialog.getByText("Jalan dihadang!").waitFor(); await settle(500); await shot("S21-bos"); await button(/^Tantang:/).first().click(); await fits("boss"); await button("Balapan", true).click(); await drive(); await dialog.getByRole("heading", { name: "Hasil" }).waitFor();
  await dialog.getByText(/Petualangan tamat!/).waitFor(); await shot("S21-hadiah"); s = await save(); check(s.trail.picks.length === 30 && s.items.some((i) => ["surf", "tent", "cart"].includes(i.item)), "beating the last boss gives the souvenir"); await button("Lanjut jalan").click(); await dialog.getByText("Petualangan tamat").waitFor(); await close();

  // Land: one plot to start with, the next one for sale beside it, bought at its sign
  await patch((s) => { s.lot = 0; s.level = 1; s.xp = 0; s.coins = 5000; for (const x of [...s.cars, ...s.items]) if (x.item !== "bay" && !x.model) x.place = null; }); await button("Lahan dijual, terbuka di level 3").click(); check(await button("Butuh level 3").isDisabled(), "land above your level cannot be bought"); await close();
  await patch((s) => { s.level = 3; s.xp = 300; }); await settle(400); await shot("S04-lahan"); await button("Lahan dijual, 2.000 koin").click(); await fits("land window"); await shot("S10-lahan"); await button("Beli lahan ini").dblclick(); await page.getByText("Lahan ini milikmu").first().waitFor(); s = await save(); check(s.lot === 1 && s.coins === 3000, "the sign sells one plot, also with a double click");
  await button("Lahan dijual, terbuka di level 5").waitFor(); await settle(700); await shot("S04-lahan-2"); check(await page.evaluate(() => { const r = [...document.querySelectorAll("button")].find((b) => b.ariaLabel?.startsWith("Lahan dijual")).getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button")?.ariaLabel?.startsWith("Lahan dijual"); }), "nothing covers the sign");

  // S10 the biggest garage, full of things: it still fits, moves smoothly, and can be photographed
  await patch((s) => { s.lot = 3; s.level = 11; s.xp = 5500; s.coins = 45000; }); await menu("Tata"); await button("Tambah").click(); await tab("Lahan"); await dialog.getByText("+144 petak").waitFor(); await button("Beli lahan ini").click(); await page.getByText("Lahan ini milikmu").first().waitFor(); check((await save()).lot === 4 && (await save()).coins === 0, "the garage grows past 16 x 16"); await button("Batal").click(); await shot("S04-20");
  await patch((s) => {
    const cars = ["toyota-supra-1994", "nissan-skyline-r34", "mazda-rx7-1993", "porsche-911-1973", "ferrari-f40-1987", "bmw-m3-e30", "ford-mustang-1967", "vw-kombi-1965"], colors = ["#a63a2b", "#2b6a8c", "#e8a317", "#3f7d4e", "#c0c4c8", "#6b3f7a", "#24292b", "#d98880"]; s.lot = 7; s.level = 22; s.xp = 23100; s.coins = 90000;
    s.cars = Array.from({ length: 24 }, (_, i) => ({ ...s.cars[0], id: `c${i}`, model: cars[i % 8], paint: colors[(i * 3) % 8], place: { x: 8 + (i % 4) * 6, y: 2 + Math.floor(i / 4) * 5, turn: 0 } }));
    s.items = [...Array.from({ length: 5 }, (_, i) => ({ id: `b${i}`, item: "bay", place: { x: 1, y: 2 + i * 6, turn: 0 } })), ...["plant", "tires", "toolbox", "drinks", "pump", "trophy", "arcade", "gumball", "surf"].flatMap((item, i) => [0, 1].map((k) => ({ id: `${item}${k}`, item, place: { x: 8 + i * 2 + k * 3 - k * 2, y: 31 * k, turn: 0 } })))];
  });
  await settle(600); await shot("S04-32"); const frames = await page.evaluate(() => new Promise((done) => { const t0 = performance.now(); let n = 0; const tick = () => (++n < 30 ? requestAnimationFrame(tick) : done((performance.now() - t0) / n)); requestAnimationFrame(tick); })); check(frames < 120, `the full 32 x 32 garage draws in ${Math.round(frames)} ms a frame`);
  await button("Lihat semua").click(); await settle(); await shot("S04-32-semua"); await menu("Tata"); await settle(400); await shot("S10-32"); await button("Tambah").click(); await tab("Lahan"); check(await dialog.getByText("Semua lahan sudah milikmu").isVisible(), "32 x 32 is the end"); await close(); await button("Batal").click();
  await button("Foto garasi").click(); await dialog.getByRole("img", { name: /^Foto Garasi/ }).waitFor({ timeout: 15000 }); await settle(500); await shot("S26-32"); await close();

  // Sound: plays after a click, stops when asked, and remembers the choice
  const notes = () => page.evaluate(() => window.heard.notes), running = () => page.evaluate(() => window.heard.all.some((c) => c.state === "running"));
  await page.waitForFunction(() => window.heard.all.some((c) => c.state === "running")); const n0 = await notes(); await settle(2700);   // a bar takes 2.3 seconds and is planned in one go
  { const more = (await notes()) - n0, made = await page.evaluate(() => window.heard.made); check(more > 5 && made === 1, `the music plays by itself, from one source (${more} notes, ${made})`); }
  await menu("Atur"); await dialog.getByLabel("Musik").uncheck(); await settle(400); const n1 = await notes(); await settle(2700); check((await notes()) === n1, "the music can be turned off"); await shot("S23-suara"); await dialog.getByLabel("Efek suara").focus(); await close(); check((await notes()) === n1, "keys alone make no sound"); await menu("Atur"); check((await notes()) > n1, "a click still ticks"); await close();
  await button("Matikan suara").click(); await settle(300); check(!(await running()), "the speaker button turns everything off"); await page.reload(); await button("Nyalakan suara").waitFor(); check((await page.evaluate(() => window.heard.made)) === 0, "and it stays off after a reload"); await button("Nyalakan suara").click(); await page.waitForFunction(() => window.heard.all.some((c) => c.state === "running")); await shot("S04-suara");

  // S24 what is new
  await menu("Atur"); await dialog.getByRole("link", { name: "Riwayat versi" }).click(); await page.getByRole("heading", { name: "Riwayat versi" }).waitFor(); check((await page.getByRole("listitem").filter({ has: page.getByRole("heading") }).count()) >= 6, "the version history opens from Settings"); await fits("version history"); await shot("S24-versi");

  check(errors.length === 0, `no console errors in the features ${errors.slice(0, 3).join(" | ").slice(0, 400)}`); await ctx.close();
}
