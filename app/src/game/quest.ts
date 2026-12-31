// The weekly missions, the same for everybody of the same level, from Monday to Sunday: five from here and up to ten more from tasks.ts.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { weekEnd, weekOf } from "./league.ts";
import { random } from "./race.ts";
import { taskXp, weekFill } from "./tasks.ts";

type Pay = { coins: number; credits?: number; xp?: number };
/** `level` is where the things it asks for open. */
type Quest = cat.Mission & { level: number };
/** This one comes back every week. */
const always: Quest = { id: "w-daily", title: ["Selesaikan 12 misi harian", "Finish 12 daily missions"], event: "daily_done", target: 12, coins: 1500, level: 1 };
export const weeklyPool: Quest[] = [
  { id: "w-jobs", title: ["Selesaikan 20 pekerjaan", "Finish 20 jobs"], event: "job_collected", target: 20, coins: 1000, level: 1 },
  { id: "w-deliver", title: ["Antar 10 barang", "Make 10 deliveries"], event: "delivery_done", target: 10, coins: 1000, level: 1 },
  { id: "w-win", title: ["Menang 10 balapan", "Win 10 races"], event: "race_won", target: 10, coins: 1200, level: 1 },
  { id: "w-perfect", title: ["Oper gigi sempurna 25 kali", "Make 25 perfect shifts"], event: "perfect_shift", target: 25, coins: 900, level: 1 },
  { id: "w-help", title: ["Kerjakan 12 tugas di rumah tetangga", "Do 12 chores for the neighbors"], event: "chore_done", target: 12, coins: 1000, level: 1 },
  { id: "w-box", title: ["Buka 4 kotak kejutan", "Open 4 surprise boxes"], event: "box_opened", target: 4, coins: 700, level: 1 },
  { id: "w-tour", title: ["Selesaikan 3 jalan-jalan", "Finish 3 long trips"], event: "tour_done", target: 3, coins: 1400, level: 3 },
  { id: "w-show", title: ["Ikut kontes mobil 4 kali", "Enter 4 car shows"], event: "show_joined", target: 4, coins: 1200, level: 3 },
];
/** On top of the missions themselves, for finishing this many. */
export const WEEK_GOALS: { id: string; at: number; pay: Pay }[] = [{ id: "three", at: 3, pay: { coins: 1500 } }, { id: "all", at: 5, pay: { coins: 3000, credits: 3 } }, { id: "eight", at: 8, pay: { coins: 5000, credits: 1 } }, { id: "twelve", at: 12, pay: { coins: 9000, credits: 3 } }];
const grow = (coins: number, level: number) => Math.round((coins * (1 + 0.05 * (level - 1))) / 10) * 10;

/** The missions of a week, for someone who had this level when it began. */
export function questsOn(week: number, level: number): Quest[] {
  const r = random(week * 131 + 7), pool = weeklyPool.filter((q) => q.level <= level);
  return weekFill([always, ...Array.from({ length: 4 }, () => pool.splice(Math.floor(r() * pool.length), 1)[0])], week, level);
}
function board(x: State["quest"]) {
  const list = questsOn(x.week, x.level).map((q) => { const n = Math.min(q.target, x.counts[q.event] ?? 0); return { m: q, n, done: n >= q.target, claimed: x.claimed.includes(q.id), pay: { coins: grow(q.coins, x.level), ...(q.credits && { credits: q.credits }), ...(q.xp && { xp: taskXp(q.xp, x.level) }) } as Pay }; }), full = list.filter((q) => q.done).length;
  return { list, full, goals: WEEK_GOALS.filter((g) => g.at <= list.length).map((g) => ({ ...g, done: full >= g.at, claimed: x.claimed.includes(g.id) })) };
}
/** Everything finished but not collected yet, by id. */
const due = (x: State["quest"]) => { const b = board(x); return [...b.list.map((q) => ({ id: q.m.id, ...q })), ...b.goals].filter((q) => q.done && !q.claimed); };
/** The week as it stands now. What was finished but not collected in an older week waits in `left`. */
export function questNow(s: Pick<State, "quest" | "level">, now: number): State["quest"] {
  const x = s.quest, week = weekOf(now); if (week <= x.week) return x;
  const left = { ...x.left }; for (const q of due(x)) { left.coins += q.pay.coins + (q.pay.xp ?? 0) /* XP that was never collected becomes coins */; left.credits += q.pay.credits ?? 0; }
  return { week, level: s.level, counts: {}, claimed: [], left };
}
/** For the window: the missions, the goals, and when new ones come. */
export function weekly(s: Pick<State, "quest" | "level">, now: number) { const x = questNow(s, now); return { ...board(x), week: x.week, left: x.left, wait: due(x), endsAt: weekEnd(x.week) }; }
export const questsWait = (s: Pick<State, "quest" | "level">, now: number) => { const w = weekly(s, now); return w.wait.length + (w.left.coins || w.left.credits ? 1 : 0); };
