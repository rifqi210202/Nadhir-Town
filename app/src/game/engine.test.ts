import assert from "node:assert/strict";
import { test } from "node:test";
import * as cat from "./catalog.ts";
import { carPower, conflicts, dayOf, GameError, newGame, run, tank, TUTORIAL_DONE, upgradeSave, type State } from "./engine.ts";
import { course, gearMs, judge } from "./race.ts";

let n = 0; const id = () => `id${++n}`, T = Date.UTC(2026, 0, 10, 12);
const game = (patch: Partial<State> = {}): State => ({ ...newGame("tester", id), tutorial: TUTORIAL_DONE, ...patch });
const refuses = (code: string, f: () => unknown) => assert.throws(f, (e) => e instanceof GameError && e.code === code);
const bay = (s: State) => s.items[0].id;
const rinse = cat.job("rinse");

test("a job costs coins, pays once, and a repeated click changes nothing", () => {
  const s0 = game(), input = { id: "r1", job: "rinse", bay: bay(s0) };
  let s = run(s0, "startJob", input, T).state;
  assert.equal(s.coins, s0.coins - rinse.cost);
  assert.deepEqual(run(s, "startJob", input, T).state, s);
  refuses("not_ready", () => run(s, "collect", { run: "r1" }, T + rinse.ms - 1));
  s = run(s, "collect", { run: "r1" }, T + rinse.ms).state;
  assert.equal(s.coins, s0.coins - rinse.cost + rinse.coins); assert.equal(s.xp, rinse.xp);
  assert.deepEqual(run(s, "collect", { run: "r1" }, T + rinse.ms).state, s);
  assert.equal(s0.runs.length, 0, "the original state is never changed");
});
test("spoiled work pays nothing and frees the bay", () => {
  const s0 = game(), s = run(s0, "startJob", { id: "r", job: "rinse", bay: bay(s0) }, T).state, late = s.runs[0].expiresAt;
  const out = run(s, "collect", { run: "r" }, late);
  assert.equal(out.reward, undefined); assert.equal(out.state.coins, s.coins); assert.equal(out.state.runs.length, 0);
});
test("one job per bay, workers are limited, level and money are checked", () => {
  let s = game({ coins: 99999 }); const first = bay(s);
  for (const x of ["b2", "b3"]) s = run(s, "buyItem", { id: x, item: "bay" }, T).state;
  s = run(s, "startJob", { id: "1", job: "oil", bay: first }, T).state;
  refuses("bay_busy", () => run(s, "startJob", { id: "2", job: "oil", bay: first }, T));
  s = run(s, "startJob", { id: "2", job: "oil", bay: s.items.at(-2)!.id }, T).state;
  s.items.at(-1)!.place ??= { x: 0, y: 0, turn: 0 };
  refuses("workers", () => run(s, "startJob", { id: "3", job: "oil", bay: s.items.at(-1)!.id }, T));
  const fresh = game(); refuses("level", () => run(fresh, "startJob", { id: "x", job: "tune", bay: bay(fresh) }, T));
  refuses("coins", () => run(game({ coins: 5 }), "buyItem", { id: "x", item: "cone" }, T));
});
test("rushing costs credits only while the job runs", () => {
  const s0 = game(); let s = run(s0, "startJob", { id: "r", job: "oil", bay: bay(s0) }, T).state;
  s = run(s, "finishNow", { run: "r" }, T + 5).state; assert.equal(s.credits, s0.credits - cat.RUSH_CREDITS);
  assert.equal(run(s, "finishNow", { run: "r" }, T + 6).state.credits, s.credits);
  assert.ok(run(s, "collect", { run: "r" }, T + 6).reward);
});
test("levels pay their reward, also when two come at once", () => {
  const s = game({ xp: cat.xpFor(3) - rinse.xp, runs: [{ id: "r", job: "rinse", bay: "b", startedAt: T, endsAt: T, expiresAt: T + 1, coins: 0, xp: rinse.xp }] });
  const out = run(s, "collect", { run: "r" }, T);
  assert.deepEqual(out.reward?.levels, [2, 3]); assert.equal(out.state.level, 3); assert.equal(out.state.coins, s.coins + cat.levelReward(2).coins + cat.levelReward(3).coins);
});
test("cars: buying charges once, a full lot sends it to storage, the last car stays", () => {
  let s = game({ coins: 99999, level: 5 });
  s = run(s, "buyCar", { id: "c", model: "vw-beetle-1967" }, T).state; assert.equal(run(s, "buyCar", { id: "c", model: "vw-beetle-1967" }, T).state.coins, s.coins);
  for (let i = 0; i < 20; i++) s = run(s, "buyCar", { id: `c${i}`, model: "vw-beetle-1967" }, T).state;
  assert.equal(s.cars.at(-1)!.place, null); assert.equal(conflicts(s).size, 0);
  assert.equal(run(s, "sellCar", { car: "c" }, T).reward?.coins, 450);
  const one = game(); refuses("last_car", () => run(one, "sellCar", { car: one.cars[0].id }, T));
});
test("layout: no overlap, nothing outside, swaps in one save, a busy bay cannot be stored", () => {
  const s = game(), [b, box, tires] = s.items, car = s.cars[0], at = (x: number, y: number) => ({ x, y, turn: 0 as const });
  refuses("layout", () => run(s, "saveLayout", { places: { [car.id]: at(0, 0) } }, T));
  refuses("layout", () => run(s, "saveLayout", { places: { [car.id]: at(8, 5) } }, T));
  refuses("layout", () => run(s, "saveLayout", { places: { [car.id]: at(1.5, 5) } }, T));
  assert.deepEqual(run(s, "saveLayout", { places: { [box.id]: tires.place, [tires.id]: box.place } }, T).state.items[1].place, tires.place);
  const busy = run(s, "startJob", { id: "r", job: "oil", bay: b.id }, T).state;
  refuses("busy", () => run(busy, "saveLayout", { places: { [b.id]: null } }, T)); refuses("busy", () => run(busy, "sellItem", { item: b.id }, T));
});
test("expanding is one step at a time and a repeat is free", () => {
  const s0 = game({ coins: 99999, level: 9 }), s = run(s0, "expand", { to: 1 }, T).state;
  assert.equal(s.coins, 99999 - cat.lots[1].price); assert.equal(run(s, "expand", { to: 1 }, T).state.coins, s.coins); refuses("max", () => run(s, "expand", { to: 3 }, T));
});
const perfectRun = (seed: number, power: number) => {
  const c = course(seed); let t = c.green + 120; const launch = t;
  return { launch, shifts: c.shiftAt.map((at, g) => (t += ((at - 0.15) / 0.85) * gearMs(power, g + 1))) };
};
test("race: a clean run beats every rival it can reach, a false start loses", () => {
  for (const r of cat.rivals) for (let seed = 1; seed < 60; seed++) {
    const power = cat.carModel(r.car).power, v = judge(seed, power, { power, skill: r.skill }, perfectRun(seed, power));
    assert.ok(v.won && v.perfect === 3, `${r.id} ${seed} ${v.score} ${v.rivalScore}`);
  }
  assert.equal(judge(1, 200, { power: 200, skill: 0 }, { launch: course(1).green - 1, shifts: [] }).won, false);
});
test("race: pays at most ten times a day per rival, practice pays nothing, results count once", () => {
  let s = game(); const car = s.cars[0].id, power = cat.carModel(s.cars[0].model).power;
  const race = (st: State, id: string, practice = false, now = T) => run(run({ ...st, fuel: { amount: 9, at: now } }, "openRace", { id, car, rival: "sari", practice, seed: 7 }, now).state, "finishRace", { id, inputs: perfectRun(7, power) }, now);
  assert.equal(race(s, "p", true).reward, undefined);
  for (let i = 0; i < 10; i++) { const o = race(s, `r${i}`); assert.equal(o.reward?.coins, cat.RACE.coins); s = o.state; }
  assert.equal(race(s, "x").capped, true); assert.ok(race(s, "y", false, T + 86_400_000).reward);
  refuses("race", () => run(s, "finishRace", { id: "r9", inputs: perfectRun(7, power) }, T));
  const open = run(s, "openRace", { id: "bad", car, rival: "sari", practice: false, seed: 7 }, T).state;
  refuses("race", () => run(open, "finishRace", { id: "bad", inputs: { launch: 9999, shifts: [1, 2, 3] } }, T)); refuses("race", () => run(open, "finishRace", { id: "bad", inputs: { launch: 9999, shifts: [] } }, T));
});
test("missions and daily bonus pay once, the streak breaks after a missed day", () => {
  let s = game({ counts: { job_collected: 1 } }); const c = s.coins;
  s = run(s, "claimMission", { mission: "first-pay" }, T).state; assert.equal(s.coins, c + 150); refuses("claimed", () => run(s, "claimMission", { mission: "first-pay" }, T)); refuses("not_ready", () => run(s, "claimMission", { mission: "winner" }, T));
  s = run(s, "claimDaily", {}, T).state; refuses("claimed", () => run(s, "claimDaily", {}, T + 1000));
  s = run(s, "claimDaily", {}, T + 86_400_000).state; assert.equal(s.daily.streak, 2);
  assert.equal(run(s, "claimDaily", {}, T + 3 * 86_400_000).state.daily.streak, 1); assert.equal(dayOf(T), "2026-01-10");
});
test("the tutorial can be finished from a new game with no spare money", () => {
  let s = { ...newGame("Budi", id), coins: 10, credits: 0 }; const car = s.cars[0].id, b = s.items[0].id;
  s = run(s, "startJob", { id: "r", job: "rinse", bay: b }, T).state; s = run(s, "collect", { run: "r" }, T + cat.TUTORIAL_JOB_MS).state;
  s = run(s, "paint", { car, hex: "#123456", with: "coins" }, T).state; s = run(s, "openRace", { id: "q", car, rival: "sari", practice: true, seed: 3 }, T).state;
  s = run(s, "finishRace", { id: "q", inputs: { launch: 0, shifts: [] } }, T).state; s = run(s, "claimMission", { mission: "first-pay" }, T).state;
  assert.equal(s.tutorial, TUTORIAL_DONE);
});
test("rims are paid once per car, swap for free, and are locked by level", () => {
  const s0 = game({ coins: 5000 }), car = s0.cars[0].id, star = cat.rim("star");
  let s = run(s0, "fitRim", { car, rim: "star" }, T).state; assert.equal(s.coins, 5000 - star.price); assert.equal(s.cars[0].rim, "star");
  assert.equal(run(s, "fitRim", { car, rim: "star" }, T).state.coins, s.coins, "a repeated click is free");
  s = run(s, "fitRim", { car, rim: "standard" }, T).state; assert.equal(s.cars[0].rim, undefined);
  s = run(s, "fitRim", { car, rim: "star" }, T).state; assert.equal(s.coins, 5000 - star.price); assert.equal(s.counts.rim_bought, 1);
  refuses("level", () => run(s, "fitRim", { car, rim: "split" }, T)); refuses("coins", () => run({ ...s, coins: 0, level: 9 }, "fitRim", { car, rim: "split" }, T));
});
test("engine stages come in order, cost coins, add power and raise the sale price", () => {
  let s = game({ coins: 99999, level: 9 }); const car = s.cars[0].id, model = s.cars[0].model;
  refuses("engine_max", () => run(s, "upgradeEngine", { car, to: 2 }, T)); refuses("level", () => run({ ...s, level: 1, cars: [{ ...s.cars[0], engine: 1 }] }, "upgradeEngine", { car, to: 2 }, T));
  let paid = 0;
  for (let to = 1; to <= cat.engine.length; to++) { const c = s.coins, p = carPower(s.cars[0]); s = run(s, "upgradeEngine", { car, to }, T).state; paid += c - s.coins; assert.equal(c - s.coins, cat.enginePrice(model, to)); assert.ok(carPower(s.cars[0]) > p); assert.deepEqual(run(s, "upgradeEngine", { car, to }, T).state, s); }
  refuses("engine_max", () => run(s, "upgradeEngine", { car, to: 6 }, T));
  s.cars.push({ id: "spare", model, paint: "#ffffff", place: null }); assert.equal(run(s, "sellCar", { car }, T).reward?.coins, Math.floor((cat.carModel(model).price + paid) / 2));
});
test("fuel: races use it, practice does not, it refills by the clock and never past the cap", () => {
  let s = game(); const car = s.cars[0].id, cap = cat.fuelCap(1), open = (st: State, id: string, now = T, practice = false) => run(st, "openRace", { id, car, rival: "sari", practice, seed: 7 }, now).state;
  assert.equal(tank(open(s, "p", T, true), T).amount, cap);
  s = open(s, "a"); assert.equal(tank(s, T).amount, cap - 2); assert.equal(tank(open(s, "a"), T).amount, cap - 2, "the same race is charged once");
  assert.equal(tank(s, T + cat.FUEL.every - 1).amount, cap - 2); assert.equal(tank(s, T + cat.FUEL.every).amount, cap - 1); assert.equal(tank(s, T + 1e9).amount, cap); assert.equal(tank(s, T - 1e9).amount, cap - 2, "a clock set back takes nothing");
  // Half a unit of waiting is kept when more fuel is spent.
  const half = open(s, "b", T + cat.FUEL.every * 1.5); assert.equal(tank(half, T + cat.FUEL.every * 1.5).amount, cap - 3); assert.equal(tank(half, T + cat.FUEL.every * 2).amount, cap - 2);
  for (const id of ["c", "d", "e", "f"]) s = open(s, id); refuses("fuel", () => open(s, "g"));
  const full = run(s, "refuel", {}, T).state; assert.equal(tank(full, T).amount, cap); assert.equal(full.credits, s.credits - 2); assert.equal(run(full, "refuel", {}, T).state.credits, full.credits, "a full tank costs nothing");
  s.xp = 95; const up = run({ ...s, race: null, runs: [{ id: "r", job: "rinse", bay: bay(s), startedAt: T, endsAt: T, expiresAt: T + 1, coins: 1, xp: 8 }] }, "collect", { run: "r" }, T).state; assert.equal(up.level, 2); assert.equal(tank(up, T).amount, cat.fuelCap(2), "a new level fills the tank");
});
test("a save from before fuel existed opens with a full tank and keeps everything else", () => {
  const { fuel: _, ...old } = game({ coins: 777, level: 4 }), s = upgradeSave(structuredClone(old) as State, T);
  assert.equal(tank(s, T).amount, cat.fuelCap(4)); assert.equal(s.coins, 777); assert.equal(carPower(s.cars[0]), cat.carModel(s.cars[0].model).power);
});
