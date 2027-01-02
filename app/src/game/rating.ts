// What people write about your businesses on the town's map app, with stars, like the reviews of a real map. It is called Peta Gembul, because the real ones belong to somebody else.
// Nothing is saved for it: the stars follow from how the work really went, from the team and from bills that are late. The car workshop shows its own last customers, the others a few of their regulars.
import { stopped } from "./audio.ts";
import * as biz from "./biz.ts";
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { standing, type LandId } from "./land.ts";
import { bizOf, ownsShop, shopIds, type ShopId } from "./names.ts";
import { ratingOf, serviceOf } from "./repair.ts";
import { isPlain, payFine, qualityOf, staffNow, teamOf } from "./staff.ts";

type Text = readonly [string, string];
const clamp = (n: number) => Math.min(5, Math.max(1, n)), HOUR = 3_600_000;
export type Voice = { who: number; stars: number; says: Text; /** What was done. */ work?: Text; at: number };
/** `stars` from 1 to 5, `n` how many reviews, `bars` how they are spread from five stars to one, in percent, `why` what moves the stars now. */
export type Place = { id: ShopId; stars: number; n: number; bars: number[]; why: { good: boolean; says: Text }[]; voices: Voice[] };

const says: Record<number, Text[]> = {
  5: [["Mantap! Cepat, rapi, dan orangnya ramah.", "Excellent! Quick, neat and friendly."], ["Langganan tetap di sini, belum pernah kecewa.", "My regular place, never let me down."], ["Harga jujur, hasilnya juara.", "Honest price, great result."], ["Sudah saya sarankan ke satu kompleks.", "I told the whole neighborhood."], ["Dijelaskan satu per satu, jadi tenang.", "Everything was explained, so I felt at ease."]],
  4: [["Bagus, cuma parkirnya agak penuh.", "Good, though parking is tight."], ["Hasilnya oke, antre sebentar.", "Good work after a short wait."], ["Pelayanan ramah, harga wajar.", "Friendly people, fair price."], ["Puas. Kopinya boleh ditambah.", "Happy. Could use more coffee."]],
  3: [["Lumayan, standar saja.", "All right, nothing special."], ["Hasilnya oke tapi nunggunya lama.", "Fine, but a long wait."], ["Biasa saja, semoga lebih baik.", "Average, hope it gets better."]],
  2: [["Kurang rapi, harus dicek lagi.", "Not very neat, had to be checked again."], ["Lama dan kurang diperhatikan.", "Slow, and nobody paid attention."]],
  1: [["Kecewa. Tidak sesuai harapan.", "Disappointed. Not what I expected."], ["Pelayanannya perlu dibenahi.", "The service needs work."]],
};
type Seen = Pick<State, "land" | "business" | "level" | "taxi" | "travel" | "tow" | "aid" | "fleet" | "angkot" | "bus" | "carwash" | "audio" | "interior" | "ac" | "volt" | "repair" | "hr" | "names">;
/** The customers served so far, and the average of their stars where the business counts them. */
function record(s: Seen, id: LandId): { n: number; stars?: number } {
  const own = (w: { done: number; stars: number }) => ({ n: w.done, ...(w.done && { stars: (w.stars + 4.2 * 5) / (w.done + 5) }) });
  switch (id) {
    case "taxi": return { n: s.taxi.rides, ...(s.taxi.last.length && { stars: s.taxi.last.reduce((n, x) => n + x, 0) / s.taxi.last.length / 10 }) };
    case "tow": return { n: s.tow.done, ...(s.tow.done && { stars: 2 + Math.min(3, s.tow.stars / s.tow.done) }) };
    case "travel": return { n: s.travel.riders }; case "hospital": return { n: s.aid.rentals }; case "truck": return { n: s.fleet.rentals }; case "angkot": return { n: s.angkot.rentals }; case "bus": return { n: s.bus.trips * 12 }; case "wash": return { n: s.carwash.washes };
    case "repair": return { n: s.repair.done, stars: ratingOf(s.repair) }; default: return own(s[id]);
  }
}
/** Five numbers that add up to a hundred and lean the way the stars do. */
const spread = (stars: number) => { const raw = [5, 4, 3, 2, 1].map((x) => Math.exp(-((x - stars) ** 2) / 1.1) + (x === 5 ? 0.12 : 0.02)), sum = raw.reduce((n, x) => n + x, 0), out = raw.map((x) => Math.round((x / sum) * 100)); out[0] += 100 - out.reduce((n, x) => n + x, 0); return out; };
export function placeOf(s: Seen, id: ShopId, now: number): Place {
  const why: Place["why"] = [], add = (good: boolean, idn: string, en: string) => { why.push({ good, says: [idn, en] }); }, b = bizOf(id); let stars: number, n: number;
  if (b) { const at = biz.at(s, b), level = at ? biz.levelOf(s.business.plots[at], now) : 1; stars = 3.7 + level * 0.22; n = level * level * 9 + (hash(`rate:${id}`) % 9); add(level >= 3, `Gedung tingkat ${level}`, `Building of level ${level}`); }
  else {
    const land = id as LandId, x = record(s, land), team = qualityOf(land, teamOf(s, land)), crew = 3.3 + team * 1.9, late = isPlain(land) ? s.hr.houses[land].bills.some((q) => payFine(q, now) > 0 && q.paid === undefined) : stopped(s[land as "audio"], now);
    stars = land === "repair" ? x.stars! : x.stars === undefined ? crew : x.stars * 0.75 + crew * 0.25; if (late) stars -= 0.5; n = Math.ceil(x.n * 0.4);
    if (x.stars !== undefined && x.n) add(x.stars >= 4, `Rata-rata hasil kerja ${(Math.round(x.stars * 10) / 10).toLocaleString("id-ID")} bintang`, `Work so far averages ${Math.round(x.stars * 10) / 10} stars`);
    add(team >= 0.6, team >= 0.6 ? "Timnya lengkap dan terampil" : "Timnya kurang orang atau kurang terampil", team >= 0.6 ? "A full and skilled team" : "The team is short of people or skill"); if (late) add(false, "Gaji atau tagihan terlambat dibayar", "Wages or bills are late");
    if (land === "repair" && s.repair.bad) add(false, `${s.repair.bad} poin nama buruk dari komplain yang tidak beres`, `${s.repair.bad} points of bad name from complaints that were not put right`);
  }
  stars = Math.round(clamp(stars) * 10) / 10; let voices: Voice[];
  if (id === "repair" && s.repair.reviews.length) voices = s.repair.reviews.slice(0, 8).map((r) => ({ who: hash(`guest:${r.id}:${s.repair.seed}`), stars: r.stars, says: says[r.stars][r.id % says[r.stars].length], work: serviceOf(r.work).name, at: r.at }));
  else { const bars = spread(stars), slot = Math.floor(now / (6 * HOUR)); voices = Array.from({ length: Math.min(6, n) }, (_, i) => { const h = hash(`voice:${id}:${slot - i}`); let u = h % 100, k = 0; while (k < 4 && (u -= bars[k]) >= 0) k++; const x = 5 - k; return { who: hash(`guest:${id}:${slot - i}`), stars: x, says: says[x][(h >>> 8) % says[x].length], at: (slot - i) * 6 * HOUR + (h % (5 * 3600)) * 1000 }; }).filter((v) => v.at <= now); }
  return { id, stars, n, bars: spread(stars), why, voices };
}
/** Every business that is yours and stands. The drive-in belongs to somebody else. */
export const placesNow = (s: Seen, now: number): Place[] => { const x = staffNow(s as State, now); return shopIds.filter((id) => id !== "cinema" && ownsShop(x, id, now)).map((id) => placeOf(x, id, now)); };
export const rated = (s: Seen, id: LandId, now: number) => (standing(s, id, now) ? placeOf(s, id, now).stars : null);
