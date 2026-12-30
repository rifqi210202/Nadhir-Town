/** Looks that need no picture of their own. The ids are the parts in the catalog. */

/** How far the body moves up or down over its wheels, in metres. */
export const lifts: Record<string, number> = { slam: -0.085, low: -0.045, high: 0.05, offroad: 0.1, monster: 0.17 };
/** Window film, laid over a grey picture of the glass. */
export const films: Record<string, string> = { smoke: "#39424a", black: "#0b0d10", blue: "#1c62c4", silver: "#aab6bf", gold: "#cf9420", violet: "#7a35c8" };
/** Light on the ground. These sets wear the LED lamps. */
export const neons: Record<string, string> = { neonteal: "#00f2e0", neonpink: "#ff1fc7" };
/** Rims and tires in the order of the close-ups in rims.webp and tires.webp. `drawnRims` and `gasTires` also have pictures on every car; the other rims have one sheet for all cars (see moldLayers in car-layers.ts), and tires for electric cars need none, because those cars are photographed as a whole. */
export { classic as drawnRims, EV_STOCK, gasTires, molds, rimIds as rimSheets, tireIds as tireSheets } from "../../../scripts/cars/rims.js";
/** Not for sale: how a wreck from the junkyard stands without its wheels, and the dirt on its windows. See junkyard.ts. */
const wreck = { lift: { flat: -0.1 } as Record<string, number>, film: { dirt: "#6e5c40" } as Record<string, string> };
export const liftOf = (id = ""): number => lifts[id] ?? wreck.lift[id] ?? 0;
export const filmOf = (id = ""): string | undefined => films[id] ?? wreck.film[id];
