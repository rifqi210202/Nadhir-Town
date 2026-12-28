// Sponsors: made-up brands that put their sticker on a car of yours and pay when that car races. Three offers a week follow from the calendar.
// A contract runs for one to three weeks, counted from the moment it was signed. Every week has the same goal, and pays once it is reached.
import type { State } from "./engine.ts";
import { weekOf } from "./league.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

/** What a race can count for: taking part, winning, a perfect shift, tires that bite at the start, or a win on the town map. */
export const goals = ["run", "win", "perfect", "bite", "street"] as const;
export type Goal = (typeof goals)[number];
export const goalText = (g: Goal, n: number): Text => ({
  run: [`Ikut ${n} balapan`, `Take part in ${n} races`], win: [`Menang ${n} balapan`, `Win ${n} races`], perfect: [`Oper gigi sempurna ${n} kali`, `Make ${n} perfect shifts`],
  bite: [`Ban menggigit saat start ${n} kali`, `Let the tires bite at ${n} starts`], street: [`Menang ${n} balapan di Peta kota`, `Win ${n} races on the town map`],
} as const)[g];

/** The first four also write the weekly letter to people who are well known, see mail.ts. The drawings are in src/components/ui/sponsor-art.ts. */
export type Brand = { id: string; name: string; makes: Text; says: Text; level: number; goals: readonly [Goal, Goal] };
export const brands: Brand[] = [
  { id: "oil", name: "Oli Naga Laut", makes: ["Oli mesin", "Engine oil"], says: ["Mesin licin, lawan tergelincir!", "A smooth engine leaves them slipping!"], level: 5, goals: ["win", "run"] },
  { id: "tire", name: "Ban Roda Raya", makes: ["Ban balap", "Race tires"], says: ["Gigit aspalnya, lepaskan rem!", "Bite the road and let go!"], level: 5, goals: ["bite", "run"] },
  { id: "plug", name: "Busi Kunang-Kunang", makes: ["Busi", "Spark plugs"], says: ["Kecil, tapi menyala paling terang.", "Small, but the brightest of all."], level: 5, goals: ["perfect", "win"] },
  { id: "paint", name: "Cat Pelangi Jaya", makes: ["Cat mobil", "Car paint"], says: ["Biar semua orang menoleh.", "Let everybody turn their head."], level: 9, goals: ["street", "run"] },
  { id: "coffee", name: "Kopi Tanjakan", makes: ["Kopi susu", "Milk coffee"], says: ["Satu gelas, sampai puncak.", "One cup, all the way to the top."], level: 13, goals: ["run", "win"] },
  { id: "cracker", name: "Kerupuk Knalpot", makes: ["Kerupuk pedas", "Spicy crackers"], says: ["Bunyinya kriuk, larinya wus!", "It goes crunch, you go whoosh!"], level: 18, goals: ["street", "perfect"] },
  { id: "battery", name: "Aki Kilat Senja", makes: ["Aki mobil", "Car batteries"], says: ["Sekali starter langsung ngacir.", "One turn of the key and you are gone."], level: 24, goals: ["bite", "win"] },
  { id: "brake", name: "Rem Kura-Kura", makes: ["Kampas rem", "Brake pads"], says: ["Yang berani kencang harus pakem.", "Go fast, but stop like a rock."], level: 32, goals: ["perfect", "run"] },
  { id: "helmet", name: "Helm Kumbang", makes: ["Helm", "Helmets"], says: ["Keras di luar, empuk di dalam.", "Hard outside, soft inside."], level: 42, goals: ["win", "street"] },
  { id: "tea", name: "Es Teh Turbo", makes: ["Es teh manis", "Sweet iced tea"], says: ["Dingin di tangan, panas di lintasan.", "Cold in your hand, hot on the track."], level: 55, goals: ["win", "bite"] },
];
export const brand = (id: string) => { const b = brands.find((x) => x.id === id); if (!b) throw new Error(`unknown sponsor ${id}`); return b; };

export const sizes = ["small", "medium", "big"] as const;
export type Size = (typeof sizes)[number];
/** `fee` comes with the signature, `pay` every week the goal is reached, `credits` at the end when no week was missed. */
export const deals: Record<Size, { name: Text; weeks: number; fee: number; pay: number; credits: number; targets: Record<Goal, number> }> = {
  small: { name: ["Kontrak kecil", "Small contract"], weeks: 1, fee: 200, pay: 900, credits: 1, targets: { run: 6, win: 4, perfect: 10, bite: 4, street: 3 } },
  medium: { name: ["Kontrak sedang", "Medium contract"], weeks: 2, fee: 400, pay: 1500, credits: 3, targets: { run: 10, win: 7, perfect: 18, bite: 7, street: 5 } },
  big: { name: ["Kontrak besar", "Big contract"], weeks: 3, fee: 700, pay: 2200, credits: 6, targets: { run: 15, win: 11, perfect: 28, bite: 11, street: 8 } },
};
export const SPONSOR = { level: 5, /** From these levels on you can work for one more brand at the same time. Every car carries one. */ slots: [5, 25, 60], /** So many finished contracts fill the stars of a brand. */ stars: 5, /** More pay for each star. */ more: 0.05, week: 7 * 86_400_000 } as const;
export const slotsAt = (level: number) => SPONSOR.slots.filter((x) => level >= x).length;

/** `level` and `stars` are those of the day it was signed. `week` counts from 0, `n` is how far this week is, `got` says it was paid, `paid` how many weeks were. */
export type Deal = { id: string; brand: string; size: Size; goal: Goal; level: number; stars: number; at: number; week: number; n: number; got: boolean; paid: number };
/** `trust` counts the contracts that ended without a missed week. `signed` are the brands of this week whose offer was taken. */
export type Sponsors = { deals: Deal[]; trust: Record<string, number>; signed: { week: number; ids: string[] } };
export const NO_SPONSORS: Sponsors = { deals: [], trust: {}, signed: { week: 0, ids: [] } };
type Seen = Pick<State, "sponsor">;

export const trustOf = (s: Seen, id: string) => Math.min(SPONSOR.stars, s.sponsor.trust[id] ?? 0);
export type Offer = { brand: string; size: Size; goal: Goal };
/** The three offers of a week, from small to big. */
export function offersOn(week: number, level: number): Offer[] {
  const r = random(week * 211 + 17), pool = brands.filter((b) => b.level <= level); if (pool.length < sizes.length) return [];
  return sizes.map((size) => { const b = pool.splice(Math.floor(r() * pool.length), 1)[0]; return { brand: b.id, size, goal: b.goals[Math.floor(r() * 2)] }; });
}
export const offersNow = (level: number, now: number) => offersOn(weekOf(now), level);
/** What it pays, for someone of this level whom the brand trusts this much. */
export function termsOf({ size, goal, level, stars }: Pick<Deal, "size" | "goal" | "level" | "stars">) {
  const d = deals[size], up = (n: number) => Math.round((n * (1 + 0.04 * (level - 1)) * (1 + SPONSOR.more * stars)) / 10) * 10;
  return { weeks: d.weeks, target: d.targets[goal], fee: up(d.fee), pay: up(d.pay), credits: d.credits, total: up(d.fee) + up(d.pay) * d.weeks };
}
export const takenNow = (s: Seen, id: string, now: number) => s.sponsor.signed.week === weekOf(now) && s.sponsor.signed.ids.includes(id);
/** Which week of the contract it is by the clock. One that is over counts further. */
export const weekIn = (d: Pick<Deal, "at">, now: number) => Math.max(0, Math.floor((now - d.at) / SPONSOR.week));
export const weekEnds = (d: Pick<Deal, "at" | "week">) => d.at + (d.week + 1) * SPONSOR.week;
export const reached = (d: Deal) => !d.got && d.n >= termsOf(d).target;
export const wearer = <C extends { fit?: { sponsor?: string } }>(cars: C[], id: string) => cars.find((c) => c.fit?.sponsor === id);
/** Can something be collected, or is a contract without a car? */
export const sponsorCalls = (s: Pick<State, "sponsor" | "cars">) => s.sponsor.deals.filter((d) => reached(d) || !wearer(s.cars, d.brand)).length;

/** Could the game have written this? Used on saves. */
export function isSponsors(x: Sponsors): boolean {
  const whole = (n: unknown, max = 1e6) => Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max, known = (id: string) => brands.some((b) => b.id === id), once = (l: string[]) => new Set(l).size === l.length;
  return !!x && Array.isArray(x.deals) && x.deals.length <= SPONSOR.slots.length && once(x.deals.map((d) => d.brand)) && !!x.trust && Object.entries(x.trust).every(([id, n]) => known(id) && whole(n)) && whole(x.signed?.week) && Array.isArray(x.signed.ids) && x.signed.ids.every(known) && once(x.signed.ids)
    && x.deals.every((d) => known(d.brand) && sizes.includes(d.size) && goals.includes(d.goal) && d.id === `${d.brand}-${weekOf(d.at)}` && whole(d.level, 100) && d.level >= SPONSOR.level && whole(d.stars, SPONSOR.stars) && Number.isFinite(d.at) && whole(d.week, deals[d.size].weeks - 1) && whole(d.n, termsOf(d).target) && typeof d.got === "boolean" && whole(d.paid, d.week + Number(d.got)));
}
