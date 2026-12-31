// The car wash: ten bays, ten workers, and customers who come by the clock. How many come depends on the hour, the weekend and the weather.
// The owner of the game asked for prices by the size of the car and by the package, for one, two, three or up to ten cars at once, and for bills: soap, wages and electricity.
// Who comes follows from the player's own number and the minute, so only the cars in the bays and those already served are saved.
import { kwhPrice } from "./angkot.ts";
import { allCars } from "./catalog.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
import { isWet } from "./wash.ts";

type Text = readonly [string, string];
const MIN = 60_000;
/** `wait`: how many minutes a customer waits. `wage`: coins for one worker for one minute. `meter`: at this many kWh the power goes off until the bill is paid. */
export const CARWASH = { level: 4, bays: 10, workers: 10, wait: 30, wage: 2, meter: 120, xp: 3, perMin: 0.25 } as const;

export type SizeId = "s" | "m" | "l" | "xl";
/** A bigger car costs more, takes longer, and needs more soap and power. */
export const sizes: { id: SizeId; name: Text; pay: number; work: number }[] = [
  { id: "s", name: ["Kecil", "Small"], pay: 1, work: 1 }, { id: "m", name: ["Sedang", "Medium"], pay: 1.25, work: 1.15 },
  { id: "l", name: ["Besar", "Large"], pay: 1.6, work: 1.35 }, { id: "xl", name: ["Jumbo", "Jumbo"], pay: 2, work: 1.6 },
];
export const sizeOf = (id: SizeId) => sizes.find((x) => x.id === id)!;
const small = ["vw-beetle", "mini-", "honda-brio", "fiat-500", "suzuki-jimny", "ford-focus"], large = ["toyota-kijang", "vw-kombi", "honda-mobilio", "toyota-veloz", "honda-cr-v", "toyota-hilux", "ferrari-purosangue"], jumbo = ["toyota-fortuner", "toyota-alphard"];
/** How big a model is. Whatever is not in a list is a normal sedan or sports car. */
export const carSize = (model: string): SizeId => { const is = (l: string[]) => l.some((x) => model.startsWith(x)); return is(small) ? "s" : is(jumbo) ? "xl" : is(large) ? "l" : "m"; };

export type PackId = "quick" | "snow" | "wax" | "detail" | "under" | "cabin" | "nano";
/** `min`, `kwh`, `soap` and `pay` are for a small car. */
export const packs: { id: PackId; name: Text; says: Text; min: number; pay: number; soap: number; kwh: number; /** How many of a hundred customers want it. */ share: number }[] = [
  { id: "quick", name: ["Cuci Kilat", "Quick Wash"], says: ["Bilas, sabun, bilas, lap.", "Rinse, soap, rinse, dry."], min: 5, pay: 60, soap: 6, kwh: 1, share: 34 },
  { id: "snow", name: ["Salju Tebal", "Thick Snow"], says: ["Busa salju setebal selimut, kolong ikut disemprot.", "Snow foam as thick as a blanket, and the underside too."], min: 10, pay: 110, soap: 14, kwh: 2, share: 23 },
  { id: "wax", name: ["Cuci + Wax", "Wash + Wax"], says: ["Dicuci, divakum, lalu diwax sampai mengilap.", "Washed, vacuumed, and waxed until it shines."], min: 20, pay: 210, soap: 30, kwh: 4, share: 15 },
  { id: "detail", name: ["Detailing Komplit", "Full Detailing"], says: ["Luar, dalam, mesin, sampai sela jok.", "Outside, inside, the engine, and between the seats."], min: 45, pay: 500, soap: 70, kwh: 9, share: 6 },
  { id: "under", name: ["Cuci Kolong", "Undercarriage Wash"], says: ["Lumpur dan garam di kolong disemprot sampai rontok.", "Mud and salt under the car are blasted off."], min: 8, pay: 90, soap: 9, kwh: 3, share: 10 },
  { id: "cabin", name: ["Salon Kabin", "Cabin Salon"], says: ["Jok, karpet, dan dasbor dibersihkan sampai wangi.", "Seats, carpet and dashboard, cleaned until they smell fresh."], min: 30, pay: 310, soap: 38, kwh: 6, share: 7 },
  { id: "nano", name: ["Nano Coating", "Nano Coating"], says: ["Lapisan bening yang membuat air langsung menggelinding.", "A clear coat that makes water roll right off."], min: 60, pay: 720, soap: 110, kwh: 11, share: 5 },
];
export const packOf = (id: PackId) => packs.find((x) => x.id === id)!;

export type Crew = 1 | 2 | 3;
/** More hands on one car are faster, but a little dearer in all. */
export const crews: { n: Crew; speed: number }[] = [{ n: 1, speed: 1 }, { n: 2, speed: 1.8 }, { n: 3, speed: 2.5 }];

/** The more cars you washed, the better the name, and the more people pay. */
export const washRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Ember Pertama", "First Bucket"], pay: 1, coins: 0, credits: 0 }, { at: 20, name: ["Langganan Kompleks", "Friend of the Block"], pay: 1.05, coins: 800, credits: 1 }, { at: 80, name: ["Kinclong Kota", "Shine of the Town"], pay: 1.12, coins: 3000, credits: 2 },
  { at: 250, name: ["Juragan Busa", "Foam Boss"], pay: 1.2, coins: 8000, credits: 3 }, { at: 700, name: ["Raja Kinclong", "King of Shine"], pay: 1.3, coins: 20_000, credits: 5 },
];
export const washRank = (washes: number) => washRanks.findLastIndex((r) => washes >= r.at);

/** What a wash costs and brings. The electricity goes on the meter and is paid with the bill. */
export function quote(washes: number, model: string, pack: PackId, crew: Crew) {
  const z = sizeOf(carSize(model)), p = packOf(pack), min = (p.min * z.work) / crews.find((c) => c.n === crew)!.speed, price = Math.round((p.pay * z.pay * washRanks[washRank(washes)].pay) / 5) * 5, soap = Math.ceil(p.soap * z.work), wage = Math.ceil(min * crew * CARWASH.wage), kwh = Math.ceil(p.kwh * z.work);
  return { ms: Math.round(min * 60) * 1000, price, soap, wage, kwh, power: kwh * kwhPrice, profit: price - soap - wage - kwh * kwhPrice };
}
export type Quote = ReturnType<typeof quote>;

export type Wash = { bay: number; /** The minute the customer came. */ id: number; model: string; paint: string; pack: PackId; crew: Crew; start: number; end: number; price: number; soap: number; wage: number; kwh: number; tip: number };
export type CarWash = { seed: number; /** What stands in the bays, also when it is done. */ cars: Wash[]; /** Customers who were served and could still be waiting. */ served: number[]; washes: number; /** All prices and tips minus soap and wages. */ profit: number; /** kWh since the last bill. */ meter: number; /** Coins paid for electricity so far. */ billed: number };
export const newCarWash = (seed: number): CarWash => ({ seed, cars: [], served: [], washes: 0, profit: 0, meter: 0, billed: 0 });

/** How many customers wait when nobody is served, from 2 at night to 10 on a dry weekend afternoon. Luck makes it busier or quieter, see crowd.ts. */
export function crowdAt(seed: number, now: number) {
  const d = new Date(now), h = d.getHours(), weekend = d.getDay() === 0 || d.getDay() === 6, base = h < 6 ? 2 : h < 8 ? 4 : h < 11 ? 6 : h < 15 ? 5 : h < 19 ? 8 : h < 22 ? 5 : 3;
  return Math.max(2, Math.min(CARWASH.bays, base + (weekend && h >= 8 && h < 19 ? 2 : 0) - (isWet(now) ? 2 : 0) + [-3, -2, 0, 1, 2][luckAt("wash", seed, now) + 2]));
}
export const crowdLevel = (n: number) => (n <= 3 ? 0 : n <= 5 ? 1 : n <= 7 ? 2 : 3);

export type Customer = { id: number; model: string; paint: string; pack: PackId; leaves: number };
const paints = ["#e8402c", "#1f7fd6", "#f7f9f9", "#262d34", "#ffc21f", "#2fa85a", "#b9c1c9", "#ff8a1f", "#8a3fd6", "#12a3a8"];
/** Everybody has the same chance of a cheap car; the dear ones come by less often. */
const passing = allCars.flatMap((c) => Array.from({ length: c.price < 12_000 ? 5 : c.price < 30_000 ? 2 : 1 }, () => c));
/** Who came in this minute, or nobody. One in every fifteen minutes always comes, so there is work at night too. */
export function comer(seed: number, minute: number): Customer | null {
  const r = random((seed % 1_000_000_007) + (minute % 9_999_991) * 101); r(); const luck = r(); if (minute % 15 && luck >= (crowdAt(seed, minute * MIN) - 2) / CARWASH.wait) return null;
  const c = passing[Math.floor(r() * passing.length)], q = r() * 100; let sum = 0; const pack = packs.find((p) => q < (sum += p.share)) ?? packs[0];
  return { id: minute, model: c.id, paint: r() < 0.5 ? c.paint : paints[Math.floor(r() * paints.length)], pack: pack.id, leaves: (minute + CARWASH.wait) * MIN };
}
/** Everybody who waits now, at most as many as there are bays, the longest waiting first. */
export function queueOf(w: Pick<CarWash, "seed" | "served">, now: number): Customer[] {
  const minute = Math.floor(now / MIN), out: Customer[] = [];
  for (let m = minute - CARWASH.wait + 1; m <= minute && out.length < CARWASH.bays; m++) { const c = w.served.includes(m) ? null : comer(w.seed, m); if (c) out.push(c); }
  return out;
}
export const freeBays = (w: Pick<CarWash, "cars">) => Array.from({ length: CARWASH.bays }, (_, i) => i + 1).filter((b) => !w.cars.some((c) => c.bay === b));
/** Workers of a car that is done are free again. */
export const freeWorkers = (w: Pick<CarWash, "cars">, now: number) => CARWASH.workers - w.cars.reduce((n, c) => n + (now < c.end ? c.crew : 0), 0);
export const powerOff = (w: Pick<CarWash, "meter">) => w.meter >= CARWASH.meter;
/** How many more cars can start now with this many hands on each. */
export const roomFor = (w: Pick<CarWash, "cars" | "meter">, crew: Crew, now: number) => (powerOff(w) ? 0 : Math.min(freeBays(w).length, Math.max(0, Math.floor(freeWorkers(w, now) / crew))));

/** How it went. `tip` is a part of the price. */
const tips = [0, 0, 0.05, 0.08, 0.1, 0.15];
/** Puts these customers in the free bays. The caller has checked that there is room. */
export function startCars(w: CarWash, list: Customer[], crew: Crew, now: number) {
  const free = freeBays(w); list.forEach((c, i) => { const q = quote(w.washes, c.model, c.pack, crew), r = random((w.seed % 1_000_000_007) + (c.id % 9_999_991) * 307); r(); w.meter += q.kwh; w.cars.push({ bay: free[i], id: c.id, model: c.model, paint: c.paint, pack: c.pack, crew, start: now, end: now + q.ms, price: q.price, soap: q.soap, wage: q.wage, kwh: q.kwh, tip: Math.round(q.price * tips[Math.floor(r() * tips.length)]) }); });
  w.served = [...w.served.filter((m) => m > now / MIN - CARWASH.wait), ...list.map((c) => c.id)];
}
/** What a car brings in at the till. Its electricity is on the bill. */
export const takings = (c: Wash) => c.price + c.tip - c.soap - c.wage;
export const washed = (w: Pick<CarWash, "cars">, now: number) => w.cars.filter((c) => now >= c.end);
/** The electricity bill. With too few coins you pay as many kWh as you can. */
export const billOf = (w: Pick<CarWash, "meter">, coins = Infinity) => { const kwh = Math.min(w.meter, Math.floor(coins / kwhPrice)); return { kwh, coins: Math.ceil(kwh * kwhPrice), all: Math.ceil(w.meter * kwhPrice) }; };
/** The red dot on the map: nobody was served yet, a car is done, or the power is off. */
export const washCalls = (s: Pick<State, "carwash">, now: number) => (!s.carwash.washes && !s.carwash.cars.length) || washed(s.carwash, now).length > 0 || powerOff(s.carwash);
export type CarWashResult = { cars: Wash[]; pay: number; tips: number; soap: number; wage: number; kwh: number; profit: number; /** The new rank. */ rank?: number };

export const isCarWash = (x: unknown): x is CarWash => {
  const w = x as CarWash, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0; if (!w || typeof w !== "object" || ![w.seed, w.washes, w.meter, w.billed].every(whole) || !Number.isSafeInteger(w.profit) || !Array.isArray(w.served) || w.served.length > 500 || !w.served.every(whole) || !Array.isArray(w.cars) || w.cars.length > CARWASH.bays) return false;
  if (new Set(w.cars.map((c) => c?.bay)).size !== w.cars.length) return false;
  return w.cars.every((c) => { if (!c || typeof c !== "object" || !allCars.some((m) => m.id === c.model) || !/^#[0-9a-f]{6}$/i.test(c.paint) || !crews.some((k) => k.n === c.crew)) return false; const p = packs.find((q) => q.id === c.pack); return !!p && [c.bay, c.id, c.start, c.end, c.price, c.soap, c.wage, c.kwh, c.tip].every(whole) && c.bay >= 1 && c.bay <= CARWASH.bays && c.end > c.start && c.end - c.start <= p.min * 1.6 * MIN + 1000 && c.price <= p.pay * 3 && c.tip <= c.price; });
};
