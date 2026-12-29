// Drift races: a course full of corners, one pedal, and points for the angle and the length of every slide.
// Everything runs in small fixed steps, so the engine drives a run again from the moments the pedal moved, and the rivals drive the same course by the same rules.
import { carFacts } from "./car-facts.ts";
import * as cat from "./catalog.ts";
import { challengers, nearest, paints, type Challenger } from "./dare.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

/** `perDay` runs a day pay coins, after that there is only XP. `prize` is the share of the coins and of the XP for every place. `stars` are shares of what a very good driver gets here. */
export const DRIFT = { perDay: 5, drivers: 4, prize: [1, 0.5, 0.25, 0], xpShare: [1, 0.6, 0.45, 0.25], stars: [0.4, 0.6, 0.78], hz: 60, lead: 13, tail: 4, spin: 78, least: 12, point: 10, clip: 40, gain: 0.25, most: 2, width: 10 } as const;

/** A piece of road: straight for so many metres, or a bend of `turn` degrees (to the right on the screen when positive) with this radius. */
type Piece = number | { r: number; turn: number };
export type Look = "mall" | "tea" | "docks" | "forest" | "stadium";
export type Track = { /** For electric cars only. */ ev?: true; id: string; name: Text; look: Look; level: number; coins: number; xp: number; gems: number; /** Half of the green zone, in degrees. */ half: number; /** How good the three others are. */ skill: [number, number, number]; /** Which way it starts, in degrees. */ from: number; road: Piece[]; note: Text; color: [string, string] };
const c = (r: number, turn: number) => ({ r, turn });
export const tracks: Track[] = [
  { id: "mall", name: ["Parkiran Mal", "Mall Parking"], look: "mall", level: 4, coins: 220, xp: 40, gems: 1, half: 16.5, skill: [0.05, 0.2, 0.36], from: 0, note: ["Tikungan lebar, cocok untuk belajar", "Wide bends, good for learning"], color: ["#7fc8ff", "#1f6fd1"],
    road: [32, c(18, 180), 28, c(16, -180), 19, c(20, 90), 24, c(18, 90), 23, c(18, 90), 18, c(18, -90), 23, c(16, 90), 34, c(18, 90), 24] },
  { id: "tea", name: ["Kelok Kebun Teh", "Tea Garden Bends"], look: "tea", level: 9, coins: 380, xp: 55, gems: 1, half: 14.5, skill: [0.15, 0.3, 0.45], from: 0, note: ["Kiri dan kanan silih berganti", "Left and right take turns"], color: ["#9be37a", "#23803a"],
    road: [32, c(15, 120), 15, c(17, -80), 17, c(17, 120), 12, c(16, 100), 17, c(15, -170), 13, c(16, 140), 18, c(15, 80), 18, c(14, -100), 16, c(14, 120), 12, c(17, 100), 24] },
  { id: "docks", name: ["Dermaga Malam", "Night Docks"], look: "docks", level: 17, coins: 650, xp: 70, gems: 1, half: 13, skill: [0.25, 0.4, 0.55], from: 90, note: ["Belokan siku di antara peti kemas", "Square bends between the containers"], color: ["#a6b4ff", "#3a3fae"],
    road: [32, c(14, -90), 34, c(12, -90), 15, c(12, -90), 14, c(14, 90), 24, c(13, 90), 18, c(12, -90), 16, c(14, 90), 25, c(12, 90), 26, c(12, 90), 22, c(13, -180), 21, c(13, 180), 24] },
  { id: "forest", name: ["Kelok Hutan Pinus", "Pine Forest Hairpins"], look: "forest", level: 28, coins: 1100, xp: 90, gems: 2, half: 12, skill: [0.32, 0.47, 0.62], from: 0, note: ["Tusuk konde beruntun", "One hairpin after the other"], color: ["#8ad0a0", "#1c5a46"],
    road: [34, c(13, 180), 28, c(13, -180), 30, c(12, 180), 28, c(13, -180), 32, c(12, 180), 28, c(13, -180), 30, c(15, 90), 24] },
  { id: "stadium", name: ["Stadion Drift", "Drift Stadium"], look: "stadium", level: 42, coins: 1800, xp: 120, gems: 2, half: 11, skill: [0.4, 0.55, 0.7], from: 0, note: ["Final untuk para jagoan", "The final for the very best"], color: ["#ffb27a", "#c22f1c"],
    road: [32, c(14, -90), 16, c(13, 120), 11, c(13, 60), 13, c(15, 60), 15, c(12, -60), 13, c(12, 90), 19, c(17, -60), 21, c(17, -120), 16, c(19, -60), 16, c(19, 90), 20, c(14, -90), 18, c(17, -120), 24] },
];
/** The same courses for electric cars, with records and stars of their own. */
export const evTracks: Track[] = tracks.map((x) => ({ ...x, ev: true, id: cat.EV + x.id }));
export const tracksFor = (ev: boolean) => (ev ? evTracks : tracks);
const everyTrack = [...tracks, ...evTracks];
export const track = (id: string): Track => { const x = everyTrack.find((y) => y.id === id); if (!x) throw new Error(`Unknown drift course: ${id}`); return x; };

export type Corner = { from: number; to: number; /** 1 to the right on the screen, -1 to the left. */ dir: 1 | -1; r: number; /** The middle of the green zone. */ aim: number };
/** The course as a line with a point for every half metre: where it is, and which way it goes there in radians. */
export type Course = { track: Track; length: number; corners: Corner[]; line: { x: number; y: number; h: number }[] };
export const STEP = 0.5;
const made = new Map<string, Course>();
export function courseOf(id: string): Course {
  const old = made.get(id); if (old) return old; const t = track(id), corners: Corner[] = [], line: Course["line"] = []; let x = 0, y = 0, h = (t.from * Math.PI) / 180, s = 0;
  for (const p of t.road) {
    const bend = typeof p === "number" ? null : p, long = bend ? (Math.abs(bend.turn) * Math.PI * bend.r) / 180 : (p as number), n = Math.round(long / STEP), dir = bend && bend.turn < 0 ? -1 : 1;
    if (bend) corners.push({ from: s, to: s + n * STEP, dir, r: bend.r, aim: Math.round(62 - 1.4 * bend.r) });
    for (let i = 0; i < n; i++) { line.push({ x, y, h }); const d = bend ? (bend.turn * Math.PI) / 180 / n : 0; x += Math.cos(h + d / 2) * STEP; y += Math.sin(h + d / 2) * STEP; h += d; } s += n * STEP;
  }
  line.push({ x, y, h }); const out = { track: t, length: s, corners, line }; made.set(id, out); return out;
}

export type Ride = { power: number; drive: "front" | "rear" | "all" };
/** Rear-wheel drive has a wider green zone, front-wheel drive a narrower one. */
export const halfFor = (t: Track, drive: Ride["drive"]) => t.half + (drive === "rear" ? 1.5 : drive === "front" ? -1.5 : 0);
export const driveOf = (model: string): Ride["drive"] => { const d = carFacts[model].drive; return d === "both" ? "all" : d; };
export type Grade = "perfect" | "good" | "fair" | "miss" | "spin";
/** Everything about a run at one moment. `a` is the angle of the car against the road in degrees, positive to the right. */
export type Run = { tick: number; s: number; v: number; a: number; w: number; /** Away from the middle of the road in metres, positive to the right. */ off: number; down: boolean; corner: number; /** Metres of this corner: in the green zone, and sliding at all. */ green: number; slide: number; clipped: boolean; spun: number; spins: number; points: number; combo: number; grades: Grade[]; clips: number; longest: number; now: number; over: boolean };
export const newRun = (): Run => ({ tick: 0, s: 0, v: 7, a: 0, w: 0, off: 0, down: false, corner: 0, green: 0, slide: 0, clipped: false, spun: 0, spins: 0, points: 0, combo: 1, grades: [], clips: 0, longest: 0, now: 0, over: false });
export const paceOf = (power: number) => 13.5 + 4.5 * Math.min(1, Math.max(0, (power - 40) / 560));
/** The corner that counts now, and whether the pedal does something here. */
export function zoneOf(x: Course, r: Run): { corner: Corner | null; on: boolean } { const k = x.corners[r.corner] ?? null; return { corner: k, on: !!k && r.s >= k.from - DRIFT.lead }; }
/** Where the angle is against the green zone of the corner: below, in it, or beyond. Null outside of corners. */
export function placeOf(x: Course, r: Run, half: number): "low" | "green" | "high" | null { const { corner, on } = zoneOf(x, r); if (!corner || !on) return null; const at = r.a * corner.dir; return at < corner.aim - half ? "low" : at <= corner.aim + half ? "green" : "high"; }

const PUSH = 165, PULL = 175, DAMP = 2.8, SPIN_TICKS = 84;
/** One step of a sixtieth of a second. Changes `r`. */
export function step(x: Course, ride: Ride, r: Run) {
  if (r.over) return; const dt = 1 / DRIFT.hz, half = halfFor(x.track, ride.drive), pace = paceOf(ride.power), { corner: k, on } = zoneOf(x, r); r.tick++;
  if (r.spun) { r.spun--; r.v += (3 - r.v) * 2.2 * dt; r.a = r.spun ? r.a * 0.985 : 0; r.w = 0; }
  else {
    const dir = k?.dir ?? 1, at = r.a * dir;
    // Holding pushes the tail out, letting go lets the tires grip again. A slide the other way swings over quickly.
    let f = r.down && on ? (at < 0 ? PUSH + PULL : PUSH + 60 * Math.max(0, (at - 45) / 30)) * dir : r.a === 0 ? 0 : -Math.sign(r.a) * PULL * (on ? 1 : 1.6); f -= DAMP * r.w;
    r.w += f * dt; const was = r.a; r.a += r.w * dt; if (!(r.down && on) && was !== 0 && Math.sign(r.a) !== Math.sign(was)) { r.a = 0; r.w = 0; }
    const tilt = r.a * dir, bend = k && r.s >= k.from && r.s <= k.to, want = bend ? (tilt < DRIFT.least ? pace * 0.74 : tilt > k.aim + half ? pace * 0.84 : pace) : on ? pace * 1.04 : pace * 1.35;
    r.v += (want - r.v) * (want < r.v ? 2 : 1.1) * dt;
    const aside = bend ? (tilt < DRIFT.least ? -2.6 : tilt > k.aim + half ? -0.6 : tilt < k.aim - half ? -0.4 : 2) * dir : 0; r.off += (aside - r.off) * 1.6 * dt;
    if (tilt > DRIFT.spin) { r.spun = SPIN_TICKS; r.spins++; r.combo = 1; }
  }
  const gone = Math.min(r.v * dt, x.length - r.s); r.s += gone;
  if (k && r.s >= k.from && r.s <= k.to + 0.001 && !r.spun) {
    const tilt = r.a * k.dir, green = Math.abs(tilt - k.aim) <= half;
    if (tilt >= DRIFT.least) { r.slide += gone; r.now += gone; r.longest = Math.max(r.longest, r.now); if (green) r.green += gone; r.points += gone * DRIFT.point * (green ? 1 - 0.4 * (Math.abs(tilt - k.aim) / half) ** 2 : 0.3) * (0.75 + (0.25 * r.v) / 16) * r.combo; } else r.now = 0;
    if (!r.clipped && r.s >= (k.from + k.to) / 2) { r.clipped = true; if (green) { r.clips++; r.points += DRIFT.clip * r.combo; } }
  } else if (r.spun || Math.abs(r.a) < DRIFT.least) r.now = 0;
  if (k && r.s >= k.to + Math.min(DRIFT.tail, ((x.corners[r.corner + 1]?.from ?? Infinity) - k.to) / 2)) {
    const long = k.to - k.from, share = r.green / long, spun = r.spins > r.grades.filter((g) => g === "spin").length, g: Grade = spun ? "spin" : share >= 0.62 ? "perfect" : share >= 0.35 ? "good" : r.slide / long >= 0.35 ? "fair" : "miss";
    r.grades.push(g); r.combo = g === "perfect" ? Math.min(DRIFT.most, r.combo + DRIFT.gain) : g === "good" ? Math.min(DRIFT.most, r.combo + DRIFT.gain / 2) : g === "fair" ? r.combo : 1; r.corner++; r.green = r.slide = 0; r.clipped = false;
  }
  if (r.s >= x.length) { r.over = true; r.points = Math.round(r.points); }
}
/** Drives a whole run from the ticks at which the pedal went down and up again, in turn. */
export function driveRun(id: string, ride: Ride, moves: readonly number[]): Run {
  const x = courseOf(id), r = newRun(); let n = 0; while (!r.over) { while (n < moves.length && moves[n] <= r.tick) { r.down = !r.down; n++; } step(x, ride, r); } return r;
}
/** A driver of the computer: looks now and then, aims beside the middle of the zone, and is late at the corners. The better, the less of all that. */
export function botMoves(id: string, ride: Ride, skill: number, seed: number): number[] {
  const x = courseOf(id), r = newRun(), rnd = random(seed), bad = 1 - skill, moves: number[] = []; let look = 0, miss = 0, late = 0, seen = -1;
  while (!r.over) {
    const { corner: k, on } = zoneOf(x, r); if (r.corner !== seen) { seen = r.corner; miss = (rnd() * 2 - 1) * bad * 34; late = rnd() * bad * 12; }
    if (r.tick >= look) { look = r.tick + 3 + Math.round(bad * 16 * rnd()); const want = !!k && on && !r.spun && r.s >= k.from - DRIFT.lead + late && r.s < k.to && r.a * k.dir + r.w * k.dir * 0.22 < k.aim + miss; if (want !== r.down) { r.down = want; moves.push(r.tick); } }
    step(x, ride, r);
  }
  return moves;
}

const pars = new Map<string, number>();
/** What a very good driver gets on this course. The stars are shares of it. */
export function parOf(id: string): number { let p = pars.get(id); if (!p) { const ride: Ride = { power: 300, drive: "rear" }; p = driveRun(id, ride, botMoves(id, ride, 1, 1)).points; pars.set(id, p); } return p; }
export const starLines = (id: string) => DRIFT.stars.map((x) => Math.round((parOf(id) * x) / 50) * 50) as [number, number, number];
export const starsFor = (id: string, points: number) => starLines(id).filter((x) => points >= x).length;

/** One of the three others: who, in what car, and what they made of the same course. */
export type Drifter = { who: Challenger; car: string; engine: number; paint: string; rim: string; power: number; points: number };
/** A run that was started. `power` is that of your car then, and the others bring about as much. */
export type OpenDrift = { id: string; track: string; car: string; seed: number; power: number };
const fields = new Map<string, Drifter[]>();
/** The three others, the best first. */
export function fieldOf(o: Pick<OpenDrift, "track" | "seed" | "power">): Drifter[] {
  const key = `${o.track}:${o.seed}:${o.power}`, old = fields.get(key); if (old) return old; const t = track(o.track), r = random(o.seed * 13 + 5), below = (k: number) => Math.floor(r() * k);
  const people = challengers.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((y) => y[1]), near = nearest(!!t.ev, o.power).slice(0, 8), mine: string[] = [];
  const out = t.skill.map((skill, i) => { const left = near.filter((y) => !mine.includes(y.car)), ride = left[below(left.length)], x: Ride = { power: ride.power, drive: driveOf(ride.car) }; mine.push(ride.car);
    return { who: people[i], car: ride.car, engine: ride.engine, paint: paints[below(paints.length)], rim: cat.rims[below(cat.rims.length)].id, power: ride.power, points: driveRun(t.id, x, botMoves(t.id, x, skill, o.seed * 3 + i * 101 + 1)).points }; }).sort((a, b) => b.points - a.points);
  if (fields.size > 40) fields.clear(); fields.set(key, out); return out;
}

/** `best` are points and `stars` go up to 3 for every course. `used` counts the paid runs of `day`. */
export type Drift = { day: string; used: number; n: number; best: Record<string, number>; stars: Record<string, number>; open: OpenDrift | null };
export const NO_DRIFT: Drift = { day: "", used: 0, n: 0, best: {}, stars: {}, open: null };
export const driftLeft = (s: Pick<State, "drift">, day: string) => DRIFT.perDay - (s.drift.day === day ? s.drift.used : 0);
export type DriftResult = { track: string; run: Run; /** 0 is the first of four. */ place: number; field: Drifter[]; stars: number; /** Three stars here for the first time. */ first: boolean; record: boolean; paid: boolean };
/** Whether the pedal could have moved like that. */
export const areMoves = (l: unknown): l is number[] => Array.isArray(l) && l.length <= 4000 && l.every((n, i) => Number.isInteger(n) && n >= (i ? l[i - 1] : 0) && n < 60_000);
/** Whether a save holds something this game could have written. */
export function isDrift(x: Drift): boolean {
  const whole = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max, by = (l: unknown, max: number) => !!l && typeof l === "object" && !Array.isArray(l) && Object.entries(l).every(([k, n]) => everyTrack.some((t) => t.id === k) && whole(n, max)), o = x?.open;
  return !!x && typeof x.day === "string" && whole(x.used, DRIFT.perDay) && whole(x.n, 1e9) && by(x.best, 1e6) && by(x.stars, 3) && (o === null || (!!o && typeof o.id === "string" && typeof o.car === "string" && everyTrack.some((t) => t.id === o.track) && whole(o.seed, 2 ** 31) && whole(o.power, 1e5) && o.power > 0));
}
