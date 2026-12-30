// Oval races: eight cars, a few laps, one stop at the pits. One pedal for the speed, and two buttons for the lane.
// Everything runs in small fixed steps, so the engine drives a race again from the moments something was pressed. The seven others follow the same rules as you.
import * as cat from "./catalog.ts";
import { challengers, nearest, paints } from "./dare.ts";
import { buddies, carsOf, friendsNow } from "./duel.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

/** `perDay` races a day pay coins, after that there is only XP. `prize` and `xpShare` are for every place. `tank` is the share of the race that a full tank lasts. Lengths are meters. */
export const OVAL = { perDay: 4, cars: 8, slot: 6, prize: [1, 0.7, 0.5, 0.3, 0.2, 0.1, 0, 0], xpShare: [1, 0.8, 0.65, 0.5, 0.45, 0.4, 0.3, 0.3], hz: 60, lanes: 3, lane: 4, width: 13, long: 6, draft: 17, tank: 0.83, pitLane: -9, box: -12.5, pitSpeed: 13, worn: 0.2, swing: 72, zone: 0.17, crew: 0.04 } as const;
/** Kilometers an hour on the speedometer for one meter a second. The course is a small one, and it should feel fast. */
export const KMH = 7.2;

export type OvalLook = "tea" | "docks" | "forest" | "stadium";
export type Oval = { /** For electric cars only. */ ev?: true; id: string; name: Text; look: OvalLook; level: number; coins: number; xp: number; /** For the first win here. */ gems: number; laps: number; /** The two bends, and how far apart their middles are. */ r1: number; r2: number; apart: number; /** How well the tires hold here. */ grip: number; /** The worst and the best of the others. */ skill: [number, number]; note: Text; color: [string, string] };
export const ovals: Oval[] = [
  { id: "square", name: ["Oval Alun-Alun", "Town Square Oval"], look: "tea", level: 6, coins: 500, xp: 60, gems: 1, laps: 4, r1: 25, r2: 25, apart: 84, grip: 27, skill: [0.02, 0.5], note: ["Pendek dan ramah untuk pemula", "Short and friendly for beginners"], color: ["#9be37a", "#23803a"] },
  { id: "harbor", name: ["Oval Dermaga", "Harbor Oval"], look: "docks", level: 14, coins: 900, xp: 80, gems: 1, laps: 4, r1: 22, r2: 22, apart: 112, grip: 25, skill: [0.18, 0.64], note: ["Lurusan panjang, tikungan sempit", "Long straights, tight bends"], color: ["#a6b4ff", "#3a3fae"] },
  { id: "egg", name: ["Oval Telur Pinus", "Pine Egg Oval"], look: "forest", level: 24, coins: 1500, xp: 100, gems: 2, laps: 5, r1: 21, r2: 33, apart: 92, grip: 26, skill: [0.32, 0.78], note: ["Satu tikungan sempit, satu lebar", "One bend is tight, the other one wide"], color: ["#8ad0a0", "#1c5a46"] },
  { id: "speedway", name: ["Gembul Speedway", "Gembul Speedway"], look: "stadium", level: 36, coins: 2400, xp: 130, gems: 2, laps: 4, r1: 35, r2: 35, apart: 130, grip: 31, skill: [0.45, 0.92], note: ["Paling cepat, slipstream menentukan", "The fastest one, drafting decides"], color: ["#ffb27a", "#c22f1c"] },
];
/** The same ovals for electric cars, with records of their own. */
export const evOvals: Oval[] = ovals.map((x) => ({ ...x, ev: true, id: cat.EV + x.id }));
export const ovalsFor = (ev: boolean) => (ev ? evOvals : ovals);
const everyOval = [...ovals, ...evOvals];
export const oval = (id: string): Oval => { const x = everyOval.find((y) => y.id === id); if (!x) throw new Error(`Unknown oval: ${id}`); return x; };

export const STEP = 0.5;
export type Bend = { from: number; to: number; r: number };
/** One lap as a line with a point for every half meter. The finish line is in the middle of the front straight, and the pits lie beside that straight, inside. */
export type Ring = { oval: Oval; lap: number; line: { x: number; y: number; h: number }[]; bends: [Bend, Bend]; /** Where the pit lane begins and ends, counted from the finish line. */ pit: { from: number; to: number } };
const made = new Map<string, Ring>();
export function ringOf(id: string): Ring {
  const old = made.get(id); if (old) return old; const o = oval(id), lean = Math.asin((o.r1 - o.r2) / o.apart), straight = o.apart * Math.cos(lean), turns = [Math.PI + 2 * lean, Math.PI - 2 * lean], line: Ring["line"] = [], bends: Bend[] = []; let x = 0, y = 0, h = 0;
  const go = (long: number, turn: number, r: number) => { const n = Math.round(long / STEP), d = turn / n, step = long / n; if (turn) bends.push({ from: line.length * STEP, to: (line.length + n) * STEP, r }); for (let i = 0; i < n; i++) { line.push({ x, y, h }); x += Math.cos(h - d / 2) * step; y += Math.sin(h - d / 2) * step; h -= d; } };
  go(straight / 2, 0, 0); go(turns[0] * o.r1, turns[0], o.r1); go(straight, 0, 0); go(turns[1] * o.r2, turns[1], o.r2); go(straight / 2, 0, 0);
  const out: Ring = { oval: o, lap: line.length * STEP, line, bends: bends as [Bend, Bend], pit: { from: -straight / 2 + 2, to: straight / 2 - 3 } }; made.set(id, out); return out;
}
export const onLap = (x: Ring, s: number) => ((s % x.lap) + x.lap) % x.lap;
/** The bend this place is in, or the next one, and how many meters away it is. 0 means inside. */
export function bendAt(x: Ring, s: number): { bend: Bend; away: number; k: number } { const p = onLap(x, s); for (let k = 0; k < 2; k++) if (p < x.bends[k].to) return { bend: x.bends[k], away: Math.max(0, x.bends[k].from - p), k }; return { bend: x.bends[0], away: x.lap - p + x.bends[0].from, k: 0 }; }
/** Lane 0 is the inner one. */
export const laneAt = (lane: number) => (lane - 1) * OVAL.lane;
/** The highest speed that holds in this bend. The inner lane is shorter but tighter, the outer one leans more, and worn tires hold less. */
export const holds = (x: Ring, r: number, off: number, wear: number) => Math.sqrt(x.oval.grip * (r + 1.3 * off)) * (1 - OVAL.worn * wear);

export type Wheel = "perfect" | "good" | "slow";
/** One car. `s` counts from the finish line and goes on over the laps, `off` is meters away from the middle, outwards. */
export type Racer = { s: number; v: number; lane: number; off: number; gas: boolean; wear: number; fuel: number; /** 0 on the track, 1 on the way to its box, 2 in the box, 3 on the way out. */ pit: 0 | 1 | 2 | 3; call: boolean; stops: number; /** Steps in the box so far, and since the last wheel. */ box: number; swing: number; busy: number; wheels: Wheel[]; push: number; /** Follows another car closely. */ draft: boolean; laps: number; lapFrom: number; best: number };
/** What a driver of the computer has in mind. */
type Mind = { skill: number; pit: number; miss: number; seen: number; look: number; stop: number; rnd: () => number };
export type Race = { tick: number; cars: Racer[]; /** Times you touched the wall, and times the tires gave way. */ walls: number; wide: number; blocked: number; /** Cars you passed on the track. */ passed: number; place: number; /** Steps since the last of the others came in. */ late: number; over: boolean; minds: Mind[] };
export const ME = 0;
export const placeNow = (r: Race) => 1 + r.cars.filter((c, i) => i !== ME && c.s > r.cars[ME].s).length;
const minds = (n: number, skills: readonly number[], laps: number, rnd: () => number): Mind[] => Array.from({ length: n }, (_, i) => ({ skill: skills[i], pit: Math.floor(rnd() * (laps - 1)), miss: 0, seen: -1, look: Math.floor(rnd() * 20), stop: Math.round(200 + (1 - skills[i]) * 170 + rnd() * 50), rnd: random(Math.floor(rnd() * 2 ** 31)) }));
/** The best of the others stand in front. You start in the back, so there is something to do. */
export function newRace(x: Ring, skills: readonly number[], seed: number): Race {
  const rnd = random(seed * 7 + 3), order = skills.map((k, i) => ({ i: i + 1, k: k + rnd() * 0.25 })).sort((a, b) => b.k - a.k).map((y) => y.i); order.splice(OVAL.slot, 0, ME);
  const cars = Array.from({ length: skills.length + 1 }, (_, i): Racer => { const at = order.indexOf(i), lane = at % 2 ? 2 : 0; return { s: -(4 + Math.floor(at / 2) * 8 + (at % 2) * 3), v: 0, lane, off: laneAt(lane), gas: false, wear: 0, fuel: 1, pit: 0, call: false, stops: 0, box: 0, swing: 0, busy: 0, wheels: [], push: 0, draft: false, laps: 0, lapFrom: 0, best: 0 }; });
  return { tick: 0, cars, walls: 0, wide: 0, blocked: 0, passed: 0, place: OVAL.slot + 1, late: 0, over: false, minds: minds(cars.length, [0, ...skills], x.oval.laps, rnd) };
}
export type Ride = { power: number; /** Helpers from your race crew, for a wider green zone in the box. */ crew: number };
export const topOf = (power: number) => 29 + 5 * Math.min(1, Math.max(0, (power - 40) / 560));
export const zoneOf = (crew: number) => OVAL.zone + OVAL.crew * crew;
/** Where the marker of the box stands, 0 to 1. It goes there and back. */
export const markAt = (c: Pick<Racer, "swing">) => { const k = (c.swing % OVAL.swing) / OVAL.swing; return k < 0.5 ? k * 2 : 2 - k * 2; };
export const boxOf = (x: Ring, i: number) => x.pit.from + 14 + ((x.pit.to - x.pit.from - 24) * i) / (OVAL.cars - 1);
/** Is there room beside the car for a move to this lane? */
export const roomAt = (r: Race, i: number, lane: number, gap: number = OVAL.long) => r.cars.every((o, k) => k === i || Math.abs(o.off - laneAt(lane)) > 2.4 || Math.abs(o.s - r.cars[i].s) > gap);

/** What can be pressed. In the box the pedal is the wrench. */
export const GAS_OFF = 0, GAS_ON = 1, INNER = 2, OUTER = 3, PIT = 4;
export function press(x: Ring, ride: Ride, r: Race, i: number, code: number) {
  const c = r.cars[i]; if (r.over) return;
  if (code === GAS_OFF) c.gas = false;
  else if (code === GAS_ON) { c.gas = true; if (c.pit === 2 && !c.busy && c.wheels.length < 4) { const m = Math.abs(markAt(c) - 0.5), z = zoneOf(ride.crew), w: Wheel = m <= z * 0.45 ? "perfect" : m <= z ? "good" : "slow"; c.wheels.push(w); c.busy = w === "perfect" ? 14 : w === "good" ? 30 : 66; } }
  else if (code === PIT) { if (!c.pit) c.call = !c.call; }
  else if (!c.pit) { const to = c.lane + (code === INNER ? -1 : 1); if (to < 0 || to >= OVAL.lanes) return; if (roomAt(r, i, to)) c.lane = to; else if (i === ME) r.blocked = r.tick; }
}

/** Slows down this much without the pedal, in meters a second for every second. */
export const LIFT = 9;
const FAST = 0.52;
/** What a driver of the computer does now. The better, the later on the brake and the closer to the limit. */
function think(x: Ring, ride: Ride, r: Race, i: number, m: Mind, tell: (code: number) => void) {
  const c = r.cars[i], bad = 1 - m.skill, { bend, away, k } = bendAt(x, c.s), turn = Math.floor(c.s / x.lap) * 2 + k; if (turn !== m.seen) { m.seen = turn; m.miss = m.rnd(); }
  if (c.pit) { if (c.gas && c.pit !== 2) tell(GAS_OFF); return; }
  const goal = holds(x, bend.r, laneAt(c.lane), c.wear) * (0.985 - bad * (0.1 + 0.13 * m.miss)), brake = Math.max(0, (c.v * c.v - goal * goal) / (2 * LIFT)) * (1.02 + bad * 0.5) + 1, want = away > 0 ? away > brake || c.v < goal : c.v < goal; if (want !== c.gas) tell(want ? GAS_ON : GAS_OFF);
  if (!c.call && c.stops === 0 && c.laps >= m.pit && onLap(x, c.s) > x.lap * 0.5) tell(PIT);
  if (r.tick < m.look) return; m.look = r.tick + 14 + Math.round(bad * 50 * m.rnd()); if (c.call && x.lap - onLap(x, c.s) < 60) { if (c.lane > 0) tell(INNER); return; }
  const slow = r.cars.find((o, n) => n !== i && Math.abs(o.off - c.off) < 2.4 && o.s > c.s && o.s - c.s < OVAL.long + 5 && o.v < c.v + 1.5);
  if (slow) { for (const code of c.lane === 0 || away <= brake + 12 ? [OUTER] : c.lane === 2 ? [INNER] : [INNER, OUTER]) { const to = c.lane + (code === INNER ? -1 : 1); if (to < OVAL.lanes && roomAt(r, i, to, OVAL.long + 2) && !r.cars.some((o, n) => n !== i && Math.abs(o.off - laneAt(to)) < 2.4 && o.s > c.s && o.s - c.s < OVAL.long + 7)) { tell(code); break; } } }
  else if (c.lane > 0 && away > brake + 12 && roomAt(r, i, c.lane - 1, OVAL.long + 5)) tell(INNER);
}

/** What the pedal should do now for a clean lap: more, less, or hold what you have. */
export function advice(x: Ring, c: Racer): "gas" | "lift" | "keep" {
  const { bend, away } = bendAt(x, c.s), limit = holds(x, bend.r, laneAt(c.lane), c.wear); if (away > Math.max(0, (c.v * c.v - limit * limit) / (2 * LIFT)) + 3) return "gas"; return c.v > limit * 0.995 ? "lift" : c.v < limit * 0.93 ? "gas" : "keep";
}

/** One step of a sixtieth of a second for everybody. Changes `r`. */
export function step(x: Ring, ride: Ride, r: Race) {
  if (r.over) return; const dt = 1 / OVAL.hz, o = x.oval, all = o.laps * x.lap; r.tick++;
  r.cars.forEach((_, i) => { if (i !== ME) think(x, ride, r, i, r.minds[i], (code) => press(x, ride, r, i, code)); });
  r.cars.forEach((c, i) => {
    const { bend, away } = bendAt(x, c.s), m = r.minds[i], top = topOf(ride.power) * (i === ME ? 1 : 0.955 + 0.045 * m.skill), p = onLap(x, c.s), rel = p > x.lap / 2 ? p - x.lap : p;
    if (c.pit) {
      const box = boxOf(x, i);
      if (c.pit === 1) { const left = box - rel, want = Math.min(OVAL.pitSpeed, Math.sqrt(Math.max(0, 2 * 12 * left))); c.v = c.v > want ? Math.max(want, c.v - 26 * dt) : Math.min(want, c.v + 12 * dt); if (left < 0.35) { c.pit = 2; c.v = 0; c.box = c.swing = c.busy = 0; c.wheels = []; } else c.v = Math.max(c.v, 1.2); }
      else if (c.pit === 2) { c.box++; c.fuel = Math.min(1, c.fuel + 1 / 120);
        if (i !== ME) { if (c.box >= m.stop) c.wheels = ["good", "good", "good", "good"]; }
        else if (c.busy) { if (--c.busy === 0) c.swing = 0; } else if (c.wheels.length < 4 && ++c.swing >= OVAL.swing * 3) { c.wheels.push("slow"); c.busy = 40; }
        if (c.wheels.length === 4 && !c.busy && c.fuel >= 1) { c.pit = 3; c.wear = 0; c.stops++; c.call = false; } }
      else { c.v = Math.min(OVAL.pitSpeed + Math.max(0, rel - x.pit.to + 14) * 0.9, c.v + 13 * dt); if (rel >= x.pit.to) { c.pit = 0; c.lane = 0; } }
    } else {
      // The air behind another car pulls you along.
      c.draft = r.cars.some((q, k) => k !== i && !q.pit && Math.abs(q.off - c.off) < 2 && q.s > c.s + OVAL.long * 0.6 && q.s - c.s < OVAL.draft);
      const max = c.fuel <= 0 ? 9 : top * (c.draft ? 1.07 : 1); if (c.gas) c.v += (max - c.v) * FAST * (c.draft ? 1.25 : 1) * dt; else c.v = Math.max(0, c.v - LIFT * dt); if (c.fuel <= 0 && c.v > max) c.v -= 6 * dt;
      const limit = holds(x, bend.r, c.off, c.wear), over = away ? 0 : c.v / limit - 1;
      if (over > 0) { c.v -= (c.v - limit) * 1.5 * dt; c.wear = Math.min(1, c.wear + over * 0.55 * dt); c.push += Math.max(0, over - 0.015) * 20 * dt; } else c.push = Math.max(0, c.push - 1.5 * dt);
      if (c.push >= 1) { c.push = 0; if (c.lane < OVAL.lanes - 1) { if (roomAt(r, i, c.lane + 1, OVAL.long * 0.8)) c.lane++; else c.v *= 0.9; if (i === ME) r.wide++; } else { c.v *= 0.72; c.wear = Math.min(1, c.wear + 0.05); if (i === ME) r.walls++; } }
      if (c.call && rel >= x.pit.from && rel < x.pit.from + 2) c.pit = 1;
    }
    // Nobody drives through anybody.
    const front = c.pit === 2 ? undefined : r.cars.find((q, k) => k !== i && q.pit !== 2 && Math.abs(q.off - c.off) < 2.4 && q.s >= c.s && q.s - c.s < OVAL.long && (q.s > c.s || k < i)); if (front) c.v = Math.min(c.v, Math.max(c.pit ? 1.2 : 0, front.v - (front.s - c.s < OVAL.long * 0.8 ? 2 : 0)));
    const aim = c.pit === 0 ? laneAt(c.lane) : c.pit === 3 ? (rel > x.pit.to - 9 ? laneAt(0) : OVAL.pitLane) : boxOf(x, i) - rel < 9 ? OVAL.box : OVAL.pitLane, side = (c.pit ? 7.5 : 6) * dt * Math.min(1, c.v / 6); c.off += Math.max(-side, Math.min(side, aim - c.off));
    const gone = c.v * dt * (away || c.pit ? 1 : bend.r / (bend.r + c.off)); c.s += gone; if (!c.pit) { c.fuel = Math.max(0, c.fuel - gone / (all * OVAL.tank)); c.wear = Math.min(1, c.wear + gone / (all * 0.8)); }
    if (c.s >= (c.laps + 1) * x.lap) { c.laps++; const took = r.tick - c.lapFrom; c.lapFrom = r.tick; if (!c.best || took < c.best) c.best = took; }
  });
  const place = placeNow(r); if (place < r.place && !r.cars[ME].pit) r.passed += r.place - place; r.place = place;
  // The race ends when you are there, or ten seconds after everybody else was.
  if (r.cars[ME].s >= all || r.tick >= OVAL.hz * 240 || (r.cars.length > 1 && r.cars.every((c, i) => i === ME || c.laps >= o.laps) && ++r.late > OVAL.hz * 10)) r.over = true;
}
/** `moves` holds a step and what was pressed then, in turn. */
export function driveRace(id: string, ride: Ride, skills: readonly number[], seed: number, moves: readonly number[]): Race {
  const x = ringOf(id), r = newRace(x, skills, seed); let n = 0; while (!r.over) { while (n < moves.length && moves[n] <= r.tick) { press(x, ride, r, ME, moves[n + 1]); n += 2; } step(x, ride, r); } return r;
}
/** The race of a driver of the computer in your car, for the tests and to set the skills of the others. */
export function botMoves(id: string, ride: Ride, skills: readonly number[], seed: number, skill: number): number[] {
  const x = ringOf(id), r = newRace(x, skills, seed), moves: number[] = [], m = minds(1, [skill], x.oval.laps, random(seed + 99))[0], tell = (code: number) => { moves.push(r.tick, code); press(x, ride, r, ME, code); };
  while (!r.over) { const c = r.cars[ME]; think(x, ride, r, ME, m, tell); if (c.pit === 2 && !c.busy && c.wheels.length < 4) { if (c.gas) tell(GAS_OFF); if (Math.abs(markAt(c) - 0.5) < 0.05 + (1 - skill) * 0.2) tell(GAS_ON); } step(x, ride, r); } return moves;
}

/** One of the seven others. */
export type Foe = { id: string; name: string; look: cat.Look; friend: boolean; car: string; engine: number; paint: string; rim?: string; fit?: cat.Rival["fit"]; skill: number };
/** A race that was started. `foes` are friends of yours, and strangers as `c` with their number. `power` is that of your car then, and all cars get about as much. */
export type OpenOval = { id: string; oval: string; car: string; seed: number; power: number; crew: number; foes: string[] };
/** Your friends come first, in another mix every time. */
export function pickFoes(s: Pick<State, "level" | "kopdar" | "phone">, seed: number): string[] {
  const r = random(seed * 5 + 11), mix = <T>(l: T[]) => l.map((y) => [r(), y] as const).sort((a, b) => a[0] - b[0]).map((y) => y[1]), pals = mix(friendsNow(s)).slice(0, OVAL.cars - 1);
  return [...pals.map((p) => p.id), ...mix(challengers.map((_, i) => i).filter((i) => !pals.some((p) => p.name === challengers[i].name))).map((i) => `c${i}`)].slice(0, OVAL.cars - 1);
}
const isFoe = (id: unknown) => typeof id === "string" && (buddies().some((b) => b.id === id) || (/^c\d+$/.test(id) && Number(id.slice(1)) < challengers.length));
export function fieldOf(o: Pick<OpenOval, "oval" | "seed" | "power" | "foes">): Foe[] {
  const x = oval(o.oval), r = random(o.seed * 13 + 5), near = nearest(!!x.ev, o.power).slice(0, 12);
  const list = o.foes.map((id): Foe => { const b = buddies().find((y) => y.id === id); if (b) { const list = carsOf(b, !!x.ev), c = list[Math.floor(r() * list.length)]; return { id, name: b.name, look: b.avatar, friend: true, car: c.car, engine: c.engine ?? 0, paint: c.paint, rim: c.rim, fit: c.fit, skill: b.skill + r() * 12 }; }
    const who = challengers[Number(id.slice(1))], [ride] = near.splice(Math.floor(r() * near.length), 1); return { id, name: who.name, look: who.look, friend: false, car: ride.car, engine: ride.engine, paint: paints[Math.floor(r() * paints.length)], rim: cat.rims[Math.floor(r() * cat.rims.length)].id, skill: 40 + r() * 50 }; });
  // The course says how good they are, and who is the better driver of them stays that way.
  const order = [...list].sort((a, b) => a.skill - b.skill), [low, high] = x.skill; return list.map((f) => ({ ...f, skill: low + ((high - low) * order.indexOf(f)) / Math.max(1, list.length - 1) }));
}

/** `best` is your best place and `lap` your fastest lap in steps, for every oval. `used` counts the paid races of `day`. */
export type Ovals = { day: string; used: number; n: number; best: Record<string, number>; lap: Record<string, number>; open: OpenOval | null };
export const NO_OVALS: Ovals = { day: "", used: 0, n: 0, best: {}, lap: {}, open: null };
export const ovalsLeft = (s: Pick<State, "oval">, day: string) => OVAL.perDay - (s.oval.day === day ? s.oval.used : 0);
/** `order` are the drivers as they came in: a number in `field`, or -1 for you, with how many seconds behind the winner. */
export type OvalResult = { oval: string; place: number; order: { who: number; gap: number }[]; field: Foe[]; time: number; best: number; record: boolean; /** Won here for the first time. */ first: boolean; paid: boolean; wheels: Wheel[]; stops: number; passed: number; walls: number };
export function resultOf(r: Race): OvalResult["order"] { const list = r.cars.map((c, i) => ({ who: i - 1, s: c.s, v: c.v })).sort((a, b) => b.s - a.s); return list.map((c) => ({ who: c.who, gap: Math.round(((list[0].s - c.s) / 24) * 100) / 100 })); }
/** Whether somebody could have pressed that. */
export const areMoves = (l: unknown): l is number[] => Array.isArray(l) && l.length <= 8000 && l.length % 2 === 0 && l.every((n, i) => Number.isInteger(n) && n >= 0 && (i % 2 ? n <= PIT : n >= (i ? l[i - 2] : 0) && n < 60_000));
/** Whether a save holds something this game could have written. */
export function isOvals(x: Ovals): boolean {
  const whole = (n: unknown, max: number, min = 0) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max, by = (l: unknown, max: number) => !!l && typeof l === "object" && !Array.isArray(l) && Object.entries(l).every(([k, n]) => everyOval.some((t) => t.id === k) && whole(n, max, 1)), o = x?.open;
  return !!x && typeof x.day === "string" && whole(x.used, OVAL.perDay) && whole(x.n, 1e9) && by(x.best, OVAL.cars) && by(x.lap, 1e5) && (o === null || (!!o && typeof o.id === "string" && typeof o.car === "string" && everyOval.some((t) => t.id === o.oval) && whole(o.seed, 2 ** 31) && whole(o.power, 1e5, 1) && whole(o.crew, 3) && Array.isArray(o.foes) && o.foes.length === OVAL.cars - 1 && o.foes.every(isFoe)));
}
