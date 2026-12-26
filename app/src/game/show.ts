// The car show. Theme, color and rivals follow from the day, and the judges use one rule for every car, yours included.
import * as cat from "./catalog.ts";
import { type Seen } from "./people.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export type Theme = { id: string; name: Text; ask: Text; fits: (c: Seen) => boolean };
const byClass = (id: cat.CarClass) => (c: Seen) => cat.carModel(c.model).class === id;
export const themes: Theme[] = [
  { id: "classic", name: ["Malam Nostalgia", "Nostalgia Night"], ask: ["Mobil klasik", "A classic car"], fits: byClass("classic") },
  { id: "street", name: ["Jagoan Kampung", "Neighborhood Heroes"], ask: ["Mobil jalanan", "A street car"], fits: byClass("street") },
  { id: "sport", name: ["Pesta Kecepatan", "Speed Party"], ask: ["Mobil sport", "A sport car"], fits: byClass("sport") },
  { id: "small", name: ["Kecil Cabe Rawit", "Small but Spicy"], ask: ["Tenaga bawaan paling besar 250", "At most 250 power from the factory"], fits: (c) => cat.carModel(c.model).power <= 250 },
  { id: "low", name: ["Rapat ke Aspal", "Down to the Asphalt"], ask: ["Mobil ceper", "A lowered car"], fits: (c) => c.fit?.suspension === "low" || c.fit?.suspension === "slam" },
  { id: "high", name: ["Raja Tanjakan", "Kings of the Hill"], ask: ["Mobil yang ditinggikan", "A raised car"], fits: (c) => ["high", "offroad", "monster"].includes(c.fit?.suspension ?? "") },
  { id: "lights", name: ["Kota Bercahaya", "City of Lights"], ask: ["Lampu yang sudah diganti", "New lights"], fits: (c) => !!c.fit?.lights },
];
/** The same names and shades as the ready-made paints. */
export const showColors = [{ name: ["Kapur", "Chalk"], hex: "#f4f2ea" }, { name: ["Jelaga", "Soot"], hex: "#24292b" }, { name: ["Bata", "Brick"], hex: "#a63a2b" }, { name: ["Kunyit", "Marigold"], hex: "#e8a317" }, { name: ["Pakis", "Fern"], hex: "#3f7d4e" }, { name: ["Laut", "Harbor"], hex: "#2b6a8c" }, { name: ["Terung", "Plum"], hex: "#6b3f73" }, { name: ["Mint", "Mint"], hex: "#a9d8c0" }] satisfies { name: Text; hex: string }[];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const slots = ["body", "lights", "tires", "suspension", "glass"] as const;
export const changes = (c: Seen) => slots.filter((k) => c.fit?.[k]).length + (c.rim ? 1 : 0);
/** Points of the three judges, 0 to 10 each: theme, color, changes. */
export function judgeCar(c: Seen, theme: Theme, color: string): [number, number, number] {
  const a = rgb(c.paint), b = rgb(color), far = Math.hypot(...a.map((x, i) => x - b[i]));
  return [theme.fits(c) ? 10 : 4, Math.round(10 * Math.max(0, 1 - far / 260)), [1, 3, 5, 6, 8, 9, 10][changes(c)]];
}
export const total = (p: number[]) => p.reduce((a, b) => a + b, 0);

const names = ["Mpok Atun", "Jaka", "Koh Hendra", "Sekar", "Bli Made", "Teh Rosa", "Daeng Baso", "Mila", "Cak Nur", "Yosef"];
export type Entrant = { name: string; car: Seen; points: [number, number, number] };
/** Five cars built by the computer. They get better as the player does, and the last one is always the best prepared. */
export function showOn(day: string, level: number): { theme: Theme; color: (typeof showColors)[number]; rivals: Entrant[] } {
  const n = Math.floor(Date.parse(day) / 86_400_000), r = random(n * 31 + 5), pick = <T,>(list: readonly T[]) => list[Math.floor(r() * list.length)];
  const theme = themes[n % themes.length], color = pick(showColors), pool = [...names], skill = 0.5 + 0.5 * Math.min(1, level / 12);
  const rivals = [0, 1, 2, 3, 4].map((i): Entrant => {
    const name = pool.splice(Math.floor(r() * pool.length), 1)[0], ready = r() < 0.2 + 0.2 * i, fit: Record<string, string> = {}, open = cat.cars.filter((c) => c.level <= level + 3), base = pick(open).paint, mix = Math.min(0.9, (0.15 + 0.17 * i) * skill), want = Math.round((0.6 + i * 1.15) * skill);
    const deck = [...slots, "rim" as const].map((k) => [k, r()] as const).sort((a, b) => a[1] - b[1]).map(([k]) => k); let rim: string | undefined;
    for (const k of deck.slice(0, want)) if (k === "rim") rim = pick(cat.rims).id; else fit[k] = pick(cat.parts.filter((p) => p.slot === k)).id;
    const car = (model: string): Seen => ({ model, paint: `#${rgb(base).map((x, j) => Math.round(x + (rgb(color.hex)[j] - x) * mix).toString(16).padStart(2, "0")).join("")}`, rim, fit });
    const fitting = ready ? open.filter((m) => theme.fits(car(m.id))) : [], own = car(pick(fitting.length ? fitting : open).id);
    return { name, car: own, points: judgeCar(own, theme, color.hex) };
  });
  return { theme, color, rivals };
}
/** 1 is first. The player wins a tie. */
export const placeIn = (mine: number, others: number[]) => 1 + others.filter((x) => x > mine).length;
