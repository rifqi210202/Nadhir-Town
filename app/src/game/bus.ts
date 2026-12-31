// The bus company (PO bus) with its own terminal: coaches between Jakarta and other towns. The land comes with one ordinary coach that stands in Jakarta; every other body on every chassis can be bought for the next free place, or traded for one you have, with coins or gems.
// There are two fleets that are run apart: gasoline and electric, up to twenty of each, on the same lines. A full tank or battery lasts for `range` kilometres, and an empty coach stays where it is until you fill it.
// Coaches really move: one that left for Bandung stands in Bandung afterwards, and brings people back from there. How full they are follows from the seed, the counters and how many drive the same way, so only the fleet and the counters are saved.
import type { Fuel } from "./angkot.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
import { dayInfo, wib, type DayKind } from "./travel.ts";

type Text = readonly [string, string];
const MIN = 60_000;
/** `most` coaches of each fleet, all of them on the road if you like. `energy` is what a kilometre costs at the pump or the charger, `range` how far a coach comes on a full tank or battery, `rent` what the platform, the toll and the crew of an electric one cost compared to a gasoline one. `work` is how much more a seat costs on other days. */
export const BUS = { level: 7, xp: 8, perHour: 10, most: 20, energy: { bensin: 0.55, ev: 0.2 } as Record<Fuel, number>, range: { bensin: 1200, ev: 900 } as Record<Fuel, number>, rent: { bensin: 1, ev: 0.7 } as Record<Fuel, number>, platform: 10, toll: 0.25, crew: 20, crewMin: 0.35, day: { work: 1, weekend: 1.5, holiday: 1.9 } as Record<DayKind, number>, load: { from: 0.72, more: 0.26, less: 0.012, least: 0.4 } } as const;

export type BusClass = "sdd" | "uhd" | "shd" | "mhd" | "sleeper";
/** The classes in the order of the gallery. `fare` multiplies what a seat costs, `deck` is what the class means. */
export const busClasses: { id: BusClass; name: string; says: Text; seats: number; fare: number; axles: 2 | 3; price: number }[] = [
  { id: "sdd", name: "SDD (Double Decker)", says: ["Dua lantai, tiga as", "Two floors, three axles"], seats: 58, fare: 1.1, axles: 3, price: 42_000 },
  { id: "uhd", name: "UHD (Ultra High Decker)", says: ["Lantai paling tinggi, tiga as", "The highest floor, three axles"], seats: 46, fare: 1.05, axles: 3, price: 30_000 },
  { id: "shd", name: "SHD / XHD", says: ["Lantai tinggi, dua as", "A high floor, two axles"], seats: 40, fare: 1, axles: 2, price: 18_000 },
  { id: "mhd", name: "MHD / HD", says: ["Lantai sedang, untuk kelas ekonomi, patas, dan bisnis", "A medium floor, for the economy and business classes"], seats: 44, fare: 0.7, axles: 2, price: 9000 },
  { id: "sleeper", name: "Sleeper / Suites", says: ["Kasur dan kabin sendiri untuk setiap penumpang", "A bed and a cabin for every rider"], seats: 22, fare: 2.1, axles: 2, price: 26_000 },
];
export const busClass = (id: BusClass) => busClasses.find((c) => c.id === id)!;

type Chassis = { name: string; hp: number; price: number; /** Multiplies the fare: a smoother ride may cost more. */ ride: number; fuel: Fuel };
export const chassis = {
  rsd2445: { name: "Mercedes-Benz O 500 RSD 2445", hp: 449, price: 6000, ride: 1.06, fuel: "bensin" }, k450: { name: "Scania K450CB", hp: 450, price: 10_000, ride: 1.12, fuel: "bensin" }, b11r: { name: "Volvo B11R", hp: 430, price: 11_000, ride: 1.14, fuel: "bensin" }, rr4: { name: "MAN RR4 CO 26.480", hp: 480, price: 9000, ride: 1.1, fuel: "bensin" },
  rs1836: { name: "Mercedes-Benz O 500 RS 1836", hp: 354, price: 6000, ride: 1.08, fuel: "bensin" }, k360: { name: "Scania K360IB", hp: 360, price: 7500, ride: 1.12, fuel: "bensin" }, oh1626: { name: "Mercedes-Benz OH 1626", hp: 260, price: 2500, ride: 1.02, fuel: "bensin" }, rm280: { name: "Hino RM 280", hp: 280, price: 2000, ride: 1, fuel: "bensin" }, ak240: { name: "Hino AK 240", hp: 240, price: 0, ride: 0.9, fuel: "bensin" },
  // Electric. Their power and price are numbers of the game.
  d9: { name: "BYD D9", hp: 340, price: 3250, ride: 0.98, fuel: "ev" }, eo500: { name: "Mercedes-Benz eO 500 U", hp: 360, price: 5250, ride: 1.05, fuel: "ev" }, bzr: { name: "Volvo BZR Electric", hp: 400, price: 12_250, ride: 1.14, fuel: "ev" }, bzr6: { name: "Volvo BZR Electric 6×2", hp: 480, price: 14_250, ride: 1.16, fuel: "ev" }, lce: { name: "MAN Lion's Coach E", hp: 440, price: 12_750, ride: 1.13, fuel: "ev" },
} as const satisfies Record<string, Chassis>;
export type ChassisId = keyof typeof chassis;

/** The bodies, by class. `plus` is what one costs more than the simplest of its class. The shapes are in scripts/bus/models.js. */
const shapes = [
  { id: "jb5sdd", type: "sdd", name: "Adiputro Jetbus 5 SDD", plus: 3000, says: ["Dua lantai kaca, penumpang atas serasa terbang.", "Two floors of glass. Upstairs it feels like flying."] },
  { id: "sr3dd", type: "sdd", name: "Laksana Legacy SR3 DD", plus: 2500, says: ["Garis kacanya miring, badannya setinggi rumah.", "Slanted glass on a body as tall as a house."] },
  { id: "avanted2", type: "sdd", name: "Tentrem Avante D2", plus: 2000, says: ["Lengkung atapnya khas, dari depan seperti kapal pesiar.", "A curved roof of its own, and a nose like a cruise ship."] },
  { id: "r25dd", type: "sdd", name: "New Armada Skylander R25 DD", plus: 0, says: ["Double decker dari Magelang yang tegap dan lega.", "An upright and roomy double decker from Magelang."] },
  { id: "jb3uhd", type: "uhd", name: "Adiputro Jetbus 3+ UHD", plus: 0, says: ["Bagasinya selega kamar, lantainya setinggi mata.", "A trunk like a room, and a floor at eye level."] },
  { id: "avanted1", type: "uhd", name: "Tentrem Avante D1", plus: 1500, says: ["Satu lantai, tapi melihat jalan dari atas semua mobil.", "One floor, and a view over every car on the road."] },
  { id: "jb5shd", type: "shd", name: "Adiputro Jetbus 5 SHD Single Glass", plus: 1500, says: ["Kaca depan satu lembar, lampunya setipis alis.", "One sheet of glass in front, and lamps as thin as eyebrows."] },
  { id: "jb5shddg", type: "shd", name: "Adiputro Jetbus 5 SHD Double Glass", plus: 2000, says: ["Kaca depan dua tingkat, gagah di jalan tol.", "Two windshields, one above the other. A proud sight on the toll road."] },
  { id: "sr3xhd", type: "shd", name: "Laksana Legacy SR3 XHD", plus: 1800, says: ["Selendang kacanya miring, dikenal dari jauh.", "A slanted sash that people know from afar."] },
  { id: "panxhd", type: "shd", name: "Laksana Panorama XHD", plus: 1200, says: ["Jendelanya besar tanpa putus, cocok untuk wisata.", "Large windows without a break, just right for tours."] },
  { id: "avanteh8", type: "shd", name: "Tentrem Avante H8", plus: 0, says: ["Lengkung di sampingnya manis, kacanya satu lembar.", "A sweet curve on the side, and one sheet of glass."] },
  { id: "avanteh9", type: "shd", name: "Tentrem Avante H9", plus: 1600, says: ["Kaca ganda dan lampu bertumpuk tiga.", "Two windshields and lamps in three rows."] },
  { id: "jb5mhd", type: "mhd", name: "Adiputro Jetbus 5 MHD", plus: 1500, says: ["Muka Jetbus terbaru dengan harga bersahabat.", "The newest Jetbus face for a friendly price."] },
  { id: "sr3hd", type: "mhd", name: "Laksana Legacy SR3 HD", plus: 0, says: ["Andalan jalur antarkota, penumpangnya selalu penuh.", "The workhorse between towns, always full."] },
  { id: "panhd", type: "mhd", name: "Laksana Panorama HD", plus: 800, says: ["Jendela lebar untuk pemandangan Cipularang.", "Wide windows for the hills on the way."] },
  { id: "sr3suites", type: "sleeper", name: "Laksana Legacy SR3 Suites Class", plus: 1000, says: ["Dua tingkat kabin tidur, naik di Jakarta bangun di tujuan.", "Two rows of bunks. Get in at Jakarta, wake up where you want to be."] },
  { id: "suitescombi", type: "sleeper", name: "Laksana Suites Combi", plus: 500, says: ["Depannya kursi, belakangnya kasur.", "Seats in front, beds in the back."] },
  { id: "dreamcoach", type: "sleeper", name: "Adiputro Jetbus 5 Dream Coach", plus: 2000, says: ["Kabin pribadi dengan pintu geser sendiri.", "A cabin of your own with a sliding door."] },
  { id: "dcxl", type: "sleeper", name: "DCXL", plus: 3000, says: ["Kabin paling panjang, kaki bisa lurus.", "The longest bunk. Stretch your legs all the way."] },
  { id: "unicoach", type: "sleeper", name: "Unicoach", plus: 0, says: ["Lampunya bulat klasik, kasurnya empuk.", "Classic round lamps and soft beds."] },
] as const satisfies readonly { id: string; type: BusClass; name: string; plus: number; says: Text }[];
export type BodyId = (typeof shapes)[number]["id"];
/** On which chassis each class is built. */
export const under = { sdd: ["rsd2445", "k450", "b11r", "rr4", "lce", "bzr6"], uhd: ["b11r", "lce", "bzr6"], shd: ["rs1836", "k360", "rm280", "eo500", "bzr"], mhd: ["oh1626", "rm280", "ak240", "d9", "eo500"], sleeper: ["b11r", "d9", "bzr"] } as const satisfies Record<BusClass, readonly ChassisId[]>;
/** Forty coaches of version 2.09 made room for the electric ones. Whoever had one keeps the same body on a chassis that is worth at least as much. */
const retired: Partial<Record<BusClass, Record<string, ChassisId>>> = { sdd: { rf2542: "rsd2445", k410: "rr4" }, uhd: { rsd: "b11r", k410: "b11r" }, shd: { oh1626: "rs1836", rk280: "rm280" }, mhd: { oh1526: "rm280", rk280: "rm280" }, sleeper: { rs1836: "b11r", k360: "b11r" } };

export type SkinId = "parahyangan" | "senja" | "mega" | "elang" | "kawung" | "pantura";
export const skins: { id: SkinId; name: Text; says: Text }[] = [
  { id: "parahyangan", name: ["Kilat Parahyangan", "Highland Flash"], says: ["Garis biru jingga yang melesat", "Rushing stripes in blue and orange"] }, { id: "senja", name: ["Senja Cipularang", "Sunset Road"], says: ["Gradasi jingga ke ungu", "Orange that fades into purple"] },
  { id: "mega", name: ["Mega Mendung", "Rain Clouds"], says: ["Batik awan dari Cirebon", "The cloud batik of Cirebon"] }, { id: "elang", name: ["Elang Emas", "Golden Eagle"], says: ["Hitam dengan sayap emas", "Black with a golden wing"] },
  { id: "kawung", name: ["Kawung Mataram", "Royal Kawung"], says: ["Merah tua dengan batik kawung", "Deep red with kawung batik"] }, { id: "pantura", name: ["Ombak Pantura", "Coast Waves"], says: ["Ombak hijau pantai utara", "Green waves of the north coast"] },
];

export type BusModel = { id: string; body: BodyId; frame: ChassisId; type: BusClass; fuel: Fuel; name: string; says: Text; seats: number; axles: 2 | 3; hp: number; price: number; /** Multiplies the fare of the day. */ pay: number; /** The livery it wears when it is new. */ skin: SkinId };
/** Every body on every chassis of its class: ninety coaches, class by class. */
export const busKinds: BusModel[] = busClasses.flatMap((c) => shapes.filter((b) => b.type === c.id).flatMap((b, i) => under[c.id].map((f, k): BusModel => { const x: Chassis = chassis[f]; return { id: `${b.id}-${f}`, body: b.id, frame: f, type: c.id, fuel: x.fuel, name: `${b.name} · ${x.name}`, says: b.says, seats: c.seats, axles: c.axles, hp: x.hp, price: c.price + b.plus + x.price, pay: Math.round(c.fare * x.ride * 100) / 100, skin: skins[(i + k) % skins.length].id }; })));
const byId = new Map(busKinds.map((k) => [k.id, k]));
export const busModel = (id: string) => byId.get(id)!;
/** The one that comes with the terminal: a single floor, on two axles. */
export const FIRST = "sr3hd-ak240";
/** The first of the electric fleet, just as ordinary. */
export const FIRST_EV = "sr3hd-d9";
/** Both fleets, in the order of the tabs. */
export const fleets: { id: Fuel; name: Text; first: string }[] = [{ id: "bensin", name: ["Bus Bensin", "Gasoline coaches"], first: FIRST }, { id: "ev", name: ["Bus Listrik", "Electric coaches"], first: FIRST_EV }];
/** The number on its side, and on its plate. */
export const hullNo = (n: number) => String(n).padStart(2, "0");

/** A place at the terminal, for each fleet, on top of the coach that will stand there. */
export const busBays: number[] = Array.from({ length: BUS.most }, (_, i) => i * 500);
export const newBusPrice = (n: number, kind: string) => busBays[n] + busModel(kind).price;
/** What you pay on top when you trade one in. Only for something dearer of the same fleet; 0 when it cannot be done. */
export const busTrade = (from: string, to: string) => (busModel(from).fuel === busModel(to).fuel ? Math.max(0, busModel(to).price - busModel(from).price) : 0);

/** Every line runs between Jakarta and one other town. `need` is how many trips the company must have made. `fare` is what a plain seat costs on a normal day. */
export const lines = [
  { id: "bandung", name: "Bandung", km: 150, min: 30, fare: 18, need: 0 }, { id: "cirebon", name: "Cirebon", km: 220, min: 45, fare: 26, need: 10 }, { id: "semarang", name: "Semarang", km: 440, min: 90, fare: 46, need: 40 }, { id: "yogyakarta", name: "Yogyakarta", km: 540, min: 110, fare: 56, need: 80 },
  { id: "solo", name: "Solo", km: 560, min: 120, fare: 60, need: 130 }, { id: "surabaya", name: "Surabaya", km: 780, min: 180, fare: 86, need: 200 }, { id: "malang", name: "Malang", km: 850, min: 210, fare: 98, need: 300 },
  { id: "lampung", name: "Lampung", km: 240, min: 60, fare: 34, need: 20 }, { id: "palembang", name: "Palembang", km: 600, min: 140, fare: 68, need: 160 }, { id: "purwokerto", name: "Purwokerto", km: 330, min: 70, fare: 36, need: 60 }, { id: "madiun", name: "Madiun", km: 640, min: 150, fare: 72, need: 250 },
] as const satisfies readonly { id: string; name: string; km: number; min: number; fare: number; need: number }[];
export type LineId = (typeof lines)[number]["id"];
export type Line = { id: LineId; name: string; km: number; min: number; fare: number; need: number };
export type Town = "jakarta" | LineId;
export const lineOf = (id: LineId): Line => lines.find((l) => l.id === id)!;
export const townName = (x: Town) => (x === "jakarta" ? "Jakarta" : lineOf(x).name);
/** The town at the other end of the line. */
export const otherEnd = (line: LineId, at: Town): Town => (at === "jakarta" ? line : "jakarta");
export const opened = (b: Pick<BusCompany, "trips">, line: LineId) => b.trips >= lineOf(line).need;

export type BusTrip = { from: Town; to: Town; start: number; end: number; riders: number; /** One seat. */ fare: number; cost: number; tip: number; story: number; kind: DayKind };
export type Bus = { id: number; kind: string; skin: SkinId; /** Where it stands, or where it left. */ at: Town; /** Kilometres since it was last filled. */ used?: number; trip?: BusTrip };
export type BusCompany = { seed: number; /** Counts the coaches that left. */ n: number; buses: Bus[]; /** Every model that was ever yours, for the gallery. */ had: string[]; /** How many came in and were paid. */ trips: number; riders: number; /** All fares and tips minus all costs. */ profit: number };
export const newBuses = (seed: number): BusCompany => ({ seed, n: 0, buses: [{ id: 1, kind: FIRST, skin: "parahyangan", at: "jakarta" }, { id: 2, kind: FIRST_EV, skin: "pantura", at: "jakarta" }], had: [FIRST, FIRST_EV], trips: 0, riders: 0, profit: 0 });

export const fleet = (b: Pick<BusCompany, "buses">, fuel: Fuel) => b.buses.filter((x) => busModel(x.kind).fuel === fuel);
/** A save from before the electric coaches: models that are no longer built become their nearest sister, and the first electric one arrives. */
export function refit(b: BusCompany) {
  if (!b || !Array.isArray(b.buses) || !Array.isArray(b.had)) return b; const now = (id: string) => { if (typeof id !== "string" || byId.has(id)) return id; const [body, frame] = id.split("-"), type = shapes.find((x) => x.id === body)?.type, to = type && retired[type]?.[frame]; return to ? `${body}-${to}` : id; };
  for (const x of b.buses) if (x) x.kind = now(x.kind); b.had = [...new Set(b.had.map(now))]; if (b.buses.every((x) => byId.has(x?.kind)) && !fleet(b, "ev").length) { b.buses.push({ id: b.buses.length + 1, kind: FIRST_EV, skin: "pantura", at: "jakarta" }); if (!b.had.includes(FIRST_EV)) b.had.push(FIRST_EV); } return b;
}
/** Kilometres it can still drive. */
export const busLeft = (x: Pick<Bus, "kind" | "used">) => BUS.range[busModel(x.kind).fuel] - (x.used ?? 0);
export const busShare = (x: Pick<Bus, "kind" | "used">) => busLeft(x) / BUS.range[busModel(x.kind).fuel];
/** What these kilometres cost at the pump or the charger. A third axle takes more. */
export const energyCost = (kind: string, km: number) => { const m = busModel(kind); return Math.ceil(km * BUS.energy[m.fuel] * (m.axles > 2 ? 1.3 : 1)); };
export const fillPrice = (list: readonly Pick<Bus, "kind" | "used">[]) => list.reduce((n, x) => n + energyCost(x.kind, x.used ?? 0), 0);

/** The more trips, the better the name of the company, and the more a seat may cost. */
export const busRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["PO Baru", "A New Company"], pay: 1, coins: 0, credits: 0 }, { at: 20, name: ["Langganan Cipularang", "Regular of the Hills"], pay: 1.05, coins: 1500, credits: 1 }, { at: 80, name: ["Andalan Pantura", "Pride of the Coast"], pay: 1.12, coins: 5000, credits: 2 },
  { at: 250, name: ["Juragan AKAP", "Coach Tycoon"], pay: 1.2, coins: 12_000, credits: 3 }, { at: 600, name: ["Raja Jalanan Jawa", "King of the Java Roads"], pay: 1.3, coins: 30_000, credits: 5 },
];
export const busRank = (trips: number) => busRanks.findLastIndex((r) => trips >= r.at);

/** What a trip costs right away: the platform, the toll and the crew. The fuel is paid when you fill up. */
export const busCost = (l: Line, axles: number, fuel: Fuel) => Math.round((BUS.platform + l.km * BUS.toll * (axles > 2 ? 1.3 : 1) + BUS.crew + l.min * BUS.crewMin) * BUS.rent[fuel]);
/** A strong engine is a little quicker. */
export const busMin = (l: Line, hp: number) => Math.round(l.min * (hp >= 400 ? 0.88 : hp >= 350 ? 0.93 : 1));
export type BusOffer = { bus: number; from: Town; to: Town; seats: number; riders: number; fare: number; cost: number; profit: number; /** What the road takes out of the tank or the battery, in kilometres and in coins at the next fill. */ km: number; energy: number; min: number; kind: DayKind };
/** How many more seats of a hundred are taken, by the luck of the moment. */
const rush = [-0.22, -0.1, 0, 0.06, 0.12];
/** What these coaches would do if they left together now, in this order. Everyone goes to the other end of the line. The more of the same fleet drive the same way, the fewer people are left for the next one. */
export function busPlan(b: BusCompany, line: LineId, ids: readonly number[], now: number): BusOffer[] {
  const l = lineOf(line), kind = dayInfo(b.seed, wib(now)).kind, luck = rush[luckAt("bus", b.seed, now) + 2], name = busRanks[busRank(b.trips)].pay, on = new Map<string, number>(); for (const x of b.buses) if (x.trip && now < x.trip.end) { const way = `${busModel(x.kind).fuel}${x.trip.from}${x.trip.to}`; on.set(way, (on.get(way) ?? 0) + 1); }
  return ids.map((id) => {
    const x = b.buses.find((v) => v.id === id)!, m = busModel(x.kind), to = otherEnd(line, x.at), way = `${m.fuel}${x.at}${to}`, before = on.get(way) ?? 0; on.set(way, before + 1); const r = random((b.seed % 1_000_000_007) + b.n * 7919 + id * 104_729 + l.km); r();
    const riders = Math.max(1, Math.floor(m.seats * Math.min(1, Math.max(BUS.load.least, BUS.load.from + r() * BUS.load.more + luck - before * BUS.load.less)))), fare = Math.max(1, Math.round(l.fare * BUS.day[kind] * m.pay * name)), cost = busCost(l, m.axles, m.fuel);
    return { bus: id, from: x.at, to, seats: m.seats, riders, fare, cost, profit: riders * fare - cost, km: l.km, energy: energyCost(x.kind, l.km), min: busMin(l, m.hp), kind };
  });
}
/** How it went. `tip` is a part of the fares. */
export const busStories: { says: Text; tip: number }[] = [
  { says: ["Jalan tol lancar, semua penumpang tidur pulas.", "The toll road was clear and everybody slept."], tip: 0 },
  { says: ["Anak-anak di jembatan minta telolet, sopirnya kasih tiga kali.", "Children on the bridge asked for the horn, and the driver gave it three times."], tip: 0.06 },
  { says: ["Berhenti makan di rest area, semua kembali tepat waktu.", "A meal at the rest area, and everybody was back on time."], tip: 0.02 },
  { says: ["Film di layar depan bikin satu bus menangis.", "The movie on the front screen made the whole coach cry."], tip: 0.05 },
  { says: ["Hujan di tengah jalan, sopirnya tetap tenang.", "Rain halfway, and the driver stayed calm."], tip: 0.04 },
  { says: ["Kernetnya hafal nama semua penumpang.", "The attendant knew every rider by name."], tip: 0.08 },
  { says: ["Sampai lebih cepat dari jadwal.", "They arrived ahead of time."], tip: 0.1 },
];
/** Sends them out together. The caller has checked that all of them stand still at one end of the line. */
export function busesOut(b: BusCompany, line: LineId, ids: readonly number[], now: number) {
  for (const o of busPlan(b, line, ids, now)) { const x = b.buses.find((v) => v.id === o.bus)!, r = random((b.seed % 1_000_000_007) + b.n * 90_001 + o.bus * 31); r(); const story = Math.floor(r() * busStories.length); x.trip = { from: o.from, to: o.to, start: now, end: now + o.min * MIN, riders: o.riders, fare: o.fare, cost: o.cost, tip: Math.round(o.riders * o.fare * busStories[story].tip), story, kind: o.kind }; x.used = (x.used ?? 0) + o.km; }
  b.n += ids.length;
}
export const busProfit = (x: BusTrip) => x.riders * x.fare + x.tip - x.cost;
export const busesIn = (b: Pick<BusCompany, "buses">, now: number) => b.buses.filter((x) => x.trip && now >= x.trip.end);
/** The red dot on the map: nothing ever left, or one came in. */
export const busCalls = (s: Pick<State, "bus">, now: number) => !s.bus.n || busesIn(s.bus, now).length > 0;
export type BusResult = { trips: (BusTrip & { bus: number; model: string; skin: SkinId })[]; riders: number; income: number; tips: number; cost: number; profit: number; /** The new rank. */ rank?: number };

export const isBuses = (x: unknown): x is BusCompany => {
  const b = x as BusCompany, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, town = (c: unknown) => c === "jakarta" || lines.some((l) => l.id === c); if (!b || typeof b !== "object" || ![b.seed, b.n, b.trips, b.riders, b.profit].every(whole) || !Array.isArray(b.buses) || !b.buses.length || b.buses.length > BUS.most * 2 || !Array.isArray(b.had) || !b.had.every((k) => byId.has(k)) || new Set(b.had).size !== b.had.length) return false;
  if (!b.buses.every((c) => c && byId.has(c.kind)) || fleets.some((f) => fleet(b, f.id).length > BUS.most)) return false;
  return b.buses.every((c, i) => { if (!c || typeof c !== "object" || c.id !== i + 1 || !byId.has(c.kind) || !b.had.includes(c.kind) || !skins.some((k) => k.id === c.skin) || !town(c.at) || (c.used !== undefined && (!whole(c.used) || busLeft(c) < 0))) return false; const v = c.trip; if (v === undefined) return true; if (!v || typeof v !== "object" || v.from !== c.at || !town(v.to) || (v.from === "jakarta") === (v.to === "jakarta")) return false;
    const l = lineOf((v.from === "jakarta" ? v.to : v.from) as LineId); return Object.hasOwn(BUS.day, v.kind) && [v.start, v.end, v.riders, v.fare, v.cost, v.tip, v.story].every(whole) && v.end > v.start && v.end - v.start <= l.min * MIN && v.riders >= 1 && v.riders <= 58 && v.fare <= l.fare * 7 && v.cost <= l.km * 2 && v.tip <= v.riders * v.fare && v.story < busStories.length; });
};
