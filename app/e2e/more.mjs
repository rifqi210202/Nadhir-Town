// Features that do not need the long game: each starts from a garage of its own.
export async function more(url, { ctx, page, errors, check, shot, save, patch, menu, button, tab, close, fits, drive, radio }) {
  const settle = (ms = 250) => page.waitForTimeout(ms), dialog = page.getByRole("dialog");
  await page.goto(url); await page.getByRole("link", { name: "Buka garasi" }).click(); await page.getByLabel("Nama pemain").fill("Penguji"); await button("Buka garasi").click(); await button("Lewati").click(); await dialog.waitFor(); await button(/Ambil 100 koin/).click(); await dialog.waitFor({ state: "detached" });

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

  check(errors.length === 0, `no console errors in the features ${errors.slice(0, 3).join(" | ").slice(0, 400)}`); await ctx.close();
}
