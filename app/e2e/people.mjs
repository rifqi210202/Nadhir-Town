// The people around the garage, and everything that comes back every week. Starts from a garage of its own.
export async function people({ url, ctx, page, errors, check, shot, save, patch, menu, button, tab, close, fits, radio }) {
  const settle = (ms = 250) => page.waitForTimeout(ms), dialog = page.getByRole("dialog"), toast = (text) => page.getByText(text).first().waitFor(); let s;
  await page.goto(url); await page.getByRole("link", { name: "Buka garasi" }).click(); await page.getByLabel("Nama pemain").fill("Penguji"); await button("Buka garasi").click(); await button("Lewati").click(); await dialog.waitFor(); await button(/Ambil 100 koin/).click(); await dialog.waitFor({ state: "detached" });

  // S28 employees: hire one, give them a job, and see them at work
  await patch((s) => { s.level = 6; s.xp = 1500; s.coins = 8000; s.crew = { dewi: 39 }; }); await button("Lapak 1: mulai kerja").click(); check(await dialog.getByRole("radio", { name: /Mbak Dewi/ }).isChecked(), "an employee who is free is picked first"); await fits("jobs"); await shot("S06-karyawan");
  await tab(/^Karyawan/); check(await button("Bang Rojali, koin kurang").count() === 0 && (await dialog.getByText("Level 8").isVisible()), "employees open level by level"); await shot("S28"); await fits("employees"); await button("Ajak Mas Agus").dblclick(); await toast("Mas Agus bergabung"); s = await save(); check(s.coins === 6500 && s.crew.agus === 0, "a double click hires once"); await dialog.getByText("0 dari 10 pekerjaan").waitFor();
  await tab(/^Pekerjaan/); await radio(/Mas Agus/); await button("Mulai Poles bodi").click(); await button(/Lapak 1: Poles bodi, sisa/).waitFor(); s = await save(); check(s.runs[0].crew === "agus" && s.runs[0].endsAt - s.runs[0].startedAt === 54 * 60000, "Agus polishes 10% faster"); await settle(400); await shot("S04-karyawan"); await button(/Lapak 1: Poles bodi, sisa/).click(); await dialog.getByText("yang mengerjakan").waitFor(); await shot("S06-agus"); await close();
  await patch((s) => { s.runs = [{ ...s.runs[0], crew: "dewi", endsAt: Date.now() - 1000 }]; }); await button(/ambil bayaran Poles bodi/).click(); await settle(300); s = await save(); check(s.crew.dewi === 40 && !s.runs.length, "a finished job counts for the one who did it");
  await button("Lapak 1: mulai kerja").click(); await tab(/^Karyawan/); check(await dialog.getByRole("img", { name: "2 dari 3 bintang" }).isVisible() && (await dialog.getByRole("listitem").filter({ hasText: "Mbak Dewi" }).getByText("Bayaran +20%").isVisible()), "after 40 jobs there are two stars and better pay"); await close();

  check(errors.length === 0, `no console errors around the people ${errors.slice(0, 3).join(" | ").slice(0, 400)}`); await ctx.close();
}
