// The people in the game. All of them are made up and played by the computer.
import { carModel, DEFAULT_LOOK, powerAt, seatsIn, TIP, tuned, type Fit, type Job, type Look, type Tour } from "./catalog.ts";
import { masteryGain } from "./mastery.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];
const look = (l: Partial<Look>): Look => ({ ...DEFAULT_LOOK, ...l });

/** What an employee is good at: `gain` is the share at no stars, and `star` comes on top for every star. */
export type Perk = "speed" | "pay" | "xp" | "care";
export type Worker = { id: string; name: string; level: number; price: number; perk: Perk; gain: number; star: number; hello: Text; look: Look };
export const crew: Worker[] = [
  { id: "agus", name: "Mas Agus", level: 2, price: 1500, perk: "speed", gain: 0.1, star: 0.05, hello: ["Biar saya yang cuci, cepat beres.", "Leave the washing to me, it's done in no time."], look: look({ top: "montir", bottom: "jeans", hat: "cap", face: "grin" }) },
  { id: "dewi", name: "Mbak Wulan", level: 4, price: 3500, perk: "pay", gain: 0.1, star: 0.05, hello: ["Pelanggan puas, bayarnya lebih.", "Happy customers pay a little more."], look: look({ skin: "#eebb8a", face: "lash", hat: "hijab", top: "batik", bottom: "black" }) },
  { id: "rojali", name: "Bang Rojali", level: 6, price: 6000, perk: "care", gain: 0, star: 0.05, hello: ["Tenang, uangnya saya simpan sampai kamu datang.", "Relax, I keep the money until you come."], look: look({ skin: "#b5763f", beard: "mustache", hat: "peci", top: "flannel", bottom: "cargo", shoes: "boots" }) },
  { id: "fitri", name: "Fitri", level: 8, price: 9000, perk: "xp", gain: 0.2, star: 0.1, hello: ["Setiap mobil itu pelajaran baru.", "Every car teaches you something new."], look: look({ skin: "#f8d3ae", hairColor: "#5a3420", hair: "pony", face: "wink", glasses: "round", top: "hoodie" }) },
  { id: "kevin", name: "Kevin", level: 11, price: 16000, perk: "speed", gain: 0.2, star: 0.05, hello: ["Pit stop? Hitung sampai tiga.", "Pit stop? Count to three."], look: look({ hairColor: "#2f7fe0", hair: "spiky", face: "calm", top: "racesuit", bottom: "racepants", shoes: "raceshoes", hat: "headphones" }) },
  { id: "harun", name: "Pak Harun", level: 15, price: 28000, perk: "pay", gain: 0.2, star: 0.05, hello: ["Tiga puluh tahun pegang kunci inggris.", "Thirty years with a wrench in my hand."], look: look({ skin: "#d9995f", hairColor: "#aab4bd", hair: "buzz", beard: "full", glasses: "square", top: "montir", bottom: "black", shoes: "boots" }) },
  { id: "marni", name: "Bu Marni", level: 56, price: 120000, perk: "xp", gain: 0.35, star: 0.05, hello: ["Ibu sudah melatih separuh montir kota ini.", "I trained half the mechanics in this town."], look: look({ skin: "#d9995f", hairColor: "#aab4bd", hair: "bob", face: "lash", glasses: "round", top: "flannel", bottom: "cargo", shoes: "boots" }) },
  { id: "togar", name: "Togar", level: 71, price: 220000, perk: "speed", gain: 0.3, star: 0.05, hello: ["Belum sempat duduk, sudah selesai kukerjakan.", "Done before you can sit down."], look: look({ skin: "#8a5430", hair: "buzz", beard: "goatee", face: "grin", hat: "beanie", top: "montir", bottom: "racepants", shoes: "raceshoes" }) },
];
export const worker = (id: string) => { const w = crew.find((x) => x.id === id); if (!w) throw new Error(`Unknown worker: ${id}`); return w; };
/** Jobs an employee has to finish for each star. */
export const STARS = [10, 40, 100];
export const starsFor = (jobs: number) => STARS.filter((n) => jobs >= n).length;
/** `gain` of this employee with that many jobs done. For `care` it is extra pay, because the pay already waits forever. */
export const gainOf = (w: Worker, jobs: number) => w.gain + w.star * starsFor(jobs);
/** How a job turns out in these hands. `level` is your mastery of the job, and its share is added to that of the employee. */
export function jobWith(j: Job, w?: Worker, jobs = 0, level = 0) {
  const m = masteryGain(level), more = (n: number, share: number) => Math.round(n * (1 + share));
  if (!w) return { ms: j.ms, coins: more(j.coins, m.coins), xp: more(j.xp, m.xp), safe: false };
  const g = gainOf(w, jobs);
  return { ms: w.perk === "speed" ? Math.round((j.ms * (1 - g)) / 1000) * 1000 : j.ms, coins: more(j.coins, m.coins + (w.perk === "pay" || w.perk === "care" ? g : 0)), xp: more(j.xp, m.xp + (w.perk === "xp" ? g : 0)), safe: w.perk === "care" };
}

/** A car as a passenger sees it. */
export type Seen = { model: string; paint: string; rim?: string; fit?: Fit; engine?: number; tune?: Parameters<typeof tuned>[0]["tune"] };
/** People who want to come along on a trip. Everybody gets on, but a car they like earns a tip. */
export type Guest = { id: string; name: string; wish: Text; likes: (c: Seen) => boolean; look: Look };
const lift = (c: Seen, ...ids: string[]) => ids.includes(c.fit?.suspension ?? "");
export const guests: Guest[] = [
  { id: "ijah", name: "Nenek Ijah", wish: ["Mau naik mobil jadul", "Wants an old-timer"], likes: (c) => carModel(c.model).year < 1975, look: look({ skin: "#d9995f", hairColor: "#aab4bd", hair: "bob", face: "calm", glasses: "round", top: "batik", bottom: "sarong", shoes: "sandals" }) },
  { id: "raka", name: "Raka", wish: ["Mau yang mesinnya kencang", "Wants a strong engine"], likes: (c) => powerAt(c.model, tuned(c)) >= 350, look: look({ hair: "spiky", face: "grin", top: "leather", bottom: "black", glasses: "shades" }) },
  { id: "lastri", name: "Bu Lastri", wish: ["Mau mobil yang lega", "Wants a roomy car"], likes: (c) => seatsIn(c.model) >= 6, look: look({ skin: "#eebb8a", hat: "hijab", face: "smile", top: "flannel", bottom: "black", shoes: "sandals" }) },
  { id: "tasya", name: "Tasya", wish: ["Mau lampu yang keren", "Wants cool lights"], likes: (c) => !!c.fit?.lights, look: look({ skin: "#f8d3ae", hairColor: "#f0669c", hair: "long", face: "wink", top: "hoodie", bottom: "shorts", shoes: "hightops" }) },
  { id: "karyo", name: "Om Karyo", wish: ["Mau pelek yang ganteng", "Wants handsome rims"], likes: (c) => !!c.rim, look: look({ skin: "#b5763f", hair: "bald", beard: "mustache", face: "grin", top: "stripe", bottom: "cargo" }) },
  { id: "nadia", name: "Nadia", wish: ["Mau bodi yang dimodifikasi", "Wants a body kit"], likes: (c) => !!c.fit?.body, look: look({ skin: "#8a5430", hair: "curly", face: "lash", top: "racesuit", bottom: "jeans" }) },
  { id: "tono", name: "Pak Tono", wish: ["Mau mobil keluaran baru", "Wants a recent car"], likes: (c) => carModel(c.model).year >= 2010, look: look({ hairColor: "#aab4bd", hair: "short", glasses: "square", hat: "peci", top: "batik", bottom: "black" }) },
  { id: "cici", name: "Cici", wish: ["Mau kaca film, biar adem", "Wants window film for shade"], likes: (c) => !!c.fit?.glass, look: look({ skin: "#f8d3ae", hair: "pony", face: "smile", glasses: "shades", top: "tee", bottom: "shorts", shoes: "sandals" }) },
  { id: "edo", name: "Edo", wish: ["Mau mobil yang tinggi", "Wants a high ride"], likes: (c) => lift(c, "high", "offroad", "monster"), look: look({ skin: "#5f3a24", hair: "buzz", face: "grin", beard: "goatee", top: "hoodie", bottom: "cargo", shoes: "boots" }) },
  { id: "vino", name: "Vino", wish: ["Mau mobil yang ceper", "Wants a low ride"], likes: (c) => lift(c, "low", "slam"), look: look({ hairColor: "#f0c04c", hair: "spiky", face: "wink", hat: "beanie", top: "flannel" }) },
  { id: "nah", name: "Mbok Nah", wish: ["Mau mesin standar, jangan ngebut", "Wants a stock engine, no speeding"], likes: (c) => !tuned(c), look: look({ skin: "#b5763f", hairColor: "#5a3420", hair: "bob", face: "smile", top: "batik", bottom: "sarong", shoes: "sandals" }) },
  { id: "lia", name: "Lia", wish: ["Mau mobil merah", "Wants a red car"], likes: (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.paint.slice(i, i + 2), 16)); return r > 120 && r > g * 1.6 && r > b * 1.6; }, look: look({ skin: "#eebb8a", hairColor: "#c8452a", hair: "long", face: "lash", hat: "cap", top: "stripe" }) },
];
export const guest = (id: string) => { const g = guests.find((x) => x.id === id); if (!g) throw new Error(`Unknown guest: ${id}`); return g; };
/** Who waits for a ride on a day. Everybody gets the same six. */
export function guestsOn(day: string): Guest[] {
  const r = random(Math.floor(Date.parse(day) / 86_400_000)), pool = [...guests], out: Guest[] = [];
  while (out.length < 6) out.push(...pool.splice(Math.floor(r() * pool.length), 1));
  return out;
}
export const fareOf = (t: Tour, g: Guest, c: Seen) => Math.round(t.fare * (g.likes(c) ? 1 + TIP : 1));
