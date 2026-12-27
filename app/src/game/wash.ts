// Washing your own cars. Driving makes a car dirty, and washing it by hand pays a little. Nobody has to: a dirty car drives just as well.
import { climateNow } from "./climate.ts";

/** `perFuel` is how much dirt one drop of fuel leaves, `wet` the same in the rain and in the snow. From `from` on there is something to wash. */
export const WASH = { perFuel: 5, wet: 8, max: 100, from: 20, /** A car of a garage from before there was dirt. */ first: 60 } as const;
type Dirty = { dirt?: number };

export const isWet = (now: number) => ["rain", "snow"].includes(climateNow(now).climate.id);
export const mud = (c: Dirty, units: number, now: number) => Math.min(WASH.max, (c.dirt ?? 0) + units * (isWet(now) ? WASH.wet : WASH.perFuel));
/** How it looks: 0 clean, 1 dusty, 2 dirty, 3 covered in mud. */
export const dirtLevel = (c: Dirty) => { const d = c.dirt ?? 0; return d >= 75 ? 3 : d >= 45 ? 2 : d >= WASH.from ? 1 : 0; };
export const canWash = (c: Dirty) => dirtLevel(c) > 0;
/** More dirt pays more, and so does a higher level. Fuel is what limits it: at level 1 a race leaves dirt for about 15 coins, at level 50 for 40. */
export const washPay = (c: Dirty, level: number) => ({ coins: Math.round((c.dirt ?? 0) * (1.5 + level * 0.05)), xp: Math.round((c.dirt ?? 0) / 4) });
