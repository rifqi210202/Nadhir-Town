// How busy every business of the player is. The owner of the game asked for crowds that go up and down by chance, and that fit the moment.
// Two things decide it: luck, drawn anew every forty minutes for each business by itself, and the moment: the hour, the weekend, a holiday or the rain.
// All of it follows from the player's own number and the clock, so nothing is saved.
import type { LandId } from "./land.ts";
import { random } from "./race.ts";
import { holidayOn, wib } from "./travel.ts";
import { isWet } from "./wash.ts";

type Text = readonly [string, string];
const MIN = 60_000;
/** `slot`: how many minutes the luck of a business lasts. `step`: nothing changes in between these minutes. `ahead`: how far the forecast looks. */
export const CROWD = { slot: 40, step: 10, ahead: 240 } as const;
export type Level = 0 | 1 | 2 | 3;
export type Luck = -2 | -1 | 0 | 1 | 2;
export const levels: Text[] = [["Sepi", "Quiet"], ["Biasa", "Normal"], ["Ramai", "Busy"], ["Ramai sekali", "Very busy"]];
/** With many people around, they pay a little more to be first. */
export const eager = [1, 1, 1.05, 1.1] as const;

/** Every business changes at another minute, and draws its own luck. */
const own: Record<LandId, number> = { taxi: 1, travel: 2, tow: 3, hospital: 4, truck: 5, angkot: 6, bus: 7, wash: 8, audio: 9, interior: 10, ac: 11, volt: 12, repair: 13 };
const slotOf = (id: LandId, now: number) => Math.floor((now / MIN + own[id] * CROWD.step) / CROWD.slot);
/** When the luck of now ends. */
export const luckEnds = (id: LandId, now: number) => ((slotOf(id, now) + 1) * CROWD.slot - own[id] * CROWD.step) * MIN;
export function luckAt(id: LandId, seed: number, now: number): Luck {
  const r = random((seed % 1_000_000_007) + own[id] * 15_485_863 + (slotOf(id, now) % 9_999_991) * 7919); r(); const x = r();
  return x < 0.15 ? -2 : x < 0.35 ? -1 : x < 0.65 ? 0 : x < 0.85 ? 1 : 2;
}

export type Moment = { n: -1 | 0 | 1; why?: Text };
/** What the hour, the day and the weather do to a business. */
export function momentOf(id: LandId, now: number): Moment {
  const d = new Date(now), h = d.getHours(), off: Text | null = holidayOn(wib(now)) ?? ([0, 6].includes(d.getDay()) ? ["Akhir pekan", "Weekend"] : null), more = (why: Text): Moment => ({ n: 1, why }), less = (why: Text): Moment => ({ n: -1, why });
  const night: Text = ["Sudah malam", "Late at night"], rush = (h >= 6 && h < 9) || (h >= 16 && h < 19), going: Text = h < 12 ? ["Jam berangkat kerja", "On the way to work"] : ["Jam pulang kerja", "On the way home"];
  switch (id) {
    case "taxi": return h < 5 ? less(night) : rush ? more(going) : isWet(now) ? more(["Cuaca basah, malas jalan kaki", "Wet weather, nobody wants to walk"]) : { n: 0 };
    case "angkot": return h < 5 ? less(night) : rush ? more(going) : { n: 0 };
    case "tow": return rush ? more(["Jalan padat, banyak yang mogok", "Full streets, many breakdowns"]) : isWet(now) ? more(["Cuaca basah, banyak yang mogok", "Wet weather, many breakdowns"]) : { n: 0 };
    case "truck": return h < 5 ? less(night) : off ? less(["Banyak proyek dan toko libur", "Many shops and sites are closed"]) : h >= 7 && h < 16 ? more(["Jam kirim barang", "Hours for deliveries"]) : { n: 0 };
    case "hospital": return off ? more(["Banyak acara yang butuh ambulans", "Many events need an ambulance"]) : { n: 0 };
    case "wash": return isWet(now) ? less(["Cuaca basah, malas cuci mobil", "Wet weather, nobody washes a car"]) : h < 6 || h >= 22 ? less(night) : off ? more(off) : { n: 0 };
    case "ac": return h < 6 || h >= 22 ? less(night) : h >= 11 && h < 16 ? more(["Siang terik, semua cari AC dingin", "A hot afternoon, everybody wants cold air"]) : off ? more(off) : { n: 0 };
    case "volt": return h < 6 || h >= 22 ? less(night) : isWet(now) ? more(["Cuaca basah, banyak yang korslet", "Wet weather, many short circuits"]) : rush ? more(going) : off ? more(off) : { n: 0 };
    case "repair": return h < 6 || h >= 22 ? less(night) : off ? more(["Libur, waktunya servis", "A day off, time for a service"]) : rush ? more(going) : { n: 0 };
    case "audio": case "interior": return h < 7 || h >= 22 ? less(night) : off ? more(off) : { n: 0 };
    default: return h < 5 ? less(night) : off ? more(off) : { n: 0 };
  }
}
/** How busy a business is now. The car wash, the two shops and the AC shop count heads instead, see `crowdAt` there. */
export function crowdOf(id: LandId, seed: number, now: number): Level { const n = luckAt(id, seed, now) + momentOf(id, now).n; return n < 0 ? 0 : n === 0 ? 1 : n === 1 ? 2 : 3; }
/** When it will be busier or quieter than now, or null when that is far away. */
export function nextChange(at: (now: number) => Level, now: number): { at: number; to: Level } | null {
  const step = CROWD.step * MIN, was = at(now); for (let x = (Math.floor(now / step) + 1) * step; x <= now + CROWD.ahead * MIN; x += step) { const to = at(x); if (to !== was) return { at: x, to }; } return null;
}
