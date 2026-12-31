// Drag races over a real distance: 500 meters, 750, 1 kilometer and on, against one car. Two buttons: the gas, which also shifts, and the nitro.
// Everything runs in small fixed steps, so the engine drives a race again from the moments something was pressed. The rival follows the same rules as you.
import * as cat from "./catalog.ts";
import { challengers, evRides, paints, rides, type Challenger } from "./dare.ts";
import { evCars } from "./ev.ts";
import { gasCars } from "./ice.ts";
import { driveOf } from "./drift.ts";
import type { State } from "./engine.ts";
import { biteHalf, course, NO_HELP, random, rpmAt, startFor, type Call, type Help, type Start } from "./race.ts";
import type { PlaceId } from "./story.ts";

export type Drive = "front" | "rear" | "all";
/** `coins` is what the last of the three rivals pays the first time, `bottles` how often you can use nitro, `town` what stands behind the track. */
export type Strip = { /** For electric cars only. */ ev?: true; id: string; meters: number; level: number; coins: number; gems: number; xp: number; bottles: number; town: PlaceId | "home" };
/** Add only at the end, and never change an id: they are in the saves. */
export const strips: Strip[] = [
  { id: "d500", meters: 500, level: 3, coins: 600, gems: 1, xp: 40, bottles: 1, town: "home" },
  { id: "d750", meters: 750, level: 4, coins: 800, gems: 1, xp: 50, bottles: 1, town: "bay" },
  { id: "d1000", meters: 1000, level: 6, coins: 1000, gems: 2, xp: 60, bottles: 2, town: "city" },
  { id: "d1250", meters: 1250, level: 8, coins: 1300, gems: 2, xp: 70, bottles: 2, town: "gate" },
  { id: "d1500", meters: 1500, level: 10, coins: 1600, gems: 2, xp: 80, bottles: 3, town: "bridge" },
  { id: "d1750", meters: 1750, level: 13, coins: 1900, gems: 3, xp: 90, bottles: 3, town: "volcano" },
  { id: "d2000", meters: 2000, level: 16, coins: 2300, gems: 3, xp: 100, bottles: 4, town: "circuit" },
];
/** The same distances for electric cars: other rivals, and records of their own. */
export const evStrips: Strip[] = strips.map((x) => ({ ...x, ev: true, id: cat.EV + x.id }));
export const stripsFor = (ev: boolean) => (ev ? evStrips : strips);
const everyStrip = [...strips, ...evStrips];
export const strip = (id: string): Strip => { const x = everyStrip.find((y) => y.id === id); if (!x) throw new Error(`Unknown strip: ${id}`); return x; };
/** `slow` is how good the rival's car is next to yours, as a share of the time it needs. `share` is the part of the prize. */
export const rungs = [{ skill: 0.3, slow: 1.02, share: 0.5 }, { skill: 0.62, slow: 1.005, share: 0.75 }, { skill: 0.78, slow: 1, share: 1 }] as const;
/** Every rival pays in full once. After that a win pays `again` of it, `perDay` times a day. `after` is how many seconds you may still drive when the rival is home. */
export const STRIP = { hz: 60, level: 3, perDay: 5, again: 0.35, xpLost: 0.3, tight: 0.15, after: 8, trophy: "dragtrophy" } as const;

export type Machine = { power: number; /** km/h */ top: number; drive: Drive };
/** Where each gear ends, as a share of the top speed. The last one leaves room for the nitro. */
const GEARS = [0.22, 0.37, 0.53, 0.7, 0.86, 1.16], GRIP: Record<Drive, number> = { front: 6.8, rear: 7.6, all: 8.8 };
export const LINE = 0.935, HALF = 0.035, LAST = GEARS.length, NITRO = 132;
export const perfectHalf = (h: Help) => HALF * (1 + h.shift);
export const GAS = 0, LIFT = 1, BOOST = 2;
/** One car on the track. `s` is meters, `v` meters a second, `rest` ticks without power after a shift, `boost` ticks of nitro left, `end` the finish in ticks. */
export type Run = { tick: number; green: number; biteAt: number; launch: number | null; held: boolean; start: Start | null; since: number; s: number; v: number; gear: number; rpm: number; rest: number; boost: number; bottles: number; calls: Call[]; early: boolean; fast: number; end: number | null };
export const newRun = (seed: number, x: Strip): Run => { const c = course(seed); return { tick: 0, green: Math.round((c.green * STRIP.hz) / 1000), biteAt: c.biteAt, launch: null, held: false, start: null, since: 0, s: 0, v: 0, gear: 1, rpm: 0.15, rest: 0, boost: 0, bottles: x.bottles, calls: [], early: false, fast: 0, end: null }; };

const letGo = (m: Machine, r: Run, h: Help) => { if (!r.held) return; r.held = false; r.start = startFor(r.rpm, r.biteAt, h).start; r.since = 0; };
export function callOf(rpm: number, h: Help): Call { const d = rpm - LINE; return Math.abs(d) <= perfectHalf(h) ? "Perfect" : d < 0 ? (d >= -0.13 ? "Good" : "Too early") : rpm < 0.999 ? "Good" : "Late"; }
/** Something was pressed. Says whether it did anything. */
export function press(m: Machine, r: Run, what: number, h = NO_HELP): boolean {
  if (r.end !== null || r.early) return false;
  if (what === GAS) {
    if (r.launch === null) { r.launch = r.tick; if (r.tick < r.green) r.early = true; else r.held = true; return true; }
    if (r.held || r.gear >= LAST || r.rest || r.tick - r.launch < 12) return false;
    const call = callOf(r.rpm, h); r.calls.push(call); r.gear++; r.rest = call === "Perfect" ? 3 : call === "Good" ? 8 : 15; return true;
  }
  if (what === LIFT) { if (!r.held) return false; letGo(m, r, h); return true; }
  if (!r.bottles || r.boost || r.held || r.launch === null) return false; r.bottles--; r.boost = NITRO; return true;
}
/** One sixtieth of a second further. */
export function step(m: Machine, r: Run, meters: number, h = NO_HELP) {
  r.tick++; if (r.launch === null || r.early) return;
  const top = m.top / 3.6, pull = (735 * m.power) / (1000 + 1.1 * m.power), dt = 1 / STRIP.hz;
  if (r.held) { r.rpm = rpmAt(m.power, 1, ((r.tick - r.launch) * 1000) / STRIP.hz); if (r.rpm >= 0.9) letGo(m, r, h); }
  else r.rpm = Math.min(1, Math.max(0.2, r.v / (GEARS[r.gear - 1] * top)));
  if (r.start) r.since++;
  // The tires hold what they can. A good start holds more for a while, wheelspin much less.
  const hold = r.held ? 0.8 : r.start === "bite" && r.since < 90 ? 1.22 : r.start === "slip" && r.since < 55 ? 0.55 : 1, k = r.held ? 0.6 : r.rpm;
  const torque = k >= 1 ? 0 : 1 - 1.1 * (k - 0.9) ** 2, force = r.rest ? 0 : Math.min(GRIP[m.drive] * hold, (pull * torque * (r.boost ? 1.5 : 1)) / Math.max(4, r.v));
  r.v = Math.max(0, r.v + (force - (pull / top) * (r.v / top) ** 2) * dt); r.s += r.v * dt; if (r.rest) r.rest--; if (r.boost) r.boost--; if (r.end === null) r.fast = Math.max(r.fast, r.v);
  if (r.end === null && r.s >= meters) r.end = r.tick - ((r.s - meters) / r.v) * STRIP.hz;
}
/** What somebody presses who is this good, 0 to 1. The same rules, only with human mistakes. */
export function botMoves(m: Machine, x: Strip, seed: number, skill: number, luck = seed): { moves: number[]; run: Run } {
  const r = newRun(seed, x), rnd = random(luck), slack = 1 - skill, moves: number[] = [], go = r.green + Math.round(9 + 26 * slack * (0.4 + 0.6 * rnd())), bites = rnd() < skill, aim = () => LINE + slack * 0.2 * (rnd() < 0.7 ? -1 : 0.33) * (0.3 + 0.7 * rnd()); let want = aim();
  const push = (what: number) => { if (press(m, r, what)) moves.push(r.tick, what); };
  while (r.end === null && r.tick < 7200) {
    if (r.launch === null) { if (r.tick >= go) push(GAS); } else if (r.held) { if (!bites || r.rpm >= r.biteAt - 0.01) push(LIFT); }
    else if (r.gear < LAST && r.rpm >= Math.min(0.9999, want) && !r.rest) { push(GAS); want = aim(); }
    else if (r.gear >= (skill < 0.5 ? 4 : 3) && !r.boost && !r.rest && r.bottles) push(BOOST);
    step(m, r, x.meters);
  }
  return { moves, run: r };
}
/** The time a perfect driver needs, in ticks. */
const ideals = new Map<string, number>();
export function ideal(m: Machine, x: Strip): number { const key = `${m.power}:${m.top}:${m.drive}:${x.id}`; let t = ideals.get(key); if (t === undefined) { const { run } = botMoves(m, x, 7, 1); t = (run.end ?? 7200) - run.green; ideals.set(key, t); } return t; }

export type OpenStrip = { id: string; strip: string; rung: number; car: string; model: string; seed: number; power: number; top: number; help: Help };
export const machineOf = (o: OpenStrip): Machine => ({ power: o.power, top: o.top, drive: driveOf(o.model) });
export type Foe = { who: Challenger; car: string; engine: number; paint: string; rim: string; fit: cat.Fit; machine: Machine; run: Run; moves: number[] };
export const personOf = (id: string, rung: number) => challengers[(everyStrip.findIndex((x) => x.id === id) * 3 + rung) % challengers.length];
const foes = new Map<string, Foe>();
/** The rival: a car that needs about as long as yours over this distance, so every car can win. */
export function foeOf(o: OpenStrip): Foe {
  const key = [o.strip, o.rung, o.seed, o.power, o.top, o.model].join(":"), old = foes.get(key); if (old) return old;
  const x = strip(o.strip), g = rungs[o.rung], r = random(o.seed ^ 0x5f3759df), want = ideal(machineOf(o), x) * g.slow, field = x.ev ? [...evRides].sort((a, b) => Math.abs(a.power - o.power) - Math.abs(b.power - o.power)).slice(0, 160) : rides, near = [...field.map((y) => { const machine: Machine = { power: y.power, top: cat.topAt(y.car, y.engine), drive: driveOf(y.car) }; return { ...y, machine, off: Math.abs(ideal(machine, x) - want) }; })].sort((a, b) => a.off - b.off);
  const close = near.filter((y) => y.off <= Math.max(3, near[0].off + 0.5)).slice(0, 8), others = close.filter((y) => y.car !== o.model), list = others.length ? others : close, ride = list[Math.floor(r() * list.length)], { moves, run } = botMoves(ride.machine, x, o.seed, g.skill, Math.floor(r() * 2 ** 31));
  const fit: cat.Fit = {}; for (const slot of ["body", "lights", "tires", "suspension", "glass"] as const) if (r() < 0.4) { const all = cat.parts.filter((p) => p.slot === slot); fit[slot] = all[Math.floor(r() * all.length)].id; }
  const foe: Foe = { who: personOf(o.strip, o.rung), car: ride.car, engine: ride.engine, paint: paints[Math.floor(r() * paints.length)], rim: cat.rims[Math.floor(r() * cat.rims.length)].id, fit: x.ev ? cat.evFit(fit) : fit, machine: ride.machine, moves, run };
  if (foes.size > 40) foes.clear(); foes.set(key, foe); return foe;
}
export const areMoves = (x: unknown): x is number[] => Array.isArray(x) && x.length % 2 === 0 && x.length <= 80 && x.every((n, i) => Number.isInteger(n) && (i % 2 ? n >= 0 && n <= 2 : n >= 0 && n <= 7200 && (i < 2 || n >= x[i - 2])));
/** Drives your race again. It stops when you are home, or `after` seconds behind the rival. */
export const lastTick = (foe: Foe) => Math.ceil(foe.run.end ?? 7200) + STRIP.after * STRIP.hz;
export function driveStrip(o: OpenStrip, moves: number[]): Run {
  const m = machineOf(o), x = strip(o.strip), r = newRun(o.seed, x), stop = lastTick(foeOf(o)); let i = 0;
  while (r.end === null && !r.early && r.tick < stop) { while (i < moves.length && moves[i] === r.tick) { press(m, r, moves[i + 1], o.help); i += 2; } if (r.early) break; step(m, r, x.meters, o.help); }
  return r;
}
/** Milliseconds from the green light to the finish. */
export const msOf = (r: Run) => (r.end === null ? null : Math.round(((r.end - r.green) * 1000) / STRIP.hz));

/** `won` is how many of the three rivals you beat on each distance, `best` your time in ms, `fast` your highest speed in km/h. */
export type Strips = { day: string; used: number; n: number; won: Record<string, number>; best: Record<string, number>; fast: Record<string, number>; open: OpenStrip | null };
export const NO_STRIPS: Strips = { day: "", used: 0, n: 0, won: {}, best: {}, fast: {}, open: null };
export const stripsLeft = (s: Pick<State, "strip">, day: string) => STRIP.perDay - (s.strip.day === day ? s.strip.used : 0);
/** Who waits for you: the first one you did not beat, and after that the champion. */
export const rungNow = (s: Pick<State, "strip">, id: string) => Math.min(rungs.length - 1, s.strip.won[id] ?? 0);
export const coinsOf = (x: Strip, rung: number, first: boolean) => Math.round((x.coins * rungs[rung].share * (first ? 1 : STRIP.again)) / 10) * 10;
export type StripResult = { strip: string; rung: number; foe: Foe; ms: number | null; foeMs: number; early: boolean; won: boolean; first: boolean; /** The last of the three. */ cleared: boolean; trophy: boolean; paid: boolean; record: boolean; reaction: number; start: Start | null; calls: Call[]; fast: number };
export function isStrips(x: Strips): boolean {
  const whole = (n: unknown, max: number, min = 0) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max, known = (id: unknown) => everyStrip.some((t) => t.id === id), by = (l: unknown, max: number) => !!l && typeof l === "object" && !Array.isArray(l) && Object.entries(l).every(([k, n]) => known(k) && whole(n, max, 1)), o = x?.open, part = (n: unknown) => typeof n === "number" && n >= 0 && n <= 5;
  return !!x && typeof x.day === "string" && whole(x.used, STRIP.perDay) && whole(x.n, 1e9) && by(x.won, rungs.length) && by(x.best, 2e5) && by(x.fast, 2000) && (o === null || (!!o && typeof o.id === "string" && typeof o.car === "string" && known(o.strip) && whole(o.rung, rungs.length - 1) && [...cat.allCars, ...evCars, ...gasCars].some((c) => c.id === o.model) && whole(o.seed, 2 ** 31) && whole(o.power, 1e5, 1) && whole(o.top, 2000, 1) && !!o.help && part(o.help.start) && part(o.help.shift)));
}
