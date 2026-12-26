// The Mystery Box: a machine that spins and stops on a car. The rules draw the car when the reel starts, so the moment you press Stop changes nothing.
// Every chance is in percent and shown to the player as it is.
import * as cat from "./catalog.ts";
import { random } from "./race.ts";

export type SpinBoxId = "bronze" | "silver" | "gold";
/** `price` buys a spin, `again` (in gems) trades the car you got for another spin. A price is always a little more than the cars pay back on the best day of the market, and a test counts that:
 * a spin is for luck, not for getting rich. Cars from here never count as bought with gems, so gems cannot come back out. */
export type SpinBox = { id: SpinBoxId; name: readonly [string, string]; level: number; price: number; currency: "coins" | "credits"; again: number; cars: Record<string, number> };
export const spinBoxes: SpinBox[] = [
  { id: "bronze", name: ["Perunggu", "Bronze"], level: 1, price: 2250, currency: "coins", again: 1, cars: { "vw-beetle-1967": 16, "mini-cooper-1965": 15, "toyota-kijang-1992": 14, "vw-kombi-1965": 12, "honda-brio-2019": 11, "fiat-500-1957": 9, "toyota-hilux-1988": 8, "toyota-veloz-2022": 7, "suzuki-jimny-2018": 5, "toyota-ae86": 2, "bmw-m3-e30": 1 } },
  { id: "silver", name: ["Perak", "Silver"], level: 4, price: 7500, currency: "coins", again: 4, cars: { "toyota-hilux-1988": 14, "toyota-veloz-2022": 16, "suzuki-jimny-2018": 18, "toyota-ae86": 18, "bmw-m3-e30": 14, "toyota-fortuner-2016": 9, "ford-mustang-1967": 5, "mazda-rx7-1993": 3, "dodge-charger-1969": 2, "nissan-skyline-r34": 1 } },
  { id: "gold", name: ["Emas", "Gold"], level: 8, price: 40, currency: "credits", again: 10, cars: { "toyota-fortuner-2016": 12, "ford-mustang-1967": 22, "mazda-rx7-1993": 20, "dodge-charger-1969": 16, "porsche-911-1973": 12, "nissan-skyline-r34": 9, "toyota-supra-1994": 5, "ferrari-f40-1987": 3, "lamborghini-countach-1985": 1 } },
];
export function spinBox(id: string): SpinBox { const b = spinBoxes.find((x) => x.id === id); if (!b) throw new Error(`Unknown box ${id}`); return b; }
/** The car that waits to be taken home or traded for another spin. */
export type Spun = { id: string; box: SpinBoxId; model: string; /** Spins again so far. */ turns: number };
export function spinCar(box: SpinBoxId, seed: number) {
  const list = Object.entries(spinBox(box).cars); let at = random(seed)() * 100;
  return cat.carModel((list.find(([, chance]) => (at -= chance) < 0) ?? list[0])[0]).id;
}
