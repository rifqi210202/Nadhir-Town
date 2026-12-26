// Everything the staff would edit: prices, times, levels. Our own balance, not the original's tables.
type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN;

export type CarClass = "street" | "classic" | "muscle" | "sport";
export type CarModel = { id: string; name: string; year: number; class: CarClass; price: number; level: number; power: number; paint: string };
export const cars: CarModel[] = [
  { id: "vw-beetle-1967", name: "Volkswagen Beetle", year: 1967, class: "classic", price: 900, level: 1, power: 150, paint: "#a9d8c0" },
  { id: "mini-cooper-1965", name: "Mini Cooper", year: 1965, class: "classic", price: 1200, level: 1, power: 180, paint: "#a63a2b" },
  { id: "toyota-hilux-1988", name: "Toyota Hilux", year: 1988, class: "street", price: 2600, level: 2, power: 210, paint: "#e8a317" },
  { id: "toyota-veloz-2022", name: "Toyota Veloz", year: 2022, class: "street", price: 3200, level: 2, power: 230, paint: "#f1f2f2" },
  { id: "toyota-ae86", name: "Toyota Corolla AE86", year: 1985, class: "sport", price: 5200, level: 4, power: 290, paint: "#f4f2ea" },
  { id: "ford-mustang-1967", name: "Ford Mustang", year: 1967, class: "muscle", price: 14000, level: 7, power: 410, paint: "#2f5d43" },
  { id: "nissan-skyline-r34", name: "Nissan Skyline GT-R R34", year: 1999, class: "sport", price: 26000, level: 10, power: 520, paint: "#2456a8" },
];
export const STARTER_CAR = "toyota-veloz-2022";
export const CAR_SIZE = { w: 3, d: 2 };

export type Job = { id: string; name: Text; ms: number; cost: number; coins: number; xp: number; level: number };
export const jobs: Job[] = [
  { id: "rinse", name: ["Cuci kilat", "Quick rinse"], ms: MIN, cost: 10, coins: 35, xp: 8, level: 1 },
  { id: "oil", name: ["Ganti oli", "Oil change"], ms: 5 * MIN, cost: 20, coins: 80, xp: 15, level: 1 },
  { id: "tires", name: ["Rotasi ban", "Tire rotation"], ms: 15 * MIN, cost: 40, coins: 190, xp: 28, level: 2 },
  { id: "polish", name: ["Poles bodi", "Body polish"], ms: HOUR, cost: 90, coins: 480, xp: 65, level: 3 },
  { id: "tune", name: ["Setel mesin", "Engine tune"], ms: 4 * HOUR, cost: 200, coins: 1200, xp: 150, level: 5 },
  { id: "panel", name: ["Ketok magic", "Panel repair"], ms: 8 * HOUR, cost: 350, coins: 2200, xp: 260, level: 7 },
];
/** Uncollected work is lost after the job's own length again, but never sooner than ten minutes. */
export const graceFor = (ms: number) => Math.max(ms, 10 * MIN);
export const RUSH_CREDITS = 2;
export const TUTORIAL_JOB_MS = 8000;

export type Item = { id: string; name: Text; kind: "bay" | "decor"; w: number; d: number; price: number; level: number };
export const items: Item[] = [
  { id: "bay", name: ["Lapak servis", "Work bay"], kind: "bay", w: 4, d: 3, price: 800, level: 1 },
  { id: "cone", name: ["Kerucut jalan", "Traffic cone"], kind: "decor", w: 1, d: 1, price: 40, level: 1 },
  { id: "tires", name: ["Tumpukan ban", "Tire stack"], kind: "decor", w: 1, d: 1, price: 90, level: 1 },
  { id: "toolbox", name: ["Lemari perkakas", "Tool chest"], kind: "decor", w: 1, d: 1, price: 180, level: 1 },
  { id: "plant", name: ["Tanaman pot", "Potted plant"], kind: "decor", w: 1, d: 1, price: 120, level: 1 },
  { id: "bench", name: ["Meja kerja", "Workbench"], kind: "decor", w: 2, d: 1, price: 320, level: 2 },
  { id: "sofa", name: ["Sofa tunggu", "Waiting sofa"], kind: "decor", w: 2, d: 1, price: 450, level: 3 },
  { id: "drinks", name: ["Kulkas minuman", "Drinks fridge"], kind: "decor", w: 1, d: 1, price: 700, level: 4 },
  { id: "pump", name: ["Pompa bensin lawas", "Vintage fuel pump"], kind: "decor", w: 1, d: 1, price: 1500, level: 6 },
];
/** Lot sizes in tiles. The first one is free. */
export const lots = [
  { size: 10, price: 0, level: 1 }, { size: 12, price: 2000, level: 3 }, { size: 14, price: 7500, level: 5 }, { size: 16, price: 20000, level: 8 },
];

export const PAINT = { coins: 500, credits: 3, xp: 10 };
/** Rims fit every car. "standard" is what the car came with and is always free to put back. */
export type Rim = { id: string; name: Text; price: number; level: number };
export const STANDARD_RIM = "standard";
export const rims: Rim[] = [
  { id: "star", name: ["Bintang Lima", "Five Star"], price: 600, level: 1 },
  { id: "dish", name: ["Krom Celong", "Deep Dish"], price: 900, level: 2 },
  { id: "turbine", name: ["Turbin", "Turbine"], price: 1400, level: 3 },
  { id: "wire", name: ["Jari-jari", "Wire"], price: 2200, level: 4 },
  { id: "mesh", name: ["Jaring Emas", "Gold Mesh"], price: 3500, level: 6 },
  { id: "split", name: ["Garis Merah", "Red Line"], price: 5000, level: 8 },
];

/** Engine stages, bought in order for one car. The price follows the price of the car. */
export const engine = [
  { name: ["Filter udara", "Air filter"], level: 1, share: 0.15 },
  { name: ["Knalpot racing", "Sport exhaust"], level: 2, share: 0.25 },
  { name: ["Setelan ECU", "ECU tune"], level: 4, share: 0.4 },
  { name: ["Turbo", "Turbo"], level: 6, share: 0.6 },
  { name: ["Mesin balap", "Race engine"], level: 9, share: 0.9 },
] satisfies { name: Text; level: number; share: number }[];
export const enginePrice = (model: string, stage: number) => Math.max(200, Math.round((carModel(model).price * engine[stage - 1].share) / 50) * 50);
export const powerAt = (model: string, stage = 0) => Math.round(carModel(model).power * (1 + 0.1 * stage));

/** One unit comes back every nine minutes. Levelling up fills the tank. */
export const FUEL = { every: 9 * MIN, perRace: 2, refillCredits: 2 };
export const fuelCap = (level: number) => 9 + level;

export const MAX_LEVEL = 30;
export const xpFor = (level: number) => 50 * level * (level - 1);
export const levelReward = (level: number) => ({ coins: 200 + level * 100, credits: 1 });
export const workersAt = (level: number) => Math.min(8, 2 + Math.floor((level - 1) / 4));
export const dailyCoins = (streak: number) => 100 + 50 * Math.min(streak - 1, 6);

export type Rival = { id: string; name: string; car: string; paint: string; skill: number; level: number };
export const rivals: Rival[] = [
  { id: "sari", name: "Bu Sari", car: "vw-beetle-1967", paint: "#d98880", skill: 0.45, level: 1 },
  { id: "bagas", name: "Bagas", car: "toyota-hilux-1988", paint: "#2b6a8c", skill: 0.58, level: 1 },
  { id: "mei", name: "Mei", car: "mini-cooper-1965", paint: "#e8a317", skill: 0.68, level: 2 },
  { id: "tigor", name: "Tigor", car: "toyota-ae86", paint: "#c0c4c8", skill: 0.76, level: 4 },
  { id: "wayan", name: "Wayan", car: "ford-mustang-1967", paint: "#24292b", skill: 0.84, level: 7 },
];
export const RACE = { coins: 300, xp: 12, perDay: 10 };

export type EventName = "job_started" | "job_collected" | "car_bought" | "car_painted" | "item_bought" | "garage_expanded" | "race_run" | "race_won" | "rim_bought" | "engine_upgraded";
export type Mission = { id: string; title: Text; event: EventName; target: number; coins: number; credits?: number };
export const missions: Mission[] = [
  { id: "first-pay", title: ["Terima bayaran pertama", "Get your first pay"], event: "job_collected", target: 1, coins: 150 },
  { id: "new-look", title: ["Cat satu mobil", "Paint a car"], event: "car_painted", target: 1, coins: 300 },
  { id: "warm-up", title: ["Ikut satu balapan", "Run a race"], event: "race_run", target: 1, coins: 150 },
  { id: "decorate", title: ["Beli 3 barang garasi", "Buy 3 garage items"], event: "item_bought", target: 3, coins: 250 },
  { id: "regulars", title: ["Selesaikan 10 pekerjaan", "Finish 10 jobs"], event: "job_collected", target: 10, coins: 500, credits: 1 },
  { id: "winner", title: ["Menang 3 balapan", "Win 3 races"], event: "race_won", target: 3, coins: 600, credits: 1 },
  { id: "second-car", title: ["Beli satu mobil", "Buy a car"], event: "car_bought", target: 1, coins: 500 },
  { id: "fresh-rims", title: ["Pasang pelek baru", "Fit new rims"], event: "rim_bought", target: 1, coins: 300 },
  { id: "more-power", title: ["Upgrade mesin 3 kali", "Upgrade an engine 3 times"], event: "engine_upgraded", target: 3, coins: 800, credits: 1 },
  { id: "more-room", title: ["Perluas garasi", "Expand the garage"], event: "garage_expanded", target: 1, coins: 1000, credits: 1 },
  { id: "busy-shop", title: ["Selesaikan 50 pekerjaan", "Finish 50 jobs"], event: "job_collected", target: 50, coins: 2500, credits: 2 },
  { id: "collector", title: ["Beli 4 mobil", "Buy 4 cars"], event: "car_bought", target: 4, coins: 5000, credits: 3 },
];

const find = <X extends { id: string }>(list: X[], what: string) => (id: string) => { const x = list.find((i) => i.id === id); if (!x) throw new Error(`Unknown ${what}: ${id}`); return x; };
export const carModel = find(cars, "car"), job = find(jobs, "job"), item = find(items, "item"), rival = find(rivals, "rival"), rim = find(rims, "rim");
