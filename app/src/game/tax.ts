// Taxes, once a month: for your cars, for land and buildings, for your businesses, for the signs on them, and for luxury.
// The owner of the game asked for a due date, a history, paying by hand or by itself, and a fine for whoever is late.
// A month of the game is one real week, from Monday to Monday. Only the last month you played in is counted, so nobody comes back to a pile of bills, and a month never costs more than a share of what came in.
import { dueAt, topParts } from "./audio.ts";
import { topPieces } from "./interior.ts";
import { topLamps } from "./volt.ts";
import { isElectric } from "./charge.ts";
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { lands, landOf, plotOf } from "./land.ts";
import { weekEnd, weekOf } from "./league.ts";
import { lofts } from "./loft.ts";

type Text = readonly [string, string];
const DAY = 86_400_000;
/** `cap`: the most a month can cost, as a share of the coins that came in. `late`: the fine for every week that has begun, up to `most`. */
export const TAX = { level: 5, cap: 0.15, grace: 4 * DAY, late: 0.1, most: 0.5, log: 12, /** From this price on a car is a luxury. */ rich: 60_000, sign: 25, rim: 20, part: 12 } as const;
export type TaxId = "car" | "land" | "biz" | "sign" | "luxury";
export const taxes: { id: TaxId; name: Text; short: Text; says: Text }[] = [
  { id: "car", name: ["Pajak Mobil (PKB)", "Car Tax"], short: ["Mobil", "Cars"], says: ["0,3% dari harga mobil. Mobil kedua dan seterusnya naik bertahap, mobil listrik jauh lebih murah.", "0.3% of the price of a car. Every further car pays a little more, electric cars far less."] },
  { id: "land", name: ["Pajak Bangunan (PBB)", "Property Tax"], short: ["Bangunan", "Property"], says: ["1% dari harga lahan usaha, ditambah garasi dan lantai atasnya.", "1% of the price of your business land, plus the garage and its upper floor."] },
  { id: "biz", name: ["Pajak Usaha (PPh UMKM)", "Business Tax"], short: ["Usaha", "Business"], says: ["0,5% dari uang yang masuk bulan ini, kalau kamu punya usaha.", "0.5% of what came in this month, if you own a business."] },
  { id: "sign", name: ["Pajak Reklame", "Sign Tax"], short: ["Reklame", "Signs"], says: [`${TAX.sign} koin untuk setiap papan nama usaha yang berdiri.`, `${TAX.sign} coins for the sign on every business.`] },
  { id: "luxury", name: ["Pajak Barang Mewah", "Luxury Tax"], short: ["Mewah", "Luxury"], says: ["Untuk mobil mulai 60.000 koin, pelek eksklusif, serta audio dan interior kelas High.", "For cars from 60,000 coins on, exclusive rims, and audio and interiors in the High tier."] },
];
export type Sums = Record<TaxId, number>;
/** `off` is what the cap took away. */
export type TaxBill = Sums & { week: number; off: number; due: number; paid?: number; fine?: number };
export type Tax = { /** The month that is being counted, 0 before it begins. */ week: number; /** Coins that had come in when it began. */ mark: number; auto: boolean; /** The newest first. */ bills: TaxBill[] };
export const newTax = (): Tax => ({ week: 0, mark: 0, auto: false, bills: [] });

/** One car in the first row pays less than the same car as number ten. */
const steps = (i: number) => Math.min(2, 1 + i * 0.05);
export const carTax = (model: string, i: number) => { const m = cat.carModel(model), n = m.price * 0.003 * steps(i) * (isElectric({ model }) ? 0.2 : 1); return Math.max(5, Math.round(n)); };
type Seen = Pick<State, "cars" | "land" | "lot" | "loft" | "stats" | "tax">;
const here = (s: Pick<State, "land">, now: number) => lands.filter((l) => { const p = plotOf(s, l.id); return p && now >= p.ready; });
export const luxuryOf = (c: State["cars"][number]) => { const m = cat.carModel(c.model), rims = cat.gemRims.filter((r) => c.rims?.includes(r.id)).length; return (m.price >= TAX.rich ? Math.round(m.price * 0.003) : 0) + rims * TAX.rim + (topParts(c.audio) + topPieces(c.interior) + topLamps(c.lamps)) * TAX.part; };
/** What every tax comes to if the month ended now, before the cap. */
export function sumsNow(s: Seen, now: number): Sums {
  const open = here(s, now), dear = [...s.cars].sort((a, b) => cat.carModel(b.model).price - cat.carModel(a.model).price), floor = s.loft.size ? lofts[s.loft.size - 1].price : 0;
  return { car: dear.reduce((n, c, i) => n + carTax(c.model, dear.length - 1 - i), 0), land: Math.round(s.land.reduce((n, p) => n + landOf(p.id).price * 0.01, 0) + (cat.lots[s.lot].price + floor) * 0.003), biz: open.length ? Math.round(income(s) * 0.005) : 0, sign: open.length * TAX.sign, luxury: s.cars.reduce((n, c) => n + luxuryOf(c), 0) };
}
/** Coins that came in this month. */
export const income = (s: Pick<State, "stats" | "tax">) => Math.max(0, s.stats.money.in - s.tax.mark);
const all = (x: Sums) => taxes.reduce((n, k) => n + x[k.id], 0);
/** The bill of this month as it looks now. */
export function nextBill(s: Seen, now: number): TaxBill { const x = sumsNow(s, now), sum = all(x), week = s.tax.week || weekOf(now); return { ...x, week, off: Math.max(0, sum - Math.floor(income(s) * TAX.cap)), due: weekEnd(week) + TAX.grace }; }
export const taxSum = (b: TaxBill) => all(b) - b.off;
/** The fine right now, or the one that was paid. */
export function fineOf(b: TaxBill, now: number) { if (b.paid !== undefined) return b.fine ?? 0; const late = now - b.due; return late <= 0 ? 0 : Math.ceil(taxSum(b) * Math.min(TAX.most, TAX.late * Math.ceil(late / (7 * DAY)))); }
export const owed = (t: Pick<Tax, "bills">) => t.bills.filter((b) => b.paid === undefined);
/** Closes the month that is over. It must run before anything else changes the garage. */
export function settleTax(s: Seen & Pick<State, "level">, now: number) {
  const t = s.tax, week = weekOf(now); if (t.week && week <= t.week) return;
  if (t.week && s.level >= TAX.level) { const b = nextBill(s, weekEnd(t.week) - 1); b.due = dueAt(week, TAX.grace, now); if (taxSum(b) > 0) t.bills = [b, ...t.bills].filter((x, i) => i < TAX.log || x.paid === undefined).slice(0, 60); }
  t.week = week; t.mark = s.stats.money.in;
}
/** The taxes as they are now, without changing the save. */
export const taxNow = (s: Seen & Pick<State, "level">, now: number): Tax => { if (s.tax.week && weekOf(now) <= s.tax.week) return s.tax; const x = { ...s, tax: structuredClone(s.tax) }; settleTax(x, now); return x.tax; };

export const isTax = (x: unknown): x is Tax => {
  const t = x as Tax, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  return !!t && typeof t === "object" && whole(t.week) && whole(t.mark) && typeof t.auto === "boolean" && Array.isArray(t.bills) && t.bills.length <= 60 && t.bills.every((b) => b && [b.week, b.off, b.due, ...taxes.map((k) => b[k.id])].every(whole) && b.off <= all(b) && (b.paid === undefined || whole(b.paid)) && (b.fine === undefined || whole(b.fine)));
};
