// Events that follow the real calendar. Nothing is stored about them except what the player did.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
type Text = readonly [string, string];

const DAY = 86_400_000;
export type SeasonId = "newyear" | "lebaran" | "merdeka";
export type Task = { id: string; title: Text; event: cat.EventName; target: number };
export type Season = { id: SeasonId; name: Text; /** What you collect. */ token: Text; hello: Text; tasks: Task[] };
export const seasons: Record<SeasonId, Season> = {
  newyear: { id: "newyear", name: ["Tahun Baru", "New Year"], token: ["kembang api", "fireworks"], hello: ["Selamat Tahun Baru! Kota ini terang semalaman.", "Happy New Year! The town is lit all night."], tasks: [
    { id: "party", title: ["Pesta jalanan: menangkan 5 balapan", "Street party: win 5 races"], event: "race_won", target: 5 },
    { id: "clean", title: ["Bersih-bersih akhir tahun: selesaikan 10 pekerjaan", "Year-end cleaning: finish 10 jobs"], event: "job_collected", target: 10 },
    { id: "gift", title: ["Bagi-bagi kado: selesaikan 6 antaran", "Bring the presents: finish 6 deliveries"], event: "delivery_done", target: 6 }] },
  lebaran: { id: "lebaran", name: ["Lebaran", "Eid"], token: ["ketupat", "ketupat"], hello: ["Selamat Idulfitri, mohon maaf lahir dan batin.", "Eid Mubarak! May all be forgiven."], tasks: [
    { id: "mudik", title: ["Mudik: selesaikan 2 jalan-jalan", "Going home: finish 2 long trips"], event: "tour_done", target: 2 },
    { id: "visit", title: ["Silaturahmi: bantu tetangga 5 kali", "Visiting: help neighbors 5 times"], event: "neighbor_helped", target: 5 },
    { id: "shine", title: ["Mobil kinclong: selesaikan 10 pekerjaan", "Shiny cars: finish 10 jobs"], event: "job_collected", target: 10 }] },
  merdeka: { id: "merdeka", name: ["17 Agustus", "Independence Day"], token: ["bendera", "flags"], hello: ["Dirgahayu Republik Indonesia! Ayo ikut lombanya.", "Happy birthday, Indonesia! Join the games."], tasks: [
    { id: "sack", title: ["Adu cepat: menangkan 5 balapan", "Speed contest: win 5 races"], event: "race_won", target: 5 },
    { id: "team", title: ["Gotong royong: bantu tetangga 5 kali", "All together: help neighbors 5 times"], event: "neighbor_helped", target: 5 },
    { id: "round", title: ["Keliling kampung: selesaikan 6 antaran", "Around the village: finish 6 deliveries"], event: "delivery_done", target: 6 }] },
};
/** Tokens for the things you do anyway, up to `perDay`. The gift and the tasks come on top. */
export const TOKENS: Partial<Record<cat.EventName, number>> = { job_collected: 1, delivery_done: 2, car_rented: 2, tow_done: 2, engine_built: 2, race_won: 2, neighbor_helped: 3, show_joined: 3, tour_done: 5 };
export const SEASON = { perDay: 40, gift: 10, task: 30, /** What a token left over is worth in coins. */ rest: 20 };

/** The first day of Syawal by the Umm al-Qura calendar. The official day can be one later, and the event is long enough for both. */
export const EID = ["2027-03-09", "2028-02-26", "2029-02-14", "2030-02-04", "2031-01-24", "2032-01-14", "2033-01-03", "2033-12-23", "2034-12-12", "2035-12-01", "2036-11-19"];
export type Round = { key: string; season: Season; start: number; end: number };
/** Every event that touches the years around `now`, in order. Each lasts two weeks. */
function rounds(now: number): Round[] {
  const y = new Date(now).getUTCFullYear(), out: Round[] = [], add = (id: SeasonId, start: number) => out.push({ key: `${id}-${new Date(start).toISOString().slice(0, 10)}`, season: seasons[id], start, end: start + 14 * DAY });
  for (const e of EID) if (Math.abs(Number(e.slice(0, 4)) - y) <= 1) add("lebaran", Date.parse(e) - 9 * DAY);
  for (const k of [y - 1, y, y + 1]) { add("merdeka", Date.UTC(k, 7, 8)); add("newyear", Date.UTC(k, 11, 22)); }
  return out;
}
/** The event going on, or null. When Lebaran falls in the New Year weeks, Lebaran wins. */
export const seasonOn = (now: number): Round | null => rounds(now).find((r) => now >= r.start && now < r.end) ?? null;
export const seasonsAhead = (now: number) => rounds(now).filter((r) => r.start > now).sort((a, b) => a.start - b.start).slice(0, 3);
/** The player's part in the event of now. Tokens of an event that is over wait in `old` to be traded for coins. */
export function seasonNow(s: Pick<State, "season">, now: number): State["season"] {
  const key = seasonOn(now)?.key ?? ""; if (s.season.key === key) return s.season;
  const { sum, road } = s.season, late = s.season.key.startsWith("newyear") && sum > 0 ? { sum, road } : s.season.late;
  return { key, tokens: 0, gift: "", day: "", today: 0, counts: {}, claimed: [], old: s.season.old + s.season.tokens, sum: 0, road: [], bell: false, show: "", ...(late && !key.startsWith("newyear") && { late }) };
}
/** Adds tokens. `sum` keeps counting them after they are traded, for the road of prizes in party.ts. */
export const gain = (x: State["season"], n: number) => { x.tokens += n; x.sum += n; };
/** Adds the tokens and the progress for something that just happened. Changes `s.season` only. */
export function collect(s: Pick<State, "season">, event: cat.EventName, times: number, now: number) {
  s.season = seasonNow(s, now); const x = s.season; if (!x.key) return; const day = new Date(now).toISOString().slice(0, 10); if (x.day !== day) { x.day = day; x.today = 0; }
  x.counts[event] = (x.counts[event] ?? 0) + times; const n = Math.min(SEASON.perDay - x.today, (TOKENS[event] ?? 0) * times); x.today += n; gain(x, n);
}
/** How many things wait to be collected in the event. */
export function seasonWaits(s: Pick<State, "season">, now: number) {
  const on = seasonOn(now), x = seasonNow(s, now), day = new Date(now).toISOString().slice(0, 10);
  return (x.old > 0 ? 1 : 0) + (on ? (x.gift !== day ? 1 : 0) + on.season.tasks.filter((k) => !x.claimed.includes(k.id) && (x.counts[k.event] ?? 0) >= k.target).length : 0);
}
