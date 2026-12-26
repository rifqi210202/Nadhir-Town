// The gift for every day you come back: a board of 7 days and a board of 30, both ending with a car.
// Days are counted, not dates: a missed day delays the next gift but never takes one away.
import * as cat from "./catalog.ts";

export type Gift = { coins?: number; credits?: number; car?: true };
export const WEEK = 7, MONTH = 30;
/** The first week. Coins grow by `more` every week, for four weeks, then start again. */
const week: Gift[] = [{ coins: 200 }, { credits: 1 }, { coins: 400 }, { credits: 1 }, { coins: 700 }, { credits: 2 }, { car: true }], more = 100;
export const monthGifts: { day: number; gift: Gift }[] = [{ day: 10, gift: { coins: 2000 } }, { day: 20, gift: { credits: 3 } }, { day: MONTH, gift: { car: true } }];
/** What day number `n` brings, counted from 1. */
export function dayGift(n: number): Gift { const g = week[(n - 1) % WEEK], w = Math.floor((n - 1) / WEEK) % 4; return g.coins ? { coins: g.coins + more * w } : g; }
export const monthGift = (n: number): Gift | undefined => monthGifts.find((m) => m.day === ((n - 1) % MONTH) + 1)?.gift;

/** The cars, in turn. One you already own is passed over while there is another. */
export const giftCars = {
  week: ["mini-cooper-1965", "toyota-kijang-1992", "vw-beetle-1967", "honda-brio-2019", "vw-kombi-1965", "toyota-hilux-1988", "fiat-500-1957", "suzuki-jimny-2018"],
  month: ["toyota-ae86", "bmw-m3-e30", "toyota-fortuner-2016", "ford-mustang-1967", "mazda-rx7-1993"],
};
/** The car at the end of the board that day `n` is on. */
export function giftCar(cars: { model: string }[], board: keyof typeof giftCars, n: number): cat.CarModel {
  const list = giftCars[board], at = Math.floor((n - 1) / (board === "week" ? WEEK : MONTH)) % list.length, turn = [...list.slice(at), ...list.slice(0, at)];
  return cat.carModel(turn.find((id) => !cars.some((c) => c.model === id)) ?? turn[0]);
}
