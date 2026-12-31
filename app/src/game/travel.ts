// The travel business: your own vans take people from Jakarta to Bandung and back. The office starts with one Elf; the profit opens more vans and the Hiace.
// What kind of day it is, the promos and the people on a trip follow from the calendar and the seed, so only the vans and the queues are saved.
import { luckAt, luckEnds } from "./crowd.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
import { EID } from "./season.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
export type CityId = "jakarta" | "bandung";
export const cities: Record<CityId, Text> = { jakarta: ["Jakarta", "Jakarta"], bandung: ["Bandung", "Bandung"] };
export const across = (c: CityId): CityId => (c === "jakarta" ? "bandung" : "jakarta");
export type VanKind = "elf" | "hiace";
/** `fare` multiplies the fare of the day. `cost` is fuel, toll and the driver for one way. */
export const kinds: Record<VanKind, { name: string; seats: number; fare: number; min: number; cost: { fuel: number; toll: number; driver: number }; says: Text }> = {
  elf: { name: "Isuzu Elf", seats: 14, fare: 1, min: 12, cost: { fuel: 24, toll: 16, driver: 20 }, says: ["Muat banyak dan bandel di jalan.", "Room for many, and it never gives up."] },
  hiace: { name: "Toyota Hiace", seats: 14, fare: 1.4, min: 9, cost: { fuel: 22, toll: 16, driver: 24 }, says: ["Lebih nyaman dan lebih cepat, jadi ongkosnya lebih tinggi.", "Smoother and quicker, so the fare is higher."] },
};
export const costOf = (k: VanKind) => { const { fuel, toll, driver } = kinds[k].cost; return fuel + toll + driver; };
/** `queue`: how many people wait in a city at most. `less` is how much a promo pulls in: 10% off brings 10% × this more people. */
export const TRAVEL = { level: 4, queue: 60, less: 2.4, upgrade: { price: 8000, profit: 2000 }, xp: 10, perRider: 0.5 } as const;
/** Every next van: what it costs and how much profit the business must have made so far. */
export const spots: { price: number; profit: number }[] = [{ price: 0, profit: 0 }, { price: 3500, profit: 800 }, { price: 9000, profit: 4000 }, { price: 18_000, profit: 12_000 }, { price: 30_000, profit: 30_000 }];

/* ---------- the calendar ---------- */
/** The office keeps the time of Jakarta, whatever the clock of the player says. */
export const wib = (now: number) => new Date(now + 7 * HOUR).toISOString().slice(0, 10);
/** When the day of the office began, as a time. */
export const startOf = (day: string) => Date.parse(day) - 7 * HOUR;
const plus = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
const fixed: Record<string, Text> = { "01-01": ["Tahun Baru", "New Year"], "05-01": ["Hari Buruh", "Labor Day"], "06-01": ["Hari Lahir Pancasila", "Pancasila Day"], "08-17": ["Hari Kemerdekaan", "Independence Day"], "12-25": ["Hari Natal", "Christmas"] };
/** Days that move with the moon. 2027 follows the official list of the government (SKB of September 2026). Later years follow the Umm al-Qura, Chinese and Balinese calendars and the full moon of Waisak in Jakarta time, so the official day can be one off. */
const moving: [Text, string[]][] = [
  [["Tahun Baru Imlek", "Lunar New Year"], ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08", "2036-01-28"]],
  [["Hari Suci Nyepi", "Nyepi, the Day of Silence"], ["2027-03-08", "2028-03-26", "2029-03-15", "2030-03-05", "2031-03-24", "2032-03-12", "2033-03-31", "2034-03-20", "2035-03-10", "2036-03-28"]],
  [["Hari Raya Waisak", "Vesak Day"], ["2027-05-20", "2028-05-09", "2029-05-28", "2030-05-17", "2031-05-07", "2032-05-25", "2033-05-14", "2034-06-02", "2035-05-22", "2036-05-10"]],
  [["Isra Mikraj", "Isra Mi'raj"], ["2027-01-05", "2027-12-26", "2028-12-14", "2029-12-04", "2030-11-23", "2031-11-13", "2032-11-01", "2033-10-21", "2034-10-10", "2035-09-29", "2036-09-18"]],
  [["Iduladha", "Eid al-Adha"], ["2027-05-17", "2028-05-05", "2029-04-24", "2030-04-13", "2031-04-02", "2032-03-22", "2033-03-12", "2034-03-01", "2035-02-19", "2036-02-08"]],
  [["Tahun Baru Islam", "Islamic New Year"], ["2027-06-06", "2028-05-25", "2029-05-14", "2030-05-04", "2031-04-23", "2032-04-11", "2033-04-01", "2034-03-22", "2035-03-11", "2036-02-29"]],
  [["Maulid Nabi", "Birthday of the Prophet"], ["2027-08-15", "2028-08-03", "2029-07-24", "2030-07-13", "2031-07-02", "2032-06-20", "2033-06-10", "2034-05-30", "2035-05-20", "2036-05-09"]],
];
/** The first day of Syawal: season.ts, but 2027 as the government set it. */
const eid = EID.map((e) => (e === "2027-03-09" ? "2027-03-10" : e));
/** Easter Sunday, by the well-known recipe of Meeus. */
export function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return `${y}-${String(Math.floor(n / 31)).padStart(2, "0")}-${String((n % 31) + 1).padStart(2, "0")}`;
}
/** The name of the holiday, or null. Around Lebaran and at the end of the year everybody travels, so those weeks count as well. */
export function holidayOn(day: string): Text | null {
  for (const e of eid) { if (day === e || day === plus(e, 1)) return ["Idulfitri", "Eid al-Fitr"]; }
  const one = fixed[day.slice(5)] ?? moving.find(([, days]) => days.includes(day))?.[0]; if (one) return one;
  const sunday = easter(Number(day.slice(0, 4))); if (day === plus(sunday, -2)) return ["Jumat Agung", "Good Friday"]; if (day === sunday) return ["Paskah", "Easter"]; if (day === plus(sunday, 39)) return ["Kenaikan Yesus Kristus", "Ascension Day"];
  for (const e of eid) if (day >= plus(e, -4) && day <= plus(e, 6)) return ["Musim mudik", "Going home for Eid"];
  return day.slice(5) >= "12-24" ? ["Libur akhir tahun", "Year-end holidays"] : null;
}
export type DayKind = "work" | "weekend" | "holiday";
/** What a seat in the Elf costs, and how many people come to each city in an hour. */
export const days: Record<DayKind, { name: Text; fare: number; perHour: number }> = { work: { name: ["Hari biasa", "Normal day"], fare: 18, perHour: 40 }, weekend: { name: ["Akhir pekan", "Weekend"], fare: 28, perHour: 60 }, holiday: { name: ["Hari libur", "Holiday"], fare: 36, perHour: 80 } };
const promos: Text[] = [["Promo Kursi Kosong", "Empty Seat Promo"], ["Promo Gajian", "Payday Promo"], ["Promo Rame-Rame", "Bring Your Friends Promo"], ["Promo Kilat", "Flash Promo"], ["Promo Kangen Bandung", "Missing Bandung Promo"], ["Promo Pulang Kampung", "Going Home Promo"]];
/** How much a promo can take off, and how often each comes up. */
export const cuts: { off: number; chance: number }[] = [{ off: 0.1, chance: 0.24 }, { off: 0.15, chance: 0.22 }, { off: 0.2, chance: 0.2 }, { off: 0.25, chance: 0.14 }, { off: 0.3, chance: 0.1 }, { off: 0.4, chance: 0.06 }, { off: 0.5, chance: 0.04 }];
export const PROMO_DAYS = 0.28;
export type Promo = { name: Text; off: number };
/** The promo of a day, or null. The day and the discount are both drawn, and every player gets other ones. */
export function promoOn(seed: number, day: string): Promo | null {
  const r = random((seed % 1_000_000_007) * 31 + (Date.parse(day) / DAY) * 7919); r(); if (r() >= PROMO_DAYS) return null;
  let x = r(); const cut = cuts.find((c) => (x -= c.chance) < 0) ?? cuts[0]; return { off: cut.off, name: promos[Math.floor(r() * promos.length)] };
}
export type DayInfo = { day: string; kind: DayKind; holiday: Text | null; promo: Promo | null };
export function dayInfo(seed: number, day: string): DayInfo { const holiday = holidayOn(day), week = new Date(day).getUTCDay(); return { day, holiday, kind: holiday ? "holiday" : week === 0 || week === 6 ? "weekend" : "work", promo: promoOn(seed, day) }; }
/** Today and the days after it. */
export const calendar = (seed: number, now: number, n = 14) => Array.from({ length: n }, (_, i) => dayInfo(seed, plus(wib(now), i)));

/* ---------- the business ---------- */
export type Trip = { from: CityId; start: number; end: number; riders: number; /** One seat, after the promo. */ fare: number; off: number; kind: DayKind; cost: number; tip: number; story: number };
export type Van = { id: number; kind: VanKind; /** Where it stands, or where it left. */ at: CityId; trip?: Trip };
export type Travel = { seed: number; vans: Van[]; /** People who wait, counted at a time. Part of a person is somebody on the way. */ queue: Record<CityId, { n: number; at: number }>; trips: number; riders: number; /** All fares and tips minus all costs. */ profit: number };
export const newTravel = (seed: number): Travel => ({ seed, vans: [{ id: 1, kind: "elf", at: "jakarta" }], queue: { jakarta: { n: 0, at: 0 }, bandung: { n: 0, at: 0 } }, trips: 0, riders: 0, profit: 0 });
/** The more people you brought, the better your name, and the more a seat may cost. */
export const ranks: { at: number; name: Text; fare: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Travel Baru Buka", "Just Opened"], fare: 1, coins: 0, credits: 0 }, { at: 150, name: ["Travel Langganan", "Regulars' Choice"], fare: 1.05, coins: 1000, credits: 1 }, { at: 600, name: ["Travel Andalan", "Trusted Travel"], fare: 1.12, coins: 3000, credits: 2 },
  { at: 2000, name: ["Travel Juara", "Champion Travel"], fare: 1.2, coins: 8000, credits: 3 }, { at: 5000, name: ["Legenda Cipularang", "Legend of the Hills"], fare: 1.3, coins: 20_000, credits: 5 },
];
export const rankOf = (riders: number) => ranks.findLastIndex((r) => riders >= r.at);
const perHour = (d: DayInfo) => days[d.kind].perHour * (1 + (d.promo?.off ?? 0) * TRAVEL.less);
/** The same people an hour, times this, by the luck of the moment. */
const flow = [0.5, 0.75, 1, 1.35, 1.7];
/** How many people wait in a city now, with the part of the next one. */
export function waiting(t: Pick<Travel, "seed" | "queue">, c: CityId, now: number) {
  let { n, at } = t.queue[c]; if (at < now - 3 * DAY) return TRAVEL.queue;   // after three days it is full on any day
  while (at < now && n < TRAVEL.queue) { const day = wib(at), end = Math.min(now, startOf(plus(day, 1)), luckEnds("travel", at)); n += ((end - at) / HOUR) * perHour(dayInfo(t.seed, day)) * flow[luckAt("travel", t.seed, at) + 2]; at = end; }
  return Math.min(TRAVEL.queue, n);
}
/** What one seat costs on a day, before and after the promo. */
export function fareOf(t: Pick<Travel, "seed" | "riders">, kind: VanKind, d: DayInfo) { const full = Math.round(days[d.kind].fare * kinds[kind].fare * ranks[rankOf(t.riders)].fare); return { full, now: Math.max(1, Math.round(full * (1 - (d.promo?.off ?? 0)))) }; }
/** So many people pay for the trip. With fewer the van stays, so a trip never costs you money. */
export const fewest = (fare: number, kind: VanKind) => Math.ceil(costOf(kind) / fare);
export type Offer = { day: DayInfo; fare: { full: number; now: number }; seats: number; riders: number; fewest: number; cost: number; profit: number; min: number; ready: boolean };
/** What a van would do if it left now. */
export function offerOf(t: Travel, v: Van, now: number): Offer {
  const day = dayInfo(t.seed, wib(now)), fare = fareOf(t, v.kind, day), { seats, min } = kinds[v.kind], riders = Math.min(seats, Math.floor(waiting(t, v.at, now) + 1e-6)), few = fewest(fare.now, v.kind), cost = costOf(v.kind);
  return { day, fare, seats, riders, fewest: few, cost, profit: riders * fare.now - cost, min, ready: !v.trip && riders >= few };
}
/** What happened on the way. `tip` is a part of the fares. */
export const stories: { says: Text; tip: number }[] = [
  { says: ["Jalan tol lancar, semua penumpang tidur pulas.", "The toll road was clear and everybody slept."], tip: 0 },
  { says: ["Penumpang bagi-bagi tahu sumedang. Sopirnya dapat dua.", "Somebody shared tofu with the whole van. The driver got two."], tip: 0.05 },
  { says: ["Satu mobil karaoke bareng dari awal sampai akhir.", "The whole van sang along from start to end."], tip: 0.08 },
  { says: ["Hujan deras di tengah jalan, sopirnya tetap tenang.", "Heavy rain halfway, and the driver stayed calm."], tip: 0.06 },
  { says: ["Ada bayi yang baru mau tidur kalau mobilnya jalan. Ibunya berterima kasih sekali.", "A baby only sleeps while the van moves. The mother is very thankful."], tip: 0.1 },
  { says: ["Mampir sebentar di rest area. Semua kembali tepat waktu.", "A short stop at the rest area. Everybody was back on time."], tip: 0 },
  { says: ["Penumpang depan jadi penunjuk jalan. Sopirnya hafal, tapi sopan.", "The rider in front showed the way. The driver knew it, but stayed polite."], tip: 0.03 },
  { says: ["Sampai lebih cepat dari jadwal. Penumpang memberi tip.", "They arrived ahead of time, and the riders left a tip."], tip: 0.12 },
];
/** Starts a trip. The caller has checked that the offer is ready. */
export function depart(t: Travel, v: Van, now: number) {
  const o = offerOf(t, v, now), r = random((t.seed % 1_000_000_007) + t.trips * 7919 + v.id * 104_729); r(); const story = Math.floor(r() * stories.length);
  t.queue[v.at] = { n: Math.max(0, waiting(t, v.at, now) - o.riders), at: now };
  v.trip = { from: v.at, start: now, end: now + o.min * MIN, riders: o.riders, fare: o.fare.now, off: o.day.promo?.off ?? 0, kind: o.day.kind, cost: o.cost, tip: Math.round(o.riders * o.fare.now * stories[story].tip), story }; t.trips++;
}
export const profitOf = (x: Trip) => x.riders * x.fare + x.tip - x.cost;
export const arrived = (t: Pick<Travel, "vans">, now: number) => t.vans.filter((v) => v.trip && now >= v.trip.end);
/** The red dot on the map: a van came in, or a full load of people waits for a van that stands still. */
export const travelCalls = (s: Pick<State, "travel" | "level">, now: number) => s.level >= TRAVEL.level && (arrived(s.travel, now).length > 0 || s.travel.vans.some((v) => !v.trip && waiting(s.travel, v.at, now) >= kinds[v.kind].seats));
export type TravelResult = { trips: Trip[]; riders: number; income: number; tips: number; cost: number; profit: number; /** The new rank. */ rank?: number };

export const isTravel = (x: unknown): x is Travel => {
  const t = x as Travel, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, city = (c: unknown) => c === "jakarta" || c === "bandung"; if (!t || typeof t !== "object" || ![t.seed, t.trips, t.riders, t.profit].every(whole) || !Array.isArray(t.vans) || t.vans.length < 1 || t.vans.length > spots.length || !t.queue) return false;
  return (["jakarta", "bandung"] as const).every((c) => { const q = t.queue[c]; return !!q && typeof q.n === "number" && q.n >= 0 && q.n <= TRAVEL.queue && whole(q.at); }) && t.vans.every((v, i) => !!v && typeof v === "object" && v.id === i + 1 && Object.hasOwn(kinds, v.kind) && city(v.at)
    && (v.trip === undefined || (!!v.trip && typeof v.trip === "object" && v.trip.from === v.at && Object.hasOwn(days, v.trip.kind) && [v.trip.start, v.trip.end, v.trip.riders, v.trip.fare, v.trip.cost, v.trip.tip].every(whole) && v.trip.end > v.trip.start && v.trip.end - v.trip.start <= HOUR && v.trip.riders >= 1 && v.trip.riders <= kinds[v.kind].seats && v.trip.fare <= 100 && v.trip.tip <= v.trip.riders * v.trip.fare && v.trip.cost === costOf(v.kind) && cuts.concat({ off: 0, chance: 0 }).some((c) => c.off === v.trip!.off) && whole(v.trip.story) && v.trip.story < stories.length)));
};
