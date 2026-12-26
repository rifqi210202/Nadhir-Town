// The five seasons of the year in the game. Not season.ts, which holds the events of the calendar such as Lebaran.
import type { Text } from "./i18n";

export type ClimateId = "rain" | "dry" | "autumn" | "snow" | "spring";
type Kind = "job" | "delivery" | "tour";
export type Climate = { id: ClimateId; name: Text; hello: Text; /** What pays more, and why. Without `ids` it is everything of that kind. */ pays: { kind: Kind; ids?: string[]; what: Text; why: Text } };

const DAY = 86_400_000;
/** Each season lasts `days`, then the next one comes, and after the last the first again. `more` is what the work of the season pays on top. */
export const CLIMATE = { start: Date.UTC(2026, 11, 26), days: 3, more: 0.25 };
export const climates: Climate[] = [
  { id: "rain", name: ["Musim hujan", "Rainy season"], hello: ["Jalanan basah dan penuh genangan.", "The streets are wet and full of puddles."], pays: { kind: "job", ids: ["rinse", "polish"], what: ["Cuci kilat dan poles bodi", "Quick rinse and body polish"], why: ["Mobil cepat kotor kena lumpur.", "Mud gets on every car."] } },
  { id: "dry", name: ["Musim kemarau", "Dry season"], hello: ["Matahari terik dan rumput menguning.", "The sun burns and the grass turns yellow."], pays: { kind: "job", ids: ["oil", "tune"], what: ["Ganti oli dan setel mesin", "Oil change and engine tune"], why: ["Mesin gampang panas.", "Engines run hot."] } },
  { id: "autumn", name: ["Musim gugur", "Autumn"], hello: ["Daun berubah jingga dan berguguran.", "The leaves turn orange and fall."], pays: { kind: "delivery", what: ["Semua antar barang", "All deliveries"], why: ["Musim panen, kiriman menumpuk.", "It is harvest time, and parcels pile up."] } },
  { id: "snow", name: ["Musim salju", "Snowy season"], hello: ["Atap, pohon, dan jalan tertutup salju.", "Snow lies on the roofs, the trees and the road."], pays: { kind: "job", ids: ["tires", "panel"], what: ["Rotasi ban dan ketok magic", "Tire rotation and panel repair"], why: ["Jalan licin, banyak yang tergelincir.", "Cars slide on the icy road."] } },
  { id: "spring", name: ["Musim semi", "Spring"], hello: ["Pohon berbunga dan kelopaknya beterbangan.", "The trees are in bloom and petals fly around."], pays: { kind: "tour", what: ["Semua jalan-jalan", "All long trips"], why: ["Semua orang ingin melihat bunga.", "Everybody wants to see the flowers."] } },
];
export const climateOf = (id: ClimateId) => climates.find((c) => c.id === id)!;

const turnOf = (now: number) => Math.floor((now - CLIMATE.start) / (CLIMATE.days * DAY));
const at = (turn: number) => ({ climate: climates[((turn % climates.length) + climates.length) % climates.length], start: CLIMATE.start + turn * CLIMATE.days * DAY, end: CLIMATE.start + (turn + 1) * CLIMATE.days * DAY });
/** The season of now, the same for everybody. It changes at midnight UTC, like the missions. */
export const climateNow = (now: number) => at(turnOf(now));
/** All five in the order they come, the one of now first. */
export const climatesAhead = (now: number) => climates.map((_, i) => at(turnOf(now) + i));

/** Does this pay more right now? */
export const inSeason = (now: number, kind: Kind, id: string) => { const p = climateNow(now).climate.pays; return p.kind === kind && (!p.ids || p.ids.includes(id)); };
/** What it pays with the season counted in. */
export const seasonPay = (now: number, kind: Kind, id: string, coins: number) => (inSeason(now, kind, id) ? Math.round(coins * (1 + CLIMATE.more)) : coins);
