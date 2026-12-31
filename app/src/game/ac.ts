// The AC specialist: twenty bays for cars, vans, trucks, angkots and coaches, one, two or three people on each vehicle, and a shop that can run by itself for a while.
// The owner of the game asked for up to twenty vehicles at once, working by hand or automatic, ten services, crowds and promotions that come by chance, bills for high-voltage power, freon, tools and land, and a crew that knows cars, coaches or transport.
// Who comes follows from the player's own number and the minute, so only the work, the crew and the books are saved.
import { aidKinds } from "./ambulance.ts";
import { angkotKinds, kwhPrice } from "./angkot.ts";
import { dueAt, spanOf, stopped, unpaid, wageFor, type Bill } from "./audio.ts";
import { busKinds, busModel } from "./bus.ts";
import { allCars, carModel } from "./catalog.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { gasCars } from "./ice.ts";
import { weekEnd, weekOf } from "./league.ts";
import { random } from "./race.ts";
import { kinds as vanKinds, type VanKind } from "./travel.ts";
import { truckKinds } from "./trucks.ts";
import { isWet } from "./wash.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
/** `first` bays work with the people who come with the shop, and everybody you hire keeps `more` bays busy. `wait`: how many minutes a customer waits. `auto`: how long the shop runs by itself while you are away.
 * `idle` and `each`: kWh a month for the shop and for every active bay. `high`: high-voltage power costs this much more. `care` and `rag`: coins for the tools a month and for each vehicle. `rent`: land and land tax a month. */
export const AC = { level: 8, bays: 20, first: 4, more: 2, team: 8, wait: 45, auto: 4 * HOUR, slot: 4 * HOUR, idle: 60, each: 6, high: 1.5, care: 60, rag: 4, rent: 420, grace: 3 * DAY, fine: 0.1, xp: 4, perMin: 0.28, log: 12 } as const;

/** What somebody in the crew knows best. */
export type SpecId = "car" | "bus" | "transport";
export const specs: { id: SpecId; name: Text; says: Text }[] = [
  { id: "car", name: ["Teknisi AC mobil", "Car AC technician"], says: ["Jagoan mobil, SUV, van, dan pikap.", "Knows cars, SUVs, vans and pickups."] },
  { id: "bus", name: ["Teknisi AC bus", "Coach AC technician"], says: ["Jagoan bus AKAP, bensin maupun listrik.", "Knows coaches, with an engine or electric."] },
  { id: "transport", name: ["Teknisi AC transportasi", "Transport AC technician"], says: ["Jagoan truk, angkot, travel, dan ambulans.", "Knows trucks, angkots, travel vans and ambulances."] },
];
export const specOf = (id: SpecId) => specs.find((x) => x.id === id)!;

export type ClassId = "small" | "suv" | "van" | "pickup" | "truck" | "angkot" | "fleet" | "bus" | "ebus";
/** `share`: how many of a hundred vehicles are like this. */
export const classes: { id: ClassId; name: Text; spec: SpecId; pay: number; work: number; share: number }[] = [
  { id: "small", name: ["Mobil kecil & sedan", "Small cars & sedans"], spec: "car", pay: 1, work: 1, share: 30 }, { id: "suv", name: ["SUV", "SUV"], spec: "car", pay: 1.2, work: 1.12, share: 18 },
  { id: "van", name: ["Van & MPV", "Vans & MPVs"], spec: "car", pay: 1.25, work: 1.15, share: 14 }, { id: "pickup", name: ["Pikap", "Pickup"], spec: "car", pay: 1.1, work: 1.05, share: 6 },
  { id: "truck", name: ["Truk", "Truck"], spec: "transport", pay: 1.45, work: 1.25, share: 8 }, { id: "angkot", name: ["Angkot", "Angkot"], spec: "transport", pay: 1.2, work: 1.12, share: 9 }, { id: "fleet", name: ["Travel & ambulans", "Travel vans & ambulances"], spec: "transport", pay: 1.3, work: 1.18, share: 5 },
  { id: "bus", name: ["Bus bensin", "Coach with an engine"], spec: "bus", pay: 1.8, work: 1.35, share: 6 }, { id: "ebus", name: ["Bus listrik", "Electric coach"], spec: "bus", pay: 1.95, work: 1.35, share: 4 },
];
export const classOf = (id: ClassId) => classes.find((x) => x.id === id)!;

/** A vehicle: the id of a car, or "w:type:kind" for a vehicle of the kind the businesses in town have. */
type Vehicle = { v: string; cls: ClassId; name: string; paint: string; /** The newer gas, which is dearer. */ yf?: true };
const large = ["toyota-fortuner", "honda-cr-v", "suzuki-jimny", "ferrari-purosangue"], roomy = ["toyota-alphard", "toyota-kijang", "vw-kombi", "honda-mobilio", "toyota-veloz"], shapes: Record<string, ClassId> = { S: "suv", M: "van", V: "van", P: "pickup", K: "pickup" };
const carClass = (id: string, shape?: string): ClassId => { const is = (l: string[]) => l.some((x) => id.startsWith(x)); return shape ? shapes[shape] ?? "small" : is(large) ? "suv" : is(roomy) ? "van" : id.startsWith("toyota-hilux") ? "pickup" : "small"; };
export const vehicles: Vehicle[] = [
  ...allCars.map((c): Vehicle => ({ v: c.id, cls: carClass(c.id), name: c.name, paint: c.paint, ...(c.year >= 2017 && { yf: true }) })), ...gasCars.map((c): Vehicle => ({ v: c.id, cls: carClass(c.id, c.shape), name: c.name, paint: c.paint, yf: true })),
  ...truckKinds.map((k): Vehicle => ({ v: `w:truck:${k.id}`, cls: "truck", name: k.name, paint: "#f7f9f9" })), ...angkotKinds.map((k): Vehicle => ({ v: `w:angkot:${k.id}`, cls: "angkot", name: k.name, paint: "#f7f9f9", ...(k.fuel === "ev" && { yf: true }) })),
  ...(Object.keys(vanKinds) as VanKind[]).map((k): Vehicle => ({ v: `w:travel:${k}`, cls: "fleet", name: vanKinds[k].name, paint: "#f7f9f9" })), ...aidKinds.map((k): Vehicle => ({ v: `w:ambulance:${k.id}`, cls: "fleet", name: k.name, paint: "#f7f9f9" })),
  ...busKinds.map((k): Vehicle => ({ v: `w:bus:${k.id}`, cls: k.fuel === "ev" ? "ebus" : "bus", name: k.name, paint: "#f7f9f9", ...(k.fuel === "ev" && { yf: true }) })),
];
const byId = new Map(vehicles.map((x) => [x.v, x])), inClass = Object.fromEntries(classes.map((c) => [c.id, vehicles.filter((x) => x.cls === c.id)])) as Record<ClassId, Vehicle[]>;
export const vehicleOf = (v: string) => byId.get(v)!;
/** What to draw: a car, or a vehicle of a business. */
export function lookOf(v: string) { const [w, type, kind] = v.split(":"); return w === "w" ? { type: type as "truck" | "angkot" | "travel" | "ambulance" | "bus", kind, ...(type === "bus" && { skin: busModel(kind).skin }), ...(type === "truck" && { body: "bed" as const }) } : null; }

export type ServiceId = "check" | "refill" | "cabin" | "evap" | "flush" | "cond" | "comp" | "double" | "coach" | "overhaul" | "leak" | "fog" | "valve" | "belt";
export type ToolId = "gauge" | "machine" | "filter" | "foam" | "vacuum" | "condenser" | "compressor" | "blower" | "roof" | "hoist";
const big: ClassId[] = ["truck", "angkot", "fleet", "bus", "ebus"], buses: ClassId[] = ["bus", "ebus"];
/** `min`, `pay`, `parts`, `freon` (coins of gas) and `kwh` are for a small car. `for`: only these classes. */
export const services: { id: ServiceId; name: Text; says: Text; tool: ToolId; min: number; pay: number; parts: number; freon: number; kwh: number; share: number; for?: ClassId[] }[] = [
  { id: "check", name: ["Cek Tekanan Freon", "Freon Pressure Check"], says: ["Manifold gauge dipasang, tekanan tinggi dan rendah dibaca.", "The manifold gauge reads the high and the low side."], tool: "gauge", min: 5, pay: 45, parts: 2, freon: 0, kwh: 1, share: 18 },
  { id: "refill", name: ["Isi Freon", "Freon Refill"], says: ["Freon lama disedot, divakum, lalu diisi R134a atau R1234yf sesuai mobilnya.", "The old gas comes out, a vacuum, then R134a or R1234yf, whichever it needs."], tool: "machine", min: 12, pay: 130, parts: 6, freon: 26, kwh: 4, share: 22 },
  { id: "cabin", name: ["Ganti Filter Kabin", "New Cabin Filter"], says: ["Filter lama penuh debu, yang baru wangi.", "Out with the dust, in with fresh air."], tool: "filter", min: 8, pay: 85, parts: 24, freon: 0, kwh: 1, share: 16 },
  { id: "evap", name: ["Cuci Evaporator", "Evaporator Cleaning"], says: ["Disemprot busa sampai lendir dan baunya hilang.", "Foam until the slime and the smell are gone."], tool: "foam", min: 20, pay: 190, parts: 14, freon: 12, kwh: 5, share: 14 },
  { id: "flush", name: ["Flush Sistem AC", "AC System Flush"], says: ["Seluruh pipa dibilas dari oli lama dan serpihan.", "Every pipe is rinsed free of old oil and chips."], tool: "vacuum", min: 30, pay: 290, parts: 26, freon: 26, kwh: 9, share: 7 },
  { id: "cond", name: ["Perbaikan Kondensor", "Condenser Repair"], says: ["Sirip yang bocor ditambal atau diganti.", "Leaking fins are mended or replaced."], tool: "condenser", min: 40, pay: 460, parts: 130, freon: 26, kwh: 10, share: 6 },
  { id: "comp", name: ["Ganti Kompresor", "New Compressor"], says: ["Jantungnya AC diganti baru, lengkap dengan olinya.", "A new heart for the AC, with fresh oil."], tool: "compressor", min: 60, pay: 780, parts: 290, freon: 30, kwh: 14, share: 5 },
  { id: "double", name: ["Service Double Blower", "Double Blower Service"], says: ["Blower depan dan belakang dibongkar dan dibersihkan.", "The front and the rear blower come out for cleaning."], tool: "blower", min: 35, pay: 330, parts: 34, freon: 26, kwh: 9, share: 16, for: ["van", "suv", "fleet", "angkot"] },
  { id: "coach", name: ["Service AC Bus/AKAP", "Coach AC Service"], says: ["Unit AC atap, ducting, dan semua louver penumpang.", "The roof unit, the ducts and every passenger vent."], tool: "roof", min: 50, pay: 430, parts: 50, freon: 48, kwh: 18, share: 40, for: buses },
  { id: "overhaul", name: ["Overhaul AC Transportasi", "Transport AC Overhaul"], says: ["Dibongkar total: kompresor, kondensor, evaporator, dan selang.", "Everything apart: compressor, condenser, evaporator and hoses."], tool: "hoist", min: 95, pay: 980, parts: 270, freon: 48, kwh: 26, share: 10, for: big },
  { id: "leak", name: ["Lacak Kebocoran UV", "UV Leak Search"], says: ["Cairan berpendar dimasukkan, lalu dicari dengan lampu UV.", "Glowing dye goes in, and a UV lamp finds the leak."], tool: "gauge", min: 15, pay: 150, parts: 12, freon: 8, kwh: 2, share: 9 },
  { id: "fog", name: ["Fogging Kabin", "Cabin Fogging"], says: ["Kabut disinfektan masuk ke semua kisi-kisi AC.", "A disinfecting mist through every vent."], tool: "foam", min: 10, pay: 105, parts: 10, freon: 0, kwh: 2, share: 11 },
  { id: "valve", name: ["Ganti Katup Ekspansi", "New Expansion Valve"], says: ["Katup kecil yang menentukan sedingin apa kabinnya.", "The little valve that decides how cold it gets."], tool: "machine", min: 28, pay: 320, parts: 90, freon: 26, kwh: 6, share: 5 },
  { id: "belt", name: ["Ganti Belt & Kipas", "New Belt and Fan"], says: ["Belt retak dan kipas berisik diganti sekaligus.", "A cracked belt and a noisy fan, replaced together."], tool: "compressor", min: 22, pay: 240, parts: 62, freon: 0, kwh: 4, share: 6 },
];
export const serviceOf = (id: ServiceId) => services.find((x) => x.id === id)!;
export const canGet = (cls: ClassId) => services.filter((s) => !s.for || s.for.includes(cls));
export const gasOf = (v: string) => (vehicleOf(v).yf ? "R1234yf" : "R134a");
/** The newer gas costs this much more, and the customer pays a part of that. */
const YF = 1.8;

export type Crew = 1 | 2 | 3;
/** More hands on one vehicle are faster, but keep fewer vehicles busy. */
export const crews: { n: Crew; speed: number }[] = [{ n: 1, speed: 1 }, { n: 2, speed: 1.8 }, { n: 3, speed: 2.5 }];

/** The more stars you got, the better the name, and the more people pay. */
export const acRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Kipas Angin", "Desk Fan"], pay: 1, coins: 0, credits: 0 }, { at: 100, name: ["Angin Sejuk", "Cool Breeze"], pay: 1.05, coins: 1500, credits: 1 }, { at: 450, name: ["Dingin Merata", "Cold All Over"], pay: 1.12, coins: 5000, credits: 2 },
  { at: 1500, name: ["Spesialis Kutub", "Polar Specialist"], pay: 1.2, coins: 14_000, credits: 4 }, { at: 5000, name: ["Raja Es Nusantara", "Ice King of the Islands"], pay: 1.3, coins: 32_000, credits: 6 },
];
export const acRank = (stars: number) => acRanks.findLastIndex((r) => stars >= r.at);

export type Staff = { who: number; spec: SpecId; skill: number; pay: number; since: number };
export type Job = { bay: number; /** The minute the customer came. */ id: number; v: string; paint: string; service: ServiceId; crew: Crew; start: number; end: number; price: number; parts: number; stars: number; tip: number; promo?: true };
/** What the shop earned by itself, until you collect it. */
export type Till = { n: number; bus: number; promo: number; pay: number; tips: number; parts: number; stars: number; xp: number };
export type Use = { week: number; jobs: number; in: number; parts: number; kwh: number; freon: number; wage: number };
export type AcShop = { seed: number; jobs: Job[]; served: number[]; done: number; stars: number; staff: Staff[]; /** Whether customers start by themselves. */ run: boolean; /** How many people on each vehicle then, 0 for what fits the crowd. */ crew: 0 | Crew; /** Until when that was worked out. */ at: number; till: Till; use: Use; bills: Bill[]; /** Pays the bills by itself. */ auto: boolean };
const EMPTY: Till = { n: 0, bus: 0, promo: 0, pay: 0, tips: 0, parts: 0, stars: 0, xp: 0 }, noUse = (week: number): Use => ({ week, jobs: 0, in: 0, parts: 0, kwh: 0, freon: 0, wage: 0 });
export const newAc = (seed: number): AcShop => ({ seed: (seed * 17 + 41) % 2_147_483_647, jobs: [], served: [], done: 0, stars: 0, staff: [], run: false, crew: 0, at: 0, till: { ...EMPTY }, use: noUse(0), bills: [], auto: false });

// Promotions: on some days, at some hours.
export type PromoId = "freon" | "evap" | "fleet" | "blower" | "happy";
export const promos: { id: PromoId; name: Text; says: Text; services?: ServiceId[]; classes?: ClassId[] }[] = [
  { id: "freon", name: ["Diskon Freon", "Freon Sale"], says: ["Cek dan isi freon lebih murah", "Pressure checks and refills cost less"], services: ["check", "refill"] },
  { id: "evap", name: ["Paket Cuci Evaporator", "Evaporator Package"], says: ["Cuci evaporator, filter kabin, dan flush lebih murah", "Evaporator, cabin filter and flush cost less"], services: ["evap", "cabin", "flush"] },
  { id: "fleet", name: ["Promo Armada Bus & Angkot", "Coach & Angkot Deal"], says: ["Semua servis bus dan angkot lebih murah", "Every service for coaches and angkots costs less"], classes: ["bus", "ebus", "angkot"] },
  { id: "blower", name: ["Pekan Double Blower", "Double Blower Days"], says: ["Double blower SUV dan van lebih murah", "Double blowers of SUVs and vans cost less"], services: ["double"] },
  { id: "happy", name: ["Happy Hour Dingin", "Cool Happy Hour"], says: ["Semua servis lebih murah", "Every service costs less"] },
];
export type Promo = { id: PromoId; cut: number; from: number; to: number };
export const promoOf = (id: PromoId) => promos.find((p) => p.id === id)!;
/** The promotion of the day `now` is in, if it has one. The day, the hours, the kind and the discount are all drawn. */
export function promoDay(seed: number, now: number): Promo | null {
  const d = new Date(now), r = random((seed % 1_000_000_007) + (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()) * 6151); r(); if (r() > (d.getDay() % 6 ? 0.5 : 0.75)) return null;
  const from = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8 + Math.floor(r() * 9)).getTime(); return { id: promos[Math.floor(r() * promos.length)].id, from, to: from + (3 + Math.floor(r() * 5)) * HOUR, cut: 10 + 5 * Math.floor(r() * 4) };
}
export const promoOn = (seed: number, now: number) => { const p = promoDay(seed, now); return p && now >= p.from && now < p.to ? p : null; };
/** The promotions of the coming week that are not over yet. */
export const promosAhead = (seed: number, now: number) => Array.from({ length: 7 }, (_, i) => { const d = new Date(now); return promoDay(seed, new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12).getTime()); }).filter((p): p is Promo => !!p && p.to > now);
const covers = (p: Promo, cls: ClassId, service: ServiceId) => { const x = promoOf(p.id); return (!x.services || x.services.includes(service)) && (!x.classes || x.classes.includes(cls)); };
/** The discount for somebody who came in this minute, in percent. */
export const cutFor = (seed: number, minute: number, cls: ClassId, service: ServiceId) => { const p = promoOn(seed, minute * MIN); return p && covers(p, cls, service) ? p.cut : 0; };

/** How many customers wait when nobody is served, 3 to 20. Hot afternoons, weekends and promotions bring more. */
export function crowdAt(seed: number, now: number) {
  const d = new Date(now), h = d.getHours(), base = h < 6 ? 3 : h < 8 ? 6 : h < 11 ? 9 : h < 16 ? 13 : h < 19 ? 11 : h < 22 ? 7 : 4;
  return Math.max(3, Math.min(AC.bays, base + (d.getDay() % 6 || h < 8 || h >= 20 ? 0 : 3) + (promoOn(seed, now) ? 4 : 0) - (isWet(now) ? 2 : 0) + [-6, -3, 0, 3, 6][luckAt("ac", seed, now) + 2]));
}
export const crowdLevel = (n: number) => (n <= 6 ? 0 : n <= 10 ? 1 : n <= 15 ? 2 : 3);

export type Customer = { id: number; v: string; paint: string; service: ServiceId; cut: number; leaves: number };
const paints = ["#e8402c", "#1f7fd6", "#f7f9f9", "#262d34", "#ffc21f", "#2fa85a", "#b9c1c9", "#ff8a1f", "#8a3fd6", "#12a3a8"];
const drawn = <T extends { share: number }>(list: T[], q: number) => { let x = q * list.reduce((n, s) => n + s.share, 0); return list.find((s) => (x -= s.share) < 0) ?? list[0]; };
/** Dear cars come by less often. */
const passing = Object.fromEntries(classes.map((c) => [c.id, inClass[c.id].flatMap((x) => Array.from({ length: x.v.startsWith("w:") ? 1 : carModel(x.v).price < 12_000 ? 5 : carModel(x.v).price < 30_000 ? 2 : 1 }, () => x))])) as Record<ClassId, Vehicle[]>;
/** Who came in this minute, or nobody. One in every fifteen minutes always comes. */
export function comer(seed: number, minute: number): Customer | null {
  const r = random((seed % 1_000_000_007) + (minute % 9_999_991) * 137); r(); const luck = r(); if (minute % 15 && luck >= (crowdAt(seed, minute * MIN) - 3) / AC.wait) return null;
  // During a promotion every second customer comes for it.
  const promo = promoOn(seed, minute * MIN), want = promo && r() < 0.5 ? promoOf(promo.id) : null, all = want?.classes ? classes.filter((c) => want.classes!.includes(c.id)) : want?.services ? classes.filter((c) => canGet(c.id).some((s) => want.services!.includes(s.id))) : classes;
  const cls = drawn(all, r()), list = passing[cls.id], x = list[Math.floor(r() * list.length)], can = canGet(cls.id).filter((s) => !want?.services || want.services.includes(s.id)), service = drawn(can, r());
  return { id: minute, v: x.v, paint: x.v.startsWith("w:") || r() < 0.5 ? x.paint : paints[Math.floor(r() * paints.length)], service: service.id, cut: cutFor(seed, minute, cls.id, service.id), leaves: (minute + AC.wait) * MIN };
}
/** Everybody who waits now, at most as many as there are bays, the longest waiting first. */
export function queueOf(w: Pick<AcShop, "seed" | "served">, now: number, who = comer): Customer[] {
  const minute = Math.floor(now / MIN), out: Customer[] = [];
  for (let m = minute - AC.wait + 1; m <= minute && out.length < AC.bays; m++) { const c = w.served.includes(m) ? null : who(w.seed, m); if (c) out.push(c); }
  return out;
}

// The crew.
export const activeBays = (w: Pick<AcShop, "staff">) => Math.min(AC.bays, AC.first + AC.more * w.staff.length);
export const crewOf = (w: Pick<AcShop, "staff">, spec: SpecId) => w.staff.filter((p) => p.spec === spec);
/** How much faster work of this kind goes, from 0 to 0.4. */
export const speedOf = (w: Pick<AcShop, "staff">, spec: SpecId) => Math.min(0.4, crewOf(w, spec).reduce((n, p) => n + p.skill * 0.04, 0));
export const bestOf = (w: Pick<AcShop, "staff">, spec: SpecId) => Math.max(0, ...crewOf(w, spec).map((p) => p.skill));
export type Applicant = Omit<Staff, "since">;
export const applyEnds = (now: number) => (Math.floor(now / AC.slot) + 1) * AC.slot;
/** Six people who look for work now, two for every kind. Others come after four hours. */
export const applicants = (seed: number, now: number): Applicant[] => Array.from({ length: 6 }, (_, i) => { const who = hash(`${seed}:ac:${Math.floor(now / AC.slot)}:${i}`), skill = 1 + (Math.floor(who / 13) % 5); return { who, spec: specs[i % 3].id, skill, pay: Math.round(((110 + 45 * skill) * (92 + (Math.floor(who / 71) % 17))) / 1000) * 10 }; });

/** What a service costs and brings for this vehicle, with this many people on it. */
export function quote(w: Pick<AcShop, "stars" | "staff">, v: string, service: ServiceId, crew: Crew, cut = 0) {
  const x = vehicleOf(v), c = classOf(x.cls), s = serviceOf(service), min = (s.min * c.work) / crews.find((k) => k.n === crew)!.speed / (1 + speedOf(w, c.spec)), size = c.spec === "car" ? 1 : c.pay;
  const freon = Math.ceil(s.freon * size * (x.yf ? YF : 1)), price = Math.round(((s.pay * c.pay + (x.yf ? s.freon * size * 1.1 : 0)) * acRanks[acRank(w.stars)].pay * (1 - cut / 100)) / 5) * 5, parts = Math.ceil(s.parts * c.pay), kwh = Math.ceil(s.kwh * c.work);
  return { ms: Math.round(min * 60) * 1000, price, parts, freon, kwh, power: kwh * kwhPrice * AC.high, profit: Math.round(price - parts - freon - kwh * kwhPrice * AC.high) };
}
/** One to five stars: who knows this kind of vehicle best, more hands, and a bit of luck. */
export function starsFor(w: Pick<AcShop, "seed" | "staff">, c: Pick<Customer, "id" | "v">, crew: Crew) {
  const best = bestOf(w, classOf(vehicleOf(c.v).cls).spec), luck = hash(`${w.seed}:${c.id}:ac`) % 100; return Math.max(1, Math.min(5, 3 + (best >= 4 ? 1.4 : best >= 2 ? 0.8 : best ? 0.4 : 0) + (crew > 1 ? 0.4 : 0) + (luck < 15 ? -1 : luck < 60 ? 0 : 0.8)) | 0);
}
const tipFor = (stars: number, price: number) => Math.round(price * [0, 0, 0, 0, 0.04, 0.1][stars]);

export const freeBays = (w: Pick<AcShop, "jobs" | "staff">) => Array.from({ length: AC.bays }, (_, i) => i + 1).filter((b) => !w.jobs.some((j) => j.bay === b)).slice(0, Math.max(0, activeBays(w) - w.jobs.length));
/** As many people as active bays. Whoever is done is free again. */
export const freeHands = (w: Pick<AcShop, "jobs" | "staff">, now: number) => activeBays(w) - w.jobs.reduce((n, j) => n + (now < j.end ? j.crew : 0), 0);
export const roomFor = (w: Pick<AcShop, "jobs" | "staff" | "bills">, crew: Crew, now: number) => (stopped(w, now) ? 0 : Math.min(freeBays(w).length, Math.max(0, Math.floor(freeHands(w, now) / crew))));
/** With a long queue everybody gets a vehicle of their own, with a short one three work together. */
export const crewFor = (level: number): Crew => (level >= 2 ? 1 : level === 1 ? 2 : 3);

/** Puts these customers in the free bays. The caller has checked that there is room. */
export function startJobs(w: AcShop, list: Customer[], crew: Crew, now: number) {
  const free = freeBays(w); list.forEach((c, i) => { const q = quote(w, c.v, c.service, crew, c.cut), stars = starsFor(w, c, crew); w.use.jobs++; w.use.kwh += q.kwh; w.use.freon += q.freon; w.jobs.push({ bay: free[i], id: c.id, v: c.v, paint: c.paint, service: c.service, crew, start: now, end: now + q.ms, price: q.price, parts: q.parts, stars, tip: tipFor(stars, q.price), ...(c.cut && { promo: true }) }); });
  w.served = [...w.served.filter((m) => m > now / MIN - AC.wait), ...list.map((c) => c.id)];
}
export const doneJobs = (w: Pick<AcShop, "jobs">, now: number) => w.jobs.filter((j) => now >= j.end);
const isBus = (v: string) => classOf(vehicleOf(v).cls).spec === "bus", xpOf = (j: Pick<Job, "service">) => AC.xp + serviceOf(j.service).min * AC.perMin;
const into = (t: Till, j: Job) => { t.n++; if (isBus(j.v)) t.bus++; if (j.promo) t.promo++; t.pay += j.price; t.tips += j.tip; t.parts += j.parts; t.stars += j.stars; t.xp += Math.round(xpOf(j)); };
/** Everything that waits to be collected: what the shop did by itself, and what is done in the bays. */
export const tillOf = (w: Pick<AcShop, "till" | "jobs">, now: number): Till => { const t = { ...w.till }; for (const j of doneJobs(w, now)) into(t, j); return t; };
export const takings = (t: Pick<Till, "pay" | "tips" | "parts">) => t.pay + t.tips - t.parts;
/** Lets the shop work by itself from the last time until now, at most four hours, as if somebody had pressed Start every minute. */
export function runShop(w: AcShop, now: number) {
  if (!w.run) return; const seen = new Map<number, Customer | null>(), who = (seed: number, m: number) => { if (!seen.has(m)) seen.set(m, comer(seed, m)); return seen.get(m)!; };
  for (let at = Math.max(w.at, now - AC.auto); at <= now; at += MIN) {
    const done = w.jobs.filter((j) => j.end <= at); if (done.length) { for (const j of done) into(w.till, j); w.jobs = w.jobs.filter((j) => j.end > at); }
    w.at = at; if (!freeBays(w).length || stopped(w, at)) continue; const crew = w.crew || crewFor(crowdLevel(crowdAt(w.seed, at))), room = roomFor(w, crew, at); if (room > 0) { const list = queueOf(w, at, who).slice(0, room); if (list.length) startJobs(w, list, crew, at); }
  }
}
/** Takes everything that is done out of the shop. */
export function emptyTill(w: AcShop, now: number) { const t = tillOf(w, now); w.jobs = w.jobs.filter((j) => now < j.end); w.till = { ...EMPTY }; w.done += t.n; w.stars += t.stars; w.use.in += t.pay + t.tips; w.use.parts += t.parts; return t; }

// The books. A month of the game is one week. Its bill has the same shape as the one of the audio shop, with freon and rent on top.
export function costsOf(w: Pick<AcShop, "use" | "staff">, now: number) {
  const u = w.use; if (!u.jobs) return { power: 0, freon: 0, care: 0, rent: 0, wage: 0, total: 0 };
  const share = spanOf(0, now, u.week), power = Math.ceil((AC.idle * share + AC.each * activeBays(w) * share + u.kwh) * kwhPrice * AC.high), care = Math.round(AC.care * share) + AC.rag * u.jobs, rent = Math.round(AC.rent * share), wage = u.wage + w.staff.reduce((n, p) => n + wageFor(p, u.week, now), 0);
  return { power, freon: u.freon, care, rent, wage, total: power + u.freon + care + rent + wage };
}
/** Closes the month that is over and writes its bill. */
export function settleAc(w: AcShop, now: number) {
  const week = weekOf(now), u = w.use; if (week <= u.week) return;
  if (u.week && u.jobs) { const { total: _, ...x } = costsOf(w, weekEnd(u.week)), all: Bill[] = [{ week: u.week, jobs: u.jobs, in: u.in, parts: u.parts, ...x, due: dueAt(week, AC.grace, now) }, ...w.bills]; w.bills = all.filter((b, i) => i < AC.log || b.paid === undefined).slice(0, 60); }
  w.use = noUse(week);
}
export const acBooks = (w: AcShop, now: number): AcShop => { if (weekOf(now) <= w.use.week) return w; const x = structuredClone(w); settleAc(x, now); return x; };

/** The red dot on the map: nobody was served yet, there is money, or a bill waits. */
export const acCalls = (s: Pick<State, "ac">, now: number) => { const w = s.ac; return (!w.done && !w.jobs.length) || w.till.n > 0 || (w.run && now - w.at > HOUR) || doneJobs(w, now).length > 0 || unpaid(acBooks(w, now)).length > 0; };
export type AcResult = Till & { jobs: Job[]; profit: number; /** The new rank. */ rank?: number };

export const isAc = (x: unknown): x is AcShop => {
  const w = x as AcShop, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, spec = (id: unknown) => specs.some((q) => q.id === id), list = (l: unknown, most: number) => Array.isArray(l) && l.length <= most;
  if (!w || typeof w !== "object" || ![w.seed, w.done, w.stars, w.at].every(whole) || typeof w.run !== "boolean" || typeof w.auto !== "boolean" || ![0, 1, 2, 3].includes(w.crew) || !list(w.jobs, AC.bays) || !list(w.served, 500) || !w.served.every(whole) || !list(w.staff, AC.team) || !list(w.bills, 60)) return false;
  if (!w.till || !(Object.keys(EMPTY) as (keyof Till)[]).every((k) => whole(w.till[k])) || !w.use || !(Object.keys(noUse(0)) as (keyof Use)[]).every((k) => whole(w.use[k]))) return false;
  if (new Set(w.jobs.map((j) => j?.bay)).size !== w.jobs.length || new Set(w.staff.map((p) => p?.who)).size !== w.staff.length) return false;
  return w.staff.every((p) => p && spec(p.spec) && [p.who, p.pay, p.since].every(whole) && p.pay < 2000 && Number.isInteger(p.skill) && p.skill >= 1 && p.skill <= 5)
    && w.bills.every((b) => b && [b.week, b.jobs, b.in, b.parts, b.power, b.care, b.wage, b.freon, b.rent, b.due].every(whole) && [b.paid, b.fine].every((n) => n === undefined || whole(n)))
    && w.jobs.every((j) => j && typeof j === "object" && byId.has(j.v) && /^#[0-9a-f]{6}$/i.test(j.paint) && services.some((s) => s.id === j.service) && canGet(vehicleOf(j.v).cls).some((s) => s.id === j.service) && crews.some((k) => k.n === j.crew) && [j.bay, j.id, j.start, j.end, j.price, j.parts, j.tip].every(whole) && j.bay >= 1 && j.bay <= AC.bays && j.end > j.start && j.end - j.start <= 3 * HOUR && j.price < 10_000 && j.tip <= j.price && j.stars >= 1 && j.stars <= 5 && Number.isInteger(j.stars));
};
