// The dyno: your car stands on rollers, you hold the gas until its engine is past its best, and a sheet shows its power.
// How a pull goes follows from the car and from how long the gas was held, so that one number is all the engine needs.
import type { State } from "./engine.ts";
import { gasMotor } from "./ice.ts";
import { hum, motors, type Motor } from "./motors.ts";

type Text = readonly [string, string];
/** `perDay` good tests pay coins. `green` is where to let go, as a share of the highest revs, and `limit` is how long an engine stands the limiter, in ticks. */
export const DYNO = { level: 5, hz: 60, perDay: 3, coins: 90, perLevel: 12, xp: [8, 16, 26], from: 0.2, least: 0.5, green: [0.925, 0.985], limit: 70, most: 1200 } as const;
/** Powers that are worth a prize the first time a car of yours shows them. Add new ones only at the end. */
export const marks: { hp: number; name: Text; coins: number; credits: number }[] = [
  { hp: 200, name: ["Lincah", "Lively"], coins: 400, credits: 0 }, { hp: 300, name: ["Kencang", "Quick"], coins: 800, credits: 0 }, { hp: 400, name: ["Bertenaga", "Strong"], coins: 1500, credits: 1 }, { hp: 500, name: ["Buas", "Wild"], coins: 2500, credits: 1 },
  { hp: 650, name: ["Monster", "Monster"], coins: 4000, credits: 2 }, { hp: 800, name: ["Supercar", "Supercar"], coins: 7000, credits: 3 }, { hp: 950, name: ["Penjinak badai", "Storm tamer"], coins: 12000, credits: 5 },
];

const plain: Motor = { cylinders: 4, red: 6500, pipe: 200, rough: 0.2 };
export const motorOf = (model: string) => motors[model] ?? gasMotor(model) ?? (model.startsWith("ev-") ? hum : plain);
/** How hard the engine pulls at a share of its highest revs, as a number without a unit. A turbo wakes up late, a diesel pulls low, and a rotary likes it high. */
function pull(m: Motor, u: number) {
  const best = m.kind === "diesel" ? 0.48 : m.kind === "v8" ? 0.58 : m.kind === "rotary" ? 0.72 : 0.66, low = m.kind === "v8" || m.kind === "diesel" ? 0.85 : 0.68, high = m.kind === "diesel" ? 0.62 : m.kind === "rotary" ? 0.42 : 0.5;
  const base = Math.exp(-(((u - best) / (u < best ? low : high)) ** 2)); return m.turbo ? base * (0.52 + 0.48 / (1 + Math.exp((0.37 - u) / 0.045))) : base;
}
type Shape = { /** Where the power is highest, as a share of the revs. */ peak: number; best: number; mean: number };
const known = new Map<string, Shape>();
export function shapeOf(model: string): Shape {
  const had = known.get(model); if (had) return had; const m = motorOf(model), x: Shape = { peak: 0, best: 0, mean: 0 }; let n = 0;
  for (let u = DYNO.from; u <= 1.0001; u += 0.005) { const p = pull(m, u) * u; if (p > x.best) { x.best = p; x.peak = u; } x.mean += pull(m, u); n++; } x.mean /= n; known.set(model, x); return x;
}
/** The power at these revs. Its top is exactly the power of the car. */
export const hpAt = (model: string, power: number, u: number) => (power * pull(motorOf(model), u) * u) / shapeOf(model).best;
export const rpmOf = (model: string, u: number) => Math.round((motorOf(model).red * u) / 10) * 10;
/** Torque in newton meters follows from power and revs. */
export const nmAt = (model: string, power: number, u: number) => (hpAt(model, power, u) * 7023.5) / (motorOf(model).red * u);
export type Pull = { tick: number; u: number; /** The highest power so far. */ hp: number; at: number; /** How long it has been at the limiter. */ hot: number; done: boolean };
export const newPull = (): Pull => ({ tick: 0, u: DYNO.from, hp: 0, at: DYNO.from, hot: 0, done: false });
/** One sixtieth of a second with the gas down. A pull takes five to eight seconds, the strong ones are over sooner. */
export function pullStep(model: string, power: number, p: Pull) {
  if (p.done) return; const s = shapeOf(model), seconds = 7.4 - 2.4 * Math.min(1, power / 1000); p.tick++;
  p.u += ((1 - DYNO.from) / seconds / DYNO.hz) * (pull(motorOf(model), p.u) / s.mean); if (p.u >= 1) { p.u = 0.97; p.hot++; } else if (p.hot) p.hot++;
  const hp = hpAt(model, power, p.u); if (hp > p.hp) { p.hp = hp; p.at = p.u; } if (p.hot >= DYNO.limit) p.done = true;
}
export function pullOf(model: string, power: number, held: number) { const p = newPull(); for (let i = 0; i < held && !p.done; i++) pullStep(model, power, p); return p; }
export type Verdict = "short" | "early" | "soon" | "clean" | "late" | "hot";
/** 3 stars in the green box, 2 on either side of it, and 1 when it hit the limiter or never got to its best. */
export function judgePull(model: string, p: Pull): { stars: 0 | 1 | 2 | 3; how: Verdict } {
  const [a, b] = DYNO.green; return p.hot ? { stars: 1, how: "hot" } : p.u < DYNO.least ? { stars: 0, how: "short" } : p.u < shapeOf(model).peak ? { stars: 1, how: "early" } : p.u < a ? { stars: 2, how: "soon" } : p.u <= b ? { stars: 3, how: "clean" } : { stars: 2, how: "late" };
}

/** The last test of a car. `was` is the one before with another engine, so the two can be compared. */
export type Sheet = { hp: number; nm: number; stage: number; stars: number; was?: { hp: number; stage: number } };
export type Dyno = { n: number; day: string; used: number; /** How many marks are paid. */ marks: number; /** The highest power ever measured, and in what. */ top: number; topCar: string; /** The best stars per car. */ perfect: number; models: string[]; sheets: Record<string, Sheet> };
export const NO_DYNO: Dyno = { n: 0, day: "", used: 0, marks: 0, top: 0, topCar: "", perfect: 0, models: [], sheets: {} };
export type DynoResult = { car: string; model: string; power: number; held: number; hp: number; nm: number; rpm: number; stars: 1 | 2 | 3; how: Verdict; stage: number; was?: Sheet["was"]; /** Coins for a good test, a few times a day. */ paid: boolean; /** The marks that were reached with this test. */ marks: number[]; /** Stronger than any car of yours before. */ record: boolean };
export const dynoLeft = (s: Pick<State, "dyno">, day: string) => (s.dyno.day === day ? Math.max(0, DYNO.perDay - s.dyno.used) : DYNO.perDay);
export const dynoCoins = (level: number, stars: number) => Math.round((DYNO.coins + level * DYNO.perLevel) * (stars === 3 ? 1.5 : 1));
/** The highest torque up to these revs. */
export function nmTop(model: string, power: number, to: number) { let best = 0; for (let u = DYNO.from; u <= to; u += 0.01) best = Math.max(best, nmAt(model, power, u)); return best; }

const count = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0, plainObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const isStage = (x: unknown) => typeof x === "number" && x >= 0 && x <= 20;
export const isDyno = (x: unknown): x is Dyno => plainObject(x) && [x.n, x.used, x.marks, x.top, x.perfect].every(count) && (x.used as number) <= DYNO.perDay && (x.marks as number) <= marks.length && typeof x.day === "string" && typeof x.topCar === "string" && (!x.topCar || !!motors[x.topCar]) && Array.isArray(x.models) && new Set(x.models).size === x.models.length && x.models.every((m) => typeof m === "string" && !!motors[m])
  && plainObject(x.sheets) && Object.values(x.sheets).every((v) => plainObject(v) && count(v.hp) && count(v.nm) && isStage(v.stage) && [1, 2, 3].includes(v.stars as number) && (v.was === undefined || (plainObject(v.was) && count(v.was.hp) && isStage(v.was.stage))));
