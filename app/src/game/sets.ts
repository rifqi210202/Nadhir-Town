// The car sets: groups of cars that belong together. Whoever has had every car of a set collects its reward, once.
// What is in a set follows from the lists of cars, so a new car finds its sets by itself. A reward that was collected stays collected.
import { allCars, eventCars, type CarModel } from "./catalog.ts";
import type { State } from "./engine.ts";
import { carFacts } from "./car-facts.ts";
import { gacha } from "./gacha.ts";

type Text = readonly [string, string];
export type CarSet = { id: string; name: Text; /** What the cars have in common. */ note: Text; cars: CarModel[]; coins: number; xp: number; credits: number };

/** The reward is this share of what the cars cost. Selling a car gives half of its price, so nobody gets rich by buying a set and selling it again. */
export const SET_SHARE = 0.15;
const round = (x: number, step: number) => Math.round(x / step) * step;
const make = (id: string, name: Text, note: Text, credits: number, has: (c: CarModel) => boolean): CarSet => {
  const cars = allCars.filter(has).sort((a, b) => a.price - b.price), coins = round(cars.reduce((sum, c) => sum + c.price, 0) * SET_SHARE, 50);
  return { id, name, note, cars, coins, xp: Math.max(5, round(coins / 20, 5)), credits };
};
const listed = (...ids: string[]) => (c: CarModel) => ids.includes(c.id), decade = (from: number) => (c: CarModel) => c.year >= from && c.year < from + 10;

/** From the easiest to the hardest. */
export const carSets: CarSet[] = [
  make("tiny", ["Si Mungil", "The Little Ones"], ["Mobil kecil yang gampang diparkir di mana saja.", "Small cars that fit into any parking space."], 1, listed("vw-beetle-1967", "mini-cooper-1965", "fiat-500-1957", "honda-brio-2019")),
  make("family", ["Mobil Keluarga", "Family Cars"], ["Muat satu keluarga, lengkap dengan bekal piknik.", "Room for the whole family, picnic included."], 2, listed("toyota-kijang-1992", "vw-kombi-1965", "toyota-veloz-2022", "toyota-fortuner-2016")),
  make("today", ["Keluarga Masa Kini", "Families of Today"], ["Mobil keluarga yang sering kamu lihat di jalan sekarang.", "The family cars you see on the road right now."], 3, listed("honda-mobilio-rs-2017", "toyota-fortuner-2026", "honda-cr-v-2026", "toyota-alphard-2026")),
  make("toyota", ["Keluarga Toyota", "The Toyota Family"], ["Semua mobil Toyota di game ini.", "Every Toyota in the game."], 3, (c) => c.id.startsWith("toyota-")),
  make("german", ["Jagoan Jerman", "German Champions"], ["Semua mobil dari Jerman.", "Every car from Germany."], 3, (c) => carFacts[c.id].from[1] === "Germany"),
  make("grip", ["Empat Roda Bertenaga", "All Four Wheels"], ["Tenaganya bisa disalurkan ke keempat roda.", "They can drive all four wheels."], 4, (c) => ["all", "both"].includes(carFacts[c.id].drive)),
  make("japan", ["Legenda Jepang", "Legends of Japan"], ["Mobil sport Jepang yang paling dicari.", "The sports cars from Japan that everybody wants."], 5, listed("nissan-240sx-1995", "toyota-ae86", "mazda-rx7-1993", "subaru-wrx-sti-2009", "nissan-skyline-r34", "toyota-supra-1994", "honda-nsx-2003")),
  make("sixties", ["Klasik 60-an", "Sixties Classics"], ["Semua mobil buatan tahun 1960 sampai 1969.", "Every car built from 1960 to 1969."], 5, decade(1960)),
  make("eighties", ["Bintang 80-an", "Stars of the Eighties"], ["Semua mobil buatan tahun 1980 sampai 1989.", "Every car built from 1980 to 1989."], 5, decade(1980)),
  make("muscle", ["Otot Amerika", "American Muscle"], ["Mesin besar, suara berat, asli Amerika.", "Big engines, a deep sound, all American."], 6, (c) => c.class === "muscle"),
  make("gacha", gacha.name, ["Semua mobil yang hanya keluar dari gacha.", "Every car that only comes out of the gacha."], 8, (c) => eventCars.includes(c)),
  make("middle", ["Mesin di Tengah", "Engine in the Middle"], ["Mesinnya di belakang kursi, seperti mobil balap.", "The engine sits behind the seats, as in a race car."], 8, (c) => carFacts[c.id].sits === "middle"),
  make("ferrari", ["Keluarga Ferrari", "The Ferrari Family"], ["Semua mobil Ferrari di game ini.", "Every Ferrari in the game."], 10, (c) => c.id.startsWith("ferrari-")),
];
export const carSet = (id: string) => { const x = carSets.find((s) => s.id === id); if (!x) throw new Error(`Unknown set: ${id}`); return x; };

type Who = Pick<State, "known" | "sets">;
/** A car counts once it was yours, also after it was sold. */
export const setCount = (s: Pick<State, "known">, x: CarSet) => x.cars.filter((c) => s.known.includes(c.id)).length;
export const setState = (s: Who, x: CarSet): "open" | "ready" | "claimed" => (s.sets.includes(x.id) ? "claimed" : setCount(s, x) === x.cars.length ? "ready" : "open");
/** Rewards that wait to be collected. */
export const setsReady = (s: Who) => carSets.filter((x) => setState(s, x) === "ready").length;
export const setsOf = (model: string) => carSets.filter((x) => x.cars.some((c) => c.id === model));
