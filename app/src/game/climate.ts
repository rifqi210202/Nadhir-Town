// The five seasons of the year in the game. Not season.ts, which holds the events of the calendar such as Lebaran.
import type { Text } from "./i18n";

export type ClimateId = "rain" | "dry" | "autumn" | "snow" | "spring";
type Kind = "job" | "delivery" | "tour";
export type Climate = { id: ClimateId; name: Text; hello: Text; /** What pays more, and why. Without `ids` it is everything of that kind. */ pays: { kind: Kind; ids?: string[]; what: Text; why: Text } };

const DAY = 86_400_000;
/** Each season lasts `days`, then the next one comes, and after the last the first again. `more` is what the work of the season pays on top. */
export const CLIMATE = { start: Date.UTC(2026, 11, 26), days: 3, more: 0.25 };
export const climates: Climate[] = [
  { id: "rain", name: ["Musim hujan", "Rainy season"], hello: ["Jalanan basah dan penuh genangan.", "The streets are wet and full of puddles."], pays: { kind: "job", ids: ["rinse", "polish", "seats", "respray"], what: ["Cuci kilat, poles bodi, jahit jok, dan cat ulang bodi", "Quick rinse, body polish, new seat covers and full respray"], why: ["Mobil cepat kotor kena lumpur, dan joknya lembap.", "Mud gets on every car, and the seats get damp."] } },
  { id: "dry", name: ["Musim kemarau", "Dry season"], hello: ["Matahari terik dan rumput menguning.", "The sun burns and the grass turns yellow."], pays: { kind: "job", ids: ["oil", "tune", "aircon", "camper"], what: ["Ganti oli, setel mesin, servis AC, dan rakit mobil kemping", "Oil change, engine tune, air-con service and camper build"], why: ["Mesin gampang panas, dan semua orang ingin liburan.", "Engines run hot, and everybody wants a holiday."] } },
  { id: "autumn", name: ["Musim gugur", "Autumn"], hello: ["Daun berubah jingga dan berguguran.", "The leaves turn orange and fall."], pays: { kind: "delivery", what: ["Semua antar barang", "All deliveries"], why: ["Musim panen, kiriman menumpuk.", "It is harvest time, and parcels pile up."] } },
  { id: "snow", name: ["Musim salju", "Snowy season"], hello: ["Atap, pohon, dan jalan tertutup salju.", "Snow lies on the roofs, the trees and the road."], pays: { kind: "job", ids: ["tires", "panel", "brakes", "overhaul"], what: ["Rotasi ban, servis rem, ketok magic, dan turun mesin", "Tire rotation, brake service, panel repair and engine overhaul"], why: ["Jalan licin, dan mesin susah hidup.", "The road is icy, and engines will not start."] } },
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
