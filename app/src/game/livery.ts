// Liveries: drawings that cover the paint. The ready-made ones cost coins or gems and are bought once for the whole garage.
// The player's own come from a picture on the device. What a car wears is one word, so it travels with the rest of its parts:
// the id of a ready-made one, or "my:<picture>:<how>:<size>:<right>:<down>:<mirrored>".
type Text = readonly [string, string];

export type Livery = { id: string; name: Text; level: number; coins?: number; credits?: number };
/** Simple ones cost coins, the rare ones gems. The drawings are in src/components/ui/livery-art.ts. */
export const liveries: Livery[] = [
  { id: "stripes", name: ["Garis Balap", "Racing Stripes"], level: 1, coins: 600 },
  { id: "retro", name: ["Garis Retro", "Retro Stripes"], level: 1, coins: 900 },
  { id: "flag", name: ["Merah Putih", "Red and White"], level: 1, coins: 1000 },
  { id: "checker", name: ["Kotak Catur", "Checkers"], level: 2, coins: 1400 },
  { id: "number", name: ["Nomor Balap", "Race Number"], level: 2, coins: 1800 },
  { id: "dots", name: ["Polkadot", "Polka Dots"], level: 3, coins: 2200 },
  { id: "camo", name: ["Loreng Hutan", "Forest Camo"], level: 4, coins: 2800 },
  { id: "zebra", name: ["Zebra", "Zebra"], level: 4, coins: 3200 },
  { id: "drip", name: ["Cat Meleleh", "Dripping Paint"], level: 5, coins: 4000 },
  { id: "flames", name: ["Api Klasik", "Classic Flames"], level: 6, coins: 5000 },
  { id: "rally", name: ["Reli Dunia", "World Rally"], level: 7, coins: 6500 },
  { id: "kawung", name: ["Batik Kawung", "Kawung Batik"], level: 2, credits: 6 },
  { id: "mendung", name: ["Mega Mendung", "Mega Mendung"], level: 3, credits: 9 },
  { id: "shark", name: ["Gigi Hiu", "Shark Teeth"], level: 4, credits: 12 },
  { id: "sakura", name: ["Bunga Sakura", "Cherry Blossom"], level: 5, credits: 15 },
  { id: "scales", name: ["Sisik Naga", "Dragon Scales"], level: 7, credits: 20 },
  { id: "galaxy", name: ["Galaksi", "Galaxy"], level: 8, credits: 25 },
  { id: "holo", name: ["Hologram", "Hologram"], level: 10, credits: 35 },
  { id: "lightning", name: ["Petir", "Lightning"], level: 51, coins: 45000 },
  { id: "songket", name: ["Songket Emas", "Golden Songket"], level: 63, credits: 45 },
  { id: "lava", name: ["Lava Pijar", "Glowing Lava"], level: 77, credits: 55 },
  { id: "gold", name: ["Emas Murni", "Pure Gold"], level: 88, credits: 80 },
];
export const livery = (id: string) => { const l = liveries.find((x) => x.id === id); if (!l) throw new Error(`unknown livery ${id}`); return l; };

/** How a picture of the player lies on the car: over everything, on both sides, as a sticker on the doors and the hood, or drawn on our pattern of a body cut open. "template" is how
 * the first version kept a drawing on its boxes, for one car. New pictures never say it. */
export const ways = ["wrap", "sides", "sticker", "net", "template"] as const;
export type Way = (typeof ways)[number];
/** size is in percent. right and down are in percent of the car, and move the picture. mirrored turns it around on the left side. */
export type Own = { picture: string; way: Way; size: number; right: number; down: number; mirrored: boolean };
export const LIMITS = { size: [40, 300], move: [-60, 60] } as const;
/** How many pictures fit in the garage, and how long each may be as text. Together they stay far below what a browser keeps for one site. */
export const PRINTS = 6, PICTURE = 240_000;
export type Print = { id: string; name: string; /** Drawn on a pattern, so it lies the same way on every car. */ net?: true };

const ID = /^[\w-]{8,64}$/;
export const isPictureId = (id: unknown): id is string => typeof id === "string" && ID.test(id);
export const isPicture = (x: unknown): x is string => typeof x === "string" && x.length <= PICTURE && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(x);
export const isPrint = (p: Print) => isPictureId(p.id) && typeof p.name === "string" && p.name.length >= 1 && p.name.length <= 24 && (p.net === undefined || p.net === true);
/** The name of a file as a short label. */
export const labelOf = (file: string) => file.replace(/\.[a-z0-9]{1,5}$/i, "").replace(/[_\s]+/g, " ").replace(/[^\p{L}\p{N} .()-]/gu, "").trim().slice(0, 24).trim() || "Livery";

export const ownWord = (o: Own) => `my:${o.picture}:${o.way}:${o.size}:${o.right}:${o.down}:${o.mirrored ? 1 : 0}`;
/** Reads the word back. Null when it is not the picture of a player. Throws when it says something this game never writes. */
export function readOwn(word?: string): Own | null {
  if (!word?.startsWith("my:")) return null; const [, picture, way, size, right, down, mirrored, ...rest] = word.split(":");
  const o = { picture, way: way as Way, size: Number(size), right: Number(right), down: Number(down), mirrored: mirrored === "1" }, within = (v: number, [low, high]: readonly [number, number]) => Number.isInteger(v) && v >= low && v <= high;
  if (rest.length || !isPictureId(picture) || !ways.includes(o.way) || !within(o.size, LIMITS.size) || !within(o.right, LIMITS.move) || !within(o.down, LIMITS.move) || ownWord(o) !== word) throw new Error("unknown livery"); return o;
}
/** Throws on a word that is neither. */
export const checkLivery = (word: string) => { if (!readOwn(word)) livery(word); };
