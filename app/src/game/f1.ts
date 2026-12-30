// The formula career: eleven cars and the one of a world champion, the eleven others with their garages, five upgrades, three separate championships, and the trophies.
// The race itself is in nascar-sim.ts, on its `circuits`. Circuits, drivers and sponsors are invented. Only the category and the car models have real names, by wish of the owner.
import { random } from "./race.ts";
import { circuits, type Other, PLAIN, type Spec, track, type TrackId, type Wheel } from "./nascar-sim.ts";
type Text = readonly [string, string];
type Spot = { x: number; y: number; turn: 0 | 90 | 180 | 270 };

export const F1 = "f1-", CHAMP = "f1-champion";
export type F1Kind = "haas" | "audi" | "cadillac" | "williams" | "rb" | "alpine" | "aston" | "mclaren" | "redbull" | "mercedes" | "ferrari" | "champion";
/** `colors`: the car, its second color, a third for details, and the wings. The pattern is in scripts/f1/coat.js, under the name of the car. */
export type F1Livery = { colors: [string, string, string, string]; no: string; word: string };
export type F1Car = { id: F1Kind; name: string; team: string; engine: string; price: number; about: Text; good: Text; spec: Partial<Spec>; livery: F1Livery };
/** From the cheapest to the flagship. The last one is never sold. */
export const f1Cars: F1Car[] = [
  { id: "haas", name: "Haas VF-26", team: "Haas", engine: "Ferrari", price: 15_000, about: ["Mobil F1 pertamamu. Paling murah, dan sudah cukup cepat untuk naik podium.", "Your first F1 car. The cheapest one, and quick enough for a podium."], good: ["Seimbang di semua sirkuit", "Balanced on every circuit"], spec: {}, livery: { colors: ["#f4f5f7", "#15171c", "#e10e1c", "#15171c"], no: "28", word: "GEMBUL" } },
  { id: "audi", name: "Audi R26", team: "Audi", engine: "Audi", price: 20_000, about: ["Tim baru dari Jerman. Perak titanium di depan, merah lava di belakang.", "The new team from Germany. Titanium silver in front, lava red at the back."], good: ["Ban lebih awet", "The tires last longer"], spec: { top: 1.003, grip: 1.003, wear: 0.92 }, livery: { colors: ["#c9ced4", "#f0301c", "#16181c", "#16181c"], no: "28", word: "NADH AIR" } },
  { id: "cadillac", name: "Cadillac MAC-26", team: "Cadillac", engine: "Ferrari", price: 26_000, about: ["Pendatang dari Amerika dengan livery dua muka: kiri putih, kanan hitam.", "The American newcomer with two faces: white on the left, black on the right."], good: ["Tarikan kuat dari kecepatan rendah", "Strong out of slow bends"], spec: { top: 1.004, pull: 1.04, grip: 1.004 }, livery: { colors: ["#17191e", "#eef1f4", "#c3a45b", "#17191e"], no: "28", word: "BIG SKY" } },
  { id: "williams", name: "Williams FW48", team: "Williams", engine: "Mercedes", price: 33_000, about: ["Tim keluarga yang melegenda. Paling suka lintasan lurus yang panjang.", "The legendary family team. It loves a long straight."], good: ["Kecepatan puncak tinggi", "A high top speed"], spec: { top: 1.013, grip: 1.004 }, livery: { colors: ["#0b3fd4", "#0a1435", "#46c8ff", "#0a1435"], no: "28", word: "BIRU LAUT" } },
  { id: "rb", name: "Racing Bulls VCARB 03", team: "Racing Bulls", engine: "Red Bull Ford", price: 42_000, about: ["Adik kecil yang berani, putih bersih dengan garis biru.", "The brave little brother, clean white with blue lines."], good: ["Rem kuat dan lincah", "Strong brakes, and nimble"], spec: { top: 1.007, grip: 1.009, brake: 1.06 }, livery: { colors: ["#f6f8fb", "#1546e0", "#e4202c", "#f6f8fb"], no: "28", word: "KOPI TURBO" } },
  { id: "alpine", name: "Alpine A526", team: "Alpine", engine: "Mercedes", price: 54_000, about: ["Biru Prancis dan merah muda. Tahun ini mesinnya dari Mercedes.", "French blue and pink. This year with a Mercedes engine."], good: ["Akselerasi cepat", "Quick acceleration"], spec: { top: 1.009, pull: 1.07, grip: 1.008 }, livery: { colors: ["#0a62e8", "#ff62b4", "#0a1a3c", "#ff62b4"], no: "28", word: "CROISSANT" } },
  { id: "aston", name: "Aston Martin AMR26", team: "Aston Martin", engine: "Honda", price: 68_000, about: ["Hijau balap Inggris dengan garis limau, dan mesin Honda di belakangnya.", "British racing green with a lime line, and a Honda engine behind it."], good: ["Aero stabil di tikungan cepat", "Steady aero in fast bends"], spec: { top: 1.01, grip: 1.014, calm: 0.92 }, livery: { colors: ["#00594f", "#c6f032", "#0a2320", "#0a2320"], no: "28", word: "TEH HIJAU" } },
  { id: "mclaren", name: "McLaren MCL40", team: "McLaren", engine: "Mercedes", price: 85_000, about: ["Oranye pepaya dan hitam. Paling ramah kepada ban di tikungan panjang.", "Papaya orange and black. Kind to its tires in long bends."], good: ["Lengket di tikungan, ban awet", "Sticks in the bends, easy on tires"], spec: { top: 1.013, pull: 1.03, grip: 1.018, wear: 0.9 }, livery: { colors: ["#ff8000", "#17191d", "#2fd0ff", "#17191d"], no: "28", word: "PEPAYA" } },
  { id: "redbull", name: "Red Bull RB22", team: "Red Bull", engine: "Red Bull Ford", price: 105_000, about: ["Biru mengilap, hidung merah dan kuning. Tajam seperti silet.", "Glossy blue, with a red and yellow nose. Sharp as a razor."], good: ["Tenaga besar di lintasan lurus", "Lots of power on the straights"], spec: { top: 1.02, pull: 1.06, grip: 1.017, brake: 1.04 }, livery: { colors: ["#1b2f8f", "#e4122b", "#ffc906", "#111c55"], no: "28", word: "GLEDEK" } },
  { id: "mercedes", name: "Mercedes F1 W17", team: "Mercedes", engine: "Mercedes", price: 125_000, about: ["Panah perak dengan garis toska. Hampir sempurna di mana saja.", "The silver arrow with a teal line. Nearly perfect everywhere."], good: ["Cepat, lengket, dan hemat ban", "Fast, sticky and easy on tires"], spec: { top: 1.022, pull: 1.06, grip: 1.021, brake: 1.05, wear: 0.92 }, livery: { colors: ["#cfd6dc", "#0c0e12", "#00e0c4", "#0c0e12"], no: "28", word: "BINTANG" } },
  { id: "ferrari", name: "Ferrari SF-26", team: "Ferrari", engine: "Ferrari", price: 150_000, about: ["Flagship merah dari Maranello. Mobil F1 terbaik yang bisa dibeli.", "The red flagship from Maranello. The best F1 car money can buy."], good: ["Terbaik di segala hal", "The best at everything"], spec: { top: 1.026, pull: 1.09, grip: 1.025, brake: 1.06, tow: 1.1 }, livery: { colors: ["#e1061a", "#ffffff", "#ffd400", "#e1061a"], no: "28", word: "CAPPUCCINO" } },
  { id: "champion", name: "Champion Special F1", team: "Champion", engine: "Gembul Power", price: 0, about: ["Emas, hitam, dan bintang. Hanya untuk juara dunia, dan tidak pernah dijual.", "Gold, black and stars. Only for a world champion, and never for sale."], good: ["Lebih kuat dari semua mobil lain", "Stronger than every other car"], spec: { top: 1.032, pull: 1.12, grip: 1.03, brake: 1.08, wear: 0.88, tow: 1.12 }, livery: { colors: ["#f2b51f", "#0d0e12", "#fff3c4", "#0d0e12"], no: "1", word: "WORLD CHAMPION" } },
];
export const FIRST_F1: F1Kind = "haas";
export const f1Kind = (id: string): F1Car => { const x = f1Cars.find((c) => c.id === id); if (!x) throw new Error(`Unknown F1 car: ${id}`); return x; };
/** Everything in the gallery, the cheapest first and the one of the champion last. */
export const f1Gallery: string[] = f1Cars.map((c) => F1 + c.id);

export type F1Driver = { id: string; name: string; from: Text; kind: F1Kind; no: string; helmet: string; form: number; loves: TrackId; about: Text; since: number; starts: number; won: [number, number, number]; titles: number };
const d = (id: string, name: string, from: Text, kind: F1Kind, no: string, helmet: string, form: number, loves: TrackId, past: [number, number, [number, number, number], number], about: Text): F1Driver => ({ id, name, from, kind, no, helmet, form, loves, about, since: past[0], starts: past[1], won: past[2], titles: past[3] });
/** The others, one for every team. Their ids are in saves, so they never change. */
export const f1Drivers: F1Driver[] = [
  d("odin", "Odin Bakke", ["Bergen, Norwegia", "Bergen, Norway"], "haas", "34", "#2fb7ff", 0.12, "park", [2023, 58, [1, 2, 3], 0], ["Mekanik yang jadi pembalap. Membetulkan mobilnya sendiri.", "A mechanic who became a driver. Fixes the car himself."]),
  d("lena", "Lena Vogt", ["Leipzig, Jerman", "Leipzig, Germany"], "audi", "59", "#ffd23f", 0.24, "alps", [2022, 77, [2, 4, 5], 0], ["Menghitung ban sampai putaran terakhir.", "Plans her tires to the very last lap."]),
  d("duke", "Duke Holloway", ["Nashville, AS", "Nashville, USA"], "cadillac", "45", "#c3a45b", 0.3, "speed", [2021, 92, [3, 4, 6], 0], ["Dulu penyanyi country. Sekarang mesinnya yang bernyanyi.", "Used to sing country. Now the engine does the singing."]),
  d("nia", "Nia Ashworth", ["York, Inggris", "York, England"], "williams", "17", "#ffffff", 0.42, "speed", [2020, 118, [4, 7, 8], 0], ["Tidak pernah mengangkat gas di lintasan lurus.", "Never lifts on a straight."]),
  d("raka", "Raka Mahendra", ["Yogyakarta", "Yogyakarta"], "rb", "72", "#e4202c", 0.5, "tropic", [2022, 81, [4, 5, 9], 0], ["Kebanggaan Indonesia. Suka menyalip di tempat sempit.", "The pride of Indonesia. Loves to pass where there is no room."]),
  d("celine", "Céline Marchand", ["Lyon, Prancis", "Lyon, France"], "alpine", "38", "#0a1a3c", 0.56, "harbor", [2019, 141, [7, 9, 11], 0], ["Ratu sirkuit jalanan. Dindingnya tidak pernah tersentuh.", "Queen of the street circuits. She never touches a wall."]),
  d("tomas", "Tomás Arrieta", ["Bilbao, Spanyol", "Bilbao, Spain"], "aston", "93", "#ff8a1f", 0.66, "dune", [2008, 398, [21, 34, 29], 1], ["Paling tua di grid, dan paling licik di putaran pertama.", "The oldest on the grid, and the slyest on lap one."]),
  d("finn", "Finn Callaghan", ["Perth, Australia", "Perth, Australia"], "mclaren", "68", "#2fd0ff", 0.78, "sakura", [2021, 104, [14, 13, 10], 0], ["Selalu tersenyum, juga saat menyalipmu dari luar.", "Always smiling, even while passing you on the outside."]),
  d("ruben", "Ruben de Wolff", ["Utrecht, Belanda", "Utrecht, Netherlands"], "redbull", "49", "#ffc906", 0.98, "park", [2016, 226, [48, 31, 22], 3], ["Tiga kali juara dunia. Tidak pernah mengalah di tikungan.", "World champion three times. Never gives way in a bend."]),
  d("sora", "Sora Minami", ["Nagoya, Jepang", "Nagoya, Japan"], "mercedes", "24", "#00e0c4", 0.9, "sakura", [2018, 176, [26, 24, 19], 1], ["Tenang seperti air. Setiap putaran selisihnya seperseratus detik.", "Calm as water. Every lap within a hundredth of the last."]),
  d("matteo", "Matteo Ferrante", ["Modena, Italia", "Modena, Italy"], "ferrari", "87", "#ffd400", 0.94, "neon", [2017, 198, [31, 27, 25], 1], ["Lahir dekat pabriknya. Seluruh kota menonton kalau dia balapan.", "Born next to the factory. The whole town watches when he races."]),
];
export const isF1Driver = (id: unknown): id is string => f1Drivers.some((x) => x.id === id);
export const f1Driver = (id: string): F1Driver => { const x = f1Drivers.find((y) => y.id === id); if (!x) throw new Error(`Unknown F1 driver: ${id}`); return x; };
/** The car of a driver has a model of its own, with their number and their helmet. */
export const F1_DRIVERS = `${F1}d-`, f1CarOf = (id: string) => F1_DRIVERS + id;
/** Your helmet, so you find yourself among the others. */
export const MY_HELMET = "#ff3fa4";
export type F1Model = { kind: F1Kind; name: string; livery: F1Livery; helmet: string; driver?: string };
const book = new Map<string, F1Model>([...f1Cars.map((c) => [F1 + c.id, { kind: c.id, name: c.name, livery: c.livery, helmet: MY_HELMET }] as const), ...f1Drivers.map((x) => [f1CarOf(x.id), { kind: x.kind, name: f1Kind(x.kind).name, livery: { ...f1Kind(x.kind).livery, no: x.no }, helmet: x.helmet, driver: x.id }] as const)]);
export const isF1 = (model: string) => book.has(model);
export const f1Model = (model: string): F1Model => { const x = book.get(model); if (!x) throw new Error(`Unknown F1 car: ${model}`); return x; };
export const f1Models = [...book.keys()];

export type F1UpId = "engine" | "tires" | "aero" | "chassis" | "crew";
export const F1_MAX = 5;
export const f1Upgrades: { id: F1UpId; name: Text; does: Text; /** What the first level costs. */ price: number }[] = [
  { id: "engine", name: ["Mesin (Power Unit)", "Engine (power unit)"], does: ["Akselerasi dan kecepatan puncak", "Acceleration and top speed"], price: 1_800 },
  { id: "tires", name: ["Ban", "Tires"], does: ["Lebih lengket di tikungan dan lebih awet", "More grip in the bends, and they last longer"], price: 1_200 },
  { id: "aero", name: ["Aero & sayap", "Aero & wings"], does: ["Stabil di kecepatan tinggi, dan tarikan slipstream lebih kuat", "Steady at high speed, with a stronger slipstream"], price: 1_500 },
  { id: "chassis", name: ["Sasis & rem", "Chassis & brakes"], does: ["Lebih ringan, dan jarak rem lebih pendek", "Lighter, and it stops in less room"], price: 1_400 },
  { id: "crew", name: ["Kru & pit stop", "Crew & pit stop"], does: ["Pit lebih cepat, zona hijau lebih lebar, biaya balapan turun 4%", "Faster stops, a wider green zone, and races cost 4% less"], price: 1_000 },
];
const STEPS = [1, 1.9, 3.2, 5.2, 8.5];
/** What the next level of an upgrade costs, or null when it is done. A dearer car has dearer parts. */
export const f1UpPrice = (kind: F1Kind, id: F1UpId, level: number) => (level >= F1_MAX ? null : Math.round((f1Upgrades.find((u) => u.id === id)!.price * STEPS[level] * (0.9 + (kind === "champion" ? 150_000 : f1Kind(kind).price) / 150_000)) / 10) * 10);

export type F1Diff = "easy" | "medium" | "hard";
/** `skill` and `level` make the others better: `level` is the share of their own upgrades that they use. `slot` is how many cars start before you. */
export const f1Diffs: { id: F1Diff; name: Text; about: Text; skill: [number, number]; level: number; cost: number; pay: number; gems: [number, number, number]; title: { coins: number; credits: number; xp: number }; slot: number; color: string }[] = [
  { id: "easy", name: ["Easy", "Easy"], about: ["Lawan santai, biaya dan hadiah standar", "Relaxed rivals, standard costs and prizes"], skill: [0.03, 0.5], level: 0, cost: 1, pay: 1, gems: [4, 3, 2], title: { coins: 40_000, credits: 25, xp: 700 }, slot: 6, color: "#2fae55" },
  { id: "medium", name: ["Medium", "Medium"], about: ["Lawan kompetitif, biaya dan hadiah menengah", "Competitive rivals, medium costs and prizes"], skill: [0.35, 0.78], level: 0.5, cost: 1.9, pay: 2, gems: [6, 4, 3], title: { coins: 100_000, credits: 45, xp: 1_500 }, slot: 7, color: "#f0a019" },
  { id: "hard", name: ["Hard", "Hard"], about: ["Lawan agresif dengan semua upgrade-nya, biaya dan hadiah besar", "Aggressive rivals with all their upgrades, high costs and big prizes"], skill: [0.6, 0.96], level: 1, cost: 3.2, pay: 3.6, gems: [9, 6, 4], title: { coins: 250_000, credits: 90, xp: 3_000 }, slot: 9, color: "#d8342b" },
];
export const isF1Diff = (x: unknown): x is F1Diff => f1Diffs.some((y) => y.id === x);
export const f1Diff = (id: string) => { const x = f1Diffs.find((y) => y.id === id); if (!x) throw new Error(`Unknown difficulty: ${id}`); return x; };

type Ups = Partial<Record<F1UpId, number>>;
export type OwnF1 = { id: string; /** One of `f1Gallery`. */ model: string; place: Spot | null; up: Ups };
export type F1Past = { season: number; track: TrackId; place: number; points: number; coins: number };
/** One championship. `points` and `wins` are of this season, by driver and for "me". `crowns` holds who won each season. `foes` are the trophies the others won against you. */
export type F1League = { season: number; round: number; points: Record<string, number>; wins: Record<string, number>; runs: number; log: F1Past[]; crowns: string[]; foes: Record<string, Record<string, number>> };
/** A race that was paid for. It can be started again until it is finished: nothing in this career has a time limit. */
export type F1Open = { id: string; d: F1Diff; season: number; round: number; car: string; seed: number; spec: Spec };
export type F1State = { cars: OwnF1[]; career: Record<F1Diff, F1League>; /** Your trophies: `difficulty:track:place`, and how often. */ cups: Record<string, number>; best: Record<string, number>; open: F1Open | null };
const newLeague = (): F1League => ({ season: 1, round: 0, points: {}, wins: {}, runs: 0, log: [], crowns: [], foes: {} });
export const newF1 = (): F1State => ({ cars: [], career: { easy: newLeague(), medium: newLeague(), hard: newLeague() }, cups: {}, best: {}, open: null });
export const F1_ME = "me";
const LOG = 40;
export const ownsF1 = (n: Pick<F1State, "cars">, model: string) => n.cars.some((c) => c.model === model);

const round4 = (x: number) => Math.round(x * 10_000) / 10_000;
/** What every formula car can do, next to the plain car of nascar-sim.ts. */
const BASE = { top: 1.16, pull: 1.45, grip: 1, brake: 1.55, box: 0.62 };
/** A car with its upgrades, as the race needs it. */
export function f1Spec(kind: F1Kind, up: Ups): Spec {
  const u = (id: F1UpId) => up[id] ?? 0, b = { ...PLAIN, ...f1Kind(kind).spec }, out: Spec = { ...PLAIN,
    top: BASE.top * b.top * (1 + 0.012 * u("engine")), pull: BASE.pull * b.pull * (1 + 0.04 * u("engine") + 0.015 * u("chassis")), grip: BASE.grip * b.grip * (1 + 0.012 * u("tires") + 0.011 * u("aero")), brake: BASE.brake * b.brake * (1 + 0.05 * u("chassis")),
    wear: b.wear * (1 - 0.06 * u("tires")), heat: b.heat, tow: b.tow * (1 + 0.08 * u("aero")), zone: 0.016 * u("crew"), box: BASE.box * (1 - 0.08 * u("crew")), calm: b.calm * (1 - 0.08 * u("aero")) };
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, round4(v)])) as Spec;
}
export const f1SpecOf = (c: Pick<OwnF1, "model" | "up">): Spec => f1Spec(f1Model(c.model).kind, c.up);
const at = (kind: F1Kind) => f1Cars.findIndex((c) => c.id === kind);
/** One number for how good a car is, up to 100. Half comes from the car, half from its upgrades. */
export const f1Rating = (kind: F1Kind, up: Ups) => Math.round(40 + at(kind) * (20 / 11) + (f1Upgrades.reduce((sum, u) => sum + (up[u.id] ?? 0), 0) / (f1Upgrades.length * F1_MAX)) * 40);
/** The upgrades of a rival: the better the driver, the more of them, and everybody has a favorite part. */
export function upsOf(id: string): Record<F1UpId, number> { const x = f1Driver(id), i = f1Drivers.indexOf(x); return Object.fromEntries(f1Upgrades.map((u, k) => [u.id, Math.max(0, Math.min(F1_MAX, Math.round(x.form * 4.2 + (((i * 7 + k * 5) % 5) - 1.6) * 0.45)))])) as Record<F1UpId, number>; }

/** The rounds of a season: every circuit once, in another order each year. */
export const F1_ROUNDS = circuits.length;
export const f1Calendar = (season: number): TrackId[] => circuits.map((_, i) => circuits[(i * [1, 3, 5, 7][(season - 1) % 4] + (season - 1) * 2) % F1_ROUNDS].id);
export const f1TrackOf = (l: Pick<F1League, "season" | "round">) => track(f1Calendar(l.season)[l.round]);
export const F1_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1, 0, 0], F1_CARS = f1Drivers.length + 1;
const TIER = [0, 1, 1.2, 1.45], SHARE = [1, 0.74, 0.55, 0.4, 0.33, 0.27, 0.22, 0.18, 0.15, 0.12, 0.1, 0.08], BONUS = [0.4, 0.25, 0.15], tens = (x: number) => Math.round(x / 10) * 10;
/** What a race costs to run, part by part. A better crew of this car wastes less. */
export function f1Cost(id: F1Diff, t: string, up: Ups): { crew: number; pit: number; haul: number; care: number; total: number } { const k = f1Diff(id).cost * TIER[track(t).tier] * (1 - 0.04 * (up.crew ?? 0)), x = { crew: tens(140 * k), pit: tens(110 * k), haul: tens(150 * k), care: tens(120 * k) }; return { ...x, total: x.crew + x.pit + x.haul + x.care }; }
/** What place `p` pays, counted from 0: something for everybody who finishes, more for the place, and a bonus and gems for the first three. */
export function f1Prize(id: F1Diff, t: string, p: number): { finish: number; coins: number; bonus: number; credits: number; xp: number } { const x = f1Diff(id), k = TIER[track(t).tier] * x.pay; return { finish: tens(400 * k), coins: tens(2_000 * k * SHARE[p]), bonus: p < 3 ? tens(2_000 * k * BONUS[p]) : 0, credits: p < 3 ? x.gems[p] : 0, xp: Math.round(55 * Math.sqrt(x.pay) * (p < 3 ? [1.6, 1.3, 1.1][p] : 0.7)) }; }

/** Everybody against you in this race, the same for the same seed. */
export function f1Field(id: F1Diff, t: string, seed: number): Other[] {
  const x = f1Diff(id), r = random(seed * 13 + 5), form = f1Drivers.map((y) => y.form * 0.66 + r() * 0.34 + (y.loves === t ? 0.16 : 0)), low = Math.min(...form), high = Math.max(...form);
  return f1Drivers.map((y, i) => { const up = upsOf(y.id); return { skill: x.skill[0] + ((x.skill[1] - x.skill[0]) * (form[i] - low)) / (high - low), spec: f1Spec(y.kind, Object.fromEntries(f1Upgrades.map((u) => [u.id, Math.round(up[u.id] * x.level)]))) }; });
}
/** The table of a season, best first. */
export function f1Standings(l: Pick<F1League, "points" | "wins">): { who: string; points: number; wins: number }[] { return [F1_ME, ...f1Drivers.map((x) => x.id)].map((who, i) => ({ who, points: l.points[who] ?? 0, wins: l.wins[who] ?? 0, i })).sort((a, b) => b.points - a.points || b.wins - a.wins || a.i - b.i).map(({ who, points, wins }) => ({ who, points, wins })); }
export const f1Titles = (n: Pick<F1State, "career">, id: F1Diff) => n.career[id].crowns.filter((w) => w === F1_ME).length;

/** One trophy: a place on a circuit, the cup of a difficulty, or the globe of a world champion. */
export type F1Trophy = { key: string; metal: 1 | 2 | 3 | "world" | "champ"; d: F1Diff | ""; track: TrackId | ""; n: number };
const rank = (m: F1Trophy["metal"]) => (m === "world" ? -1 : m === "champ" ? 0 : m), order = (a: F1Trophy, b: F1Trophy) => rank(a.metal) - rank(b.metal) || f1Diffs.findIndex((x) => x.id === b.d) - f1Diffs.findIndex((x) => x.id === a.d);
const cupsIn = (by: Record<string, number>): F1Trophy[] => Object.entries(by).map(([key, n]) => { const [dd, t, p] = key.split(":"); return { key, metal: Number(p) as 1 | 2 | 3, d: dd as F1Diff, track: t as TrackId, n }; });
/** A title brings the cup of its difficulty, and every title counts on the globe. `old` is what was won before you came. */
const crownsOf = (n: Pick<F1State, "career">, who: string, old = 0): F1Trophy[] => { const by = f1Diffs.map((x) => ({ id: x.id, k: n.career[x.id].crowns.filter((w) => w === who).length })), all = old + by.reduce((s, x) => s + x.k, 0); return all ? [{ key: "world", metal: "world", d: "", track: "", n: all }, ...by.filter((x) => x.k).map((x): F1Trophy => ({ key: `champ:${x.id}`, metal: "champ", d: x.id, track: "", n: x.k }))] : []; };
export const myF1Trophies = (n: Pick<F1State, "career" | "cups">): F1Trophy[] => [...crownsOf(n, F1_ME), ...cupsIn(n.cups)].sort(order);
/** The cabinet of a rival: what they brought along, shared out over the circuits, and what they won against you. */
export function f1TrophiesOf(n: Pick<F1State, "career">, id: string): F1Trophy[] {
  const x = f1Driver(id), home = circuits.findIndex((t) => t.id === x.loves), old: F1Trophy[] = [];
  x.won.forEach((count, m) => { let left = count; for (let i = 0; i < 4; i++) { const t = circuits[(home + i * 2 + m) % F1_ROUNDS], k = i === 3 ? left : Math.min(left, Math.ceil(count * [0.4, 0.25, 0.2][i])); if (k > 0) { left -= k; old.push({ key: `old:${t.id}:${m + 1}`, metal: (m + 1) as 1 | 2 | 3, d: "", track: t.id, n: k }); } } });
  return [...crownsOf(n, id, x.titles), ...old, ...f1Diffs.flatMap((y) => cupsIn(n.career[y.id].foes[id] ?? {}))].sort(order);
}
export function f1Record(n: Pick<F1State, "career">, id: string) { const x = f1Driver(id), all = f1TrophiesOf(n, id), sum = (m: F1Trophy["metal"]) => all.filter((t) => t.metal === m).reduce((k, t) => k + t.n, 0); return { starts: x.starts + f1Diffs.reduce((k, y) => k + n.career[y.id].runs, 0), first: sum(1), second: sum(2), third: sum(3), titles: sum("world") }; }
/** Coins for a champion who has the special car already. */
export const NO_CHAMP = 30_000;

export type F1Result = { d: F1Diff; season: number; round: number; track: TrackId; place: number; /** 0 is you, and the others count from 1 in `f1Drivers`. */ order: { who: number; gap: number }[]; points: number; prize: { finish: number; coins: number; bonus: number; credits: number; xp: number }; cost: number; time: number; best: number; record: boolean; stops: number; wheels: Wheel[]; passed: number; walls: number; table: { who: string; points: number; wins: number }[]; final?: { champion: string; rank: number; coins?: number; credits?: number; car?: string; instead?: number; stored?: boolean } };
/** Writes a finished race into the championship. Gives the champion when that was the last round. */
export function f1Enter(l: F1League, list: readonly { who: number }[], coins: number): string | null {
  const t = f1TrackOf(l).id, id = (who: number) => (who ? f1Drivers[who - 1].id : F1_ME); list.forEach((o, p) => { const who = id(o.who); l.points[who] = (l.points[who] ?? 0) + F1_POINTS[p]; if (!p) l.wins[who] = (l.wins[who] ?? 0) + 1; });
  const mine = list.findIndex((o) => !o.who); l.runs++; l.log = [{ season: l.season, track: t, place: mine + 1, points: F1_POINTS[mine], coins }, ...l.log].slice(0, LOG);
  if (++l.round < F1_ROUNDS) return null; const champion = f1Standings(l)[0].who; l.crowns.push(champion); l.season++; l.round = 0; l.points = {}; l.wins = {}; return champion;
}

/** Whether a save holds something this game could have written. */
export function isF1State(n: F1State): boolean {
  const rec = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x), whole = (x: unknown, max: number, min = 0) => Number.isInteger(x) && (x as number) >= min && (x as number) <= max, who = (x: unknown) => x === F1_ME || isF1Driver(x), by = (x: unknown, key: (k: string) => boolean, max: number, min = 0) => rec(x) && Object.entries(x).every(([k, v]) => key(k) && whole(v, max, min));
  const onList = (t: unknown) => circuits.some((x) => x.id === t), cup = (k: string) => { const [a, b, c, ...more] = k.split(":"); return isF1Diff(a) && onList(b) && /^[123]$/.test(c ?? "") && !more.length; };
  if (!rec(n) || !Array.isArray(n.cars) || !rec(n.career)) return false;
  const cars = n.cars.every((c) => rec(c) && typeof c.id === "string" && f1Gallery.includes(c.model) && by(c.up, (k) => f1Upgrades.some((u) => u.id === k), F1_MAX) && (c.place === null || (rec(c.place) && whole(c.place.x, 99) && whole(c.place.y, 99) && [0, 90, 180, 270].includes(c.place.turn)))) && new Set(n.cars.map((c) => c.model)).size === n.cars.length;
  const leagues = Object.keys(n.career).length === f1Diffs.length && f1Diffs.every(({ id }) => { const l = n.career[id]; return rec(l) && whole(l.season, 1e6, 1) && whole(l.round, F1_ROUNDS - 1) && by(l.points, who, 1e6) && by(l.wins, who, 1e6) && whole(l.runs, 1e9) && Array.isArray(l.crowns) && l.crowns.length === l.season - 1 && l.crowns.every(who) && rec(l.foes) && Object.entries(l.foes).every(([k, v]) => isF1Driver(k) && by(v, cup, 1e9, 1)) && Array.isArray(l.log) && l.log.length <= LOG && l.log.every((p) => rec(p) && whole(p.season, 1e6, 1) && onList(p.track) && whole(p.place, F1_CARS, 1) && whole(p.points, 99) && whole(p.coins, 1e9)); });
  const o = n.open, open = o === null || (rec(o) && typeof o.id === "string" && isF1Diff(o.d) && whole(o.season, 1e6, 1) && whole(o.round, F1_ROUNDS - 1) && n.cars.some((c) => c.id === o.car) && whole(o.seed, 2 ** 31 - 1) && rec(o.spec) && Object.keys(o.spec).length === Object.keys(PLAIN).length && Object.keys(PLAIN).every((k) => { const v = o.spec[k as keyof Spec]; return Number.isFinite(v) && v >= 0 && v <= 4; }));
  return cars && leagues && open && by(n.cups, cup, 1e9, 1) && by(n.best, onList, 1e6, 1);
}
