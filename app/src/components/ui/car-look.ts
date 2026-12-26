/** Looks that need no picture of their own. The ids are the parts in the catalog. */

/** How far the body moves up or down over its wheels, in metres. */
export const lifts: Record<string, number> = { slam: -0.085, low: -0.045, high: 0.05, offroad: 0.1, monster: 0.17 };
/** Window film, laid over a grey picture of the glass. */
export const films: Record<string, string> = { smoke: "#39424a", black: "#0b0d10", blue: "#1c62c4", silver: "#aab6bf", gold: "#cf9420", violet: "#7a35c8" };
/** Light on the ground. These sets wear the LED lamps. */
export const neons: Record<string, string> = { neonteal: "#00f2e0", neonpink: "#ff1fc7" };
/** Rims and tires that have pictures, in the order of the close-ups in rims.webp and tires.webp, see scripts/cars/scene.js. */
export const rimSheets = ["star", "mesh", "turbine", "dish", "split", "wire"], tireSheets = ["whitewall", "redstripe", "letters", "mud", "slick", "lightring"];
