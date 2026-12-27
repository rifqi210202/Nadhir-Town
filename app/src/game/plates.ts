// Number plates. The player picks the letters, and buys the look of the plate once for the whole garage.
// What a car wears is one word, like a livery: "<style>:<letters>".
type Text = readonly [string, string];

export type PlateStyle = { id: string; name: Text; level: number; coins?: number; credits?: number };
/** The first one is free. The drawings are in src/components/ui/plate-art.ts. */
export const plates: PlateStyle[] = [
  { id: "white", name: ["Putih", "White"], level: 1 },
  { id: "black", name: ["Hitam klasik", "Classic black"], level: 1, coins: 400 },
  { id: "yellow", name: ["Kuning", "Yellow"], level: 1, coins: 400 },
  { id: "electric", name: ["Garis biru", "Blue line"], level: 2, coins: 900 },
  { id: "euro", name: ["Pita Eropa", "Euro band"], level: 3, coins: 1500 },
  { id: "green", name: ["Tulisan hijau", "Green letters"], level: 4, coins: 2000 },
  { id: "sunset", name: ["Matahari terbenam", "Sunset"], level: 6, coins: 3500 },
  { id: "carbon", name: ["Serat karbon", "Carbon fiber"], level: 3, credits: 3 },
  { id: "kawung", name: ["Batik kawung", "Kawung batik"], level: 5, credits: 5 },
  { id: "sakura", name: ["Bunga sakura", "Cherry blossom"], level: 7, credits: 6 },
  { id: "neon", name: ["Neon malam", "Night neon"], level: 9, credits: 9 },
  { id: "gold", name: ["Emas", "Gold"], level: 12, credits: 15 },
];
export const FREE_PLATE = plates[0].id;
export const plateStyle = (id: string) => { const p = plates.find((x) => x.id === id); if (!p) throw new Error(`unknown plate ${id}`); return p; };

/** Letters, digits and single spaces, all of them counted. */
export const PLATE_LONG = 10;
const LETTERS = /^[A-Z0-9]+( [A-Z0-9]+)*$/;
export const isPlateText = (x: unknown): x is string => typeof x === "string" && x.length <= PLATE_LONG && LETTERS.test(x);
/** What somebody types, as it can stand on a plate. A space at the end stays, because more may follow. */
export const tidyPlate = (typed: string) => typed.toUpperCase().replace(/[^A-Z0-9 ]/g, "").replace(/ +/g, " ").trimStart().slice(0, PLATE_LONG);
export const plateWord = (style: string, text: string) => `${style}:${text}`;
/** Throws on anything this game never writes. */
export function readPlate(word: string): { style: PlateStyle; text: string } {
  const at = String(word).indexOf(":"), text = String(word).slice(at + 1); if (at < 0 || !isPlateText(text)) throw new Error("unknown plate"); return { style: plateStyle(word.slice(0, at)), text };
}

/** Where a car is from, by the letters in front of the number, as on Indonesian plates. */
export const regions: Record<string, string> = {
  A: "Banten", AA: "Magelang", AB: "Yogyakarta", AD: "Solo", AE: "Madiun", AG: "Kediri", B: "Jakarta", BA: "Padang", BD: "Bengkulu", BE: "Lampung", BG: "Palembang", BH: "Jambi", BK: "Medan", BL: "Aceh", BM: "Pekanbaru", BN: "Bangka Belitung", BP: "Batam",
  D: "Bandung", DA: "Banjarmasin", DB: "Manado", DD: "Makassar", DE: "Ambon", DG: "Ternate", DH: "Kupang", DK: "Bali", DM: "Gorontalo", DN: "Palu", DR: "Lombok", DT: "Kendari", E: "Cirebon", F: "Bogor", G: "Pekalongan", H: "Semarang",
  K: "Kudus", KB: "Pontianak", KH: "Palangka Raya", KT: "Samarinda", KU: "Tarakan", L: "Surabaya", M: "Madura", N: "Malang", P: "Banyuwangi", PA: "Jayapura", R: "Purwokerto", S: "Bojonegoro", T: "Karawang", W: "Sidoarjo", Z: "Tasikmalaya",
};
export const regionOf = (text: string): string | null => { const m = /^([A-Z]{1,2}) ?\d/.exec(text); return (m && regions[m[1]]) ?? null; };
/** A plate as you would see it on the road. `roll` gives a number from 0 up to 1. */
export function anyPlate(roll: () => number): string {
  const pick = <T>(list: readonly T[]) => list[Math.floor(roll() * list.length)], end = [..."ABCDEFGHJKLMNPRSTUVWXYZ"]; return `${pick(Object.keys(regions))} ${1000 + Math.floor(roll() * 9000)} ${pick(end)}${pick(end)}`;
}
