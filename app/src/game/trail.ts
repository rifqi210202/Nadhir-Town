// The map adventure. The map, its roads and its prizes all follow from the season number, and the season follows
// from the clock, so everybody has the same map at the same time without a server.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";

export type Stop = { kind: "coins" | "chest" | "fuel" | "boss"; fuel: number; coins?: number; credits?: number; tank?: number; boss?: string };
export type Trail = { season: number; endsAt: number; map: cat.TrailMap; /** Thirty steps, ten for each part. Two stops in one step is a fork. */ steps: Stop[][] };

export const seasonOf = (now: number) => Math.max(0, Math.floor((now - cat.TRAIL.start) / cat.TRAIL.ms));
const built = new Map<number, Trail>();
export function trailOf(season: number): Trail {
  const old = built.get(season); if (old) return old;
  const r = random((season + 1) * 7919), map = cat.trails[season % cat.trails.length], shuffle = <T,>(list: T[]) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const steps = [1, 1.5, 2].flatMap((k, part) => {
    const money = (low: number, more: number) => Math.round((k * (low + r() * more)) / 10) * 10;
    const coins = (): Stop => ({ kind: "coins", fuel: 1, coins: money(100, 60) }), chest = (): Stop => ({ kind: "chest", fuel: 3, coins: money(320, 120) }), pump = (): Stop => ({ kind: "fuel", fuel: 0, tank: 3 }), rich = (): Stop => ({ ...chest(), fuel: 4, ...(part === 2 ? { credits: 1 } : { coins: money(460, 120) }) });
    const [a, b, c, d, e] = shuffle([coins, coins, pump, chest, coins]), fork = (x: () => Stop, y: () => Stop) => shuffle([x(), y()]);
    const boss: Stop = { kind: "boss", fuel: cat.FUEL.perRace, boss: map.bosses[part].id, coins: map.bosses[part].prize, ...(part === 2 && { credits: cat.TRAIL.gems }) };
    return [[coins()], [a()], fork(coins, chest), [b()], [c()], fork(pump, coins), [d()], fork(coins, rich), [e()], [boss]];
  });
  const trail = { season, endsAt: cat.TRAIL.start + (season + 1) * cat.TRAIL.ms, map, steps }; built.set(season, trail); return trail;
}
/** Where the player is on the map of the moment. A new season starts at the beginning. */
export function trailNow(s: Pick<State, "trail">, now: number) {
  const trail = trailOf(seasonOf(now)), picks = s.trail.season === trail.season ? s.trail.picks : [];
  return { ...trail, picks, at: picks.length, done: picks.length >= trail.steps.length, here: trail.steps[picks.length] as Stop[] | undefined };
}
