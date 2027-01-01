// The sports car dealers in the Sport District: 13 of them, with 40 cars in all. Two cars that a brand sells in two cities are one model.
// Some of these cars were in the game already, at the dealers of ev.ts and ice.ts. They are the same car here, and not a second one. The new ones are in `sportGas` (ice.ts) and `sportEvs` (ev.ts).
// A dealer here may sell petrol and electric cars side by side (`both`). The ids are saved, so they never change.
import { hash, isEv, sportEvs } from "./ev.ts";
import { sportGas } from "./ice.ts";
type Text = readonly [string, string];

export type SportDealer = { id: string; name: string; /** The brand on its cars. */ maker: string; city: Text; luxury: boolean; color: string; electric: boolean; both: boolean; models: string[] };
const porsche = ["ic-c-porsche-911-carrera", "ic-c-porsche-911-carrera-gts-t-hybrid", "ic-c-porsche-911-gt3", "ic-c-porsche-718-cayman", "ic-d-porsche-panamera", "ic-s-porsche-cayenne", "ic-s-porsche-macan", "ev-c-porsche-taycan", "ev-c-porsche-taycan-4s", "ev-c-porsche-taycan-gts", "ev-c-porsche-taycan-turbo", "ev-c-porsche-taycan-cross-turismo", "ev-c-porsche-macan-electric"], denza = ["ev-c-denza-z9-gt"];
export const sportDealers: SportDealer[] = ([
  ["sp-ferrari", "Ferrari Showroom & Service", "Ferrari", ["Jakarta Pusat", "Central Jakarta"], true, "#d3121d", ["ic-c-ferrari-12cilindri", "ferrari-purosangue-2022", "ic-c-ferrari-roma", "ic-x-ferrari-296-gtb", "ic-x-ferrari-sf90-stradale"]],
  ["sp-porsche-jakarta", "Porsche Centre Jakarta", "Porsche", ["Jakarta Selatan", "South Jakarta"], true, "#b5121b", porsche],
  ["sp-porsche-surabaya", "Porsche Centre Surabaya", "Porsche", ["Surabaya", "Surabaya"], true, "#3f4a55", porsche],
  ["sp-lamborghini", "Lamborghini Jakarta", "Lamborghini", ["Jakarta Selatan", "South Jakarta"], true, "#e8a80c", ["ic-x-lamborghini-revuelto", "ic-x-lamborghini-huracan", "ic-s-lamborghini-urus", "ic-s-lamborghini-urus-se"]],
  ["sp-mclaren", "McLaren Jakarta", "McLaren", ["Jakarta Selatan", "South Jakarta"], true, "#ff8000", ["ic-x-mclaren-750s", "ic-x-mclaren-gts", "ic-x-mclaren-artura"]],
  ["sp-toyota-gr", "Toyota PIK GR Garage", "Toyota", ["Jakarta Utara", "North Jakarta"], false, "#e0202f", ["ic-h-toyota-gr-yaris", "ic-c-toyota-gr-supra", "ic-c-toyota-gr86", "ic-h-toyota-gr-corolla"]],
  ["sp-bmw-m", "BMW M Eurokars Kebon Jeruk", "BMW", ["Jakarta Barat", "West Jakarta"], true, "#1c69d4", ["ic-c-bmw-m2", "ic-d-bmw-m3-competition", "ic-c-bmw-m4-competition", "ev-c-bmw-i4-m50", "ev-d-bmw-i5-m60"]],
  ["sp-mg", "MG Pondok Indah", "MG", ["Jakarta Selatan", "South Jakarta"], false, "#d0242f", ["ev-c-mg-cyberster"]],
  ["sp-maserati", "Maserati Indonesia", "Maserati", ["Jakarta Selatan", "South Jakarta"], true, "#1f3f8f", ["ev-c-maserati-granturismo-folgore"]],
  ["sp-denza-pluit", "Denza Haka Pluit", "Denza", ["Jakarta Utara", "North Jakarta"], true, "#19b3a6", denza],
  ["sp-denza-bsd", "Denza Arista BSD City", "Denza", ["Tangerang", "Tangerang"], true, "#8a63d8", denza],
  ["sp-hyundai-n", "Hyundai N BSD City", "Hyundai", ["Tangerang", "Tangerang"], false, "#5fb4e8", ["ev-h-hyundai-ioniq-5-n"]],
  ["sp-audi", "Indomobil Audi MT Haryono", "Audi", ["Jakarta Timur", "East Jakarta"], true, "#bb0a30", ["ev-c-audi-e-tron-gt", "ev-c-audi-rs-e-tron-gt"]],
] as const).map(([id, name, maker, city, luxury, color, models]) => ({ id, name, maker, city, luxury, color, electric: models.every(isEv), both: models.some(isEv) && !models.every(isEv), models: [...models] }));
/** Every car of these dealers once, in their order. */
export const sportModels = [...new Set(sportDealers.flatMap((d) => d.models))];
/** The ones that came with these dealers. Their small pictures are in public/cars/sport.webp in this order. */
export const sportNew = [...sportGas, ...sportEvs];
/** The name on the map, where there is little room. */
const signs: Record<string, string> = { "sp-porsche-jakarta": "Porsche Jakarta", "sp-porsche-surabaya": "Porsche Surabaya", "sp-toyota-gr": "Toyota GR", "sp-bmw-m": "BMW M", "sp-denza-pluit": "Denza Pluit", "sp-denza-bsd": "Denza BSD", "sp-hyundai-n": "Hyundai N" };
export const sportSign = (d: SportDealer) => signs[d.id] ?? d.maker;
const fresh = new Set(sportNew.map((c) => c.id));
/** Sold at a sports car dealer and nowhere else on the map. */
export const isSportNew = (model: string) => fresh.has(model);
/** By brand: a brand with two dealers is one shelf in the gallery. */
export const sportShelves = [...new Set(sportDealers.map((d) => d.maker))].map((maker) => { const dealers = sportDealers.filter((d) => d.maker === maker); return { maker, color: dealers[0].color, dealers, models: dealers[0].models }; });
const byId = new Map(sportDealers.map((d) => [d.id, d])), selling = new Map(sportModels.map((m) => [m, sportDealers.filter((d) => d.models.includes(m))]));
export const isSportDealer = (id: string) => byId.has(id);
export const sportDealer = (id: string) => byId.get(id)!;
export const isSport = (model: string) => selling.has(model);
/** Who sells this car here. Two dealers for a Porsche and for the Denza. */
export const sportSellers = (model: string): readonly SportDealer[] => selling.get(model) ?? [];
/** What a dealer shows today: one to three of its cars, by the date and the dealer, like the others. */
export function sportToday(dealer: string, day: string): string[] {
  const { models } = sportDealer(dealer), n = Math.min(models.length, 1 + (hash(`${day}:${dealer}`) % 3)); return models.map((id) => ({ id, at: hash(`${day}:${dealer}:${id}`) })).sort((a, b) => a.at - b.at).slice(0, n).map((x) => x.id);
}
