// The statistics: what the game writes down besides the counts of every event. `tally` looks at the garage before and after an action, so no other rule has to know about it.
import * as cat from "./catalog.ts";
import type { Outcome, State } from "./engine.ts";
import { dayAt } from "./gifts.ts";
import { seconds, speedAt, type RaceInputs } from "./race.ts";
type Text = readonly [string, string];

export const STATS = { /** How many days the charts go back. */ days: 30, /** The run-out after the last shift, in ms, when the car is at its fastest. */ runOut: 1500 } as const;
export type Day = { /** Counts from 1970. */ d: number; races: number; wins: number; jobs: number; coins: number; xp: number };
export type Measure = Exclude<keyof Day, "d" | "wins">;
/** time, react and margin are in ms, and less is better. */
export type BestId = "time" | "react" | "speed" | "streak" | "margin" | "coins" | "races" | "jobs";
export type Best = { v: number; d: number; /** The car that did it. */ model?: string };
/** How often a model raced, won, and finished an errand or a trip. */
export type CarLog = { races: number; wins: number; trips: number };
export type Stats = { /** The first day that was written down. 0 is not yet. */ since: number; money: { in: number; out: number; gemsIn: number; gemsOut: number }; days: Day[]; /** On how many days you played, and how many in a row. */ played: number; row: number; bestRow: number; /** Races won in a row, right now. */ streak: number; cars: Record<string, CarLog>; best: Partial<Record<BestId, Best>> };
export const NO_STATS: Stats = { since: 0, money: { in: 0, out: 0, gemsIn: 0, gemsOut: 0 }, days: [], played: 0, row: 0, bestRow: 0, streak: 0, cars: {}, best: {} };
/** For a garage from before the statistics. The days with a bonus are the least you played. */
export const firstStats = (s: Pick<State, "daily">): Stats => ({ ...structuredClone(NO_STATS), played: Math.max(0, s.daily.days - 1) });

export const bestIds: BestId[] = ["time", "speed", "react", "streak", "margin", "coins", "races", "jobs"];
const less = new Set<BestId>(["time", "react", "margin"]);
/** Is this better than the record? The first one always is. */
export const beats = (id: BestId, v: number, old: Best | undefined) => !old || (less.has(id) ? v < old.v : v > old.v);

/** Every coin that comes in or goes out. Coins that are only held in the auction hall do not count. */
export function money(x: Stats, r: { coins?: number; credits?: number }) { const c = r.coins ?? 0, g = r.credits ?? 0, m = x.money; if (c > 0) m.in += c; else m.out -= c; if (g > 0) m.gemsIn += g; else m.gemsOut -= g; }

/** A drag race as the records see it. */
export type Drag = { model: string; time: number; react: number; speed: number; margin: number };
export function dragOf(model: string, stage: number, power: number, v: NonNullable<Outcome["verdict"]>, inputs: RaceInputs): Drag | null {
  if (v.falseStart || inputs.shifts.length !== 3) return null;
  return { model, time: Math.round(seconds(v.score) * 1000), react: v.reaction, speed: Math.round(speedAt(power, cat.topAt(model, stage), inputs, inputs.shifts[2] + STATS.runOut)), margin: Math.round((seconds(v.rivalScore) - seconds(v.score)) * 1000) };
}
/** Writes one action down. Says which records of a race were broken; a first one is not announced. */
export function tally(before: State, next: State, now: number, raced: { cars: string[]; drag?: Drag | null; practice?: boolean }): BestId[] {
  const x = next.stats, d = dayAt(now), more = (e: cat.EventName) => (next.counts[e] ?? 0) - (before.counts[e] ?? 0), log = (model: string) => (x.cars[model] ??= { races: 0, wins: 0, trips: 0 }), broken: BestId[] = [];
  const best = (id: BestId, v: number, model?: string) => { const old = x.best[id]; if (v <= 0 || !beats(id, v, old)) return; x.best[id] = { v, d, ...(model && { model }) }; if (old && (id === "time" || id === "react" || id === "speed")) broken.push(id); };
  x.since ||= d; let today = x.days.find((y) => y.d === d);
  if (!today) {
    const last = x.days.at(-1)?.d ?? 0; x.played++; if (d > last) x.row = d === last + 1 ? x.row + 1 : 1; x.bestRow = Math.max(x.bestRow, x.row);
    today = { d, races: 0, wins: 0, jobs: 0, coins: 0, xp: 0 }; x.days = [...x.days, today].sort((a, b) => a.d - b.d).slice(-STATS.days);
  }
  const races = more("race_run"), wins = more("race_won");
  today.races += races; today.wins += wins; today.jobs += more("job_collected"); today.coins += x.money.in - before.stats.money.in; today.xp += Math.max(0, next.xp - before.xp);
  if (races > 0) for (const m of raced.cars) { const c = log(m); c.races++; if (wins > 0) c.wins++; }
  if (races > 0 && !raced.practice) x.streak = wins > 0 ? x.streak + 1 : 0;
  for (const trip of before.trips) if (!next.trips.some((y) => y.id === trip.id)) { const car = before.cars.find((c) => c.id === trip.car); if (car) log(car.model).trips++; }
  const g = raced.drag; if (g) { best("time", g.time, g.model); best("speed", g.speed, g.model); best("react", g.react, g.model); if (wins > 0) best("margin", g.margin, g.model); }
  best("streak", x.streak); best("coins", today.coins); best("races", today.races); best("jobs", today.jobs);
  return broken;
}

/** The last `n` days, oldest first. A day without playing is a zero, a day from before the statistics is null. */
export const lastDays = (x: Pick<Stats, "days" | "since">, today: number, n: number): { d: number; day: Day | null }[] => Array.from({ length: n }, (_, i) => { const d = today - n + 1 + i; return { d, day: !x.since || d < x.since ? null : x.days.find((y) => y.d === d) ?? { d, races: 0, wins: 0, jobs: 0, coins: 0, xp: 0 } }; });
/** This many days against the same number before. `was` is null when those days were not all written down. */
export function compare(x: Pick<Stats, "days" | "since">, today: number, n: number, what: Measure): { is: number; was: number | null } {
  const sum = (to: number) => lastDays(x, to, n).reduce((a, y) => a + (y.day?.[what] ?? 0), 0);
  return { is: sum(today), was: n * 2 <= STATS.days && x.since && x.since <= today - 2 * n + 1 ? sum(today - n) : null };
}

/** What you do most. Every group is a plain sum of the events in it. */
export const habits: { id: string; name: Text; type: Text; says: Text; events: cat.EventName[] }[] = [
  { id: "race", name: ["Balapan", "Racing"], type: ["Raja Jalanan", "Ruler of the Road"], says: ["Lampu hijau adalah warna kesukaanmu.", "Green is your favorite color, on a light at least."], events: ["race_run"] },
  { id: "work", name: ["Kerja dan usaha", "Jobs and business"], type: ["Montir Rajin", "Hard-Working Mechanic"], says: ["Tanganmu jarang bersih dari oli.", "Your hands are never free of oil for long."], events: ["job_collected", "dealer_served", "fair_shift", "hrd_hired", "carwash_done", "audio_done", "interior_done", "ac_done", "ac_hired", "volt_done", "volt_fitted", "repair_done", "repair_judged", "staff_bonus", "staff_hired", "staff_kept", "payday", "side_done", "side_deal", "tax_paid", "goods_filled", "till_taken", "shop_task", "biz_collected", "engine_built"] },
  { id: "drive", name: ["Antar dan jalan-jalan", "Errands and trips"], type: ["Sopir Andalan", "Trusted Driver"], says: ["Mobilmu lebih sering di jalan daripada di garasi.", "Your cars see more road than garage."], events: ["car_insured", "claim_paid", "truck_rented", "angkot_rented", "bus_trip", "ambulance_rented", "travel_trip", "delivery_done", "touring_done", "tour_done", "car_rented", "tow_done", "celeb_ride", "trail_step", "lesson_done", "taxi_ride"] },
  { id: "style", name: ["Modifikasi dan rawat", "Tuning and care"], type: ["Seniman Mobil", "Car Artist"], says: ["Tidak ada mobil polos yang aman di dekatmu.", "No plain car is safe near you."], events: ["car_painted", "rim_bought", "part_bought", "livery_on", "plate_on", "engine_upgraded", "car_washed", "ev_charged", "audio_fitted", "interior_fitted"] },
  { id: "people", name: ["Tetangga dan teman", "Neighbors and friends"], type: ["Sahabat Warga", "Everybody's Friend"], says: ["Satu kampung kenal suara mesinmu.", "The whole street knows the sound of your engine."], events: ["arisan_draw", "neighbor_helped", "gift_sent", "meet_joined", "dream_done"] },
  { id: "shop", name: ["Belanja dan koleksi", "Shopping and collecting"], type: ["Kolektor Sejati", "True Collector"], says: ["Selalu ada tempat untuk satu lagi.", "There is always room for one more."], events: ["car_bought", "car_traded", "item_bought", "auction_won", "auction_sold", "style_bought", "clothes_bought", "box_opened", "name_changed"] },
  { id: "fun", name: ["Santai", "Fun and games"], type: ["Si Paling Santai", "Easygoing One"], says: ["Hidup itu bukan cuma soal mesin.", "Life is not only about engines."], events: ["secret_met", "contact_saved", "secret_visited", "fair_quiz", "quiz_done", "show_done", "tires_changed", "stamp_made", "sticker_bought", "photo_taken"] },
];
export const habitsOf = (s: Pick<State, "counts">) => habits.map((h) => ({ h, n: h.events.reduce((a, e) => a + (s.counts[e] ?? 0), 0) })).sort((a, b) => b.n - a.n);
/** Every model that did something, the busiest first. */
export const carLogs = (x: Pick<Stats, "cars">) => Object.entries(x.cars).map(([model, c]) => ({ model, ...c })).sort((a, b) => b.races + b.trips - (a.races + a.trips) || b.wins - a.wins);

/** Could the game have written this? */
export function isStats(x: Stats): boolean {
  const whole = (n: unknown, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= max, map = (l: unknown): l is Record<string, unknown> => !!l && typeof l === "object" && !Array.isArray(l), car = (id: unknown) => cat.allCars.some((c) => c.id === id);
  return map(x) && whole(x.since, 1e6) && map(x.money) && [x.money.in, x.money.out, x.money.gemsIn, x.money.gemsOut, x.played, x.row, x.bestRow, x.streak].every((n) => whole(n))
    && Array.isArray(x.days) && x.days.length <= STATS.days && x.days.every((y, i) => map(y) && whole(y.d, 1e6) && (!i || y.d > x.days[i - 1].d) && [y.races, y.wins, y.jobs, y.coins, y.xp].every((n) => whole(n)))
    && map(x.cars) && Object.entries(x.cars).every(([id, c]) => car(id) && map(c) && whole(c.races) && whole(c.wins) && c.wins <= c.races && whole(c.trips))
    && map(x.best) && Object.entries(x.best).every(([id, b]) => bestIds.includes(id as BestId) && !!b && whole(b.v) && b.v > 0 && whole(b.d, 1e6) && (b.model === undefined || car(b.model)));
}
