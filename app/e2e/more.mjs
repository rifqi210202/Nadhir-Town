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

  check(errors.length === 0, `no console errors in the features ${errors.slice(0, 3).join(" | ").slice(0, 400)}`); await ctx.close();
}
