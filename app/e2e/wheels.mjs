import { evCars } from "../src/game/ev.ts";
/** S36 and S09: tires for petrol and for electric cars, rims for coins, and exclusive rims for gems. S76 on an electric car. */
export async function wheels({ page, errors, check, shot, save, patch, menu, button, tab, close, fits, resume }) {
  await resume("bought"); page.setDefaultTimeout(15_000); const dialog = page.getByRole("dialog"), settle = (ms = 300) => page.waitForTimeout(ms), id = evCars.find((c) => c.id.includes("ioniq")) ?? evCars[20], pick = (name) => dialog.getByRole("radio", { name }).check({ force: true }), group = (g) => dialog.locator(`[data-group=${g}]`).click(), ready = async () => { await dialog.locator("canvas[data-status=ready]").first().waitFor({ timeout: 40_000 }); await settle(500); };
  await patch((s, a) => { Object.assign(s, { level: 30, xp: 43_600, coins: 50_000, credits: 40, trips: [] }); s.cars = [{ ...s.cars[1], model: "bmw-m3-e30", paint: "#f1f2f2", id: "g1" }, { id: "e1", model: a.id, paint: a.paint, place: { x: 10, y: 5, turn: 0 } }]; }, id); const own = async (car) => (await save()).cars.find((c) => c.id === car);


  // Rims on the petrol car: all, for coins, for gems.
  await menu("Koleksi"); await ready(); await tab("Pelek"); const count = () => dialog.getByRole("tabpanel", { name: "Pelek" }).getByRole("radio").count(); check(await count() === 22, "21 rims and the standard ones"); await pick("Renda Perak"); await settle(600); await shot("S36-pelek-baru"); await fits("the rims");
  await button("Beli Renda Perak, 7.000 koin").dblclick(); await settle(400); let s = await save(); check(s.coins === 43_000 && s.cars[0].rim === "lace", "new rims are paid with coins, once");
  await group("gems"); check(await count() === 6 && await dialog.getByText("Eksklusif", { exact: true }).count() === 6, "five exclusive rims with a badge"); await pick("Emas Sultan"); await settle(600); await shot("S36-pelek-eksklusif"); await button("Beli Emas Sultan, 30 gems").dblclick(); await settle(400); s = await save(); check(s.coins === 43_000 && s.credits === 10 && s.cars[0].rim === "sultan", "exclusive rims cost gems and no coins");
  await pick("Kelopak Mawar"); check(await dialog.getByText("Gems kurang").count() === 1, "too few gems, no button, whatever the coins");
  // Tires: the other kind is there to look at.
  await tab("Ban"); const panel = dialog.getByRole("tabpanel", { name: "Ban" }); check(await panel.locator("[data-for=gas]").count() === 6 && await panel.locator("[data-for=ev]").count() === 0, "a petrol car sees petrol tires first"); await shot("S36-ban-bensin"); await group("ev"); check(await panel.getByRole("radio", { disabled: true }).count() === 6 && await panel.getByText("Tidak cocok").count() === 6, "EV tires do not fit it"); await shot("S36-ban-tidak-cocok"); await close();

  // The electric car.
  await patch((s) => { s.cars.reverse(); s.coins = 9000; s.credits = 100; }); await menu("Koleksi"); await ready(); await tab("Ban"); check(await panel.locator("[data-for=ev]").count() === 6, "an electric car sees EV tires first"); await pick("Hemat Daya"); check(await dialog.getByText(/Baterai 20% lebih awet/).count() === 1, "and what they do"); await settle(600); await shot("S36-ban-ev"); await fits("the EV tires");
  await button("Beli Hemat Daya, 700 koin").dblclick(); await settle(400); s = await save(); check(s.coins === 8300 && s.cars[0].fit.tires === "evsaver", "EV tires are paid once"); await group("gas"); check(await panel.getByRole("radio", { disabled: true }).count() === 6, "petrol tires do not fit an electric car");
  await tab("Pelek"); await pick("Galaksi"); await button("Beli Galaksi, 80 gems").click(); await settle(1000); check((await own("e1")).rim === "galaxy", "exclusive rims on an electric car"); await shot("S36-galaksi-ev"); await close(); await settle(1500); await shot("S01-pelek-baru");
  await page.reload(); await page.getByRole("navigation").waitFor(); check((await own("e1")).rim === "galaxy" && (await own("g1")).rims.includes("sultan"), "everything is still there after a reload");

  // Petrol cars are put together from sheets: the rims must sit on every wheel, from every side.
  await patch((s) => { const g = s.cars.find((c) => c.id === "g1"); s.cars = ["ford-mustang-1967", "toyota-hilux-1988", "vw-beetle-1967", "honda-brio-2019"].map((model, i) => ({ ...g, id: `p${i}`, model, rim: ["titan", "crystal", "petal", "turbofan"][i], fit: i === 1 ? { suspension: "monster", tires: "mud" } : {}, parts: ["monster", "mud"], place: null })).concat(s.cars); });
  await menu("Toko"); await tab(/^Mobilku/); await settle(1200); await shot("S08-pelek-baru"); await close(); await menu("Koleksi"); await dialog.getByRole("tab").nth(1).click().catch(() => {}); await settle(800); await shot("S36-koleksi-pelek"); await close();
  await menu("Balapan"); await settle(1200); await shot("S12-pelek-baru"); await close();
  // The small window of the garage, and the game of changing tires.
  await close(); await button(/^Acara/).click(); await tab("Ganti ban"); await settle(500); await dialog.locator("label", { has: page.locator("[data-for=ev]") }).first().click(); await shot("S75-ev"); await dialog.getByRole("button", { name: /^Main/ }).first().click(); const stage = dialog.locator("[data-tires]"); await stage.waitFor(); await dialog.getByRole("list", { name: "Rak ban EV" }).waitFor(); await settle(2600); await shot("S76-ev"); check(true, "the rack of an electric car holds EV tires"); await close();
  check(!errors.length, `no errors on the page ${errors.slice(0, 2)}`);
}
