// What every car dealer does besides selling: service, a test drive, a promotion that changes every week, and taking your car in part payment.
// There are 84 dealers: Ferrari, the 36 electric brands, the 34 petrol brands of ice.ts, and the 13 sports car dealers of sport.ts. A brand that makes both has two. Each has prices and a trade-in policy of its own, and both follow from its name, so nothing here is saved.
import * as cat from "./catalog.ts";
import { careFor, isElectric } from "./charge.ts";
import { lineup } from "./dealer.ts";
import { brandOf, brands, evModel, evToday, hash } from "./ev.ts";
import { gasBrand, gasBrands, gasModel, gasToday, isGasDealer, plainBrand } from "./ice.ts";
import { isSportDealer, sportDealer, sportDealers, sportToday } from "./sport.ts";
import { weekEnd, weekOf } from "./league.ts";
import { demand, tickOf } from "./market.ts";
import type { OwnedCar, State } from "./engine.ts";
type Text = readonly [string, string];

export const FERRARI = "ferrari";
export type Dealer = { id: string; name: string; electric: boolean; /** Sells and services petrol and electric cars. */ both?: true; /** The brand, where the name of the dealer says more than that. */ maker?: string; luxury: boolean; color: string; /** What service costs here, times the price of the workshop. Always more than that, because here nobody waits. */ rate: number; /** The share of the market price it pays for a car: of its own brand, and of any other. */ own: number; other: number };
// A place in a row, by the hash of the name: so no two dealers have the same rate, and none the same pair of shares.
const row = [FERRARI, ...brands.map((b) => b.id)].sort((a, b) => hash(`rate:${a}`) - hash(`rate:${b}`)), daily = row.filter((id) => id !== FERRARI && !brandOf(id).luxury), posh = row.filter((id) => id !== FERRARI && brandOf(id).luxury);
const old: Dealer[] = [FERRARI, ...brands.map((b) => b.id)].map((id) => {
  const b = id === FERRARI ? null : brandOf(id), at = row.indexOf(id), rate = !b ? 2.4 : b.luxury ? 1.6 + posh.indexOf(id) * 0.05 : 1.1 + daily.indexOf(id) * 0.015;
  return { id, name: b?.name ?? "Ferrari", electric: !!b, luxury: b?.luxury ?? true, color: b?.color ?? "#d3121d", rate: Math.round(rate * 100) / 100, other: 64 + (at % 7), own: 75 + (at % 6) };
});
// The petrol dealers came later and have a row of their own, so the others keep their rates.
const pumps = gasBrands.map((b) => b.id).sort((a, b) => hash(`rate:${a}`) - hash(`rate:${b}`)), plainPumps = pumps.filter((id) => !gasBrand(id).luxury), poshPumps = pumps.filter((id) => gasBrand(id).luxury);
// So did the sports car dealers.
const fast = sportDealers.map((d) => d.id).sort((a, b) => hash(`rate:${a}`) - hash(`rate:${b}`)), plainFast = fast.filter((id) => !sportDealer(id).luxury), poshFast = fast.filter((id) => sportDealer(id).luxury);
export const dealers: Dealer[] = [...old, ...gasBrands.map(({ id, name, luxury, color }): Dealer => { const at = pumps.indexOf(id); return { id, name, electric: false, luxury, color, rate: Math.round((luxury ? 1.62 + poshPumps.indexOf(id) * 0.05 : 1.08 + plainPumps.indexOf(id) * 0.02) * 100) / 100, other: 64 + (at % 7), own: 75 + (at % 6) }; }),
  ...sportDealers.map(({ id, name, maker, luxury, color, electric, both }): Dealer => { const at = fast.indexOf(id); return { id, name, maker, electric, ...(both && { both: true as const }), luxury, color, rate: Math.round((luxury ? 1.66 + poshFast.indexOf(id) * 0.06 : 1.14 + plainFast.indexOf(id) * 0.03) * 100) / 100, other: 64 + (at % 7), own: 75 + (at % 6) }; })];
const byId = new Map(dealers.map((d) => [d.id, d]));
export const isDealer = (id: string) => byId.has(id);
export const dealerOf = (id: string) => byId.get(id)!;
/** A car that was made by this brand. BMW, Nissan and a few others make petrol cars too. */
export const ownBrand = (d: Dealer, model: string) => (isElectric({ model }) && evModel(model)?.brand === plainBrand(d.id)) || cat.carModel(model).name.toLowerCase().startsWith(`${(d.maker ?? d.name).toLowerCase()} `);
/** Ferrari and the petrol dealers look after every petrol car, and the electric dealers after every electric one. A sports car dealer that sells both looks after both. A brand always takes its own cars. */
export const servesHere = (d: Dealer, model: string) => !!d.both || isElectric({ model }) === d.electric || ownBrand(d, model);

/* ---------- the price of a car ---------- */
const WEEK = 7 * 86_400_000;
/** The first week of the game's calendar. A month of the game is one real week, from Monday to Monday. */
export const START_WEEK = weekOf(Date.UTC(2026, 11, 28, 12));
/** Every dealer sets its prices again after so many months of the game, each in a month of its own. A price list that you took home keeps its prices for just as long. The lowest step stays above the smallest discount of the motor show, so the show is always cheaper. */
export const PRICE = { months: 6, lock: 6 * WEEK, month: WEEK, steps: [-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9, 10] } as const;
const turnOf = (id: string) => hash(`turn:${id}`) % PRICE.months;
/** How often this dealer has set new prices. */
export const periodOf = (id: string, now: number) => Math.max(0, Math.floor((weekOf(now) - START_WEEK + turnOf(id)) / PRICE.months));
/** When it does so again. */
export const nextPrices = (id: string, now: number) => weekEnd(START_WEEK + (periodOf(id, now) + 1) * PRICE.months - turnOf(id) - 1);
const steps = new Map<string, number>();
/** Percents above or below the usual price in a period. The first one has the usual prices, and two in a row are never the same. */
function stepOf(id: string, period: number): number {
  if (period <= 0) return 0; const key = `${id}:${period}`, had = steps.get(key); if (had !== undefined) return had;
  const l = PRICE.steps, at = hash(`price:${key}`) % l.length, step = l[at] === stepOf(id, period - 1) ? l[(at + 1) % l.length] : l[at]; steps.set(key, step); return step;
}
/** The dealer that sets the price of a car. The petrol cars of the shop keep their price for good, also when a petrol dealer shows them. */
const sellerOf = (model: string) => evModel(model)?.brand ?? gasModel(model)?.brand ?? (cat.carModel(model).name.startsWith("Ferrari ") ? FERRARI : null);
/** The dealer that this price comes from, when you ask at a dealer or at the booth of its brand. */
const asked = (id: string, model: string) => { if (isSportDealer(id)) return sportDealer(id).models.includes(model) ? id : null; const by = sellerOf(model); return by && (by === id || plainBrand(by) === id) ? by : null; };
/** The price of a car at this dealer today. */
export const listPrice = (id: string, model: string, now: number) => { const { price } = cat.carModel(model); const by = asked(id, model); return by ? Math.round((price * (100 + stepOf(by, periodOf(by, now)))) / 1000) * 10 : price; };
/** The mark on a car that cost less than usual, so it also sells for that much less. */
export const markOf = (model: string, paid: number): { promo?: number } => { const n = Math.ceil(100 - (paid * 100) / cat.carModel(model).price); return n > 0 ? { promo: n } : {}; };

/** What the dealers call the work. It is the same part that the workshop looks after. */
const petrol: Record<cat.CareId, Text> = { oil: ["Ganti oli mesin", "Engine oil change"], plugs: ["Tune-up mesin", "Engine tune-up"], brakes: ["Ganti kampas rem", "New brake pads"], filter: ["Ganti filter udara", "New air filter"], align: ["Spooring dan balancing", "Alignment and balancing"], aki: ["Ganti aki", "New battery"], gear: ["Ganti oli transmisi", "Gearbox oil change"] };
const electric: Record<cat.CareId, Text> = { oil: ["Inspeksi baterai", "Battery inspection"], plugs: ["Servis pendingin baterai", "Battery coolant service"], brakes: ["Kampas rem regeneratif", "Regenerative brake pads"], filter: ["Filter kabin AC", "Cabin air filter"], align: ["Rotasi dan balancing ban", "Tire rotation and balancing"], aki: ["Update software dan BMS", "Software and BMS update"], gear: ["Cek motor dan port cas", "Motor and charging port check"] };
export const serviceName = (model: string, id: cat.CareId): Text => (isElectric({ model }) ? electric : petrol)[id];

/* ---------- the promotion of the week ---------- */
export type Promo = { week: number; ends: number } & ({ kind: "part"; part: cat.CareId; off: number } | { kind: "all"; off: number } | { kind: "bonus"; part: cat.CareId; gift: cat.CareId } | { kind: "trade"; plus: number } | { kind: "cash"; off: number });
const kinds = ["part", "all", "bonus", "trade", "cash"] as const, parts = cat.care.map((k) => k.id);
/** The same for everybody. The kind moves on by one each week, so a dealer never has the same promotion twice in a row. */
export function promoOf(id: string, now: number): Promo {
  const week = weekOf(now), ends = weekEnd(week), h = hash(`${week}:promo:${id}`), kind = kinds[(hash(id) + week) % kinds.length], part = parts[h % parts.length], n = Math.floor(h / 64);
  if (kind === "part") return { week, ends, kind, part, off: 30 + 5 * (n % 5) };
  if (kind === "all") return { week, ends, kind, off: 10 + 5 * (n % 4) };
  if (kind === "bonus") return { week, ends, kind, part, gift: parts[(parts.indexOf(part) + 1 + (n % (parts.length - 1))) % parts.length] };
  return kind === "trade" ? { week, ends, kind, plus: 3 + (n % 3) } : { week, ends, kind, off: 3 + (n % 6) };
}

/* ---------- service ---------- */
export type Line = { id: cat.CareId; /** At this dealer without the promotion. */ full: number; price: number; /** Comes for nothing with the work of the week. */ gift?: true };
/** The work on a car and what it costs here this week. A part that was just done is left out, so a second press pays nothing. */
export function serviceBill(d: Dealer, car: Pick<OwnedCar, "model" | "care">, chosen: readonly cat.CareId[], now: number, /** Percents of a voucher and of a friend of the house, see hrd.ts. */ cut = 0): { lines: Line[]; total: number } {
  const promo = promoOf(d.id, now), used = (id: cat.CareId) => { const c = car.care?.[id]; return !!c && (c.races > 0 || now - c.at >= cat.WEAR.days * 86_400_000 * 0.02); };
  const list = careFor(car).filter((k) => used(k.id)), bonus = promo.kind === "bonus" && chosen.includes(promo.part) && list.some((k) => k.id === promo.part) ? promo.gift : null;
  const lines = list.filter((k) => chosen.includes(k.id) || k.id === bonus).map((k): Line => {
    const full = Math.round(k.price * d.rate), off = promo.kind === "all" || (promo.kind === "part" && promo.part === k.id) ? promo.off : 0;
    return k.id === bonus ? { id: k.id, full, price: 0, gift: true } : { id: k.id, full, price: Math.round((full * (100 - off) * (100 - cut)) / 10_000) };
  });
  return { lines, total: lines.reduce((n, l) => n + l.price, 0) };
}

/* ---------- trade-in ---------- */
/** The cars a dealer has today: what can be bought, driven and taken for your own. */
export type Stock = { model: string; paint: string; rim?: string };
export const stockOf = (id: string, now: number): Stock[] => (id === FERRARI ? lineup(weekOf(now)).map(({ model, paint, rim }) => ({ model, paint, ...(rim && { rim }) })) : (isSportDealer(id) ? sportToday : isGasDealer(id) ? gasToday : evToday)(id, new Date(now).toISOString().slice(0, 10)).map((model) => ({ model, paint: cat.carModel(model).paint })));
export type Swap = { /** The new car, what the promotion takes off, and what is left. */ price: number; off: number; ask: number; /** Your car on the market today, but never above the price of a new one. */ market: number; /** The share the dealer pays, in percent, and how much of that is the promotion. */ share: number; plus: number; /** Half of what the parts on it cost. */ extras: number; value: number; /** What you still pay. */ pay: number };
/** The whole sum. `extras` is what the parts on the old car cost once. */
export function tradeIn(d: Dealer, old: Pick<OwnedCar, "model" | "promo">, extras: number, model: string, market: State["market"], now: number, /** From a price list in the bag, see `askOf` in bag.ts. */ price = listPrice(d.id, model, now)): Swap {
  const promo = promoOf(d.id, now);
  return swapOf(d, old, extras, price, promo.kind === "cash" ? Math.round((price * promo.off) / 100) : 0, () => (promo.kind === "trade" ? promo.plus : 0), market, now);
}
/** The same sum for any price and any extra percents. The motor show uses it too. */
export function swapOf(d: Dealer, old: Pick<OwnedCar, "model" | "promo">, extras: number, price: number, off: number, bonus: (own: boolean) => number, market: State["market"], now: number): Swap {
  const own = ownBrand(d, old.model), plus = bonus(own), share = (own ? d.own : d.other) + plus;
  // The market sets the start. So nobody buys a car there on a quiet day and brings it here for more. A car from the motor show counts for what it cost there.
  const worth = Math.floor((cat.carModel(old.model).price * (100 - (old.promo ?? 0)) * Math.min(1, demand(market, old.model, tickOf(now)))) / 100), half = Math.floor(extras / 2), value = Math.floor((worth * share) / 100) + half;
  return { price, off, ask: price - off, market: worth, share, plus, extras: half, value, pay: price - off - value };
}

/* ---------- test drives ---------- */
/** At a petrol dealer a test drive is free, so many times a day. The electric dealers do not count, because there a lap costs no fuel. */
export const TRIAL = { perDay: 3 } as const;
export type Trials = { day: string; by: Record<string, number> };
export const NO_TRIALS: Trials = { day: "", by: {} };
/** How many are left at this dealer today, or null where nobody counts. */
export const drivesLeft = (s: Pick<State, "trials">, id: string, now: number) => (dealerOf(id).electric ? null : TRIAL.perDay - (s.trials.day === new Date(now).toISOString().slice(0, 10) ? s.trials.by[id] ?? 0 : 0));
export const isTrials = (x: unknown): x is Trials => { const y = x as Trials; return !!y && typeof y === "object" && typeof y.day === "string" && !!y.by && typeof y.by === "object" && !Array.isArray(y.by) && Object.entries(y.by).every(([id, n]) => isDealer(id) && !dealerOf(id).electric && Number.isInteger(n) && n >= 1 && n <= TRIAL.perDay); };
