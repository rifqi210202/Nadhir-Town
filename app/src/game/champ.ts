// The championship: five drag races in five towns against the same seven drivers. Every race is timed, the times give points, and the most points win the season.
// The drivers are the people from the coffee shop. A season follows from the week and the class, so nothing about them has to be stored.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { evCars } from "./ev.ts";
import { members, type Member } from "./kopdar.ts";
import { weekOf } from "./league.ts";
import { random } from "./race.ts";
import { chapters } from "./story.ts";
type Text = readonly [string, string];

export const CHAMP = { rounds: 5, drivers: 8, points: [10, 8, 6, 5, 4, 3, 2, 1] } as const;
/** `max` is the power a car may have at most. The skills are those of the weakest and the best driver. */
export type League = { /** For electric cars only. */ ev?: true; id: string; name: Text; max: number; level: number; skill: [number, number]; round: [number, number, number]; prize: [number, number, number]; credits: number; xp: number; color: [string, string] };
export const leagues: League[] = [
  { id: "small", name: ["Kejuaraan Mungil", "Small Car Series"], max: 250, level: 4, skill: [0.4, 0.72], round: [150, 100, 60], prize: [1500, 900, 500], credits: 2, xp: 40, color: ["#8fe08a", "#23803a"] },
  { id: "street", name: ["Kejuaraan Jalanan", "Street Series"], max: 400, level: 9, skill: [0.5, 0.81], round: [300, 200, 120], prize: [3500, 2000, 1200], credits: 3, xp: 60, color: ["#6fd3e6", "#1d7fa3"] },
  { id: "pro", name: ["Kejuaraan Pro", "Pro Series"], max: 600, level: 15, skill: [0.57, 0.88], round: [550, 370, 220], prize: [7000, 4000, 2500], credits: 4, xp: 85, color: ["#d9a7f2", "#7a35a8"] },
  { id: "master", name: ["Kejuaraan Master", "Master Series"], max: 900, level: 23, skill: [0.63, 0.94], round: [900, 600, 360], prize: [14000, 8000, 5000], credits: 6, xp: 120, color: ["#ff8a5c", "#b52a1c"] },
];
/** The same four for electric cars. The limits start higher, because no electric car is as weak as the oldest small ones. */
export const evLeagues: League[] = leagues.map((l, i) => ({ ...l, ev: true, id: cat.EV + l.id, name: [`${l.name[0]} Listrik`, `Electric ${l.name[1]}`], max: [320, 450, 620, 900][i] }));
export const leaguesFor = (ev: boolean) => (ev ? evLeagues : leagues);
const every = [...leagues, ...evLeagues];
export const league = (id: string): League => { const l = every.find((x) => x.id === id); if (!l) throw new Error(`Unknown championship: ${id}`); return l; };

export type Driver = { m: Member; car: string; engine: number; power: number; skill: number };
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const made = new Map<string, { drivers: Driver[]; stops: number[] }>();
/** Who drives this season, the favorite first, and the five towns. */
export function seasonOf(id: string, week: number) {
  const key = `${id}:${week}`, old = made.get(key); if (old) return old;
  const l = league(id), at = every.indexOf(l), r = random(week * 419 + at * 53 + 11), shuffle = <T>(list: T[]) => list.map((x) => [r(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const people = shuffle([...members]).slice(0, CHAMP.drivers - 1), used = new Set<string>(), [low, high] = l.skill;
  const drivers = people.map((m, i): Driver => {
    // Nobody is over the limit, and no two drive the same car. Rather a strong car as it is than a small one tuned to the end.
    const want = l.max * (0.84 + 0.15 * r()); let best = { car: "", engine: 0, power: 0, off: Infinity };
    for (const c of l.ev ? evCars : cat.allCars) for (let engine = 0; !used.has(c.id) && engine <= 5; engine++) { const power = cat.powerAt(c.id, engine), off = Math.abs(power - want) / want + engine * 0.01; if (power <= l.max && off < best.off) best = { car: c.id, engine, power, off }; }
    used.add(best.car); return { m, car: best.car, engine: best.engine, power: best.power, skill: clamp(high - ((high - low) * i) / (people.length - 1) + (r() - 0.5) * 0.04, 0.2, 0.96) };
  });
  const season = { drivers, stops: shuffle(chapters.map((_, i) => i)).slice(0, CHAMP.rounds) }; made.set(key, season); return season;
}

/** One finished race: your score, null after a jumped start, and that of the driver next to you. */
export type Round = { score: number | null; side: string; sideScore: number };
export type Run = { week: number; rounds: Round[] };
/** `runs` has the season of each class that is on, `medals` how often each class ended with gold, silver and bronze. */
export type Champ = { runs: Record<string, Run>; medals: Record<string, [number, number, number]> };
export const NO_CHAMP: Champ = { runs: {}, medals: {} };
/** The season of this class. One that has begun goes on until it is over, also after Monday. A finished one stays until the next week. */
export function runNow(s: Pick<State, "champ">, id: string, now: number): Run {
  const run = s.champ.runs[id], week = weekOf(now); return run && (run.week === week || (run.rounds.length > 0 && run.rounds.length < CHAMP.rounds)) ? run : { week, rounds: [] };
}
export const over = (run: Run) => run.rounds.length >= CHAMP.rounds;

export type Line = { /** The id of a driver, or "me". */ who: string; score: number | null; points: number };
/** The order of one race. Two at a time drive, but the clock decides over all eight. */
export function orderOf(id: string, run: Run, k: number): Line[] {
  const { drivers } = seasonOf(id, run.week), round = run.rounds[k], l = league(id), r = random(run.week * 677 + every.indexOf(l) * 89 + k * 13 + 7);
  const all = drivers.map((d) => { const luck = r() * 2 - 1; return { who: d.m.id, score: d.m.id === round.side ? round.sideScore : Math.round(d.skill * 850 + (300 * d.power) / (d.power + l.max * 0.92) + luck * 110) }; });
  const lines: { who: string; score: number | null }[] = [{ who: "me", score: round.score }, ...all];
  // With the same time the player is ahead. A jumped start is last and gets nothing.
  return lines.sort((a, b) => (b.score ?? -1) - (a.score ?? -1)).map((x, i) => ({ ...x, points: x.score === null ? 0 : CHAMP.points[i] }));
}
export type Place = { who: string; points: number; wins: number };
/** The table after so many races. Equal points go to who won more races, then to who was ahead in the last one. Before the first race the favorites are on top. */
export function tableOf(id: string, run: Run, after = run.rounds.length): Place[] {
  const { drivers } = seasonOf(id, run.week), list = [...drivers.map((d) => d.m.id), "me"].map((who): Place & { last: number } => ({ who, points: 0, wins: 0, last: 9 }));
  for (let k = 0; k < after; k++) orderOf(id, run, k).forEach((x, i) => { const p = list.find((y) => y.who === x.who)!; p.points += x.points; if (!i) p.wins++; p.last = i; });
  return list.sort((a, b) => b.points - a.points || b.wins - a.wins || a.last - b.last).map(({ who, points, wins }) => ({ who, points, wins }));
}
export const placeOf = (list: { who: string }[], who = "me") => list.findIndex((x) => x.who === who);
/** Who lines up beside you: the driver closest to you in the table, the one ahead first. */
export function sideOf(id: string, run: Run): Driver {
  const table = tableOf(id, run), me = placeOf(table), who = run.rounds.length ? (table[me - 1] ?? table[me + 1]).who : table[0].who; return seasonOf(id, run.week).drivers.find((d) => d.m.id === who)!;
}

/** The id of a race says which class, week, race and driver it is. */
export const champId = (id: string, run: Run) => `champ:${id}:${run.week}:${run.rounds.length}:${sideOf(id, run).m.id}`;
export type ChampRace = { league: League; week: number; round: number; driver: Driver; stop: (typeof chapters)[number]; rival: Omit<cat.Rival, "level"> };
export function champRace(id: string): ChampRace | null {
  const [mark, c, w, k, who] = id.split(":"), l = mark === "champ" && every.find((x) => x.id === c), week = Number(w), round = Number(k); if (!l || !Number.isSafeInteger(week) || week < 0 || !(round >= 0 && round < CHAMP.rounds)) return null;
  const { drivers, stops } = seasonOf(l.id, week), driver = drivers.find((d) => d.m.id === who); if (!driver) return null;
  const { car } = driver.m; return { league: l, week, round, driver, stop: chapters[stops[round]], rival: { id, name: driver.m.name, car: driver.car, paint: car.paint, skill: driver.skill, ...(driver.engine && { engine: driver.engine }), ...(car.rim && { rim: car.rim }) } };
}
/** What a place in one race pays. Every place earns XP, the first one four times as much as the last. */
export const roundPay = (l: League, place: number) => ({ coins: l.round[place] ?? 0, xp: Math.round(l.xp * [1, 0.85, 0.7, 0.55, 0.45, 0.38, 0.3, 0.25][place]) });
