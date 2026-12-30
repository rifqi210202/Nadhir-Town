// The test drive of the dealers: a short lap around the showroom. It costs nothing and pays nothing, so the engine of the game does not have to know about it.
// The ground is that of the driving school: x to the right, z to the viewer, and a heading that grows when the car turns right.
import * as cat from "./catalog.ts";
import { BRAKE, GAS, LEFT, RIGHT } from "./school.ts";

/** Half of the ring road, its corners and its width. The dealer stands in the middle, and `start` is at its gate. */
export const TRACK = { x: 44, z: 29, r: 15, road: 9, start: [-15, 15, 90] as const, /** Nobody drives into the building. */ house: { x0: -13, x1: 21, z0: -16, z1: 8 }, wall: { x: 55, z: 40 } } as const;
export const TEST = { hz: 60, secs: 90, /** With the coupon of a booth. */ vip: 180, base: 1.3 } as const;
export type Test = { /** How long it lasts, in seconds. */ secs: number; tick: number; keys: number; x: number; z: number; h: number; v: number; steer: number; rev: boolean; /** The highest speed so far, in km/h. */ best: number; /** How far round the middle, in radians. */ round: number; laps: number; bump: number; off: boolean; over: boolean };
export const newTest = (secs: number = TEST.secs): Test => ({ secs, tick: 0, keys: 0, x: TRACK.start[0], z: TRACK.start[1], h: (TRACK.start[2] * Math.PI) / 180, v: 0, steer: 0, rev: false, best: 0, round: 0, laps: 0, bump: -99, off: false, over: false });
/** How this car drives: its top speed on the ring, how hard it pulls, and what the dial shows for one metre a second. */
export function feel(model: string) { const m = cat.carModel(model), top = 10 + (6 * (Math.min(360, Math.max(90, m.top)) - 90)) / 270; return { top, pull: 3.4 + (4.6 * Math.min(700, m.power)) / 700, kmh: (m.top * 0.6) / top }; }
/** How far a spot is from the middle of the road. */
export function fromRoad(x: number, z: number) { const a = Math.abs(x) - (TRACK.x - TRACK.r), b = Math.abs(z) - (TRACK.z - TRACK.r); return Math.abs(Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - TRACK.r); }
/** The way from the gate to the road, and the yard in front of the building. */
const paved = (x: number, z: number) => fromRoad(x, z) < TRACK.road / 2 + 0.4 || (Math.abs(x - TRACK.start[0]) < 3.6 && z > 8 && z < TRACK.z) || (x > -21 && x < 23 && z > 7 && z < 16.5);
export function pressTest(t: Test, keys: number) { if (keys & BRAKE && !(t.keys & BRAKE)) t.rev = t.v < 0.15; t.keys = keys; }
/** One sixtieth of a second. */
export function stepTest(t: Test, f: ReturnType<typeof feel>) {
  if (t.over) return; t.tick++; const dt = 1 / TEST.hz, fast = Math.abs(t.v), side = (t.keys & RIGHT ? 1 : 0) - (t.keys & LEFT ? 1 : 0), aim = (side * 0.5) / (1 + (fast / 7.5) ** 2), pace = (side ? 1.9 : 2.8) * dt, top = t.off ? 4.5 : f.top;
  t.steer += Math.max(-pace, Math.min(pace, aim - t.steer));
  if (t.keys & BRAKE && !t.rev) t.v = t.v > 0 ? Math.max(0, t.v - 13 * dt) : Math.min(0, t.v + 13 * dt);
  else if (t.keys & BRAKE) t.v = Math.max(-3, t.v - 3 * dt);
  else if (t.keys & GAS && t.v < top) t.v = t.v < 0 ? Math.min(0, t.v + 13 * dt) : t.v + f.pull * Math.max(0.06, 1 - (t.v / top) ** 2) * dt;
  else t.v = t.v > 0 ? Math.max(0, t.v - (t.off ? 9 : 1.2 + t.v * 0.12) * dt) : Math.min(0, t.v + 2.4 * dt);
  const a = (t.v * Math.tan(t.steer) * dt) / TEST.base, was = Math.atan2(t.z, t.x); t.h += a; t.x += Math.cos(t.h - a / 2) * t.v * dt; t.z += Math.sin(t.h - a / 2) * t.v * dt;
  // The building and the fence stop the car, and it slides along them.
  const hit = () => { if (fast > 1.5 && t.tick - t.bump > 40) t.bump = t.tick; t.v *= 0.9; }, { x0, x1, z0, z1 } = TRACK.house, g = 1.3;
  if (t.x > x0 - g && t.x < x1 + g && t.z > z0 - g && t.z < z1 + g) { const out = [t.x - (x0 - g), x1 + g - t.x, t.z - (z0 - g), z1 + g - t.z], k = out.indexOf(Math.min(...out)); if (k === 0) t.x = x0 - g; else if (k === 1) t.x = x1 + g; else if (k === 2) t.z = z0 - g; else t.z = z1 + g; hit(); }
  if (Math.abs(t.x) > TRACK.wall.x) { t.x = Math.sign(t.x) * TRACK.wall.x; hit(); } if (Math.abs(t.z) > TRACK.wall.z) { t.z = Math.sign(t.z) * TRACK.wall.z; hit(); }
  t.off = !paved(t.x, t.z); t.best = Math.max(t.best, Math.round(Math.abs(t.v) * f.kmh));
  const turn = Math.atan2(t.z, t.x) - was; t.round += Math.atan2(Math.sin(turn), Math.cos(turn)); t.laps = Math.floor(Math.abs(t.round) / (Math.PI * 2)); if (t.tick >= t.secs * TEST.hz) t.over = true;
}
export const secsLeft = (t: Test) => Math.max(0, Math.ceil(t.secs - t.tick / TEST.hz));
