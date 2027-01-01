// The yearly motor show: one big hall in town where every brand has a booth, and where the brands fight with their prices.
// It opens once a year by the calendar. The booths, the prices and the visitors all follow from the date, so only what the player did is saved.
import * as cat from "./catalog.ts";
import { dealers, isDealer, listPrice, markOf, PRICE, stockOf, swapOf, type Dealer, type Swap } from "./dealership.ts";
import { isSportDealer, sportDealer } from "./sport.ts";
import { brands, evModel, hash } from "./ev.ts";
import { gasBrand, gasBrands, isGas, isGasDealer, plainBrand } from "./ice.ts";
import type { OwnedCar, State } from "./engine.ts";
import { random } from "./race.ts";
import { merch } from "./stickers.ts";
type Text = readonly [string, string];

const DAY = 86_400_000;
/** The first day of the show and how long it lasts. Change these two to move it. */
export const FAIR = { name: ["Pameran Mobil Gembul", "Gembul Motor Show"] as Text, month: 12, day: 26, days: 31, /** The last days, when everybody goes lower. */ finale: 3, max: 35, /** Cars on a booth in one day. */ cars: 6, /** What a booth adds to a car of its own brand. */ loyal: 4,
  /** What a day at the show costs in coins: cheap on a weekday, a good deal more on Saturday and Sunday (owner). */ ticket: { week: 150, weekend: 500 },
  crew: { perDay: 3, visitors: 6, base: 250, happy: 120, perfect: 230 }, /** Litres in the jerrycan that comes with a car once you have every souvenir. Never gems: coins must not turn into gems. */ fuel: 20 } as const;

/* ---------- the calendar ---------- */
/** The show that is on, or the next one. `year` is the one in which it opens. */
export function fairAt(now: number): { key: string; year: number; start: number; end: number; open: boolean; day: number } {
  const y = new Date(now).getUTCFullYear();
  for (const year of [y - 1, y, y + 1]) { const start = Date.UTC(year, FAIR.month - 1, FAIR.day), end = start + FAIR.days * DAY; if (now < end) return { key: String(year), year, start, end, open: now >= start, day: Math.max(0, Math.floor((now - start) / DAY)) }; }
  throw new Error("no show");
}

/* ---------- the ticket ---------- */
/** Saturday and Sunday by the same day that changes the offers. */
export const isWeekend = (now: number) => [0, 6].includes(new Date(now).getUTCDay());
export const ticketPrice = (now: number) => (isWeekend(now) ? FAIR.ticket.weekend : FAIR.ticket.week);
/** A ticket is good for the day on which it was bought, as often as you like. */
export const hasTicket = (s: Pick<State, "fair">, now: number) => s.fair.ticket === new Date(now).toISOString().slice(0, 10);

/* ---------- the booths ---------- */
export type Booth = Dealer & { from: Text; /** Every car of the brand, the dearest first. */ models: string[] };
/** The brands of the petrol cars: the first word of the name, its color and where it comes from. */
const petrol: [string, string, Text][] = [
  ["Ferrari", "#d3121d", ["Italia", "Italy"]], ["Lamborghini", "#e8a80c", ["Italia", "Italy"]], ["Fiat", "#a3283a", ["Italia", "Italy"]], ["Toyota", "#e0202f", ["Jepang", "Japan"]], ["Honda", "#d8232f", ["Jepang", "Japan"]], ["Subaru", "#1b4fa8", ["Jepang", "Japan"]], ["Mazda", "", ["Jepang", "Japan"]], ["Nissan", "", ["Jepang", "Japan"]], ["Suzuki", "", ["Jepang", "Japan"]],
  ["Volkswagen", "#1c4f9c", ["Jerman", "Germany"]], ["BMW", "", ["Jerman", "Germany"]], ["Porsche", "", ["Jerman", "Germany"]], ["Mini", "#1f7a56", ["Inggris", "United Kingdom"]], ["Ford", "#1c5fc0", ["Amerika", "United States"]], ["Chevrolet", "#d99a1a", ["Amerika", "United States"]], ["Dodge", "#c2261f", ["Amerika", "United States"]], ["Buick", "#7a3040", ["Amerika", "United States"]], ["Plymouth", "#8a3fb0", ["Amerika", "United States"]]];
const priceOf = (id: string) => cat.carModel(id).price, dearest = (l: string[]) => [...l].sort((a, b) => priceOf(b) - priceOf(a) || (a < b ? -1 : 1));
const gas = (name: string) => [...cat.allCars.filter((c) => c.name.startsWith(`${name} `)).map((c) => c.id), ...(gasBrands.find((b) => b.name.toLowerCase() === name.toLowerCase())?.models.filter(isGas) ?? [])];
const shares = (id: string) => ({ own: 75 + (hash(`fair:${id}`) % 6), other: 64 + (hash(`fair:${id}`) % 7) });
/** Petrol brands first, then the brands that only make electric cars. A brand that makes both has one booth with both. */
export const booths: Booth[] = [
  ...petrol.map(([name, color, from]): Booth => { const id = name.toLowerCase(), b = brands.find((x) => x.name === name), d = dealers.find((x) => x.id === id); return { id, name, electric: false, luxury: d?.luxury ?? name === "Lamborghini", color: color || b!.color, rate: 1, ...(d ? { own: d.own, other: d.other } : shares(id)), from, models: dearest([...gas(name), ...(b?.models ?? [])]) }; }),
  ...brands.filter((b) => !petrol.some(([name]) => name === b.name)).map((b): Booth => ({ ...dealers.find((d) => d.id === b.id)!, from: b.from, models: dearest([...gas(b.name), ...b.models]) })),
];
// The brands that only came with the petrol dealers stand at the end, so the others keep their places in the hall.
for (const b of gasBrands) if (!booths.some((x) => x.id === plainBrand(b.id))) booths.push({ ...dealers.find((d) => d.id === b.id)!, id: plainBrand(b.id), from: b.from, models: dearest(b.models) });
const byId = new Map(booths.map((b) => [b.id, b])), at = new Map(booths.map((b, i) => [b.id, i]));
export const isBooth = (id: string) => byId.has(id);
export const boothOf = (id: string) => byId.get(id)!;
export const boothWith = (model: string) => booths.find((b) => b.models.includes(model));
/** The cars on a booth today: the flagship always, and the others in turn when there are too many. */
export function lineupOf(id: string, now: number): string[] {
  const [top, ...rest] = boothOf(id).models, n = FAIR.cars - 1; if (rest.length <= n) return [top, ...rest];
  const from = (fairAt(now).day * n) % rest.length; return [top, ...dearest(Array.from({ length: n }, (_, i) => rest[(from + i) % rest.length]))];
}

/* ---------- the price war ---------- */
/** Who a brand keeps an eye on: the next one in a ring, a new ring every year. */
const rings = new Map<string, Map<string, Booth>>();
export function rivalOf(id: string, now: number): Booth {
  const { key } = fairAt(now); let ring = rings.get(key);
  if (!ring) { const list = booths.map((b) => ({ b, h: hash(`${key}:ring:${b.id}`) })).sort((a, b) => a.h - b.h).map((x) => x.b); ring = new Map(list.map((b, i) => [b.id, list[(i + 1) % list.length]])); rings.set(key, ring); }
  return ring.get(id)!;
}
/** What a brand would take off by itself today. It goes lower as the show goes on. */
function planned(id: string, now: number) { const { key, day } = fairAt(now), h = hash(`${key}:${id}`), d = hash(`${key}:${Math.min(day, FAIR.days)}:${id}`); return 10 + (h % 7) + (d % 8) + Math.floor((Math.min(day, FAIR.days) * 5) / FAIR.days); }
export type Offer = { off: number; /** The brand it had to beat today, or null when it was the lowest by itself. */ beats: Booth | null; /** The last days of the show. */ finale: boolean; /** One car goes for less than the rest. */ flash: string; /** How much more comes off that car. */ more: number };
/** The offer of a booth today. When its rival is cheaper, it goes one percent lower. */
export function offerOf(id: string, now: number): Offer {
  const f = fairAt(now), rival = rivalOf(id, now), own = planned(id, now), other = planned(rival.id, now), finale = f.day >= FAIR.days - FAIR.finale, list = lineupOf(id, now), more = 3, top = FAIR.max - more;
  return { off: Math.min(top, Math.max(own, other > own ? other + 1 : 0) + (finale ? 5 : 0)), beats: other > own ? rival : null, finale, flash: list[hash(`${f.key}:${f.day}:flash:${id}`) % list.length], more };
}
/** The price of a car on its booth today, with the percents of a coupon if you have one: what it costs in the showroom now, what comes off, what you pay, and the mark on the car for when it is sold again. */
export function dealOf(id: string, model: string, now: number, coupon = 0): { full: number; off: number; price: number; promo?: number } {
  const o = offerOf(id, now), full = listPrice(id, model, now), off = o.off + (o.flash === model ? o.more : 0) + coupon; return { full, off, price: Math.round((full * (100 - off)) / 1000) * 10, ...(full === priceOf(model) ? { promo: off } : markOf(model, (full * (100 - off)) / 100)) };
}
/** Your car in part payment, by the rules of every dealer. A car of the same brand gets a little more here. */
export function fairSwap(id: string, old: Pick<OwnedCar, "model" | "promo">, extras: number, model: string, market: State["market"], now: number, coupon = 0): Swap {
  const d = dealOf(id, model, now, coupon); return swapOf(boothOf(id), old, extras, d.full, d.full - d.price, (own) => (own ? FAIR.loyal : 0), market, now);
}

/* ---------- the price list ---------- */
/** Whose price list this is and which cars are on it. At the show it is that of the whole booth. In a showroom a petrol dealer has its petrol cars, and an electric one leaves those out. */
export function boardOf(id: string, place: "fair" | "room"): { name: string; color: string; models: string[] } {
  if (place === "fair") return boothOf(id); if (isSportDealer(id)) { const { name, color, models } = sportDealer(id); return { name, color, models: dearest(models) }; } if (isGasDealer(id)) { const { name, color, models } = gasBrand(id); return { name, color, models: dearest(models) }; }
  const b = boothOf(id); return { ...b, models: b.models.filter((m) => !isGas(m)) };
}
export type PriceLine = { model: string; /** In the showroom, or in the shop for a brand without one. */ full: number; off: number; price: number; /** On the booth today. */ booth: boolean; /** In the showroom today. */ room: boolean };
/** Every car of a brand with both prices. The prices of the show are those of today, or null while it is closed. */
export function priceList(id: string, now: number, place: "fair" | "room" = "fair"): { open: boolean; ends: number; starts: number; lines: PriceLine[] } {
  const f = fairAt(now); if (isSportDealer(id)) { const room = stockOf(id, now).map((o) => o.model); /* They have no booth at the show. */ return { open: false, ends: f.end, starts: f.start, lines: boardOf(id, place).models.map((model) => { const full = listPrice(id, model, now); return { model, full, off: 0, price: full, booth: false, room: room.includes(model) }; }) }; }
  const booth = plainBrand(id), on = f.open ? lineupOf(booth, now) : [], room = (place === "room" ? [id] : [id, `ic-${id}`]).filter(isDealer).flatMap((d) => stockOf(d, now).map((o) => o.model)); return { open: f.open, ends: f.end, starts: f.start, lines: boardOf(id, place).models.map((model) => ({ model, ...dealOf(booth, model, now), booth: on.includes(model), room: room.includes(model) })) };
}

/* ---------- coupons ---------- */
/** Won at the quiz of a booth, see boothquiz.ts. `car` counts in the same show, `service` at a dealer of the brand, electric or petrol, and `drive` for one long test drive. */
export type Coupon = { booth: string; kind: "car" | "service" | "drive"; off: number; /** The show it comes from. */ key: string };
export const couponFor = (s: Pick<State, "fair">, booth: string, kind: Coupon["kind"], now: number) => s.fair.coupons.find((c) => c.booth === booth && c.kind === kind && (kind !== "car" || (fairAt(now).open && c.key === fairAt(now).key)));
/** The most that a car can cost less: at the show with the best coupon, of a brand whose own prices are at their lowest. */
export const MOST_OFF = Math.ceil(100 - ((100 - FAIR.max - 5) * (100 + PRICE.steps[0])) / 100);

/* ---------- souvenirs ---------- */
export type Gift = { sticker: string } | { fuel: number };
/** What comes with the next car: the first souvenir you do not have yet, in the order of the counter. No luck is needed. After the last one it is a full jerrycan. */
export const nextGift = (s: Pick<State, "stickers">): Gift => { const m = merch.find((x) => !s.stickers.own.includes(x.id)); return m ? { sticker: m.id } : { fuel: FAIR.fuel }; };

/* ---------- working at the show ---------- */
/** What the player did: the show they were hired for, the shifts of today, and the one that is on. */
export type FairWork = { /** The day of the last ticket. */ ticket: string; hired: string; day: string; n: number; open: { id: string; seed: number; at: number } | null; bought: number; shifts: number; paid: number; /** The booths whose quiz you did in this show, and how many today. */ quiz: { key: string; day: string; n: number; done: string[] }; coupons: Coupon[] };
export const NO_FAIR: FairWork = { ticket: "", hired: "", day: "", n: 0, open: null, bought: 0, shifts: 0, paid: 0, quiz: { key: "", day: "", n: 0, done: [] }, coupons: [] };
export type Guest = { /** What the visitor asks for. */ ask: "ev" | "petrol" | "from" | "model" | "budget" | "deal"; from?: Text; model?: string; coins?: number; booths: string[]; /** The one booth that fits. */ right: number; /** Which face. */ face: number };
/** The visitors of a shift, each with three booths of which exactly one is right. */
export function guestsOf(seed: number, now: number): Guest[] {
  const r = random(seed), int = (n: number) => Math.floor(r() * n), pick = <T,>(l: T[]) => l[int(l.length)], kinds = ["ev", "from", "budget", "model", "deal", "petrol"] as const, lows = new Map(booths.map((b) => [b.id, cheapestAt(b.id, now)])), cheapest = (b: Booth) => lows.get(b.id)!;
  const ev = (b: Booth) => b.models.some((m) => evModel(m)), gas = (b: Booth) => b.models.some((m) => !evModel(m)), three = (yes: Booth[], no: Booth[]) => { const right = int(3), list: string[] = []; for (let i = 0; i < 3; i++) { const from = (i === right ? yes : no).filter((b) => !list.includes(b.id)); list.push(pick(from).id); } return { booths: list, right }; };
  return Array.from({ length: FAIR.crew.visitors }, (_, i): Guest => {
    const ask = kinds[(i + (seed % kinds.length)) % kinds.length], face = int(1000);
    if (ask === "ev") return { ask, face, ...three(booths.filter(ev), booths.filter((b) => !ev(b))) };
    if (ask === "petrol") return { ask, face, ...three(booths.filter(gas), booths.filter((b) => !gas(b))) };
    if (ask === "from") { const { from } = pick(booths); return { ask, face, from, ...three(booths.filter((b) => b.from[0] === from[0]), booths.filter((b) => b.from[0] !== from[0])) }; }
    if (ask === "model") { const b = pick(booths), model = pick(lineupOf(b.id, now)); return { ask, face, model, ...three([b], booths.filter((x) => x !== b)) }; }
    if (ask === "budget") { const sorted = [...booths].sort((a, b) => cheapest(a) - cheapest(b)), cut = 6 + int(12), coins = Math.ceil(cheapest(sorted[cut]) / 500) * 500; return { ask, face, coins, ...three(booths.filter((b) => cheapest(b) <= coins), booths.filter((b) => cheapest(b) > coins)) }; }
    // The lowest price of three: look at the signs above the booths.
    const best = pick(booths.filter((b) => booths.filter((x) => offerOf(x.id, now).off < offerOf(b.id, now).off).length >= 2)), off = offerOf(best.id, now).off; return { ask, face, ...three([best], booths.filter((b) => offerOf(b.id, now).off < off)) };
  });
}
export const cheapestAt = (id: string, now: number) => Math.min(...lineupOf(id, now).map((m) => dealOf(id, m, now).price));
/** What the organiser pays for a shift. */
export const wage = (happy: number) => FAIR.crew.base + happy * FAIR.crew.happy + (happy === FAIR.crew.visitors ? FAIR.crew.perfect : 0);
export const shiftsLeft = (s: Pick<State, "fair">, now: number) => FAIR.crew.perDay - (s.fair.day === new Date(now).toISOString().slice(0, 10) ? s.fair.n : 0);
export const hiredNow = (s: Pick<State, "fair">, now: number) => { const f = fairAt(now); return f.open && s.fair.hired === f.key; };
/** The red dot on the map: the show is on and you have not been there today. */
export const fairCalls = (s: Pick<State, "fair">, now: number) => fairAt(now).open && (s.fair.hired !== fairAt(now).key || shiftsLeft(s, now) > 0);
const whole = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
export function isFair(x: unknown): x is FairWork {
  const f = x as FairWork; if (!f || typeof f !== "object" || typeof f.ticket !== "string" || typeof f.hired !== "string" || typeof f.day !== "string" || ![f.n, f.bought, f.shifts, f.paid].every(whole) || f.n > FAIR.crew.perDay) return false;
  const q = f.quiz; if (!q || typeof q.key !== "string" || typeof q.day !== "string" || !whole(q.n) || !Array.isArray(q.done) || !q.done.every(isBooth) || new Set(q.done).size !== q.done.length) return false;
  if (!Array.isArray(f.coupons) || !f.coupons.every((c) => c && isBooth(c.booth) && ["car", "service", "drive"].includes(c.kind) && whole(c.off) && c.off <= 50 && typeof c.key === "string")) return false;
  return f.open === null || (!!f.open && typeof f.open === "object" && typeof f.open.id === "string" && whole(f.open.seed) && whole(f.open.at));
}
/** Where a booth stands in the list, which is also its place in the hall. */
export const boothIndex = (id: string) => at.get(id)!;
