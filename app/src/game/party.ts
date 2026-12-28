// The big New Year party inside the event of season.ts: a road of prizes, a gift at midnight, and a fireworks show to run yourself.
// A show follows from the day, so only the last day it paid is saved. No server, and the clock of the player decides when the year starts.
import type { State } from "./engine.ts";
import { random } from "./race.ts";
import { seasonOn, type Round } from "./season.ts";

type Text = readonly [string, string];
/** One stop on the road. `at` counts every firework collected in the event, also the ones that were traded away. */
export type Stop = { at: number; coins?: number; credits?: number; item?: string; /** Pick one of `goldCars`. */ car?: true };
export const road: Stop[] = [{ at: 20, coins: 2027 }, { at: 50, credits: 3 }, { at: 90, coins: 6000 }, { at: 130, item: "newyearclock" }, { at: 180, credits: 7 }, { at: 240, coins: 15000 }, { at: 300, car: true }];
/** The three cars of the main prize, all in the gold of the year. */
export const goldCars = ["toyota-supra-1994", "nissan-skyline-r34", "lamborghini-countach-1985"], GOLD = "#e3a712";
/** What waits when the year begins. */
export const MIDNIGHT = { coins: 20270, credits: 10, xp: 200 } as const;

const DAY = 86_400_000;
/** The year that begins in this round, or null when it is another event. */
export const yearOf = (r: Pick<Round, "key" | "season"> | null) => (r?.season.id === "newyear" ? Number(r.key.slice(8, 12)) + 1 : null);
/** Midnight where the player is. */
export const midnightOf = (year: number) => new Date(year, 0, 1).getTime();
/** The first place on earth starts the year 14 hours before UTC. The rules cannot be stricter than that. */
export const rung = (year: number, now: number) => now >= Date.UTC(year, 0, 1) - 14 * 3_600_000;

type Has = Pick<State, "season">;
/** Where prizes of the road can still be taken: this event, or the last one if something was left behind. */
export const roadNow = (x: State["season"]) => (x.key.startsWith("newyear") ? { sum: x.sum, road: x.road, late: false } : x.late ? { ...x.late, late: true } : null);
export const reached = (x: { sum: number; road: number[] }) => road.filter((p) => x.sum >= p.at && !x.road.includes(p.at));

/** A show has ten rockets. Each one passes a ring in the sky, and that is the moment to light it. Times are in milliseconds after its launch. */
export const SHOW = { rockets: 10, first: 1500, gap: 2400, rise: 1700, perfect: 80, good: 190, points: [0, 1, 2, 3], stars: [0, 14, 24], coins: [600, 1100, 1800], tokens: [8, 14, 20], xp: [15, 25, 40] } as const;
export type Kind = "peony" | "ring" | "willow" | "heart" | "star" | "double";
export type Rocket = { at: number; /** When it passes the ring. */ ring: number; /** 0 to 1, from left to right. */ x: number; kind: Kind; color: number };
const kinds: Kind[] = ["peony", "ring", "willow", "heart", "star", "double"];
export function rocketsOf(seed: number): Rocket[] {
  const r = random(seed); r(); let last = 0.5; const order = [...kinds, ...kinds].map((k) => [r(), k] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return Array.from({ length: SHOW.rockets }, (_, i) => { let x = 0.16 + r() * 0.68; if (Math.abs(x - last) < 0.18) x = x > 0.5 ? x - 0.34 : x + 0.34; last = x; return { at: SHOW.first + i * SHOW.gap, ring: 850 + Math.round(r() * 550), x, kind: order[i], color: Math.floor(r() * 6) }; });
}
export const showSeed = (now: number) => Math.floor(now / DAY) * 31 + 7;
/** 3 just right, 2 good, 1 lit but off, 0 never lit. */
export const lit = (r: Rocket, ms: number | null) => { if (ms === null) return 0; const d = Math.abs(ms - r.ring); return d <= SHOW.perfect ? 3 : d <= SHOW.good ? 2 : 1; };
/** How high a rocket is, 0 to 1. It slows down on the way up. */
export const heightAt = (ms: number) => 1 - (1 - Math.min(1, Math.max(0, ms / SHOW.rise))) ** 1.7;
export type ShowResult = { stars: 1 | 2 | 3; points: number; perfect: number };
/** Null when the list is not a show. */
export function judgeShow(seed: number, presses: (number | null)[]): ShowResult | null {
  if (presses.length !== SHOW.rockets || !presses.every((p) => p === null || (Number.isFinite(p) && p >= 0 && p <= SHOW.rise))) return null;
  const marks = rocketsOf(seed).map((r, i) => lit(r, presses[i])), points = marks.reduce<number>((a, m) => a + SHOW.points[m], 0); return { points, perfect: marks.filter((m) => m === 3).length, stars: (SHOW.stars.findLastIndex((s) => points >= s) + 1) as 1 | 2 | 3 };
}
/** Things of the party that wait: prizes on the road, the gift of midnight, and the show of today. */
export function partyWaits(s: Has, x: State["season"], now: number) {
  const on = seasonOn(now), year = yearOf(on), r = roadNow(x); return (r ? reached(r).length : 0) + (year ? +(!x.bell && now >= midnightOf(year)) + +(x.show !== new Date(now).toISOString().slice(0, 10)) : 0);
}
export const cheers: Record<1 | 2 | 3, Text> = { 1: ["Meriah! Besok bisa lebih heboh lagi.", "Festive! Tomorrow can be even louder."], 2: ["Seluruh kota keluar rumah untuk menonton!", "The whole town came out to watch!"], 3: ["Luar biasa! Langitnya milikmu malam ini.", "Amazing! The sky is yours tonight."] };
