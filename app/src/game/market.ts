// The car market: the same cars as the shop, at prices that move with how much people want them.
// The price of a day follows from the calendar, so it needs no server and everybody sees the same one.
// Your own trades push on top of that: a car you sell is wanted a little less, and that wears off again.
import * as cat from "./catalog.ts";
import type { OwnedCar, State } from "./engine.ts";
import { evCars } from "./ev.ts";
import { gasCars } from "./ice.ts";
import { sportNew } from "./sport.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];
const HOUR = 3_600_000;

/** `low` and `high` are the ends of the demand, where 1 is the price in the shop. The market keeps the rest of `pays`, so a car bought and sold at once always loses money,
 * and the best offer stays under the shop price, so nobody can buy in the shop and sell here for more on the same day. */
export const MARKET = { tick: 3 * HOUR, day: 8, low: 0.65, high: 1.35, pays: 0.68, swing: 0.24, news: 0.08, /** What one trade of yours does, in hundredths. */ sold: -8, bought: 6, /** How much of that wears off each tick. */ calm: 2 };
/** Sought after by collectors, who pay in gems. */
export const collectors = ["fiat-500-1957", "ford-mustang-1967", "dodge-charger-1969", "porsche-911-1973", "ferrari-f40-1987", "lamborghini-countach-1985"];
export const forGems = (model: string) => collectors.includes(model);

export type News = { up: cat.CarClass; down: cat.CarClass; good: Text; bad: Text };
const good: Record<cat.CarClass, Text[]> = {
  street: [["Musim liburan tiba, mobil keluarga dan mobil harian dicari di mana-mana.", "The holidays are here, and family cars are wanted everywhere."], ["Jalan ke luar kota baru dibuka. Mobil jalanan jadi rebutan.", "A new road out of town just opened. Everybody wants a street car."]],
  classic: [["Klub mobil tua kopdar akhir pekan ini. Mobil klasik diburu.", "The old car club meets this weekend. Classics are in demand."], ["Film bertema tahun 60-an sedang ramai, mobil klasik ikut naik daun.", "A film set in the sixties is a hit, and classics are cool again."]],
  muscle: [["Festival mobil Amerika digelar di alun-alun. Muscle banyak dicari.", "There is an American car festival on the square. Muscle cars are wanted."], ["Lomba tarik lurus sedang ramai. Mobil muscle naik harga.", "Drag racing is all the talk. Muscle cars are going up."]],
  sport: [["Hari uji lintasan sudah dekat. Pembeli berebut mobil sport.", "Track day is close. Buyers are after sports cars."], ["Tim balap kota mencari mobil baru. Mobil sport laris.", "The city racing team needs new cars. Sports cars sell fast."]],
};
const bad: Record<cat.CarClass, Text[]> = {
  street: [["Diler besar sedang cuci gudang, jadi mobil jalanan sepi peminat.", "A big dealer is clearing its stock, so few people want street cars."]],
  classic: [["Suku cadang mobil tua sedang langka, jadi mobil klasik sepi peminat.", "Parts for old cars are scarce, so few people want classics."]],
  muscle: [["Harga bensin sedang jadi omongan, jadi mobil muscle sepi peminat.", "Everybody talks about the price of fuel, so few people want muscle cars."]],
  sport: [["Banyak polisi tidur baru di kota, jadi mobil sport sepi peminat.", "The city got a lot of new speed bumps, so few people want sports cars."]],
};
const classes: cat.CarClass[] = ["street", "classic", "muscle", "sport"];
/** One class is popular and another is not, until midnight UTC. */
export function newsOf(tick: number): News {
  const r = random(Math.floor(tick / MARKET.day) * 131 + 7), up = Math.floor(r() * 4), down = (up + 1 + Math.floor(r() * 3)) % 4, one = <T,>(list: T[]) => list[Math.floor(r() * list.length)];
  return { up: classes[up], down: classes[down], good: one(good[classes[up]]), bad: one(bad[classes[down]]) };
}

export const tickOf = (now: number) => Math.floor(now / MARKET.tick);
/** A smooth walk between random points, from -1 to 1. */
function wave(seed: number, x: number) {
  const at = (i: number) => random(seed * 7919 + i * 104_729)() * 2 - 1, i = Math.floor(x), f = x - i, ease = f * f * (3 - 2 * f);
  return at(i) + (at(i + 1) - at(i)) * ease;
}
const clamp = (x: number) => Math.min(MARKET.high, Math.max(MARKET.low, x));
/** Every car has a wave of its own, and keeps it when a list gets longer. */
const waves = new Map([cat.cars, cat.eventCars, cat.dealerCars, evCars, /* there are more than a hundred of those */ [], gasCars, /* and of those */ [], sportNew].flatMap((list, k) => list.map((c, i) => [c.id, k * 100 + i + 1] as const)));
/** What the city thinks of a car, before you traded any. */
export function mood(model: string, tick: number) {
  const n = waves.get(model)!, k = cat.carModel(model).class, news = newsOf(tick);
  return 1 + MARKET.swing * (wave(n, tick / 16) * 0.8 + wave(n + 500, tick / 3) * 0.2) + (news.up === k ? MARKET.news : news.down === k ? -MARKET.news : 0);
}
type Push = State["market"];
/** What is left of your own trades, in hundredths. */
export function pushOf(push: Push, model: string, tick: number) {
  const p = push[model]; if (!p) return 0;
  return Math.sign(p.by) * Math.max(0, Math.abs(p.by) - MARKET.calm * Math.max(0, tick - p.tick));
}
/** 1 is the price in the shop. */
export const demand = (push: Push, model: string, tick: number) => clamp(mood(model, tick) + pushOf(push, model, tick) / 100);

/** What the market asks for a car at this demand, in gems for the cars of collectors. */
export function asks(model: string, d: number) { const m = cat.carModel(model); return forGems(model) ? Math.max(1, Math.round((m.price * d) / cat.GEMS.coins)) : Math.round((m.price * d) / 10) * 10; }
/** What the market pays. Parts and engine stages count for half, always in coins. A car pays in gems only when gems bought it: coins must not turn into gems. */
export function offers(car: Pick<OwnedCar, "model" | "gems">, extras: number, d: number): { coins: number; credits: number } {
  const m = cat.carModel(car.model), parts = Math.floor(extras / 2), base = m.price * d * MARKET.pays;
  return car.gems ? { credits: Math.floor(base / cat.GEMS.coins), coins: parts } : { credits: 0, coins: Math.floor(base / 10) * 10 + parts };
}

export const levels: { upTo: number; name: Text }[] = [{ upTo: 0.8, name: ["Sepi", "Quiet"] }, { upTo: 0.93, name: ["Lesu", "Slow"] }, { upTo: 1.07, name: ["Biasa", "Normal"] }, { upTo: 1.2, name: ["Ramai", "Busy"] }, { upTo: 9, name: ["Diburu", "Hot"] }];
/** How wanted a car is, from 0 to 4. */
export const heat = (d: number) => levels.findIndex((l) => d < l.upTo);
/** The demand of the last week, one point each tick. The newest one has your own trades in it, like the price you see. */
export function history(push: Push, model: string, tick: number, days = 7) {
  const n = days * MARKET.day; return Array.from({ length: n + 1 }, (_, i) => { const at = tick - n + i; return { tick: at, d: i === n ? demand(push, model, at) : clamp(mood(model, at)) }; });
}
