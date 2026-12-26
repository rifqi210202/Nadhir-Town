// The neighborhood: six garages to visit, played by the computer. The owners are racers the player already knows.
import * as cat from "./catalog.ts";
import type { OwnedCar, OwnedItem, Place, State } from "./engine.ts";
import { iso } from "./iso.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export const CHORES = 3;
/** Days of help it takes for every heart, and the gift that comes with it. */
export const HEARTS = [{ days: 1, coins: 200 }, { days: 3, coins: 400 }, { days: 7, coins: 800 }, { days: 14, coins: 1500 }, { days: 30, coins: 3000, credits: 1 }];
export const heartsFor = (days: number) => HEARTS.filter((h) => days >= h.days).length;

type Put = [x: number, y: number, turn?: Place["turn"]];
export type Neighbor = { id: string; name: string; level: number; /** For every chore. */ tip: number; hello: Text; thanks: Text; look: cat.Look; lot: number; room: cat.RoomLook; /** The first car is the one they race with. */ cars: { at: Put; model?: string; paint?: string; rim?: string; fit?: cat.Fit }[]; items: [string, ...Put][] };
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
export const neighbors: Neighbor[] = [
  { id: "sari", name: "Bu Sari", level: 1, tip: 30, lot: 0, room: { floor: "terracotta", wall: "mint" }, hello: ["Eh, ada tamu! Maaf ya, masih berantakan.", "Oh, a guest! Sorry about the mess."], thanks: ["Aduh, bersih sekali. Besok mampir lagi, ya!", "My, so clean. Come by again tomorrow!"],
    look: look({ skin: "#eebb8a", hair: "bob", hairColor: "#5a3420", face: "smile", glasses: "round", top: "batik", bottom: "sarong", shoes: "sandals" }),
    cars: [{ at: [5, 5] }], items: [["bay", 0, 0], ["plant", 5, 0], ["plant", 6, 0], ["sofa", 7, 0], ["plant", 0, 9], ["drinks", 9, 0], ["toolbox", 0, 4], ["tires", 0, 5]] },
  { id: "bagas", name: "Bagas", level: 2, tip: 40, lot: 0, room: { floor: "grass", wall: "boards" }, hello: ["Baru pulang dari gunung, nih. Lumpur semua.", "Just back from the hills. Mud everywhere."], thanks: ["Mantap! Kapan-kapan ikut kemah, ya.", "Great! Come camping with us some time."],
    look: look({ skin: "#b5763f", hair: "curly", face: "grin", beard: "goatee", top: "flannel", bottom: "cargo", shoes: "boots" }),
    cars: [{ at: [1, 5], fit: { suspension: "offroad", tires: "mud", body: "rack" }, rim: "star" }], items: [["tent", 0, 0], ["tires", 3, 0], ["tires", 4, 0], ["bench", 5, 0], ["toolbox", 7, 0], ["plant", 9, 0], ["plant", 0, 3], ["cone", 8, 8], ["cone", 9, 6]] },
  { id: "rina", name: "Rina", level: 4, tip: 50, lot: 1, room: { floor: "planks", wall: "whitebrick" }, hello: ["Kombi ini rumah keduaku. Masuk, masuk!", "This van is my second home. Come in!"], thanks: ["Makasih! Kamu tamu terbaik minggu ini.", "Thanks! You are the best guest this week."],
    look: look({ skin: "#d9995f", hair: "long", hairColor: "#a8693a", face: "wink", glasses: "shades", top: "stripe", bottom: "shorts", shoes: "sandals" }),
    cars: [{ at: [6, 3], rim: "wire", fit: { body: "rack", tires: "whitewall" } }, { at: [6, 8], model: "fiat-500-1957", paint: "#8fc9d9", rim: "dish" }], items: [["bay", 0, 0], ["surf", 5, 0], ["sofa", 6, 0], ["jukebox", 9, 0], ["plant", 10, 0], ["plant", 0, 4], ["cart", 0, 7, 90], ["tires", 0, 10], ["toolbox", 0, 5]] },
  { id: "mei", name: "Mei", level: 6, tip: 60, lot: 1, room: { floor: "redchecker", wall: "stripes" }, hello: ["Mau main dingdong dulu atau langsung bantu?", "A round on the arcade first, or straight to work?"], thanks: ["Skor kebersihan: sempurna!", "Cleaning score: perfect!"],
    look: look({ skin: "#f8d3ae", hair: "pony", hairColor: "#f0669c", face: "lash", top: "hoodie", bottom: "black", shoes: "hightops" }),
    cars: [{ at: [1, 5], rim: "mesh", fit: { lights: "neonpink", suspension: "low" } }, { at: [7, 7], model: "honda-brio-2019", paint: "#f0669c", rim: "turbine", fit: { body: "wide", glass: "violet" } }], items: [["arcade", 0, 0], ["arcade", 1, 0], ["gumball", 2, 0], ["jukebox", 4, 0], ["sofa", 5, 0], ["drinks", 7, 0], ["plant", 8, 0], ["tires", 11, 0], ["toolbox", 10, 0], ["plant", 0, 9]] },
  { id: "tigor", name: "Tigor", level: 9, tip: 80, lot: 2, room: { floor: "epoxy", wall: "zinc" }, hello: ["Pas sekali kamu datang, tanganku penuh.", "Good timing, my hands are full."], thanks: ["Nah, sekarang bisa ngebut lagi!", "There, now we can go fast again!"],
    look: look({ skin: "#b5763f", hair: "buzz", face: "calm", beard: "mustache", hat: "cap", top: "montir", bottom: "jeans", shoes: "boots" }),
    cars: [{ at: [6, 3], rim: "split", fit: { body: "gt", suspension: "slam", lights: "led", tires: "letters" } }, { at: [6, 7], model: "bmw-m3-e30", paint: "#a63a2b", rim: "mesh" }, { at: [0, 9], model: "mazda-rx7-1993", paint: "#e8a317", rim: "dish", fit: { body: "race" } }], items: [["bay", 0, 0], ["bay", 0, 4], ["toolbox", 5, 0], ["toolbox", 6, 0], ["bench", 7, 0], ["tires", 9, 0], ["tires", 10, 0], ["robot", 11, 0], ["drinks", 12, 0], ["plant", 13, 0], ["trophy", 13, 12], ["cone", 5, 13]] },
  { id: "wayan", name: "Wayan", level: 13, tip: 100, lot: 3, room: { floor: "showroom", wall: "kawung" }, hello: ["Selamat datang. Pelan-pelan, semuanya mengilap.", "Welcome. Easy now, everything is polished."], thanks: ["Suksma! Teh hangatnya sudah siap.", "Suksma! The tea is ready."],
    look: look({ skin: "#d9995f", hair: "short", hairColor: "#aab4bd", face: "smile", beard: "full", glasses: "square", top: "batik", bottom: "black" }),
    cars: [{ at: [7, 3], rim: "dish", fit: { body: "scoop", tires: "whitewall" } }, { at: [12, 3], model: "porsche-911-1973", paint: "#c0c4c8", rim: "wire" }, { at: [1, 11], model: "dodge-charger-1969", paint: "#d9601a", rim: "star", fit: { tires: "letters" } }, { at: [11, 11], model: "lamborghini-countach-1985", paint: "#f1f2f2", rim: "mesh", fit: { body: "gt" } }], items: [["bay", 0, 0], ["goldcar", 5, 0], ["fountain", 7, 8], ["sofa", 9, 0], ["drinks", 11, 0], ["pump", 12, 0], ["trophy", 13, 0], ["trophy", 14, 0], ["plant", 15, 0], ["plant", 0, 5], ["toolbox", 0, 7], ["tires", 0, 8], ["plant", 15, 9], ["plant", 0, 15]] },
];
export const neighbor = (id: string) => { const n = neighbors.find((x) => x.id === id); if (!n) throw new Error(`Unknown neighbor: ${id}`); return n; };
/** Their garage in the same shape as the player's, so the same scene draws it. */
export function garageOf(n: Neighbor): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: OwnedItem[] } {
  const own = cat.racer(n.id), put = ([x, y, turn = 0]: Put): Place => ({ x, y, turn });
  return { name: n.name, lot: n.lot, room: n.room, avatar: n.look, items: n.items.map(([item, ...at], i) => ({ id: `${n.id}-i${i}`, item, place: put(at) })),
    cars: n.cars.map((c, i) => ({ id: `${n.id}-c${i}`, model: c.model ?? own.car, paint: c.paint ?? own.paint, rim: c.rim, fit: c.fit, ...(i === 0 && own.engine && { engine: own.engine }), place: put(c.at) })) };
}

export type ChoreId = "wash" | "water" | "air" | "sort" | "mop" | "sweep";
export type Chore = { id: ChoreId; name: Text; /** What it is about, or the tile where the mess lies. */ thing?: string; spot?: { x: number; y: number } };
const names: Record<ChoreId, Text> = { wash: ["Lap mobil", "Wipe the car"], water: ["Siram tanaman", "Water the plant"], air: ["Tumpuk ban", "Stack the tires"], sort: ["Rapikan perkakas", "Sort the tools"], mop: ["Pel tumpahan oli", "Mop up the oil"], sweep: ["Sapu daun", "Sweep the leaves"] };
/** Where the button of a chore floats, in pixels of the scene. On a phone a garage of any size is about as wide as the screen, so the buttons need room in proportion to it. */
export function markAt(g: { cars: OwnedCar[]; items: OwnedItem[] }, c: Pick<Chore, "thing" | "spot">) {
  if (c.spot) { const p = iso(c.spot.x + 0.5, c.spot.y + 0.5); return { x: p.x, y: p.y - 12 }; }
  const car = g.cars.find((x) => x.id === c.thing), on = car ?? g.items.find((x) => x.id === c.thing)!, size = car ? cat.CAR_SIZE : cat.item((on as OwnedItem).item), at = on.place!, [w, d] = at.turn % 180 ? [size.d, size.w] : [size.w, size.d], p = iso(at.x + w / 2, at.y + d / 2);
  return { x: p.x, y: p.y - (car ? 62 : 58) };
}
/** What needs doing there on a day. The same for everybody. */
export function choresOn(n: Neighbor, day: string): Chore[] {
  const r = random(Math.floor(Date.parse(day) / 86_400_000) * 31 + neighbors.indexOf(n) * 7 + 3), pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)], g = garageOf(n), size = cat.lots[n.lot].size;
  const taken = new Set([...g.cars.map((c) => ({ p: c.place!, s: cat.CAR_SIZE as { w: number; d: number } })), ...g.items.map((i) => ({ p: i.place!, s: cat.item(i.item) }))].flatMap(({ p, s }) => { const [w, d] = p.turn % 180 ? [s.d, s.w] : [s.w, s.d]; return Array.from({ length: w * d }, (_, k) => `${p.x + (k % w)},${p.y + Math.floor(k / w)}`); }));
  // Only where nothing in front hides the mess
  const floor = Array.from({ length: size * size }, (_, k) => ({ x: k % size, y: Math.floor(k / size) })).filter(({ x, y }) => x > 0 && y > 0 && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => !taken.has(`${x + a},${y + b}`)) && x < size - 1 && y < size - 1);
  type Spot = Pick<Chore, "thing" | "spot">; const items = (id: string): Spot[] => g.items.filter((i) => i.item === id).map((i) => ({ thing: i.id })), tiles = floor.map((spot): Spot => ({ spot }));
  const where: Record<ChoreId, Spot[]> = { wash: g.cars.map((c) => ({ thing: c.id })), water: items("plant"), air: items("tires"), sort: items("toolbox"), mop: tiles, sweep: tiles };
  const pool = Object.keys(names) as ChoreId[], out: Chore[] = [], marks: { x: number; y: number }[] = [];
  while (out.length < CHORES && pool.length) {
    const [id] = pool.splice(Math.floor(r() * pool.length), 1), free = where[id].filter((c) => { const m = markAt(g, c); return marks.every((o) => Math.abs(o.x - m.x) >= size * 9 || Math.abs(o.y - m.y) >= size * 9); });
    if (free.length) { const c = pick(free); marks.push(markAt(g, c)); out.push({ id, name: names[id], ...c }); }
  }
  return out;
}
/** The chores of today that you did there. */
export const helpedAt = (s: Pick<State, "hood">, id: string, day: string) => (s.hood.day === day ? s.hood.done[id] ?? [] : []);
export const openTo = (s: Pick<State, "level">) => neighbors.filter((n) => s.level >= n.level);
/** Neighbors who can still use a hand today. */
export const needHelp = (s: Pick<State, "hood" | "level">, day: string) => openTo(s).filter((n) => helpedAt(s, n.id, day).length < CHORES);
