// The stock car race itself: fifteen cars, eight kinds of track, slipstream, contact, heat, one stop at the pits, and sometimes overtime.
// The formula cars of f1.ts race on it too, on their own `circuits`: they have a battery instead of a hot engine, never refuel, and must stop once for tires.
// Like oval.ts it runs in small fixed steps, so the engine drives a race again from the moments something was pressed. Nothing here asks the clock or Math.random.
import { random } from "./race.ts";
type Text = readonly [string, string];

/** Lengths are meters of the track, in which a car is about three and a half long. `tank` is the share of the race that a full tank lasts. */
export const RACE = { cars: 15, hz: 60, lanes: 4, lane: 2.6, half: 6.4, long: 3.9, beside: 2.1, draft: 13, tank: 0.84, pitLane: -10.5, box: -14, pitSpeed: 15, worn: 0.17, swing: 74, zone: 0.16, yellow: 150, overtime: 0.25 } as const;
/** How many formula cars start. */
export const GRID = 12;
/** Kilometers an hour on the speedometer for one meter a second. */
export const KMH = 7;
/** Slowing down without the pedal, and on the brake, in meters a second for every second. */
export const LIFT = 7, BRAKE = 21;

/** Formula cars: how many steps of a race a boost takes to empty the battery, how it fills again, and what it gives. `late` is what a race without a stop costs, in meters. */
export const ERS = { drain: 1 / 5, brake: 0.3, lift: 0.1, idle: 0.022, least: 0.12, pull: 1.4, top: 1.07, late: 700 } as const;
export type CircuitId = "park" | "speed" | "harbor" | "dune" | "alps" | "tropic" | "sakura" | "neon";
export type TrackId = CircuitId | "super" | "sun" | "crater" | "pine" | "valley" | "concrete" | "oasis" | "egg";
export type Kind = "superspeedway" | "intermediate" | "short" | "tri" | "road" | "concrete" | "flat" | "egg" | "gp" | "street";
export type Look = "stadium" | "sunset" | "volcano" | "forest" | "vineyard" | "city" | "desert" | "beach" | "harbor" | "alps" | "tropic" | "sakura" | "neon";
/** `corners` are the points where the straights would meet, and how round each one is. The first straight goes from the last corner to the first, and the finish line is in its middle. */
export type Track = { id: TrackId; name: Text; kind: Kind; type: Text; note: Text; look: Look; laps: number; /** How hard this round is: what it costs and pays goes with it. */ tier: 1 | 2 | 3; corners: [x: number, z: number, r: number][]; grip: number; /** How much the air behind a car helps. */ tow: number; /** How fast the tires wear. */ rough: number; /** Cars may push each other. */ bump?: true; /** A circuit for formula cars. */ gp?: true; color: [string, string] };
const box = (w: number, h: number, r: number): Track["corners"] => [[w / 2, 0, r], [w / 2, -h, r], [-w / 2, -h, r], [-w / 2, 0, r]];
export const tracks: Track[] = [
  { id: "sun", name: ["Mentari Speedway", "Mentari Speedway"], kind: "intermediate", type: ["Oval menengah 1,5 mil", "1.5 mile oval"], note: ["Cepat dan lebar. Lepas gas sedikit sebelum tikungan, lalu gas penuh lagi.", "Fast and wide. Lift a little before the bend, then back on the gas."], look: "sunset", laps: 4, tier: 1, corners: box(300, 130, 60), grip: 26, tow: 1.05, rough: 1, color: ["#ffc46b", "#d1571b"] },
  { id: "crater", name: ["Kawah Bullring", "Crater Bullring"], kind: "short", type: ["Short track", "Short track"], note: ["Pendek dan sempit. Bodi boleh bersenggolan, jadi dorong yang menghalangi.", "Short and tight. Contact is allowed, so push whoever is in the way."], look: "volcano", laps: 5, tier: 1, corners: box(168, 62, 30), grip: 24, tow: 1.03, rough: 1.1, bump: true, color: ["#ff8d6b", "#7d2436"] },
  { id: "pine", name: ["Segitiga Pinus", "Pine Triangle"], kind: "tri", type: ["Tri-oval, 3 tikungan", "Tri-oval, 3 bends"], note: ["Tiga tikungan dengan sudut berbeda. Setiap tikungan punya kecepatan sendiri.", "Three bends, each with its own angle and its own speed."], look: "forest", laps: 4, tier: 1, corners: [[165, 0, 40], [35, -190, 30], [-165, 0, 52]], grip: 25, tow: 1.05, rough: 1, color: ["#9fdc8b", "#1f6b45"] },
  { id: "concrete", name: ["Beton Monolit", "Monolith Concrete"], kind: "concrete", type: ["Oval beton", "Concrete oval"], note: ["Permukaan beton mencengkeram kuat tetapi memakan ban. Jangan telat masuk pit.", "Concrete grips hard but eats tires. Do not pit too late."], look: "city", laps: 4, tier: 2, corners: box(236, 112, 53), grip: 30, tow: 1.04, rough: 1.7, color: ["#d6dbe2", "#5b6675"] },
  { id: "oasis", name: ["Oasis Mile", "Oasis Mile"], kind: "flat", type: ["Oval datar di gurun", "Flat desert oval"], note: ["Tikungannya datar, jadi cengkeraman kecil. Rem lebih awal.", "The bends are flat, so there is little grip. Brake earlier."], look: "desert", laps: 4, tier: 2, corners: [[125, 0, 46], [125, -98, 40], [20, -116, 130], [-125, -98, 40], [-125, 0, 46]], grip: 19, tow: 1.04, rough: 1.15, color: ["#ffd98a", "#b0632a"] },
  { id: "egg", name: ["Telur Pesisir", "Seaside Egg"], kind: "egg", type: ["Oval telur", "Egg oval"], note: ["Satu ujung sempit, satu ujung lebar. Pakai lajur luar di ujung yang lebar.", "One end is tight, the other one wide. Use the outer lane at the wide end."], look: "beach", laps: 4, tier: 2, corners: [[130, 0, 34], [130, -72, 34], [-120, -132, 58], [-120, 0, 58]], grip: 25, tow: 1.05, rough: 1, color: ["#8fdcff", "#1c6fa8"] },
  { id: "valley", name: ["Lembah Anggur", "Vine Valley"], kind: "road", type: ["Road course, kiri dan kanan", "Road course, left and right"], note: ["Belok kiri dan kanan. Rem keras, dan pakai lajur di sisi dalam tikungan.", "Bends to the left and right. Brake hard and use the lane on the inside."], look: "vineyard", laps: 3, tier: 3, corners: [[125, 0, 30], [125, -80, 26], [45, -80, 24], [45, -150, 26], [-40, -150, 28], [-40, -82, 22], [-135, -82, 26], [-135, 0, 34]], grip: 23, tow: 1.03, rough: 1.1, color: ["#c9a6ff", "#5a2f8f"] },
  { id: "super", name: ["Gembul Superspeedway", "Gembul Superspeedway"], kind: "superspeedway", type: ["Superspeedway", "Superspeedway"], note: ["Sangat panjang dan hampir gas penuh. Menempel di belakang mobil lain (drafting) menentukan.", "Very long and almost flat out. Following close behind another car (drafting) decides."], look: "stadium", laps: 3, tier: 3, corners: box(430, 136, 66), grip: 33, tow: 1.1, rough: 0.8, color: ["#ffb27a", "#c22f1c"] },
];
const gp = (id: CircuitId, name: Text, kind: "gp" | "street", type: Text, note: Text, look: Look, laps: number, tier: 1 | 2 | 3, grip: number, tow: number, rough: number, color: [string, string], corners: Track["corners"]): Track => ({ id, name, kind, type, note, look, laps, tier, corners, grip, tow, rough, gp: true, color });
/** The circuits of the formula cars. All of them bend to the left and to the right. */
export const circuits: Track[] = [
  gp("park", ["Sirkuit Taman Hijau", "Green Park Circuit"], "gp", ["Sirkuit klasik di taman", "Classic park circuit"], ["Semua ada sedikit-sedikit: lurus, tikungan cepat, dan satu rem keras.", "A little of everything: straights, fast bends, and one hard stop."], "forest", 4, 1, 36, 1.06, 1, ["#a8e08b", "#1f7a45"], [[150, 0, 34], [172, -72, 26], [98, -98, 24], [112, -168, 30], [0, -192, 40], [-62, -120, 28], [-150, -150, 34], [-168, 0, 36]]),
  gp("speed", ["Autodromo Kilat", "Lightning Autodrome"], "gp", ["Lurus cepat, gas penuh", "Fast straights, flat out"], ["Sirkuit tercepat. Hemat baterai untuk lintasan lurus, dan menempel di belakang lawan.", "The fastest circuit. Save the battery for the straights, and follow closely."], "stadium", 4, 1, 40, 1.1, 0.85, ["#ffc07a", "#c8371c"], [[210, 0, 34], [232, -95, 44], [40, -105, 60], [-30, -152, 44], [-215, -122, 48], [-215, 0, 50]]),
  gp("dune", ["Sirkuit Gurun Bintang", "Desert Star Circuit"], "gp", ["Mengalir di gurun", "Flowing, in the desert"], ["Tikungan panjang di atas pasir yang memakan ban. Jangan telat masuk pit.", "Long bends on sandy ground that eats tires. Do not pit too late."], "desert", 4, 1, 34, 1.05, 1.45, ["#ffd98a", "#b0632a"], [[160, 0, 44], [192, -112, 40], [72, -92, 50], [32, -176, 44], [-72, -162, 40], [-92, -82, 40], [-192, -112, 38], [-176, 0, 40]]),
  gp("alps", ["Puncak Salju Ring", "Snow Peak Ring"], "gp", ["Tikungan jepit di pegunungan", "Hairpins in the mountains"], ["Rem keras, belok tajam, lalu gas lagi. Baterai cepat penuh karena sering mengerem.", "Brake hard, turn tight, and go again. All that braking fills the battery."], "alps", 3, 2, 35, 1.04, 1, ["#cfe8ff", "#3a6ea5"], [[130, 0, 26], [152, -72, 18], [40, -74, 18], [30, -127, 17], [142, -137, 17], [132, -192, 22], [-80, -197, 26], [-92, -130, 18], [-166, -116, 22], [-162, 0, 30]]),
  gp("tropic", ["Sirkuit Khatulistiwa", "Equator Circuit"], "gp", ["Tepi pantai tropis", "Tropical seaside"], ["Udara panas dan tikungan lebar di antara pohon kelapa. Sabar dengan gas.", "Hot air and wide bends between the palms. Be patient with the gas."], "tropic", 4, 2, 34, 1.06, 1.2, ["#8ff0c8", "#0d7f78"], [[170, 0, 38], [197, -82, 30], [112, -132, 36], [62, -86, 26], [-20, -96, 30], [-42, -172, 36], [-150, -182, 34], [-176, 0, 34]]),
  gp("sakura", ["Bukit Sakura", "Sakura Hill"], "gp", ["Teknis, kiri kanan beruntun", "Technical, left and right in a row"], ["Tikungan S beruntun. Aero yang bagus dan ban segar menentukan.", "One S after the other. Good aero and fresh tires decide."], "sakura", 3, 2, 36, 1.04, 1.1, ["#ffc4dc", "#b23a72"], [[140, 0, 30], [176, -60, 22], [122, -96, 20], [166, -142, 20], [110, -187, 26], [30, -152, 30], [-30, -192, 28], [-104, -146, 24], [-72, -84, 15], [-152, -86, 26], [-166, 0, 30]]),
  gp("harbor", ["Pelabuhan Mutiara", "Pearl Harbor Streets"], "street", ["Sirkuit jalanan sempit", "Tight street circuit"], ["Jalan kota di tepi pelabuhan. Pelan, sempit, dan dindingnya dekat sekali.", "City streets along the harbor. Slow, tight, and the walls are very close."], "harbor", 4, 3, 38, 1.03, 0.9, ["#9fe0ff", "#1b4f8f"], [[120, 0, 17], [128, -64, 16], [60, -68, 15], [56, -114, 16], [120, -124, 16], [112, -174, 18], [-20, -178, 20], [-30, -114, 15], [-120, -110, 17], [-125, 0, 18]]),
  gp("neon", ["Kota Neon Malam", "Neon Night City"], "street", ["Sirkuit jalanan malam hari", "Street circuit at night"], ["Balapan malam di bawah lampu. Lurus panjang yang ditutup tikungan siku.", "A night race under the lights. Long straights that end in square corners."], "neon", 3, 3, 38, 1.08, 1, ["#7a5cff", "#1a1440"], [[165, 0, 20], [170, -76, 20], [20, -82, 18], [20, -138, 18], [165, -152, 20], [165, -207, 20], [-150, -212, 24], [-150, 0, 22]]),
];
const every = [...tracks, ...circuits];
export const isTrack = (id: unknown): id is TrackId => every.some((t) => t.id === id);
export const track = (id: string): Track => { const t = every.find((x) => x.id === id); if (!t) throw new Error(`Unknown track: ${id}`); return t; };

/** `side` is -1 for a bend to the left and 1 for one to the right. */
export type Bend = { from: number; to: number; r: number; side: -1 | 1 };
/** One lap as a line with a point for every meter. `h` grows when the road turns right, x goes to the right and z to the viewer. */
export type Loop = { track: Track; lap: number; line: { x: number; z: number; h: number }[]; bends: Bend[]; /** Where the pit lane begins and ends, counted from the finish line. */ pit: { from: number; to: number } };
const made = new Map<string, Loop>();
export function loopOf(id: string): Loop {
  const old = made.get(id); if (old) return old; const t = track(id), n = t.corners.length, line: Loop["line"] = [], bends: Bend[] = [];
  const legs = t.corners.map((c, i) => { const p = t.corners[(i + n - 1) % n], long = Math.hypot(c[0] - p[0], c[1] - p[1]); return { long, h: Math.atan2(c[1] - p[1], c[0] - p[0]) }; });
  const turns = t.corners.map((c, i) => { const d = legs[(i + 1) % n].h - legs[i].h, a = Math.atan2(Math.sin(d), Math.cos(d)); return { a, r: c[2], cut: c[2] * Math.tan(Math.abs(a) / 2) }; });
  // Straights lose what the bends at both ends take. The line begins in the middle of the first one.
  const straight = legs.map((l, i) => l.long - turns[i].cut - turns[(i + n - 1) % n].cut), first = t.corners[n - 1];
  let x = first[0] + Math.cos(legs[0].h) * (turns[n - 1].cut + straight[0] / 2), z = first[1] + Math.sin(legs[0].h) * (turns[n - 1].cut + straight[0] / 2), h = legs[0].h, s = 0;
  const parts: { long: number; turn: number }[] = []; for (let i = 0; i < n; i++) { parts.push({ long: i ? straight[i] : straight[0] / 2, turn: 0 }, { long: turns[i].r * Math.abs(turns[i].a), turn: turns[i].a }); } parts.push({ long: straight[0] / 2, turn: 0 });
  const total = parts.reduce((sum, p) => sum + p.long, 0), count = Math.round(total), step = total / count; let k = 0, done = 0;
  for (const p of parts) { if (p.turn) bends.push({ from: s / step, to: (s + p.long) / step, r: p.long / Math.abs(p.turn), side: p.turn < 0 ? -1 : 1 });
    const x0 = x, z0 = z, h0 = h, at = (d: number) => { if (!p.turn) return { x: x0 + Math.cos(h0) * d, z: z0 + Math.sin(h0) * d, h: h0 }; const r = p.long / p.turn, a = d / r; return { x: x0 + r * (Math.sin(h0 + a) - Math.sin(h0)), z: z0 - r * (Math.cos(h0 + a) - Math.cos(h0)), h: h0 + a }; };
    while (k < count && k * step < done + p.long) { line.push(at(k * step - done)); k++; } const e = at(p.long); x = e.x; z = e.z; h = e.h; done += p.long; s += p.long; }
  const out: Loop = { track: t, lap: count, line, bends, pit: { from: Math.ceil(-straight[0] / 2) + 1, to: Math.floor(straight[0] / 2) - 1 } }; made.set(id, out); return out;
}
export const onLap = (x: Loop, s: number) => ((s % x.lap) + x.lap) % x.lap;
/** The place on the ground this far along the lap and this far to the right of the middle. */
export function spotAt(x: Loop, s: number, off = 0) { const p = onLap(x, s), i = Math.floor(p), f = p - i, a = x.line[i % x.lap], b = x.line[(i + 1) % x.lap], h = a.h + Math.atan2(Math.sin(b.h - a.h), Math.cos(b.h - a.h)) * f; return { x: a.x + (b.x - a.x) * f - Math.sin(h) * off, z: a.z + (b.z - a.z) * f + Math.cos(h) * off, h }; }
/** The bend this place is in, or the next one, and how many meters away it is. 0 means inside. */
export function bendAt(x: Loop, s: number): { bend: Bend; away: number; k: number } { const p = onLap(x, s); for (let k = 0; k < x.bends.length; k++) if (p < x.bends[k].to) return { bend: x.bends[k], away: Math.max(0, x.bends[k].from - p), k }; return { bend: x.bends[0], away: x.lap - p + x.bends[0].from, k: 0 }; }
/** Lane 0 is the one on the left: the inside of an oval. */
export const laneAt = (lane: number) => (lane - (RACE.lanes - 1) / 2) * RACE.lane;

/** What a car can do, next to a plain one with 1 everywhere. `zone` and `box` are for the pits, `calm` and `nerve` come from the driver. */
export type Spec = { top: number; pull: number; grip: number; brake: number; wear: number; heat: number; tow: number; /** Wider green zone in the box. */ zone: number; /** How long everything in the box takes. */ box: number; /** How long the tires hold on beyond their limit. */ calm: number; /** The start after a yellow flag. */ nerve: number };
export const PLAIN: Spec = { top: 1, pull: 1, grip: 1, brake: 1, wear: 1, heat: 1, tow: 1, zone: 0, box: 1, calm: 1, nerve: 1 };
export const TOP = 41;
/** The highest speed that holds in this bend. The inside is shorter but tighter, and worn tires hold less. */
export const holds = (x: Loop, b: Bend, off: number, wear: number, grip: number) => Math.sqrt(x.track.grip * grip * (b.r - b.side * 1.3 * off)) * (1 - RACE.worn * wear);

export type Wheel = "perfect" | "good" | "slow";
/** One car. `s` counts from the finish line and goes on over the laps, `off` is meters to the right of the middle. */
export type Racer = { s: number; v: number; lane: number; off: number; /** 0 rolls, 1 is on the gas, 2 on the brake. */ foot: 0 | 1 | 2; gas: boolean; brake: boolean; wear: number; fuel: number; heat: number; /** Steps the hot engine still runs slowly. */ limp: number; /** What is left in the battery of a formula car, and whether it is being used. */ charge: number; boost: boolean; /** 0 on the track, 1 on the way to its box, 2 in the box, 3 on the way out. */ pit: 0 | 1 | 2 | 3; call: boolean; stops: number; box: number; swing: number; busy: number; wheels: Wheel[]; push: number; /** Follows another car closely. */ draft: boolean; laps: number; lapFrom: number; best: number; /** When it was last pushed, to show it. */ hit: number };
type Mind = { skill: number; pit: number; miss: number; seen: number; look: number; stop: number; rnd: () => number };
export type Race = { tick: number; cars: Racer[]; specs: Spec[]; /** How many laps this race has. Overtime adds one. */ laps: number; /** Overtime comes when the last lap would begin. */ extra: boolean; /** Steps the field still waits behind the yellow flag. */ yellow: number; overtime: boolean; walls: number; wide: number; bumps: number; blocked: number; passed: number; place: number; late: number; over: boolean; minds: Mind[] };
export const ME = 0;
export const placeNow = (r: Race) => 1 + r.cars.filter((c, i) => i !== ME && c.s > r.cars[ME].s).length;
/** Everybody else in the race. `skill` goes from 0 to 1. */
export type Other = { skill: number; spec: Spec };
const mindOf = (skill: number, laps: number, rnd: () => number): Mind => ({ skill, pit: Math.floor(rnd() * (laps - 1)), miss: 0, seen: -1, look: Math.floor(rnd() * 20), stop: Math.round(230 + (1 - skill) * 150 + rnd() * 50), rnd: random(Math.floor(rnd() * 2 ** 31)) });
/** The best of the others stand in front. `slot` says how many of them start before you. */
export function newRace(x: Loop, me: Spec, others: readonly Other[], seed: number, slot: number): Race {
  const rnd = random(seed * 7 + 3), order = others.map((o, i) => ({ i: i + 1, k: o.skill + rnd() * 0.25 })).sort((a, b) => b.k - a.k).map((y) => y.i); order.splice(slot, 0, ME); const extra = !x.track.gp && random(seed * 11 + 17)() < RACE.overtime;
  const cars = Array.from({ length: others.length + 1 }, (_, i): Racer => { const at = order.indexOf(i), lane = at % 2 ? 2 : 1; return { s: -(5 + Math.floor(at / 2) * 5.6 + (at % 2) * 1.4), v: 0, lane, off: laneAt(lane), foot: 0, gas: false, brake: false, wear: 0, fuel: 1, heat: 0.2, limp: 0, charge: 1, boost: false, pit: 0, call: false, stops: 0, box: 0, swing: 0, busy: 0, wheels: [], push: 0, draft: false, laps: 0, lapFrom: 0, best: 0, hit: -999 }; });
  return { tick: 0, cars, specs: [me, ...others.map((o) => o.spec)], laps: x.track.laps, extra, yellow: 0, overtime: false, walls: 0, wide: 0, bumps: 0, blocked: -999, passed: 0, place: slot + 1, late: 0, over: false, minds: [0, ...others.map((o) => o.skill)].map((k) => mindOf(k, x.track.laps, rnd)) };
}
export const zoneOf = (q: Spec) => RACE.zone + q.zone;
/** Where the marker of the box stands, 0 to 1. It goes there and back. */
export const markAt = (c: Pick<Racer, "swing">) => { const k = (c.swing % RACE.swing) / RACE.swing; return k < 0.5 ? k * 2 : 2 - k * 2; };
export const boxOf = (x: Loop, i: number) => x.pit.from + 13 + ((x.pit.to - x.pit.from - 25) * i) / ((x.track.gp ? GRID : RACE.cars) - 1);
/** Is there room beside the car for a move to this lane? */
const roomAt = (r: Race, i: number, lane: number, gap: number = RACE.long) => { const at = laneAt(lane), s = r.cars[i].s; for (let k = 0; k < r.cars.length; k++) { const o = r.cars[k]; if (k !== i && Math.abs(o.off - at) < RACE.beside && Math.abs(o.s - s) < gap) return false; } return true; };

/** What can be pressed. In the box the gas is the wrench. */
export const GAS_OFF = 0, GAS_ON = 1, LEFT = 2, RIGHT = 3, PIT = 4, BRAKE_ON = 5, BRAKE_OFF = 6, BOOST = 7;
export function press(x: Loop, r: Race, i: number, code: number) {
  const c = r.cars[i], q = r.specs[i]; if (r.over) return;
  if (code === GAS_OFF) c.gas = false; else if (code === BRAKE_ON) c.brake = true; else if (code === BRAKE_OFF) c.brake = false;
  else if (code === GAS_ON) { c.gas = true; if (c.pit === 2 && !c.busy && c.wheels.length < 4) { const m = Math.abs(markAt(c) - 0.5), z = zoneOf(q), w: Wheel = m <= z * 0.45 ? "perfect" : m <= z ? "good" : "slow"; c.wheels.push(w); c.busy = Math.max(6, Math.round((w === "perfect" ? 16 : w === "good" ? 34 : 70) * q.box)); } }
  else if (code === PIT) { if (!c.pit) c.call = !c.call; }
  else if (code === BOOST) { if (x.track.gp && !c.pit) c.boost = !c.boost && c.charge >= ERS.least; }
  else if (!c.pit && !r.yellow) { const by = code === LEFT ? -1 : 1, to = c.lane + by; if (to < 0 || to >= RACE.lanes) return; if (roomAt(r, i, to)) { c.lane = to; return; } if (!x.track.bump) { if (i === ME) r.blocked = r.tick; return; }
    // Where contact is allowed, the car next to you gets a push, if there is somewhere for it to go.
    const k = r.cars.findIndex((o, n) => n !== i && !o.pit && Math.abs(o.off - laneAt(to)) < RACE.beside && Math.abs(o.s - c.s) < RACE.long), o = r.cars[k]; if (!o) return; o.hit = c.hit = r.tick; if (i === ME || k === ME) r.bumps++; c.v *= 0.97; if (o.lane === to && to + by >= 0 && to + by < RACE.lanes && roomAt(r, k, to + by)) { o.lane = to + by; o.v *= 0.93; c.lane = to; } else o.v *= 0.97; }
}

/** What a driver of the computer does now. The better, the later on the brake and the closer to the limit. */
function think(x: Loop, r: Race, i: number, m: Mind, tell: (code: number) => void) {
  const c = r.cars[i], q = r.specs[i], bad = 1 - m.skill, { bend, away, k } = bendAt(x, c.s), turn = Math.floor(c.s / x.lap) * x.bends.length + k; if (turn !== m.seen) { m.seen = turn; m.miss = m.rnd(); }
  const foot = (f: 0 | 1 | 2) => { if (c.gas !== (f === 1)) tell(f === 1 ? GAS_ON : GAS_OFF); if (c.brake !== (f === 2)) tell(f === 2 ? BRAKE_ON : BRAKE_OFF); };
  if (c.pit) { if (c.pit !== 2) foot(0); return; }
  const goal = holds(x, bend, laneAt(c.lane), c.wear, q.grip) * (0.992 - bad * (0.07 + 0.11 * m.miss)), rate = LIFT + (BRAKE * q.brake - LIFT) * 0.8, far = Math.max(0, (c.v * c.v - goal * goal) / (2 * rate)) * (1.05 + bad * 0.5) + 1; foot(away > 0 ? (away > far || c.v < goal ? 1 : 2) : c.v < goal ? 1 : c.v > goal * 1.04 ? 2 : 0);
  if (!c.call && c.stops === 0 && c.laps >= m.pit && onLap(x, c.s) > x.lap * 0.5) tell(PIT);
  if (x.track.gp) { const room = away > 0 && away > far + 25; if (c.boost ? !room || c.charge < 0.02 : room && c.gas && c.charge > 0.45 + bad * 0.4 && m.miss < 0.35 + m.skill * 0.65) tell(BOOST); }
  if (r.tick < m.look) return; m.look = r.tick + 12 + Math.round(bad * 46 * m.rnd()); if (c.call && x.lap - onLap(x, c.s) < 80 - x.pit.from) { if (c.lane > 0) tell(LEFT); return; }
  const clear = (to: number, ahead: number) => to >= 0 && to < RACE.lanes && roomAt(r, i, to, RACE.long + 1.4) && !r.cars.some((o, n) => n !== i && Math.abs(o.off - laneAt(to)) < RACE.beside && o.s > c.s && o.s - c.s < ahead && o.v < c.v + 1);
  const slow = r.cars.find((o, n) => n !== i && Math.abs(o.off - c.off) < RACE.beside && o.s > c.s && o.s - c.s < RACE.long + 4.5 && o.v < c.v + 1.2), inside = bend.side < 0 ? -1 : 1;
  if (slow) { for (const by of [inside, -inside]) if (clear(c.lane + by, RACE.long + 6)) { tell(by < 0 ? LEFT : RIGHT); return; } }
  else if (away > far + 14 && away < 130 && clear(c.lane + inside, RACE.long + 9)) tell(inside < 0 ? LEFT : RIGHT);
}
/** What the pedals should do now for a clean lap. */
export function advice(x: Loop, r: Race): "gas" | "lift" | "brake" {
  const c = r.cars[ME], q = r.specs[ME], { bend, away } = bendAt(x, c.s), limit = holds(x, bend, laneAt(c.lane), c.wear, q.grip) * 0.985, over = c.v * c.v - limit * limit; if (over <= 0) return "gas";
  if (!away) return c.v > limit * 1.05 ? "brake" : "lift"; if (away > over / (2 * LIFT) + 2) return "gas"; return away > over / (2 * BRAKE * q.brake * 0.85) + 4 && c.v < limit * 1.18 ? "lift" : away > over / (2 * BRAKE * q.brake * 0.85) + 4 ? "gas" : "brake";
}

/** The yellow flag: everybody lines up again in the same order, and two laps are left. */
function lineUp(x: Loop, r: Race) {
  const line = (r.laps - 1) * x.lap, order = r.cars.map((_, i) => i).sort((a, b) => r.cars[b].s - r.cars[a].s || a - b); r.overtime = true; r.extra = false; r.yellow = RACE.yellow; r.laps++;
  order.forEach((i, at) => { const c = r.cars[i], lane = at % 2 ? 2 : 1; Object.assign(c, { s: line - (4 + Math.floor(at / 2) * 5.6 + (at % 2) * 1.4), v: 0, lane, off: laneAt(lane), laps: r.laps - 2, lapFrom: r.tick, heat: Math.min(c.heat, 0.3), limp: 0, push: 0, fuel: Math.max(c.fuel, 0.75), wear: c.wear * 0.6, call: false, pit: 0, busy: 0 }); });
}
/** One step of a sixtieth of a second for everybody. Changes `r`. */
export function step(x: Loop, r: Race) {
  if (r.over) return; const dt = 1 / RACE.hz, t = x.track, all = t.laps * x.lap, n = r.cars.length; r.tick++;
  if (r.yellow) { r.yellow--; for (const c of r.cars) c.lapFrom = r.tick; return; }
  for (let i = 1; i < n; i++) think(x, r, i, r.minds[i], (code) => press(x, r, i, code));
  for (let i = 0; i < n; i++) {
    const c = r.cars[i], q = r.specs[i], { bend, away } = bendAt(x, c.s), m = r.minds[i], p = onLap(x, c.s), rel = p > x.lap / 2 ? p - x.lap : p; c.foot = c.brake ? 2 : c.gas ? 1 : 0;
    if (c.pit) {
      const box = boxOf(x, i); c.heat = Math.max(0, c.heat - 0.1 * dt);
      c.boost = false; if (c.pit === 1) { const left = box - rel, want = Math.min(RACE.pitSpeed, Math.sqrt(Math.max(0, 2 * 12 * left))); c.v = c.v > want ? Math.max(want, c.v - 30 * dt) : Math.min(want, c.v + 14 * dt); if (left < 0.35) { c.pit = 2; c.v = 0; c.box = c.swing = c.busy = 0; c.wheels = []; } else c.v = Math.max(c.v, 1.2); }
      else if (c.pit === 2) { c.box++; c.fuel = t.gp ? 1 : Math.min(1, c.fuel + 1 / (125 * q.box));
        if (i !== ME) { if (c.box >= m.stop * q.box) c.wheels = ["good", "good", "good", "good"]; }
        else if (c.busy) { if (--c.busy === 0) c.swing = 0; } else if (c.wheels.length < 4 && ++c.swing >= RACE.swing * 3) { c.wheels.push("slow"); c.busy = 40; }
        if (c.wheels.length === 4 && !c.busy && c.fuel >= 1) { c.pit = 3; c.wear = 0; c.heat = 0.1; c.stops++; c.call = false; } }
      else { c.v = Math.min(RACE.pitSpeed + Math.max(0, rel - x.pit.to + 14) * 0.9, c.v + 14 * dt); if (rel >= x.pit.to) { c.pit = 0; c.lane = 0; } }
    } else {
      // The air behind another car pulls you along, but it also cools the engine less.
      c.draft = false; for (let k = 0; k < n; k++) { const o = r.cars[k]; if (k !== i && !o.pit && o.s > c.s + RACE.long * 0.6 && o.s - c.s < RACE.draft && Math.abs(o.off - c.off) < 1.7) { c.draft = true; break; } }
      const tow = c.draft ? 1 + (t.tow - 1) * q.tow : 1, max = c.fuel <= 0 ? 10 : TOP * q.top * (i === ME ? 1 : 0.965 + 0.035 * m.skill) * tow * (c.limp ? 0.84 : 1) * (c.boost ? ERS.top : 1), fresh = r.overtime && c.s < (r.laps - 1) * x.lap - x.lap * 0.6 ? q.nerve : 1;
      if (c.foot === 1) c.v += (max - c.v) * 0.46 * q.pull * fresh * (c.draft ? 1.2 : 1) * (c.boost ? ERS.pull : 1) * dt; else c.v = Math.max(0, c.v - (c.foot === 2 ? BRAKE * q.brake : LIFT) * dt); if (c.v > max) c.v -= (c.v - max) * 1.6 * dt;
      if (t.gp) { if (c.boost && c.foot === 1) { c.charge = Math.max(0, c.charge - ERS.drain * dt); if (!c.charge) c.boost = false; } else c.charge = Math.min(1, c.charge + (c.foot === 2 && c.v > 6 ? ERS.brake : c.foot === 0 && c.v > 6 ? ERS.lift : ERS.idle) * dt); }
      else if (c.limp) { if (!--c.limp) c.heat = 0.55; } else { c.heat = Math.max(0, Math.min(1, c.heat + (c.foot === 1 ? 0.011 + (c.draft ? 0.036 : 0) : -0.05) * q.heat * dt - (c.draft ? 0 : 0.004) * dt)); if (c.heat >= 1) c.limp = 260; }
      const limit = holds(x, bend, c.off, c.wear, q.grip), over = away ? 0 : c.v / limit - 1;
      if (over > 0) { c.v -= (c.v - limit) * 1.5 * dt; c.wear = Math.min(1, c.wear + over * 0.55 * dt * q.wear); c.push += Math.max(0, over - 0.015) * 20 * dt * q.calm; } else c.push = Math.max(0, c.push - 1.5 * dt);
      // Too fast: the car slides to the outside, and at last into the wall.
      if (c.push >= 1) { c.push = 0; const to = c.lane - bend.side; if (to >= 0 && to < RACE.lanes) { if (roomAt(r, i, to, RACE.long * 0.8)) c.lane = to; else c.v *= 0.9; if (i === ME) r.wide++; } else { c.v *= 0.74; c.wear = Math.min(1, c.wear + 0.05); if (i === ME) r.walls++; } }
      if (c.call && rel >= x.pit.from && rel < x.pit.from + 2) c.pit = 1;
    }
    // Nobody drives through anybody.
    if (c.pit !== 2) { let f = -1; for (let k = 0; k < n; k++) { const o = r.cars[k]; if (k !== i && o.pit !== 2 && o.s >= c.s && o.s - c.s < RACE.long && Math.abs(o.off - c.off) < RACE.beside && (o.s > c.s || k < i)) { f = k; break; } }
      if (f >= 0) { const o = r.cars[f]; if (t.bump && !c.pit && !o.pit && c.v > o.v + 2.5 && r.tick - o.hit > 50) { o.hit = c.hit = r.tick; o.push += 0.55; o.v += 1; if (i === ME || f === ME) r.bumps++; } c.v = Math.min(c.v, Math.max(c.pit ? 1.2 : 0, o.v - (o.s - c.s < RACE.long * 0.8 ? 2 : 0))); } }
    const aim = c.pit === 0 ? laneAt(c.lane) : c.pit === 3 ? (rel > x.pit.to - 9 ? laneAt(0) : RACE.pitLane) : boxOf(x, i) - rel < 9 ? RACE.box : RACE.pitLane, side = (c.pit ? 7.5 : 5.2) * dt * Math.min(1, /* also a car that was stopped finds its way around */ 0.2 + c.v / 8); c.off += Math.max(-side, Math.min(side, aim - c.off));
    const gone = c.v * dt * (away || c.pit ? 1 : bend.r / (bend.r - bend.side * c.off)); c.s += gone; if (!c.pit) { if (!t.gp) c.fuel = Math.max(0, c.fuel - gone / (all * RACE.tank)); c.wear = Math.min(1, c.wear + (gone / (all * 0.8)) * t.rough * q.wear); }
    if (c.s >= (c.laps + 1) * x.lap) { c.laps++; const took = r.tick - c.lapFrom; c.lapFrom = r.tick; if (!c.best || took < c.best) c.best = took; }
  }
  if (r.extra && r.cars.some((c) => c.s >= (r.laps - 1) * x.lap)) { lineUp(x, r); r.place = placeNow(r); return; }
  const place = placeNow(r); if (place < r.place && !r.cars[ME].pit) r.passed += r.place - place; r.place = place;
  // The race ends when you are there, or ten seconds after everybody else was.
  const end = r.laps * x.lap; if (r.cars[ME].s >= end || r.tick >= RACE.hz * 300 || (n > 1 && r.cars.every((c, i) => i === ME || c.s >= end) && ++r.late > RACE.hz * 10)) r.over = true;
}
/** `moves` holds a step and what was pressed then, in turn. */
export function driveRace(id: string, me: Spec, others: readonly Other[], seed: number, slot: number, moves: readonly number[]): Race {
  const x = loopOf(id), r = newRace(x, me, others, seed, slot); let n = 0; while (!r.over) { while (n < moves.length && moves[n] <= r.tick) { press(x, r, ME, moves[n + 1]); n += 2; } step(x, r); } return r;
}
/** The race of a driver of the computer in your car, for the tests and to set the skills of the others. */
export function botMoves(id: string, me: Spec, others: readonly Other[], seed: number, slot: number, skill: number): number[] {
  const x = loopOf(id), r = newRace(x, me, others, seed, slot), moves: number[] = [], m = mindOf(skill, x.track.laps, random(seed + 99)), tell = (code: number) => { moves.push(r.tick, code); press(x, r, ME, code); };
  while (!r.over) { const c = r.cars[ME]; if (!r.yellow) { think(x, r, ME, m, tell); if (c.pit === 2 && !c.busy && c.wheels.length < 4) { if (c.gas) tell(GAS_OFF); if (Math.abs(markAt(c) - 0.5) < 0.05 + (1 - skill) * 0.2) tell(GAS_ON); } } step(x, r); } return moves;
}
/** The drivers as they came in: 0 is you, and every other number one of the others. The gap is in seconds behind the first. */
export function resultOf(r: Race, /** Formula cars that never stopped for tires lose this many meters. */ late = 0): { who: number; gap: number }[] { const list = r.cars.map((c, i) => ({ who: i, s: c.s - (c.stops ? 0 : late) })).sort((a, b) => b.s - a.s || a.who - b.who); return list.map((c) => ({ who: c.who, gap: Math.round(((list[0].s - c.s) / 34) * 100) / 100 })); }
/** Whether somebody could have pressed that. */
export const areMoves = (l: unknown): l is number[] => Array.isArray(l) && l.length <= 12_000 && l.length % 2 === 0 && l.every((n, i) => Number.isInteger(n) && n >= 0 && (i % 2 ? n <= BOOST : n >= (i ? l[i - 2] : 0) && n < 60_000));
