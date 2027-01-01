// Charging electric cars: at the public station (SPKLU) for coins or gems, at home on prepaid electricity, and for free at the dealer of its own brand. What is in the battery is kept in `car.fuel`, like the tank of any other car.
import { care, GEMS, type Care, type CareId } from "./catalog.ts";
import type { OwnedCar, State } from "./engine.ts";
import { brands, isEv } from "./ev.ts";
import { sportSellers } from "./sport.ts";
import type { Text } from "./i18n.tsx";

const SEC = 1000;
/** `ms` and `price` are for one unit of the battery. At home one unit takes one kWh from the meter of the garage. */
export const HOME = { ms: 240 * SEC }, DEALER_CHARGE = { ms: 20 * SEC };
/** The station: the quicker, the more it costs. */
export const speeds = [
  { id: "normal", name: ["Biasa", "Normal"], price: 20, ms: 60 * SEC },
  { id: "fast", name: ["Cepat", "Fast"], price: 40, ms: 20 * SEC },
  { id: "ultra", name: ["Kilat", "Ultra"], price: 80, ms: 5 * SEC },
] as const satisfies readonly { id: string; name: Text; price: number; ms: number }[];
export type SpeedId = (typeof speeds)[number]["id"];
export const speedOf = (id: SpeedId = "normal") => speeds.find((x) => x.id === id)!;
export type Plug = "spklu" | "home" | "dealer";
export const isPlug = (x: unknown): x is Plug => x === "spklu" || x === "home" || x === "dealer";
/** The prepaid meter of the garage: what is left on it, every kWh ever used, and the last token that was put in. */
export type Power = { kwh: number; used: number; last: string };
/** Every garage starts with enough for a first charge. */
export const NEW_POWER: Power = { kwh: 20, used: 0, last: "" };
export const isPower = (x: Power) => !!x && [x.kwh, x.used].every((n) => Number.isInteger(n) && n >= 0) && typeof x.last === "string" && x.last.length < 80;
/** Electricity tokens. The big ones are cheaper for each kWh. */
export const tokens = [{ kwh: 20, price: 200 }, { kwh: 50, price: 475 }, { kwh: 100, price: 900 }];
/** The twenty digits on a token, always the same ones for the same purchase. */
export function tokenDigits(id: string) {
  let h = 2166136261; const next = (c: number) => (h = Math.imul(h ^ c, 16777619) >>> 0); for (const c of id) next(c.charCodeAt(0));
  return Array.from({ length: 5 }, (_, i) => String(next(i + 7) % 10000).padStart(4, "0")).join(" ");
}
/** What the station asks in gems for as many units. */
export const stationGems = (units: number, id: SpeedId) => Math.max(1, Math.ceil((units * speedOf(id).price) / GEMS.coins));
/** What you buy to charge at home. The big station from the shop does it too. */
export const WALLBOX = "wallbox", chargers: readonly string[] = [WALLBOX, "charger"];
export const isCharger = (item: string) => chargers.includes(item);
export const isElectric = (c: Pick<OwnedCar, "model">) => isEv(c.model);
/** What an electric car has instead of oil, plugs and an air filter. The ids, prices and times stay the same, so a car keeps what is known about it. */
const evCare: Partial<Record<CareId, Text>> = { oil: ["Cek baterai", "Battery check"], plugs: ["Cek pendingin", "Coolant check"], filter: ["Saringan kabin", "Cabin filter"], align: ["Rotasi ban", "Tire rotation"], aki: ["Software BMS", "BMS software"], gear: ["Motor dan port cas", "Motor and charging port"] }, careEv: Care[] = care.map((k) => ({ ...k, name: evCare[k.id] ?? k.name }));
/** What wears on this car, each part under its own name. */
export const careFor = (c: Pick<OwnedCar, "model">) => (isElectric(c) ? careEv : care);
/** The dealer where this car charges for free. */
export const homeDealer = (model: string) => brands.find((b) => b.models.includes(model)) ?? sportSellers(model)[0];
/** How many chargers stand in the garage. One in storage does nothing. */
export const plugsIn = (s: Pick<State, "items">) => s.items.filter((i) => i.place && isCharger(i.item)).length;
/** The cars that are charging there right now. */
export const chargingAt = (s: Pick<State, "cars">, at: Plug, now: number) => s.cars.filter((c) => isElectric(c) && c.shop?.what === "fuel" && (c.shop.at ?? "spklu") === at && now < c.shop.endsAt);
/** Every charger takes one car at a time. */
export const freePlugs = (s: Pick<State, "items" | "cars">, now: number) => Math.max(0, plugsIn(s) - chargingAt(s, "home", now).length);
