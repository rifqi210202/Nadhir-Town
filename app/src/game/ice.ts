// The petrol cars of the dealers in the Petrol District: 34 brands that sell cars with an engine in Indonesia, next to Ferrari, which has a dealer of its own in the town.
// It works like ev.ts, but a petrol car says more about itself: its engine and which wheels it drives. The ids start with "ic-", then the letter of the shape. The body follows from scripts/cars/gas.js.
// A car that the shop had already (`=` in front) is sold here too and is not made a second time.
import type { CarFacts } from "./car-facts.ts";
import type { CarModel } from "./catalog.ts";
import type { Motor } from "./motors.ts";
import { along, hash, slug, stars } from "./ev.ts";
import type { Maker } from "./ev.ts";
type Text = readonly [string, string];
/** H hatch, S SUV, M MPV, D sedan, V van, C coupe, X supercar with its engine in the middle, P pickup, K small truck. */
export type GasShape = "H" | "S" | "M" | "D" | "V" | "C" | "X" | "P" | "K";

/** A brand: name (a star is luxury), land, color. A car: shape, name, price, top speed, engine, driven wheels (f, r, a all, b by choice), paint. In an engine `t` is a turbo and `+` an electric motor that helps. */
const table = `Toyota|jp|#e0202f
H,Agya,2100,165,I3 1.2,f,#f2c21c;M,Calya,2500,160,I4 1.2,f,#b9c0c7;M,Avanza,3000,170,I4 1.5,f,#7d1f2b;=toyota-veloz-2022;S,Rush,4200,170,I4 1.5,r,#f1f3f4;S,Raize,3600,175,I3 1.0t,f,#19a7b8;M,Innova Zenix,8200,185,I4 2.0,f,#24282d;D,Camry,15500,210,I4 2.5+,f,#8c1f28;D,Corolla Altis,9800,200,I4 1.8,f,#c9ced3;S,Land Cruiser FJ,12500,165,I4 2.7,b,#b49a6c
Daihatsu|jp|#2f7de0
H,Ayla,1700,160,I3 1.0,f,#e8402c;M,Sigra,2000,158,I3 1.2,f,#e8842a;M,Xenia,2900,168,I4 1.3,f,#c9ced3;S,Terios,4100,170,I4 1.5,r,#8c1f28;H,Sirion,3100,170,I4 1.3,f,#2f7de0;S,Rocky,3500,172,I3 1.0t,f,#f2c21c
Honda|jp|#d8232f
=honda-brio-2019;=honda-mobilio-rs-2017;S,BR-V,4600,175,I4 1.5,f,#8f979e;D,Civic,10800,215,I4 1.5t,f,#f1f3f4
Suzuki|jp|#1d5fb8
H,S-Presso,1800,150,I3 1.0,f,#ff7a2f;H,Ignis,2600,165,I4 1.2,f,#3a86d8;M,Ertiga,3300,170,I4 1.5,f,#6b2430;S,XL7,3900,170,I4 1.5,f,#d9862c
Mitsubishi|jp|#c8202a
M,Xpander,4000,172,I4 1.5,f,#d8dcdf;S,Destinator,6800,180,I4 1.5t,f,#6f2a2e
Nissan|jp|#9aa7b4
S,Magnite,3400,170,I3 1.0t,f,#c33a28
Mazda|jp|#a3202c
S,CX-30,8900,200,I4 2.0,f,#a3202c;S,All New CX-5,11200,205,I4 2.5,a,#5b6b7a
Subaru|jp|#1b4fa8
S,Forester,11800,200,B4 2.5,a,#2e5a48
Hyundai|kr|#1f5fae
M,Stargazer,3400,172,I4 1.5,f,#c9ced3;M,Stargazer X,4100,172,I4 1.5,f,#7a8f5a;M,Cartenz,4300,174,I4 1.5,f,#2f5f9e;S,Creta,4700,178,I4 1.5,f,#d8dcdf;S,Venue,3300,170,I3 1.0t,f,#3f8fc9;S,Tucson,10200,190,I4 2.0,f,#3f5a52;S,Santa Fe,12800,195,I4 2.5,a,#8a7a5c;S,Palisade,17500,200,V6 3.5,a,#1f2a38;V,Staria,16500,185,V6 3.5,f,#aeb6bd
Kia|kr|#bb162b
S,Sonet,3700,175,I4 1.5,f,#d5a021;M,Carens,4800,178,I4 1.5,f,#5a7f9e;S,Seltos,5600,182,I4 1.4t,f,#e8842a;V,Carnival,16800,190,V6 3.5,f,#23282e
Wuling|cn|#e8544a
S,New Alvez,3000,170,I4 1.5,f,#d8dcdf;M,New Confero,2300,158,I4 1.5,r,#b9c0c7;M,New Confero S,2600,160,I4 1.5,r,#8c1f28;M,New Cortez,3500,172,I4 1.5t,f,#4a4f57;M,New Cortez S,4000,175,I4 1.5t,f,#22456e;V,Formo S,2200,150,I4 1.2,r,#f1f3f4
MG|uk|#d0242f
S,ZS,3800,175,I4 1.5,f,#c33a28;D,5 GT,5900,195,I4 1.5,f,#e8b81c;S,HS,7200,195,I4 1.5t,f,#2e6b4a
Chery|cn|#b51f2e
S,Tiggo Cross,3700,175,I4 1.5,f,#3f8fc9;S,Tiggo 7 Pro,6200,185,I4 1.5t,f,#8c1f28;S,Tiggo 8,7400,190,I4 1.6t,f,#c9ced3;S,Tiggo 8 Pro,8300,195,I4 2.0t,f,#2a3f63;S,Tiggo 8 Pro Max,9600,200,I4 2.0t,a,#22272d;S,C5,5000,180,I4 1.5t,f,#6f8f3f;S,Omoda 5 GT,6600,200,I4 1.6t,f,#d8dcdf
Jaecoo|cn|#1f6f63
S,J8 Ardis,13500,200,I4 2.0t,a,#3c4a46
Jetour|cn|#e0662a
S,Dashing,6000,185,I4 1.6t,f,#e0662a;S,X70 Plus,6400,185,I4 1.6t,f,#9aa4ad;S,T1,9000,180,I4 2.0t,a,#7c8a5a;S,T2,11500,180,I4 2.0t,a,#b5a27c
Geely|cn|#2456a8
S,Coolray,5700,190,I4 1.5t,f,#c8202a;S,Okavango,7900,185,I4 1.5t+,f,#4f6f8f
BAIC|cn|#b98a3a
S,BJ40 Plus,14500,170,I4 2.0t,b,#c8893a;S,X55 II,6900,190,I4 1.5t,f,#6a4a9c
DFSK|cn|#c33a28
K,Supercab,1600,130,I4 1.5,r,#f1f3f4;V,Gelora,1900,140,I4 1.5,r,#c9ced3
BMW*|de|#1c69d4
D,Seri 3,19500,235,I4 2.0t,r,#3a5f9e;D,Seri 5,25500,245,I4 2.0t,r,#4a4f57;D,218i Gran Coupe,16000,215,I3 1.5t,f,#8f979e;C,M2,33000,280,I6 3.0t,r,#1f8fd0;C,M2 CS,39000,302,I6 3.0t,r,#5c3a8a;D,M3 Competition Touring,43000,290,I6 3.0t,a,#2f7a4a
Mercedes-Benz*|de|#8f9aa5
D,A-Class Sedan,16200,215,I4 1.3t,f,#c9ced3;D,C-Class,20500,235,I4 1.5t,r,#1f2a38;D,E-Class,27000,245,I4 2.0t,r,#6d747b;S,GLC 200,23500,225,I4 2.0t,a,#8c1f28
MINI*|uk|#1f7a56
H,Cooper 3-Door,14200,225,I4 2.0t,f,#1f6b45;H,Cooper 5-Door,14800,225,I4 2.0t,f,#c8202a;H,Cooper Cabrio,17800,225,I4 2.0t,f,#3f8fc9;S,Countryman,17200,220,I4 2.0t,f,#d8c08a
Audi*|de|#bb0a30
S,Q5,21500,230,I4 2.0t,a,#5a6a78;S,Q5 Sportback,23800,230,I4 2.0t,a,#8c1f28
Volkswagen|de|#1c4f9c
S,T-Cross,7000,185,I3 1.0t,f,#e8842a;S,Tiguan,9900,200,I4 1.4t,f,#3a5a7a
Citroen|fr|#d0342c
H,C3,2400,165,I3 1.2,f,#e8402c;S,C3 Aircross,3200,172,I3 1.2t,f,#5a7f9e;S,C5 Aircross,8600,195,I4 1.6t,f,#d8dcdf;S,Basalt,3600,175,I3 1.2t,f,#b08a3c
Renault|fr|#f0b81c
H,KWID,1500,145,I3 1.0,f,#e8702a;M,Triber,2100,155,I3 1.0,f,#d5a021;S,Kiger,2800,170,I3 1.0t,f,#2f6fc0
Land Rover*|uk|#2f5a3c
S,Defender,36000,210,I6 3.0t,a,#5f7058
Porsche*|de|#b5121b
C,911 Carrera S,49000,308,B6 3.0t,r,#f2c21c;S,Cayenne,37000,248,V6 3.0t,a,#4a4f57;D,Panamera,44000,272,V6 2.9t,r,#2a4f7f
Maserati*|it|#1f3f8f
S,Grecale,33500,240,I4 2.0t,a,#2f5fae;C,GranTurismo,47500,302,V6 3.0t,a,#7f8b96;X,MCPura,63000,325,V6 3.0t,r,#d8e4ea
Bentley*|uk|#2e6b4a
S,Bentayga,60000,290,V8 4.0t,a,#2e4a3a;C,Continental GT,65000,318,V8 4.0t,a,#1f4f8f;D,Flying Spur,62000,305,V8 4.0t,a,#5b2433
Lamborghini*|it|#e8a80c
S,Urus,58000,306,V8 4.0t,a,#f2c21c;X,Huracan,64000,325,V10 5.2,r,#6fbf2f;X,Revuelto,72000,350,V12 6.5+,a,#ff7a1f
McLaren*|uk|#ff8000
X,GTS,55000,326,V8 4.0t,r,#5a6a78;X,Artura,57000,330,V6 3.0t+,r,#6b3fa0;X,750S,68000,332,V8 4.0t,r,#ff8000
Aston Martin*|uk|#00665e
C,Vantage,52000,325,V8 4.0t,r,#c6d62f;S,DBX707,56500,310,V8 4.0t,a,#8f979e;C,DB12,59500,325,V8 4.0t,r,#1f5f52
Ford|us|#1c5fc0
C,Mustang 2.3 EcoBoost Fastback,28500,250,I4 2.3t,r,#c8202a
Jeep|us|#4f6b2f
S,Compass,10400,190,I4 1.3t,f,#a83226;S,Wrangler,18500,170,I4 2.0t,b,#5f7038;P,Gladiator,21000,175,V6 3.6,b,#d9862c`;

const lands: Record<string, Text> = { jp: ["Jepang", "Japan"], kr: ["Korea Selatan", "South Korea"], cn: ["Tiongkok", "China"], uk: ["Inggris", "United Kingdom"], de: ["Jerman", "Germany"], fr: ["Prancis", "France"], it: ["Italia", "Italy"], us: ["Amerika Serikat", "United States"] };
/** MG is an English name that is owned in China now, and the electric dealer says the same. */
const MG: Text = ["Inggris, sekarang milik Tiongkok", "United Kingdom, now owned in China"];
export const gasShapes: Record<GasShape, Text> = { H: ["Hatchback", "Hatchback"], S: ["SUV", "SUV"], M: ["MPV", "MPV"], D: ["Sedan", "Sedan"], V: ["Van", "Van"], C: ["Coupe sport", "Sports coupe"], X: ["Supercar", "Supercar"], P: ["Pikap kabin ganda", "Double-cab pickup"], K: ["Pikap niaga", "Small truck"] };

/** What stands in front of the name of a brand in the id of its petrol dealer, so that Wuling has two: `wuling` for its electric cars and this one. */
const GAS = "ic-";
export type GasBrand = { id: string; name: string; luxury: boolean; from: Text; color: string; /** Also the cars that the shop had already. */ models: string[] };
export type GasEngine = { kind: "I" | "V" | "B"; cylinders: number; liters: number; turbo: boolean; hybrid: boolean };
export type GasModel = CarModel & { brand: string; shape: GasShape; motor: GasEngine; drive: "front" | "rear" | "all" | "both"; /** Only on the cars of the sports car dealers: who made it, and where its engine sits. */ maker?: Maker; sits?: CarFacts["sits"] };
export const gasCars: GasModel[] = [];
const drives = { f: "front", r: "rear", a: "all", b: "both" } as const, lines = table.split("\n");
export const gasBrands: GasBrand[] = lines.filter((_, i) => i % 2 === 0).map((head, n) => {
  const [title, land, color] = head.split("|"), luxury = title.endsWith("*"), name = title.replace("*", ""), id = GAS + slug(name);
  const models = lines[n * 2 + 1].split(";").map((row) => {
    if (row[0] === "=") return row.slice(1);
    const [letter, own, cost, top, engine, wheels, paint] = row.split(","), shape = letter as GasShape, full = own.includes(name) ? own : `${name} ${own}`, price = +cost, key = `${GAS}${letter.toLowerCase()}-${slug(own.startsWith("New ") || own.startsWith("All New ") ? own : full).replace(/^(all-new|new)-/, `${slug(name)}-`)}`, m = /^([IVB])(\d+) ([\d.]+)(t?)(\+?)$/.exec(engine)!;
    gasCars.push({ id: key, name: full, year: 2026, class: name === "Ford" ? "muscle" : shape === "C" || shape === "X" ? "sport" : "street", rarity: stars(price), price, level: along(price, 1), power: along(price, 2), top: +top, tank: 24 + (hash(key) % 25), paint, brand: id, shape, motor: { kind: m[1] as "I", cylinders: +m[2], liters: +m[3], turbo: !!m[4], hybrid: !!m[5] }, drive: drives[wheels as "f"] }); return key;
  });
  return { id, name, luxury, from: name === "MG" ? MG : lands[land], color, models };
});
/** The petrol and hybrid cars that only the dealers in the Sport District have, see sport.ts. They stay out of `gasCars`, so nothing that was drawn from that list changes.
 * Shape, name, year, price, top speed, engine, driven wheels, where the engine sits (f, m, r), paint, the real power in horsepower, and the dealer. */
const sportTable = `C,Ferrari 12Cilindri,2024,70000,340,V12 6.5,r,f,#d3121d,830,sp-ferrari
C,Ferrari Roma,2020,51000,320,V8 3.9t,r,f,#8d979f,620,sp-ferrari
X,Ferrari 296 GTB,2022,62500,330,V6 3.0t+,r,m,#f2c21c,830,sp-ferrari
X,Ferrari SF90 Stradale,2020,71500,340,V8 4.0t+,a,m,#b70f18,1000,sp-ferrari
C,Porsche 911 Carrera,2024,42500,294,B6 3.0t,r,r,#2f6fc0,394,sp-porsche-jakarta
C,Porsche 911 Carrera GTS T-Hybrid,2024,54500,312,B6 3.6t+,r,r,#e8531f,541,sp-porsche-jakarta
C,Porsche 911 GT3,2021,60500,318,B6 4.0,r,r,#6fc3e8,510,sp-porsche-jakarta
C,Porsche 718 Cayman,2016,26500,275,B4 2.0t,r,m,#3fae5a,300,sp-porsche-jakarta
S,Porsche Macan,2014,22500,232,I4 2.0t,a,f,#a3262c,265,sp-porsche-jakarta
S,Lamborghini Urus SE,2024,65500,312,V8 4.0t+,a,f,#e8641a,800,sp-lamborghini
H,Toyota GR Yaris,2020,13500,230,I3 1.6t,a,f,#f1f3f4,304,sp-toyota-gr
C,Toyota GR Supra,2019,24500,250,I6 3.0t,r,f,#f2c21c,387,sp-toyota-gr
C,Toyota GR86,2021,12500,226,B4 2.4,r,f,#d8232f,235,sp-toyota-gr
H,Toyota GR Corolla,2022,15000,230,I3 1.6t,a,f,#4a5058,304,sp-toyota-gr
D,BMW M3 Competition,2021,40500,290,I6 3.0t,r,f,#3d8f4a,510,sp-bmw-m
C,BMW M4 Competition,2021,41500,290,I6 3.0t,r,f,#f0c818,510,sp-bmw-m`;
const sportMakers: Record<string, string> = { Ferrari: "it", Porsche: "de", Lamborghini: "it", Toyota: "jp", BMW: "de" };
export const sportGas: GasModel[] = sportTable.split("\n").map((row) => {
  const [letter, name, year, cost, top, engine, wheels, sits, paint, real, dealer] = row.split(","), shape = letter as GasShape, price = +cost, id = `${GAS}${letter.toLowerCase()}-${slug(name)}`, m = /^([IVB])(\d+) ([\d.]+)(t?)(\+?)$/.exec(engine)!, brand = name.split(" ")[0];
  return { id, name, year: +year, class: shape === "S" ? "street" : "sport", rarity: stars(price), price, level: along(price, 1), power: along(price, 2), top: +top, tank: 24 + (hash(id) % 25), paint, brand: dealer, shape, motor: { kind: m[1] as "I", cylinders: +m[2], liters: +m[3], turbo: !!m[4], hybrid: !!m[5] }, drive: drives[wheels as "f"], maker: { name: brand, from: lands[sportMakers[brand]], real: +real }, sits: ({ f: "front", m: "middle", r: "rear" } as const)[sits as "f"] };
});
const byId = new Map([...gasCars, ...sportGas].map((c) => [c.id, c])), dealers = new Map(gasBrands.map((b) => [b.id, b])), sellers = new Map([...sportGas.map((c) => [c.id, c.brand] as const), ...gasBrands.flatMap((b) => b.models.map((m) => [m, b.id] as const))]);
export const isGas = (model: string) => model.startsWith(GAS);
export const gasModel = (id: string) => byId.get(id);
export const isGasDealer = (id: string) => dealers.has(id);
export const gasBrand = (id: string) => dealers.get(id)!;
/** The petrol dealer that sells this car, a few cars of the shop included. */
/** The cars of the shop that a dealer sells too, with the engines they really have. */
const shared: Record<string, GasEngine> = { "toyota-veloz-2022": { kind: "I", cylinders: 4, liters: 1.5, turbo: false, hybrid: false }, "honda-brio-2019": { kind: "I", cylinders: 4, liters: 1.2, turbo: false, hybrid: false }, "honda-mobilio-rs-2017": { kind: "I", cylinders: 4, liters: 1.5, turbo: false, hybrid: false } };
/** The engine on the card of a car, for every car of a petrol dealer. */
export const engineOf = (id: string): GasEngine | undefined => byId.get(id)?.motor ?? shared[id];
export const gasSeller = (model: string) => sellers.get(model);
/** The brand of a dealer without the mark of petrol, which is also the name of its booth at the motor show. */
export const plainBrand = (dealer: string) => (dealer.startsWith(GAS) ? dealer.slice(GAS.length) : dealer);

/** What a dealer shows today: one to three of its cars, by the date and the brand, like the electric ones. */
export function gasToday(brand: string, day: string): string[] {
  const { models } = gasBrand(brand), n = Math.min(models.length, 1 + (hash(`${day}:${brand}`) % 3)); return models.map((id) => ({ id, at: hash(`${day}:${id}`) })).sort((a, b) => a.at - b.at).slice(0, n).map((x) => x.id);
}
/** How its engine sounds and pulls: small engines turn faster, big ones have a deeper pipe. */
export const gasMotor = (id: string): Motor | undefined => {
  const m = byId.get(id); if (!m) return; const { kind, cylinders: c, liters: l, turbo } = m.motor, each = l / c, h = hash(`motor:${id}`);
  return { cylinders: c, red: Math.round((7300 - each * 2600 - (turbo ? 300 : 0) + (m.shape === "X" ? 1500 : m.shape === "C" ? 700 : 0)) / 50) * 50, pipe: Math.round(330 - Math.min(5.2, l) * 34 + (h % 24)), rough: (c === 3 ? 0.24 : kind === "B" ? 0.3 : kind === "V" && c === 8 ? 0.28 : 0.11) + (h % 5) / 100, ...(kind === "B" ? { kind: "boxer" as const } : c === 8 ? { kind: "v8" as const } : {}), ...(turbo && { turbo: true as const }) };
};
/** What the collection tells about it. Only what follows from the table. */
export function gasFacts(m: GasModel): CarFacts {
  const { kind, cylinders: c, liters: l, turbo, hybrid } = m.motor, b = m.maker ?? gasBrand(m.brand), size = l.toFixed(1), name = kind === "V" ? [`V${c}`, `V${c}`] : kind === "B" ? [`${c} silinder boxer`, `Flat-${c}`] : [`${c} silinder`, `${{ 3: "Three", 4: "Four", 6: "Six" }[c]} cylinders`], more = [`${turbo ? ", turbo" : ""}${hybrid ? ", dibantu motor listrik" : ""}`, `${turbo ? ", turbo" : ""}${hybrid ? ", helped by an electric motor" : ""}`];
  const by: Record<GasModel["drive"], Text> = { front: ["roda depannya", "its front wheels"], rear: ["roda belakangnya", "its rear wheels"], all: ["keempat rodanya", "all four wheels"], both: ["roda belakang, atau keempatnya saat jalannya berat", "its rear wheels, or all four when the going is rough"] }, kindOf = gasShapes[m.shape];
  return { from: b.from, engine: [`${name[0]}, ${size.replace(".", ",")} liter${more[0]}`, `${name[1]}, ${size} liters${more[1]}`], sits: m.sits ?? (m.shape === "X" ? "middle" : m.name.includes("911") ? "rear" : "front"), drive: m.drive, story: [`${kindOf[0]} bensin dari ${b.name}. Mesinnya menggerakkan ${by[m.drive][0]}.${m.maker ? ` Tenaga aslinya sekitar ${m.maker.real} HP.` : ""} Bentuk gembulnya versi game ini.`, `A petrol ${kindOf[1] === "SUV" || kindOf[1] === "MPV" ? kindOf[1] : kindOf[1].toLowerCase()} by ${b.name}. The engine drives ${by[m.drive][1]}.${m.maker ? ` The real one has about ${m.maker.real} HP.` : ""} The chubby body is our own take on it.`] };
}
