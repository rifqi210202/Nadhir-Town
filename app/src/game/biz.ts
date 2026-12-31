// A business town of your own: twelve plots, ten kinds of business, one of each. A business fills up once and waits until you collect.
// Every kind goes well with two others. Next to each other they earn more, so where you build is a small puzzle.
import type { State } from "./engine.ts";
import { dayNumber } from "./kopdar.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN;
export type BizId = "wash" | "bakso" | "fuel" | "mart" | "tire" | "bakery" | "drive" | "kart" | "hotel" | "museum";
export type Kind = { id: BizId; name: Text; note: Text; level: number; price: number; coins: number; /** From empty to full. */ ms: number; /** How long the builders need. */ build: number; /** Fuel for the spare can, with every collection. */ fuel?: number; gems?: number };
/** From the first one you can afford to the last. */
export const kinds: Kind[] = [
  { id: "wash", name: ["Cuci Mobil", "Car Wash"], note: ["Sikat berputar dan busa sampai ke atap.", "Spinning brushes and foam up to the roof."], level: 3, price: 2500, coins: 130, ms: 2 * HOUR, build: 2 * MIN },
  { id: "bakso", name: ["Warung Bakso", "Meatball Stall"], note: ["Mangkuk di atapnya kelihatan dari ujung jalan.", "You can see the bowl on its roof from down the road."], level: 4, price: 3500, coins: 200, ms: 3 * HOUR, build: 5 * MIN },
  { id: "fuel", name: ["Pom Bensin", "Gas Station"], note: ["Setiap ambil koin, jeriken cadanganmu ikut terisi.", "Every time you collect, your spare can gets some fuel too."], level: 5, price: 6000, coins: 340, ms: 6 * HOUR, build: 10 * MIN, fuel: 5 },
  { id: "mart", name: ["Minimarket", "Corner Store"], note: ["Buka siang malam, selalu ada yang lupa beli sesuatu.", "Open day and night. Somebody always forgot something."], level: 7, price: 9000, coins: 500, ms: 8 * HOUR, build: 20 * MIN },
  { id: "tire", name: ["Toko Ban", "Tire Shop"], note: ["Ban raksasanya bukan untuk dijual.", "The giant tire is not for sale."], level: 9, price: 13000, coins: 720, ms: 8 * HOUR, build: 40 * MIN },
  { id: "bakery", name: ["Toko Roti", "Bakery"], note: ["Wanginya sampai ke garasi sebelah.", "You can smell it from the next garage."], level: 12, price: 17000, coins: 620, ms: 4 * HOUR, build: HOUR },
  { id: "drive", name: ["Bioskop Mobil", "Drive-in Cinema"], note: ["Nonton dari kursi mobil sendiri.", "Watch from the seat of your own car."], level: 15, price: 30000, coins: 1900, ms: 12 * HOUR, build: 2 * HOUR },
  { id: "kart", name: ["Arena Gokart", "Kart Track"], note: ["Kecil lintasannya, besar gengsinya.", "A small track with big bragging rights."], level: 19, price: 45000, coins: 2000, ms: 8 * HOUR, build: 3 * HOUR },
  { id: "hotel", name: ["Hotel Gembul", "Hotel Gembul"], note: ["Tamunya datang dari semua kota di cerita.", "Guests come from every town of the story."], level: 25, price: 80000, coins: 5200, ms: 24 * HOUR, build: 5 * HOUR },
  { id: "museum", name: ["Museum Mobil", "Car Museum"], note: ["Setiap ambil koin, dapat 1 gems juga.", "Every time you collect, you get 1 gem too."], level: 32, price: 140000, coins: 7500, ms: 24 * HOUR, build: 8 * HOUR, gems: 1 },
];
export const kindOf = (id: string) => { const x = kinds.find((k) => k.id === id); if (!x) throw new Error(`Unknown business: ${id}`); return x; };

/** Everyone has two friends, and all of them together make one ring. */
const ring: BizId[] = ["fuel", "wash", "tire", "kart", "bakso", "drive", "bakery", "museum", "hotel", "mart"];
export const friendsOf = (id: BizId): BizId[] => { const i = ring.indexOf(id); return [ring[(i + 9) % 10], ring[(i + 1) % 10]]; };

export const BIZ = { level: 3, max: 5, /** More or less for the others, by the crowd of the day. */ tide: 0.2, /** More for every friend next door. */ friend: 0.15, /** More for the one that is busy today. */ busy: 0.5 };
/** What a level earns, against level 1. Level 0 is a building site. */
const PAY = [0, 1, 1.5, 2.1, 2.8, 3.6], COST = [0, 1, 0.8, 1.6, 2.8, 4.5], TIME = [0, 1, 2, 3, 4, 6];
export const stepPrice = (k: Kind, to: number) => Math.round((k.price * COST[to]) / 100) * 100;
export const stepTime = (k: Kind, to: number) => k.build * TIME[to];
export const stepLevel = (k: Kind, to: number) => k.level + (to - 1) * 2;
export const basePay = (k: Kind, level: number) => Math.round((k.coins * PAY[level]) / 10) * 10;

export const COLS = 4, ROWS = 3;
/** Plots come in rows of four. The first row opens with the town. */
export const rows = [{ price: 0, level: BIZ.level }, { price: 15000, level: 8 }, { price: 60000, level: 16 }];
export const plots = Array.from({ length: COLS * ROWS }, (_, i) => ({ id: `p${i}`, col: i % COLS, row: Math.floor(i / COLS) }));
export const plotOf = (id: string) => plots.find((p) => p.id === id);
const beside = (id: string) => { const p = plotOf(id)!; return plots.filter((q) => Math.abs(p.col - q.col) + Math.abs(p.row - q.row) === 1); };

/** `at` is when it was last emptied. Builders at work stop that clock, so `at` moves on by the time they take. */
export type Biz = { id: BizId; at: number; level: number; work?: { to: number; endsAt: number } };
export type Business = { /** Rows of plots that are open. */ rows: number; plots: Record<string, Biz>; /** Town ranks whose gift was taken. */ done: number[] };
export const NO_BUSINESS: Business = { rows: 1, plots: {}, done: [] };
type Seen = Pick<State, "business">;

export const working = (b: Biz, now: number) => (b.work && now < b.work.endsAt ? b.work : null);
export const levelOf = (b: Biz, now: number) => (b.work && now >= b.work.endsAt ? b.work.to : b.level);
export const at = (s: Seen, id: BizId) => Object.keys(s.business.plots).find((p) => s.business.plots[p].id === id);
const open = (s: Seen, now: number) => plots.flatMap((p) => { const b = s.business.plots[p.id]; return b && levelOf(b, now) && !working(b, now) ? [{ plot: p.id, b }] : []; });
/** Milliseconds until it is full, 0 when it is. A clock that was turned back must not lock it for days. */
export function wait(b: Biz, now: number) { const past = now - b.at; return past < 0 ? 0 : Math.max(0, kindOf(b.id).ms - past); }
/** The friends that stand next door and are finished. */
export const nextDoor = (s: Seen, plot: string, now: number, id: BizId = s.business.plots[plot].id): BizId[] => { const near = beside(plot).flatMap((q) => { const b = s.business.plots[q.id]; return b && levelOf(b, now) ? [b.id] : []; }); return friendsOf(id).filter((f) => near.includes(f)); };
/** One of your businesses is busy today. Everybody with the same ones has the same one. */
export function busyToday(s: Seen, now: number): BizId | null { const mine = kinds.filter((k) => { const p = at(s, k.id); return p && levelOf(s.business.plots[p], now); }); return mine.length ? mine[Math.floor(random(dayNumber(now) * 61 + 7)() * mine.length)].id : null; }
/** Whether a shop has a good day (1), a normal one (0) or a quiet one (-1). Everybody has the same day, like the busy one. */
export function tideOf(id: BizId, now: number): -1 | 0 | 1 { const r = random(dayNumber(now) * 131 + kinds.findIndex((k) => k.id === id) * 7907 + 3); r(); const x = r(); return x < 0.3 ? -1 : x < 0.65 ? 0 : 1; }
export function payOf(s: Seen, plot: string, now: number, level = levelOf(s.business.plots[plot], now)) {
  const b = s.business.plots[plot], k = kindOf(b.id), friends = nextDoor(s, plot, now).length, busy = busyToday(s, now) === b.id;
  return Math.round(basePay(k, level) * (1 + friends * BIZ.friend + (busy ? BIZ.busy : tideOf(b.id, now) * BIZ.tide)));
}
export const fullOnes = (s: Seen, now: number) => open(s, now).filter((x) => !wait(x.b, now)).map((x) => x.plot);
/** What is in all the full ones together. */
export function harvest(s: Seen, now: number, list = fullOnes(s, now)) {
  return list.reduce((sum, p) => { const k = kindOf(s.business.plots[p].id), coins = payOf(s, p, now); return { coins: sum.coins + coins, xp: sum.xp + Math.round(coins / 40), credits: sum.credits + (k.gems ?? 0), fuel: sum.fuel + (k.fuel ?? 0) }; }, { coins: 0, xp: 0, credits: 0, fuel: 0 });
}

/** Writes down what the builders have finished. */
export function settleBiz(s: Seen, now: number) { for (const b of Object.values(s.business.plots)) if (b.work && now >= b.work.endsAt) { b.level = b.work.to; delete b.work; } }
/** All levels together. */
export const stars = (s: Seen, now: number) => Object.values(s.business.plots).reduce((n, b) => n + levelOf(b, now), 0);
export type Rank = { at: number; name: Text; coins: number; credits: number };
export const ranks: Rank[] = [
  { at: 0, name: ["Lahan Kosong", "Empty Land"], coins: 0, credits: 0 }, { at: 3, name: ["Gang Ramai", "Lively Lane"], coins: 500, credits: 1 }, { at: 10, name: ["Jalan Niaga", "Market Street"], coins: 2500, credits: 3 },
  { at: 20, name: ["Kawasan Usaha", "Business District"], coins: 8000, credits: 5 }, { at: 35, name: ["Pusat Kota", "Downtown"], coins: 20000, credits: 8 }, { at: kinds.length * BIZ.max, name: ["Kota Gembul", "Gembul City"], coins: 60000, credits: 15 }];
export const rankOf = (n: number) => ranks.findLast((r) => n >= r.at)!;
/** The first gift that can be taken now. */
export const giftOf = (s: Seen, now: number) => ranks.find((r) => r.at && stars(s, now) >= r.at && !s.business.done.includes(r.at));
/** Something to collect in town. */
export const townCalls = (s: Pick<State, "business" | "level">, now: number) => s.level >= BIZ.level && (fullOnes(s, now).length > 0 || !!giftOf(s, now) || !Object.keys(s.business.plots).length);
