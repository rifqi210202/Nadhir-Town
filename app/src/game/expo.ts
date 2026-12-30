// The car exhibition: a big event in the hall that opens about once a week, for two or three days. The calendar decides when,
// so it needs no server and everybody sees the same one. The judges use one rule for every car, yours included,
// and the other owners keep working on their cars until the last day.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { type Seen } from "./people.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];
const DAY = 86_400_000;

export const slots = ["body", "lights", "tires", "suspension", "glass"] as const;
export type Place = (typeof slots)[number] | "rim";
export const places: Place[] = [...slots, "rim"];
export type ExpoTheme = { id: string; name: Text; ask: Text; colors: { name: Text; hex: string }[]; likes: Record<Place, string[]> };
/** Every theme likes something for every place that is for sale by level 3, so nobody is shut out. */
export const expoThemes: ExpoTheme[] = [
  { id: "retro", name: ["Nostalgia Emas", "Golden Oldies"], ask: ["Gaya mobil lawas yang anggun", "Old cars in elegant style"], colors: [{ name: ["Krem", "Cream"], hex: "#f4f2ea" }, { name: ["Mint", "Mint"], hex: "#a9d8c0" }, { name: ["Bata", "Brick"], hex: "#a63a2b" }], likes: { body: ["lip", "rack"], lights: ["retro"], tires: ["whitewall", "evhush"], suspension: ["low"], glass: ["smoke", "gold"], rim: ["dish", "wire", "bronze", "lace", "sultan"] } },
  { id: "race", name: ["Semangat Sirkuit", "Spirit of the Circuit"], ask: ["Siap turun ke lintasan balap", "Ready for the race track"], colors: [{ name: ["Merah", "Red"], hex: "#c8202a" }, { name: ["Putih", "White"], hex: "#f1f2f2" }, { name: ["Jelaga", "Soot"], hex: "#24292b" }], likes: { body: ["scoop", "gt", "race"], lights: ["led", "xenon"], tires: ["redstripe", "slick", "evgrip"], suspension: ["low", "slam"], glass: ["black", "silver"], rim: ["star", "turbine", "six", "blade", "turbofan", "concave", "titan"] } },
  { id: "wild", name: ["Penjelajah Nusantara", "Island Explorers"], ask: ["Tangguh untuk segala medan", "Tough enough for any road"], colors: [{ name: ["Pakis", "Fern"], hex: "#3f7d4e" }, { name: ["Kunyit", "Marigold"], hex: "#e8a317" }, { name: ["Laut", "Harbor"], hex: "#2b6a8c" }], likes: { body: ["rack"], lights: ["retro", "rally"], tires: ["letters", "mud", "evterrain"], suspension: ["high", "offroad", "monster"], glass: ["smoke", "blue"], rim: ["star", "mesh", "six", "bronze", "snow"] } },
  { id: "neon", name: ["Malam Bercahaya", "Nights of Light"], ask: ["Warna gelap, lampu menyala", "Dark paint, bright lights"], colors: [{ name: ["Terung", "Plum"], hex: "#6b3f73" }, { name: ["Jelaga", "Soot"], hex: "#24292b" }, { name: ["Biru malam", "Night blue"], hex: "#1557a3" }], likes: { body: ["lip", "wide", "gt"], lights: ["xenon", "neonteal", "neonpink"], tires: ["redstripe", "lightring", "evaero", "evlong"], suspension: ["low", "slam"], glass: ["blue", "violet"], rim: ["turbine", "split", "aero", "candy", "crystal", "galaxy"] } },
  { id: "royal", name: ["Kemilau Istana", "Palace Shine"], ask: ["Mewah, bersih, dan berkilau", "Rich, clean and shining"], colors: [{ name: ["Putih", "White"], hex: "#f1f2f2" }, { name: ["Jelaga", "Soot"], hex: "#24292b" }, { name: ["Perak", "Silver"], hex: "#c0c4c8" }], likes: { body: ["lip", "wide"], lights: ["led", "xenon"], tires: ["whitewall", "letters", "evhush", "evsaver"], suspension: ["low"], glass: ["black", "silver", "gold"], rim: ["dish", "split", "wire", "twin", "lace", "sultan", "petal"] } },
];
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
/** The committee. Whoever runs the show sends the message. All made up. */
export const hosts: { name: string; look: cat.Look; hello: Text }[] = [
  { name: "Bu Kartika", look: look({ skin: "#eebb8a", hair: "bob", face: "smile", top: "batik", bottom: "black", glasses: "round" }), hello: ["Aula sudah kami hias. Tinggal mobilmu yang belum ada!", "The hall is decorated. Only your car is missing!"] },
  { name: "Pak Surya", look: look({ skin: "#b5763f", hairColor: "#aab4bd", beard: "mustache", face: "grin", top: "racesuit", bottom: "black" }), hello: ["Satu tempat pajang masih kosong. Kusimpan untukmu.", "One spot is still free. I kept it for you."] },
  { name: "Mbak Laksmi", look: look({ skin: "#d9995f", hat: "hijab", face: "lash", top: "leather", bottom: "jeans", shoes: "boots" }), hello: ["Juri kami suka modifikasi yang berani. Kamu berani?", "Our judges love bold changes. Are you bold?"] },
];
/** `prizes` are gems, from first to last. The five below the podium get the last one. */
export const EXPO = { level: 3, every: 7, prizes: [8, 5, 3, 1, 1, 1, 1, 1], xp: [60, 40, 30, 15, 15, 15, 15, 15], rich: 14_000 };

export type Expo = { n: number; start: number; end: number; days: number; theme: ExpoTheme; host: (typeof hosts)[number] };
/** One in every week, never touching the next. */
export function expoOf(n: number): Expo {
  const r = random(n * 97 + 13), days = 2 + Math.floor(r() * 2), start = (n * EXPO.every + Math.floor(r() * (EXPO.every - days))) * DAY;
  return { n, start, end: start + days * DAY, days, theme: expoThemes[(n * 2) % expoThemes.length], host: hosts[Math.floor(r() * hosts.length)] };
}
export function expoNow(now: number): Expo | null { const e = expoOf(Math.floor(now / (EXPO.every * DAY))); return now >= e.start && now < e.end ? e : null; }
/** Counted from 0. After the end it stays the last day. */
export const expoDay = (e: Expo, now: number) => Math.max(0, Math.min(e.days - 1, Math.floor((now - e.start) / DAY)));

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const fitted = (c: Seen, p: Place) => (p === "rim" ? c.rim : c.fit?.[p]);
const priceAt = (p: Place, id: string) => (p === "rim" ? cat.rim(id) : cat.part(id)).price;
export type Marks = { color: number; style: number; count: number; quality: number; total: number };
/** Design is worth 50 (20 for the paint, 30 for parts that suit the theme), and so are the changes (30 for how many, 20 for how fine). */
export function judgeExpo(c: Seen, t: ExpoTheme): Marks {
  const a = rgb(c.paint), far = Math.min(...t.colors.map((x) => Math.hypot(...rgb(x.hex).map((v, i) => v - a[i])))), on = places.flatMap((p) => { const id = fitted(c, p); return id ? [{ p, id }] : []; });
  const color = Math.round(20 * Math.max(0, 1 - far / 220)), style = 5 * on.filter((x) => t.likes[x.p].includes(x.id)).length, count = 5 * on.length, quality = Math.round(20 * Math.min(1, on.reduce((sum, x) => sum + priceAt(x.p, x.id), 0) / EXPO.rich));
  return { color, style, count, quality, total: color + style + count + quality };
}

const names = ["Pak Wiryo", "Ibu Ambar", "Rangga", "Cik Melati", "Bang Zul", "Kadek", "Nyonya Liem", "Pak Sihar", "Daffa", "Mbak Ningrum", "Teuku", "Marlina"];
export type Exhibit = { name: string; car: Seen; marks: Marks };
/** The seven other cars on this day. They are built for the level at which the player came in, and gain one change a day. */
export function expoField(e: Expo, level: number, day: number): Exhibit[] {
  const r = random(e.n * 53 + 29), below = (k: number) => Math.floor(r() * k), pick = <T,>(list: readonly T[]) => list[below(list.length)], pool = [...names], skill = 0.45 + 0.55 * Math.min(1, level / 14);
  return Array.from({ length: 7 }, (_, i): Exhibit => {
    const name = pool.splice(below(pool.length), 1)[0], best = i / 6, model = pick(cat.cars.filter((c) => c.level <= level + 3)), aim = pick(e.theme.colors).hex, mix = Math.min(0.95, (0.35 + 0.6 * best) * skill), want = Math.round((1.6 + 4.6 * best) * skill);
    const deck = places.map((p) => [p, r()] as const).sort((a, b) => a[1] - b[1]).map(([p]) => p), fit: Record<string, string> = {}; let rim: string | undefined;
    const chosen = deck.map((p) => { const shelf = (p === "rim" ? cat.rims : cat.parts.filter((x) => x.slot === p)).filter((x) => x.level <= level + 2), suits = shelf.filter((x) => e.theme.likes[p].includes(x.id)); return (r() < 0.25 + 0.7 * best * skill && suits.length ? pick(suits) : pick(shelf)).id; });
    deck.slice(0, Math.max(0, want - (e.days - 1 - day))).forEach((p, k) => { if (p === "rim") rim = chosen[k]; else fit[p] = chosen[k]; });
    const car: Seen = { model: model.id, paint: `#${rgb(model.paint).map((x, j) => Math.round(x + (rgb(aim)[j] - x) * mix).toString(16).padStart(2, "0")).join("")}`, ...(rim && { rim }), fit };
    return { name, car, marks: judgeExpo(car, e.theme) };
  });
}
export type ExpoEntry = { n: number; level: number; car: Seen };
/** Where the player stands on that day, 1 is first. The player wins a tie. */
export function expoPlace(entry: ExpoEntry, day: number) { const e = expoOf(entry.n), mine = judgeExpo(entry.car, e.theme).total; return 1 + expoField(e, entry.level, day).filter((x) => x.marks.total > mine).length; }
/** What the hall wants from the player: an invitation without an answer, or a result to collect. */
export function expoCall(s: Pick<State, "expo" | "level" | "tutorial">, now: number): { kind: "invite" | "result"; expo: Expo } | null {
  const entry = s.expo.entry, live = expoNow(now); if (entry && now >= expoOf(entry.n).end) return { kind: "result", expo: expoOf(entry.n) };
  return live && !entry && s.expo.said < live.n && s.level >= EXPO.level ? { kind: "invite", expo: live } : null;
}
