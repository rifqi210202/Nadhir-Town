// Car insurance. Now and then something happens to a car that was on the road, and then it needs the body shop. Six companies in one tower on the map insure against that. They belong to somebody else: the player is only a customer.
// Nobody gets stuck: a damaged car can always be fixed at home, for free but slowly. A car that is rented out never comes back damaged, as the owner decided for rent.ts.
import * as cat from "./catalog.ts";
import type { OwnedCar, State } from "./engine.ts";
import { random } from "./race.ts";

const MIN = 60_000, DAY = 86_400_000;
type Text = readonly [string, string];
export const INSURE = { level: 5, /** An accident comes after this many drives, drawn anew every time. */ every: [8, 15] as const, /** The first one leaves time to look around. */ first: 10,
  /** What a car counts for, so that neither a Beetle nor a LaFerrari has silly bills. */ value: [2000, 60_000] as const, /** A policy can be renewed in its last days. */ early: 2 * DAY,
  /** Off the price for every policy in a row without a claim. */ calm: 0.1, calmMost: 3, /** Nothing happens to somebody with a single car. */ cars: 2 };

export type HitId = "scratch" | "glass" | "mirror" | "bump" | "branch" | "flood" | "crash";
/** What can happen. `size` is the share of the value of the car that the body shop asks. `road` can also happen in a race. */
export type HitKind = { id: HitId; name: Text; says: Text; size: number; shop: number; home: number; road?: true };
export const hits: HitKind[] = [
  { id: "scratch", name: ["Lecet", "Scratched"], says: ["Diserempet sepeda di parkiran, lalu kucing ikut mencakar.", "A bicycle brushed past it, and then a cat joined in."], size: 0.015, shop: 5 * MIN, home: 60 * MIN, road: true },
  { id: "glass", name: ["Kaca retak", "Cracked windshield"], says: ["Kerikil dari truk di depan mengenai kacanya.", "A pebble from the truck in front hit the glass."], size: 0.02, shop: 10 * MIN, home: 60 * MIN, road: true },
  { id: "mirror", name: ["Spion dicuri", "Stolen mirror"], says: ["Ditinggal beli es teh sebentar, spionnya sudah hilang.", "Gone for one iced tea, and so was the mirror."], size: 0.03, shop: 10 * MIN, home: 2 * 60 * MIN },
  { id: "bump", name: ["Bumper penyok", "Dented bumper"], says: ["Diseruduk motor yang sedang mencari alamat.", "A scooter that was looking for an address ran into it."], size: 0.04, shop: 15 * MIN, home: 2 * 60 * MIN, road: true },
  { id: "branch", name: ["Tertimpa dahan", "Hit by a branch"], says: ["Angin kencang, dan dahan mangga jatuh tepat di atapnya.", "A gust of wind, and a mango branch landed on the roof."], size: 0.05, shop: 20 * MIN, home: 3 * 60 * MIN },
  { id: "flood", name: ["Kebanjiran", "Flooded"], says: ["Hujan sebentar, jalannya berubah jadi kolam.", "A little rain, and the road turned into a pond."], size: 0.09, shop: 30 * MIN, home: 4 * 60 * MIN },
  { id: "crash", name: ["Tabrakan beruntun", "Pile-up"], says: ["Semua mengerem mendadak, dan mobilmu ada di tengah.", "Everybody braked at once, with your car in the middle."], size: 0.1, shop: 40 * MIN, home: 4 * 60 * MIN, road: true },
];
export const hitOf = (id: HitId) => hits.find((h) => h.id === id)!;

export type CoId = "hemat" | "payung" | "gajah" | "gembul" | "kilat" | "sultan";
/** A company. The names are made up. `rate` is the price of a week as a share of the value, `own` the share of a bill you still pay, `claims` how often it pays during one policy. */
export type Company = { id: CoId; name: string; kind: Text; says: Text; color: string; level: number; covers: HitId[]; rate: number; own: number; claims: number; /** How long the repair takes at their garage. */ ms: number; /** On top of the bill, for your trouble. */ extra?: number };
export const companies: Company[] = [
  { id: "hemat", name: "Hemat Aman", kind: ["Hanya kerusakan besar", "Big damage only"], says: ["Paling murah. Yang lecet-lecet, urus sendiri ya.", "The cheapest. Scratches are up to you."], color: "#ff86b3", level: 5, covers: ["flood", "crash"], rate: 0.006, own: 0.1, claims: 1, ms: 40 * MIN },
  { id: "payung", name: "Payung Teduh", kind: ["Cuaca dan alam", "Weather and nature"], says: ["Hujan, angin, dan kerikil? Kami yang basah, kamu tidak.", "Rain, wind and pebbles? We get wet, you do not."], color: "#2b9df0", level: 5, covers: ["glass", "branch", "flood"], rate: 0.009, own: 0, claims: 2, ms: 25 * MIN },
  { id: "gajah", name: "Tameng Gajah", kind: ["Jalan raya", "On the road"], says: ["Diseruduk siapa pun, kami tidak goyang.", "Whoever runs into you, we do not budge."], color: "#8fb0c4", level: 5, covers: ["scratch", "mirror", "bump", "crash"], rate: 0.012, own: 0.1, claims: 2, ms: 20 * MIN },
  { id: "gembul", name: "Gembul Proteksi", kind: ["Semua risiko", "All risks"], says: ["Menanggung semuanya, seperti pelukan mobil gembul.", "Covers everything, like a hug from a chubby car."], color: "#ff8a1c", level: 6, covers: hits.map((h) => h.id), rate: 0.018, own: 0.1, claims: 3, ms: 15 * MIN },
  { id: "kilat", name: "Kilat Klaim", kind: ["Semua risiko, klaim cepat", "All risks, quick claims"], says: ["Kopimu belum dingin, mobilmu sudah mulus.", "Your coffee is still hot, and your car is as new."], color: "#8a55e8", level: 8, covers: hits.map((h) => h.id), rate: 0.024, own: 0.1, claims: 3, ms: 2 * MIN },
  { id: "sultan", name: "Sultan Proteksi", kind: ["Semua risiko, tanpa biaya", "All risks, nothing to pay"], says: ["Tidak bayar apa-apa, malah diberi uang jajan.", "You pay nothing, and even get pocket money."], color: "#e23b4e", level: 10, covers: hits.map((h) => h.id), rate: 0.034, own: 0, claims: 5, ms: 5 * MIN, extra: 0.2 },
];
export const company = (id: CoId) => companies.find((c) => c.id === id)!;
/** How long a policy can run. A month is cheaper by the week. */
export const terms = [{ days: 7, weeks: 1 }, { days: 30, weeks: 3.6 }] as const;
export type Days = (typeof terms)[number]["days"];

/** The insurance of one car. It belongs to the car, so it goes with it when the car is sold. `calm` counts the policies in a row before this one without a claim. */
export type Policy = { co: CoId; from: number; until: number; claims: number; calm: number };
/** What happened to a car, and which company covered that at the time. */
export type Hit = { id: HitId; at: number; co?: CoId };
/** `left` counts down the drives until the next accident. `n` is how many there were. */
export type Insure = { seed: number; left: number; n: number; claims: number; paid: number; got: number };
export const newInsure = (seed: number): Insure => ({ seed, left: INSURE.first, n: 0, claims: 0, paid: 0, got: 0 });

const round5 = (x: number) => Math.max(5, Math.round(x / 5) * 5);
export const valueFor = (c: Pick<OwnedCar, "model">) => Math.min(INSURE.value[1], Math.max(INSURE.value[0], cat.carModel(c.model).price));
/** What the body shop asks. */
export const billFor = (c: Pick<OwnedCar, "model">, id: HitId) => round5(valueFor(c) * hitOf(id).size);
export const covered = (c: Pick<OwnedCar, "policy">, now: number) => (c.policy && now < c.policy.until ? c.policy : null);
/** The policies without a claim that count for the next one. */
export const calmNext = (c: Pick<OwnedCar, "policy">) => (c.policy && !c.policy.claims ? Math.min(INSURE.calmMost, c.policy.calm + 1) : 0);
export const premium = (c: Pick<OwnedCar, "model" | "policy">, co: Company, days: Days) => round5(valueFor(c) * co.rate * terms.find((t) => t.days === days)!.weeks * (1 - INSURE.calm * calmNext(c)));
/** Whether this car can get a policy now: none is running, or it is about to end. */
export const canInsure = (c: Pick<OwnedCar, "policy">, now: number) => { const p = covered(c, now); return !p || p.until - now <= INSURE.early; };
/** What a claim costs and pays, or null when nobody covers this. */
export function claimFor(c: Pick<OwnedCar, "model" | "policy" | "hit">) {
  const h = c.hit; if (!h?.co || !c.policy) return null; const co = company(h.co), bill = billFor(c, h.id);
  return { co, bill, own: Math.round(bill * co.own), extra: Math.round(bill * (co.extra ?? 0)), left: co.claims - c.policy.claims };
}

/** One drive on the public road. Returns what happened, which is mostly nothing. */
export function outing(s: Pick<State, "insure" | "level" | "cars">, c: OwnedCar, now: number, race = false): Hit | null {
  if (s.level < INSURE.level || s.cars.length < INSURE.cars || c.hit) return null;
  const a = s.insure; if (--a.left > 0) return null;
  const r = random((a.seed % 1_000_000_007) + ++a.n * 15_485_863); r(); const list = hits.filter((h) => !race || h.road), id = list[Math.floor(r() * list.length)].id, p = covered(c, now), [least, most] = INSURE.every;
  a.left = least + Math.floor(r() * (most - least + 1));
  return (c.hit = { id, at: now, ...(p && company(p.co).covers.includes(id) && p.claims < company(p.co).claims && { co: p.co }) });
}
/** The red dot on the map: a damaged car whose insurance pays. */
export const insureCalls = (s: Pick<State, "cars">) => s.cars.some((c) => c.hit?.co);

const whole = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0, time = (x: unknown): x is number => Number.isFinite(x) && (x as number) >= 0, isCo = (x: unknown) => companies.some((c) => c.id === x);
export const isInsure = (x: unknown): x is Insure => { const a = x as Insure; return !!a && [a.seed, a.left, a.n, a.claims, a.paid, a.got].every(whole) && a.seed > 0 && a.claims <= a.n; };
export const isPolicy = (x: unknown): x is Policy => { const p = x as Policy; return !!p && isCo(p.co) && time(p.from) && time(p.until) && p.until > p.from && whole(p.claims) && p.claims <= company(p.co).claims && whole(p.calm) && p.calm <= INSURE.calmMost; };
export const isHit = (x: unknown): x is Hit => { const h = x as Hit; return !!h && hits.some((k) => k.id === h.id) && time(h.at) && (h.co === undefined || isCo(h.co)); };
