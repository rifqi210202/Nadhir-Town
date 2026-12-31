// The personnel office of every dealer: the 36 in the EV District, the 34 in the Petrol District, and Ferrari. Every month somebody leaves and somebody applies, and you talk about the pay.
// A month of the game is one real week, from Monday to Monday, like the offers of the dealers. The dealers pay the wages themselves; you get a fee for every person you bring in.
// People, moods and answers follow from the brand and the month, so a dealer that you never visited still has a history, and only the dealers you worked for are saved.
import { hash } from "./ev.ts";
import { dealerOf, dealers, isDealer, START_WEEK } from "./dealership.ts";
import { plainBrand } from "./ice.ts";
import { couponFor } from "./fair.ts";
import { weekEnd, weekOf } from "./league.ts";
import { riders } from "./taxi.ts";
import type { State } from "./engine.ts";
type Text = readonly [string, string];

/** `seats` people work at a dealer. `tries` offers to somebody who applies. `fee` is what a new colleague pays you. `perks` are percents off the service, from that reputation on. */
export const HRD = { tries: 3, fee: 90, luxury: 30, log: 12, budget: 1.12, perks: [[80, 10], [65, 5]] as const, /** Offers in percent of the usual pay. */ offers: [80, 90, 100, 110, 120] as const, raises: [5, 10, 15] as const } as const;
export const roles: { name: Text; pay: number }[] = [
  { name: ["Sales mobil listrik", "EV sales"], pay: 620 }, { name: ["Teknisi baterai", "Battery technician"], pay: 760 }, { name: ["Penasihat servis", "Service adviser"], pay: 580 },
  { name: ["Pemandu test drive", "Test drive guide"], pay: 500 }, { name: ["Operator pengecasan", "Charging operator"], pay: 460 },
];
/** The same work with the same pay at a petrol dealer. */
const petrolRoles: Text[] = [["Sales mobil bensin", "Petrol car sales"], ["Teknisi mesin", "Engine technician"], ["Penasihat servis", "Service adviser"], ["Pemandu test drive", "Test drive guide"], ["Petugas bensin dan ban", "Fuel and tire attendant"]];
export const roleName = (brand: string, role: number): Text => (dealerOf(brand).electric ? roles[role].name : petrolRoles[role]);
/** `who` is a number that says everything about a person: the face, the name and what they hope to earn. */
export type Staff = { role: number; who: number; pay: number; /** 0 to 100. */ mood: number; since: number; /** The month of the last talk about pay. */ talk?: number };
export type Job = { role: number; who: number; left: number; /** The last offer that was turned down. */ last?: number };
export type Entry = { m: number; k: "in" | "auto" | "out" | "walk" | "raise" | "no"; who: number; role: number; pay?: number; why?: number };
export type Shop = { m: number; rep: number; team: Staff[]; jobs: Job[]; log: Entry[] };
export type Hrd = { shops: Record<string, Shop>; hired: number; paid: number; /** The last month whose report you have seen. */ seen: number };
export const NO_HRD: Hrd = { shops: {}, hired: 0, paid: 0, seen: 0 };
/** Why somebody leaves. The first one is about the pay or the mood, the others happen to everybody. */
export const reasons: Text[] = [["merasa gajinya kurang", "was not happy with the pay"], ["pindah kota", "is moving to another town"], ["lanjut kuliah", "is going back to school"], ["membuka usaha sendiri", "is starting a business"], ["ingin dekat dengan keluarga", "wants to be near the family"], ["pensiun", "is retiring"]];

const START = START_WEEK, clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n)), ten = (n: number) => Math.round(n / 10) * 10;
/** The number of the month, from 1. */
export const monthOf = (now: number) => Math.max(1, weekOf(now) - START + 1);
export const monthEnds = (now: number) => weekEnd(weekOf(now));
export const personOf = (who: number) => { const r = riders[who % riders.length]; return { name: `${r.name} ${"ABDFGHKLMNPRSTW"[Math.floor(who / 97) % 15]}.`, look: r.look }; };
/** What this work usually pays at this dealer in a month. */
export const usual = (brand: string, role: number) => ten(roles[role].pay * (dealerOf(brand).luxury ? 1.35 : 1) * (0.94 + (hash(`pay:${brand}`) % 13) / 100));
/** What somebody who applies hopes for. */
export const hopes = (brand: string, j: Pick<Job, "role" | "who">) => ten((usual(brand, j.role) * (92 + (Math.floor(j.who / 31) % 22))) / 100);
export const payroll = (x: Pick<Shop, "team">) => x.team.reduce((n, p) => n + p.pay, 0);
/** What the office may spend on wages in a month. A dealer with a good name may spend a little more. */
export const budgetOf = (brand: string, x: Pick<Shop, "rep">) => ten(roles.reduce((n, _, i) => n + usual(brand, i), 0) * (HRD.budget + (x.rep - 50) / 1000));
export const moodOf = (x: Pick<Shop, "team">) => (x.team.length ? Math.round(x.team.reduce((n, p) => n + p.mood, 0) / x.team.length) : 0);
export const perkOf = (x: Pick<Shop, "rep">) => HRD.perks.find(([rep]) => x.rep >= rep)?.[1] ?? 0;

const note = (x: Shop, e: Entry) => { x.log = [e, ...x.log].slice(0, HRD.log); };
/** Somebody leaves at the start of a month, and somebody else applies for the place. */
function turn(brand: string, x: Shop) {
  const dice = (p: Staff, what: string) => hash(`${brand}:${x.m}:${p.who}:${what}`), low = moodOf(x) < 45, going = [...x.team].sort((a, b) => a.mood + (dice(a, "go") % 40) - b.mood - (dice(b, "go") % 40)).slice(0, low ? 2 : 1);
  for (const p of going) { x.team = x.team.filter((q) => q !== p); note(x, { m: x.m, k: "out", who: p.who, role: p.role, why: p.mood < 45 ? 0 : 1 + (dice(p, "why") % (reasons.length - 1)) }); x.jobs.push({ role: p.role, who: hash(`${brand}:${x.m}:${p.role}:new`), left: HRD.tries }); }
}
/** The first month of a dealer. */
function first(brand: string): Shop {
  const x: Shop = { m: 1, rep: 45 + (hash(`rep:${brand}`) % 16), team: roles.map((_, role) => { const who = hash(`${brand}:0:${role}`); return { role, who, pay: ten((usual(brand, role) * (92 + (who % 14))) / 100), mood: 48 + (Math.floor(who / 7) % 30), since: 0 }; }), jobs: [], log: [] };
  turn(brand, x); return x;
}
/** One month later. */
function next(brand: string, x: Shop) {
  const empty = x.jobs.length; x.m++;
  // Nobody was found? Then the office takes somebody itself, who is not as glad to be there.
  for (const j of x.jobs) { const who = hash(`${brand}:${x.m}:${j.role}:auto`), pay = usual(brand, j.role); x.team.push({ role: j.role, who, pay, mood: 52, since: x.m }); note(x, { m: x.m, k: "auto", who, role: j.role, pay }); }
  x.jobs = []; for (const p of x.team) { const aim = 55 + (p.pay / usual(brand, p.role) - 1) * 170 + (x.rep - 50) * 0.25 + (hash(`${brand}:${x.m}:${p.who}:mood`) % 21) - 10; p.mood = Math.round(clamp(p.mood + (aim - p.mood) / 2, 5, 98)); }
  x.rep = Math.round(clamp(x.rep + (moodOf(x) - x.rep) * 0.25 - empty * 3, 5, 100)); turn(brand, x);
}
const seen = new Map<string, Shop>();
/** A dealer as it is now. What is saved is brought up to this month first. */
export function shopAt(s: Pick<State, "hrd">, brand: string, now: number): Shop {
  const m = monthOf(now), mine = s.hrd.shops[brand]; if (mine) { if (mine.m >= m) return mine; const x = structuredClone(mine); if (m - x.m > 200) x.m = m - 200; while (x.m < m) next(brand, x); return x; }
  const key = `${brand}:${m}`, old = seen.get(key); if (old) return old; const x = first(brand); if (m - x.m > 200) x.m = m - 200; while (x.m < m) next(brand, x); seen.set(key, x); return x;
}

/** How likely somebody takes this pay, in percent. It depends on what they hope for and on the name of the dealer. */
export const chanceOf = (brand: string, x: Shop, j: Job, pay: number) => Math.round(clamp(62 + (pay / hopes(brand, j) - 1) * 260 + (x.rep - 50) * 0.5, 4, 97));
export const feeOf = (brand: string, role: number, pay: number) => HRD.fee + (dealerOf(brand).luxury ? HRD.luxury : 0) + clamp(Math.round((1 - pay / usual(brand, role)) * 40) * 5, -20, 40);
/** Whether the office can pay it. */
export const affords = (brand: string, x: Shop, more: number) => payroll(x) + more <= budgetOf(brand, x);
export type PayTalk = { ok: boolean; /** Offers that are left. */ left: number; coins: number };
/** An offer to somebody who applies. The answer to each try is fixed, so opening the game again does not change it. */
export function offerPay(brand: string, x: Shop, j: Job, pay: number): PayTalk {
  const ok = hash(`${brand}:${x.m}:${j.who}:try${j.left}`) % 100 < chanceOf(brand, x, j, pay);
  if (ok) { x.jobs = x.jobs.filter((q) => q !== j); x.team.push({ role: j.role, who: j.who, pay, mood: Math.round(clamp(72 + (pay / hopes(brand, j) - 1) * 130, 35, 95)), since: x.m, talk: x.m }); x.team.sort((a, b) => a.role - b.role); x.rep = clamp(x.rep + 2, 5, 100); note(x, { m: x.m, k: "in", who: j.who, role: j.role, pay }); return { ok, left: 0, coins: feeOf(brand, j.role, pay) }; }
  j.left = Math.max(0, j.left - (pay < hopes(brand, j) * 0.85 ? 2 : 1)); j.last = pay; if (!j.left) { x.rep = clamp(x.rep - 2, 5, 100); note(x, { m: x.m, k: "walk", who: j.who, role: j.role, pay }); }
  return { ok, left: j.left, coins: 0 };
}
export const raised = (p: Staff, by: number) => Math.max(p.pay + 10, ten((p.pay * (100 + by)) / 100));
/** How likely the office agrees to a raise. It is easier for somebody who earns little, and at a dealer that does well. */
export const raiseChance = (brand: string, x: Shop, p: Staff, by: number) => Math.round(clamp(100 - (raised(p, by) / usual(brand, p.role) - 0.95) * 260 + (x.rep - 50) * 0.5, 4, 97));
export function askRaise(brand: string, x: Shop, p: Staff, by: number): PayTalk {
  const ok = hash(`${brand}:${x.m}:${p.who}:raise`) % 100 < raiseChance(brand, x, p, by), pay = raised(p, by); p.talk = x.m; if (ok) p.pay = pay; p.mood = clamp(p.mood + (ok ? 6 + by : -6), 5, 98); note(x, { m: x.m, k: ok ? "raise" : "no", who: p.who, role: p.role, pay }); return { ok, left: 0, coins: 0 };
}

/** What happened at all the dealers this month. */
export function monthReport(s: Pick<State, "hrd">, now: number) {
  let out = 0, open = 0; for (const b of dealers) { const x = shopAt(s, b.id, now); out += x.log.filter((e) => e.m === x.m && e.k === "out").length; open += x.jobs.filter((j) => j.left).length; } return { month: monthOf(now), out, open };
}
/** What comes off the bill of the service: the voucher of the quiz and what the dealer gives a friend of the house. */
export const serviceCut = (s: Pick<State, "hrd" | "fair">, id: string, now: number) => { const voucher = couponFor(s, plainBrand(id), "service", now)?.off ?? 0, perk = isDealer(id) ? perkOf(shopAt(s, id, now)) : 0; return { voucher, perk, off: Math.min(50, voucher + perk) }; };

const whole = (n: unknown, low: number, high: number) => Number.isInteger(n) && (n as number) >= low && (n as number) <= high, big = 2 ** 32, wage = (n: unknown) => whole(n, 1, 1e5);
const isShop = (x: Shop) => !!x && whole(x.m, 1, 1e6) && whole(x.rep, 0, 100) && Array.isArray(x.team) && x.team.length <= roles.length && x.team.every((p) => p && whole(p.role, 0, roles.length - 1) && whole(p.who, 0, big) && wage(p.pay) && whole(p.mood, 0, 100) && whole(p.since, 0, 1e6) && (p.talk === undefined || whole(p.talk, 1, 1e6)))
  && Array.isArray(x.jobs) && new Set([...x.team, ...x.jobs].map((p) => p?.role)).size === x.team.length + x.jobs.length && x.jobs.every((j) => j && whole(j.role, 0, roles.length - 1) && whole(j.who, 0, big) && whole(j.left, 0, HRD.tries) && (j.last === undefined || wage(j.last)))
  && Array.isArray(x.log) && x.log.length <= HRD.log && x.log.every((e) => e && whole(e.m, 1, 1e6) && ["in", "auto", "out", "walk", "raise", "no"].includes(e.k) && whole(e.who, 0, big) && whole(e.role, 0, roles.length - 1) && (e.pay === undefined || wage(e.pay)) && (e.why === undefined || whole(e.why, 0, reasons.length - 1)));
export const isHrd = (h: unknown): h is Hrd => { const x = h as Hrd; return !!x && typeof x === "object" && !!x.shops && typeof x.shops === "object" && Object.entries(x.shops).every(([id, shop]) => isDealer(id) && isShop(shop)) && whole(x.hired, 0, 1e9) && whole(x.paid, 0, 1e12) && whole(x.seen, 0, 1e6); };
