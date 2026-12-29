// The second floor: a showroom with fixed places. What stands there has no place downstairs, so the garage, its photo and visits never see it.
import { CAR_SIZE, item, type RoomLook } from "./catalog.ts";
import type { Place, State } from "./engine.ts";
import { isCharger } from "./charge.ts";
import { isEarner } from "./till.ts";

export type Loft = { /** 0 is not built yet, then how many of `lofts` are yours. */ size: number; spots: Record<string, { id: string; turn: Place["turn"] }>; room: RoomLook };
/** What can be built, one after the other. Each step has a row more in both directions. */
export const lofts = [{ n: 12, price: 40000, level: 10 }, { n: 16, price: 90000, level: 15 }, { n: 20, price: 180000, level: 20 }, { n: 24, price: 350000, level: 35 }, { n: 28, price: 600000, level: 55 }, { n: 32, price: 1000000, level: 75 }];
export type Spot = { id: string; kind: "car" | "item"; /** Counts from 1, for cars and items apart. */ no: number; /** Middle of the place, in tiles. Items stand against a wall. */ x: number; y: number };
const at = (i: number) => 5.4 + 4 * i;
/** The places of a floor. The ones of a smaller floor keep their id, so building on moves nothing. */
export function spotsOf(size: number): Spot[] {
  if (!size) return []; const row = Array.from({ length: size + 1 }, (_, i) => i);
  const cars = row.flatMap((r) => row.map((c) => ({ id: `c${c}${r}`, kind: "car" as const, x: at(c), y: at(r) }))), items = [...row.map((i) => ({ id: `x${i}`, kind: "item" as const, x: at(i), y: 1.5 })), ...row.map((i) => ({ id: `y${i}`, kind: "item" as const, x: 1.5, y: at(i) }))];
  return [cars, items].flatMap((list) => list.map((s, i) => ({ ...s, no: i + 1 })));
}
export const spotOf = (s: Pick<State, "loft">, id: string) => spotsOf(s.loft.size).find((x) => x.id === id);
/** Where something stands upstairs, or undefined. */
export const upstairs = (s: Pick<State, "loft">, id: string) => spotsOf(s.loft.size).find((x) => s.loft.spots[x.id]?.id === id);
/** Work bays need a street, and what earns coins needs customers. A charger has to stand by the cars. All of them stay downstairs. */
export const forLoft = (id: string) => item(id).kind !== "bay" && !isEarner(id) && !isCharger(id);
export const sizeOn = (s: Pick<State, "items">, spot: Spot, id: string) => { if (spot.kind === "car") return CAR_SIZE; const i = s.items.find((x) => x.id === id); return i ? item(i.item) : { w: 1, d: 1 }; };
/** Clears the places of what was sold, or carried down in Edit. */
export function settleLoft(s: State) {
  const places = spotsOf(s.loft.size);
  for (const [id, { id: thing }] of Object.entries(s.loft.spots)) {
    const spot = places.find((x) => x.id === id), on = spot?.kind === "car" ? s.cars.find((c) => c.id === thing) : s.items.find((i) => i.id === thing);
    if (!spot || !on || on.place) delete s.loft.spots[id];
  }
}
