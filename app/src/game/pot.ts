// Coin races: four drivers put in the same number of coins and race a knockout, a semifinal and a final. The winner takes the whole pot.
// Nothing is drawn by lot: who wins depends on driving. The rivals bring cars matched to yours, so what counts is the entry you can afford.
import * as cat from "./catalog.ts";
import { challengers, nearest, paints, type Challenger } from "./dare.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

/** `perDay` keeps a bad day from emptying a garage, and a good one from filling it. */
export const POT = { drivers: 4, perDay: 3 } as const;
/** `skill` is that of the first rival and of the one in the final. `place` is a town of the story, for the background. */
export type Table = { /** For electric cars only. */ ev?: true; id: string; name: Text; place: "tea" | "bridge" | "light" | "ships" | "circuit"; level: number; entry: number; skill: [number, number]; xp: number; mood: Text; color: [string, string] };
export const tables: Table[] = [
  { id: "tea", name: ["Patungan Puncak", "Puncak Pot"], place: "tea", level: 3, entry: 100, skill: [0.48, 0.6], xp: 35, mood: ["Lawannya santai", "Easygoing rivals"], color: ["#8fe08a", "#23803a"] },
  { id: "bridge", name: ["Patungan Bandung", "Bandung Pot"], place: "bridge", level: 8, entry: 300, skill: [0.57, 0.69], xp: 50, mood: ["Lawannya lumayan", "Decent rivals"], color: ["#6fd3e6", "#1d7fa3"] },
  { id: "light", name: ["Patungan Belitung", "Belitung Pot"], place: "light", level: 14, entry: 800, skill: [0.65, 0.77], xp: 65, mood: ["Lawannya jago", "Good rivals"], color: ["#ffd23f", "#b87400"] },
  { id: "ships", name: ["Patungan Makassar", "Makassar Pot"], place: "ships", level: 24, entry: 2000, skill: [0.72, 0.84], xp: 85, mood: ["Lawannya sangat jago", "Very good rivals"], color: ["#d9a7f2", "#7a35a8"] },
  { id: "circuit", name: ["Patungan Pontianak", "Pontianak Pot"], place: "circuit", level: 36, entry: 4000, skill: [0.78, 0.9], xp: 110, mood: ["Lawannya juara semua", "Champions only"], color: ["#ff8a5c", "#b52a1c"] },
];
/** The same five for electric cars. */
export const evTables: Table[] = tables.map((x) => ({ ...x, ev: true, id: cat.EV + x.id, name: [`${x.name[0]} Listrik`, `Electric ${x.name[1]}`] }));
export const tablesFor = (ev: boolean) => (ev ? evTables : tables);
const everyTable = [...tables, ...evTables];
export const table = (id: string): Table => { const x = everyTable.find((y) => y.id === id); if (!x) throw new Error(`Unknown pot: ${id}`); return x; };
export const potOf = (x: Table) => x.entry * POT.drivers;

/** Which knockout this is: the table, the day, and how many were entered before on that day. */
export type Spot = { table: string; day: number; n: number };
/** `stage` is 0 before the semifinal is won and 1 after it. `run` is a race that was started and has no result yet. */
export type OpenPot = Spot & { stage: 0 | 1; run: { id: string; car: string; seed: number; power: number; again: boolean } | null };
export type Pot = { day: number; used: number; open: OpenPot | null };
export const NO_POT: Pot = { day: 0, used: 0, open: null };
export const dayNumber = (now: number) => Math.floor(now / 86_400_000);
/** How many were entered today. The clock can go back, and then the later day still counts. */
export const usedOn = (s: Pick<State, "pot">, now: number) => (s.pot.day >= dayNumber(now) ? s.pot.used : 0);
export const nextSpot = (s: Pick<State, "pot">, id: string, now: number): Spot => ({ table: id, day: Math.max(s.pot.day, dayNumber(now)), n: usedOn(s, now) });

const seedOf = (x: Spot, k: number) => x.day * 211 + x.n * 37 + everyTable.findIndex((y) => y.id === x.table) * 1009 + k * 7717 + 5;
/** The three others: your rival in the semifinal, and the pair of the other one with the winner first. */
export function field(x: Spot): { first: Challenger; last: Challenger; out: Challenger } {
  const r = random(seedOf(x, 0)), [first, last, out] = challengers.map((c) => [r(), c] as const).sort((a, b) => a[0] - b[0]).map((y) => y[1]); return { first, last, out };
}
/** Who takes the pot when you do not. In the final that is your rival, before it one of the two who are left. */
export const takerOf = (x: Spot, stage: 0 | 1) => { const f = field(x); return stage || random(seedOf(x, 1))() < 0.65 ? f.last : f.first; };

/** The id of a race says everything about it, and the power of the car it was matched to. */
export const potId = (x: Spot, stage: number, power: number) => `pot:${x.table}:${x.day}:${x.n}:${stage}:${power}`;
export type PotRace = { spot: Spot; table: Table; stage: 0 | 1; person: Challenger; rival: Omit<cat.Rival, "level"> };
const made = new Map<string, PotRace>();
export function potRace(id: string): PotRace | null {
  const old = made.get(id); if (old) return old;
  const [mark, x, ...rest] = id.split(":"), t = mark === "pot" && everyTable.find((y) => y.id === x), [day, n, stage, power] = rest.map(Number); if (!t || rest.length !== 4 || ![day, n].every((v) => Number.isSafeInteger(v) && v >= 0) || (stage !== 0 && stage !== 1) || !(power > 0)) return null;
  const spot = { table: t.id, day, n }, r = random(seedOf(spot, 2 + stage)), below = (k: number) => Math.floor(r() * k), want = power * (stage ? 1.03 : 0.97), off = (y: { power: number }) => Math.abs(y.power - want), person = field(spot)[stage ? "last" : "first"];
  // Of each car the engine that gets closest, and then one of the four closest cars.
  const best = nearest(!!t.ev, want), near = best.slice(0, 4).filter((y) => off(y) <= Math.max(12, off(best[0]))), ride = near[below(near.length)];
  const race: PotRace = { spot, table: t, stage, person, rival: { id, name: person.name, car: ride.car, paint: paints[below(paints.length)], skill: t.skill[stage], ...(ride.engine && { engine: ride.engine }), rim: cat.rims[below(cat.rims.length)].id } };
  made.set(id, race); return race;
}
