import assert from "node:assert/strict";
import { test } from "node:test";
import { ARISAN, arisanCall, canDraw, ME, potOf } from "./arisan.ts";
import { newGame, run as step, TUTORIAL_DONE, type State } from "./engine.ts";
import { contacts } from "./kopdar.ts";
import { allGoods, chorePay, cornerCalls, cornerOf, hotOf, KIOSK, opensAt, shelfNow } from "./kiosk.ts";
import { firstName, goodName, nameIds, nameOf, NAMES, ownsShop, shopIds, tidy } from "./names.ts";
import { readBackup, makeBackup } from "./save.ts";
import { breakNow, breakOn, nextBreak, payFor, styles, touringCall } from "./touring.ts";
import { startOf } from "./travel.ts";

const T = Date.UTC(2026, 5, 10, 3), MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
let made = 0;
const rich = (): State => ({ ...newGame("Tester", () => `id${made++}`), tutorial: TUTORIAL_DONE, level: 30, coins: 200_000, credits: 50, land: [{ id: "wash", spot: 0, ready: T - 1 }] as State["land"] });
type Act = Parameters<typeof step>[1];
const run = (s: State, a: string, i: object, now = T) => { const { state, ...outcome } = step(s, a as Act, i as never, now); return { state, outcome }; };
const fails = (f: () => unknown, code: string) => assert.throws(f, (e: Error & { code?: string }) => e.code === code || e.message === code);

test("a business gets a new name for gems, and its first one back for nothing", () => {
  let s = rich(); s = run(s, "renameShop", { id: "wash", name: "  Kilap   Jaya " }).state;
  assert.equal(s.names.wash, "Kilap Jaya"); assert.equal(s.credits, 50 - NAMES.gems); assert.deepEqual(nameOf(s, "wash"), ["Kilap Jaya", "Kilap Jaya"]);
  assert.equal(run(s, "renameShop", { id: "wash", name: "Kilap Jaya" }).state.credits, s.credits, "the same name again costs nothing");
  const back = run(s, "renameShop", { id: "wash", name: "" }).state; assert.equal(back.credits, s.credits); assert.deepEqual(nameOf(back, "wash"), firstName("wash"));
  for (const name of ["ab", "x".repeat(21), "<b>hai</b>", "...", "a\u200bbc"]) fails(() => run(s, "renameShop", { id: "wash", name }), "biz_name");
  fails(() => run({ ...s, credits: 0 }, "renameShop", { id: "wash", name: "Baru Lagi" }), "credits");
  assert.throws(() => run(s, "renameShop", { id: "bus", name: "Bukan Punyaku" }), "not mine yet"); assert.ok(goodName(tidy(" Pak Budi & Co. ")));
});
test("every business has goods and jobs with names in two languages, and nothing sells at a loss", () => {
  assert.equal(nameIds.length, shopIds.length + 1);
  for (const id of shopIds) { const { goods, chores } = cornerOf(id); assert.ok(goods.length >= 4 && chores.length >= 3, id); for (const g of goods) assert.ok(g.name.every(Boolean) && g.price > g.cost, `${id} ${g.id}`); for (const c of chores) { assert.ok(c.name.every(Boolean)); assert.ok(chorePay(id, c).coins > 0); } assert.ok(goods.some((g) => g.id === hotOf(id, T))); }
  assert.equal(new Set(allGoods.map((x) => `${x.shop} ${x.good.id}`)).size, allGoods.length);
});
test("a shelf sells by itself, the same however often you look", () => {
  let s = rich(); const [g] = cornerOf("wash").goods; assert.ok(ownsShop(s, "wash", T)); const before = s.coins;
  s = run(s, "fillShelf", { shop: "wash", good: g.id }).state; assert.equal(before - s.coins, g.cost * KIOSK.box); assert.equal(shelfNow(s, "wash", T).stock[g.id], KIOSK.box);
  let steps = s; for (let k = 1; k <= 60; k++) steps = run(steps, "takeTill", { shop: "wash" }, T + k * 24 * MIN).state;
  const once = run(s, "takeTill", { shop: "wash" }, T + 60 * 24 * MIN).state; assert.equal(steps.coins, once.coins); assert.ok(once.coins > s.coins); assert.deepEqual(steps.kiosk.wash!.stock, once.kiosk.wash!.stock);
  const end = run(s, "takeTill", { shop: "wash" }, T + 30 * DAY).state; assert.ok(end.coins >= before, "sold out, and no loss"); assert.equal(shelfNow(end, "wash", T + 30 * DAY).sold, KIOSK.box);
  assert.ok(opensAt("wash", cornerOf("wash").goods.length - 1) > 0); fails(() => run(s, "fillShelf", { shop: "wash", good: cornerOf("wash").goods.at(-1)!.id }), "shelf_full");
});
test("small jobs: one at a time, each once a day, and a busy shop after", () => {
  let s = rich(); const [a, b] = cornerOf("wash").chores; s = run(s, "startChore", { shop: "wash", id: a.id }).state; fails(() => run(s, "startChore", { shop: "wash", id: b.id }), "chore_busy");
  const at = T + a.min * MIN; assert.ok(cornerCalls(s, "wash", at)); const out = run(s, "endChore", { shop: "wash", id: a.id }, at); assert.deepEqual([out.outcome.reward!.coins, out.outcome.reward!.xp], [chorePay("wash", a).coins, chorePay("wash", a).xp]);
  s = out.state; assert.ok(shelfNow(s, "wash", at).buzz[1] === at + KIOSK.buzzFor); assert.equal(run(s, "endChore", { shop: "wash", id: a.id }, at).state.coins, s.coins, "a double click pays once"); assert.throws(() => run(s, "startChore", { shop: "wash", id: a.id }, at));
  assert.ok(run(s, "startChore", { shop: "wash", id: a.id }, at + DAY).state.kiosk.wash!.job);
});
test("the arisan: everybody is drawn once, and nobody pays twice", () => {
  let s = rich(), now = T; const g = arisanCall(s, now)!; assert.ok(g); s = run(s, "answerArisan", { n: g.n, yes: true }, now).state; assert.equal(arisanCall(s, now), null);
  const start = s.coins, known = contacts(s).length; let mine = 0, extra = 0;
  for (let k = 0; k < ARISAN.people; k++) { const i = { n: g.n, round: k }, out = run(s, "drawArisan", i, now), a = out.outcome.arisan!; assert.equal(a.end, k === ARISAN.people - 1); if (a.winner === ME) mine++; extra += a.gift?.coins ?? 0; const twice = run(out.state, "drawArisan", i, now); assert.equal(twice.state.coins, out.state.coins); if (!a.end) { assert.ok(!canDraw(out.state.arisan.group!, now)); fails(() => run(out.state, "drawArisan", { n: g.n, round: k + 1 }, now), "arisan_wait"); } s = out.state; now += DAY; }
  assert.equal(mine, 1); assert.equal(s.coins - start, potOf(g) - g.dues * ARISAN.people + extra); assert.ok(s.coins > start); assert.equal(s.arisan.group, null); assert.equal(s.arisan.done, 1); assert.ok(contacts(s).length > known);
  const no = run(rich(), "answerArisan", { n: g.n, yes: false }).state; assert.equal(no.arisan.group, null); assert.equal(arisanCall(no, T), null); assert.equal(no.coins, 200_000);
});
test("a road trip needs a long holiday, and ends with coins, a stamp and friends", () => {
  assert.equal(breakNow(T), null); assert.equal(touringCall(rich(), T), null); const b = nextBreak(T), now = startOf(b.from) + HOUR; assert.ok(b.days >= 3 && breakOn(b.from)!.to === b.to);
  for (const x of styles) assert.ok(payFor(x.id, 1).coins > payFor(x.id, 1).cost);
  let s = rich(); const call = touringCall(s, now)!, car = s.cars[0]; assert.ok(call && call.town.place !== "city"); const yes = { key: call.key, yes: { id: "trip-1", car: car.id, style: "easy" } }, p = payFor("easy", s.level);
  s = run(s, "answerTouring", yes, now).state; assert.equal(s.coins, 200_000 - p.cost); assert.equal(touringCall(s, now), null); assert.equal(run(s, "answerTouring", yes, now).state.coins, s.coins);
  const out = run(s, "collectDelivery", { trip: "trip-1" }, now + 2 * HOUR); assert.ok(out.outcome.convoy!.stamp); assert.equal(out.outcome.reward!.coins, p.coins); assert.deepEqual(out.state.touring.book, [call.town.place]);
  const no = run(rich(), "answerTouring", { key: call.key }, now).state; assert.equal(no.trips.length, 0); assert.equal(touringCall(no, now), null);
});
test("names, shelves, the arisan and a road trip survive a backup, and nonsense is refused", () => {
  let s = rich(); const b = nextBreak(T), now = startOf(b.from) + HOUR, call = touringCall(s, now)!, [g] = cornerOf("wash").goods;
  s = run(s, "renameShop", { id: "garage", name: "Bengkel Pak De" }, now).state; s = run(s, "fillShelf", { shop: "wash", good: g.id }, now).state; const jar = arisanCall(s, now); if (jar) s = run(s, "answerArisan", { n: jar.n, yes: true }, now).state; s = run(s, "answerTouring", { key: call.key, yes: { id: "t", car: s.cars[0].id, style: "food" } }, now).state;
  const again = (x: State) => readBackup(makeBackup(x, now), now), back = again(s); assert.ok(back && "state" in back, JSON.stringify(back).slice(0, 200)); const r = (back as { state: State }).state; assert.deepEqual([r.names, r.kiosk, r.arisan, r.touring, r.trips], [s.names, s.kiosk, s.arisan, s.touring, s.trips]);
  const refused = (x: Partial<State>) => { const y = again({ ...s, ...x }); assert.ok(!y || !("state" in y), JSON.stringify(x)); };
  refused({ names: { wash: "<b>" } as State["names"] }); refused({ names: { nowhere: "Apa Saja" } as unknown as State["names"] }); refused({ arisan: { ...s.arisan, seed: -1 } }); refused({ touring: { ...s.touring, book: ["mars"] as never } });
});
