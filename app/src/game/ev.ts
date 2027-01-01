// The electric cars: 36 brands from one table, each with its own dealer in the EV District. Nothing here is written per car.
// The letter is the shape: H hatch, S SUV, M MPV, D sedan, V van, B bus or truck, C coupe. A star behind a brand is luxury. The body is made from that letter in scripts/cars/ev.js.
import type { CarModel, Rarity } from "./catalog.ts";
import type { CarFacts } from "./car-facts.ts";
type Text = readonly [string, string];
export type Shape = "H" | "S" | "M" | "D" | "V" | "B" | "C";

const table = `BYD|cn|H:Atto 1,Dolphin;S:Atto 3,Sealion 7;M:M6;D:Seal
Denza*|cn|M:Denza D9 (Standard,AWD)
Seres|cn|H:Seres E1 (B-Type,L-Type)
Wuling|cn|H:Air ev,Aira EV,Binguo EV,Cloud EV;M:Darion EV;S:Eksion EV
Hyundai|kr|H:Ioniq 5;D:Ioniq 6;S:Ioniq 9,Kona Electric;V:Staria Electric
AION|cn|S:AION Y Plus,AION V,AION i60;H:AION UT;C:Hyptec HT
VinFast|vn|S:VF 3,VF 5,VF e34,VF 6,VF 7;D:Limo Green;M:VF MPV 7
XPENG|cn|C:G6;M:X9;D:P7
Leapmotor|cn|S:B10,C10
Zeekr*|cn|S:Zeekr X;M:Zeekr 009
Neta|cn|S:Neta V-II,Neta X
Smart|eu|S:Smart #1;C:Smart #3
iCAUR|cn|S:iCAUR V23 (2WD,iWD)
Lepas|cn|S:Lepas E4,Lepas E6
Aletra|id|M:Aletra L8 EV (Short,Long Range)
Polytron|id|S:Polytron G3 (G3,G3+)
MAB|id|B:MAB Niaga EV (Medium Bus,Box EV)
Kia|kr|C:EV6;S:EV9;M:Carens EV
Chery|cn|C:Chery E5;S:Chery J6;H:Chery Q
JAECOO|cn|S:JAECOO J5 EV,J6
MG|uk|H:MG 4 EV;S:MG ZS EV,MG S5 EV;C:MG Cyberster
Geely|cn|H:Geely EX2;S:Geely EX5
Changan|cn|H:Lumin;S:Deepal S05,Nevo Q05;C:Deepal S07
BAIC|cn|S:BAIC T1 (Standard,Pro)
Citroen|fr|H:e-C3 (Standard,Two-Tone)
Nissan|jp|H:Leaf;C:Ariya
Suzuki|jp|S:e Vitara (2WD,AllGrip)
Mazda|jp|D:Mazda 6e (Standard,Takumi)
Lexus*|jp|S:UX 300e,RZ;D:ES 350e
BMW*|de|S:iX1,iX3;C:i4;D:i5,i7
Mercedes-Benz*|de|S:EQA,EQB,G 580 Electric;D:EQE,EQS
Porsche*|de|C:Taycan,Macan Electric
Audi*|de|S:Q4 e-tron,Q6 e-tron;C:e-tron GT
Volvo*|se|S:EX30,EX40;C:C40
Maxus|cn|M:Mifa 7,Mifa 9
DFSK|cn|V:Gelora E (Blind Van,Minibus)`;

const lands: Record<string, Text> = { cn: ["Tiongkok", "China"], kr: ["Korea Selatan", "South Korea"], vn: ["Vietnam", "Vietnam"], eu: ["Jerman dan Tiongkok", "Germany and China"], id: ["Indonesia", "Indonesia"], uk: ["Inggris, sekarang milik Tiongkok", "United Kingdom, now owned in China"], fr: ["Prancis", "France"], jp: ["Jepang", "Japan"], de: ["Jerman", "Germany"], se: ["Swedia", "Sweden"], it: ["Italia", "Italy"] };
export const shapeNames: Record<Shape, Text> = { H: ["Hatchback", "Hatchback"], S: ["SUV", "SUV"], M: ["MPV", "MPV"], D: ["Sedan", "Sedan"], V: ["Van", "Van"], B: ["Bus dan truk", "Bus and truck"], C: ["Coupe sport", "Sports coupe"] };
/** What the cheapest and the dearest of a shape cost, and their top speed. Luxury costs more, so it opens later too. */
const tiers: Record<Shape, { price: [number, number]; top: [number, number] }> = { H: { price: [3000, 9500], top: [120, 165] }, S: { price: [10000, 24000], top: [150, 195] }, M: { price: [10000, 24000], top: [145, 185] }, D: { price: [12000, 24000], top: [175, 230] }, V: { price: [10000, 20000], top: [120, 165] }, B: { price: [14000, 24000], top: [90, 110] }, C: { price: [26000, 46000], top: [200, 260] } };
const LUXURY = 1.4, paints = ["#f1f3f4", "#2f7de0", "#19b3a6", "#e8402c", "#7cc84a", "#9aa7b4", "#ffc823", "#26303a", "#8a63d8", "#ff8a3c", "#1d5b8f", "#e98bb5"];
/** The same number for the same words, on every device. */
export const hash = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ (h >>> 13)) >>> 0; };
export const slug = (text: string) => text.toLowerCase().replaceAll("+", " plus").replaceAll("#", "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Along the prices of the cars that were there first: what opens at which level, and how strong it is. */
const steps: [price: number, level: number, power: number][] = [[900, 1, 150], [3000, 2, 225], [5200, 4, 290], [8500, 5, 345], [11000, 6, 380], [14000, 7, 410], [19000, 8, 465], [24000, 9, 500], [32000, 11, 545], [40000, 13, 575], [54000, 14, 610], [72000, 16, 650]];
export const along = (price: number, k: 1 | 2) => { const i = Math.max(1, steps.findIndex((s) => s[0] >= price)), [a, b] = [steps[i - 1], steps[i]]; return Math.round(a[k] + ((b[k] - a[k]) * (price - a[0])) / (b[0] - a[0])); };
export const stars = (price: number): Rarity => (price < 5000 ? "common" : price < 10500 ? "uncommon" : price < 21000 ? "rare" : price < 38000 ? "epic" : "legendary");

export type Brand = { id: string; name: string; luxury: boolean; from: Text; /** The color of its showroom. */ color: string; models: string[] };
/** Who built a car of a sports car dealer, and the real power in horsepower. */
export type Maker = { name: string; from: Text; real: number };
export type EvModel = CarModel & { isElectric: true; brand: string; shape: Shape; /** Only on the cars of the sports car dealers. */ maker?: Maker };
export const evCars: EvModel[] = [];
export const brands: Brand[] = table.split("\n").map((line, n) => {
  const [title, land, list] = line.split("|"), luxury = title.endsWith("*"), name = title.replace("*", ""), id = slug(name), models: string[] = [];
  for (const part of list.split(";")) {
    const shape = part[0] as Shape, names = part.slice(2).split(/,(?![^(]*\))/), tier = tiers[shape], start = (hash(name + shape) % 100) / 100 * 0.35;
    names.forEach((x, i) => {
      const m = /^(.*?) \((.*)\)$/.exec(x), base = m ? m[1] : x, kinds = m ? m[2].split(",") : [""];
      kinds.forEach((kind, j) => {
        // "Polytron G3 (G3,G3+)": the variant already says the model.
        const last = base.split(" ").at(-1)!, own = kind.startsWith(last) ? [...base.split(" ").slice(0, -1), kind].join(" ") : `${base} ${kind}`.trim(), full = own.toLowerCase().startsWith(name.toLowerCase()) ? own : `${name} ${own}`;
        const at = Math.min(1, start + (names.length > 1 ? (i / (names.length - 1)) * 0.55 : 0.2) + j * 0.1), price = Math.round(((tier.price[0] + (tier.price[1] - tier.price[0]) * at) * (luxury ? LUXURY : 1)) / 100) * 100, key = `ev-${shape.toLowerCase()}-${slug(full)}`;
        evCars.push({ id: key, name: full, year: 2026, class: shape === "C" ? "sport" : "street", rarity: stars(price), price, level: along(price, 1), power: along(price, 2), top: Math.round(tier.top[0] + (tier.top[1] - tier.top[0]) * at), tank: 24 + (hash(key) % 25), paint: paints[(hash(name) + models.length * 5) % paints.length], isElectric: true, brand: id, shape }); models.push(key);
      });
    });
  }
  return { id, name, luxury, from: lands[land], color: ["#35a5e0", "#ff8a3c", "#7cc84a", "#e8544a", "#8a63d8", "#19b3a6", "#ffc23d", "#ff8fb8"][((n % 6) * 3 + Math.floor(n / 6)) % 8], models };
});
/** The small pictures in public/cars/ev.webp, written by scripts/cars/ev-sheet.mjs in the order of `evCars`. */
export const EV_SHEET = { cols: 11, w: 256, h: 224 };
/** The electric cars that only the dealers in the Sport District have, see sport.ts. They stay out of `evCars`, so nothing that was drawn from that list changes. Shape, name, year, price, top speed, paint, land, the real power in horsepower, and the dealer. */
export const sportEvs: EvModel[] = `C,Porsche Taycan 4S,2024,48500,250,#7fa8c9,de,598,sp-porsche-jakarta
C,Porsche Taycan GTS,2021,53000,250,#c8202a,de,700,sp-porsche-jakarta
C,Porsche Taycan Turbo,2024,62000,260,#f1f3f4,de,884,sp-porsche-jakarta
C,Porsche Taycan Cross Turismo,2021,57500,250,#7a8f78,de,884,sp-porsche-jakarta
C,BMW i4 M50,2021,55000,235,#e8641a,de,544,sp-bmw-m
D,BMW i5 M60,2023,36500,230,#22456e,de,601,sp-bmw-m
C,Maserati GranTurismo Folgore,2023,59000,325,#b8734a,it,761,sp-maserati
C,Denza Z9 GT,2024,44000,240,#6b4fa0,cn,1156,sp-denza-pluit
H,Hyundai Ioniq 5 N,2023,27000,260,#8fc7e8,kr,650,sp-hyundai-n
C,Audi RS e-tron GT,2021,63500,250,#3f7a4a,de,856,sp-audi`.split("\n").map((row) => {
  const [letter, name, year, cost, top, paint, land, real, brand] = row.split(","), price = +cost, id = `ev-${letter.toLowerCase()}-${slug(name)}`; return { id, name, year: +year, class: "sport", rarity: stars(price), price, level: along(price, 1), power: along(price, 2), top: +top, tank: 24 + (hash(id) % 25), paint, isElectric: true, brand, shape: letter as Shape, maker: { name: name.split(" ")[0], from: lands[land], real: +real } };
});
const byId = new Map([...evCars, ...sportEvs].map((c) => [c.id, c]));
export const isEv = (model: string) => model.startsWith("ev-");
export const evModel = (id: string) => byId.get(id);
export const brandOf = (id: string) => brands.find((b) => b.id === id)!;

/** What a dealer shows today: one to three of its cars. It follows from the date and the brand, so everybody sees the same and nobody can pick it. */
export function evToday(brand: string, day: string): string[] {
  const { models } = brandOf(brand), seed = hash(`${day}:${brand}`), n = Math.min(models.length, 1 + (seed % 3));
  return models.map((id) => ({ id, at: hash(`${day}:${id}`) })).sort((a, b) => a.at - b.at).slice(0, n).map((x) => x.id).sort((a, b) => byId.get(a)!.price - byId.get(b)!.price);
}
/** What the collection tells about it. Only what follows from the table. */
export function evFacts(m: EvModel): CarFacts {
  const b = m.maker ?? brandOf(m.brand), all = !!m.maker || /AWD|iWD|AllGrip/.test(m.name) || m.shape === "C";
  return { from: b.from, engine: ["Motor listrik", "Electric motor"], sits: "front", drive: all ? "all" : m.shape === "D" || m.shape === "V" || m.shape === "B" ? "rear" : "front", story: [`Mobil listrik dari ${b.name}, bentuknya ${shapeNames[m.shape][0]}. Tidak ada asap dan suaranya halus.${m.maker ? ` Tenaga aslinya sekitar ${m.maker.real} HP.` : ""} Bentuk gembulnya versi game ini.`, `An electric car by ${b.name}, shaped as a ${shapeNames[m.shape][1]}. No smoke, and hardly a sound.${m.maker ? ` The real one has about ${m.maker.real} HP.` : ""} The chubby body is our own take on it.`] };
}
