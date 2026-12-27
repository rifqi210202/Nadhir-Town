// The race crew: employees who come along to a race. Each of them has one duty there, next to the one in the garage.
import { starsFor, worker } from "./people.ts";
type Text = readonly [string, string];

/** start: a wider zone for the tires. shift: more room around the shift line. coins and xp: a share on top. fuel and care: every so many races one is free. */
export type Duty = "start" | "shift" | "coins" | "xp" | "fuel" | "care";
/** `gain` is a share, but a number of races for fuel and care, and those go down. `star` comes on top for every star. */
type Post = { duty: Duty; gain: number; star: number };
export const posts: Record<string, Post> = {
  agus: { duty: "start", gain: 0.2, star: 0.1 }, dewi: { duty: "coins", gain: 0.05, star: 0.05 }, rojali: { duty: "fuel", gain: 6, star: -1 }, fitri: { duty: "xp", gain: 0.1, star: 0.05 },
  kevin: { duty: "shift", gain: 0.2, star: 0.1 }, harun: { duty: "care", gain: 5, star: -1 }, marni: { duty: "xp", gain: 0.25, star: 0.05 }, togar: { duty: "start", gain: 0.4, star: 0.1 },
};
export const dutyNames: Record<Duty, Text> = { start: ["Penjaga ban", "Tire keeper"], shift: ["Pemandu gigi", "Gear guide"], coins: ["Manajer hadiah", "Prize manager"], xp: ["Pelatih", "Coach"], fuel: ["Juru bensin", "Fuel keeper"], care: ["Montir balap", "Race mechanic"] };

/** How many come along, by level. */
export const PIT_LEVELS = [2, 12, 40];
export const placesAt = (level: number) => PIT_LEVELS.filter((l) => level >= l).length;
/** `races` were run with everybody's race count, `turns` count up to the next race that saves something. */
export type Pit = { team: string[]; races: Record<string, number>; turns: { fuel: number; care: number } };
export const NO_PIT: Pit = { team: [], races: {}, turns: { fuel: 0, care: 0 } };

export const pitGain = (id: string, races: number) => { const p = posts[worker(id).id]; return p.gain + p.star * starsFor(races); };
/** What this group does together. Two people with the same duty do not add up: the better one counts. */
export function helpOf(ids: readonly string[], races: Pit["races"]): Record<Duty, number> {
  const help = { start: 0, shift: 0, coins: 0, xp: 0, fuel: 0, care: 0 };
  for (const id of ids) { const { duty, star } = posts[id], g = pitGain(id, races[id] ?? 0); help[duty] = !help[duty] ? g : star < 0 ? Math.min(help[duty], g) : Math.max(help[duty], g); }
  return help;
}
