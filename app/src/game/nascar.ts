// The NASCAR career: the cars and what they wear, the fourteen others, upgrades, crew, coaches, three separate championships, and the trophies.
// The race itself is in nascar-sim.ts. Track names, drivers and sponsors are invented. Only the category and the car models have real names.
import { random } from "./race.ts";
import { type Other, PLAIN, RACE, type Spec, track, type TrackId, tracks, type Wheel } from "./nascar-sim.ts";
type Text = readonly [string, string];
type Spot = { x: number; y: number; turn: 0 | 90 | 180 | 270 };

export const NC = "nc-", GOLD = "-gold";
export type CarKind = "camaro" | "mustang" | "camry" | "ram";
/** How a car is painted: its color, two more, the pattern, the number, and the invented sponsor on its side. */
export type Livery = { base: string; a: string; b: string; style: "sweep" | "flames" | "split" | "bolt" | "blocks" | "waves" | "checks" | "stripes" | "champ"; no: string; word: string };
export type StockCar = { id: CarKind; name: string; series: Text; price: number; about: Text; /** What this kind does better or worse than a plain one. */ good: Text; spec: Partial<Spec>; livery: Livery };
/** The cheapest one comes first, and without it nothing else opens. */
export const stockCars: StockCar[] = [
  { id: "camaro", name: "Chevrolet Camaro ZL1", series: ["Cup Series", "Cup Series"], price: 5_000, about: ["Mobil pertama setiap pembalap. Wajib dibeli dulu sebelum balapan.", "The first car of every driver. Buy it before anything else."], good: ["Seimbang di semua sirkuit", "Balanced on every track"], spec: {}, livery: { base: "#1f5fe0", a: "#ffd23f", b: "#ffffff", style: "sweep", no: "28", word: "GEMBUL RACING" } },
  { id: "mustang", name: "Ford Mustang Dark Horse", series: ["Cup Series", "Cup Series"], price: 9_000, about: ["Hidung panjang dan tenaga besar di lurusan.", "A long nose and a lot of power on the straights."], good: ["Lebih cepat di lurusan", "Faster on the straights"], spec: { top: 1.008, pull: 1.03 }, livery: { base: "#d92c20", a: "#15181d", b: "#ffffff", style: "flames", no: "50", word: "TURBO TEMPE" } },
  { id: "camry", name: "Toyota Camry XSE", series: ["Cup Series", "Cup Series"], price: 12_000, about: ["Tenang dan lengket di tikungan.", "Calm, and it sticks to the bends."], good: ["Lebih lengket, ban lebih awet", "More grip, tires last longer"], spec: { grip: 1.02, wear: 0.94 }, livery: { base: "#f4f6f8", a: "#e01b3c", b: "#14284b", style: "split", no: "73", word: "SAMUDRA OIL" } },
  { id: "ram", name: "Ram Truck NASCAR", series: ["Craftsman Truck Series", "Craftsman Truck Series"], price: 15_000, about: ["Truk balap dengan bak tertutup dan angin besar di belakangnya.", "A race truck with a covered bed and a lot of air behind it."], good: ["Drafting kuat, mesin lebih dingin", "Strong drafting, cooler engine"], spec: { tow: 1.25, heat: 0.88, pull: 1.01 }, livery: { base: "#1a8f55", a: "#15181d", b: "#c9ff3e", style: "bolt", no: "94", word: "KOPI KILAT" } },
];
export const FIRST: CarKind = "camaro";
export const kindOf = (id: string): StockCar => { const x = stockCars.find((c) => c.id === id); if (!x) throw new Error(`Unknown stock car: ${id}`); return x; };
export const CHAMP_COLORS = { base: "#f0b429", a: "#17191f", b: "#fff4c9", style: "champ", word: "WORLD CHAMPION" } as const;
/** Everything in the gallery: the four cars, and the same four in the colors of a world champion. */
export const gallery: string[] = [...stockCars.map((c) => NC + c.id), ...stockCars.map((c) => NC + c.id + GOLD)];
export const isGold = (model: string) => model.endsWith(GOLD);

export type Driver = { id: string; name: string; from: Text; kind: CarKind; livery: Livery; /** How good this one is, from 0 to 1, and where the driver is at home. */ form: number; loves: TrackId; about: Text; /** The colors of the garage. */ wall: string; /** What was won before you came: races, second and third places, and world titles. */ since: number; starts: number; won: [number, number, number]; titles: number };
const d = (id: string, name: string, from: Text, kind: CarKind, no: string, word: string, style: Livery["style"], colors: [string, string, string], form: number, loves: TrackId, wall: string, past: [number, number, [number, number, number], number], about: Text): Driver => ({ id, name, from, kind, livery: { base: colors[0], a: colors[1], b: colors[2], style, no, word }, form, loves, about, wall, since: past[0], starts: past[1], won: past[2], titles: past[3] });
/** The others. Their ids are in saves, so they never change. */
export const drivers: Driver[] = [
  d("bayu", "Bayu Kertajaya", ["Bandung", "Bandung"], "camaro", "07", "MIE GLEDEK", "bolt", ["#ff7a1a", "#1b1e25", "#ffe066"], 0.92, "crater", "#b9531c", [2017, 214, [19, 17, 21], 1], ["Raja short track. Tidak takut bersenggolan.", "King of the short tracks. Not afraid of contact."]),
  d("mira", "Mira Soraya", ["Surabaya", "Surabaya"], "camaro", "26", "SUSU BULAN", "waves", ["#7c3aed", "#f9a8d4", "#ffffff"], 0.84, "oasis", "#6b35b8", [2019, 160, [12, 14, 11], 0], ["Selalu mengerem paling akhir di oval datar.", "Always the last one on the brakes on flat ovals."]),
  d("hank", "Hank Dawson", ["Tennessee, AS", "Tennessee, USA"], "camaro", "41", "OLD BARREL TOOLS", "stripes", ["#23395d", "#e2b714", "#f3efe2"], 0.6, "concrete", "#2f4b78", [2008, 471, [24, 30, 33], 1], ["Veteran yang hafal setiap sambungan beton.", "A veteran who knows every joint in the concrete."]),
  d("lupe", "Lupe Cardona", ["Monterrey, Meksiko", "Monterrey, Mexico"], "camaro", "85", "TACO COMETA", "flames", ["#0f9d58", "#e23b2e", "#ffffff"], 0.5, "valley", "#16724a", [2021, 96, [4, 6, 9], 0], ["Datang dari rally, jadi suka belokan ke kanan.", "Came from rallying, so bends to the right are fun."]),
  d("colt", "Colt Harlan", ["Texas, AS", "Texas, USA"], "mustang", "64", "LONE STAR JERKY", "sweep", ["#101820", "#d7262b", "#ffffff"], 1, "super", "#8d2023", [2012, 356, [38, 29, 27], 2], ["Dua kali juara dunia, dan dia tidak suka kalah.", "World champion twice, and a bad loser."]),
  d("putri", "Putri Anjani", ["Denpasar", "Denpasar"], "mustang", "39", "KELAPA MUDA CO", "waves", ["#17b8a6", "#ffffff", "#ffb020"], 0.72, "egg", "#128577", [2020, 128, [8, 9, 12], 0], ["Peselancar yang pindah ke ban slick.", "A surfer who moved on to slick tires."]),
  d("nils", "Nils Aaltonen", ["Tampere, Finlandia", "Tampere, Finland"], "mustang", "57", "AURORA ICE", "split", ["#e9f3fb", "#1565c0", "#0b1f3a"], 0.78, "valley", "#3577b5", [2018, 188, [13, 12, 10], 0], ["Tidak pernah bicara, selalu cepat.", "Never says a word, always quick."]),
  d("tejo", "Tejo Prabowo", ["Solo", "Solo"], "mustang", "82", "JAMU NGEBUT", "checks", ["#8a5a2b", "#ffd23f", "#2b1a0e"], 0.28, "pine", "#6f4a26", [2022, 71, [1, 3, 4], 0], ["Pembalap baru dengan jamu di botol minumnya.", "A newcomer with herbal tonic in the drink bottle."]),
  d("aiko", "Aiko Hoshino", ["Osaka, Jepang", "Osaka, Japan"], "camry", "36", "NEKO NOODLES", "blocks", ["#ff4f8b", "#ffffff", "#23212b"], 0.88, "sun", "#c93b6d", [2018, 192, [17, 13, 15], 1], ["Garis balapnya selalu sama sampai satu jengkal.", "The same racing line every lap, to the inch."]),
  d("omar", "Omar Haddad", ["Amman, Yordania", "Amman, Jordan"], "camry", "61", "SAHARA DATES", "sweep", ["#d9a441", "#5b2a86", "#fff8e6"], 0.66, "oasis", "#a8752a", [2016, 236, [11, 15, 14], 0], ["Besar di gurun, jadi ban panas bukan masalah.", "Grew up in the desert, so hot tires are no problem."]),
  d("greta", "Greta Lindqvist", ["Malmö, Swedia", "Malmö, Sweden"], "camry", "29", "NORDLYS BANK", "bolt", ["#ffe04d", "#1d4fa3", "#ffffff"], 0.44, "concrete", "#2a5cab", [2020, 119, [3, 7, 8], 0], ["Menghitung bensin di kepala, tidak pernah kehabisan.", "Counts the fuel in her head and never runs out."]),
  d("reza", "Reza Halim", ["Tangerang", "Tangerang"], "camry", "68", "NASI KUNING 24", "stripes", ["#ffffff", "#ffb300", "#c62828"], 0.36, "sun", "#c98a12", [2021, 88, [2, 4, 7], 0], ["Teman lama garasimu. Suka memberi jalan, kadang-kadang.", "An old friend of your garage. Lets you pass, sometimes."]),
  d("dutch", "Dutch Van Horn", ["Montana, AS", "Montana, USA"], "ram", "52", "BIG SKY FEED", "blocks", ["#5a6b2f", "#f2ead3", "#2a2a22"], 0.54, "super", "#56682d", [2010, 402, [15, 21, 26], 0], ["Truknya selebar dua lajur. Drafting di belakangnya enak sekali.", "The truck fills two lanes. Great to draft behind."]),
  d("sari", "Sari Wulandari", ["Makassar", "Makassar"], "ram", "93", "PINISI CARGO", "checks", ["#0c5fa8", "#ff6b2c", "#ffffff"], 0.18, "crater", "#1669ae", [2023, 47, [1, 1, 3], 0], ["Mantan sopir truk pelabuhan. Pembalap termuda.", "Used to drive trucks at the harbor. The youngest of them all."]),
];
export const isDriver = (id: unknown): id is string => drivers.some((x) => x.id === id);
export const driver = (id: string): Driver => { const x = drivers.find((y) => y.id === id); if (!x) throw new Error(`Unknown driver: ${id}`); return x; };
/** The car of a driver has a model of its own, so every picture knows what it wears. */
export const DRIVERS = `${NC}d-`, carOf = (id: string) => DRIVERS + id;
const book = new Map<string, { kind: CarKind; gold: boolean; livery: Livery; name: string; driver?: string }>([
  ...stockCars.flatMap((c) => [[NC + c.id, { kind: c.id, gold: false, livery: c.livery, name: c.name }], [NC + c.id + GOLD, { kind: c.id, gold: true, livery: { ...CHAMP_COLORS, no: c.livery.no }, name: `${c.name} Gold` }]] as const),
  ...drivers.map((x) => [carOf(x.id), { kind: x.kind, gold: false, livery: x.livery, name: kindOf(x.kind).name, driver: x.id }] as const),
]);
export const isStock = (model: string) => book.has(model);
/** What is known about a model of a stock car: its shape, its livery and its name. */
export const stockModel = (model: string) => { const x = book.get(model); if (!x) throw new Error(`Unknown stock car: ${model}`); return x; };
export const stockModels = [...book.keys()];

export type UpId = "engine" | "aero" | "suspension" | "tires" | "gearbox" | "brakes" | "weight" | "pit";
export const MAX_UP = 5;
export const upgrades: { id: UpId; name: Text; does: Text; /** What the first level costs. */ price: number }[] = [
  { id: "engine", name: ["Mesin V8", "V8 engine"], does: ["Kecepatan puncak dan tenaga", "Top speed and power"], price: 700 },
  { id: "aero", name: ["Aero & downforce", "Aero & downforce"], does: ["Splitter, spoiler, side skirt: lebih lengket dan drafting lebih kuat", "Splitter, spoiler, side skirts: more grip and a stronger draft"], price: 500 },
  { id: "suspension", name: ["Suspensi & camber", "Suspension & camber"], does: ["Lebih cepat di tikungan", "Faster through the bends"], price: 450 },
  { id: "tires", name: ["Ban slick", "Slick tires"], does: ["Lebih lengket dan lebih awet", "More grip, and they last longer"], price: 400 },
  { id: "gearbox", name: ["Transmisi & rasio gigi", "Transmission & gear ratio"], does: ["Akselerasi lebih cepat", "Faster acceleration"], price: 450 },
  { id: "brakes", name: ["Rem & pendingin", "Brakes & cooling"], does: ["Rem lebih kuat dan mesin tidak cepat panas", "Stronger brakes, and the engine stays cool"], price: 350 },
  { id: "weight", name: ["Bobot & chassis", "Weight & chassis"], does: ["Lebih ringan: akselerasi dan tikungan", "Lighter: acceleration and bends"], price: 550 },
  { id: "pit", name: ["Kecepatan pit stop", "Pit stop speed"], does: ["Semua di pit selesai lebih cepat", "Everything in the pits goes faster"], price: 300 },
];
const STEPS = [1, 2, 3.5, 6, 10];
/** What the next level of an upgrade costs, or null when it is done. A dearer car has dearer parts. */
export const upPrice = (kind: CarKind, id: UpId, level: number) => (level >= MAX_UP ? null : Math.round((upgrades.find((u) => u.id === id)!.price * STEPS[level] * (0.8 + kindOf(kind).price / 25_000)) / 10) * 10);

export type RoleId = "tires" | "fuel" | "jack" | "chief";
/** The pit crew. For every place there are three people, each one better than the last. */
export const roles: { id: RoleId; name: Text; does: Text; people: [string, string, string] }[] = [
  { id: "tires", name: ["Tukang ban", "Tire changer"], does: ["Zona hijau di pit lebih lebar", "A wider green zone in the pits"], people: ["Udin Mur", "Rosa Vega", "Kenji Baut"] },
  { id: "fuel", name: ["Pengisi bahan bakar", "Fueler"], does: ["Tangki lebih cepat penuh", "The tank fills up faster"], people: ["Wati Jerigen", "Abe Colson", "Farah Kencang"] },
  { id: "jack", name: ["Tukang dongkrak", "Jackman"], does: ["Mobil lebih cepat naik dan turun", "The car goes up and down faster"], people: ["Gito Angkat", "Tonga Moa", "Bjorn Stark"] },
  { id: "chief", name: ["Chief mechanic", "Chief mechanic"], does: ["Mesin lebih awet dan pit lebih rapi", "A more reliable engine and a tidier pit"], people: ["Pak Slamet", "Nora Finch", "Prof. Wisnu"] },
];
export const HIRE = [600, 1_800, 4_500] as const, WAGE = [12, 28, 60] as const;
export type StatId = "steady" | "draft" | "corner" | "nerve";
export const stats: { id: StatId; name: Text; does: Text }[] = [
  { id: "steady", name: ["Konsistensi", "Consistency"], does: ["Mobil lebih sabar kalau kamu terlalu cepat di tikungan", "The car forgives more when you are too fast in a bend"] },
  { id: "draft", name: ["Drafting", "Drafting"], does: ["Ditarik lebih kuat di belakang mobil lain", "A stronger pull behind another car"] },
  { id: "corner", name: ["Cornering", "Cornering"], does: ["Lebih cepat di tikungan", "Faster through the bends"] },
  { id: "nerve", name: ["Mental overtime", "Overtime nerves"], does: ["Start ulang lebih kencang setelah bendera kuning", "A stronger restart after the yellow flag"] },
];
/** Drivers' numbers go up to this. Ten of them are one point on the screen. */
export const MAX_STAT = 100;
export type Coach = { id: string; name: string; focus: StatId; fee: number; wage: number; about: Text };
/** A coach teaches a little of everything and a lot of one thing, a bit after every race. While they are with you, `BOOST` comes on top. */
export const BOOST = 15, coaches: Coach[] = [
  { id: "ratna", name: "Bu Ratna", focus: "steady", fee: 1_500, wage: 25, about: ["Mantan guru. Sabar, dan mencatat setiap kesalahanmu.", "A former teacher. Patient, and writes down every mistake."] },
  { id: "walt", name: "Walt Brannigan", focus: "draft", fee: 2_500, wage: 35, about: ["Tiga puluh tahun menempel di bumper orang lain.", "Thirty years on other people's bumpers."] },
  { id: "ines", name: "Ines Duarte", focus: "corner", fee: 3_500, wage: 45, about: ["Bisa melihat titik rem dari tribun.", "Sees a braking point from the grandstand."] },
  { id: "guntur", name: "Kapten Guntur", focus: "nerve", fee: 4_500, wage: 55, about: ["Mantan pilot. Paling tenang saat semua orang panik.", "A former pilot. Calmest when everybody else panics."] },
];
export const coach = (id: string) => coaches.find((c) => c.id === id) ?? null;

export type Diff = "easy" | "medium" | "hard";
/** `skill` and `level` make the others better, `cost` and `pay` what a race takes and brings. `slot` is how many cars start before you. */
export const diffs: { id: Diff; name: Text; about: Text; skill: [number, number]; level: number; cost: number; pay: number; gems: [number, number, number]; title: { coins: number; credits: number; xp: number }; slot: number; color: string }[] = [
  { id: "easy", name: ["Easy", "Easy"], about: ["Lawan santai, biaya kecil", "Relaxed rivals, low costs"], skill: [0.03, 0.5], level: 0, cost: 1, pay: 1, gems: [3, 2, 1], title: { coins: 10_000, credits: 15, xp: 400 }, slot: 7, color: "#2fae55" },
  { id: "medium", name: ["Medium", "Medium"], about: ["Lawan cepat dan mobilnya sudah di-upgrade", "Fast rivals with upgraded cars"], skill: [0.35, 0.78], level: 2, cost: 2, pay: 1.9, gems: [4, 3, 2], title: { coins: 25_000, credits: 30, xp: 900 }, slot: 9, color: "#f0a019" },
  { id: "hard", name: ["Hard", "Hard"], about: ["Pembalap terbaik dengan mobil hampir penuh upgrade", "The best drivers in nearly maxed cars"], skill: [0.6, 0.96], level: 4, cost: 3.4, pay: 3.2, gems: [6, 4, 3], title: { coins: 60_000, credits: 60, xp: 2_000 }, slot: 11, color: "#d8342b" },
];
export const isDiff = (x: unknown): x is Diff => diffs.some((y) => y.id === x);
export const diffOf = (id: string) => { const x = diffs.find((y) => y.id === id); if (!x) throw new Error(`Unknown difficulty: ${id}`); return x; };

export type NascarCar = { id: string; /** One of `gallery`. */ model: string; place: Spot | null; up: Partial<Record<UpId, number>> };
export type Past = { season: number; track: TrackId; place: number; points: number; coins: number };
/** One championship. `points` and `wins` are of this season, for every driver and for "me". `crowns` holds who won each season. `foes` are the trophies the others won against you, by driver. */
export type League = { season: number; round: number; points: Record<string, number>; wins: Record<string, number>; runs: number; log: Past[]; crowns: string[]; foes: Record<string, Record<string, number>> };
/** A race that was paid for. It can be started again until it is finished. */
export type OpenRace = { id: string; d: Diff; season: number; round: number; car: string; seed: number; spec: Spec };
export type Nascar = { cars: NascarCar[]; crew: Partial<Record<RoleId, number>>; coach: string; stat: Record<StatId, number>; career: Record<Diff, League>; /** Your trophies: `difficulty:track:place`, and how often. */ cups: Record<string, number>; best: Record<string, number>; open: OpenRace | null };
const newLeague = (): League => (/* a new one every time: a copy of the whole would keep the three of them one and the same */ { season: 1, round: 0, points: {}, wins: {}, runs: 0, log: [], crowns: [], foes: {} });
export const NO_NASCAR: Nascar = { cars: [], crew: {}, coach: "", stat: { steady: 10, draft: 10, corner: 10, nerve: 10 }, career: { easy: newLeague(), medium: newLeague(), hard: newLeague() }, cups: {}, best: {}, open: null };
export const ME_ID = "me", LOG = 40;
export const ownsStock = (n: Pick<Nascar, "cars">, model: string) => n.cars.some((c) => c.model === model);
/** Nothing opens before you have the first car. */
export const started = (n: Pick<Nascar, "cars">) => ownsStock(n, NC + FIRST);

const round4 = (x: number) => Math.round(x * 10_000) / 10_000;
const levelSpec = (up: (id: UpId) => number): Spec => ({ top: 1 + 0.012 * up("engine"), pull: 1 + 0.02 * up("engine") + 0.025 * up("gearbox") + 0.012 * up("weight"), grip: 1 + 0.009 * up("aero") + 0.01 * up("suspension") + 0.008 * up("tires") + 0.005 * up("weight"), brake: 1 + 0.04 * up("brakes"), wear: 1 - 0.05 * up("tires"), heat: 1 - 0.06 * up("brakes"), tow: 1 + 0.06 * up("aero"), zone: 0, box: 1 - 0.05 * up("pit"), calm: 1, nerve: 1 });
/** What you have of each number on race day: what you learned, and the coach on top. */
export const statNow = (n: Pick<Nascar, "stat" | "coach">, id: StatId) => Math.min(MAX_STAT, n.stat[id] + (coach(n.coach)?.focus === id ? BOOST : 0));
/** Everything about this car, your crew and you, as the race needs it. */
export function specOf(n: Pick<Nascar, "crew" | "stat" | "coach">, c: Pick<NascarCar, "model" | "up">): Spec {
  const a = levelSpec((id) => c.up[id] ?? 0), k = stockModel(c.model).kind, b = { ...PLAIN, ...kindOf(k).spec }, crew = (id: RoleId) => n.crew[id] ?? 0, s = (id: StatId) => statNow(n, id) / MAX_STAT;
  const out: Spec = { top: a.top * b.top, pull: a.pull * b.pull, grip: a.grip * b.grip * (1 + 0.03 * s("corner")), brake: a.brake * b.brake, wear: a.wear * b.wear, heat: a.heat * b.heat * (1 - 0.08 * crew("chief")), tow: a.tow * b.tow * (1 + 0.4 * s("draft")), zone: 0.02 * crew("tires"), box: a.box * (1 - 0.05 * crew("fuel") - 0.05 * crew("jack") - 0.03 * crew("chief")), calm: 1 - 0.4 * s("steady"), nerve: 1 + 0.35 * s("nerve") };
  return Object.fromEntries(Object.entries(out).map(([key, v]) => [key, round4(v)])) as Spec;
}
/** One number for how good a car is: 100 is everything done. */
export const rating = (c: Pick<NascarCar, "model" | "up">) => Math.round(38 + (upgrades.reduce((sum, u) => sum + (c.up[u.id] ?? 0), 0) / (upgrades.length * MAX_UP)) * 60 + (kindOf(stockModel(c.model).kind).price > 5_000 ? 2 : 0));

/** The rounds of a season: every track once, in another order each year. */
export const ROUNDS = tracks.length;
export const calendar = (season: number): TrackId[] => tracks.map((_, i) => tracks[(i * [1, 3, 5, 7][(season - 1) % 4] + (season - 1) * 2) % ROUNDS].id);
export const trackOf = (l: Pick<League, "season" | "round">) => track(calendar(l.season)[l.round]);
/** Points for every place, like in the Cup. */
export const POINTS = [55, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22];
const TIER = [0, 1, 1.25, 1.55], SHARE = [1, 0.7, 0.5, 0.32, 0.27, 0.23, 0.2, 0.17, 0.15, 0.13, 0.11, 0.1, 0.09, 0.08, 0.07], SPONSOR = [0.3, 0.2, 0.1], tens = (x: number) => Math.round(x / 10) * 10;
/** What a race on this track costs, part by part. */
export function costOf(n: Pick<Nascar, "crew" | "coach">, id: Diff, t: string): { fuel: number; tires: number; haul: number; crew: number; coach: number; total: number } {
  const k = diffOf(id).cost, y = k * TIER[track(t).tier], pay = 1 + (k - 1) / 2, crew = tens(roles.reduce((sum, r) => sum + (n.crew[r.id] ? WAGE[n.crew[r.id]! - 1] : 0), 0) * pay), c = tens((coach(n.coach)?.wage ?? 0) * pay), x = { fuel: tens(40 * y), tires: tens(50 * y), haul: tens(35 * y), crew, coach: c }; return { ...x, total: x.fuel + x.tires + x.haul + crew + c };
}
/** What place `at` pays on this track, counted from 0. The first three also get gems and a bonus from the sponsor. */
export function prizeOf(id: Diff, t: string, at: number): { coins: number; bonus: number; credits: number; xp: number } { const x = diffOf(id), top = 900 * TIER[track(t).tier] * x.pay; return { coins: tens(top * SHARE[at]), bonus: at < 3 ? tens(top * SPONSOR[at]) : 0, credits: at < 3 ? x.gems[at] : 0, xp: Math.round(40 * Math.sqrt(x.pay) * (at < 3 ? [1.6, 1.3, 1.1][at] : 0.7)) }; }

/** Everybody against you in this race, the same for the same seed: who drives how well today. */
export function fieldOf(id: Diff, t: string, seed: number): Other[] {
  const x = diffOf(id), r = random(seed * 13 + 5), form = drivers.map((y) => y.form * 0.62 + r() * 0.38 + (y.loves === t ? 0.18 : 0)), low = Math.min(...form), high = Math.max(...form);
  return drivers.map((y, i) => { const own = levelSpec(() => x.level), k = kindOf(y.kind).spec; return { skill: x.skill[0] + ((x.skill[1] - x.skill[0]) * (form[i] - low)) / (high - low), spec: { ...own, top: own.top * (k.top ?? 1), pull: own.pull * (k.pull ?? 1), grip: own.grip * (k.grip ?? 1), wear: own.wear * (k.wear ?? 1), heat: own.heat * (k.heat ?? 1), tow: own.tow * (k.tow ?? 1) } }; });
}
/** The table of a season, best first. Equal points go to who won more, then to who is first in the list. */
export function standings(l: Pick<League, "points" | "wins">): { who: string; points: number; wins: number }[] { const all = [ME_ID, ...drivers.map((x) => x.id)]; return all.map((who, i) => ({ who, points: l.points[who] ?? 0, wins: l.wins[who] ?? 0, i })).sort((a, b) => b.points - a.points || b.wins - a.wins || a.i - b.i).map(({ who, points, wins }) => ({ who, points, wins })); }
export const titlesOf = (n: Pick<Nascar, "career">, id: Diff) => n.career[id].crowns.filter((w) => w === ME_ID).length;

/** One trophy on a shelf: gold, silver or bronze of a track, or the big one of a world champion. */
export type Trophy = { key: string; metal: 1 | 2 | 3 | "world"; /** Empty for what was won before you came. */ d: Diff | ""; track: TrackId | ""; n: number };
const order = (a: Trophy, b: Trophy) => (a.metal === "world" ? 0 : a.metal) - (b.metal === "world" ? 0 : b.metal) || diffs.findIndex((x) => x.id === b.d) - diffs.findIndex((x) => x.id === a.d);
const cupsIn = (by: Record<string, number>, pre = ""): Trophy[] => Object.entries(by).map(([key, n]) => { const [dd, t, p] = key.split(":"); return { key: pre + key, metal: Number(p) as 1 | 2 | 3, d: dd as Diff, track: t as TrackId, n }; });
export function myTrophies(n: Pick<Nascar, "career" | "cups">): Trophy[] { return [...diffs.filter((x) => titlesOf(n, x.id)).map((x): Trophy => ({ key: `world:${x.id}`, metal: "world", d: x.id, track: "", n: titlesOf(n, x.id) })), ...cupsIn(n.cups)].sort(order); }
/** The shelf of another driver: what they brought along, shared out over the tracks they like, and what they won against you. */
export function trophiesOf(n: Pick<Nascar, "career">, id: string): Trophy[] {
  const x = driver(id), at = tracks.findIndex((t) => t.id === x.loves), old: Trophy[] = []; if (x.titles) old.push({ key: "old:world", metal: "world", d: "", track: "", n: x.titles });
  x.won.forEach((count, m) => { const share = [0.4, 0.25, 0.2]; let left = count; tracks.slice(0, 4).forEach((_, i) => { const t = tracks[(at + i * (m + 1)) % ROUNDS], k = i === 3 ? left : Math.min(left, Math.ceil(count * share[i])); if (k > 0) { left -= k; old.push({ key: `old:${t.id}:${m + 1}`, metal: (m + 1) as 1 | 2 | 3, d: "", track: t.id, n: k }); } }); });
  const merged = new Map<string, Trophy>(); for (const c of old) { const had = merged.get(c.key); if (had) had.n += c.n; else merged.set(c.key, c); }
  const crowns = diffs.flatMap((y): Trophy[] => { const k = n.career[y.id].crowns.filter((w) => w === id).length; return k ? [{ key: `world:${y.id}`, metal: "world", d: y.id, track: "", n: k }] : []; });
  return [...crowns, ...merged.values(), ...diffs.flatMap((y) => cupsIn(n.career[y.id].foes[id] ?? {}))].sort(order);
}
/** The numbers of a driver, with every race against you on top of the old ones. */
export function recordOf(n: Pick<Nascar, "career">, id: string) { const x = driver(id), all = trophiesOf(n, id), sum = (m: Trophy["metal"]) => all.filter((t) => t.metal === m).reduce((k, t) => k + t.n, 0); return { starts: x.starts + diffs.reduce((k, y) => k + n.career[y.id].runs, 0), first: sum(1), second: sum(2), third: sum(3), titles: sum("world") }; }

/** The gold car for a new champion: that of the car they drove, or else the first one that is not theirs yet. */
export const goldFor = (n: Pick<Nascar, "cars">, model: string): string | null => [NC + stockModel(model).kind + GOLD, ...stockCars.map((c) => NC + c.id + GOLD)].find((m) => !ownsStock(n, m)) ?? null;
/** Coins for a champion who has all four gold cars. */
export const NO_GOLD = 8_000;

export type NascarResult = { d: Diff; season: number; round: number; track: TrackId; place: number; /** 0 is you, and the others count from 1 in `drivers`. */ order: { who: number; gap: number }[]; points: number; prize: { coins: number; bonus: number; credits: number; xp: number }; time: number; best: number; record: boolean; stops: number; wheels: Wheel[]; passed: number; bumps: number; walls: number; overtime: boolean; /** The table after this race. */ table: { who: string; points: number; wins: number }[]; /** The last race of a season: who is world champion, and what you got if it was you. */ final?: { champion: string; rank: number; coins?: number; credits?: number; car?: string; instead?: number; stored?: boolean }; learned: number };
/** Writes a finished race into the championship. Gives the champion when that was the last round. */
export function enter(l: League, order: readonly { who: number }[], coins: number): string | null {
  const t = trackOf(l).id, id = (who: number) => (who ? drivers[who - 1].id : ME_ID);
  order.forEach((o, at) => { const who = id(o.who); l.points[who] = (l.points[who] ?? 0) + POINTS[at]; if (!at) l.wins[who] = (l.wins[who] ?? 0) + 1; });
  const mine = order.findIndex((o) => !o.who); l.runs++; l.log = [{ season: l.season, track: t, place: mine + 1, points: POINTS[mine], coins }, ...l.log].slice(0, LOG);
  if (++l.round < ROUNDS) return null; const champion = standings(l)[0].who; l.crowns.push(champion); l.season++; l.round = 0; l.points = {}; l.wins = {}; return champion;
}

/** Whether a save holds something this game could have written. */
export function isNascar(n: Nascar): boolean {
  const rec = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x), whole = (x: unknown, max: number, min = 0) => Number.isInteger(x) && (x as number) >= min && (x as number) <= max, who = (x: unknown) => x === ME_ID || isDriver(x), by = (x: unknown, key: (k: string) => boolean, max: number, min = 0) => rec(x) && Object.entries(x).every(([k, v]) => key(k) && whole(v, max, min));
  const cup = (k: string) => { const [a, b, c, ...more] = k.split(":"); return isDiff(a) && isTrackId(b) && /^[123]$/.test(c ?? "") && !more.length; }, isTrackId = (t: unknown) => tracks.some((x) => x.id === t);
  if (!rec(n) || !Array.isArray(n.cars) || !rec(n.career) || !rec(n.stat)) return false;
  const cars = n.cars.every((c) => rec(c) && typeof c.id === "string" && gallery.includes(c.model) && by(c.up, (k) => upgrades.some((u) => u.id === k), MAX_UP) && (c.place === null || (rec(c.place) && whole(c.place.x, 99) && whole(c.place.y, 99) && [0, 90, 180, 270].includes(c.place.turn)))) && new Set(n.cars.map((c) => c.model)).size === n.cars.length && (!n.cars.length || started(n));
  const leagues = Object.keys(n.career).length === diffs.length && diffs.every(({ id }) => { const l = n.career[id]; return rec(l) && whole(l.season, 1e6, 1) && whole(l.round, ROUNDS - 1) && by(l.points, who, 1e6) && by(l.wins, who, 1e6) && whole(l.runs, 1e9) && Array.isArray(l.crowns) && l.crowns.length === l.season - 1 && l.crowns.every(who) && rec(l.foes) && Object.entries(l.foes).every(([k, v]) => isDriver(k) && by(v, cup, 1e9, 1)) && Array.isArray(l.log) && l.log.length <= LOG && l.log.every((p) => rec(p) && whole(p.season, 1e6, 1) && isTrackId(p.track) && whole(p.place, RACE.cars, 1) && whole(p.points, 99) && whole(p.coins, 1e9)); });
  const o = n.open, open = o === null || (rec(o) && typeof o.id === "string" && isDiff(o.d) && whole(o.season, 1e6, 1) && whole(o.round, ROUNDS - 1) && n.cars.some((c) => c.id === o.car) && whole(o.seed, 2 ** 31 - 1) && rec(o.spec) && Object.keys(o.spec).length === Object.keys(PLAIN).length && Object.keys(PLAIN).every((k) => { const v = o.spec[k as keyof Spec]; return Number.isFinite(v) && v >= 0 && v <= 3; }));
  return cars && leagues && open && by(n.crew, (k) => roles.some((r) => r.id === k), HIRE.length, 1) && (n.coach === "" || !!coach(n.coach)) && Object.keys(n.stat).length === stats.length && stats.every((s) => whole(n.stat[s.id], MAX_STAT)) && by(n.cups, cup, 1e9, 1) && by(n.best, isTrackId, 1e6, 1);
}
