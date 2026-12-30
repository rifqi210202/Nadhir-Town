// Challenges from passing racers. One arrives now and then, and the player takes it or sends it away.
// Who comes, and with what car, follows from a number that belongs to the player, so nothing has to be stored about them.
// The rival is matched to the car the player picks, so every garage gets a fair race on every difficulty.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";
import { evCars } from "./ev.ts";
type Text = readonly [string, string];
const MIN = 60_000;

export type DareId = "easy" | "medium" | "hard";
/** `power` is the share of the player's own power the rival brings. */
export type DareMode = { id: DareId; name: Text; note: Text; power: number; skill: number; coins: number; xp: number };
export const dareModes: DareMode[] = [
  { id: "easy", name: ["Mudah", "Easy"], note: ["Mobilnya lebih lemah", "A weaker car"], power: 0.85, skill: 0.48, coins: 250, xp: 40 },
  { id: "medium", name: ["Sedang", "Medium"], note: ["Mobilnya seimbang", "An even match"], power: 1, skill: 0.67, coins: 450, xp: 60 },
  { id: "hard", name: ["Sulit", "Hard"], note: ["Mobilnya lebih kuat dan jago", "A stronger car, driven well"], power: 1.15, skill: 0.82, coins: 800, xp: 90 },
];
/** Prizes grow by `perLevel` with every level. One in `gemEvery` challengers adds a gem on hard. After `perDay` races nobody comes until tomorrow. */
export const DARE = { first: 2 * MIN, next: 10 * MIN, refused: 5 * MIN, perDay: 8, perLevel: 0.08, gemEvery: 3 };

export type Challenger = { name: string; look: cat.Look; /** Said on arrival, when you win, and when you lose. */ hello: Text; lost: Text; won: Text };
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
/** Everybody here is made up. Add at the end or anywhere, nothing is saved by name. */
export const challengers: Challenger[] = [
  { name: "Ucup Kilat", look: look({ hair: "spiky", hairColor: "#f0c04c", face: "grin", top: "racesuit", bottom: "racepants", shoes: "raceshoes", glasses: "goggles" }), hello: ["Kedip sekali, aku sudah sampai garis finis. Berani?", "Blink once and I am at the finish line. Dare you?"], lost: ["Lho, siapa yang barusan lewat?", "Wait, who just went past?"], won: ["Namanya juga Kilat!", "They call me Lightning for a reason!"] },
  { name: "Tante Merry", look: look({ skin: "#eebb8a", hair: "bob", hairColor: "#c8452a", face: "lash", top: "leather", bottom: "black", shoes: "hightops", glasses: "shades" }), hello: ["Belanja sudah, masak sudah. Tinggal mengalahkan kamu.", "Shopping done, cooking done. Beating you is next."], lost: ["Hmm, untung kuenya masih hangat.", "Hmm, at least my cake is still warm."], won: ["Tante pulang duluan, ya!", "Auntie is heading home first!"] },
  { name: "Mang Odon", look: look({ skin: "#b5763f", beard: "mustache", hat: "cap", top: "flannel", bottom: "cargo", shoes: "sandals" }), hello: ["Mobil Mang baru turun mesin. Butuh teman buat mengetesnya.", "My engine was just rebuilt. I need somebody to test it with."], lost: ["Kayaknya ada baut yang ketinggalan.", "I think I left a bolt out."], won: ["Nah, bautnya pas semua!", "See, every bolt in its place!"] },
  { name: "Kak Zizi", look: look({ hat: "hijab", face: "wink", top: "hoodie", bottom: "jeans", shoes: "sneakers" }), hello: ["Yang kalah pasang foto mobil yang menang di kamarnya!", "The loser hangs a photo of the winner's car on the wall!"], lost: ["Oke, sini fotonya. Yang besar sekalian.", "Fine, hand me the photo. Make it a big one."], won: ["Fotoku kukirim nanti sore!", "I will send you my photo this afternoon!"] },
  { name: "Koh Aming", look: look({ skin: "#f8d3ae", hair: "buzz", face: "calm", top: "tee", bottom: "shorts", shoes: "sandals", glasses: "square" }), hello: ["Sudah kuhitung semuanya. Peluangku enam puluh persen.", "I did the math. My chances are sixty percent."], lost: ["Empat puluh persennya ternyata kejadian.", "So the other forty percent happened."], won: ["Hitungannya tidak pernah bohong.", "Numbers never lie."] },
  { name: "Mpok Nining", look: look({ skin: "#8a5430", hair: "pony", face: "grin", top: "batik", bottom: "black", shoes: "boots" }), hello: ["Eh, mobil bagus jangan dipajang doang. Sini, adu!", "A nice car is not just for show. Come on, race me!"], lost: ["Buset, kencang amat!", "Good grief, that was fast!"], won: ["Makan dulu yang banyak, baru lawan Mpok!", "Eat something first, then try me again!"] },
  { name: "Om Baron", look: look({ hair: "bald", beard: "full", face: "calm", top: "leather", bottom: "black", shoes: "boots", glasses: "aviator" }), hello: ["Aku tidak banyak bicara. Balapan?", "I am not much of a talker. Race?"], lost: ["...Hormat.", "...Respect."], won: ["Sudah kubilang.", "Told you."] },
  { name: "Mbak Sasa", look: look({ skin: "#eebb8a", hair: "long", hairColor: "#f0669c", face: "wink", hat: "headphones", top: "stripe", bottom: "shorts", shoes: "sneakers" }), hello: ["Laguku pas satu putaran. Selesai lagu, selesai kamu!", "My song lasts exactly one run. When it ends, so do you!"], lost: ["Lagunya kurang cepat nih.", "I need a faster song."], won: ["Reff-nya pas di garis finis!", "The chorus hit right on the finish line!"] },
  { name: "Uda Rizal", look: look({ hair: "curly", beard: "goatee", face: "smile", top: "montir", bottom: "cargo", shoes: "boots" }), hello: ["Yang menang makan rendang, yang kalah cuci piring.", "The winner gets rendang, the loser does the dishes."], lost: ["Mana spons cucinya?", "Where is the sponge?"], won: ["Piringnya di sebelah sana, ya.", "The dishes are over there."] },
  { name: "Ci Lani", look: look({ skin: "#f8d3ae", hair: "bob", face: "lash", hat: "beanie", top: "hoodie", bottom: "black", shoes: "hightops", glasses: "round" }), hello: ["Aku cuma lewat. Tapi suara mesinmu bikin penasaran.", "I was only passing by. But your engine got me curious."], lost: ["Ternyata suaranya jujur. Mobilmu memang kencang.", "Your engine was not bluffing. That car is quick."], won: ["Suaranya bagus, larinya nanti dilatih lagi.", "Nice sound. Now practice the speed."] },
  { name: "Bung Roy", look: look({ skin: "#5f3a24", hair: "short", face: "grin", hat: "helmet", top: "racesuit", bottom: "racepants", shoes: "raceshoes" }), hello: ["Rekorku belum pernah pecah di jalan ini. Mau coba?", "Nobody has broken my record on this road. Care to try?"], lost: ["Rekor memang dibuat untuk dipecahkan.", "Records are there to be broken."], won: ["Rekornya masih aman!", "The record stands!"] },
  { name: "Eyang Turbo", look: look({ skin: "#d9995f", hair: "short", hairColor: "#aab4bd", beard: "full", face: "smile", hat: "peci", top: "batik", bottom: "sarong", shoes: "sandals", glasses: "round" }), hello: ["Jangan sungkan sama orang tua. Gas saja, Nak!", "Don't go easy on an old man. Floor it, kid!"], lost: ["Eyang bangga. Muda-muda sudah kencang.", "I am proud of you. So young and so fast."], won: ["Umur boleh tua, turbonya baru!", "I may be old, but the turbo is new!"] },
];
export const paints = ["#e02d2d", "#1557a3", "#3f9a35", "#e8a317", "#f1f2f2", "#26333f", "#d96a9c", "#4a3796", "#1f9fb0", "#d9601a", "#c0c4c8", "#a9d8c0"];

/** The number a player's challengers are drawn from. */
export const dareSeed = (id: string) => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) || 1;
export const challenger = (seed: number, n: number) => challengers[(seed + n * 5) % challengers.length];
/** The challenger who is waiting for an answer, or null. */
export const dareNow = (s: Pick<State, "dare">, now: number) => (s.dare.at && now >= s.dare.at ? { n: s.dare.n, who: challenger(s.dare.seed, s.dare.n) } : null);

export type Mount = { car: string; engine: number; power: number };
const stable = (list: readonly { id: string }[]): Mount[][] => list.map((c) => Array.from({ length: cat.tunes.length + 1 }, (_, engine) => ({ car: c.id, engine, power: cat.powerAt(c.id, engine) })));
const gas = stable(cat.cars), volt = stable(evCars);
/** Every car a made-up racer may bring, with every engine: electric ones in an electric race, and only the others in the rest. */
export const stables = (ev: boolean) => (ev ? volt : gas);
/** Of each car the engine that gets closest to this power, the closest car first. */
export const nearest = (ev: boolean, want: number) => { const off = (y: Mount) => Math.abs(y.power - want); return stables(ev).map((l) => [...l].sort((a, b) => off(a) - off(b))[0]).sort((a, b) => off(a) - off(b)); };
export const rides = gas.flat(), evRides = volt.flat();
/** The id of a race says everything about it: which challenger, how hard, and the power it was matched to. */
export const dareId = (n: number, mode: DareId, power: number, ev = false) => cat.raceId(`dare:${n}:${mode}:${power}`, ev);
export type DareRace = { n: number; mode: DareMode; power: number; person: Challenger; gem: boolean; rival: Omit<cat.Rival, "level"> };
const made = new Map<string, DareRace>();
export function dareRace(s: Pick<State, "dare">, id: string): DareRace | null {
  const ev = cat.isEvRace(id), plain = cat.plainId(id); if (!plain.startsWith("dare:")) return null;
  const [, a, m, p] = plain.split(":"), n = Number(a), power = Number(p), mode = dareModes.find((x) => x.id === m); if (!mode || !Number.isSafeInteger(n) || n < 0 || !(power > 0)) return null;
  const key = `${s.dare.seed}:${id}`, old = made.get(key); if (old) return old;
  const r = random(s.dare.seed + 7919 * n + 31 * dareModes.indexOf(mode)), below = (k: number) => Math.floor(r() * k), person = challenger(s.dare.seed, n), want = power * mode.power;
  // Of each car the engine that gets closest, and then one of the three closest cars.
  const best = nearest(ev, want), near = best.slice(0, 3).filter((x) => Math.abs(x.power - want) <= Math.max(12, Math.abs(best[0].power - want))), ride = near[below(near.length)];
  const fit: cat.Fit = {}; for (const slot of ["body", "lights", "tires", "suspension", "glass"] as const) if (r() < 0.35) { const list = cat.parts.filter((x) => x.slot === slot); fit[slot] = list[below(list.length)].id; }
  const race: DareRace = { n, mode, power, person, gem: mode.id === "hard" && n % DARE.gemEvery === DARE.gemEvery - 1, rival: { id, name: person.name, car: ride.car, paint: paints[below(paints.length)], skill: mode.skill, ...(ride.engine && { engine: ride.engine }), /* No electric car is that weak, so this one is turned down for a fair race. */ ...(ev && ride.power > want * 1.05 && { power: Math.round(want) }), fit: ev ? cat.evFit(fit) : fit, ...(r() < 0.6 && { rim: cat.rims[below(cat.rims.length)].id }) } };
  made.set(key, race); return race;
}
export const darePrize = (x: Pick<DareRace, "mode" | "gem">, level: number) => ({ coins: Math.round((x.mode.coins * (1 + DARE.perLevel * (level - 1))) / 10) * 10, xp: x.mode.xp, ...(x.gem && { credits: 1 }) });
