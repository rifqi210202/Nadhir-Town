// The tire change: loosen the bolts, pull the wheel off, take the right tire from the rack, and tighten the bolts crosswise. The clock runs.
// Every press goes through `press`, so the window only draws. What a stop pays is decided in engine.ts.
import type { State } from "./engine.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
/** `perDay` stops a day pay coins, after that it is for the record only. `slip` is the time a mistake costs. `fastest` is the least time one press can take, in ms. */
export const TIRES = { perDay: 5, slip: 1000, fastest: 60 } as const;
export type Tread = "dry" | "rain" | "mud";
export const treads: { id: Tread; name: Text; /** What the sign says. */ call: Text }[] = [
  { id: "dry", name: ["Ban kering", "Dry tire"], call: ["Kering", "Dry"] },
  { id: "rain", name: ["Ban hujan", "Rain tire"], call: ["Hujan", "Rain"] },
  { id: "mud", name: ["Ban lumpur", "Mud tire"], call: ["Lumpur", "Mud"] },
];
/** `times` are the seconds for gold, silver and bronze. `pay` is for gold, silver, bronze and for just finishing. `shuffle` mixes the rack again at every wheel. */
export type TireClass = { id: string; name: Text; note: Text; level: number; wheels: 2 | 4; bolts: 4 | 5; shuffle: boolean; times: [number, number, number]; pay: [number, number, number, number]; xp: [number, number, number, number]; gems: number; color: [string, string] };
export const tireClasses: TireClass[] = [
  { id: "shop", name: ["Bengkel", "Workshop"], note: ["Dua roda, empat baut. Cocok untuk belajar.", "Two wheels, four bolts. Good for learning."], level: 2, wheels: 2, bolts: 4, shuffle: false, times: [12, 18, 27], pay: [120, 80, 50, 20], xp: [12, 9, 6, 3], gems: 1, color: ["#8fe08a", "#23803a"] },
  { id: "race", name: ["Balapan", "Race"], note: ["Keempat roda, empat baut.", "All four wheels, four bolts."], level: 8, wheels: 4, bolts: 4, shuffle: false, times: [23, 32, 46], pay: [250, 170, 110, 40], xp: [22, 16, 11, 5], gems: 2, color: ["#7cc4ff", "#1557a3"] },
  { id: "champion", name: ["Juara", "Champion"], note: ["Keempat roda, lima baut, dan rak bannya diacak di setiap roda.", "All four wheels, five bolts, and the rack is mixed at every wheel."], level: 18, wheels: 4, bolts: 5, shuffle: true, times: [27, 37, 52], pay: [400, 270, 170, 60], xp: [32, 24, 16, 7], gems: 3, color: ["#ff9a5c", "#b52a1c"] },
];
export const tireClass = (id: string): TireClass => { const x = tireClasses.find((c) => c.id === id); if (!x) throw new Error(`Unknown tire class: ${id}`); return x; };

/** Which tire the sign asks for, and how the rack is filled at every wheel. */
export function planOf(c: TireClass, seed: number): { call: Tread; racks: Tread[][] } {
  const r = random(seed), mix = () => { const list = treads.map((x) => x.id); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const call = treads[Math.floor(r() * treads.length)].id, first = mix(); return { call, racks: Array.from({ length: c.wheels }, (_, i) => (i && c.shuffle ? mix() : first)) };
}
/** Crosswise, as in a real workshop: never two neighbors one after the other. Bolts count clockwise from the top. */
export const crosswise = (bolts: number) => (bolts === 4 ? [0, 2, 1, 3] : [0, 2, 4, 1, 3]);

export type Step = "loosen" | "pull" | "fit" | "tighten" | "done";
/** `on` says for every bolt whether it is in. `next` counts the bolts that are tight again. */
export type Stop = { wheel: number; step: Step; on: boolean[]; next: number; slips: number };
export const newStop = (c: TireClass): Stop => ({ wheel: 0, step: "loosen", on: Array.from({ length: c.bolts }, () => true), next: 0, slips: 0 });
export type Hand = { bolt: number } | { pull: true } | { tire: Tread };
/** The bolt that comes next, or null when it does not matter. */
export const nextBolt = (c: TireClass, s: Stop) => (s.step === "tighten" ? crosswise(c.bolts)[s.next] : null);
/** One press. "none" is a press that means nothing here, "slip" is a mistake. */
export function press(c: TireClass, call: Tread, s: Stop, hand: Hand): { stop: Stop; did: "ok" | "slip" | "none" } {
  const none = { stop: s, did: "none" } as const, slip = { stop: { ...s, slips: s.slips + 1 }, did: "slip" } as const, ok = (x: Partial<Stop>) => ({ stop: { ...s, ...x }, did: "ok" }) as const;
  if ("pull" in hand) return s.step === "pull" ? ok({ step: "fit" }) : none;
  if ("tire" in hand) return s.step !== "fit" ? none : hand.tire === call ? ok({ step: "tighten", next: 0 }) : slip;
  if (!(hand.bolt in s.on)) return none; const on = s.on.map((x, i) => (i === hand.bolt ? s.step === "tighten" : x));
  if (s.step === "loosen") return s.on[hand.bolt] ? ok({ on, step: on.some(Boolean) ? "loosen" : "pull" }) : none;
  if (s.step !== "tighten" || s.on[hand.bolt]) return none; if (hand.bolt !== nextBolt(c, s)) return slip;
  return !on.every(Boolean) ? ok({ on, next: s.next + 1 }) : s.wheel + 1 < c.wheels ? ok({ on, next: 0, step: "loosen", wheel: s.wheel + 1 }) : ok({ on, next: s.next + 1, step: "done" });
}
/** How many presses a stop without mistakes takes. */
export const pressesOf = (c: TireClass) => c.wheels * (2 * c.bolts + 2);

export type TireResult = { cls: string; /** With the time for mistakes, in ms. */ total: number; /** 0 is gold, 1 silver, 2 bronze, 3 no medal. */ medal: number; record: boolean; /** The first gold in this class. */ first: boolean; paid: boolean };
export type Tires = { day: string; used: number; last: string; /** The best time of every class, in ms. */ best: Record<string, number>; /** The classes with a gold medal. */ gold: string[] };
export const NO_TIRES: Tires = { day: "", used: 0, last: "", best: {}, gold: [] };
export const totalOf = (ms: number, slips: number) => Math.round(ms) + slips * TIRES.slip;
/** The seconds are shown with one decimal, cut off and not rounded, and the medal goes by what is shown. */
export const medalOf = (c: TireClass, total: number) => { const i = c.times.findIndex((x) => Math.floor(total / 100) <= x * 10); return i < 0 ? 3 : i; };
/** A higher level pays more. */
export const tirePay = (c: TireClass, medal: number, level: number) => ({ coins: Math.round((c.pay[medal] * (1 + 0.04 * (level - 1))) / 5) * 5, xp: c.xp[medal] });
/** How many stops still pay today. */
export const tiresLeft = (s: Pick<State, "tires">, day: string) => TIRES.perDay - (s.tires.day === day ? s.tires.used : 0);
