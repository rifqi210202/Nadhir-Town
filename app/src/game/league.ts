// The weekly league. The eleven rivals are played by the computer: their points follow from the week and the clock.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";

const DAY = 86_400_000, WEEK = 7 * DAY, MONDAY = 4 * DAY;   // 1970 began on a Thursday
export const weekOf = (now: number) => Math.floor((now - MONDAY) / WEEK);
export const weekEnd = (week: number) => (week + 1) * WEEK + MONDAY;
/** What each thing you do is worth. */
export const POINTS: Partial<Record<cat.EventName, number>> = { job_collected: 2, delivery_done: 3, car_rented: 3, tow_done: 3, taxi_ride: 1, travel_trip: 1, ambulance_rented: 2, truck_rented: 2, angkot_rented: 2, carwash_done: 1, audio_done: 2, interior_done: 2, ac_done: 1, volt_done: 1, repair_done: 1, staff_hired: 2, payday: 2, side_done: 3, bus_trip: 1, engine_built: 3, tour_done: 10, touring_done: 10, shop_task: 1, arisan_draw: 2, race_won: 4, prix_cup: 10, champ_won: 10, pot_won: 6, champ_race: 2, perfect_shift: 1, trail_step: 1, show_joined: 5, meet_joined: 5, neighbor_helped: 2, car_restored: 10, set_done: 10, tires_changed: 2, show_done: 2, quiz_done: 2, drift_run: 2, gift_sent: 1, album_page: 5, stamp_made: 1, passport_page: 5, biz_built: 5, biz_grown: 3, celeb_ride: 4, dream_done: 4, sticker_shop: 3, sponsor_paid: 5 };
/** Goals for everybody, each once a week. */
export const GOALS = [{ at: 30, coins: 200 }, { at: 100, coins: 600 }, { at: 250, coins: 1500 }, { at: 500, coins: 3000, credits: 1 }];
/** Prizes for the final place. Whoever did nothing gets nothing. */
export const prizeFor = (place: number) => (place === 1 ? { coins: 5000, credits: 3 } : place === 2 ? { coins: 3000, credits: 2 } : place === 3 ? { coins: 2000, credits: 1 } : place <= 6 ? { coins: 1000 } : { coins: 300 });

export type Entry = { racer: Omit<cat.Rival, "level">; points: number };
const ends = [45, 75, 110, 150, 200, 255, 315, 385, 460, 545, 640];
/** The rivals of a week with their points at that moment, best first. */
export function rivalsAt(week: number, now: number): Entry[] {
  const r = random(week * 97 + 11), pool = [...cat.rivals, ...cat.spots.flatMap((s) => s.racers)], gone = Math.max(0, Math.min(1, (now - weekEnd(week - 1)) / WEEK));
  return ends.map((end) => {
    const racer = pool.splice(Math.floor(r() * pool.length), 1)[0], final = Math.round(end * (0.85 + r() * 0.3)), phase = r();
    // Seven busy evenings and seven quiet nights, each rival at hours of their own
    const x = gone * 7 + phase, wave = (y: number) => y - Math.sin(2 * Math.PI * y) / (2 * Math.PI) * 0.9;
    return { racer, points: Math.floor((final * (wave(x) - wave(phase))) / (wave(7 + phase) - wave(phase)) + 1e-6) };
  }).sort((a, b) => b.points - a.points);
}
/** 1 is first, 12 is last. The player wins a tie. */
export const leaguePlace = (points: number, rivals: Entry[]) => 1 + rivals.filter((x) => x.points > points).length;
/** The league as it stands now. When a week is over its result moves to `prizes` and waits there. */
export function leagueNow(s: Pick<State, "league">, now: number): State["league"] {
  const l = s.league, week = weekOf(now); if (week <= l.week) return l;
  return { week, points: 0, claimed: [], prizes: l.points > 0 ? [...l.prizes, { week: l.week, points: l.points, place: leaguePlace(l.points, rivalsAt(l.week, weekEnd(l.week))) }].slice(-4) : l.prizes };
}
/** Something can be collected. */
export const leagueReady = (s: Pick<State, "league">, now: number) => { const l = leagueNow(s, now); return l.prizes.length + GOALS.filter((g) => l.points >= g.at && !l.claimed.includes(g.at)).length; };
