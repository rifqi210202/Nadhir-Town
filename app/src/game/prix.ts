// The team Grand Prix: two to six of your cars against another team, three laps, three races for a cup. Everybody meets the same teams in the same week.
import * as cat from "./catalog.ts";
import { evCars } from "./ev.ts";
import { weekOf } from "./league.ts";
import { random } from "./race.ts";
import type { Seen } from "./people.ts";
import type { PlaceId } from "./story.ts";
type Text = readonly [string, string];

/** `fits` is what a car gets when its kind suits the track of the week. A push lasts for the lap it is given in. */
export const PRIX = { laps: 3, races: 3, fuel: 1, fits: 0.1, push: { perfect: 0.09, good: 0.045 }, form: 0.035, lapMs: 5200, startMs: 2600 } as const;
/** `power` is what a car of the second team of this cup has, on average. `credits` come with the first cup only. */
export type Cup = { /** For electric cars only. */ ev?: true; id: string; name: Text; place: PlaceId; color: [string, string]; cars: number; level: number; power: number; coins: number; bonus: number; credits: number; xp: number };
export const cups: Cup[] = [
  { id: "village", name: ["Piala Kampung", "Village Cup"], place: "tea", color: ["#e59a5c", "#9c5423"], cars: 2, level: 3, power: 195, coins: 200, bonus: 600, credits: 1, xp: 40 },
  { id: "city", name: ["Piala Kota", "City Cup"], place: "city", color: ["#dfe8f0", "#8497a8"], cars: 3, level: 6, power: 270, coins: 350, bonus: 1200, credits: 2, xp: 55 },
  { id: "coast", name: ["Piala Pesisir", "Coast Cup"], place: "bay", color: ["#6fd3e6", "#1d7fa3"], cars: 3, level: 10, power: 380, coins: 500, bonus: 1800, credits: 2, xp: 70 },
  { id: "volcano", name: ["Piala Gunung Api", "Volcano Cup"], place: "volcano", color: ["#ff8a5c", "#b52a1c"], cars: 4, level: 14, power: 480, coins: 800, bonus: 3000, credits: 3, xp: 90 },
  { id: "islands", name: ["Piala Nusantara", "Archipelago Cup"], place: "isles", color: ["#8fe08a", "#23803a"], cars: 5, level: 19, power: 600, coins: 1200, bonus: 5000, credits: 4, xp: 110 },
  { id: "world", name: ["Piala Dunia", "World Cup"], place: "circuit", color: ["#ffe36b", "#dc9600"], cars: 6, level: 25, power: 740, coins: 1800, bonus: 8000, credits: 6, xp: 140 },
];
/** The same six for electric cars. The first teams are stronger, because no electric car is as weak as the oldest small ones. */
export const evCups: Cup[] = cups.map((c, i) => ({ ...c, ev: true, id: cat.EV + c.id, name: [`${c.name[0]} Listrik`, `Electric ${c.name[1]}`], power: [295, 340, 410, 490, 600, 740][i] }));
export const cupsFor = (ev: boolean) => (ev ? evCups : cups);
const every = [...cups, ...evCups];
export const cup = (id: string): Cup => { const c = every.find((x) => x.id === id); if (!c) throw new Error(`Unknown cup: ${id}`); return c; };
/** How much stronger each of the three teams is, and how much more a win against it pays. */
const steps = [{ power: 0.92, pay: 1 }, { power: 1, pay: 1.25 }, { power: 1.08, pay: 1.5 }];
export const prixPay = (c: Cup, stage: number) => Math.round((c.coins * steps[stage].pay) / 10) * 10;

const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
/** Everybody here is made up. The whole team drives in one color, on the same rims. */
export type Team = { id: string; name: Text; captain: string; look: cat.Look; likes: cat.CarClass; paint: string; rim: string; /** Before the race, after losing, and after winning. */ says: [Text, Text, Text] };
export const teams: Team[] = [
  { id: "rice", name: ["Kilat Sawah", "Rice Field Flash"], captain: "Mbah Jiwo", look: look({ hair: "short", hairColor: "#aab4bd", beard: "mustache", face: "smile", top: "batik", bottom: "cargo" }), likes: "classic", paint: "#3f9a35", rim: "dish", says: [["Pelan-pelan asal kelakon. Tapi hari ini kita ngebut.", "Slow and steady, they say. Not today."], ["Wah, padinya sampai rebah kena anginmu!", "You flattened the rice with that speed!"], ["Yang tua masih bisa, kan?", "The old ones can still do it, see?"]] },
  { id: "carb", name: ["Geng Karburator", "Carburetor Gang"], captain: "Koh Aseng", look: look({ skin: "#f8d3ae", hair: "short", hairColor: "#2a2422", glasses: "round", face: "calm", top: "montir", bottom: "cargo" }), likes: "classic", paint: "#c8452a", rim: "wire", says: [["Semua mobil kami distel dengan telinga.", "We tune all our cars by ear."], ["Telingaku salah dengar rupanya.", "My ears must have been wrong."], ["Dengar? Itu bunyi kemenangan.", "Hear that? That is how winning sounds."]] },
  { id: "duck", name: ["Bebek Ngebut", "Speedy Ducks"], captain: "Neng Siska", look: look({ skin: "#eebb8a", hair: "pony", hairColor: "#5a3420", face: "grin", top: "hoodie", bottom: "shorts" }), likes: "street", paint: "#ffc823", rim: "star", says: [["Kwek kwek! Awas, kami jalan berbaris.", "Quack quack! Careful, we move in a line."], ["Yah, bebeknya ketinggalan barisan.", "Oh no, the ducks fell out of line."], ["Rapi, kan? Kuncinya kompak.", "Neat, right? It is all about teamwork."]] },
  { id: "chili", name: ["Tim Sambal Ijo", "Green Chili Team"], captain: "Uda Rizal", look: look({ skin: "#d9995f", hair: "curly", hairColor: "#2a2422", face: "smile", top: "flannel", bottom: "jeans" }), likes: "street", paint: "#5fae2e", rim: "mesh", says: [["Balapannya pedas. Sudah sarapan belum?", "This will be a hot one. Did you have breakfast?"], ["Aduh, kepedasan sendiri!", "Ouch, too hot for ourselves!"], ["Tambah nasi! Menang harus dirayakan.", "More rice! A win needs a feast."]] },
  { id: "coffee", name: ["Kopi Hitam Racing", "Black Coffee Racing"], captain: "Bung Ucok", look: look({ skin: "#b5763f", hair: "buzz", beard: "full", face: "calm", top: "racesuit", bottom: "jeans" }), likes: "street", paint: "#3a2a22", rim: "dish", says: [["Kami tidak tidur sejak kemarin.", "We have been awake since yesterday."], ["Sepertinya butuh satu gelas lagi.", "I think we need another cup."], ["Kopi tanpa gula, balapan tanpa ampun.", "Coffee without sugar, racing without mercy."]] },
  { id: "eagle", name: ["Elang Malam", "Night Eagles"], captain: "Mbak Vira", look: look({ skin: "#d9995f", hair: "long", hairColor: "#2a2422", glasses: "shades", face: "calm", top: "racesuit", bottom: "jeans" }), likes: "sport", paint: "#24292b", rim: "turbine", says: [["Kalian baru lihat kami di garis finis.", "You will see us at the finish line."], ["Elang juga pernah salah mendarat.", "Even an eagle lands badly sometimes."], ["Sunyi, cepat, selesai.", "Quiet, quick, done."]] },
  { id: "thunder", name: ["Petir Biru", "Blue Thunder"], captain: "Bang Gilang", look: look({ skin: "#eebb8a", hair: "spiky", hairColor: "#2f7fe0", face: "grin", top: "hoodie", bottom: "jeans" }), likes: "sport", paint: "#2456a8", rim: "star", says: [["Hitung sampai tiga setelah kilatnya.", "Count to three after the flash."], ["Petirnya nyasar ke pohon.", "The lightning hit a tree instead."], ["Kilat dulu, guruh kemudian!", "First the flash, then the thunder!"]] },
  { id: "dragon", name: ["Naga Aspal", "Asphalt Dragons"], captain: "Mei Lan", look: look({ skin: "#f8d3ae", hair: "bob", hairColor: "#c8452a", face: "smile", top: "racesuit", bottom: "cargo" }), likes: "sport", paint: "#c8202a", rim: "mesh", says: [["Naga kami panjang. Coba salip kalau bisa.", "Our dragon is a long one. Try to pass it."], ["Ekornya ketinggalan di tikungan.", "We lost the tail in a corner."], ["Sekali sembur, langsung juara.", "One breath of fire and it was over."]] },
  { id: "iron", name: ["Otot Besi", "Iron Muscles"], captain: "Daeng Basri", look: look({ skin: "#8a5430", hair: "buzz", beard: "goatee", face: "grin", top: "tee", bottom: "cargo" }), likes: "muscle", paint: "#e8742a", rim: "split", says: [["Mesin besar, hati juga besar.", "Big engines, big hearts."], ["Ototnya keram semua. Hebat kamu!", "All our muscles cramped. Well done!"], ["Angkat besi dulu, baru angkat piala.", "First we lift iron, then we lift cups."]] },
  { id: "buffalo", name: ["Kerbau Karapan", "Racing Buffaloes"], captain: "Cak Slamet", look: look({ skin: "#b5763f", hair: "short", hairColor: "#2a2422", beard: "mustache", face: "grin", top: "flannel", bottom: "shorts" }), likes: "muscle", paint: "#7a4a28", rim: "dish", says: [["Kalau sudah lari, kami susah berhenti.", "Once we run, we are hard to stop."], ["Kerbaunya malah mampir makan rumput.", "The buffaloes stopped for some grass."], ["Lumpurnya buat kamu, pialanya buat kami.", "You get the mud, we get the cup."]] },
  { id: "wind", name: ["Angin Timur", "East Wind"], captain: "Kak Yosina", look: look({ skin: "#5f3a24", hair: "curly", hairColor: "#2a2422", face: "smile", top: "tee", bottom: "jeans" }), likes: "sport", paint: "#22a7a0", rim: "turbine", says: [["Matahari terbit di tempat kami dulu.", "The sun rises at our place first."], ["Anginnya berbalik arah. Selamat, ya!", "The wind has turned. Congratulations!"], ["Terasa anginnya? Itu kami lewat.", "Did you feel a breeze? That was us."]] },
  { id: "golden", name: ["Kereta Kencana", "Golden Carriage"], captain: "Raden Galih", look: look({ skin: "#d9995f", hair: "long", hairColor: "#5a3420", face: "calm", top: "batik", bottom: "jeans" }), likes: "muscle", paint: "#d9a520", rim: "mesh", says: [["Kami datang dengan hormat, pulang dengan piala.", "We come with respect and leave with the cup."], ["Seorang juara tahu kapan memberi jalan.", "A champion knows when to make way."], ["Terima kasih sudah menemani kami berlatih.", "Thank you for this pleasant practice."]] },
];
export type Racer = { model: string; engine: number; paint: string; rim: string };
export type Rival = { team: Team; cars: Racer[]; strength: number };

/** The kind of car that suits the track of this cup this week. */
export const trackFor = (id: string, week: number): cat.CarClass => { const roll = random(week * 61 + every.findIndex((c) => c.id === id) * 7 + 5)(); return cup(id).ev ? (roll < 0.5 ? "street" : "sport") : (["street", "classic", "muscle", "sport"] as const)[Math.floor(roll * 4)]; };
/** What a car brings to the team, with what it gains on a track that suits it. */
export const worthOf = (model: string, power: number, track: cat.CarClass) => Math.round(power * (cat.carModel(model).class === track ? 1 + PRIX.fits : 1));
/** The team that waits in this race of a cup. The cars follow from the strength it should have. */
export function rivalAt(id: string, week: number, stage: number): Rival {
  const c = cup(id), at = every.indexOf(c), track = trackFor(id, week), order = random(week * 211 + 17), pool = teams.map((t) => [order(), t] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const team = pool[(at * PRIX.races + stage) % pool.length], r = random(week * 389 + at * 31 + stage * 7 + 3), mean = c.power * steps[stage].power * (0.97 + 0.06 * r()), used = new Set<string>(); let left = mean * c.cars;
  const cars = Array.from({ length: c.cars }, (_, i): Racer => {
    // One a little stronger, the next a little weaker, and every car makes up for the ones before it, so the whole team lands near its mark.
    const want = (left / (c.cars - i)) * (1 + (i === c.cars - 1 ? 0 : i % 2 ? -1 : 1) * 0.12 * r()); let best = { model: "", engine: 0, off: Infinity };
    for (const m of c.ev ? evCars : cat.allCars) for (let engine = 0; !used.has(m.id) && engine <= 7; engine++) {
      const off = Math.abs(worthOf(m.id, cat.powerAt(m.id, engine), track) - want) / want + (m.class === team.likes ? 0 : 0.12) + engine * 0.012; if (off < best.off) best = { model: m.id, engine, off };
    }
    used.add(best.model); left -= worthOf(best.model, cat.powerAt(best.model, best.engine), track); return { model: best.model, engine: best.engine, paint: team.paint, rim: team.rim };
  });
  return { team, cars, strength: cars.reduce((n, x) => n + worthOf(x.model, cat.powerAt(x.model, x.engine), track), 0) };
}

/** `won` counts the beaten teams of this week for every cup, `cups` how often each cup was ever won. */
export type Open = { id: string; week: number; cup: string; stage: number; seed: number; cars: Seen[]; /** Both strengths and the best speed of your team, as they were at the start. */ power: number; foe: number; top: number; crew?: string[]; free?: true };
export type Prix = { week: number; won: Record<string, number>; cups: Record<string, number>; open: Open | null };
export const NO_PRIX: Prix = { week: 0, won: {}, cups: {}, open: null };
/** The cups of this week. Every Monday they start again. */
export const prixNow = (p: Prix, now: number): Prix => { const week = weekOf(now); return p.week === week ? p : { ...p, week, won: {} }; };

// The push: a needle swings over a bar, faster every lap. One press a lap.
/** Where the zone sits in each lap, 0 to 1, and how the day is for both teams. */
export function plan(seed: number) { const r = random(seed), lap = () => ({ zone: 0.22 + r() * 0.56, mine: (r() * 2 - 1) * PRIX.form, theirs: (r() * 2 - 1) * PRIX.form + r() * 0.055 }); return Array.from({ length: PRIX.laps }, lap); }
const SWING = [1700, 1450, 1200];
export const needleAt = (lap: number, ms: number) => { const x = (ms / SWING[lap]) % 2; return x > 1 ? 2 - x : x; };
export const ZONE = { perfect: 0.05, good: 0.13 };
export type Push = "perfect" | "good" | "miss" | "none";
/** `easier` comes from the race crew and widens the zone. */
export function pushFor(zone: number, lap: number, ms: number | null, easier = 0): Push {
  if (ms === null) return "none"; const off = Math.abs(needleAt(lap, ms) - zone); return off <= ZONE.perfect * (1 + easier) ? "perfect" : off <= ZONE.good * (1 + easier) ? "good" : "miss";
}
/** Seconds for a lap, for a team with this much per car. */
export const lapTime = (each: number) => 20 + 30 * Math.sqrt(300 / Math.max(1, each));
export type Lap = { me: number; foe: number; push: Push };
export type PrixVerdict = { laps: Lap[]; me: number; foe: number; won: boolean };
/** The race from its seed and the three moments of the player. The shorter time wins. */
export function judgePrix(o: Pick<Open, "seed" | "power" | "foe" | "cars">, pushes: (number | null)[], easier = 0): PrixVerdict {
  const n = o.cars.length, laps = plan(o.seed).map((p, k): Lap => { const push = pushFor(p.zone, k, pushes[k] ?? null, easier), more = push === "perfect" || push === "good" ? PRIX.push[push] : 0; return { me: lapTime((o.power / n) * (1 + p.mine) * (1 + more)), foe: lapTime((o.foe / n) * (1 + p.theirs)), push }; });
  const me = laps.reduce((a, l) => a + l.me, 0), foe = laps.reduce((a, l) => a + l.foe, 0); return { laps, me, foe, won: me < foe };
}
