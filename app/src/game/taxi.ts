// The online taxi: pick somebody up, drive through the town, and stop where they want to go. There is always an order, so you can drive at any time.
// It drives like the school does: 60 steps a second, only the keys are sent, and the engine of the game drives the whole ride again. Lights and other cars follow from the seed and the clock of the ride, so they are the same every time.
// The town: x to the right, z to the viewer. Streets cross every `block`, and people drive on the left.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
import { BRAKE, GAS, LEFT, middle, press, RIGHT, roll, SCHOOL, touch, type Pose } from "./school.ts";

type Text = readonly [string, string];
type Spot = readonly [x: number, z: number];
export const TAXI = { level: 3, hz: 60, most: 18_000, cols: 6, rows: 5, block: 22, road: 3.8, walk: 1.4, lane: 1.9, base: 40, far: 1.1, perLevel: 0.05, points: 50, good: 45, leave: 25, calm: 40 / SCHOOL.kmh, xp: [4, 6, 9], keep: 20 } as const;
/** What a passenger takes off the rating, in tenths of a star. */
export const costs = { crash: 8, red: 6, curb: 2, fast: 3 } as const;
export type FaultId = keyof typeof costs;
const { block: B, road: R, walk, lane: LANE } = TAXI, WIDE = (TAXI.cols - 1) * B, DEEP = (TAXI.rows - 1) * B, WALL = R + walk;
export const town = { wide: WIDE, deep: DEEP, wall: WALL } as const;

/** 0 looks along x, 1 along z, 2 and 3 back again. */
type Dir = 0 | 1 | 2 | 3;
type Node = readonly [c: number, r: number];
const ways = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const, dir = (d: number) => (((d % 4) + 4) % 4) as Dir, angle = (d: Dir) => (d * Math.PI) / 2;
/** The left lane, seen from the middle of the street. */
const lane = (d: Dir) => [ways[dir(d - 1)][0] * LANE, ways[dir(d - 1)][1] * LANE] as const;
const inTown = (c: number, r: number) => c >= 0 && r >= 0 && c < TAXI.cols && r < TAXI.rows;

/** Somewhere to stop, in the middle of the street from junction `c`, `r` to the next one along x or z. `side` is where the door is. */
export type Place = { id: string; name: Text; c: number; r: number; along: "x" | "z"; side: -1 | 1; color: string };
const place = (id: string, name: Text, c: number, r: number, along: "x" | "z", side: -1 | 1, color: string): Place => ({ id, name, c, r, along, side, color });
/** Their order is what a save counts, so new ones go at the end. The office comes first. */
export const places: Place[] = [
  place("office", ["Kantor taxi", "Taxi office"], 2, 2, "x", 1, "#22b573"), place("station", ["Stasiun", "Train station"], 0, 0, "x", 1, "#e8443a"), place("market", ["Pasar pagi", "Morning market"], 3, 1, "x", -1, "#ff9a2e"),
  place("hospital", ["Rumah sakit", "Hospital"], 4, 0, "z", -1, "#e8f1f8"), place("campus", ["Kampus", "University"], 1, 3, "x", -1, "#8a5cf0"), place("mall", ["Mal", "Shopping mall"], 3, 3, "x", 1, "#ff5fa2"),
  place("hotel", ["Hotel", "Hotel"], 5, 1, "z", -1, "#c99a3b"), place("beach", ["Pantai", "Beach"], 0, 4, "x", -1, "#35b8e0"), place("stadium", ["Stadion", "Stadium"], 4, 4, "x", -1, "#2f9a48"),
  place("school", ["Sekolah", "School"], 1, 1, "z", -1, "#ffc21a"), place("zoo", ["Kebun binatang", "Zoo"], 0, 2, "z", 1, "#7cc84a"), place("museum", ["Museum", "Museum"], 2, 0, "z", 1, "#b5763f"),
  place("harbor", ["Pelabuhan", "Harbor"], 2, 4, "x", -1, "#1f6fc4"), place("cafe", ["Kafe atap", "Rooftop cafe"], 3, 2, "z", 1, "#8f5128"), place("park", ["Taman kota", "City park"], 1, 2, "x", -1, "#3fae3c"), place("cinema", ["Bioskop", "Cinema"], 4, 2, "x", 1, "#d3121d"),
];
export const placeAt = (p: Place): { x: number; z: number; /** Which way you drive when the door is on your left. */ d: Dir; door: Spot } => {
  const x = p.c * B + (p.along === "x" ? B / 2 : 0), z = p.r * B + (p.along === "z" ? B / 2 : 0), d: Dir = p.along === "x" ? (p.side < 0 ? 0 : 2) : p.side > 0 ? 1 : 3; return { x, z, d, door: p.along === "x" ? [x, z + p.side * (R + 0.75)] : [x + p.side * (R + 0.75), z] };
};
/** The rear axle of a car that stands in the left lane of a place. */
const poseAt = (p: Place, d = placeAt(p).d): Pose => { const at = placeAt(p), l = lane(d); return { x: at.x + l[0] - ways[d][0] * SCHOOL.base * 0.5, z: at.z + l[1] - ways[d][1] * SCHOOL.base * 0.5, h: angle(d) }; };

/** The junctions with lights. The rest have none: look and go. */
export const lights: Node[] = [[1, 1], [3, 1], [2, 3], [4, 3], [2, 2], [4, 2]];
const CYCLE = 780, GREEN = 300;
/** What the lights of a junction show to those who drive along x (or along z). */
export function signal([c, r]: Node, tick: number, alongX: boolean): "green" | "yellow" | "red" { const at = (tick + c * 190 + r * 310 + (alongX ? 0 : CYCLE / 2)) % CYCLE; return at < GREEN ? "green" : at < GREEN + 80 ? "yellow" : "red"; }
/** The white line is this far before the middle of the junction. */
export const LINE = R + 0.9;

/** Which junction is ahead, and which way the car looks. */
export function facing(p: Pose): { node: Node; d: Dir } {
  const m = middle(p), d = dir(Math.round(p.h / (Math.PI / 2))), clamp = (n: number, most: number) => Math.max(0, Math.min(most, n)), next = (v: number, up: boolean) => (up ? Math.ceil((v - R) / B) : Math.floor((v + R) / B)), row = (v: number) => Math.round(v / B);
  return { d, node: d % 2 ? [clamp(row(m.x), TAXI.cols - 1), clamp(next(m.z, d === 1), TAXI.rows - 1)] : [clamp(next(m.x, d === 0), TAXI.cols - 1), clamp(row(m.z), TAXI.rows - 1)] };
}
export type Route = { nodes: Node[]; /** Which way you drive at each junction, the last one is how you arrive. */ turns: Dir[]; d: Dir; to: Place; far: number };
/** The shortest way to a place without turning around in the street. */
export function routeTo(p: Pose, to: Place): Route {
  const { node, d } = facing(p), at = placeAt(to), m = middle(p), ahead = (at.x - m.x) * ways[d][0] + (at.z - m.z) * ways[d][1], same = (to.along === "x") === (d % 2 === 0) && Math.abs(d % 2 ? at.x - m.x : at.z - m.z) < B / 2;
  if (same && ahead > -2 && ahead < B - R && Math.abs(ahead) <= Math.abs((node[0] * B - m.x) * ways[d][0] + (node[1] * B - m.z) * ways[d][1]) + 0.5) return { nodes: [], turns: [], d, to, far: Math.max(0, ahead) };
  type Mark = { node: Node; d: Dir; cost: number; from: Mark | null; done?: true; end?: true }; const seen = new Map<string, Mark>(), first: Mark = { node, d, cost: Math.abs((node[0] * B - m.x) * ways[d][0] + (node[1] * B - m.z) * ways[d][1]), from: null }; seen.set(`${node}/${d}`, first);
  const last = (n: Node, e: Dir) => { const [c, r] = [Math.min(n[0], n[0] + ways[e][0]), Math.min(n[1], n[1] + ways[e][1])]; return c === to.c && r === to.r && (e % 2 === 0) === (to.along === "x"); };
  for (;;) {
    let now: Mark | null = null; for (const k of seen.values()) if (!k.done && (!now || k.cost < now.cost)) now = k; if (!now) throw new Error("No way there");
    if (now.end) { const nodes: Node[] = [], turns: Dir[] = []; for (let k: Mark | null = now; k?.from; k = k.from) { nodes.unshift(k.from.node); turns.unshift(k.d); } return { nodes, turns, d, to, far: now.cost }; }
    now.done = true;
    for (const turn of [0, 1, 3]) { const e = dir(now.d + turn), [c, r] = [now.node[0] + ways[e][0], now.node[1] + ways[e][1]]; if (!inTown(c, r)) continue; const end = last(now.node, e), key = end ? "end" + e : `${c},${r}/${e}`, cost = now.cost + (end ? B / 2 : B) + (turn ? 4 : 0) + (end && e !== at.d ? 6 : 0), old = seen.get(key); if (!old || cost < old.cost) seen.set(key, { node: [c, r], d: e, cost, from: now, ...(end && { end }) }); }
  }
}
/** The middle of the left lane as poses, a quarter apart, with round corners. */
function smooth(from: Pose, d: Dir, nodes: readonly Node[], turns: readonly Dir[], end: Spot): Pose[] {
  const out: Pose[] = [], l0 = lane(d); let x = d % 2 ? Math.round(from.x / B) * B + l0[0] : from.x, z = d % 2 ? from.z : Math.round(from.z / B) * B + l0[1], h = d;
  const go = (tx: number, tz: number, e: Dir) => { const far = (tx - x) * ways[e][0] + (tz - z) * ways[e][1], n = Math.max(0, Math.round(far / 0.25)); for (let i = 1; i <= n; i++) out.push({ x: x + ((tx - x) * i) / n, z: z + ((tz - z) * i) / n, h: angle(e) }); if (n) { x = tx; z = tz; } };
  nodes.forEach(([c, r], i) => {
    const e = turns[i]; if (e === h) return; const right = dir(h + 1) === e, k = right ? 4.6 : 3, a = lane(h), b = lane(e), px = c * B + a[0] + b[0], pz = r * B + a[1] + b[1]; go(px - ways[h][0] * k, pz - ways[h][1] * k, h);
    const ox = px - ways[h][0] * k + ways[e][0] * k, oz = pz - ways[h][1] * k + ways[e][1] * k, n = Math.round((k * Math.PI) / 2 / 0.25), s = right ? 1 : -1; for (let q = 1; q <= n; q++) { const f = angle(h) + (s * (Math.PI / 2) * q) / n; out.push({ x: ox + Math.sin(f) * k * s, z: oz - Math.cos(f) * k * s, h: f }); } x = px + ways[e][0] * k; z = pz + ways[e][1] * k; h = e;
  });
  go(end[0], end[1], h); return out;
}
/** The way on the ground, for the arrows on the road and for the computer that drives. */
export const wayOf = (p: Pose, r: Route): Pose[] => { const e = r.turns.length ? r.turns[r.turns.length - 1] : r.d, to = placeAt(r.to), l = lane(e); return smooth(middle(p) as Pose, r.d, r.nodes, r.turns, [to.x + l[0], to.z + l[1]]); };

/** Other cars drive around blocks that nobody else drives around, always to the left, so they never get in each other's way. */
const rounds = [[0, 0, 1, 1], [1, 0, 3, 1], [3, 0, 4, 2], [4, 0, 5, 1], [4, 1, 5, 3], [0, 1, 1, 3], [1, 1, 2, 2], [2, 1, 3, 3], [1, 2, 2, 4], [3, 2, 4, 3], [0, 3, 1, 4], [2, 3, 4, 4], [4, 3, 5, 4]] as const;
const loops = rounds.map(([a, b, c, d]) => {
  const corners: Node[] = [[a, d], [c, d], [c, b], [a, b]], poses: Pose[] = []; corners.forEach(([x, z], i) => { const h = dir(4 - i), l = lane(h), [ex, ez] = corners[(i + 1) % 4], n = (Math.abs(ex - x) + Math.abs(ez - z)), nodes: Node[] = [[ex, ez]], half: Spot = [x * B + ways[h][0] * 11 + l[0], z * B + ways[h][1] * 11 + l[1]], e = dir(h - 1), m = lane(e), out: Spot = [ex * B + ways[e][0] * 11 + m[0], ez * B + ways[e][1] * 11 + m[1]]; if (n) poses.push(...smooth({ x: half[0], z: half[1], h: angle(h) }, h, nodes, [e], out)); });
  return { poses, corners };
});
export const looks = [["honda-brio-2019", "#ffc21a"], ["vw-beetle-1967", "#4fb4ff"], ["honda-brio-2019", "#e8443a"], ["vw-beetle-1967", "#7cc84a"], ["honda-brio-2019", "#eef3f7"]] as const;
/** `s` is how far it is around its blocks, in quarters. */
export type Car = { loop: number; s: number; v: number; look: number };
export const carPose = (c: Car): Pose => { const { poses } = loops[c.loop], i = Math.floor(c.s) % poses.length, a = poses[i], b = poses[(i + 1) % poses.length], k = c.s - Math.floor(c.s); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, h: a.h }; };

export type Mood = "plain" | "hurry" | "calm";
export type Rider = { name: string; look: cat.Look; says: Text };
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
/** Made-up people. What they say on the way has nothing to do with the job. */
export const riders: Rider[] = [
  { name: "Bu Lastri", look: look({ skin: "#d9995f", hat: "hijab", face: "smile", top: "batik", bottom: "black" }), says: ["Aku sudah hafal jalannya. Tapi hari ini aku mau duduk saja.", "I know the way by heart. Today I just want to sit."] },
  { name: "Dimas", look: look({ hair: "spiky", face: "grin", top: "hoodie", bottom: "jeans" }), says: ["Mobilnya gembul banget. Boleh kufoto nanti?", "What a chubby car. May I take a picture later?"] },
  { name: "Opung Rudolf", look: look({ skin: "#b5763f", hair: "bald", beard: "full", hairColor: "#aab4bd", face: "calm", top: "flannel" }), says: ["Dulu di sini sawah semua. Lampu merah juga belum ada.", "This was all rice fields once. No red lights either."] },
  { name: "Mbak Sinta", look: look({ skin: "#eebb8a", hair: "pony", face: "lash", glasses: "round", top: "stripe" }), says: ["Aku rapat lima menit lagi. Eh, atau besok, ya?", "My meeting is in five minutes. Or was it tomorrow?"] },
  { name: "Koh Wendy", look: look({ skin: "#f8d3ae", hair: "short", face: "calm", glasses: "square", top: "leather", bottom: "black" }), says: ["AC-nya dingin. Bintang lima sudah di tangan.", "Nice and cool in here. Five stars are on their way."] },
  { name: "Neng Ayu", look: look({ skin: "#eebb8a", hair: "long", face: "wink", top: "tee", bottom: "shorts" }), says: ["Kucingku ikut di tas. Dia tidak suka polisi tidur.", "My cat is in the bag. She hates speed bumps."] },
  { name: "Pak Broto", look: look({ skin: "#8a5430", hair: "short", beard: "mustache", face: "grin", hat: "peci", top: "batik" }), says: ["Belok kiri nanti ada tukang bakso enak. Info saja.", "There is good meatball soup on the left. Just so you know."] },
  { name: "Tante Yuli", look: look({ skin: "#d9995f", hair: "bob", hairColor: "#a8693a", face: "smile", top: "hoodie" }), says: ["Kuenya kupangku. Kalau miring, kita makan berdua.", "The cake is on my lap. If it tips, we both eat it."] },
  { name: "Reza", look: look({ skin: "#b5763f", hair: "curly", face: "grin", hat: "cap", top: "tee" }), says: ["Aku juga mau jadi sopir. Pertama-tama belajar parkir dulu.", "I want to be a driver too. First I have to learn to park."] },
  { name: "Suster Wulan", look: look({ skin: "#d9995f", hair: "bob", face: "smile", top: "tee", bottom: "black" }), says: ["Baru selesai jaga malam. Bangunkan aku kalau sampai.", "I just finished the night shift. Wake me when we are there."] },
  { name: "Mas Gilang", look: look({ hair: "buzz", face: "calm", glasses: "shades", top: "leather" }), says: ["Gitarku di bagasi. Jangan ada lagu lain, ya.", "My guitar is in the trunk. No other music, please."] },
  { name: "Nenek Ijah", look: look({ skin: "#8a5430", hair: "bob", hairColor: "#aab4bd", face: "wink", top: "batik", bottom: "sarong" }), says: ["Cucuku yang pesan. Aku tinggal naik. Zaman sekarang enak.", "My grandchild ordered this. I only get in. Life is easy now."] },
];
export type Order = { rider: number; mood: Mood; from: number; to: number; /** How far with the passenger, and in all. */ far: number; all: number; /** Seconds without a point off. */ par: number };
export type Taxi = { seed: number; /** Counts every list of orders. */ n: number; /** Where you were last. */ at: number; rides: number; /** Rides with a rating of 4.5 or more. */ good: number; /** The latest ratings, in tenths. */ last: number[]; earned: number; day: string; used: number };
export const newTaxi = (seed: number): Taxi => ({ seed, n: 0, at: 0, rides: 0, good: 0, last: [], earned: 0, day: "", used: 0 });
/** How many people want a ride, from a quiet moment to a very busy one, see crowd.ts. */
export const orderCount = [2, 3, 4, 5] as const;
/** The people who want a ride now. Somebody always does. The first ones stay the same however many there are. */
export function ordersOf(t: Pick<Taxi, "seed" | "n" | "at">, count = 3): Order[] {
  const r = random((t.seed ^ Math.imul(t.n + 1, 0x9e3779b1)) >>> 0), pick = (n: number) => Math.floor(r() * n), out: Order[] = [], start = poseAt(places[t.at]);
  for (let tries = 0; out.length < count; tries++) {
    const from = pick(places.length), to = pick(places.length), rider = pick(riders.length), mood = (["plain", "plain", "hurry", "calm"] as const)[pick(4)]; if (from === t.at || to === from || out.some((o) => o.rider === rider || o.from === from)) continue;
    const go = routeTo(start, places[from]), e = go.turns.length ? go.turns[go.turns.length - 1] : go.d, trip = routeTo(poseAt(places[from], e), places[to]), want = [70, 110, 160][out.length % 3]; if (tries < 60 * (1 + Math.floor(out.length / 3)) && (go.far > 75 || trip.far > want || trip.far < want - 45)) continue;
    const all = go.far + trip.far, cross = [...go.nodes, ...trip.nodes].filter((n) => lights.some((l) => l[0] === n[0] && l[1] === n[1])).length, corners = go.nodes.length + trip.nodes.length; out.push({ rider, mood, from, to, far: Math.round(trip.far), all: Math.round(all), par: Math.round((all / 4.3 + corners * 0.6 + cross * 4 + 14) * (mood === "hurry" ? 0.92 : mood === "calm" ? 1.15 : 1)) });
  }
  return out;
}
/** So many kilometers the app shows. The town is small, the app rounds up. */
export const kmOf = (far: number) => Math.max(0.5, Math.round(far / 5) / 10);

export type Fault = { id: FaultId; tick: number };
export type Ride = Pose & { tick: number; keys: number; v: number; steer: number; rev: boolean; /** 0 on the way to the passenger, 1 with the passenger in the car. */ stage: 0 | 1; still: number; faults: Fault[]; bump: number; /** On the sidewalk. */ curb: boolean; quick: number; cars: Car[]; /** When the passenger got in. */ met: number; over: "" | "done" | "left" | "time" };
export function newRide(o: Order, t: Pick<Taxi, "seed" | "n" | "at">): Ride {
  const start = poseAt(places[t.at]), r = random((t.seed ^ Math.imul(t.n + 7, 0x85ebca6b) ^ o.rider) >>> 0), m = middle(start), cars = loops.flatMap(({ poses }, loop) => { if (r() < 0.25) return []; const c: Car = { loop, s: Math.floor(r() * poses.length), v: 3, look: Math.floor(r() * looks.length) }; for (let i = 0; i < 60; i++) { const p = carPose(c); if (Math.hypot(p.x - m.x, p.z - m.z) > 11) break; c.s = (c.s + 10) % poses.length; } return [c]; });
  return { ...start, tick: 0, keys: 0, v: 0, steer: 0, rev: false, stage: 0, still: 0, faults: [], bump: -99, curb: false, quick: -999, cars, met: 0, over: "" };
}
export const goalOf = (o: Order, r: Pick<Ride, "stage">) => places[r.stage ? o.to : o.from];
export const lateOf = (o: Order, tick: number) => Math.min(20, Math.max(0, Math.floor((tick / TAXI.hz - o.par) / (o.mood === "hurry" ? 1.5 : 4) + 1e-9)));
export const ratingOf = (o: Order, r: Pick<Ride, "faults" | "tick">) => Math.max(10, TAXI.points - lateOf(o, r.tick) - r.faults.reduce((n, f) => n + costs[f.id], 0));

const L = SCHOOL.long / 2, W = SCHOOL.wide / 2;
/** How far a spot is from the middle of the nearest street. */
export const offRoad = (x: number, z: number) => { const near = (v: number, most: number) => Math.abs(v - Math.max(0, Math.min(most, Math.round(v / B) * B))), a = near(x, WIDE), b = near(z, DEEP), out = (v: number, most: number) => Math.max(0, -v, v - most); return Math.min(Math.max(a, out(z, DEEP) - 0), Math.max(b, out(x, WIDE) - 0)); };
const hull = [[L, W], [L, -W], [-L, W], [-L, -W], [0, W], [0, -W], [L, 0], [-L, 0]] as const;
/** Is somebody right in front of this car? */
const inFront = (p: Pose, x: number, z: number, far: number) => { const c = Math.cos(p.h), s = Math.sin(p.h), dx = x - p.x, dz = z - p.z, on = dx * c + dz * s; return on > 0 && on < far && Math.abs(-dx * s + dz * c) < 1.75; };
const lightAt = ([c, r]: Node) => lights.some((l) => l[0] === c && l[1] === r);
/** The distance to the next line with a light that is not green, or a big number. */
function redAhead(p: Pose, tick: number, far: number): number {
  const d = dir(Math.round(p.h / (Math.PI / 2))); for (const n of lights) { const dx = n[0] * B - p.x, dz = n[1] * B - p.z, on = dx * ways[d][0] + dz * ways[d][1] - LINE - L, off = Math.abs(d % 2 ? dx : dz); if (off < R && on > -0.6 && on < far && signal(n, tick, d % 2 === 0) !== "green") return Math.max(0, on); } return 99;
}

/** One sixtieth of a second. */
export function step(o: Order, r: Ride) {
  if (r.over) return; r.tick++; const was = { x: r.x, z: r.z, h: r.h }, before = middle(r); roll(r); let m = middle(r); const dt = 1 / TAXI.hz, fault = (id: FaultId) => { r.faults.push({ id, tick: r.tick }); };
  // The other cars first look, then drive. They wait for you, for red lights, and slow down in bends.
  for (const c of r.cars) {
    const p = carPose(c), { poses } = loops[c.loop], bend = Math.abs(Math.sin(2 * p.h)) > 0.05, soon = Math.abs(Math.sin(2 * poses[(Math.floor(c.s) + 8) % poses.length].h)) > 0.05; let want = bend || soon ? 2.2 : 3.8; if (inFront(p, m.x, m.z, 4.4 + c.v * 0.9)) want = 0; const red = redAhead(p, r.tick, 9); if (red < 90) want = Math.min(want, red < 0.4 ? 0 : 0.5 + red * 0.55);
    // Where streets cross they let you go first, unless you are standing still.
    if (want && Math.abs(r.v) > 0.6 && !bend) { const { node, d } = facing({ x: p.x - ways[dir(Math.round(p.h / (Math.PI / 2)))][0] * 0.65, z: p.z - ways[dir(Math.round(p.h / (Math.PI / 2)))][1] * 0.65, h: p.h }), jx = node[0] * B, jz = node[1] * B, line = (jx - p.x) * ways[d][0] + (jz - p.z) * ways[d][1] - LINE - L; if (line > -0.5 && line < 2.5 && Math.hypot(jx - m.x, jz - m.z) < 10) want = line < 0.6 ? 0 : Math.min(want, 1); }
    c.v = c.v < want ? Math.min(want, c.v + 3 * dt) : Math.max(want, c.v - 8 * dt); const s = c.s; c.s = (c.s + (c.v * dt) / 0.25) % poses.length; const q = carPose(c); if (Math.abs(q.x - m.x) + Math.abs(q.z - m.z) < 5 && touch(before.x, before.z, was.h, L, W, q.x, q.z, q.h, L, W)) { c.s = s; c.v = 0; }
  }
  const c = Math.cos(r.h), n = Math.sin(r.h); let wide = 0; for (const [a, b] of hull) wide = Math.max(wide, offRoad(m.x + c * a - n * b, m.z + n * a + c * b));
  const hit = wide > WALL || r.cars.some((k) => { const q = carPose(k); return Math.abs(q.x - m.x) + Math.abs(q.z - m.z) < 5 && touch(m.x, m.z, r.h, L, W, q.x, q.z, q.h, L, W); });
  if (hit) { const hard = Math.abs(r.v) > 0.6 && r.tick - r.bump > 60; Object.assign(r, was); r.v = 0; m = before; if (hard) { r.bump = r.tick; fault("crash"); } }
  if (wide > R + 0.2 && !hit) { if (!r.curb) { r.curb = true; fault("curb"); } } else if (wide < R) r.curb = false;
  // Over the white line on red. Yellow is still allowed.
  if (r.v > 0) { const d = dir(Math.round(r.h / (Math.PI / 2))), nose = [m.x + Math.cos(r.h) * L, m.z + Math.sin(r.h) * L], old = [before.x + Math.cos(was.h) * L, before.z + Math.sin(was.h) * L]; for (const [a, b] of lights) { const on = (q: number[]) => (q[0] - a * B) * ways[d][0] + (q[1] - b * B) * ways[d][1] + LINE - 0.35, off = Math.abs(d % 2 ? nose[0] - a * B : nose[1] - b * B); if (off < R && on(old) < 0 && on(nose) >= 0 && signal([a, b], r.tick, d % 2 === 0) === "red") fault("red"); } }
  if (r.stage && o.mood === "calm" && Math.abs(r.v) > TAXI.calm && r.tick - r.quick > 180) { r.quick = r.tick; fault("fast"); }
  const p = goalOf(o, r), at = placeAt(p), on = Math.abs(p.along === "x" ? m.x - at.x : m.z - at.z), off = Math.abs(p.along === "x" ? m.z - at.z : m.x - at.x); r.still = on < 3 && off < R && Math.abs(r.v) < 0.05 ? r.still + 1 : 0;
  if (r.still >= 45) { r.still = 0; if (r.stage) r.over = "done"; else { r.stage = 1; r.met = r.tick; } }
  if (!r.over && ratingOf(o, r) < TAXI.leave) r.over = "left"; if (!r.over && r.tick >= TAXI.most) r.over = "time";
}
/** Drives a ride again from its keys: pairs of a tick and the keys from then on. Null when the game could not have written it. */
export function replay(o: Order, t: Pick<Taxi, "seed" | "n" | "at">, moves: unknown): Ride | null {
  if (!Array.isArray(moves) || moves.length % 2 || moves.length > 12_000) return null; const r = newRide(o, t); let last = 0;
  for (let i = 0; i < moves.length; i += 2) { const [tick, keys] = [moves[i], moves[i + 1]]; if (!Number.isInteger(tick) || !Number.isInteger(keys) || tick < last || tick > TAXI.most || keys < 0 || keys > 15) return null; last = tick; while (r.tick < tick && !r.over) step(o, r); if (r.over) return r; press(r, keys); }
  while (!r.over) step(o, r); return r;
}
/** A careful driver with the same four keys, to prove that every order can be done well. */
export function chauffeur(o: Order) {
  let way: Pose[] = [], stage = -1, at = 0, stuck = 0;
  return (r: Ride): number => {
    if (r.stage !== stage) { stage = r.stage; way = wayOf(r, routeTo(r, goalOf(o, r))); at = 0; } const m = middle(r); while (at < way.length - 1 && Math.hypot(way[at + 1].x - m.x, way[at + 1].z - m.z) <= Math.hypot(way[at].x - m.x, way[at].z - m.z)) at++;
    const t = way[Math.min(way.length - 1, at + Math.round(6 + r.v * 1.1))], end = way[way.length - 1], tx = t.x - r.x, tz = t.z - r.z, d = Math.max(0.6, Math.hypot(tx, tz)), off = -tx * Math.sin(r.h) + tz * Math.cos(r.h), want = Math.max(-SCHOOL.steer, Math.min(SCHOOL.steer, Math.atan((2 * SCHOOL.base * off) / (d * d))));
    let left = Math.max(0, (end.x - m.x) * Math.cos(r.h) + (end.z - m.z) * Math.sin(r.h)); if ((way.length - 1 - at) * 0.25 > 12) left = 99; const keys = left < 1 ? 0 : want - r.steer > 0.035 ? RIGHT : want - r.steer < -0.035 ? LEFT : 0;
    let bend = false; for (let i = at; i < Math.min(way.length, at + 22); i++) if (Math.abs(Math.sin(2 * way[i].h)) > 0.05) bend = true; let goal = Math.min(bend ? 2.7 : 6.2, Math.sqrt(5 * left));
    const see: Pose = { x: m.x, z: m.z, h: r.h }, red = redAhead(see, r.tick, 10); if (red < 90 && Math.abs(Math.sin(2 * r.h)) < 0.3) goal = Math.min(goal, red < 0.35 ? 0 : Math.sqrt(5 * red)); const held = r.cars.some((c) => { const p = carPose(c); return inFront(see, p.x, p.z, 4.2 + r.v * 1.2); }); if (held && stuck < 240) { goal = 0; stuck++; } else if (!held) stuck = Math.max(0, stuck - 1);
    return keys | (goal < 0.1 || r.v > goal + 0.35 ? (r.v > 0.01 ? BRAKE : 0) : r.v < goal ? GAS : 0);
  };
}
export function showRide(o: Order, t: Pick<Taxi, "seed" | "n" | "at">) { const r = newRide(o, t), drive = chauffeur(o), moves: number[] = []; while (!r.over) { const k = drive(r); if (k !== r.keys) { moves.push(r.tick, k); press(r, k); } step(o, r); } return { ride: r, moves }; }

/** Good rides make you a better partner, and a better partner earns more per ride. */
export const ranks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Mitra Baru", "New Partner"], pay: 1, coins: 0, credits: 0 }, { at: 8, name: ["Mitra Rajin", "Steady Partner"], pay: 1.1, coins: 1000, credits: 1 }, { at: 30, name: ["Mitra Andalan", "Trusted Partner"], pay: 1.2, coins: 3000, credits: 2 },
  { at: 80, name: ["Mitra Bintang", "Star Partner"], pay: 1.35, coins: 8000, credits: 3 }, { at: 160, name: ["Legenda Jalanan", "Legend of the Road"], pay: 1.5, coins: 20000, credits: 5 },
];
/** Prizes for so many rides on one day. */
export const goals = [{ rides: 3, coins: 150, credits: 0 }, { rides: 6, coins: 300, credits: 0 }, { rides: 10, coins: 600, credits: 1 }] as const;
type Has = Pick<State, "taxi" | "level">;
export const rankOf = (good: number) => ranks.reduce((n, x, i) => (good >= x.at ? i : n), 0);
export const usedOn = (s: Pick<State, "taxi">, day: string) => (s.taxi.day === day ? s.taxi.used : 0);
/** The average of the latest ratings, in tenths. */
export const driverRating = (t: Pick<Taxi, "last">) => (t.last.length ? Math.round(t.last.reduce((a, b) => a + b, 0) / t.last.length) : 50);
/** On the way to work, on the way home and at night the app pays more, by the clock of the player. */
export const surgeAt = (hour: number) => ((hour >= 6 && hour < 9) || (hour >= 16 && hour < 19) ? 1.5 : hour >= 22 || hour < 5 ? 1.25 : 1);
export const surgeNow = (now: number) => surgeAt(new Date(now).getHours());
const five = (n: number) => Math.round(n / 5) * 5;
export const fareOf = (s: Has, o: Order, surge: number) => five((TAXI.base + o.far * TAXI.far) * (1 + s.level * TAXI.perLevel) * ranks[rankOf(s.taxi.good)].pay * surge);
/** Happy people round up, and those who asked for something special round up twice as much. */
export const tipOf = (o: Order, fare: number, rating: number) => five(fare * (rating >= TAXI.points ? 0.25 : rating >= TAXI.good ? 0.1 : 0) * (o.mood === "plain" ? 1 : 2));
export const goalCoins = (level: number, coins: number) => five(coins * (1 + level * TAXI.perLevel));
export type TaxiResult = { order: Order; rating: number; faults: Fault[]; late: number; time: number; fare: number; tip: number; surge: number; /** A prize of the day that was reached. */ goal?: { rides: number; coins: number; credits: number }; /** The new rank. */ rank?: number };
export const isTaxi = (x: unknown): x is Taxi => { const t = x as Taxi, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0; return !!t && typeof t === "object" && [t.seed, t.n, t.at, t.rides, t.good, t.earned, t.used].every(whole) && t.at < places.length && t.good <= t.rides && typeof t.day === "string" && Array.isArray(t.last) && t.last.length <= TAXI.keep && t.last.every((n) => whole(n) && n >= 10 && n <= TAXI.points); };
