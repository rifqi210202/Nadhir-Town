// Everything the staff would edit: prices, times, levels. Our own balance, not the original's tables.
type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN;

import { evCars, hash, isEv, sportEvs } from "./ev.ts";
import { gasCars, sportGas } from "./ice.ts";
export type CarClass = "street" | "classic" | "muscle" | "sport";
/** How special a car is. Only for show: it changes no price and no race. */
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
export const rarities: { id: Rarity; name: Text }[] = [
  { id: "common", name: ["Common", "Common"] }, { id: "uncommon", name: ["Uncommon", "Uncommon"] }, { id: "rare", name: ["Rare", "Rare"] }, { id: "epic", name: ["Epic", "Epic"] }, { id: "legendary", name: ["Legendary", "Legendary"] },
];
export type CarModel = { /** Runs on electricity, see ev.ts. */ isElectric?: true; id: string; name: string; year: number; class: CarClass; rarity: Rarity; price: number; level: number; power: number; /** How much fuel fits. Every model has its own size, from small city cars to big sports cars, and all can make the longest drive. */ tank: number; /** Top speed in km/h, close to what the real car did. Only for the speedometer: `power` decides a race. */ top: number; paint: string };
export const cars: CarModel[] = [
  { id: "vw-beetle-1967", name: "Volkswagen Beetle", year: 1967, class: "classic", rarity: "common", price: 900, level: 1, power: 150, top: 130, tank: 11, paint: "#a9d8c0" },
  { id: "mini-cooper-1965", name: "Mini Cooper", year: 1965, class: "classic", rarity: "common", price: 1200, level: 1, power: 180, top: 145, tank: 9, paint: "#a63a2b" },
  { id: "toyota-kijang-1992", name: "Toyota Kijang", year: 1992, class: "street", rarity: "common", price: 1500, level: 1, power: 190, top: 140, tank: 15, paint: "#2f5d43" },
  { id: "vw-kombi-1965", name: "Volkswagen Kombi", year: 1965, class: "classic", rarity: "common", price: 1900, level: 2, power: 165, top: 105, tank: 13, paint: "#2b8c8a" },
  { id: "honda-brio-2019", name: "Honda Brio", year: 2019, class: "street", rarity: "common", price: 2200, level: 2, power: 205, top: 165, tank: 10, paint: "#e8a317" },
  { id: "fiat-500-1957", name: "Fiat 500", year: 1957, class: "classic", rarity: "common", price: 2400, level: 3, power: 215, top: 95, tank: 8, paint: "#8fc9d9" },
  { id: "toyota-hilux-1988", name: "Toyota Hilux", year: 1988, class: "street", rarity: "common", price: 2600, level: 2, power: 210, top: 150, tank: 17, paint: "#e8a317" },
  { id: "honda-mobilio-rs-2017", name: "Honda Mobilio RS", year: 2017, class: "street", rarity: "common", price: 2900, level: 2, power: 220, top: 170, tank: 47, paint: "#f4f5f4" },
  { id: "toyota-veloz-2022", name: "Toyota Veloz", year: 2022, class: "street", rarity: "uncommon", price: 3200, level: 2, power: 230, top: 175, tank: 14, paint: "#f1f2f2" },
  { id: "suzuki-jimny-2018", name: "Suzuki Jimny", year: 2018, class: "street", rarity: "uncommon", price: 4000, level: 3, power: 245, top: 155, tank: 12, paint: "#cfd63a" },
  { id: "toyota-ae86", name: "Toyota Corolla AE86", year: 1985, class: "sport", rarity: "uncommon", price: 5200, level: 4, power: 290, top: 195, tank: 16, paint: "#f4f2ea" },
  { id: "bmw-m3-e30", name: "BMW M3 E30", year: 1988, class: "sport", rarity: "uncommon", price: 8500, level: 5, power: 345, top: 235, tank: 18, paint: "#c33a28" },
  { id: "honda-cr-v-2026", name: "Honda CR-V", year: 2026, class: "street", rarity: "uncommon", price: 10500, level: 6, power: 370, top: 188, tank: 48, paint: "#3d5a8a" },
  { id: "toyota-fortuner-2016", name: "Toyota Fortuner", year: 2016, class: "street", rarity: "rare", price: 11000, level: 6, power: 380, top: 180, tank: 24, paint: "#f1f2f2" },
  { id: "toyota-fortuner-2026", name: "Toyota Fortuner GR", year: 2026, class: "street", rarity: "rare", price: 13000, level: 7, power: 395, top: 183, tank: 50, paint: "#f3f4f4" },
  { id: "ford-mustang-1967", name: "Ford Mustang", year: 1967, class: "muscle", rarity: "rare", price: 14000, level: 7, power: 410, top: 190, tank: 19, paint: "#2f5d43" },
  { id: "mazda-rx7-1993", name: "Mazda RX-7", year: 1993, class: "sport", rarity: "rare", price: 17500, level: 8, power: 450, top: 250, tank: 23, paint: "#c8202a" },
  { id: "dodge-charger-1969", name: "Dodge Charger", year: 1969, class: "muscle", rarity: "rare", price: 19000, level: 8, power: 465, top: 215, tank: 22, paint: "#d9601a" },
  { id: "porsche-911-1973", name: "Porsche 911", year: 1973, class: "classic", rarity: "epic", price: 22000, level: 9, power: 485, top: 230, tank: 25, paint: "#3f9a35" },
  { id: "toyota-alphard-2026", name: "Toyota Alphard", year: 2026, class: "street", rarity: "epic", price: 24000, level: 9, power: 500, top: 178, tank: 49, paint: "#212429" },
  { id: "nissan-skyline-r34", name: "Nissan Skyline GT-R R34", year: 1999, class: "sport", rarity: "epic", price: 26000, level: 10, power: 520, top: 265, tank: 20, paint: "#2456a8" },
  { id: "toyota-supra-1994", name: "Toyota Supra", year: 1994, class: "sport", rarity: "epic", price: 32000, level: 11, power: 545, top: 280, tank: 21, paint: "#e8742a" },
  { id: "ferrari-f40-1987", name: "Ferrari F40", year: 1987, class: "sport", rarity: "legendary", price: 40000, level: 13, power: 575, top: 320, tank: 26, paint: "#d3202a" },
  { id: "lamborghini-countach-1985", name: "Lamborghini Countach", year: 1985, class: "sport", rarity: "legendary", price: 48000, level: 14, power: 600, top: 295, tank: 27, paint: "#c8202a" },
];
/** Cars that no shop sells: they only come out of the gacha (gacha.ts). They are kept apart, so the shop, the market and the roads of the story stay as they were. */
export const eventCars: CarModel[] = [
  { id: "ford-focus-2000", name: "Ford Focus", year: 2000, class: "street", rarity: "common", price: 2500, level: 2, power: 220, top: 185, tank: 28, paint: "#3f8fdc" },
  { id: "nissan-240sx-1995", name: "Nissan 240SX", year: 1995, class: "sport", rarity: "common", price: 3000, level: 3, power: 240, top: 205, tank: 30, paint: "#1f9a94" },
  { id: "bmw-540i-2001", name: "BMW 540i", year: 2001, class: "street", rarity: "uncommon", price: 6500, level: 4, power: 315, top: 245, tank: 33, paint: "#e3b51c" },
  { id: "buick-grand-national-1987", name: "Buick Grand National", year: 1987, class: "muscle", rarity: "uncommon", price: 9000, level: 5, power: 355, top: 200, tank: 31, paint: "#24272c" },
  { id: "subaru-wrx-sti-2009", name: "Subaru WRX STI", year: 2009, class: "sport", rarity: "rare", price: 12500, level: 6, power: 395, top: 255, tank: 29, paint: "#1f4fb0" },
  { id: "plymouth-road-runner-1970", name: "Plymouth Road Runner", year: 1970, class: "muscle", rarity: "rare", price: 15500, level: 7, power: 430, top: 210, tank: 34, paint: "#9aa1a8" },
  { id: "ford-gran-torino-1972", name: "Ford Gran Torino Sport", year: 1972, class: "muscle", rarity: "epic", price: 22500, level: 9, power: 490, top: 198, tank: 37, paint: "#2c7a45" },
  { id: "chevrolet-chevelle-1970", name: "Chevrolet Chevelle SS", year: 1970, class: "muscle", rarity: "epic", price: 29000, level: 10, power: 535, top: 220, tank: 36, paint: "#c3272b" },
  { id: "honda-nsx-2003", name: "Honda NSX", year: 2003, class: "sport", rarity: "legendary", price: 42000, level: 13, power: 585, top: 275, tank: 32, paint: "#f07c1c" },
  { id: "dodge-charger-1970", name: "Dodge Charger R/T", year: 1970, class: "muscle", rarity: "legendary", price: 47000, level: 14, power: 595, top: 225, tank: 35, paint: "#1b1d21" },
];
/** Sold by the Ferrari dealer only, by price. Which five are there this week is in dealer.ts. */
export const dealerCars: CarModel[] = [
  { id: "ferrari-308-1975", name: "Ferrari 308 GTB", year: 1975, class: "classic", rarity: "epic", price: 25000, level: 9, power: 505, top: 252, tank: 38, paint: "#d8432b" },
  { id: "ferrari-f355-1994", name: "Ferrari F355", year: 1994, class: "sport", rarity: "epic", price: 31000, level: 10, power: 542, top: 293, tank: 39, paint: "#f7c81a" },
  { id: "ferrari-daytona-1968", name: "Ferrari 365 GTB/4 Daytona", year: 1968, class: "classic", rarity: "epic", price: 35000, level: 11, power: 555, top: 278, tank: 45, paint: "#274a9c" },
  { id: "ferrari-testarossa-1984", name: "Ferrari Testarossa", year: 1984, class: "sport", rarity: "epic", price: 39000, level: 12, power: 570, top: 290, tank: 43, paint: "#f2f1ec" },
  { id: "ferrari-purosangue-2022", name: "Ferrari Purosangue", year: 2022, class: "sport", rarity: "legendary", price: 46000, level: 13, power: 592, top: 310, tank: 41, paint: "#7c1a2b" },
  { id: "ferrari-458-2009", name: "Ferrari 458 Italia", year: 2009, class: "sport", rarity: "legendary", price: 54000, level: 14, power: 610, top: 325, tank: 40, paint: "#d3121d" },
  { id: "ferrari-250-gto-1962", name: "Ferrari 250 GTO", year: 1962, class: "classic", rarity: "legendary", price: 62000, level: 15, power: 625, top: 282, tank: 46, paint: "#b3141b" },
  { id: "ferrari-enzo-2002", name: "Ferrari Enzo", year: 2002, class: "sport", rarity: "legendary", price: 72000, level: 16, power: 650, top: 350, tank: 44, paint: "#c9141c" },
  { id: "ferrari-laferrari-2013", name: "Ferrari LaFerrari", year: 2013, class: "sport", rarity: "legendary", price: 85000, level: 17, power: 680, top: 352, tank: 42, paint: "#e8b90f" },
];
/** Every car there is, except the electric ones: those have their own list in ev.ts, so the quiz, the sets and the races stay as they were. */
export const allCars: CarModel[] = [...cars, ...eventCars, ...dealerCars];
export const STARTER_CAR = "toyota-veloz-2022";
export const CAR_SIZE = { w: 3, d: 2 };

export type Job = { id: string; name: Text; ms: number; cost: number; coins: number; xp: number; level: number };
export const jobs: Job[] = [
  { id: "rinse", name: ["Cuci kilat", "Quick rinse"], ms: MIN, cost: 10, coins: 35, xp: 8, level: 1 },
  { id: "oil", name: ["Ganti oli", "Oil change"], ms: 5 * MIN, cost: 20, coins: 80, xp: 15, level: 1 },
  { id: "tires", name: ["Rotasi ban", "Tire rotation"], ms: 15 * MIN, cost: 40, coins: 190, xp: 28, level: 2 },
  { id: "brakes", name: ["Servis rem", "Brake service"], ms: 30 * MIN, cost: 60, coins: 300, xp: 42, level: 4 },
  { id: "polish", name: ["Poles bodi", "Body polish"], ms: HOUR, cost: 90, coins: 480, xp: 65, level: 3 },
  { id: "aircon", name: ["Servis AC", "Air-con service"], ms: 2 * HOUR, cost: 140, coins: 780, xp: 100, level: 6 },
  { id: "tune", name: ["Setel mesin", "Engine tune"], ms: 4 * HOUR, cost: 200, coins: 1200, xp: 150, level: 5 },
  { id: "seats", name: ["Jahit jok", "New seat covers"], ms: 6 * HOUR, cost: 280, coins: 1720, xp: 205, level: 8 },
  { id: "panel", name: ["Ketok magic", "Panel repair"], ms: 8 * HOUR, cost: 350, coins: 2200, xp: 260, level: 7 },
  { id: "respray", name: ["Cat ulang bodi", "Full respray"], ms: 12 * HOUR, cost: 500, coins: 3100, xp: 370, level: 10 },
  { id: "camper", name: ["Rakit mobil kemping", "Camper build"], ms: 18 * HOUR, cost: 750, coins: 4500, xp: 540, level: 12 },
  { id: "overhaul", name: ["Turun mesin", "Engine overhaul"], ms: 24 * HOUR, cost: 1000, coins: 5800, xp: 700, level: 14 },
];
/** Uncollected work is lost after the job's own length again, but never sooner than ten minutes. */
export const graceFor = (ms: number) => Math.max(ms, 10 * MIN);
/** Whoever collects soon after the work is done gets a bit more: a tenth of the pay, within a tenth of the time the job took. */
export const QUICK = { share: 0.1, least: 2 * MIN, most: 30 * MIN } as const;
export const quickFor = (ms: number) => Math.min(QUICK.most, Math.max(QUICK.least, ms / 10));
export const quickPay = (coins: number) => Math.max(1, Math.round(coins * QUICK.share));
export const RUSH_CREDITS = 2;
/** Finishing a job at once costs more when a lot of time is left, or a day of work would go for two gems. */
export const rushJob = (left: number) => Math.max(RUSH_CREDITS, Math.ceil(left / (4 * HOUR)));
export const TUTORIAL_JOB_MS = 8000;

/** Errands for a car of your own. The car is away until it comes back, then waits for you. Nothing is lost by coming late. */
export type Delivery = { id: string; name: Text; ms: number; fuel: number; coins: number; xp: number; level: number };
export const deliveries: Delivery[] = [
  { id: "pizza", name: ["Antar pizza", "Pizza run"], ms: 5 * MIN, fuel: 1, coins: 70, xp: 10, level: 1 },
  { id: "parcel", name: ["Antar paket", "Parcel round"], ms: 20 * MIN, fuel: 1, coins: 140, xp: 18, level: 2 },
  { id: "cake", name: ["Antar kue pengantin", "Wedding cake"], ms: HOUR, fuel: 2, coins: 340, xp: 45, level: 3 },
  { id: "catering", name: ["Antar katering", "Catering trays"], ms: 3 * HOUR, fuel: 3, coins: 800, xp: 100, level: 5 },
  { id: "island", name: ["Antar ke luar kota", "Out of town"], ms: 8 * HOUR, fuel: 4, coins: 1700, xp: 200, level: 7 },
];
/** Each engine stage takes 5% off the trip. */
/** A stronger engine is quicker there and back: 5% for every finished part, up to 25%. */
export const deliveryMs = (d: Delivery, stage = 0) => Math.round((d.ms * (1 - 0.05 * Math.min(5, stage))) / 1000) * 1000;

/** A car that is rented out is away like on an errand. What it pays and how long it takes comes from rent.ts. */
/** A road trip with friends, see touring.ts. */
export const convoy: Delivery = { id: "convoy", name: ["Touring antar kota", "Road trip"], ms: 0, fuel: 0, coins: 0, xp: 0, level: 3 };
export const rental: Delivery = { id: "rent", name: ["Disewa", "Rented out"], ms: 0, fuel: 0, coins: 0, xp: 0, level: 4 };

/** Long trips with passengers. `fare` is per person, and `cost` is for snacks and tolls. */
export type Tour = Delivery & { cost: number; fare: number };
export const tours: Tour[] = [
  { id: "bandung", name: ["Jalan-jalan ke Bandung", "Trip to Bandung"], ms: 3 * HOUR, fuel: 3, coins: 0, cost: 60, fare: 170, xp: 90, level: 3 },
  { id: "jogja", name: ["Jalan-jalan ke Jogja", "Trip to Jogja"], ms: 10 * HOUR, fuel: 5, coins: 0, cost: 150, fare: 400, xp: 220, level: 5 },
  { id: "bali", name: ["Jalan-jalan ke Bali", "Trip to Bali"], ms: 24 * HOUR, fuel: 7, coins: 0, cost: 250, fare: 780, xp: 420, level: 8 },
];
/** The car show, once a day. Prizes from first to sixth. */
export const SHOW = { level: 3, prizes: [1200, 700, 400, 200, 100, 50], xp: [40, 30, 20, 10, 10, 10] };
/** What a passenger adds when the car is what they wished for. */
export const TIP = 0.5;
/** Seats next to and behind the driver. */
const seats: Record<string, number> = { "vw-kombi-1965": 7, "toyota-kijang-1992": 6, "toyota-veloz-2022": 6, "toyota-fortuner-2016": 6, "honda-mobilio-rs-2017": 6, "toyota-fortuner-2026": 6, "toyota-alphard-2026": 6, "honda-cr-v-2026": 4, "honda-brio-2019": 4, "bmw-m3-e30": 4, "dodge-charger-1969": 4, "toyota-hilux-1988": 2, "mazda-rx7-1993": 1, "toyota-supra-1994": 1, "ferrari-f40-1987": 1, "lamborghini-countach-1985": 1,
  "ferrari-308-1975": 1, "ferrari-f355-1994": 1, "ferrari-daytona-1968": 1, "ferrari-testarossa-1984": 1, "ferrari-458-2009": 1, "ferrari-250-gto-1962": 1, "ferrari-enzo-2002": 1, "ferrari-laferrari-2013": 1 };
export const seatsIn = (model: string) => seats[model] ?? 3;

export type Item = { id: string; name: Text; kind: "bay" | "decor"; w: number; d: number; price: number; level: number; /** Earns that many coins every so often, one of each kind. See till.ts. */ earns?: { coins: number; ms: number }; /** Costs gems instead of coins. The price is then only what it is worth when sold. */ gems?: number; /** Can be bought with this many gems too. */ either?: number; /** Not for sale: it comes out of the mystery box or the scrap heaps, or waits at the end of a map adventure or of the story. The price is what it is worth. */ gift?: "strip" | "box" | "trail" | "season" | "story" | "yard" | "neighbor"; season?: "newyear" | "lebaran" | "merdeka"; /** What it costs during its event. */ tokens?: number };
export const items: Item[] = [
  { id: "bay", name: ["Lapak servis", "Work bay"], kind: "bay", w: 4, d: 3, price: 800, level: 1 },
  { id: "bay_tire", name: ["Lapak ban", "Tire bay"], kind: "bay", w: 4, d: 3, price: 2400, level: 4 },
  { id: "bay_paint", name: ["Lapak cat", "Paint bay"], kind: "bay", w: 4, d: 3, price: 5000, level: 7 },
  { id: "bay_engine", name: ["Lapak mesin", "Engine bay"], kind: "bay", w: 4, d: 3, price: 8000, level: 9 },
  { id: "bay_seat", name: ["Lapak interior", "Interior bay"], kind: "bay", w: 4, d: 3, price: 11000, level: 12 },
  { id: "cone", name: ["Kerucut jalan", "Traffic cone"], kind: "decor", w: 1, d: 1, price: 40, level: 1 },
  { id: "tires", name: ["Tumpukan ban", "Tire stack"], kind: "decor", w: 1, d: 1, price: 90, level: 1 },
  { id: "toolbox", name: ["Lemari perkakas", "Tool chest"], kind: "decor", w: 1, d: 1, price: 180, level: 1 },
  { id: "plant", name: ["Tanaman pot", "Potted plant"], kind: "decor", w: 1, d: 1, price: 120, level: 1 },
  { id: "bench", name: ["Meja kerja", "Workbench"], kind: "decor", w: 2, d: 1, price: 320, level: 2 },
  { id: "sofa", name: ["Sofa tunggu", "Waiting sofa"], kind: "decor", w: 2, d: 1, price: 450, level: 3 },
  { id: "drinks", name: ["Kulkas minuman", "Drinks fridge"], kind: "decor", w: 1, d: 1, price: 700, level: 4, earns: { coins: 60, ms: 2 * HOUR } },
  { id: "pump", name: ["Pompa bensin lawas", "Vintage fuel pump"], kind: "decor", w: 1, d: 1, price: 1500, level: 6, earns: { coins: 150, ms: 4 * HOUR } },
  { id: "coffee", name: ["Kedai kopi mini", "Coffee corner"], kind: "decor", w: 1, d: 1, price: 600, level: 2, earns: { coins: 35, ms: HOUR } },
  { id: "snack", name: ["Mesin camilan", "Snack machine"], kind: "decor", w: 1, d: 1, price: 2600, level: 7, earns: { coins: 220, ms: 6 * HOUR } },
  { id: "shelf", name: ["Rak aksesoris mobil", "Car accessories rack"], kind: "decor", w: 2, d: 1, price: 4000, level: 9, earns: { coins: 340, ms: 8 * HOUR } },
  { id: "carwash", name: ["Gerbang cuci mobil", "Car wash arch"], kind: "decor", w: 2, d: 2, price: 6500, level: 12, earns: { coins: 500, ms: 8 * HOUR } },
  { id: "drag", name: ["Lampu start drag", "Drag race lights"], kind: "decor", w: 1, d: 1, price: 7000, level: 19 },
  { id: "wallbox", name: ["Alat cas mobil listrik", "EV home charger"], kind: "decor", w: 1, d: 1, price: 3000, either: 6, level: 1 },
  { id: "charger", name: ["Stasiun isi listrik", "Charging station"], kind: "decor", w: 1, d: 1, price: 14000, level: 21, earns: { coins: 700, ms: 8 * HOUR } },
  { id: "v8", name: ["Mesin V8 pajangan", "V8 engine on display"], kind: "decor", w: 2, d: 1, price: 9500, level: 23 },
  { id: "billiard", name: ["Meja biliar", "Pool table"], kind: "decor", w: 2, d: 1, price: 12000, level: 26 },
  { id: "cabinet", name: ["Lemari piala", "Trophy cabinet"], kind: "decor", w: 2, d: 1, price: 16000, level: 28 },
  { id: "simulator", name: ["Simulator balap", "Racing simulator"], kind: "decor", w: 2, d: 1, price: 24000, level: 33 },
  { id: "videotron", name: ["Videotron iklan", "Billboard screen"], kind: "decor", w: 2, d: 1, price: 40000, level: 38, earns: { coins: 1100, ms: 8 * HOUR } },
  { id: "rocket", name: ["Roket garasi", "Garage rocket"], kind: "decor", w: 1, d: 1, price: 45000, level: 43 },
  { id: "crown", name: ["Mahkota legenda", "Crown of legends"], kind: "decor", w: 1, d: 1, price: 100000, level: 50 },
  { id: "podium", name: ["Podium juara", "Winners' podium"], kind: "decor", w: 2, d: 1, price: 60000, level: 52 },
  { id: "gokart", name: ["Gokart", "Go-kart"], kind: "decor", w: 2, d: 1, price: 75000, level: 62 },
  { id: "photobooth", name: ["Bilik foto", "Photo booth"], kind: "decor", w: 1, d: 1, price: 70000, level: 67, earns: { coins: 1500, ms: 8 * HOUR } },
  { id: "balloon", name: ["Balon udara", "Hot-air balloon"], kind: "decor", w: 1, d: 1, price: 90000, level: 74 },
  { id: "heli", name: ["Helikopter mini", "Mini helicopter"], kind: "decor", w: 3, d: 2, price: 160000, level: 79 },
  { id: "cinema", name: ["Bioskop mini", "Mini cinema"], kind: "decor", w: 2, d: 2, price: 120000, level: 84, earns: { coins: 2200, ms: 8 * HOUR } },
  { id: "throne", name: ["Singgasana emas", "Golden throne"], kind: "decor", w: 1, d: 1, price: 200000, level: 92 },
  { id: "diamond", name: ["Berlian raksasa", "Giant diamond"], kind: "decor", w: 1, d: 1, price: 300000, level: 98 },
  { id: "monument", name: ["Monumen legenda", "Monument of legends"], kind: "decor", w: 2, d: 2, price: 500000, level: 100 },
  { id: "gumball", name: ["Mesin permen", "Gumball machine"], kind: "decor", w: 1, d: 1, price: 2400, level: 1, gift: "box", earns: { coins: 90, ms: 3 * HOUR } },
  { id: "arcade", name: ["Mesin dingdong", "Arcade machine"], kind: "decor", w: 1, d: 1, price: 3000, level: 1, gift: "box", earns: { coins: 160, ms: 4 * HOUR } },
  { id: "trophy", name: ["Piala emas", "Golden trophy"], kind: "decor", w: 1, d: 1, price: 4000, level: 1, gift: "box" },
  { id: "surf", name: ["Papan selancar", "Surfboards"], kind: "decor", w: 1, d: 1, price: 2500, level: 1, gift: "trail" },
  { id: "tent", name: ["Tenda kemah", "Camping tent"], kind: "decor", w: 2, d: 2, price: 3000, level: 1, gift: "trail" },
  { id: "cart", name: ["Gerobak bakso", "Meatball cart"], kind: "decor", w: 2, d: 1, price: 3500, level: 1, gift: "trail", earns: { coins: 280, ms: 6 * HOUR } },
  { id: "sailboat", name: ["Perahu layar", "Sailboat"], kind: "decor", w: 2, d: 1, price: 2600, level: 1, gift: "trail" },
  { id: "campfire", name: ["Api unggun", "Campfire"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "trail" },
  { id: "scarecrow", name: ["Orang-orangan sawah", "Scarecrow"], kind: "decor", w: 1, d: 1, price: 2200, level: 1, gift: "trail" },
  { id: "launcher", name: ["Kembang api", "Fireworks box"], kind: "decor", w: 1, d: 1, price: 800, level: 1, gift: "season", season: "newyear", tokens: 40 },
  { id: "horn", name: ["Terompet raksasa", "Giant party horn"], kind: "decor", w: 1, d: 1, price: 1400, level: 1, gift: "season", season: "newyear", tokens: 70 },
  { id: "disco", name: ["Bola disko", "Disco ball"], kind: "decor", w: 1, d: 1, price: 2200, level: 1, gift: "season", season: "newyear", tokens: 110 },
  { id: "newyearclock", name: ["Menara Jam Tahun Baru", "New Year Clock Tower"], kind: "decor", w: 1, d: 1, price: 6000, level: 1, gift: "season" },
  { id: "hampers", name: ["Parsel Lebaran", "Eid hamper"], kind: "decor", w: 1, d: 1, price: 800, level: 1, gift: "season", season: "lebaran", tokens: 40 },
  { id: "ketupat", name: ["Gantungan ketupat", "Ketupat stand"], kind: "decor", w: 1, d: 1, price: 1400, level: 1, gift: "season", season: "lebaran", tokens: 70 },
  { id: "bedug", name: ["Bedug", "Bedug drum"], kind: "decor", w: 2, d: 1, price: 2200, level: 1, gift: "season", season: "lebaran", tokens: 110 },
  { id: "flagpole", name: ["Tiang bendera", "Flagpole"], kind: "decor", w: 1, d: 1, price: 800, level: 1, gift: "season", season: "merdeka", tokens: 40 },
  { id: "crackers", name: ["Lomba makan kerupuk", "Cracker eating game"], kind: "decor", w: 2, d: 1, price: 1400, level: 1, gift: "season", season: "merdeka", tokens: 70 },
  { id: "pinang", name: ["Panjat pinang", "Greased pole"], kind: "decor", w: 1, d: 1, price: 2200, level: 1, gift: "season", season: "merdeka", tokens: 110 },
  { id: "dragtrophy", name: ["Trofi Raja Drag", "Drag King Trophy"], kind: "decor", w: 1, d: 1, price: 8000, level: 1, gift: "strip" },
  { id: "cup-bronze", name: ["Piala Khatulistiwa Perunggu", "Bronze Equator Cup"], kind: "decor", w: 1, d: 1, price: 1500, level: 1, gift: "story" },
  { id: "cup-silver", name: ["Piala Khatulistiwa Perak", "Silver Equator Cup"], kind: "decor", w: 1, d: 1, price: 3000, level: 1, gift: "story" },
  { id: "cup-gold", name: ["Piala Khatulistiwa Emas", "Golden Equator Cup"], kind: "decor", w: 1, d: 1, price: 6000, level: 1, gift: "story" },
  { id: "compass-bronze", name: ["Kompas Nusantara Perunggu", "Bronze Archipelago Compass"], kind: "decor", w: 1, d: 1, price: 2500, level: 1, gift: "story" },
  { id: "compass-silver", name: ["Kompas Nusantara Perak", "Silver Archipelago Compass"], kind: "decor", w: 1, d: 1, price: 5000, level: 1, gift: "story" },
  { id: "scrapdino", name: ["Dino Rongsokan", "Scrap Dino"], kind: "decor", w: 2, d: 1, price: 2500, level: 1, gift: "yard" },
  { id: "carcube", name: ["Meja Mobil Pres", "Crushed Car Table"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "yard" },
  { id: "hubcaps", name: ["Menara Dop Antik", "Vintage Hubcap Tower"], kind: "decor", w: 1, d: 1, price: 2200, level: 1, gift: "yard" },
  { id: "compass-gold", name: ["Kompas Nusantara Emas", "Golden Archipelago Compass"], kind: "decor", w: 1, d: 1, price: 10000, level: 1, gift: "story" },
  { id: "lunchtower", name: ["Rantang Emas Bu Sari", "Bu Sari's Golden Lunch Tower"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "neighbor" },
  { id: "minitent", name: ["Tenda Kemah Bagas", "Bagas's Camp"], kind: "decor", w: 2, d: 1, price: 2000, level: 1, gift: "neighbor" },
  { id: "surfboards", name: ["Papan Selancar Rina", "Rina's Surfboards"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "neighbor" },
  { id: "pixelheart", name: ["Hati Piksel Mei", "Mei's Pixel Heart"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "neighbor" },
  { id: "chromeengine", name: ["Mesin Krom Tigor", "Tigor's Chrome Engine"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "neighbor" },
  { id: "gramophone", name: ["Gramofon Wayan", "Wayan's Gramophone"], kind: "decor", w: 1, d: 1, price: 2000, level: 1, gift: "neighbor" },
  { id: "jukebox", name: ["Jukebox", "Jukebox"], kind: "decor", w: 1, d: 1, price: 2000, level: 2, gems: 8, earns: { coins: 130, ms: 3 * HOUR } },
  { id: "robot", name: ["Robot montir", "Robot mechanic"], kind: "decor", w: 1, d: 1, price: 3500, level: 5, gems: 15 },
  { id: "fountain", name: ["Air mancur", "Fountain"], kind: "decor", w: 2, d: 2, price: 5000, level: 8, gems: 25 },
  { id: "goldcar", name: ["Patung mobil emas", "Golden car statue"], kind: "decor", w: 3, d: 2, price: 9000, level: 12, gems: 40 },
];
/** What stands in the junkyard, in the auction hall and in the coffee shop. Only the scenes there use it: nobody can own these, and a save that has one is refused. */
export const yardThings: Item[] = [
  { id: "coffeebar", name: ["Meja barista", "Coffee bar"], kind: "decor", w: 6, d: 2, price: 0, level: 1 }, { id: "cafetable", name: ["Meja kedai", "Coffee table"], kind: "decor", w: 2, d: 2, price: 0, level: 1 },
  { id: "rostrum", name: ["Mimbar juru lelang", "Auctioneer's desk"], kind: "decor", w: 4, d: 2, price: 0, level: 1 }, { id: "seats", name: ["Kursi peserta", "Seats"], kind: "decor", w: 2, d: 3, price: 0, level: 1 },
  { id: "crane", name: ["Derek magnet", "Magnet crane"], kind: "decor", w: 3, d: 3, price: 0, level: 1 }, { id: "barrel", name: ["Drum karatan", "Rusty barrel"], kind: "decor", w: 1, d: 1, price: 0, level: 1 },
  { id: "heap-a", name: ["Tumpukan rongsokan", "Scrap heap"], kind: "decor", w: 4, d: 3, price: 0, level: 1 }, { id: "heap-b", name: ["Tumpukan rongsokan", "Scrap heap"], kind: "decor", w: 4, d: 3, price: 0, level: 1 }, { id: "heap-c", name: ["Tumpukan rongsokan", "Scrap heap"], kind: "decor", w: 3, d: 4, price: 0, level: 1 },
];
/** The rare currency. The code calls it credits, from before it had a name of its own; the player only sees "gems". */
export const GEMS = { /** A level that is a multiple of this pays gems. */ everyLevels: 5, /** Up to level 30, up to 50, up to 100, and above. */ byTier: [2, 5, 10, 15], /** What one gem is worth in coins. There is no way back. */ coins: 500 };
export const range = (n: number[]) => { const a = Math.min(...n), b = Math.max(...n); return a === b ? `+${a}` : `+${a}-${b}`; };
/** The mystery box. One a day is free, more cost credits, and credits are never sold. `chance` is in percent and shown to the player as it is. */
export const BOX = { credits: 3, fuel: 10, /** Instead of an item you already have. */ again: 1500 };
/** The golden chest: every two hours, for free. The coins and the XP are always in it, and one bonus on top. */
export const CHEST = { ms: 2 * HOUR, coins: 150, perLevel: 25, xp: 20 };
/** `times` is that many times the coins of the chest. Chances are in percent and shown to the player. Gems stay hard to get: about one in ten chests. */
export type ChestBonus = { id: string; chance: number; times?: number; fuel?: number; credits?: number };
export const chestBonuses: ChestBonus[] = [
  { id: "coins", chance: 45, times: 1 }, { id: "fuel", chance: 30, fuel: 6 }, { id: "sack", chance: 17, times: 3 }, { id: "gem", chance: 7, credits: 1 }, { id: "gems", chance: 1, credits: 3 },
];
export const chestCoins = (level: number) => CHEST.coins + CHEST.perLevel * level;
export type Prize = { id: string; chance: number; coins?: number; credits?: number; fuel?: number; item?: true };
export const prizes: Prize[] = [
  { id: "c150", chance: 35, coins: 150 }, { id: "c400", chance: 25, coins: 400 }, { id: "c1000", chance: 12, coins: 1000 }, { id: "c5000", chance: 2, coins: 5000 },
  { id: "fuel", chance: 14, fuel: BOX.fuel }, { id: "k1", chance: 5, credits: 1 }, { id: "k5", chance: 1, credits: 5 }, { id: "item", chance: 6, item: true },
];
/** How many garages of friends fit in the album. */
export const PALS = 12;
/** Lot sizes in tiles. The first one is free. */
export const lots = [
  { size: 10, price: 0, level: 1 }, { size: 12, price: 2000, level: 3 }, { size: 14, price: 7500, level: 5 }, { size: 16, price: 20000, level: 8 },
  { size: 20, price: 45000, level: 11 }, { size: 24, price: 80000, level: 14 }, { size: 28, price: 130000, level: 18 }, { size: 32, price: 200000, level: 22 },
];

export const PAINT = { coins: 500, credits: 3, xp: 10 };
/** Rims fit every car, petrol or electric. "standard" is what the car came with and is always free to put back. The same word empties a part slot. */
export type Rim = { id: string; name: Text; /** What it is worth in coins. */ price: number; level: number; /** Exclusive: it costs this many gems, and no coins can buy it. */ gems?: number };
export const STANDARD_RIM = "standard";
export const rims: Rim[] = [
  { id: "star", name: ["Bintang Lima", "Five Star"], price: 600, level: 1 },
  { id: "dish", name: ["Krom Celong", "Deep Dish"], price: 900, level: 2 },
  { id: "turbine", name: ["Turbin", "Turbine"], price: 1400, level: 3 },
  { id: "wire", name: ["Jari-jari", "Wire"], price: 2200, level: 4 },
  { id: "mesh", name: ["Jaring Emas", "Gold Mesh"], price: 3500, level: 6 },
  { id: "split", name: ["Garis Merah", "Red Line"], price: 5000, level: 8 },
];
/** From version 2.12. They stay out of `rims`, because rivals, auctions and prizes draw from that list, and a longer one would change what is waiting for a player. How they look stands in scripts/cars/rims.js. */
export const moreRims: Rim[] = [
  { id: "six", name: ["Palang Enam", "Six Bar"], price: 800, level: 1 },
  { id: "twin", name: ["Palang Kembar", "Twin Spoke"], price: 1200, level: 2 },
  { id: "snow", name: ["Bunga Salju", "Snowflake"], price: 1800, level: 3 },
  { id: "blade", name: ["Pisau Angin", "Wind Blade"], price: 2600, level: 5 },
  { id: "bronze", name: ["Perunggu Sepuluh", "Bronze Ten"], price: 3000, level: 5 },
  { id: "aero", name: ["Cakram Aero", "Aero Disc"], price: 3800, level: 6 },
  { id: "turbofan", name: ["Turbofan", "Turbofan"], price: 4600, level: 7 },
  { id: "concave", name: ["Cekung Hitam", "Black Concave"], price: 5800, level: 9 },
  { id: "lace", name: ["Renda Perak", "Silver Lace"], price: 7000, level: 11 },
  { id: "candy", name: ["Permen Biru", "Blue Candy"], price: 8500, level: 13 },
];
const exclusive = (id: string, name: Text, gems: number, level: number): Rim => ({ id, name, gems, level, price: gems * GEMS.coins });
/** Only for gems. Nothing in the game gives them away. */
export const gemRims: Rim[] = [
  exclusive("sultan", ["Emas Sultan", "Sultan Gold"], 30, 5), exclusive("petal", ["Kelopak Mawar", "Rose Petal"], 35, 8), exclusive("titan", ["Titan Bara", "Ember Titan"], 45, 12),
  exclusive("crystal", ["Kristal Ungu", "Violet Crystal"], 60, 16), exclusive("galaxy", ["Galaksi", "Galaxy"], 80, 20),
];
export const allRims: Rim[] = [...rims, ...moreRims, ...gemRims];

/** Parts that change the look. They fit every car, each car wears one per slot, and like rims they are bought once per car. */
export type Slot = "body" | "lights" | "tires" | "suspension" | "glass";
export type Fit = Partial<Record<Slot | "livery" | "plate" | "sponsor", string>>;
export type Part = { id: string; slot: Slot; name: Text; price: number; level: number; /** A tire for electric cars. */ ev?: EvTire };
/** What a tire for electric cars does: how many percent of the battery it saves, and how much longer the brake pads last. */
export type EvTire = { saves: number; pads?: number; note: Text };
export const parts: Part[] = [
  { id: "lip", slot: "body", name: ["Bibir Rendah", "Low Lip"], price: 800, level: 1 },
  { id: "scoop", slot: "body", name: ["Cerobong Udara", "Hood Scoop"], price: 1200, level: 2 },
  { id: "rack", slot: "body", name: ["Rak Petualang", "Adventure Rack"], price: 1800, level: 3 },
  { id: "wide", slot: "body", name: ["Bodi Lebar", "Wide Body"], price: 3000, level: 5 },
  { id: "gt", slot: "body", name: ["Sayap GT", "GT Wing"], price: 4000, level: 6 },
  { id: "race", slot: "body", name: ["Paket Balap", "Race Kit"], price: 8000, level: 9 },
  { id: "retro", slot: "lights", name: ["Kuning Retro", "Retro Yellow"], price: 500, level: 1 },
  { id: "led", slot: "lights", name: ["LED Putih", "White LED"], price: 900, level: 2 },
  { id: "xenon", slot: "lights", name: ["Xenon Biru", "Blue Xenon"], price: 1400, level: 3 },
  { id: "rally", slot: "lights", name: ["Lampu Reli", "Rally Lamps"], price: 2200, level: 4 },
  { id: "neonteal", slot: "lights", name: ["Neon Toska", "Teal Neon"], price: 3500, level: 6 },
  { id: "neonpink", slot: "lights", name: ["Neon Pink", "Pink Neon"], price: 4500, level: 8 },
  { id: "whitewall", slot: "tires", name: ["Lis Putih", "Whitewall"], price: 400, level: 1 },
  { id: "redstripe", slot: "tires", name: ["Lis Merah", "Red Stripe"], price: 600, level: 2 },
  { id: "letters", slot: "tires", name: ["Huruf Putih", "White Letters"], price: 900, level: 3 },
  { id: "mud", slot: "tires", name: ["Ban Lumpur", "Mud Tires"], price: 1500, level: 4 },
  { id: "slick", slot: "tires", name: ["Slick Balap", "Race Slick"], price: 2500, level: 6 },
  { id: "lightring", slot: "tires", name: ["Cincin Cahaya", "Light Ring"], price: 4000, level: 8 },
  { id: "low", slot: "suspension", name: ["Ceper", "Lowered"], price: 900, level: 2 },
  { id: "high", slot: "suspension", name: ["Agak Tinggi", "Raised"], price: 900, level: 2 },
  { id: "slam", slot: "suspension", name: ["Ceper Habis", "Slammed"], price: 2200, level: 4 },
  { id: "offroad", slot: "suspension", name: ["Off-road", "Off-road"], price: 2800, level: 5 },
  { id: "monster", slot: "suspension", name: ["Monster", "Monster"], price: 5500, level: 8 },
  { id: "smoke", slot: "glass", name: ["Asap Tipis", "Light Smoke"], price: 400, level: 1 },
  { id: "black", slot: "glass", name: ["Riben Gelap", "Dark Tint"], price: 700, level: 2 },
  { id: "blue", slot: "glass", name: ["Biru Laut", "Ocean Blue"], price: 1200, level: 3 },
  { id: "silver", slot: "glass", name: ["Cermin Perak", "Silver Mirror"], price: 2000, level: 4 },
  { id: "gold", slot: "glass", name: ["Cermin Emas", "Gold Mirror"], price: 3200, level: 6 },
  { id: "violet", slot: "glass", name: ["Ungu Malam", "Night Violet"], price: 4200, level: 8 },
];
const evTire = (id: string, name: Text, price: number, level: number, ev: EvTire): Part => ({ id, slot: "tires", name, price, level, ev });
/** Tires for electric cars: a smooth side, a flat tread and low rolling resistance, so the battery lasts longer. Petrol cars cannot wear them, and electric cars cannot wear the tires in `parts`. */
export const evTires: Part[] = [
  evTire("evsaver", ["Hemat Daya", "Power Saver"], 700, 1, { saves: 20, note: ["Hambatan gulir rendah. Baterai 20% lebih awet.", "Low rolling resistance. The battery lasts 20% longer."] }),
  evTire("evhush", ["Kabin Senyap", "Quiet Cabin"], 900, 2, { saves: 10, note: ["Berlapis busa, jadi sunyi. Baterai 10% lebih awet.", "Lined with foam, so it is quiet. The battery lasts 10% longer."] }),
  evTire("evlong", ["Jarak Jauh", "Long Range"], 1600, 4, { saves: 30, note: ["Untuk jalan jauh. Baterai 30% lebih awet.", "For long trips. The battery lasts 30% longer."] }),
  evTire("evterrain", ["Segala Medan EV", "EV All-Terrain"], 1800, 4, { saves: 5, note: ["Melewati lumpur dan pasir. Baterai 5% lebih awet.", "Drives through mud and sand. The battery lasts 5% longer."] }),
  evTire("evgrip", ["Cengkeram Torsi", "Torque Grip"], 2600, 6, { saves: 10, pads: 1.5, note: ["Menahan torsi motor listrik. Kampas rem 50% lebih awet dan baterai 10% lebih awet.", "Holds the torque of the motor. Brake pads last 50% longer and the battery 10%."] }),
  evTire("evaero", ["Cincin Aero", "Aero Ring"], 4200, 8, { saves: 40, note: ["Paling licin dan menyala. Baterai 40% lebih awet.", "The smoothest, and it glows. The battery lasts 40% longer."] }),
];
/** The liveries and the stickers of sponsors are drawn for the cars of the shop. A car of a brand dealer, electric or petrol, wears paint and window film. */
export const wearsLivery = (model: string) => allCars.some((c) => c.id === model);
/** Whether this part belongs on this car. Only tires are different for petrol and electric cars. */
export const suits = (model: string, p: Pick<Part, "slot" | "ev">) => p.slot !== "tires" || !!p.ev === isEv(model);
/** Everything in the shop for a slot, for both kinds of cars. */
export const shelf = (slot: Slot): Part[] => [...parts.filter((p) => p.slot === slot), ...(slot === "tires" ? evTires : [])];
/** The tire of an electric car in the style of a petrol tire. */
const evStyle: Record<string, string> = { whitewall: "evhush", redstripe: "evsaver", letters: "evlong", mud: "evterrain", slick: "evgrip", lightring: "evaero" };
/** The parts somebody brings along into an electric car. */
export const evFit = (fit: Fit): Fit => (fit.tires && evStyle[fit.tires] ? { ...fit, tires: evStyle[fit.tires] } : fit);

/** The parts of an engine. Each climbs on its own, and one at a time per car is in the workshop. The price follows the price of the car: `share` is what all levels cost together. */
export type TuneId = "intake" | "exhaust" | "cooling" | "ecu" | "injector" | "turbo" | "cam" | "block";
export type Tune = { id: TuneId; name: Text; note: Text; level: number; share: number };
export const tunes: Tune[] = [
  { id: "intake", name: ["Filter udara", "Air filter"], note: ["Udara masuk lebih lancar", "Air gets in more easily"], level: 1, share: 0.15 },
  { id: "exhaust", name: ["Knalpot", "Exhaust"], note: ["Gas buang keluar lebih cepat", "Burnt gas gets out faster"], level: 2, share: 0.25 },
  { id: "cooling", name: ["Radiator", "Radiator"], note: ["Mesin tetap dingin saat digeber", "Keeps the engine cool when pushed"], level: 3, share: 0.2 },
  { id: "ecu", name: ["ECU", "ECU"], note: ["Komputer yang mengatur bensin dan api", "The computer that sets fuel and spark"], level: 4, share: 0.4 },
  { id: "injector", name: ["Injektor", "Injectors"], note: ["Semprotan bensin lebih halus", "A finer spray of fuel"], level: 5, share: 0.3 },
  { id: "turbo", name: ["Turbo", "Turbo"], note: ["Memompa udara ke mesin", "Pumps air into the engine"], level: 6, share: 0.6 },
  { id: "cam", name: ["Noken as", "Camshaft"], note: ["Klep membuka lebih lama", "Keeps the valves open longer"], level: 7, share: 0.35 },
  { id: "block", name: ["Piston", "Pistons"], note: ["Jantung mesin untuk balap", "The heart of a race engine"], level: 9, share: 0.9 },
];
export const isTune = (id: string): id is TuneId => tunes.some((p) => p.id === id);
export const tune = (id: TuneId) => tunes.find((p) => p.id === id)!;
/** `ms` and `split` are per level: how long it takes, and which part of the price it is. Finishing early costs `gems` for every hour that has begun. */
export const TUNE = { max: 5, ms: [1, 2, 4, 8, 12].map((h) => h * HOUR), split: [0.1, 0.15, 0.2, 0.25, 0.3], gems: 3 };
/** Until version 1.38 an engine had five stages, bought in order. Rivals still count that way: a stage is one finished part. */
export const engine: TuneId[] = ["intake", "exhaust", "ecu", "turbo", "block"];
/** What one part costs from standard to its last level. */
export const tuneTotal = (model: string, id: TuneId) => Math.max(200, Math.round((carModel(model).price * tune(id).share) / 50) * 50);
/** What going up to this level costs. The last level takes the rounding, so all five are exactly the total. */
export const tunePrice = (model: string, id: TuneId, level: number) => {
  const all = tuneTotal(model, id), cost = (n: number) => Math.round((all * TUNE.split[n]) / 10) * 10;
  return level < TUNE.max ? cost(level - 1) : all - [0, 1, 2, 3].reduce((sum, n) => sum + cost(n), 0);
};
export const tunePaid = (model: string, id: TuneId, level: number) => Array.from({ length: level }, (_, n) => tunePrice(model, id, n + 1)).reduce((a, b) => a + b, 0);
export const tuneRush = (left: number) => Math.max(1, Math.ceil(left / HOUR)) * TUNE.gems;
/** How far an engine is, counted in finished parts: from 0 to 8, with a fifth for every level. */
export const tuned = (c: { engine?: number; tune?: Partial<Record<TuneId, number>> }) => (c.engine ?? 0) + Object.values(c.tune ?? {}).reduce((a, b) => a + b, 0) / TUNE.max;
/** A finished part adds 10% power, so a level adds 2%. */
export const powerAt = (model: string, stage = 0) => Math.round(carModel(model).power * (1 + 0.1 * stage));
/** The end of the biggest dial. */
export const MAX_TOP = 400;
/** A finished part adds 5% to the top speed, up to five of them. Cars that would go past the end of the dial gain less with each part. */
export const topAt = (model: string, stage = 0) => { const { top } = carModel(model); return Math.round(top * (1 + (Math.min(1.25, MAX_TOP / top) - 1) * (Math.min(5, stage) / 5))); };
/** The letter that sums up how strong a car is. It climbs with the engine. */
export const grades = [["S", 700], ["A", 550], ["B", 400], ["C", 250], ["D", 0]] as const;
export const gradeOf = (power: number) => grades.find(([, from]) => power >= from)![0];

/** One unit comes back every nine minutes. Levelling up fills the tank. */
/** Every car has a tank of its own. It never fills by itself: a unit costs coins and takes a while at the pump. */
export const FUEL = { perRace: 2, price: 20, ms: 2 * MIN };
/** What wears on a car. Each needs service after three months, or after this many hard or close races. */
export type CareId = "oil" | "plugs" | "brakes" | "filter" | "align" | "aki" | "gear";
export type Care = { id: CareId; name: Text; price: number; ms: number; races: number };
export const care: Care[] = [
  { id: "oil", name: ["Oli mesin", "Engine oil"], price: 80, ms: 2 * MIN, races: 4 },
  { id: "plugs", name: ["Busi", "Spark plugs"], price: 120, ms: 3 * MIN, races: 8 },
  { id: "brakes", name: ["Kampas rem", "Brake pads"], price: 160, ms: 4 * MIN, races: 12 },
  { id: "filter", name: ["Saringan udara", "Air filter"], price: 100, ms: 2 * MIN, races: 16 },
  { id: "align", name: ["Spooring", "Wheel alignment"], price: 140, ms: 3 * MIN, races: 20 },
  { id: "aki", name: ["Aki", "Car battery"], price: 180, ms: 2 * MIN, races: 26 },
  { id: "gear", name: ["Oli transmisi", "Gearbox oil"], price: 200, ms: 4 * MIN, races: 32 },
];
/** `days` is three months. A rival this much stronger makes a race hard, a finish this close (0.2 seconds) makes it tight. */
export const WEAR = { days: 90, stronger: 1.1, close: 44 };

export const MAX_LEVEL = 200;
/** These levels give a car: the first of these you do not have yet. */
export const levelCars: Record<number, string[]> = { 40: ["honda-nsx-2003", "lamborghini-countach-1985", "ferrari-f40-1987"], 50: ["ferrari-laferrari-2013", "ferrari-enzo-2002", "ferrari-250-gto-1962"],
  60: ["toyota-supra-1994", "nissan-skyline-r34", "ferrari-f355-1994"], 70: ["dodge-charger-1970", "ferrari-testarossa-1984", "ferrari-daytona-1968"], 80: ["ferrari-458-2009", "lamborghini-countach-1985", "ferrari-f40-1987"], 90: ["ferrari-250-gto-1962", "ferrari-purosangue-2022", "ferrari-308-1975"], 100: ["ferrari-enzo-2002", "ferrari-laferrari-2013"],
  110: ["ferrari-308-1975", "mazda-rx7-1993"], 120: ["ferrari-f355-1994", "ford-mustang-1967"], 130: ["porsche-911-1973", "toyota-alphard-2026"], 140: ["ferrari-daytona-1968", "ford-gran-torino-1972"], 150: ["ferrari-f40-1987", "chevrolet-chevelle-1970"],
  160: ["ferrari-testarossa-1984", "dodge-charger-1969"], 170: ["lamborghini-countach-1985", "nissan-skyline-r34"], 180: ["ferrari-458-2009", "honda-nsx-2003"], 190: ["ferrari-250-gto-1962", "ferrari-purosangue-2022"], 200: ["ferrari-laferrari-2013", "ferrari-enzo-2002"] };
/** The cars of level 100 and of the last level come in gold. */
export const levelPaint = (level: number, model: string) => (level === 100 || level === MAX_LEVEL ? "#e3a81c" : allCars.find((c) => c.id === model)!.paint);
export const levelCar = (level: number, have: { model: string }[]) => { const list = levelCars[level]; return list && (list.find((id) => !have.some((c) => c.model === id)) ?? list[0]); };
/** All the XP a level asks for. Up to 50 every level takes 100 more than the last one, after that 20 more. */
export const xpFor = (level: number) => { const n = Math.max(0, level - 50); return level <= 50 ? 50 * level * (level - 1) : 122_500 + 5000 * n + 10 * n * (n - 1); };
/** Prizes grow in four steps: up to level 30, up to 50, up to 100, and above. */
const tier = (level: number) => (level > 100 ? 3 : level > 50 ? 2 : level > 30 ? 1 : 0);
export const levelReward = (level: number) => ({ coins: (200 + level * 100) * (tier(level) + 1), ...(level % GEMS.everyLevels === 0 && { credits: GEMS.byTier[tier(level)] }) });
export const workersAt = (level: number) => Math.min(8, 2 + Math.floor((level - 1) / 4)) + [35, 45, 60, 80, 120, 150, 180].filter((n) => level >= n).length;

export type Rival = { id: string; name: string; car: string; paint: string; skill: number; level: number; engine?: number; rim?: string; fit?: Fit; /** Instead of what the car and its engine give. */ power?: number };
export const rivalPower = (r: Pick<Rival, "car" | "engine" | "power">) => r.power ?? powerAt(r.car, r.engine);
export const rivals: Rival[] = [
  { id: "sari", name: "Bu Sari", car: "vw-beetle-1967", paint: "#d98880", skill: 0.45, level: 1 },
  { id: "bagas", name: "Bagas", car: "toyota-hilux-1988", paint: "#2b6a8c", skill: 0.58, level: 1 },
  { id: "mei", name: "Mei", car: "mini-cooper-1965", paint: "#e8a317", skill: 0.68, level: 2 },
  { id: "tigor", name: "Tigor", car: "toyota-ae86", paint: "#c0c4c8", skill: 0.76, level: 4 },
  { id: "wayan", name: "Wayan", car: "ford-mustang-1967", paint: "#24292b", skill: 0.84, level: 7 },
];
/** Races for cars. A bettor puts up the car exactly as it stands here, parts and engine included. */
export type Bettor = Omit<Rival, "level"> & { tier: 1 | 2 | 3 };
export const BET = { level: 5, xp: 100 };
export const bettors: Bettor[] = [
  { id: "bet-joni", tier: 1, name: "Bang Joni", car: "vw-beetle-1967", paint: "#a63a2b", skill: 0.66, engine: 3, rim: "star" },
  { id: "bet-udin", tier: 1, name: "Cing Udin", car: "toyota-kijang-1992", paint: "#2b6a8c", skill: 0.68, engine: 1, fit: { body: "scoop" } },
  { id: "bet-lilis", tier: 1, name: "Neng Lilis", car: "mini-cooper-1965", paint: "#a9d8c0", skill: 0.7, rim: "dish", fit: { tires: "redstripe" } },
  { id: "bet-bejo", tier: 1, name: "Mas Bejo", car: "honda-brio-2019", paint: "#c33a28", skill: 0.71, fit: { lights: "retro", glass: "smoke" } },
  { id: "bet-santi", tier: 2, name: "Kak Santi", car: "suzuki-jimny-2018", paint: "#3f7d4e", skill: 0.74, fit: { suspension: "offroad", tires: "mud" } },
  { id: "bet-ical", tier: 2, name: "Bang Ical", car: "toyota-ae86", paint: "#f4f2ea", skill: 0.76, engine: 1, rim: "turbine", fit: { suspension: "low" } },
  { id: "bet-steven", tier: 2, name: "Ko Steven", car: "bmw-m3-e30", paint: "#24292b", skill: 0.79, rim: "mesh" },
  { id: "bet-broto", tier: 2, name: "Pak Broto", car: "toyota-fortuner-2016", paint: "#24292b", skill: 0.78, fit: { glass: "black" } },
  { id: "bet-vera", tier: 3, name: "Tante Vera", car: "ford-mustang-1967", paint: "#a63a2b", skill: 0.81, rim: "wire" },
  { id: "bet-faisal", tier: 3, name: "Bang Faisal", car: "mazda-rx7-1993", paint: "#e8a317", skill: 0.83, fit: { body: "gt", suspension: "slam" } },
  { id: "bet-clara", tier: 3, name: "Nona Clara", car: "porsche-911-1973", paint: "#f1f2f2", skill: 0.84, rim: "split" },
  { id: "bet-gunawan", tier: 3, name: "Om Gunawan", car: "nissan-skyline-r34", paint: "#6b3f73", skill: 0.86, engine: 1, fit: { lights: "neonteal" } },
];
/** Street races. Three racers per place, in order. The first win pays the prize, a rematch pays a little. */
export type StreetRacer = Omit<Rival, "level"> & { prize: number };
export type Spot = { id: string; name: Text; level: number; credits: number; time: "day" | "dusk" | "night"; racers: [StreetRacer, StreetRacer, StreetRacer] };
export const spots: Spot[] = [
  { id: "coffee", name: ["Warung Kopi", "Coffee Stall"], level: 1, credits: 1, time: "day", racers: [
    { id: "dodi", name: "Dodi", car: "mini-cooper-1965", paint: "#3f7d4e", skill: 0.5, prize: 150 },
    { id: "rina", name: "Rina", car: "vw-kombi-1965", paint: "#e8a317", skill: 0.57, engine: 1, prize: 250 },
    { id: "joko", name: "Pak Joko", car: "toyota-kijang-1992", paint: "#f1f2f2", skill: 0.63, engine: 2, rim: "star", fit: { suspension: "high", body: "rack" }, prize: 400 }] },
  { id: "market", name: ["Pasar Malam", "Night Market"], level: 3, credits: 1, time: "night", racers: [
    { id: "yuni", name: "Yuni", car: "vw-beetle-1967", paint: "#6b3f7a", skill: 0.66, engine: 3, prize: 300 },
    { id: "ucok", name: "Ucok", car: "mini-cooper-1965", paint: "#24292b", skill: 0.7, engine: 3, rim: "wire", fit: { tires: "redstripe" }, prize: 450 },
    { id: "ningsih", name: "Ningsih", car: "suzuki-jimny-2018", paint: "#a63a2b", skill: 0.72, engine: 1, rim: "turbine", fit: { glass: "black", body: "lip", lights: "xenon" }, prize: 700 }] },
  { id: "cinema", name: ["Bioskop Lama", "Old Cinema"], level: 5, credits: 1, time: "dusk", racers: [
    { id: "leo", name: "Leo", car: "toyota-ae86", paint: "#f4f2ea", skill: 0.73, prize: 600 },
    { id: "tari", name: "Tari", car: "honda-brio-2019", paint: "#d98880", skill: 0.76, engine: 5, rim: "mesh", fit: { suspension: "low", body: "wide", lights: "neonpink" }, prize: 900 },
    { id: "frans", name: "Frans", car: "bmw-m3-e30", paint: "#a63a2b", skill: 0.79, rim: "dish", fit: { body: "scoop", tires: "letters" }, prize: 1400 }] },
  { id: "harbor", name: ["Pelabuhan", "Harbor"], level: 7, credits: 2, time: "day", racers: [
    { id: "rudi", name: "Rudi", car: "toyota-hilux-1988", paint: "#24292b", skill: 0.8, engine: 5, rim: "split", fit: { suspension: "monster", body: "rack", lights: "rally", tires: "mud" }, prize: 1100 },
    { id: "sinta", name: "Sinta", car: "mazda-rx7-1993", paint: "#d98880", skill: 0.8, fit: { glass: "violet" }, prize: 1600 },
    { id: "togar", name: "Bang Togar", car: "dodge-charger-1969", paint: "#a63a2b", skill: 0.84, engine: 2, rim: "dish", fit: { suspension: "low", glass: "black", body: "scoop", tires: "slick" }, prize: 2400 }] },
  { id: "airport", name: ["Bandara", "Airport"], level: 10, credits: 3, time: "night", racers: [
    { id: "dewi", name: "Dewi", car: "porsche-911-1973", paint: "#c0c4c8", skill: 0.82, engine: 1, fit: { suspension: "low" }, prize: 2000 },
    { id: "arya", name: "Arya", car: "toyota-supra-1994", paint: "#2b6a8c", skill: 0.86, engine: 1, rim: "star", fit: { glass: "blue", body: "wide", lights: "led" }, prize: 3000 },
    { id: "bima", name: "Kapten Bima", car: "lamborghini-countach-1985", paint: "#24292b", skill: 0.89, engine: 1, rim: "split", fit: { suspension: "slam", glass: "gold", body: "gt", lights: "neonteal", tires: "lightring" }, prize: 5000 }] },
];
/** The map adventure. A new map every two weeks, three parts each, with a boss at the end of every part. */
export const TRAIL = { start: Date.UTC(2026, 11, 21), ms: 14 * 24 * HOUR, level: 2, xp: 6, bossXp: 80, /** From the last boss only. */ gems: 3, /** Instead of a souvenir you already have. */ again: 3000 };
export type TrailMap = { id: "coast" | "peak" | "fields"; name: Text; souvenir: string; /** Sold only in the shops along this map. */ ware: string; parts: [Text, Text, Text]; bosses: [StreetRacer, StreetRacer, StreetRacer] };
export const trails: TrailMap[] = [
  { id: "coast", name: ["Pesisir Selatan", "South Coast"], souvenir: "surf", ware: "sailboat", parts: [["Pantai Karang", "Coral Beach"], ["Kampung Nelayan", "Fishing Village"], ["Tanjung Mercusuar", "Lighthouse Point"]], bosses: [
    { id: "laras", name: "Laras", car: "vw-kombi-1965", paint: "#2b6a8c", skill: 0.52, rim: "star", fit: { body: "rack" }, prize: 600 },
    { id: "gilang", name: "Gilang", car: "suzuki-jimny-2018", paint: "#e8a317", skill: 0.62, fit: { suspension: "high", tires: "mud" }, prize: 1200 },
    { id: "samudra", name: "Pak Samudra", car: "toyota-ae86", paint: "#2b6a8c", skill: 0.74, engine: 1, rim: "mesh", fit: { lights: "rally" }, prize: 2500 }] },
  { id: "peak", name: ["Jalur Gunung Api", "Volcano Road"], souvenir: "tent", ware: "campfire", parts: [["Hutan Pinus", "Pine Forest"], ["Kebun Teh", "Tea Hills"], ["Bibir Kawah", "Crater Rim"]], bosses: [
    { id: "asep", name: "Kang Asep", car: "toyota-kijang-1992", paint: "#3f7d4e", skill: 0.53, fit: { suspension: "high" }, prize: 600 },
    { id: "ratih", name: "Ratih", car: "toyota-hilux-1988", paint: "#a63a2b", skill: 0.62, engine: 1, rim: "split", fit: { tires: "mud", lights: "rally" }, prize: 1200 },
    { id: "merapi", name: "Mbah Kawah", car: "toyota-veloz-2022", paint: "#24292b", skill: 0.74, engine: 3, rim: "dish", fit: { suspension: "low" }, prize: 2500 }] },
  { id: "fields", name: ["Negeri Sawah", "Rice Country"], souvenir: "cart", ware: "scarecrow", parts: [["Pematang Hijau", "Green Terraces"], ["Desa Joglo", "Joglo Village"], ["Bukit Lumbung", "Granary Hill"]], bosses: [
    { id: "tumini", name: "Bu Tumini", car: "vw-beetle-1967", paint: "#3f7d4e", skill: 0.54, rim: "wire", prize: 600 },
    { id: "slamet", name: "Mas Slamet", car: "honda-brio-2019", paint: "#e8a317", skill: 0.63, engine: 1, fit: { body: "lip" }, prize: 1200 },
    { id: "larung", name: "Juragan Padi", car: "suzuki-jimny-2018", paint: "#f1f2f2", skill: 0.75, engine: 2, rim: "split", fit: { body: "rack", lights: "rally" }, prize: 2500 }] },
];
export const STREET = { xp: 60, rematchCoins: 100, rematchXp: 40 };
export const RACE = { coins: 300, xp: 40, perDay: 10 };
/** Practice costs no fuel, so only the first few of a day pay XP. */
export const PRACTICE = { xp: 8, perDay: 10 };
/** Losing teaches something too: a quarter of what the win would have paid. */
export const lossXp = (win: number) => Math.max(1, Math.round(win / 4));

/** What the player looks like. Skin, face, hair and beard are free and never locked. */
export const skins = [["Kuning langsat", "Fair", "#f8d3ae"], ["Sawo muda", "Light tan", "#eebb8a"], ["Sawo matang", "Tan", "#d9995f"], ["Cokelat", "Brown", "#b5763f"], ["Cokelat tua", "Deep brown", "#8a5430"], ["Gelap", "Dark", "#5f3a24"]] as const;
export const hairColors = [["Hitam", "Black", "#2a2422"], ["Cokelat tua", "Dark brown", "#5a3420"], ["Cokelat muda", "Light brown", "#a8693a"], ["Pirang", "Blond", "#f0c04c"], ["Merah", "Red", "#c8452a"], ["Abu-abu", "Grey", "#aab4bd"], ["Biru", "Blue", "#2f7fe0"], ["Pink", "Pink", "#f0669c"]] as const;
export const faces = [{ id: "smile", name: ["Senyum", "Smile"] }, { id: "grin", name: ["Tertawa", "Grin"] }, { id: "wink", name: ["Kedip", "Wink"] }, { id: "lash", name: ["Lentik", "Lashes"] }, { id: "calm", name: ["Santai", "Calm"] }] as const;
export const hairs = [{ id: "short", name: ["Pendek", "Short"] }, { id: "spiky", name: ["Jabrik", "Spiky"] }, { id: "curly", name: ["Keriting", "Curly"] }, { id: "bob", name: ["Bob", "Bob"] }, { id: "long", name: ["Panjang", "Long"] }, { id: "pony", name: ["Kuncir", "Ponytail"] }, { id: "buzz", name: ["Cepak", "Buzz cut"] }, { id: "bald", name: ["Botak", "Bald"] }] as const;
export const beards = [{ id: "none", name: ["Polos", "None"] }, { id: "mustache", name: ["Kumis", "Mustache"] }, { id: "goatee", name: ["Janggut", "Goatee"] }, { id: "full", name: ["Brewok", "Full beard"] }] as const;
export type ClothSlot = "top" | "bottom" | "shoes" | "hat" | "glasses";
type Cloth = { id: string; slot: ClothSlot; name: Text; price: number; level: number };
/** Clothes are bought once and only change the look. Whatever costs nothing is yours from the start. */
export const clothes = [
  { id: "tee", slot: "top", name: ["Kaos Garasi", "Garage Tee"], price: 0, level: 1 },
  { id: "stripe", slot: "top", name: ["Kaos Belang", "Striped Tee"], price: 300, level: 1 },
  { id: "flannel", slot: "top", name: ["Kemeja Flanel", "Flannel Shirt"], price: 500, level: 2 },
  { id: "hoodie", slot: "top", name: ["Jaket Hoodie", "Hoodie"], price: 700, level: 2 },
  { id: "batik", slot: "top", name: ["Kemeja Batik", "Batik Shirt"], price: 900, level: 3 },
  { id: "montir", slot: "top", name: ["Baju Montir", "Mechanic Suit"], price: 1200, level: 4 },
  { id: "leather", slot: "top", name: ["Jaket Kulit", "Leather Jacket"], price: 2500, level: 6 },
  { id: "racesuit", slot: "top", name: ["Baju Balap", "Racing Top"], price: 4500, level: 8 },
  { id: "goldsuit", slot: "top", name: ["Baju Balap Emas", "Golden Racing Top"], price: 120000, level: 94 },
  { id: "jeans", slot: "bottom", name: ["Jins", "Jeans"], price: 0, level: 1 },
  { id: "shorts", slot: "bottom", name: ["Celana Pendek", "Shorts"], price: 250, level: 1 },
  { id: "cargo", slot: "bottom", name: ["Celana Kargo", "Cargo Pants"], price: 450, level: 2 },
  { id: "sarong", slot: "bottom", name: ["Sarung", "Sarong"], price: 500, level: 2 },
  { id: "black", slot: "bottom", name: ["Celana Hitam", "Black Pants"], price: 800, level: 3 },
  { id: "racepants", slot: "bottom", name: ["Celana Balap", "Racing Pants"], price: 2500, level: 8 },
  { id: "sneakers", slot: "shoes", name: ["Sepatu Kets", "Sneakers"], price: 0, level: 1 },
  { id: "sandals", slot: "shoes", name: ["Sandal Jepit", "Flip-flops"], price: 100, level: 1 },
  { id: "boots", slot: "shoes", name: ["Sepatu Bot", "Work Boots"], price: 600, level: 3 },
  { id: "hightops", slot: "shoes", name: ["Sepatu Merah", "Red High-tops"], price: 900, level: 4 },
  { id: "raceshoes", slot: "shoes", name: ["Sepatu Balap", "Racing Shoes"], price: 1800, level: 7 },
  { id: "goldshoes", slot: "shoes", name: ["Sepatu Emas", "Golden Shoes"], price: 5000, level: 10 },
  { id: "nohat", slot: "hat", name: ["Tanpa Topi", "No Hat"], price: 0, level: 1 },
  { id: "hijab", slot: "hat", name: ["Hijab", "Hijab"], price: 0, level: 1 },
  { id: "peci", slot: "hat", name: ["Peci", "Peci"], price: 0, level: 1 },
  { id: "cap", slot: "hat", name: ["Topi Garasi", "Garage Cap"], price: 300, level: 1 },
  { id: "beanie", slot: "hat", name: ["Kupluk", "Beanie"], price: 450, level: 2 },
  { id: "headphones", slot: "hat", name: ["Headphone", "Headphones"], price: 1200, level: 4 },
  { id: "helmet", slot: "hat", name: ["Helm Balap", "Racing Helmet"], price: 3500, level: 7 },
  { id: "crown", slot: "hat", name: ["Mahkota", "Crown"], price: 12000, level: 12 },
  { id: "goldhelmet", slot: "hat", name: ["Helm Emas", "Golden Helmet"], price: 85000, level: 69 },
  { id: "noglasses", slot: "glasses", name: ["Tanpa Kacamata", "No Glasses"], price: 0, level: 1 },
  { id: "round", slot: "glasses", name: ["Bulat", "Round"], price: 300, level: 1 },
  { id: "square", slot: "glasses", name: ["Kotak", "Square"], price: 300, level: 1 },
  { id: "shades", slot: "glasses", name: ["Kacamata Hitam", "Sunglasses"], price: 900, level: 3 },
  { id: "aviator", slot: "glasses", name: ["Aviator", "Aviators"], price: 1500, level: 5 },
  { id: "goggles", slot: "glasses", name: ["Kacamata Balap", "Racing Goggles"], price: 2200, level: 6 },
] as const satisfies readonly Cloth[];
export type ClothId<S extends ClothSlot = ClothSlot> = Extract<(typeof clothes)[number], { slot: S }>["id"];
export type Look = { skin: string; hairColor: string; face: (typeof faces)[number]["id"]; hair: (typeof hairs)[number]["id"]; beard: (typeof beards)[number]["id"] } & { [S in ClothSlot]: ClothId<S> };
export const clothSlots = ["top", "bottom", "shoes", "hat", "glasses"] as const satisfies readonly ClothSlot[];
export const DEFAULT_LOOK: Look = { skin: "#d9995f", hairColor: "#2a2422", face: "smile", hair: "short", beard: "none", top: "tee", bottom: "jeans", shoes: "sneakers", hat: "nohat", glasses: "noglasses" };
/** Is every part of this look something the game knows? Used on saves and on input. */
export const validLook = (l: Look) => [[skins.map((x) => x[2]), l?.skin], [hairColors.map((x) => x[2]), l?.hairColor], [faces.map((x) => x.id), l?.face], [hairs.map((x) => x.id), l?.hair], [beards.map((x) => x.id), l?.beard], ...clothSlots.map((s) => [clothes.filter((c) => c.slot === s).map((c) => c.id), l?.[s]])].every(([list, x]) => (list as string[]).includes(x as string));

/** Floors and walls. Bought once, swapped for free. Those with a chain are not for sale: finishing that chain hands them over. */
export type RoomKind = "floor" | "wall";
type RoomStyle = { id: string; kind: RoomKind; name: Text; price: number; level: number; chain?: string };
export const roomStyles = [
  { id: "checker", kind: "floor", name: ["Catur Biru", "Blue Checker"], price: 0, level: 1 },
  { id: "redchecker", kind: "floor", name: ["Catur Merah", "Red Checker"], price: 400, level: 1 },
  { id: "concrete", kind: "floor", name: ["Beton Poles", "Polished Concrete"], price: 500, level: 1 },
  { id: "planks", kind: "floor", name: ["Papan Kayu", "Wood Planks"], price: 900, level: 2 },
  { id: "terracotta", kind: "floor", name: ["Terakota", "Terracotta"], price: 1200, level: 3 },
  { id: "grass", kind: "floor", name: ["Rumput Sintetis", "Artificial Turf"], price: 1500, level: 4 },
  { id: "tegel", kind: "floor", name: ["Tegel Kunci", "Heritage Tiles"], price: 2500, level: 5 },
  { id: "epoxy", kind: "floor", name: ["Epoksi Bengkel", "Workshop Epoxy"], price: 3500, level: 7 },
  { id: "carbon", kind: "floor", name: ["Serat Karbon", "Carbon Fiber"], price: 9000, level: 24 },
  { id: "aquarium", kind: "floor", name: ["Lantai Akuarium", "Aquarium Floor"], price: 18000, level: 36 },
  { id: "goldmarble", kind: "floor", name: ["Marmer Emas", "Golden Marble"], price: 35000, level: 44 },
  { id: "lava", kind: "floor", name: ["Lantai Lava", "Lava Floor"], price: 60000, level: 54 },
  { id: "galaxy", kind: "floor", name: ["Lantai Galaksi", "Galaxy Floor"], price: 80000, level: 65 },
  { id: "ice", kind: "floor", name: ["Es Kristal", "Crystal Ice"], price: 110000, level: 82 },
  { id: "diamonds", kind: "floor", name: ["Lantai Berlian", "Diamond Floor"], price: 180000, level: 96 },
  { id: "showroom", kind: "floor", name: ["Marmer Showroom", "Showroom Marble"], price: 0, level: 1, chain: "dream" },
  { id: "finish", kind: "floor", name: ["Garis Finis", "Finish Line"], price: 0, level: 1, chain: "street" },
  { id: "brick", kind: "wall", name: ["Bata Merah", "Red Brick"], price: 0, level: 1 },
  { id: "whitebrick", kind: "wall", name: ["Bata Putih", "White Brick"], price: 400, level: 1 },
  { id: "mint", kind: "wall", name: ["Cat Mint", "Mint Paint"], price: 500, level: 1 },
  { id: "boards", kind: "wall", name: ["Papan Pinus", "Pine Boards"], price: 900, level: 2 },
  { id: "zinc", kind: "wall", name: ["Seng Biru", "Blue Metal"], price: 1300, level: 3 },
  { id: "kawung", kind: "wall", name: ["Batik Kawung", "Kawung Batik"], price: 2000, level: 4 },
  { id: "stripes", kind: "wall", name: ["Garis Balap", "Racing Stripes"], price: 2800, level: 6 },
  { id: "skyline", kind: "wall", name: ["Kota Malam", "City at Night"], price: 14000, level: 31 },
  { id: "mendung", kind: "wall", name: ["Mega Mendung", "Mega Mendung"], price: 24000, level: 41 },
  { id: "goldwall", kind: "wall", name: ["Panel Emas", "Golden Panels"], price: 45000, level: 48 },
  { id: "bamboo", kind: "wall", name: ["Hutan Bambu", "Bamboo Grove"], price: 65000, level: 58 },
  { id: "candi", kind: "wall", name: ["Batu Candi", "Temple Stone"], price: 90000, level: 72 },
  { id: "aurora", kind: "wall", name: ["Aurora", "Northern Lights"], price: 130000, level: 86 },
  { id: "tools", kind: "wall", name: ["Papan Perkakas", "Tool Board"], price: 0, level: 1, chain: "start" },
  { id: "neon", kind: "wall", name: ["Neon Malam", "Midnight Neon"], price: 0, level: 1, chain: "legend" },
] as const satisfies readonly RoomStyle[];
export type RoomStyleId<K extends RoomKind = RoomKind> = Extract<(typeof roomStyles)[number], { kind: K }>["id"];
export type RoomLook = { [K in RoomKind]: RoomStyleId<K> };
export const DEFAULT_ROOM: RoomLook = { floor: "checker", wall: "brick" };
export const isRoomStyle = <K extends RoomKind>(kind: K, id: unknown): id is RoomStyleId<K> => roomStyles.some((s) => s.kind === kind && s.id === id);

export type EventName = "name_changed" | "goods_filled" | "till_taken" | "shop_task" | "arisan_draw" | "arisan_won" | "touring_done" | "ac_done" | "ac_bus" | "ac_promo" | "ac_hired" | "volt_done" | "volt_lamp" | "volt_ev" | "volt_fitted" | "volt_gear" | "repair_done" | "repair_big" | "repair_judged" | "staff_bonus" | "staff_hired" | "staff_kept" | "payday" | "side_done" | "side_deal" | "interior_done" | "interior_fitted" | "audio_done" | "audio_fitted" | "tax_paid" | "f1_run" | "f1_podium" | "f1_won" | "f1_title" | "nascar_run" | "nascar_podium" | "nascar_won" | "nascar_title" | "secret_met" | "contact_saved" | "secret_visited" | "fair_quiz" | "hrd_hired" | "fair_bought" | "fair_shift" | "dealer_served" | "car_traded" | "carwash_done" | "bus_trip" | "angkot_rented" | "ev_charged" | "car_insured" | "claim_paid" | "truck_rented" | "food_truck" | "truck_upgraded" | "ambulance_rented" | "ambulance_upgraded" | "travel_trip" | "travel_full" | "taxi_ride" | "taxi_perfect" | "lesson_done" | "lesson_perfect" | "license_earned" | "dyno_run" | "dyno_perfect" | "strip_run" | "strip_won" | "engine_built" | "engine_perfect" | "tow_done" | "tow_perfect" | "car_rented" | "chore_done" | "chest_opened" | "junk_dug" | "bay_special" | "special_job" | "oval_run" | "oval_won" | "oval_podium" | "pit_perfect" | "duel_run" | "duel_won" | "block_cleared" | "trail_shop" | "gift_sent" | "gift_loved" | "gift_bow" | "drift_run" | "drift_won" | "drift_perfect" | "quiz_done" | "quiz_right" | "quiz_perfect" | "show_done" | "show_full" | "snack_sold" | "sponsor_signed" | "sponsor_paid" | "sponsor_done" | "sticker_bought" | "sticker_shop" | "sticker_stuck" | "dream_done" | "dream_perfect" | "dream_memory" | "celeb_ride" | "celeb_perfect" | "biz_built" | "biz_grown" | "biz_collected" | "stamp_made" | "passport_page" | "car_photo" | "album_page" | "tires_changed" | "tires_gold" | "set_done" | "pot_entered" | "pot_won" | "champ_race" | "champ_podium" | "champ_won" | "prix_won" | "prix_cup" | "meet_joined" | "friend_made" | "auction_won" | "auction_sold" | "pit_raced" | "car_washed" | "quick_collected" | "plate_on" | "job_started" | "job_collected" | "car_bought" | "car_painted" | "item_bought" | "garage_expanded" | "race_run" | "race_won" | "rim_bought" | "part_bought" | "livery_on" | "engine_upgraded" | "delivery_done" | "street_won" | "spot_cleared" | "perfect_shift" | "clothes_bought" | "style_bought" | "photo_taken" | "box_opened" | "trail_step" | "trail_done" | "crew_hired" | "tour_done" | "show_joined" | "show_won" | "bet_won" | "neighbor_helped" | "garage_shared" | "season_item" | "daily_done" | "story_won" | "story_chapter" | "car_restored";
export type Mission = { id: string; title: Text; event: EventName; target: number; coins: number; credits?: number; /** Only the bigger ones of a day or a week. */ xp?: number };
export const missions: Mission[] = [
  { id: "first-pay", title: ["Terima bayaran pertama", "Get your first pay"], event: "job_collected", target: 1, coins: 150 },
  { id: "new-look", title: ["Cat satu mobil", "Paint a car"], event: "car_painted", target: 1, coins: 300 },
  { id: "warm-up", title: ["Ikut satu balapan", "Run a race"], event: "race_run", target: 1, coins: 150 },
  { id: "decorate", title: ["Beli 3 barang garasi", "Buy 3 garage items"], event: "item_bought", target: 3, coins: 250 },
  { id: "regulars", title: ["Selesaikan 10 pekerjaan", "Finish 10 jobs"], event: "job_collected", target: 10, coins: 500 },
  { id: "bay-special", title: ["Pasang satu lapak khusus", "Set up a special work bay"], event: "bay_special", target: 1, coins: 800 },
  { id: "bay-busy", title: ["Selesaikan 25 pekerjaan di lapak khususnya", "Finish 25 jobs in the bay made for them"], event: "special_job", target: 25, coins: 3000, credits: 1 },
  { id: "first-hire", title: ["Ajak satu karyawan", "Hire an employee"], event: "crew_hired", target: 1, coins: 400 },
  { id: "full-crew", title: ["Ajak semua karyawan", "Hire every employee"], event: "crew_hired", target: 6, coins: 5000, credits: 3 },
  { id: "winner", title: ["Menang 3 balapan", "Win 3 races"], event: "race_won", target: 3, coins: 600 },
  { id: "team-race", title: ["Menang satu balapan Grand Prix", "Win a Grand Prix race"], event: "prix_won", target: 1, coins: 500 },
  { id: "team-cup", title: ["Rebut satu piala Grand Prix", "Win a Grand Prix cup"], event: "prix_cup", target: 1, coins: 1200, credits: 1 },
  { id: "team-champ", title: ["Rebut 10 piala Grand Prix", "Win 10 Grand Prix cups"], event: "prix_cup", target: 10, coins: 6000, credits: 3 },
  { id: "season-race", title: ["Jadi tercepat di satu seri kejuaraan", "Win one race of a championship"], event: "champ_race", target: 1, coins: 500 },
  { id: "season-podium", title: ["Naik podium di akhir musim kejuaraan", "End a championship on the podium"], event: "champ_podium", target: 1, coins: 1000, credits: 1 },
  { id: "season-gold", title: ["Juara umum kejuaraan 5 kali", "Win 5 championships"], event: "champ_won", target: 5, coins: 6000, credits: 3 },
  { id: "pot-try", title: ["Ikut balapan taruhan koin", "Enter a coin race"], event: "pot_entered", target: 1, coins: 300 },
  { id: "pot-win", title: ["Bawa pulang satu patungan koin", "Take home the pot of a coin race"], event: "pot_won", target: 1, coins: 600 },
  { id: "pot-ten", title: ["Menangkan 10 balapan taruhan koin", "Win 10 coin races"], event: "pot_won", target: 10, coins: 5000, credits: 2 },
  { id: "sticker-first", title: ["Beli stiker di toko oleh-oleh", "Buy a sticker in a souvenir shop"], event: "sticker_bought", target: 1, coins: 300 },
  { id: "sticker-stick", title: ["Tempel 5 stiker di pintu garasi atau kotak perkakas", "Put 5 stickers on your garage door or toolbox"], event: "sticker_stuck", target: 5, coins: 800 },
  { id: "sticker-shops", title: ["Lengkapi stiker dari 4 toko oleh-oleh", "Collect all stickers of 4 souvenir shops"], event: "sticker_shop", target: 4, coins: 3000, credits: 2 },
  { id: "gift-first", title: ["Kirim kado pertama ke tetangga", "Send a neighbor your first gift"], event: "gift_sent", target: 1, coins: 200 },
  { id: "gift-loved", title: ["Kirim 25 kado kesukaan tetangga", "Send 25 gifts that a neighbor loves"], event: "gift_loved", target: 25, coins: 4000, credits: 1 },
  { id: "gift-bows", title: ["Kumpulkan 15 pita persahabatan", "Collect 15 bows of friendship"], event: "gift_bow", target: 15, coins: 6000, credits: 2 },
  { id: "oval-first", title: ["Selesaikan balapan oval pertamamu", "Finish your first oval race"], event: "oval_run", target: 1, coins: 500 },
  { id: "insure-first", title: ["Asuransikan satu mobil", "Insure a car"], event: "car_insured", target: 1, coins: 300 },
  { id: "insure-claims", title: ["Ajukan 10 klaim asuransi", "Make 10 insurance claims"], event: "claim_paid", target: 10, coins: 3000, credits: 1 },
  { id: "wash-first", title: ["Cuci mobil pelanggan pertama di cucianmu", "Wash the first car at your car wash"], event: "carwash_done", target: 1, coins: 300 },
  { id: "wash-many", title: ["Cuci 200 mobil di cucianmu", "Wash 200 cars at your car wash"], event: "carwash_done", target: 200, coins: 7000, credits: 2 },
  { id: "audio-first", title: ["Selesaikan pemasangan audio pertama", "Finish the first job at your audio shop"], event: "audio_done", target: 1, coins: 400 },
  { id: "audio-many", title: ["Selesaikan 150 pemasangan audio", "Finish 150 jobs at your audio shop"], event: "audio_done", target: 150, coins: 8000, credits: 2 },
  { id: "audio-own", title: ["Pasang audio di mobilmu sendiri", "Fit audio in a car of your own"], event: "audio_fitted", target: 1, coins: 300 },
  { id: "interior-first", title: ["Selesaikan pengerjaan interior pertama", "Finish the first job at your interior shop"], event: "interior_done", target: 1, coins: 400 },
  { id: "interior-many", title: ["Selesaikan 150 pengerjaan interior", "Finish 150 jobs at your interior shop"], event: "interior_done", target: 150, coins: 8000, credits: 2 },
  { id: "interior-own", title: ["Permak interior mobilmu sendiri", "Redo the cabin of a car of your own"], event: "interior_fitted", target: 1, coins: 300 },
  { id: "ac-first", title: ["Selesaikan servis AC pertama di bengkelmu", "Finish the first service at your AC shop"], event: "ac_done", target: 1, coins: 500 },
  { id: "ac-many", title: ["Selesaikan 300 servis AC", "Finish 300 services at your AC shop"], event: "ac_done", target: 300, coins: 10000, credits: 3 },
  { id: "volt-first", title: ["Selesaikan mobil pertama di bengkel kelistrikanmu", "Finish the first car at your electrics shop"], event: "volt_done", target: 1, coins: 500 },
  { id: "volt-many", title: ["Selesaikan 300 mobil di bengkel kelistrikanmu", "Finish 300 cars at your electrics shop"], event: "volt_done", target: 300, coins: 10000, credits: 3 },
  { id: "repair-first", title: ["Selesaikan kendaraan pertama di bengkel mobilmu", "Finish the first vehicle at your workshop"], event: "repair_done", target: 1, coins: 600 },
  { id: "repair-big", title: ["Servis 25 truk atau bus di bengkel mobilmu", "Service 25 trucks or coaches at your workshop"], event: "repair_big", target: 25, coins: 3000, credits: 1 },
  { id: "repair-many", title: ["Selesaikan 300 kendaraan di bengkel mobilmu", "Finish 300 vehicles at your workshop"], event: "repair_done", target: 300, coins: 11000, credits: 3 },
  { id: "volt-lamp", title: ["Pasang lampu baru di mobilmu sendiri", "Fit new lamps in a car of your own"], event: "volt_fitted", target: 1, coins: 600 },
  { id: "staff-hired", title: ["Terima 5 karyawan baru", "Take on 5 new people"], event: "staff_hired", target: 5, coins: 1500, credits: 1 },
  { id: "ac-bus", title: ["Dinginkan 40 bus di bengkel AC-mu", "Cool down 40 coaches at your AC shop"], event: "ac_bus", target: 40, coins: 6000, credits: 2 },
  { id: "ac-crew", title: ["Rekrut 8 teknisi AC", "Hire 8 AC technicians"], event: "ac_hired", target: 8, coins: 4000, credits: 1 },
  { id: "side-first", title: ["Selesaikan side job pertamamu", "Finish your first side job"], event: "side_done", target: 1, coins: 300 },
  { id: "side-many", title: ["Selesaikan 50 side job", "Finish 50 side jobs"], event: "side_done", target: 50, coins: 8000, credits: 3 },
  { id: "side-deal", title: ["Menangkan 15 nego gaji di atas tarif normal", "Win 15 pay talks above the usual rate"], event: "side_deal", target: 15, coins: 5000, credits: 2 },
  { id: "tax-good", title: ["Bayar pajak 8 kali", "Pay your taxes 8 times"], event: "tax_paid", target: 8, coins: 2500, credits: 1 },
  { id: "bus-first", title: ["Berangkatkan bus AKAP pertamamu", "Send out your first coach"], event: "bus_trip", target: 1, coins: 500 },
  { id: "bus-many", title: ["Berangkatkan bus 100 kali", "Send out coaches 100 times"], event: "bus_trip", target: 100, coins: 9000, credits: 2 },
  { id: "angkot-first", title: ["Sewakan angkot pertamamu", "Rent out your first angkot"], event: "angkot_rented", target: 1, coins: 400 },
  { id: "angkot-many", title: ["Sewakan angkot 60 kali", "Rent out angkots 60 times"], event: "angkot_rented", target: 60, coins: 7000, credits: 2 },
  { id: "truck-first", title: ["Sewakan truk pertamamu", "Rent out your first truck"], event: "truck_rented", target: 1, coins: 450 },
  { id: "truck-food", title: ["Buka food truck 15 kali", "Open the food truck 15 times"], event: "food_truck", target: 15, coins: 5000, credits: 1 },
  { id: "truck-many", title: ["Sewakan truk 60 kali", "Rent out trucks 60 times"], event: "truck_rented", target: 60, coins: 8000, credits: 2 },
  { id: "truck-upgrade", title: ["Ganti trukmu dengan yang lebih besar 6 kali", "Trade up your trucks 6 times"], event: "truck_upgraded", target: 6, coins: 8000, credits: 1 },
  { id: "aid-first", title: ["Sewakan ambulans pertamamu", "Rent out your first ambulance"], event: "ambulance_rented", target: 1, coins: 400 },
  { id: "aid-many", title: ["Sewakan ambulans 50 kali", "Rent out ambulances 50 times"], event: "ambulance_rented", target: 50, coins: 7000, credits: 2 },
  { id: "aid-upgrade", title: ["Ganti ambulansmu dengan yang lebih bagus 5 kali", "Trade up your ambulances 5 times"], event: "ambulance_upgraded", target: 5, coins: 6000, credits: 1 },
  { id: "travel-first", title: ["Berangkatkan travel pertamamu", "Send out your first travel van"], event: "travel_trip", target: 1, coins: 400 },
  { id: "travel-many", title: ["Berangkatkan travel 60 kali", "Send out travel vans 60 times"], event: "travel_trip", target: 60, coins: 7000, credits: 2 },
  { id: "travel-full", title: ["Berangkatkan 25 travel yang penuh", "Send out 25 full travel vans"], event: "travel_full", target: 25, coins: 4500, credits: 1 },
  { id: "taxi-first", title: ["Antar penumpang taxi online pertamamu", "Drive your first online taxi passenger"], event: "taxi_ride", target: 1, coins: 400 },
  { id: "taxi-many", title: ["Antar 50 penumpang taxi online", "Drive 50 online taxi passengers"], event: "taxi_ride", target: 50, coins: 7000, credits: 2 },
  { id: "taxi-perfect", title: ["Dapat rating 5,0 dari 20 penumpang", "Get a rating of 5.0 from 20 passengers"], event: "taxi_perfect", target: 20, coins: 6000, credits: 1 },
  { id: "school-first", title: ["Lulus satu pelajaran mengemudi", "Pass a driving lesson"], event: "lesson_done", target: 1, coins: 300 },
  { id: "school-perfect", title: ["Dapat 15 kali tiga bintang di sekolah mengemudi", "Get three stars 15 times at the driving school"], event: "lesson_perfect", target: 15, coins: 5000, credits: 1 },
  { id: "school-license", title: ["Punya ketiga SIM", "Hold all three licenses"], event: "license_earned", target: 3, coins: 9000, credits: 2 },
  { id: "dyno-first", title: ["Uji tenaga satu mobil", "Test the power of a car"], event: "dyno_run", target: 1, coins: 400 },
  { id: "dyno-perfect", title: ["Dapat 20 uji tenaga bintang tiga", "Get 20 power tests with three stars"], event: "dyno_perfect", target: 20, coins: 5000, credits: 1 },
  { id: "strip-first", title: ["Menangkan drag jarak pertamamu", "Win your first distance drag race"], event: "strip_won", target: 1, coins: 500 },
  { id: "strip-wins", title: ["Menangkan 15 drag jarak", "Win 15 distance drag races"], event: "strip_won", target: 15, coins: 5000, credits: 1 },
  { id: "f1-first", title: ["Selesaikan balapan F1 pertamamu", "Finish your first F1 race"], event: "f1_run", target: 1, coins: 800 },
  { id: "f1-podium", title: ["Raih 12 piala F1", "Win 12 F1 trophies"], event: "f1_podium", target: 12, coins: 9000, credits: 2 },
  { id: "f1-title", title: ["Jadi juara dunia F1", "Become F1 world champion"], event: "f1_title", target: 1, coins: 15000, credits: 4 },
  { id: "nascar-first", title: ["Selesaikan balapan NASCAR pertamamu", "Finish your first NASCAR race"], event: "nascar_run", target: 1, coins: 600 },
  { id: "nascar-podium", title: ["Raih 12 piala NASCAR", "Win 12 NASCAR trophies"], event: "nascar_podium", target: 12, coins: 7000, credits: 2 },
  { id: "nascar-title", title: ["Jadi juara dunia NASCAR", "Become NASCAR world champion"], event: "nascar_title", target: 1, coins: 10000, credits: 3 },
  { id: "oval-podium", title: ["Naik podium oval 10 kali", "Reach the podium of an oval 10 times"], event: "oval_podium", target: 10, coins: 5000, credits: 1 },
  { id: "pit-perfect", title: ["Ganti keempat ban dengan sempurna di 5 pit stop", "Change all four tires perfectly at 5 pit stops"], event: "pit_perfect", target: 5, coins: 4000, credits: 1 },
  { id: "drift-first", title: ["Selesaikan balapan drift pertamamu", "Finish your first drift race"], event: "drift_run", target: 1, coins: 400 },
  { id: "drift-perfect", title: ["Lewati 100 tikungan dengan drift sempurna", "Slide perfectly through 100 corners"], event: "drift_perfect", target: 100, coins: 4000, credits: 1 },
  { id: "drift-wins", title: ["Menangkan 15 balapan drift", "Win 15 drift races"], event: "drift_won", target: 15, coins: 6000, credits: 2 },
  { id: "quiz-first", title: ["Selesaikan kuis mobil pertamamu", "Finish your first car quiz"], event: "quiz_done", target: 1, coins: 250 },
  { id: "quiz-right", title: ["Jawab 100 soal kuis dengan benar", "Answer 100 quiz questions right"], event: "quiz_right", target: 100, coins: 3000, credits: 1 },
  { id: "quiz-perfect", title: ["Raih 10 dari 10 di 5 kuis", "Get ten out of ten in 5 quizzes"], event: "quiz_perfect", target: 5, coins: 4000, credits: 2 },
  { id: "cinema-first", title: ["Putar film pertamamu di bioskop drive-in", "Show your first film at the drive-in"], event: "show_done", target: 1, coins: 400 },
  { id: "cinema-stars", title: ["Raih 3 bintang di 10 pertunjukan", "Earn 3 stars in 10 shows"], event: "show_full", target: 10, coins: 3000, credits: 1 },
  { id: "cinema-snacks", title: ["Antar 200 jajanan ke mobil penonton", "Bring 200 snacks to the cars"], event: "snack_sold", target: 200, coins: 4000, credits: 2 },
  { id: "sponsor-first", title: ["Tanda tangani kontrak sponsor", "Sign a contract with a sponsor"], event: "sponsor_signed", target: 1, coins: 400 },
  { id: "sponsor-pay", title: ["Terima 6 bayaran mingguan dari sponsor", "Get 6 weekly payments from sponsors"], event: "sponsor_paid", target: 6, coins: 2500, credits: 1 },
  { id: "sponsor-loyal", title: ["Selesaikan 5 kontrak tanpa minggu yang terlewat", "Finish 5 contracts without missing a week"], event: "sponsor_done", target: 5, coins: 5000, credits: 3 },
  { id: "dream-first", title: ["Wujudkan satu mobil impian", "Build a dream car"], event: "dream_done", target: 1, coins: 500 },
  { id: "dream-perfect", title: ["Dapat 3 bintang untuk 6 mobil impian", "Get 3 stars for 6 dream cars"], event: "dream_perfect", target: 6, coins: 3000, credits: 2 },
  { id: "dream-memory", title: ["Wujudkan 5 mobil impian dari ingatan", "Build 5 dream cars from memory"], event: "dream_memory", target: 5, coins: 4000, credits: 2 },
  { id: "bench-first", title: ["Rakit satu mesin sampai hidup", "Build an engine until it runs"], event: "engine_built", target: 1, coins: 600 },
  { id: "bench-many", title: ["Rakit 25 mesin", "Build 25 engines"], event: "engine_built", target: 25, coins: 8000, credits: 2 },
  { id: "tow-first", title: ["Derek satu mobil mogok", "Tow a car that broke down"], event: "tow_done", target: 1, coins: 500 },
  { id: "tow-many", title: ["Derek 30 mobil", "Tow 30 cars"], event: "tow_done", target: 30, coins: 7000, credits: 2 },
  { id: "rent-first", title: ["Sewakan satu mobil", "Rent out a car"], event: "car_rented", target: 1, coins: 400 },
  { id: "rent-many", title: ["Sewakan mobil 25 kali", "Rent out a car 25 times"], event: "car_rented", target: 25, coins: 6000, credits: 2 },
  { id: "celeb-first", title: ["Antar satu tamu istimewa", "Drive a special guest"], event: "celeb_ride", target: 1, coins: 500 },
  { id: "celeb-perfect", title: ["Dapat 3 bintang dari 5 tamu istimewa", "Get 3 stars from 5 special guests"], event: "celeb_perfect", target: 5, coins: 3000, credits: 2 },
  { id: "celeb-many", title: ["Antar 30 tamu istimewa", "Drive 30 special guests"], event: "celeb_ride", target: 30, coins: 8000, credits: 3 },
  { id: "biz-first", title: ["Bangun usaha pertamamu di kota", "Build your first business in town"], event: "biz_built", target: 1, coins: 400 },
  { id: "biz-five", title: ["Punya 5 usaha", "Own 5 businesses"], event: "biz_built", target: 5, coins: 4000, credits: 1 },
  { id: "biz-grow", title: ["Tingkatkan usahamu 10 kali", "Upgrade your businesses 10 times"], event: "biz_grown", target: 10, coins: 6000, credits: 2 },
  { id: "biz-collect", title: ["Ambil koin dari usaha 50 kali", "Collect from businesses 50 times"], event: "biz_collected", target: 50, coins: 5000, credits: 1 },
  { id: "stamp-five", title: ["Beri 5 cap di paspormu", "Put 5 stamps in your passport"], event: "stamp_made", target: 5, coins: 300 },
  { id: "stamp-many", title: ["Beri 25 cap di paspormu", "Put 25 stamps in your passport"], event: "stamp_made", target: 25, coins: 2500, credits: 1 },
  { id: "stamp-page", title: ["Penuhi 3 halaman paspor", "Fill 3 pages of the passport"], event: "passport_page", target: 3, coins: 4000, credits: 2 },
  { id: "album-car", title: ["Foto mobilmu di salah satu kota", "Photograph your car in one of the towns"], event: "car_photo", target: 1, coins: 200 },
  { id: "album-one", title: ["Penuhi satu halaman album", "Fill a page of the album"], event: "album_page", target: 1, coins: 500 },
  { id: "album-five", title: ["Penuhi 5 halaman album", "Fill 5 pages of the album"], event: "album_page", target: 5, coins: 4000, credits: 2 },
  { id: "tires-try", title: ["Main ganti ban", "Play a tire change"], event: "tires_changed", target: 1, coins: 200 },
  { id: "tires-gold", title: ["Raih medali emas ganti ban", "Win gold in a tire change"], event: "tires_gold", target: 1, coins: 500 },
  { id: "tires-twenty", title: ["Raih 20 medali emas ganti ban", "Win gold in 20 tire changes"], event: "tires_gold", target: 20, coins: 4000, credits: 2 },
  { id: "set-first", title: ["Lengkapi satu koleksi mobil", "Complete a car set"], event: "set_done", target: 1, coins: 500 },
  { id: "set-five", title: ["Lengkapi 5 koleksi mobil", "Complete 5 car sets"], event: "set_done", target: 5, coins: 5000, credits: 3 },
  { id: "second-car", title: ["Beli satu mobil", "Buy a car"], event: "car_bought", target: 1, coins: 500 },
  { id: "first-plate", title: ["Pasang pelat nomormu sendiri", "Put on a number plate of your own"], event: "plate_on", target: 1, coins: 200 },
  { id: "first-wash", title: ["Cuci mobilmu sendiri", "Wash your own car"], event: "car_washed", target: 1, coins: 200 },
  { id: "first-livery", title: ["Pasang livery di mobilmu", "Put a livery on your car"], event: "livery_on", target: 1, coins: 300 },
  { id: "fresh-rims", title: ["Pasang pelek baru", "Fit new rims"], event: "rim_bought", target: 1, coins: 300 },
  { id: "fresh-part", title: ["Beli satu part mobil", "Buy a car part"], event: "part_bought", target: 1, coins: 300 },
  { id: "fresh-clothes", title: ["Beli pakaian untuk avatarmu", "Buy clothes for your avatar"], event: "clothes_bought", target: 1, coins: 200 },
  { id: "say-cheese", title: ["Ambil satu foto garasi", "Take a photo of your garage"], event: "photo_taken", target: 1, coins: 200 },
  { id: "lucky", title: ["Buka 5 kotak kejutan", "Open 5 surprise boxes"], event: "box_opened", target: 5, coins: 500 },
  { id: "wanderer", title: ["Lewati 15 titik di petualangan", "Pass 15 stops on an adventure"], event: "trail_step", target: 15, coins: 400 },
  { id: "road-crew", title: ["Bereskan 5 rintangan di petualangan", "Deal with 5 obstacles on an adventure"], event: "block_cleared", target: 5, coins: 600 },
  { id: "road-shopper", title: ["Beli bekal di toko petualangan", "Buy something in a shop on an adventure"], event: "trail_shop", target: 1, coins: 200 },
  { id: "explorer", title: ["Tamatkan satu petualangan", "Finish an adventure"], event: "trail_done", target: 1, coins: 1000, credits: 2 },
  { id: "landlord", title: ["Perluas garasi 5 kali", "Expand your garage 5 times"], event: "garage_expanded", target: 5, coins: 5000, credits: 3 },
  { id: "more-power", title: ["Upgrade mesin 3 kali", "Upgrade an engine 3 times"], event: "engine_upgraded", target: 3, coins: 800 },
  { id: "more-room", title: ["Perluas garasi", "Expand the garage"], event: "garage_expanded", target: 1, coins: 1000 },
  { id: "first-delivery", title: ["Antar satu barang", "Make a delivery"], event: "delivery_done", target: 1, coins: 200 },
  { id: "first-tour", title: ["Ajak penumpang jalan-jalan", "Take passengers on a trip"], event: "tour_done", target: 1, coins: 300 },
  { id: "tour-guide", title: ["Selesaikan 10 perjalanan", "Finish 10 trips"], event: "tour_done", target: 10, coins: 3000, credits: 2 },
  { id: "street-name", title: ["Taklukkan satu tempat di peta", "Clear a place on the map"], event: "spot_cleared", target: 1, coins: 600, credits: 1 },
  { id: "busy-shop", title: ["Selesaikan 50 pekerjaan", "Finish 50 jobs"], event: "job_collected", target: 50, coins: 2500, credits: 1 },
  { id: "courier", title: ["Antar 15 barang", "Make 15 deliveries"], event: "delivery_done", target: 15, coins: 1500, credits: 1 },
  { id: "first-show", title: ["Ikut satu kontes mobil", "Enter a car show"], event: "show_joined", target: 1, coins: 300 },
  { id: "show-star", title: ["Juara satu di kontes mobil", "Win a car show"], event: "show_won", target: 1, coins: 1000, credits: 1 },
  { id: "show-king", title: ["Juara satu 10 kali di kontes mobil", "Win 10 car shows"], event: "show_won", target: 10, coins: 6000, credits: 3 },
  { id: "first-help", title: ["Bantu seorang tetangga sampai beres", "Finish the chores of a neighbor"], event: "neighbor_helped", target: 1, coins: 300 },
  { id: "good-neighbor", title: ["Bantu tetangga 30 kali", "Help neighbors 30 times"], event: "neighbor_helped", target: 30, coins: 4000 },
  { id: "first-duel", title: ["Balapan lawan teman 1 kali", "Race against a friend"], event: "duel_run", target: 1, coins: 400 },
  { id: "first-share", title: ["Buat file garasimu untuk teman", "Make a file of your garage for a friend"], event: "garage_shared", target: 1, coins: 300 },
  { id: "season-one", title: ["Tukar satu barang di acara musiman", "Trade for an item in a seasonal event"], event: "season_item", target: 1, coins: 500 },
  { id: "season-nine", title: ["Tukar 9 barang di acara musiman", "Trade for 9 items in seasonal events"], event: "season_item", target: 9, coins: 5000, credits: 2 },
  { id: "first-bet", title: ["Menangkan mobil lawan", "Win a car from a rival"], event: "bet_won", target: 1, coins: 1000 },
  { id: "bet-king", title: ["Menangkan 5 mobil lawan", "Win 5 cars from rivals"], event: "bet_won", target: 5, coins: 8000 },
  { id: "story-one", title: ["Tamatkan satu bab cerita", "Finish a chapter of the story"], event: "story_chapter", target: 1, coins: 500 },
  { id: "story-ten", title: ["Tamatkan 10 bab cerita", "Finish 10 story chapters"], event: "story_chapter", target: 10, coins: 3000, credits: 2 },
  { id: "story-all", title: ["Tamatkan 30 bab cerita", "Finish 30 story chapters"], event: "story_chapter", target: 30, coins: 10000, credits: 5 },
  { id: "story-sixty", title: ["Tamatkan 60 bab cerita", "Finish 60 story chapters"], event: "story_chapter", target: 60, coins: 20000, credits: 10 },
  { id: "quick-ten", title: ["Ambil 10 bayaran dengan cepat", "Collect 10 jobs quickly"], event: "quick_collected", target: 10, coins: 600 },
  { id: "quick-many", title: ["Ambil 60 bayaran dengan cepat", "Collect 60 jobs quickly"], event: "quick_collected", target: 60, coins: 2500, credits: 2 },
  { id: "first-pit", title: ["Balapan bersama kru balap", "Race with a race crew"], event: "pit_raced", target: 1, coins: 300 },
  { id: "pit-many", title: ["Balapan 25 kali bersama kru", "Run 25 races with your crew"], event: "pit_raced", target: 25, coins: 1500 },
  { id: "pit-master", title: ["Balapan 100 kali bersama kru", "Run 100 races with your crew"], event: "pit_raced", target: 100, coins: 4000, credits: 2 },
  { id: "first-gavel", title: ["Menangkan satu lelang mobil", "Win a car at the auction"], event: "auction_won", target: 1, coins: 800 },
  { id: "gavel-ten", title: ["Menangkan 10 lelang mobil", "Win 10 cars at the auction"], event: "auction_won", target: 10, coins: 5000, credits: 3 },
  { id: "first-consign", title: ["Jual satu mobil lewat lelang", "Sell a car at the auction"], event: "auction_sold", target: 1, coins: 800 },
  { id: "first-meet", title: ["Ikut kopdar atau Sunmori", "Join a car meet"], event: "meet_joined", target: 1, coins: 400 },
  { id: "meet-ten", title: ["Ikut kopdar atau Sunmori 10 kali", "Join 10 car meets"], event: "meet_joined", target: 10, coins: 2500, credits: 2 },
  { id: "circle-ten", title: ["Kenal 10 orang di kopdar", "Get to know 10 people at the meets"], event: "friend_made", target: 10, coins: 1500, credits: 1 },
  { id: "circle-all", title: ["Kenal semua 20 orang di kopdar", "Get to know all 20 people at the meets"], event: "friend_made", target: 20, coins: 5000, credits: 3 },
  { id: "wash-ten", title: ["Cuci mobil 10 kali", "Wash cars 10 times"], event: "car_washed", target: 10, coins: 800 },
  { id: "wash-fifty", title: ["Cuci mobil 50 kali", "Wash cars 50 times"], event: "car_washed", target: 50, coins: 3000, credits: 2 },
  { id: "first-wreck", title: ["Perbaiki satu mobil rongsokan", "Restore a wreck"], event: "car_restored", target: 1, coins: 1000, credits: 1 },
  { id: "wreck-five", title: ["Perbaiki 5 mobil rongsokan", "Restore 5 wrecks"], event: "car_restored", target: 5, coins: 6000, credits: 3 },
  { id: "legend", title: ["Taklukkan kelima tempat", "Clear all five places"], event: "spot_cleared", target: 5, coins: 6000, credits: 3 },
  { id: "full-build", title: ["Beli 8 part mobil", "Buy 8 car parts"], event: "part_bought", target: 8, coins: 2500 },
  { id: "full-closet", title: ["Kumpulkan 10 pakaian", "Collect 10 pieces of clothing"], event: "clothes_bought", target: 10, coins: 2500, credits: 1 },
  { id: "collector", title: ["Beli 4 mobil", "Buy 4 cars"], event: "car_bought", target: 4, coins: 5000, credits: 2 },
];

/**
 * Stories in steps, told by Mang Ujang. Only the current step counts, from the moment it opens.
 * ever: things you can run out of, like expanding the lot. Those count from the start of the game, so nobody gets stuck.
 */
export type ChainStep = { title: Text; note: Text; event: EventName; target: number; coins: number; ever?: true };
export type Chain = { id: string; name: Text; level: number; steps: ChainStep[]; credits: number; /** The floor or wall that comes with the last step. */ style?: RoomStyleId };
export const chains: Chain[] = [
  { id: "start", name: ["Garasi Baru", "The New Garage"], level: 1, credits: 1, style: "tools", steps: [
    { title: ["Selesaikan 3 pekerjaan", "Finish 3 jobs"], note: ["Pelanggan datang kalau lapaknya ramai. Ayo mulai dari yang kecil.", "Customers come to a busy bay. Let's start small."], event: "job_collected", target: 3, coins: 150 },
    { title: ["Beli lantai atau dinding baru", "Buy a new floor or wall"], note: ["Garasi ini perlu wajah baru. Buka Tata, lalu Ruangan.", "This place needs a fresh face. Open Edit, then Room."], event: "style_bought", target: 1, coins: 300, ever: true },
    { title: ["Beli 2 barang garasi", "Buy 2 garage items"], note: ["Masih kosong begini. Isi sedikit, biar betah.", "Still so empty. Put something in it."], event: "item_bought", target: 2, coins: 250 },
    { title: ["Antar 2 barang", "Make 2 deliveries"], note: ["Tetangga mulai kenal kita. Sekalian antar pesanan mereka.", "The neighbors know us now. Bring them their orders."], event: "delivery_done", target: 2, coins: 300 },
  ] },
  { id: "dream", name: ["Mobil Impian", "The Dream Car"], level: 2, credits: 1, style: "showroom", steps: [
    { title: ["Cat satu mobil", "Paint a car"], note: ["Mobil impian selalu dimulai dari warnanya.", "Every dream car starts with its color."], event: "car_painted", target: 1, coins: 250 },
    { title: ["Beli satu set pelek", "Buy a set of rims"], note: ["Pelek itu sepatunya mobil. Jangan asal.", "Rims are the shoes of a car. Choose well."], event: "rim_bought", target: 1, coins: 350 },
    { title: ["Beli 2 part mobil", "Buy 2 car parts"], note: ["Bodi, lampu, kaca, ban, suspensi. Pilih dua yang kamu suka.", "Body, lights, windows, tires, suspension. Pick any two."], event: "part_bought", target: 2, coins: 500 },
    { title: ["Upgrade mesin sekali", "Upgrade an engine once"], note: ["Ganteng saja tidak cukup. Buka kapnya.", "Looks are not enough. Open the hood."], event: "engine_upgraded", target: 1, coins: 500 },
    { title: ["Menang 3 balapan", "Win 3 races"], note: ["Sekarang tunjukkan ke orang-orang.", "Now show it to everyone."], event: "race_won", target: 3, coins: 700 },
  ] },
  { id: "courier", name: ["Kurir Andalan", "The Trusted Courier"], level: 3, credits: 2, steps: [
    { title: ["Antar 3 barang", "Make 3 deliveries"], note: ["Toko sebelah butuh kurir. Kita punya mobil, kan?", "The shop next door needs a courier. We have a car, right?"], event: "delivery_done", target: 3, coins: 400 },
    { title: ["Selesaikan 5 pekerjaan", "Finish 5 jobs"], note: ["Jangan sampai lapaknya terlantar gara-gara sering keluar.", "Don't let the bay go cold while you are out."], event: "job_collected", target: 5, coins: 450 },
    { title: ["Beli satu mobil lagi", "Buy one more car"], note: ["Satu mobil untuk antar, satu untuk balap. Adil.", "One car for work, one for races. Fair enough."], event: "car_bought", target: 1, coins: 900 },
    { title: ["Antar 8 barang", "Make 8 deliveries"], note: ["Semua orang di kota sudah hafal suara mesinmu.", "The whole town knows the sound of your engine."], event: "delivery_done", target: 8, coins: 1200 },
  ] },
  { id: "street", name: ["Raja Jalanan", "King of the Street"], level: 4, credits: 2, style: "finish", steps: [
    { title: ["Ikut 3 balapan atau latihan", "Run 3 races or practice laps"], note: ["Pemanasan dulu. Hafalkan garis putihnya.", "Warm up first. Get to know that white line."], event: "race_run", target: 3, coins: 300 },
    { title: ["Oper gigi sempurna 8 kali", "Make 8 perfect shifts"], note: ["Yang menang bukan yang paling kuat, tapi yang paling pas.", "It's not power that wins, it's timing."], event: "perfect_shift", target: 8, coins: 600 },
    { title: ["Upgrade mesin 2 kali", "Upgrade engines twice"], note: ["Lawan berikutnya tidak main-main.", "The next ones mean business."], event: "engine_upgraded", target: 2, coins: 900 },
    { title: ["Menang 5 kali di peta kota", "Win 5 times on the town map"], note: ["Keliling kota, cari lawan. Namamu mulai disebut-sebut.", "Go around town. People are starting to talk."], event: "street_won", target: 5, coins: 1200 },
    { title: ["Taklukkan 2 tempat di peta", "Clear 2 places on the map"], note: ["Dua tempat lagi, dan jalanan ini milikmu.", "Two places, and these streets are yours."], event: "spot_cleared", target: 2, coins: 1800, ever: true },
  ] },
  { id: "legend", name: ["Bengkel Legendaris", "The Legendary Workshop"], level: 8, credits: 4, style: "neon", steps: [
    { title: ["Selesaikan 15 pekerjaan", "Finish 15 jobs"], note: ["Bengkel besar dibangun dari pekerjaan kecil.", "Big workshops are built on small jobs."], event: "job_collected", target: 15, coins: 1500 },
    { title: ["Perluas garasi 2 kali", "Expand the garage twice"], note: ["Sudah sempit. Bongkar temboknya.", "It's cramped in here. Knock down that wall."], event: "garage_expanded", target: 2, coins: 2500, ever: true },
    { title: ["Beli 5 barang garasi", "Buy 5 garage items"], note: ["Ruang seluas ini jangan dibiarkan kosong.", "Don't leave all this space empty."], event: "item_bought", target: 5, coins: 1200 },
    { title: ["Kumpulkan 5 pakaian", "Collect 5 pieces of clothing"], note: ["Bos bengkel terkenal harus berpenampilan.", "The boss of a famous shop has to look the part."], event: "clothes_bought", target: 5, coins: 1500, ever: true },
    { title: ["Beli 2 mobil", "Buy 2 cars"], note: ["Terakhir: isi garasimu sampai orang berhenti di depan.", "Last one: fill the garage until people stop and stare."], event: "car_bought", target: 2, coins: 5000 },
  ] },
];

/** Three of these come up each day, with two more from the list below. Everyone gets the same three. */
export const dailyPool: Mission[] = [
  { id: "d-jobs", title: ["Selesaikan 3 pekerjaan", "Finish 3 jobs"], event: "job_collected", target: 3, coins: 150 },
  { id: "d-deliver", title: ["Antar 2 barang", "Make 2 deliveries"], event: "delivery_done", target: 2, coins: 150 },
  { id: "d-win", title: ["Menang 2 balapan", "Win 2 races"], event: "race_won", target: 2, coins: 200 },
  { id: "d-street", title: ["Menang sekali di peta kota", "Win once on the town map"], event: "street_won", target: 1, coins: 200 },
  { id: "d-perfect", title: ["Oper gigi sempurna 5 kali", "Make 5 perfect shifts"], event: "perfect_shift", target: 5, coins: 150 },
  { id: "d-run", title: ["Ikut 3 balapan atau latihan", "Run 3 races or practice laps"], event: "race_run", target: 3, coins: 100 },
];
/** Two of these join them. Kept apart, so that the three of a day never change when something is added here. */
export const dailyMore: Mission[] = [
  { id: "e-help", title: ["Kerjakan 3 tugas di rumah tetangga", "Do 3 chores for the neighbors"], event: "chore_done", target: 3, coins: 150 },
  { id: "e-start", title: ["Mulai 4 pekerjaan", "Start 4 jobs"], event: "job_started", target: 4, coins: 120 },
  { id: "e-photo", title: ["Foto garasimu", "Take a photo of your garage"], event: "photo_taken", target: 1, coins: 80 },
  { id: "e-box", title: ["Buka satu kotak kejutan", "Open a surprise box"], event: "box_opened", target: 1, coins: 80 },
];
export const DAILY_ALL = { coins: 300, credits: 1 };
/** On top of the missions themselves, for finishing this many. "all" is from the time when a day had five, and saves know it by that name. */
export const DAILY_GOALS: { id: string; at: number; pay: { coins: number; credits?: number } }[] = [{ id: "three", at: 3, pay: { coins: 200 } }, { id: "all", at: 5, pay: DAILY_ALL }, { id: "eight", at: 8, pay: { coins: 600 } }, { id: "twelve", at: 12, pay: { coins: 1200, credits: 1 } }];
/** Daily pay grows a little with the level. */
export const dailyMissionCoins = (m: Mission, level: number) => m.coins + 20 * (level - 1);
/** The first five of a day. The rest comes from tasks.ts. */
export function missionsOn(day: string): Mission[] {
  let h = 2166136261; for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const out: Mission[] = [];
  for (const [list, upTo] of [[dailyPool, 3], [dailyMore, 5]] as const) for (const pool = [...list]; out.length < upTo; ) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0; out.push(...pool.splice(h % pool.length, 1)); }
  return out;
}

const find = <X extends { id: string }>(list: X[], what: string) => (id: string) => { const x = list.find((i) => i.id === id); if (!x) throw new Error(`Unknown ${what}: ${id}`); return x; };
export const chain = find(chains, "chain"), roomStyle = find<RoomStyle>([...roomStyles], "style");
export const carModel = find([...allCars, ...evCars, ...gasCars, ...sportGas, ...sportEvs], "car"), job = find(jobs, "job"), item = find([...items, ...yardThings], "item"), rim = find(allRims, "rim"), part = find([...parts, ...evTires], "part"), cloth = find<Cloth>([...clothes], "clothes"), /** Any errand, trips with passengers included. */ delivery = find<Delivery>([...deliveries, ...tours, rental, convoy], "delivery"), tour = find(tours, "tour");
/** Anyone you can race, from the list or from the map. */
/** Races for electric cars stand apart from the others: their ids begin with this, and everybody in them drives electric. */
export const EV = "ev-";
/** Whether a race with this id is for electric cars. In a championship and a coin race it is the class that says so. */
export const isEvRace = (id: string) => /^(champ:|pot:)?ev-/.test(id);
/** The same race for the other kind of car. */
export const raceId = (id: string, ev: boolean) => (ev && !id.startsWith(EV) ? EV + id : id);
export const plainId = (id: string) => (id.startsWith(EV) ? id.slice(EV.length) : id);
const bySoft = new Map<string, { car: string; engine?: number }>();
/** The electric car somebody brings in place of the other one: about as strong, and always the same for the same person. The weakest electric car is stronger than the oldest small ones, so those move up a little and stay in order. `but` are models that are taken. */
export function evRide(who: string, power: number, but: string[] = []): { car: string; engine?: number } {
  const key = `${who}:${power}:${but}`, old = bySoft.get(key); if (old) return old;
  const want = power < 340 ? 270 + Math.max(0, power - 180) * 0.44 : power, off = (p: number) => Math.abs(p - want) / want;
  // A stronger car as it is comes before a small one tuned to the end.
  const near = evCars.filter((c) => !but.includes(c.id)).map((c) => { const engine = Math.min(5, Math.max(0, Math.round((want / c.power - 1) * 10))); return { car: c.id, engine, off: off(powerAt(c.id, engine)) + engine * 0.02 }; }).sort((a, b) => a.off - b.off).slice(0, 7);
  const { car, engine } = near[hash(who) % near.length], ride = { car, ...(engine && { engine }) }; bySoft.set(key, ride); return ride;
}
/** The same person in an electric car. Their paint, rims and parts come along. */
export function electric<T extends { id: string; car: string; engine?: number; fit?: Fit }>(r: T, but?: string[]): T { const { engine, ...rest } = r; return { ...(rest as T), ...(r.fit && { fit: evFit(r.fit) }), id: EV + r.id, ...evRide(r.id, powerAt(r.car, engine), but) }; }
/** A row of people, no two in the same car. */
const allElectric = <T extends { id: string; car: string; engine?: number; fit?: Fit }>(list: readonly T[]) => list.reduce<T[]>((done, r) => [...done, electric(r, done.map((x) => x.car))], []);
export const evRivals = allElectric(rivals), evBosses = trails.flatMap((m) => allElectric(m.bosses));
export const evSpots: Spot[] = spots.map((s) => ({ ...s, id: EV + s.id, racers: allElectric(s.racers) as Spot["racers"] }));
/** Electric cars start at a higher price, so these owners have cars from about 4,500 coins on. */
export const evBettors: Bettor[] = bettors.map((b) => { const { engine: _, ...rest } = b, n = bettors.filter((x) => x.tier === b.tier).indexOf(b), want = [0, 4500, 9500, 18000][b.tier] + n * [0, 700, 2000, 3500][b.tier], near = [...evCars].sort((x, y) => Math.abs(x.price - want) - Math.abs(y.price - want)).slice(0, 3); return { ...rest, ...(b.fit && { fit: evFit(b.fit) }), id: EV + b.id, car: near[hash(b.id) % near.length].id }; });
export const spotsFor = (ev: boolean) => (ev ? evSpots : spots), rivalsFor = (ev: boolean) => (ev ? evRivals : rivals), bettorsFor = (ev: boolean) => (ev ? evBettors : bettors);
export const rival = find([...rivals, ...evRivals], "rival"), spot = find([...spots, ...evSpots], "place");
export const racer = find<Omit<Rival, "level">>([...rivals, ...evRivals, ...[...spots, ...evSpots].flatMap((s) => s.racers), ...trails.flatMap((m) => m.bosses), ...evBosses, ...bettors, ...evBettors], "racer"), bettor = find([...bettors, ...evBettors], "bettor");
export const isBettor = (id: string) => bettors.some((b) => b.id === plainId(id));
export const isBoss = (id: string) => trails.some((m) => m.bosses.some((b) => b.id === plainId(id)));
/** Where on the map a racer waits, or null for the rivals on the list. */
export function streetOf(id: string) { for (const s of spotsFor(isEvRace(id))) { const stage = s.racers.findIndex((r) => r.id === id); if (stage >= 0) return { spot: s, stage, prize: s.racers[stage].prize }; } return null; }
