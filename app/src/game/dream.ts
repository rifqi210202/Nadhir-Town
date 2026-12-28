// Dream cars: a neighbor leaves a car with you and a picture of what it should look like. You change it by eye until it is the same.
// All parts belong to the neighbor, so nothing here costs you anything. The stories and the pictures are our own.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { neighbors, type Neighbor } from "./hood.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
/** `first` and `peek`: how long the picture stays in the memory game. `memory` comes on top of the pay, `again` is the share for a dream you made before. `full`: the gift for all dreams of one neighbor. */
export const DREAM = { level: 2, perDay: 3, first: 12_000, peek: 6000, peeks: 2, coins: 500, perLevel: 0.06, stars: [1, 1.5, 2], xp: [25, 40, 60], memory: 0.5, again: 0.5, full: { coins: 4000, credits: 3 } };

/** The colors a neighbor can dream of. Some are close to each other on purpose. */
export const dreamPaints: { id: string; hex: string; name: Text }[] = [
  { id: "red", hex: "#c8202a", name: ["Merah", "Red"] }, { id: "maroon", hex: "#7c1a2b", name: ["Merah marun", "Maroon"] }, { id: "orange", hex: "#e8742a", name: ["Oranye", "Orange"] }, { id: "yellow", hex: "#f0b820", name: ["Kuning", "Yellow"] },
  { id: "lime", hex: "#b8cf3a", name: ["Hijau limau", "Lime"] }, { id: "green", hex: "#2f7d43", name: ["Hijau", "Green"] }, { id: "mint", hex: "#a9d8c0", name: ["Hijau mint", "Mint"] }, { id: "teal", hex: "#1f9a94", name: ["Toska", "Teal"] },
  { id: "sky", hex: "#8fc9d9", name: ["Biru muda", "Light blue"] }, { id: "blue", hex: "#2456a8", name: ["Biru", "Blue"] }, { id: "violet", hex: "#6b3f9a", name: ["Ungu", "Purple"] }, { id: "pink", hex: "#f0669c", name: ["Pink", "Pink"] },
  { id: "cream", hex: "#f4ead2", name: ["Krem", "Cream"] }, { id: "silver", hex: "#c0c4c8", name: ["Perak", "Silver"] }, { id: "brown", hex: "#7a4a2b", name: ["Cokelat", "Brown"] }, { id: "black", hex: "#24292b", name: ["Hitam", "Black"] },
];
/** Everything that can differ, in the order of the workshop. */
export const dreamKeys = ["paint", "rim", "tires", "suspension", "body", "lights", "glass"] as const;
export type DreamKey = (typeof dreamKeys)[number];
export type Dress = Record<DreamKey, string>;
export const keyNames: Record<DreamKey, Text> = { paint: ["Cat", "Paint"], rim: ["Pelek", "Rims"], tires: ["Ban", "Tires"], suspension: ["Tinggi", "Height"], body: ["Bodi", "Body"], lights: ["Lampu", "Lights"], glass: ["Kaca", "Glass"] };
const none = cat.STANDARD_RIM, standard: Dress = { paint: "silver", rim: none, tires: none, suspension: none, body: none, lights: none, glass: none };
/** Light smoke looks the same as standard glass in a picture, so it is not part of this game. */
const unseen = ["smoke"], /** Hard to spot when nobody asked for them, so a car never comes in with these. */ sly = ["mud", "letters"];
export const choices = (k: DreamKey): { id: string; name: Text }[] => (k === "paint" ? dreamPaints : [{ id: none, name: ["Bawaan", "Standard"] as const }, ...(k === "rim" ? cat.rims : cat.parts.filter((p) => p.slot === k && !unseen.includes(p.id)))]);
/** The car in the shape that every picture in the game takes. */
export function dressed(model: string, { paint, rim, ...fit }: Dress) { return { model, paint: dreamPaints.find((p) => p.id === paint)!.hex, rim, fit }; }

export type Dream = { id: string; who: string; /** 0 to 3. The later ones differ in more parts. */ step: number; model: string; name: Text; story: Text; goal: Dress };
const make = (who: string, list: [model: string, name: Text, story: Text, goal: Partial<Dress>][]): Dream[] => list.map(([model, name, story, goal], step) => ({ id: `${who}-${step + 1}`, who, step, model, name, story, goal: { ...standard, ...goal } }));
/** Never change an id: the wall in a save goes by them. */
export const dreams: Dream[] = [
  ...make("sari", [
    ["vw-beetle-1967", ["Mobil pasar pagi", "The market car"], ["Belanjaan naik ke atap, Ibu duduk manis di depan.", "The shopping goes on the roof, and I sit in front."], { paint: "mint", body: "rack", tires: "whitewall" }],
    ["fiat-500-1957", ["Kado untuk cucu", "A gift for my grandchild"], ["Cucu Ibu suka sekali warna permen karet.", "My grandchild loves the color of bubble gum."], { paint: "pink", rim: "star", lights: "retro" }],
    ["mini-cooper-1965", ["Mobil di foto lama", "The car in the old photo"], ["Dulu Bapak menjemput Ibu dengan mobil ini.", "My husband picked me up in this one, long ago."], { paint: "cream", rim: "wire", tires: "whitewall", lights: "retro" }],
    ["vw-kombi-1965", ["Kombi arisan", "The club van"], ["Sepuluh ibu, sepuluh rantang, satu mobil.", "Ten friends, ten lunch boxes, one van."], { paint: "orange", rim: "dish", tires: "whitewall", suspension: "high", body: "rack", glass: "blue" }],
  ]),
  ...make("bagas", [
    ["toyota-hilux-1988", ["Kuda gunung", "Mountain horse"], ["Jalannya batu semua. Tinggikan, ya!", "The road is all rocks. Make it tall!"], { paint: "green", suspension: "offroad", tires: "mud" }],
    ["suzuki-jimny-2018", ["Penjaga hutan", "Forest ranger"], ["Warnanya harus seperti tanah basah.", "It should look like wet earth."], { paint: "brown", body: "rack", lights: "rally", suspension: "offroad" }],
    ["toyota-kijang-1992", ["Raja lumpur", "King of the mud"], ["Kalau bersih, berarti belum dipakai.", "If it is clean, nobody has driven it yet."], { paint: "lime", rim: "star", tires: "mud", suspension: "monster", lights: "rally" }],
    ["toyota-fortuner-2016", ["Penembus kabut", "Fog breaker"], ["Di puncak dingin dan gelap. Lampunya harus biru.", "The top is cold and dark. I need blue lights."], { paint: "sky", rim: "turbine", tires: "mud", suspension: "offroad", body: "rack", lights: "xenon", glass: "silver" }],
  ]),
  ...make("rina", [
    ["vw-kombi-1965", ["Matahari terbenam", "Sunset"], ["Papan selancar di atap, langit di pintu.", "Boards on the roof, the sky on the doors."], { paint: "orange", rim: "wire", body: "rack", lights: "retro" }],
    ["fiat-500-1957", ["Es krim keliling", "Ice cream round"], ["Rasa vanila biru. Kacanya juga biru, dong.", "Blue vanilla. With blue windows too, of course."], { paint: "sky", rim: "dish", tires: "whitewall", glass: "blue" }],
    ["vw-beetle-1967", ["Kepiting pantai", "Beach crab"], ["Pendek dan lebar, seperti kepiting.", "Low and wide, just like a crab."], { paint: "red", rim: "dish", tires: "letters", suspension: "low", body: "wide", glass: "black" }],
    ["suzuki-jimny-2018", ["Pesta pantai", "Beach party"], ["Malam hari pasirnya harus ikut menyala.", "At night even the sand should glow."], { paint: "teal", rim: "star", tires: "lightring", suspension: "high", lights: "neonpink", body: "rack", glass: "violet" }],
  ]),
  ...make("mei", [
    ["honda-brio-2019", ["Mobil permen", "Candy car"], ["Pink di atas, pink di bawah, pink di mana-mana.", "Pink above, pink below, pink everywhere."], { paint: "pink", rim: "turbine", lights: "neonpink", suspension: "low" }],
    ["mini-cooper-1965", ["Babak bonus", "Bonus round"], ["Kuning seperti koin di dalam gim.", "Yellow like the coins in a game."], { paint: "yellow", rim: "star", tires: "redstripe", body: "wide", glass: "gold" }],
    ["toyota-ae86", ["Naga neon", "Neon dragon"], ["Naganya hitam, apinya toska.", "The dragon is black, its fire is teal."], { paint: "black", rim: "mesh", suspension: "slam", lights: "neonteal", body: "lip", glass: "violet" }],
    ["mazda-rx7-1993", ["Bos terakhir", "The final boss"], ["Kalau yang ini jadi, aku tamat.", "Finish this one and I have beaten the game."], { paint: "violet", rim: "split", tires: "lightring", suspension: "slam", body: "race", lights: "neonpink", glass: "gold" }],
  ]),
  ...make("tigor", [
    ["bmw-m3-e30", ["Garis finis", "Finish line"], ["Sayapnya dulu, sisanya belakangan.", "The wing first. The rest can wait."], { paint: "silver", tires: "slick", body: "gt", lights: "led" }],
    ["nissan-240sx-1995", ["Ekor hiu", "Shark tail"], ["Biru laut, siripnya di belakang.", "Blue like the sea, with a fin at the back."], { paint: "blue", rim: "split", tires: "letters", suspension: "low", body: "gt" }],
    ["nissan-skyline-r34", ["Malam di sirkuit", "Night at the track"], ["Hitam semua, kecuali peleknya.", "All black, except for the rims."], { paint: "black", rim: "mesh", tires: "slick", suspension: "slam", body: "race", glass: "black" }],
    ["toyota-supra-1994", ["Sembilan ribu putaran", "Nine thousand revs"], ["Merah, rendah, dan tidak mau pelan.", "Red, low, and it never goes slowly."], { paint: "red", rim: "split", tires: "slick", suspension: "low", body: "wide", lights: "xenon", glass: "silver" }],
  ]),
  ...make("wayan", [
    ["porsche-911-1973", ["Kopi dan krom", "Coffee and chrome"], ["Warnanya kopi susu, peleknya berkilau.", "The color of milk coffee, and shiny rims."], { paint: "cream", rim: "dish", tires: "whitewall" }],
    ["ferrari-daytona-1968", ["Malam gala", "Gala night"], ["Tamu akan melihat mobilnya sebelum melihat saya.", "The guests will see the car before they see me."], { paint: "maroon", rim: "wire", suspension: "low", glass: "gold" }],
    ["ford-mustang-1967", ["Kuda baja", "Steel stallion"], ["Suaranya pelan, gayanya lantang.", "It speaks softly and looks loud."], { paint: "green", rim: "star", tires: "letters", suspension: "low", body: "scoop", lights: "retro" }],
    ["lamborghini-countach-1985", ["Pusaka keluarga", "Family heirloom"], ["Untuk anak saya nanti. Jangan ada yang keliru.", "For my children one day. Nothing may be wrong."], { paint: "brown", rim: "mesh", tires: "redstripe", suspension: "slam", body: "gt", lights: "led", glass: "gold" }],
  ]),
];
export const dream = (id: string) => { const d = dreams.find((x) => x.id === id); if (!d) throw new Error(`Unknown dream: ${id}`); return d; };
export const dreamsOf = (who: string) => dreams.filter((d) => d.who === who);

/** How the car comes in: another color, and on later ones a few parts that do not belong there. `n` is how often you made it, so it differs the next time. */
export function startLook(d: Dream, seed: number, n: number): Dress {
  const r = random(seed + dreams.indexOf(d) * 101 + n * 7907 + 5), pick = <T,>(l: T[]) => l[Math.floor(r() * l.length)], out: Dress = { ...standard, paint: pick(dreamPaints.filter((p) => p.id !== d.goal.paint)).id }, pool = dreamKeys.filter((k) => k !== "paint");
  for (let i = 0; i < d.step; i++) { const k = pool.splice(Math.floor(r() * pool.length), 1)[0]; out[k] = pick(choices(k).filter((c) => c.id !== none && c.id !== d.goal[k] && !sly.includes(c.id))).id; }
  return out;
}
export const wrongIn = (d: Dream, dress: Dress) => dreamKeys.filter((k) => dress[k] !== d.goal[k]);

/** The car in your garage right now. `until`: the picture lies open up to then, only in the memory game. `hints` are the parts that were pointed out. */
export type Work = { id: string; memory: boolean; dress: Dress; hints: DreamKey[]; /** How often you asked for a hint, also when there was nothing to point at. */ asked: number; peeks: number; until: number };
export type Framed = { stars: number; /** How often you made it. */ n: number; at: number };
export type Dreams = { seed: number; day: string; done: number; open: Work | null; wall: Record<string, Framed> };
type Town = Pick<State, "dream" | "level">;

export const doneOn = (s: Pick<State, "dream">, day: string) => (s.dream.day === day ? s.dream.done : 0);
/** Everything right is three stars, one or two mistakes cost one each. With a hint it is two at most. Zero: not alike enough yet. */
export const dreamStars = (wrong: number, hints: number) => Math.min(hints ? 2 : 3, Math.max(0, 3 - wrong));
export const dreamPay = (level: number, stars: number, memory: boolean, again: boolean) => { const more = (memory ? 1 + DREAM.memory : 1) * (again ? DREAM.again : 1); return { coins: Math.round((DREAM.coins * (1 + DREAM.perLevel * (level - 1)) * DREAM.stars[stars - 1] * more) / 10) * 10, xp: Math.round(DREAM.xp[stars - 1] * more) }; };
/** The dreams of a neighbor come one after the other. Those on your wall can be made again. */
export const canDream = (s: Town, d: Dream) => s.level >= Math.max(DREAM.level, (neighbors.find((n) => n.id === d.who) as Neighbor).level) && (!d.step || !!s.dream.wall[dreamsOf(d.who)[d.step - 1].id]);
export const nextDream = (s: Town, who: string) => dreamsOf(who).find((d) => !s.dream.wall[d.id] && canDream(s, d));
export const framed = (s: Pick<State, "dream">, stars = 1) => Object.values(s.dream.wall).filter((w) => w.stars >= stars).length;
/** A car stands in your garage, or nobody was helped today and somebody still has a new dream. */
export const dreamCalls = (s: Town, day: string) => !!s.dream.open || (s.level >= DREAM.level && !doneOn(s, day) && neighbors.some((n) => nextDream(s, n.id)));
