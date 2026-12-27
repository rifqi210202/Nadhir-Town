// The junkyard: search the scrap heaps for parts, buy a wreck for little, and put the parts on until it is a car again.
// Which wrecks lie there follows from the calendar, like the cars at the dealer.
import * as cat from "./catalog.ts";
import type { OwnedCar, Place, State } from "./engine.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export const YARD = "junkyard";
export const JUNK = { level: 6, /** Free searches a day, and how many more you can pay for. */ free: 5, more: 5, coins: 400, xp: 5, /** A new set of wrecks every so many days. */ days: 3, /** How many wrecks you can work on at once. */ cars: 2, /** What a wreck costs, as a share of the car. */ share: 0.3,
  /** Coins for one spare part, and how many spare ones the owner takes for one you want. */ sell: 80, swap: 2, /** For every part that goes on, and for a finished car. */ fitXp: 5, doneXp: 150 } as const;

export type PartKind = "engine" | "wheel" | "door" | "glass" | "seat" | "light";
export const kinds: { id: PartKind; name: Text; most: number }[] = [
  { id: "engine", name: ["Mesin", "Engine"], most: 2 }, { id: "wheel", name: ["Roda", "Wheels"], most: 4 }, { id: "door", name: ["Pintu", "Doors"], most: 4 },
  { id: "glass", name: ["Kaca", "Glass"], most: 4 }, { id: "seat", name: ["Jok", "Seats"], most: 4 }, { id: "light", name: ["Lampu", "Lights"], most: 4 },
];
export type Count = Partial<Record<PartKind, number>>;
export const isKind = (id: unknown): id is PartKind => kinds.some((k) => k.id === id);

/** What a search can bring. Chances are in percent and shown to the player. Every kind of part is as likely as the others. */
export type Find = { id: string; chance: number; parts?: number; coins?: number; credits?: number; fuel?: number; item?: true };
export const finds: Find[] = [
  { id: "part", chance: 64, parts: 1 }, { id: "parts", chance: 16, parts: 2 }, { id: "coins", chance: 10, coins: 300 }, { id: "fuel", chance: 4, fuel: 3 }, { id: "gem", chance: 3, credits: 1 }, { id: "item", chance: 3, item: true },
];
export type Dug = { id: string; kind?: PartKind; item?: string };
export function dig(seed: number): Dug {
  const r = random(seed), rare = cat.items.filter((i) => i.gift === "yard"); let at = r() * 100;
  const f = finds.find((x) => (at -= x.chance) < 0) ?? finds[0];
  return f.parts ? { id: f.id, kind: kinds[Math.floor(r() * kinds.length)].id } : f.item ? { id: f.id, item: rare[Math.floor(r() * rare.length)].id } : { id: f.id };
}

/** A car that lies in the yard. `need` is what it lacks. */
export type Wreck = { id: string; model: string; price: number; level: number; need: Count };
/** One the player bought. `got` is what is on it by now. */
export type Project = { id: string; model: string; need: Count; got: Count };

/** One cheap wreck, one in between and one that people dream of. */
const DAY = 86_400_000, shelves = [cat.cars.filter((m) => m.price < 3000), cat.cars.filter((m) => m.price >= 3000 && m.price < 17000), cat.cars.filter((m) => m.price >= 17000)];
export const SLOTS = shelves.length;
/** How many parts a car lacks: 5 for the cheapest, 15 for the dearest. */
export const partsFor = (price: number) => Math.min(15, 3 + Math.round(Math.sqrt(price) / 16));
/** Wrecks can be bought two levels before the car is in the shop, but not before the yard opens. */
export const wreckLevel = (model: string) => Math.max(JUNK.level, cat.carModel(model).level - 2);
export function wreckAt(turn: number, slot: number): Wreck {
  // Every shelf is walked through in its own order, so the same car does not come back soon.
  const shelf = shelves[slot], step = [3, 5, 3][slot], m = shelf[(((turn * step + slot) % shelf.length) + shelf.length) % shelf.length], r = random(turn * 31 + slot * 7 + 5), need: Count = {};
  // One of every kind first, in a random order, then more of the same.
  const all = partsFor(m.price), first = kinds.map((k) => ({ k, at: r() })).sort((a, b) => a.at - b.at).slice(0, all).map((x) => x.k); for (const k of first) need[k.id] = 1;
  for (let left = all - first.length; left > 0; ) { const k = kinds[Math.floor(r() * kinds.length)]; if (need[k.id]! < k.most) { need[k.id]!++; left--; } }
  return { id: `${turn}-${slot}`, model: m.id, price: Math.round((m.price * JUNK.share) / 10) * 10, level: wreckLevel(m.id), need };
}
export function yardNow(s: Pick<State, "junk">, now: number) {
  const turn = Math.floor(now / DAY / JUNK.days), wrecks = Array.from({ length: SLOTS }, (_, i) => wreckAt(turn, i));
  return { turn, ends: (turn + 1) * JUNK.days * DAY, wrecks: wrecks.map((w) => ({ ...w, sold: s.junk.taken.includes(w.id) })) };
}

const sum = (c: Count) => Object.values(c).reduce((a, n) => a + n!, 0);
/** How far a car is: parts on it, parts it takes, and from 0 to 1. */
export function progress({ need, got }: Pick<Project, "need" | "got">) { const all = sum(need), on = sum(got); return { on, all, share: on / all, done: on >= all }; }
export const lacks = (p: Pick<Project, "need" | "got">, k: PartKind) => (p.need[k] ?? 0) - (p.got[k] ?? 0);
/** Parts on the rack that none of your wrecks needs. */
export const spares = (s: Pick<State, "junk">): Record<PartKind, number> => Object.fromEntries(kinds.map((k) => [k.id, Math.max(0, (s.junk.parts[k.id] ?? 0) - s.junk.cars.reduce((n, c) => n + lacks(c, k.id), 0))])) as Record<PartKind, number>;
export const spareCount = (s: Pick<State, "junk">) => sum(spares(s));
/** The searches of today: how many are free, how many you can still pay for. */
export function searches(s: Pick<State, "junk">, now: number) {
  const n = s.junk.day === new Date(now).toISOString().slice(0, 10) ? s.junk.n : 0, free = Math.max(0, JUNK.free - n);
  return { n, free, more: JUNK.free + JUNK.more - n - free };
}
/** Something to do there: a free search. */
export const yardCalls = (s: Pick<State, "junk" | "level">, now: number) => s.level >= JUNK.level && searches(s, now).free > 0;

/** Paint that stood in the rain for years. The more is repaired, the more of the color comes back. */
export function faded(paint: string, share: number) {
  const rain = [142, 126, 104], k = 0.5 * (1 - share); return `#${[1, 3, 5].map((i, n) => Math.round(parseInt(paint.slice(i, i + 2), 16) * (1 - k) + rain[n] * k).toString(16).padStart(2, "0")).join("")}`;
}
/** How a wreck looks. None of this can be bought: rust from livery-art.ts, dirty glass and flat tires from car-look.ts. */
export function wreckLook({ model, need, got }: Pick<Project, "model" | "need" | "got">): { model: string; paint: string; fit: cat.Fit } {
  const { share, done } = progress({ need, got }), p = { need, got };
  return { model, paint: faded(cat.carModel(model).paint, share), fit: { livery: done ? "rust-0" : share >= 0.6 ? "rust-1" : share >= 0.3 ? "rust-2" : "rust-3", ...(lacks(p, "glass") > 0 && { glass: "dirt" }), ...(lacks(p, "wheel") > 0 && { suspension: "flat" }) } };
}

export const keeper: cat.Look = { ...cat.DEFAULT_LOOK, skin: "#b9763f", hair: "short", hairColor: "#2a2422", face: "grin", beard: "full", hat: "cap", top: "flannel", bottom: "cargo", shoes: "boots" };
export const KEEPER = "Bang Jupri";
/** Where the wrecks for sale stand, the two places in the workshop corner, and the heaps to search. */
export const SPOTS: [x: number, y: number][] = [[4, 3], [4, 6], [4, 9]], SHOP: [x: number, y: number][] = [[10, 4], [10, 7]];
export const HEAPS: [item: string, x: number, y: number][] = [["heap-a", 5, 0], ["heap-b", 10, 0], ["heap-c", 0, 6]];
const things: [string, number, number][] = [["crane", 0, 0], ...HEAPS, ["tires", 0, 11], ["tires", 1, 12], ["barrel", 8, 12], ["barrel", 0, 12], ["tires", 13, 12]];
/** The yard in the shape of a garage, so the same scene draws it. It is never saved: its floor, fence and heaps are not things a player can have. */
export function yardRoom(s: Pick<State, "junk">, wrecks: (Wreck & { sold: boolean })[]): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: State["items"] } {
  const put = ([x, y]: readonly number[]): Place => ({ x, y, turn: 0 });
  return { name: "RONGSOKAN", lot: 2, avatar: keeper, room: { floor: "dirt" as cat.RoomStyleId<"floor">, wall: "scrap" as cat.RoomStyleId<"wall"> }, items: things.map(([item, x, y], i) => ({ id: `yard-i${i}`, item, place: put([x, y]) })),
    cars: [...wrecks.flatMap((w, i) => (w.sold ? [] : [{ id: w.id, ...wreckLook({ ...w, got: {} }), place: put(SPOTS[i]) }])), ...s.junk.cars.map((c, i) => ({ id: c.id, ...wreckLook(c), place: put(SHOP[i]) }))] };
}
