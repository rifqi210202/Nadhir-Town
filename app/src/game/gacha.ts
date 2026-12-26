// The gacha: pay, and one car drives out of the pack. Every pull is drawn on its own, so the same car can come out more than once.
// Coins and gems open the very same pull: one table for both, and every chance is shown to the player as it is.
import * as cat from "./catalog.ts";
import { random } from "./race.ts";

export type Pay = "coins" | "credits";
/** `cars` holds the chance of each car in percent. The rarer the car, the smaller its chance, and a test counts that. As with the Mystery Box, a pull always costs a little more than the car sells for
 * on the best day of the market, and a car never counts as bought with gems, so gems cannot come back out. */
export type Gacha = { id: string; name: readonly [string, string]; edition: readonly [string, string]; price: Record<Pay, number>; cars: Record<string, number> };
/** The event of now. For the next one only this table has to change. The cars are the ones seen in the film Fast & Furious of 2009, and the owner named the event after it. The lettering is ours, not the logo of the film. */
export const gacha: Gacha = {
  id: "fast-furious-2009", name: ["Fast & Furious", "Fast & Furious"], edition: ["Edisi 2009", "2009 edition"], price: { coins: 6500, credits: 13 },
  cars: {
    "ford-focus-2000": 28, "nissan-240sx-1995": 27,
    "bmw-540i-2001": 14, "buick-grand-national-1987": 13,
    "subaru-wrx-sti-2009": 7, "plymouth-road-runner-1970": 5,
    "ford-gran-torino-1972": 2.2, "nissan-skyline-r34": 1.6, "chevrolet-chevelle-1970": 1.2,
    "honda-nsx-2003": 0.6, "dodge-charger-1970": 0.4,
  },
};
/** The cars by category, the most common first, with the chance of the whole category. */
export const gachaGroups = cat.rarities.map(({ id }) => { const cars = Object.entries(gacha.cars).filter(([c]) => cat.carModel(c).rarity === id).map(([model, chance]) => ({ model, chance })); return { rarity: id, cars, chance: Math.round(cars.reduce((a, c) => a + c.chance, 0) * 10) / 10 }; });
export function pullCar(seed: number): string {
  const list = Object.entries(gacha.cars); let at = random(seed)() * 100;
  return (list.find(([, chance]) => (at -= chance) < 0) ?? list[0])[0];
}
