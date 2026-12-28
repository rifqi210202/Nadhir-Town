// The auction hall: bid on four cars every four hours against people of the city, or let them bid on a car of yours.
// Everything a bidder does follows from the number of the lot and from your own bids with their times. So it needs no server,
// it goes on while the window is closed, and loading the page again never gives another result.
import * as cat from "./catalog.ts";
import { coats } from "./dealer.ts";
import type { OwnedCar, Place, State } from "./engine.ts";
import { mood, tickOf } from "./market.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];
const HOUR = 3_600_000;

export const HALL = "auction-hall";
export const AUCTION = { level: 5, /** Other cars every so often. */ every: 4 * HOUR, /** How many cars of your own a day, and what the hall keeps of the price. */ perDay: 3, fee: 0.05,
  /** Seconds of silence after a bid: the first call, the second one, and the hammer. When nobody bids at all it takes a little longer. */ once: 4000, twice: 7000, sold: 10_000, quiet: 13_000, /** The larger bid of the two buttons, in steps. */ jump: 3, xp: 40 } as const;

export type Bidder = { id: string; name: string; look: cat.Look; /** Pays more for these. */ fond: cat.CarClass };
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
/** Everybody here is made up. Only add at the end: who comes to a lot follows from the place in this list. */
export const bidders: Bidder[] = [
  { id: "tohir", name: "Juragan Tohir", fond: "muscle", look: look({ skin: "#b9763f", hair: "short", beard: "mustache", face: "grin", top: "batik", bottom: "black", shoes: "boots" }) },
  { id: "salma", name: "Ibu Salma", fond: "street", look: look({ hat: "hijab", face: "smile", glasses: "round", top: "batik", bottom: "black", shoes: "sneakers" }) },
  { id: "pandu", name: "Mas Pandu", fond: "sport", look: look({ hair: "spiky", face: "wink", top: "racesuit", bottom: "racepants", shoes: "raceshoes" }) },
  { id: "imelda", name: "Dokter Imelda", fond: "sport", look: look({ skin: "#eebb8a", hair: "bob", hairColor: "#5a2f16", face: "lash", glasses: "square", top: "hoodie", bottom: "jeans", shoes: "hightops" }) },
  { id: "yudha", name: "Kapten Yudha", fond: "muscle", look: look({ skin: "#8a5430", hair: "buzz", face: "calm", glasses: "aviator", top: "leather", bottom: "cargo", shoes: "boots" }) },
  { id: "mirna", name: "Oma Mirna", fond: "classic", look: look({ skin: "#f8d3ae", hair: "bob", hairColor: "#d5dbe0", face: "smile", glasses: "round", top: "flannel", bottom: "black", shoes: "sneakers" }) },
  { id: "nengah", name: "Pak Nengah", fond: "classic", look: look({ skin: "#d9995f", hair: "short", hairColor: "#aab4bd", hat: "peci", face: "smile", top: "batik", bottom: "sarong", shoes: "sandals" }) },
  { id: "tagor", name: "Bang Tagor", fond: "street", look: look({ skin: "#8a5430", hair: "curly", beard: "full", face: "grin", hat: "cap", top: "tee", bottom: "cargo", shoes: "sneakers" }) },
  { id: "kusno", name: "Mbah Kusno", fond: "classic", look: look({ skin: "#c98b52", hair: "bald", beard: "goatee", hairColor: "#d5dbe0", face: "calm", top: "stripe", bottom: "jeans", shoes: "sandals" }) },
  { id: "basuki", name: "Koh Basuki", fond: "sport", look: look({ skin: "#f8d3ae", hair: "short", face: "calm", glasses: "shades", top: "montir", bottom: "jeans", shoes: "sneakers" }) },
];
export const caller: cat.Look = look({ skin: "#eebb8a", hair: "short", hairColor: "#2a2422", beard: "mustache", face: "grin", hat: "peci", glasses: "round", top: "leather", bottom: "black", shoes: "boots" });
export const CALLER = "Pak Sutan";

const nice = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
/** Bids go up by about a twenty-fifth of what the car is worth, in round numbers. */
export const stepFor = (value: number) => nice.findLast((n) => n <= Math.max(10, value * 0.045))!;
const rounded = (x: number, step: number) => Math.max(step, Math.round(x / step) * step);
/** What people think a car is worth: the price in the shop, a little less or more with the demand, and three fifths of what is on it. The hall never goes above the shop, so buying there to sell here loses money. */
export const valueOf = (model: string, extras: number, demand: number) => Math.floor((cat.carModel(model).price * Math.min(1, Math.max(0.75, 0.6 + 0.3 * demand)) + extras * 0.6) / 10) * 10;

export type Rival = { who: number; /** Never bids more than this. */ limit: number };
/** Who comes, and how far each of them goes: from a share of the value up to all of it, and 2% more for a kind of car they love. */
function crowd(seed: number, n: number, model: string, value: number, from: number): Rival[] {
  const r = random(seed * 31 + 17), k = cat.carModel(model).class;
  return bidders.map((_, who) => ({ who, at: r() })).sort((a, b) => a.at - b.at).slice(0, n).map(({ who }) => ({ who, limit: Math.floor(value * (from + (1 - from) * r() + (bidders[who].fond === k ? 0.02 : 0))) }));
}

/** `who` is a place in the list of bidders, or -1 for you. */
export type Bid = { who: number; amount: number; at: number };
export const YOU = -1;
type Sale = { seed: number; start: number; step: number; rivals: Rival[] };
/** The whole course of a sale from the opening on, with your bids in between. A rival who can still pay always answers, after one to seven seconds. */
export function bidding({ seed, start, step, rivals }: Sale, openedAt: number, mine: Pick<Bid, "amount" | "at">[] = []): { bids: Bid[]; endsAt: number } {
  const bids: Bid[] = []; let used = 0;
  for (;;) {
    const top = bids.at(-1), last = top?.at ?? openedAt, next = top ? top.amount + step : start, r = random(seed * 7919 + bids.length * 104_729 + 3), able = rivals.filter((x) => x.who !== top?.who && x.limit >= next);
    const rival = able.length ? able[Math.floor(r() * able.length)] : null, wait = r(), rivalAt = rival ? last + Math.round(1300 + (top ? 0 : 1200) + 5200 * wait ** 2.6) : Infinity, endsAt = last + (top ? AUCTION.sold : AUCTION.quiet), own = mine[used];
    if (own && own.at < Math.min(rivalAt, endsAt)) { bids.push({ who: YOU, ...own }); used++; continue; }
    if (!rival) return { bids, endsAt };
    // Now and then somebody who has plenty left skips a step.
    bids.push({ who: rival.who, amount: r() < 0.2 && rival.limit >= next + step * 2 ? next + step : next, at: rivalAt });
  }
}
export type Stage = "open" | "once" | "twice" | "over";
/** How a sale stands at this moment. `next` is the lowest bid that counts now. */
export type Standing = { bids: Bid[]; top?: Bid; next: number; stage: Stage; /** Until the hammer, if nobody bids any more. */ left: number; endsAt: number };
function standing(sale: Sale, all: { bids: Bid[]; endsAt: number }, openedAt: number, now: number): Standing {
  const bids = all.bids.filter((b) => b.at <= now), top = bids.at(-1), over = now >= all.endsAt, silent = now - (top?.at ?? openedAt);
  return { bids, top, next: top ? top.amount + sale.step : sale.start, stage: over ? "over" : top && silent >= AUCTION.twice ? "twice" : top && silent >= AUCTION.once ? "once" : "open", left: Math.max(0, (top ? AUCTION.sold : AUCTION.quiet) - silent), endsAt: all.endsAt };
}

/** A car of somebody else. Cars come two levels before they are in the shop, but not before the hall opens. */
export type Lot = Sale & { id: string; model: string; paint: string; coat: Text; rim?: string; fit?: cat.Fit; level: number; value: number; /** What it would cost new with all that is on it. */ fresh: number; story: Text };
const shelves = [cat.cars.filter((m) => m.price < 2500), cat.cars.filter((m) => m.price >= 2500 && m.price < 10_000), cat.cars.filter((m) => m.price >= 10_000 && m.price < 25_000), cat.cars.filter((m) => m.price >= 25_000)], strides = [5, 5, 3, 3];   // a stride may not divide its shelf, or some cars never come by
export const LOTS = shelves.length;
const stories: Text[] = [
  ["Satu pemilik sejak baru, hanya dipakai hari Minggu.", "One owner since it was new, and only driven on Sundays."], ["Dijual karena garasinya sudah penuh.", "For sale because the garage is full."],
  ["Bekas mobil klub, selalu dirawat ramai-ramai.", "Used to belong to a club. Everybody took care of it."], ["Pemiliknya mau pindah pulau, jadi mobilnya harus dapat rumah baru.", "The owner is moving to another island, so the car needs a new home."],
  ["Pernah juara harapan di lomba mobil kampung.", "Once got a prize for trying at a village car show."], ["Lama disimpan di bawah selimut di gudang.", "Spent years under a blanket in a shed."],
  ["Hadiah ulang tahun yang ternyata salah warna.", "A birthday present in the wrong color."], ["Baru turun mesin dan siap dibawa pulang.", "Fresh from an engine overhaul and ready to go home."],
  ["Suara klaksonnya terkenal sampai tiga kampung.", "Its horn is known in three villages."], ["Setiap goresannya sudah dipoles sampai hilang.", "Every scratch has been polished away."],
];
export const levelFor = (model: string) => Math.max(AUCTION.level, cat.carModel(model).level - 2);
export const sessionOf = (now: number) => Math.floor(now / AUCTION.every);
const lots = new Map<string, Lot>();
export function lotAt(session: number, slot: number): Lot {
  const id = `${session}-${slot}`, old = lots.get(id); if (old) return old;
  // Every shelf is walked through in its own order, so the same car does not come back soon.
  const shelf = shelves[slot], m = shelf[(session * strides[slot] + slot) % shelf.length], seed = session * LOTS + slot, r = random(seed * 53 + 7), one = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)], coat = one(coats);
  const rims = cat.rims.filter((x) => x.price <= m.price * 0.35), rim = rims.length && r() < 0.6 ? one(rims) : null, fit: cat.Fit = {}; let extras = rim?.price ?? 0;
  for (const slotName of ["body", "lights", "tires", "suspension", "glass"] as const) { const list = cat.parts.filter((p) => p.slot === slotName && p.price <= m.price * 0.2), p = list.length && r() < 0.4 ? one(list) : null; if (p) { fit[slotName] = p.id; extras += p.price; } }
  const value = valueOf(m.id, extras, mood(m.id, tickOf(session * AUCTION.every))), step = stepFor(value);
  const lot: Lot = { id, seed, model: m.id, paint: coat.paint, coat: coat.name, ...(rim && { rim: rim.id }), ...(Object.keys(fit).length && { fit }), level: levelFor(m.id), value, fresh: m.price + extras, story: one(stories), start: rounded(value * 0.4, step), step, rivals: crowd(seed, 4 + Math.floor(r() * 3), m.id, value, 0.6) };
  if (lots.size > 200) lots.clear(); lots.set(id, lot); return lot;
}
export function readLot(id: string): Lot | null { const [, session, slot] = /^(\d{1,9})-(\d)$/.exec(id) ?? []; return session && Number(slot) < LOTS ? lotAt(Number(session), Number(slot)) : null; }
/** The four of now. `over` are the ones you were at. */
export function hallNow(s: Pick<State, "auction">, now: number) { const session = sessionOf(now); return { session, ends: (session + 1) * AUCTION.every, lots: Array.from({ length: LOTS }, (_, i) => lotAt(session, i)).map((lot) => ({ ...lot, over: s.auction.done.includes(lot.id) })) }; }
/** The car as it stands on the stage and later in your garage. */
export const lotCar = (l: Lot): Omit<OwnedCar, "id" | "place"> => ({ model: l.model, paint: l.paint, ...(l.rim && { rim: l.rim, rims: [l.rim] }), ...(l.fit && { fit: l.fit, parts: Object.values(l.fit) }) });

/** The sale you are at. `held` is your highest bid. It is taken at once and comes back in full when somebody else gets the car. */
export type Live = { id: string; at: number; bids: { amount: number; at: number }[]; held: number };
export function liveNow(live: Live, now: number) { const lot = readLot(live.id)!; return { lot, ...standing(lot, bidding(lot, live.at, live.bids), live.at, now) }; }

/** A car of your own. How low it opens, and how long it stays: a longer sale is seen by more people, and a low start brings some more. */
export const starts = [{ id: "low", share: 0.4, more: 1, name: ["Rendah", "Low"] }, { id: "mid", share: 0.75, more: 0, name: ["Sedang", "Medium"] }, { id: "high", share: 0.9, more: 0, name: ["Tinggi", "High"] }] as const satisfies readonly { id: string; share: number; more: number; name: Text }[];
export const spans = [{ id: "flash", ms: 0, crowd: 4, name: ["Kilat", "Quick"] }, { id: "short", ms: 2 * HOUR, crowd: 6, name: ["2 jam", "2 hours"] }, { id: "long", ms: 8 * HOUR, crowd: 9, name: ["8 jam", "8 hours"] }] as const satisfies readonly { id: string; ms: number; crowd: number; name: Text }[];
export type StartId = (typeof starts)[number]["id"]; export type SpanId = (typeof spans)[number]["id"];
export const isStart = (x: unknown): x is StartId => starts.some((s) => s.id === x), isSpan = (x: unknown): x is SpanId => spans.some((s) => s.id === x);
const startOf = (id: StartId) => starts.find((x) => x.id === id)!, spanOf = (id: SpanId) => spans.find((x) => x.id === id)!;
export const comers = (start: StartId, span: SpanId) => spanOf(span).crowd + startOf(start).more;
export const openingBid = (value: number, start: StartId) => rounded(value * startOf(start).share, stepFor(value));
/** What the hall keeps, and what is left for you. */
export const feeOf = (price: number) => Math.ceil(price * AUCTION.fee), yours = (price: number) => price - feeOf(price);

export type Mine = { car: OwnedCar; seed: number; value: number; start: StartId; span: SpanId; at: number };
const saleOf = ({ car, seed, value, start, span }: Pick<Mine, "seed" | "value" | "start" | "span"> & { car: Pick<OwnedCar, "model"> }): Sale => ({ seed, start: openingBid(value, start), step: stepFor(value), rivals: crowd(seed, comers(start, span), car.model, value, 0.45) });
/** A quick sale goes like one of the hall. A longer one has the same bids, spread over the hours. */
export function mineNow(m: Mine, now: number) {
  const sale = saleOf(m), ms = spanOf(m.span).ms, quick = bidding(sale, m.at), n = quick.bids.length, r = random(m.seed * 13 + 5);
  const all = ms ? { bids: quick.bids.map((b, i) => ({ ...b, at: m.at + Math.round(((i + 0.2 + 0.7 * r()) / n) * ms * 0.97) })), endsAt: m.at + ms } : quick;
  const st = standing(sale, all, m.at, now); return { ...sale, ...st, ...(ms && { stage: st.stage === "over" ? ("over" as const) : ("open" as const), left: Math.max(0, all.endsAt - now) }) };
}
/** What to expect before you sign: how often it sells, and between what prices, after the hall took its share. From 400 sales by the same rules. */
export function forecast(model: string, value: number, start: StartId, span: SpanId) {
  const n = 400, paid = Array.from({ length: n }, (_, i) => bidding(saleOf({ car: { model }, seed: i * 97 + 11, value, start, span }), 0).bids.at(-1)?.amount).filter((x) => x !== undefined).map(yours).sort((a, b) => a - b), at = (p: number) => paid[Math.min(paid.length - 1, Math.floor(paid.length * p))] ?? 0;
  return { chance: Math.floor((paid.length / n) * 100), low: at(0.1), high: at(0.9) };
}
/** How many more cars of your own today. */
export const slotsLeft = (s: Pick<State, "auction">, now: number) => AUCTION.perDay - (s.auction.day === new Date(now).toISOString().slice(0, 10) ? s.auction.n : 0);
/** Something to collect there: a car, coins that come back, or the result of your own sale. */
export const hallCalls = (s: Pick<State, "auction">, now: number) => (!!s.auction.live?.held && liveNow(s.auction.live, now).stage === "over") || (!!s.auction.mine && mineNow(s.auction.mine, now).stage === "over");

/** Where the four stand, where your own car stands, and the furniture. */
export const SPOTS: [x: number, y: number][] = [[1, 4], [1, 8], [6, 4], [6, 8]], OWN_SPOT: [x: number, y: number] = [10, 1];
const things: [string, number, number][] = [["rostrum", 1, 0], ["plant", 0, 0], ["plant", 13, 0], ["plant", 0, 13], ["seats", 11, 5], ["seats", 11, 8], ["plant", 13, 13]];
/** The hall in the shape of a garage, so the same scene draws it. It is never saved: its wall and furniture are not things a player can have. */
export function hallRoom(s: Pick<State, "auction">, session: number): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: State["items"] } {
  const put = ([x, y]: readonly number[]): Place => ({ x, y, turn: 0 }), mine = s.auction.mine;
  return { name: "LELANG", lot: 2, avatar: caller, room: { floor: "carpet" as cat.RoomStyleId<"floor">, wall: "hall" as cat.RoomStyleId<"wall"> }, items: things.map(([item, x, y], i) => ({ id: `hall-i${i}`, item, place: put([x, y]) })),
    cars: [...SPOTS.map((at, i) => { const l = lotAt(session, i); return { id: l.id, ...lotCar(l), place: put(at) }; }), ...(mine ? [{ ...mine.car, dirt: 0, place: put(OWN_SPOT) }] : [])] };
}
