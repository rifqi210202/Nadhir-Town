// The game on the phones people have: the screens of an iQOO 15R and of a small Android, upright and on their side. Nothing may be cramped.
const SIZES = [[360, 786], [786, 360], [786, 304], [360, 640], [640, 360], [412, 915], [915, 412]];
export const android = async ({ kind, page, check, shot, patch, menu, button, close, resume }) => {
  if (kind !== "phone") return;
  const settle = (ms) => page.waitForTimeout(ms), dialog = page.getByRole("dialog"), wide = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  /** The words of every button or link of the screen that lies outside it or under something else. */
  const hidden = (of) => page.evaluate((of) => [...document.querySelectorAll(of)].filter((b) => { const r = b.getBoundingClientRect(); if (!r.width) return false; const x = r.x + r.width / 2, y = r.y + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true; const at = document.elementFromPoint(x, y); return !b.contains(at); }).map((b) => b.getAttribute("aria-label") || b.textContent), of);
  const room = () => page.evaluate(() => document.querySelector("[role=dialog] [data-room]").clientHeight / innerHeight);
  await resume("bought"); await patch((s) => { s.level = 30; s.xp = 43600; s.coins = 900000; s.credits = 50; s.loft = { size: 1, spots: {}, room: { floor: "checker", wall: "brick" } }; });
  for (const [w, h] of SIZES) {
    const size = `${w}x${h}`, side = w > h; await page.setViewportSize({ width: w, height: h }); await settle(700); await shot(`S04-android-${size}`);
    // Round tools, the menu and the zoom: all in the screen, none under another. What the player has in the garage may lie behind them.
    const lost = await hidden("main > button, main nav button, main [data-tool], main [role=group][aria-label=Perbesaran] button"); check(await wide() && !lost.length, `${size}: every button of the garage can be pressed${lost.length ? `, not ${lost.slice(0, 4).join(", ")}` : ""}`);
    await button(/^Peta kunjungan/).first().click(); await settle(500); await shot(`S54-android-${size}`); const map = await page.getByTestId("map-view").boundingBox(); check(await wide() && map.height > h * 0.5, `${size}: the map fills the window, ${Math.round((map.height / h) * 100)}% of the height`);
    if (side) { await button("Perkecil peta").click(); await settle(200); check(await page.getByTestId("town").evaluate((e) => e.offsetWidth >= 440), `${size}: the smallest map can still be read`); }
    await close();
    await menu("Toko"); await settle(400); await shot(`S08-android-${size}`); const part = await room(), cut = await hidden("[role=dialog] article:first-of-type button"); check(await wide() && part > 0.6 && !cut.length, `${size}: the shop leaves ${Math.round(part * 100)}% of the height for the cars, and the first price is in view`);
    // The arrow says that there is more, and goes at the end.
    check(await dialog.locator("[data-below=true]").count() === 1, `${size}: an arrow shows that the shop goes on`); await dialog.locator("[data-room]").first().evaluate((e) => { e.scrollTop = e.scrollHeight; }); await settle(300); check(await dialog.locator("[data-below=true]").count() === 0, `${size}: and is gone at the end`); await close();
  }
  await page.setViewportSize({ width: 786, height: 360 }); await settle(400); await button("Toyota Veloz", true).first().click(); await settle(400); await shot("S07-android"); const paint = await dialog.getByRole("button", { name: "Cat", exact: true }).boundingBox(), seen = await dialog.locator(".stage").first().boundingBox(); check(paint.y + paint.height < 360 && paint.x > seen.x + seen.width, "on its side the car stands beside its buttons"); await close();
};
