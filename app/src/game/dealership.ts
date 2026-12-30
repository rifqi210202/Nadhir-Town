// What every car dealer does besides selling: service, a test drive, a promotion that changes every week, and taking your car in part payment.
// There are 37 dealers: Ferrari, and the 36 electric brands. Each has a price list and a trade-in policy of its own, and both follow from its name, so nothing here is saved.
import * as cat from "./catalog.ts";
import { careFor, isElectric } from "./charge.ts";
import { lineup } from "./dealer.ts";
import { brandOf, brands, evModel, evToday, hash } from "./ev.ts";
import { weekEnd, weekOf } from "./league.ts";
import { demand, tickOf } from "./market.ts";
import type { OwnedCar, State } from "./engine.ts";
type Text = readonly [string, string];

export const FERRARI = "ferrari";
export type Dealer = { id: string; name: string; electric: boolean; luxury: boolean; color: string; /** What service costs here, times the price of the workshop. Always more than that, because here nobody waits. */ rate: number; /** The share of the market price it pays for a car: of its own brand, and of any other. */ own: number; other: number };
// A place in a row, by the hash of the name: so no two dealers have the same rate, and none the same pair of shares.
const row = [FERRARI, ...brands.map((b) => b.id)].sort((a, b) => hash(`rate:${a}`) - hash(`rate:${b}`)), daily = row.filter((id) => id !== FERRARI && !brandOf(id).luxury), posh = row.filter((id) => id !== FERRARI && brandOf(id).luxury);
export const dealers: Dealer[] = [FERRARI, ...brands.map((b) => b.id)].map((id) => {
  const b = id === FERRARI ? null : brandOf(id), at = row.indexOf(id), rate = !b ? 2.4 : b.luxury ? 1.6 + posh.indexOf(id) * 0.05 : 1.1 + daily.indexOf(id) * 0.015;
  return { id, name: b?.name ?? "Ferrari", electric: !!b, luxury: b?.luxury ?? true, color: b?.color ?? "#d3121d", rate: Math.round(rate * 100) / 100, other: 64 + (at % 7), own: 75 + (at % 6) };
});
const byId = new Map(dealers.map((d) => [d.id, d]));
export const isDealer = (id: string) => byId.has(id);
export const dealerOf = (id: string) => byId.get(id)!;
/** A car that was made by this brand. BMW, Nissan and a few others make petrol cars too. */
export const ownBrand = (d: Dealer, model: string) => (isElectric({ model }) ? evModel(model)?.brand === d.id : cat.carModel(model).name.toLowerCase().startsWith(`${d.name.toLowerCase()} `));
/** Ferrari looks after every petrol car and the electric dealers after every electric one. A brand always takes its own cars. */
export const servesHere = (d: Dealer, model: string) => isElectric({ model }) === d.electric || ownBrand(d, model);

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
export const stockOf = (id: string, now: number): Stock[] => (id === FERRARI ? lineup(weekOf(now)).map(({ model, paint, rim }) => ({ model, paint, ...(rim && { rim }) })) : evToday(id, new Date(now).toISOString().slice(0, 10)).map((model) => ({ model, paint: evModel(model)!.paint })));
export type Swap = { /** The new car, what the promotion takes off, and what is left. */ price: number; off: number; ask: number; /** Your car on the market today, but never above the price of a new one. */ market: number; /** The share the dealer pays, in percent, and how much of that is the promotion. */ share: number; plus: number; /** Half of what the parts on it cost. */ extras: number; value: number; /** What you still pay. */ pay: number };
/** The whole sum. `extras` is what the parts on the old car cost once. */
export function tradeIn(d: Dealer, old: Pick<OwnedCar, "model" | "promo">, extras: number, model: string, market: State["market"], now: number): Swap {
  const promo = promoOf(d.id, now), price = cat.carModel(model).price;
  return swapOf(d, old, extras, price, promo.kind === "cash" ? Math.round((price * promo.off) / 100) : 0, () => (promo.kind === "trade" ? promo.plus : 0), market, now);
}
/** The same sum for any price and any extra percents. The motor show uses it too. */
export function swapOf(d: Dealer, old: Pick<OwnedCar, "model" | "promo">, extras: number, price: number, off: number, bonus: (own: boolean) => number, market: State["market"], now: number): Swap {
  const own = ownBrand(d, old.model), plus = bonus(own), share = (own ? d.own : d.other) + plus;
  // The market sets the start. So nobody buys a car there on a quiet day and brings it here for more. A car from the motor show counts for what it cost there.
  const worth = Math.floor((cat.carModel(old.model).price * (100 - (old.promo ?? 0)) * Math.min(1, demand(market, old.model, tickOf(now)))) / 100), half = Math.floor(extras / 2), value = Math.floor((worth * share) / 100) + half;
  return { price, off, ask: price - off, market: worth, share, plus, extras: half, value, pay: price - off - value };
}
