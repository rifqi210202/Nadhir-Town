// The Angkot Garage: public minibuses for hire, from the wooden oplet to electric feeders. The business starts with one Morris Minor Traveler; every other model can be bought for the next free place, or traded for one you have, with coins or gems.
// Gasoline and electric ones do not work alike: the first pay for every kilometre at the pump, the second for kWh at the price of the garage meter, earn a green bonus, and have requests that nobody else may take. The requests follow from the seed and a counter, so only the fleet and the counters are saved.
import { tokens } from "./charge.ts";
import { eager, type Level } from "./crowd.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
const MIN = 60_000;
export type AngkotKind = "oplet" | "bemo" | "tn360" | "hijet" | "jetstar" | "t120" | "zebra" | "carry" | "t120ss" | "kijang" | "granmax" | "formo" | "panther" | "l300" | "hiace" | "etruckmate" | "mitra" | "gelora" | "mab";
export type Fuel = "bensin" | "ev";
export type AngkotModel = { id: AngkotKind; name: string; tier: number; fuel: Fuel; seats: number; /** What one more of them costs. */ price: number; /** Multiplies what a request pays. */ pay: number; says: Text };
/** From the first tier to the last. The order is the order of the pictures too. */
export const angkotKinds: AngkotModel[] = [
  { id: "oplet", name: "Morris Minor Traveler (Oplet)", tier: 1, fuel: "bensin", seats: 8, price: 1500, pay: 1, says: ["Bak kayu, kap bulat, dan kenangan satu kota.", "A cabin of wood, a round hood, and the memories of a whole town."] },
  { id: "bemo", name: "Daihatsu Midget (Bemo)", tier: 1, fuel: "bensin", seats: 7, price: 1800, pay: 1.05, says: ["Rodanya tiga, penumpangnya beradu lutut.", "Three wheels, and knees that touch in the back."] },
  { id: "tn360", name: "Honda TN360", tier: 1, fuel: "bensin", seats: 8, price: 2200, pay: 1.1, says: ["Mungil dan lincah, muat di gang mana pun.", "Tiny and nimble. It fits any alley."] },
  { id: "hijet", name: "Daihatsu Hijet 1000", tier: 2, fuel: "bensin", seats: 9, price: 3500, pay: 1.25, says: ["Kotak kecil bermata bulat dari tahun 80-an.", "A little box with round eyes from the eighties."] },
  { id: "jetstar", name: "Mitsubishi Jetstar", tier: 2, fuel: "bensin", seats: 9, price: 4000, pay: 1.3, says: ["Jendelanya lebar, anginnya gratis.", "Wide windows, and the breeze is free."] },
  { id: "t120", name: "Mitsubishi Colt T120", tier: 2, fuel: "bensin", seats: 10, price: 4600, pay: 1.35, says: ["Hidungnya bulat, suaranya dikenal dari jauh.", "A round nose, and a sound you know from afar."] },
  { id: "zebra", name: "Daihatsu Zebra (Espass)", tier: 2, fuel: "bensin", seats: 10, price: 5400, pay: 1.42, says: ["Hidungnya landai, pintunya tinggal digeser.", "A sloping nose, and a door that slides."] },
  { id: "carry", name: "Suzuki Carry", tier: 3, fuel: "bensin", seats: 12, price: 7500, pay: 1.6, says: ["Angkot sejuta trayek. Kiri, Bang!", "The angkot of a million routes. Stop here, please!"] },
  { id: "t120ss", name: "Mitsubishi Colt T120SS", tier: 3, fuel: "bensin", seats: 12, price: 8500, pay: 1.68, says: ["Mukanya rata, karoserinya lega.", "A flat face and a roomy cabin."] },
  { id: "kijang", name: "Toyota Kijang", tier: 3, fuel: "bensin", seats: 14, price: 10_500, pay: 1.8, says: ["Sasis panjang. Sekampung bisa ikut.", "A long chassis. The whole village can come."] },
  { id: "granmax", name: "Daihatsu Gran Max", tier: 4, fuel: "bensin", seats: 12, price: 14_000, pay: 2.05, says: ["Berhenti di halte, dan AC-nya dingin.", "It stops at real stops, and the air is cool."] },
  { id: "formo", name: "Wuling Formo", tier: 4, fuel: "bensin", seats: 12, price: 15_500, pay: 2.15, says: ["Pengumpan modern yang mulus di jalan kota.", "A modern feeder, smooth on city streets."] },
  { id: "panther", name: "Isuzu Panther", tier: 4, fuel: "bensin", seats: 14, price: 17_500, pay: 2.3, says: ["Mesin diesel yang tidak kenal kata mogok.", "A diesel that never learned to break down."] },
  { id: "l300", name: "Mitsubishi Colt L300", tier: 4, fuel: "bensin", seats: 16, price: 19_500, pay: 2.4, says: ["Diesel kuat untuk rute antarkota.", "A strong diesel for the roads between towns."] },
  { id: "hiace", name: "Toyota HiAce", tier: 5, fuel: "bensin", seats: 19, price: 26_000, pay: 2.8, says: ["Paling lega dan paling laku di kelas bensin.", "The roomiest and best paid of all that burn fuel."] },
  { id: "etruckmate", name: "Foton eTruckMate", tier: 5, fuel: "ev", seats: 14, price: 29_000, pay: 2.6, says: ["Kabin truk listrik dengan karoseri angkot.", "An electric truck cab with the cabin of an angkot."] },
  { id: "mitra", name: "Wuling Mitra EV", tier: 5, fuel: "ev", seats: 12, price: 31_000, pay: 2.7, says: ["Senyap sampai obrolan penumpang terdengar semua.", "So quiet that you hear every word in the back."] },
  { id: "gelora", name: "DFSK Gelora E", tier: 5, fuel: "ev", seats: 16, price: 34_000, pay: 2.85, says: ["Mikrotrans biru putih tanpa asap.", "A blue and white shuttle without any smoke."] },
  { id: "mab", name: "MAB Niaga EV", tier: 5, fuel: "ev", seats: 22, price: 40_000, pay: 3.1, says: ["Bus kecil listrik buatan Indonesia.", "A small electric bus, made in Indonesia."] },
];
export const angkotModel = (id: AngkotKind) => angkotKinds.find((k) => k.id === id)!;
/** A kilometre on gasoline costs `km` coins. An electric one goes `perKwh` kilometres on a kWh, and people pay `green` more to ride clean. */
export const ANGKOT = { level: 5, xp: 6, perHour: 8, most: 20, km: 3, perKwh: 8, green: 0.1 } as const;
/** What a kWh costs: that of the largest token for the meter of the garage. */
export const kwhPrice = tokens.at(-1)!.price / tokens.at(-1)!.kwh;
/** Every place in the yard, on top of the angkot that will stand there. The first one comes with the business. */
export const angkotBays: number[] = Array.from({ length: ANGKOT.most }, (_, i) => (i ? 250 + i * 250 : 0));
/** What one more angkot costs in coins, with its place. */
export const newAngkotPrice = (n: number, kind: AngkotKind) => angkotBays[n] + angkotModel(kind).price;
/** The old one counts in full, so a trade costs the difference. 0 or less is not a step up. */
export const tradePrice = (from: AngkotKind, to: AngkotKind) => angkotModel(to).price - angkotModel(from).price;
export const PAGE = 4;

/** Where they go: Jakarta, Tangerang, or from the one to the other. `km` is about one way. Saves hold the ids, so never change those. */
export type Area = "jakarta" | "tangerang" | "both";
const ways = [
  { id: "melayu-abang", from: "Kampung Melayu", to: "Tanah Abang", area: "jakarta", km: 9 }, { id: "senen-melayu", from: "Pasar Senen", to: "Kampung Melayu", area: "jakarta", km: 6 }, { id: "blokm-minggu", from: "Blok M", to: "Pasar Minggu", area: "jakarta", km: 9 }, { id: "grogol-kota", from: "Grogol", to: "Kota Tua", area: "jakarta", km: 7 },
  { id: "priok-ancol", from: "Tanjung Priok", to: "Ancol", area: "jakarta", km: 8 }, { id: "kota-ancol", from: "Kota Tua", to: "Ancol", area: "jakarta", km: 5 }, { id: "kalideres-grogol", from: "Kalideres", to: "Grogol", area: "jakarta", km: 12 }, { id: "bulus-blokm", from: "Lebak Bulus", to: "Blok M", area: "jakarta", km: 9 },
  { id: "cililitan-rebo", from: "Cililitan", to: "Pasar Rebo", area: "jakarta", km: 8 }, { id: "gadung-gading", from: "Pulo Gadung", to: "Kelapa Gading", area: "jakarta", km: 6 }, { id: "rambutan-kalideres", from: "Kampung Rambutan", to: "Kalideres", area: "jakarta", km: 34 },
  { id: "cikokol-lama", from: "Cikokol", to: "Pasar Lama", area: "tangerang", km: 4 }, { id: "poris-cikokol", from: "Poris Plawad", to: "Cikokol", area: "tangerang", km: 6 }, { id: "ciledug-cipondoh", from: "Ciledug", to: "Cipondoh", area: "tangerang", km: 8 }, { id: "serpong-bsd", from: "Serpong", to: "BSD", area: "tangerang", km: 6 }, { id: "bsd-ciputat", from: "BSD", to: "Ciputat", area: "tangerang", km: 11 },
  { id: "cimone-balaraja", from: "Cimone", to: "Balaraja", area: "tangerang", km: 20 }, { id: "kemis-cikokol", from: "Pasar Kemis", to: "Cikokol", area: "tangerang", km: 12 }, { id: "poris-soetta", from: "Poris Plawad", to: "Bandara Soetta", area: "tangerang", km: 11 }, { id: "naga-pasir", from: "Teluknaga", to: "Tanjung Pasir", area: "tangerang", km: 9 },
  { id: "blokm-ciledug", from: "Blok M", to: "Ciledug", area: "both", km: 13 }, { id: "kalideres-poris", from: "Kalideres", to: "Poris Plawad", area: "both", km: 7 }, { id: "bulus-ciputat", from: "Lebak Bulus", to: "Ciputat", area: "both", km: 7 }, { id: "kalideres-cikokol", from: "Kalideres", to: "Cikokol", area: "both", km: 12 }, { id: "bulus-bsd", from: "Lebak Bulus", to: "BSD", area: "both", km: 17 }, { id: "blokm-soetta", from: "Blok M", to: "Bandara Soetta", area: "both", km: 32 }, { id: "kalideres-soetta", from: "Kalideres", to: "Bandara Soetta", area: "both", km: 12 },
] as const satisfies readonly { id: string; from: string; to: string; area: Area; km: number }[];
export type RouteId = (typeof ways)[number]["id"];
export type Route = { id: RouteId; from: string; to: string; area: Area; km: number };
export const angkotRoutes: readonly Route[] = ways;
export const angkotRoute = (id: RouteId) => angkotRoutes.find((r) => r.id === id)!;
export const areaName: Record<Area, Text> = { jakarta: ["Jakarta", "Jakarta"], tangerang: ["Tangerang", "Tangerang"], both: ["Jakarta – Tangerang", "Jakarta – Tangerang"] };

/** `at` lists the routes that fit, for those who want to go somewhere special. `need` is the lowest tier that may do it, `max` the highest, for those who want an old one, and `ev` asks for an electric one. */
const work = [
  { id: "market", name: ["Ibu-ibu ke pasar pagi", "Shoppers to the morning market"], says: ["Naiknya enam orang, turunnya enam orang dan dua belas kantong.", "Six people get in. Six people and twelve bags get out."], min: 15, pay: 130, km: 8, need: 1 },
  { id: "school", name: ["Antar jemput anak sekolah", "The school run"], says: ["Jangan sampai terlambat, gurunya galak.", "Do not be late, the teacher is strict."], min: 20, pay: 160, km: 10, need: 1 },
  { id: "arisan", name: ["Rombongan arisan", "A ladies' savings club"], says: ["Obrolannya sudah mulai sebelum mobilnya jalan.", "The chatting starts before the engine does."], min: 40, pay: 260, km: 14, need: 1 },
  { id: "night", name: ["Trayek malam terminal", "The night route"], says: ["Berangkat malam, pulang pagi. Cocok sebelum kamu tidur.", "Out at night, back in the morning. Just right before you go to sleep."], min: 480, pay: 1250, km: 70, need: 1 },
  { id: "movie", name: ["Syuting film jadul", "An old-time movie"], says: ["Sutradaranya hanya mau angkot yang benar-benar tua.", "The director only wants a really old one."], min: 90, pay: 780, km: 6, need: 1, max: 1, at: ["grogol-kota", "kota-ancol", "cikokol-lama"] },
  { id: "oldtown", name: ["Wisata kota tua", "A tour of the old town"], says: ["Turisnya minta foto di setiap tikungan.", "The tourists want a photo at every corner."], min: 60, pay: 560, km: 12, need: 1, max: 2, at: ["grogol-kota", "kota-ancol", "cikokol-lama"] },
  { id: "campus", name: ["Mahasiswa ke kampus", "Students to the campus"], says: ["Ada yang masih mengetik tugas di kursi belakang.", "Someone in the back is still typing an essay."], min: 30, pay: 230, km: 12, need: 2 },
  { id: "factory", name: ["Jemputan karyawan pabrik", "The shift at the factory"], says: ["Sif pagi, semua masih mengantuk.", "The early shift. Everybody is half asleep."], min: 60, pay: 390, km: 24, need: 2, at: ["cimone-balaraja", "kemis-cikokol", "gadung-gading"] },
  { id: "wedding", name: ["Rombongan kondangan", "Guests for a wedding"], says: ["Batiknya rapi, jangan mengerem mendadak.", "Everyone is dressed up, so brake gently."], min: 90, pay: 560, km: 28, need: 2 },
  { id: "team", name: ["Tim futsal antarkampung", "The village football team"], says: ["Kalau menang mereka bernyanyi, kalau kalah juga.", "They sing when they win. They sing when they lose."], min: 60, pay: 430, km: 22, need: 3 },
  { id: "beach", name: ["Piknik ke pantai", "A picnic at the beach"], says: ["Tikar, termos, dan satu ban renang raksasa.", "A mat, a flask, and one giant swim ring."], min: 180, pay: 980, km: 60, need: 3, at: ["priok-ancol", "kota-ancol", "naga-pasir"] },
  { id: "cisadane", name: ["Festival Cisadane", "The Cisadane festival"], says: ["Perahu naga di sungai, macetnya di jalan.", "Dragon boats on the river, and a jam on the road."], min: 240, pay: 1280, km: 80, need: 3, at: ["cikokol-lama", "poris-cikokol", "kalideres-cikokol"] },
  { id: "airport", name: ["Pengumpan bandara", "The airport feeder"], says: ["Kopernya lebih banyak dari penumpangnya.", "More suitcases than people."], min: 120, pay: 820, km: 44, need: 4, at: ["poris-soetta", "blokm-soetta", "kalideres-soetta"] },
  { id: "concert", name: ["Penonton konser", "Fans to a concert"], says: ["Mereka sudah latihan bernyanyi di jalan.", "They practice the songs on the way."], min: 150, pay: 960, km: 40, need: 4 },
  { id: "homecoming", name: ["Pemudik ke terminal", "To the coach for home"], says: ["Kardusnya diikat tali rafia, hatinya sudah di kampung.", "Boxes tied with string, and hearts already at home."], min: 480, pay: 2300, km: 150, need: 5, at: ["rambutan-kalideres", "kalideres-poris", "bulus-bsd"] },
  { id: "mikrotrans", name: ["Mikrotrans EV", "Mikrotrans EV"], says: ["Rute kota tanpa asap, berhenti hanya di halte.", "A city route without smoke, from stop to stop."], min: 60, pay: 470, km: 26, need: 5, ev: true },
  { id: "feeder", name: ["Feeder Kota", "City feeder"], says: ["Menyambung stasiun ke perumahan setiap sepuluh menit.", "From the station to the houses, every ten minutes."], min: 120, pay: 860, km: 48, need: 5, ev: true, at: ["serpong-bsd", "bsd-ciputat", "bulus-bsd", "bulus-ciputat", "poris-cikokol"] },
  { id: "green", name: ["Tur kampus hijau", "A green campus tour"], says: ["Rektornya mau rombongan tamu datang tanpa polusi.", "The dean wants the guests to arrive without pollution."], min: 40, pay: 340, km: 14, need: 5, ev: true },
  { id: "carfree", name: ["Angkutan hari bebas kendaraan", "The car-free day shuttle"], says: ["Hanya yang listrik boleh lewat jalan utama.", "Only electric ones may use the main street."], min: 180, pay: 1200, km: 40, need: 5, ev: true },
  { id: "silent", name: ["Trayek senyap tengah malam", "The silent midnight route"], says: ["Tidak ada satu bayi pun yang terbangun.", "Not a single baby wakes up."], min: 480, pay: 2400, km: 120, need: 5, ev: true },
  { id: "choir", name: ["Rombongan paduan suara", "A choir on its way"], says: ["Klaksonnya harus senada dengan lagunya.", "The horn has to be in tune."], min: 45, pay: 290, km: 15, need: 1 },
  { id: "fishing", name: ["Pemancing ke empang", "Anglers to the pond"], says: ["Umpannya jangan sampai tertukar dengan bekal.", "Do not mix up the bait and the lunch."], min: 75, pay: 440, km: 26, need: 2 },
  { id: "bazaar", name: ["Bazar kampung", "The village bazaar"], says: ["Berangkat bawa dagangan, pulang bawa dagangan tetangga.", "Out with their goods, home with the neighbors' goods."], min: 120, pay: 720, km: 32, need: 3 },
  { id: "museum", name: ["Study tour ke museum", "School trip to the museum"], says: ["Hitung muridnya dua kali. Selalu kurang satu.", "Count the children twice. One is always missing."], min: 150, pay: 940, km: 36, need: 4 },
  { id: "startup", name: ["Antar jemput kantor ramah lingkungan", "Shuttle for a green office"], says: ["Mereka rapat sambil jalan, dan tidak ada yang mendengar mesin.", "They hold a meeting on the way, without a sound from the motor."], min: 90, pay: 700, km: 30, need: 5, ev: true },
] as const satisfies readonly { id: string; name: Text; says: Text; min: number; pay: number; km: number; need: number; max?: number; ev?: true; at?: readonly RouteId[] }[];
export type AngkotJobId = (typeof work)[number]["id"];
export type AngkotJob = { id: AngkotJobId; name: Text; says: Text; min: number; pay: number; km: number; need: number; max?: number; ev?: true; at?: readonly RouteId[] };
export const angkotJobs: readonly AngkotJob[] = work;
export const angkotJob = (id: AngkotJobId) => angkotJobs.find((j) => j.id === id)!;

/** The more often you rent out, the better the name of the garage, and the more people pay. */
export const angkotRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Trayek Baru", "A New Route"], pay: 1, coins: 0, credits: 0 }, { at: 10, name: ["Langganan Kampung", "Friend of the Village"], pay: 1.05, coins: 800, credits: 1 }, { at: 40, name: ["Andalan Terminal", "Pride of the Terminal"], pay: 1.12, coins: 3000, credits: 2 },
  { at: 100, name: ["Juragan Angkot", "Angkot Boss"], pay: 1.2, coins: 8000, credits: 3 }, { at: 250, name: ["Raja Trayek", "King of the Routes"], pay: 1.3, coins: 20_000, credits: 5 },
];
export const angkotRank = (rentals: number) => angkotRanks.findLastIndex((r) => rentals >= r.at);

/** The routes a request may ask for: its own, or any that is not longer than the whole job. */
export const routesFor = (j: AngkotJob) => angkotRoutes.filter((r) => (j.at ? j.at.includes(r.id) : r.km <= Math.max(8, j.km)));
/** How many times it drives the route, and all the kilometres of that. */
export const wayOf = (j: AngkotJob, r: Route) => { const trips = Math.max(1, Math.round(j.km / r.km)); return { trips, km: trips * r.km }; };

export type AngkotRun = { job: AngkotJobId; route: RouteId; start: number; end: number; pay: number; cost: number; tip: number; story: number };
export type Angkot = { id: number; kind: AngkotKind; job?: AngkotRun };
export type AngkotFleet = { seed: number; /** Counts the lists of requests seen so far. */ n: number; /** The best tier when this list was drawn, so a new one does not chase the requests away. */ top: number; cars: Angkot[]; /** Every model that was ever yours, for the gallery. */ had: AngkotKind[]; rentals: number; /** All pay and tips minus all costs. */ profit: number };
export const newAngkots = (seed: number): AngkotFleet => ({ seed, n: 0, top: 1, cars: [{ id: 1, kind: "oplet" }], had: ["oplet"], rentals: 0, profit: 0 });
export type AngkotOrder = { job: AngkotJobId; route: RouteId; pay: number };
/** Which of the requests are there, from a quiet moment to a very busy one, see crowd.ts. The first and the electric one always are. */
export const angkotShown: readonly (readonly number[])[] = [[0, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]];
/** Everybody who could ask now: one that any angkot can do, one for what you have, one that may ask for a tier more, one for an electric one, and two more for a busy moment. */
export function angkotOrders(a: Pick<AngkotFleet, "seed" | "n" | "top">, crowd: Level = 1): AngkotOrder[] {
  const r = random((a.seed % 1_000_000_007) + a.n * 7993), out: AngkotOrder[] = []; r();
  for (const [most, kind] of [[1, "any"], [a.top, ""], [a.top + 1, ""], [5, "ev"], [a.top, ""], [a.top + 1, ""]] as const) { const list = angkotJobs.filter((j) => j.need <= most && !!j.ev === (kind === "ev") && !(kind === "any" && j.max) && !out.some((o) => o.job === j.id)), j = list[Math.floor(r() * list.length)]; const l = routesFor(j); out.push({ job: j.id, route: l[Math.floor(r() * l.length)].id, pay: Math.round(j.pay * (0.9 + r() * 0.25) * eager[crowd]) }); }
  return out;
}
/** Draws the next four requests. */
export const nextAngkotOrders = (a: AngkotFleet) => { a.n++; a.top = Math.max(1, ...a.cars.map((c) => angkotModel(c.kind).tier)); };
/** What the way costs: fuel at the pump, or kWh. */
export const wayCost = (km: number, fuel: Fuel) => (fuel === "ev" ? { kwh: Math.ceil(km / ANGKOT.perKwh), cost: Math.ceil(km / ANGKOT.perKwh) * kwhPrice } : { kwh: 0, cost: km * ANGKOT.km });
/** What an angkot brings home for a request, before the tip. */
export function angkotOffer(a: Pick<AngkotFleet, "rentals">, kind: AngkotKind, o: AngkotOrder) {
  const k = angkotModel(kind), j = angkotJob(o.job), ev = k.fuel === "ev", pay = Math.round(o.pay * k.pay * (ev ? 1 + ANGKOT.green : 1) * angkotRanks[angkotRank(a.rentals)].pay), { cost, kwh } = wayCost(wayOf(j, angkotRoute(o.route)).km, k.fuel);
  return { pay, cost, kwh, profit: pay - cost, able: k.tier >= j.need && k.tier <= (j.max ?? 9) && (!j.ev || ev) };
}
/** How it went. `tip` is a part of the pay. */
export const angkotStories: { says: Text; tip: number }[] = [
  { says: ["Penuh dari terminal sampai pangkalan.", "Full from the first stop to the last."], tip: 0 },
  { says: ["Semua turun sambil bilang terima kasih, Bang.", "Everybody said thank you on the way out."], tip: 0.05 },
  { says: ["Uang kembaliannya diikhlaskan penumpang.", "The riders told the driver to keep the change."], tip: 0.1 },
  { says: ["Lagu dangdutnya pas, satu mobil ikut bernyanyi.", "The right song came on, and the whole car sang along."], tip: 0.08 },
  { says: ["Macet sebentar, tapi ada yang membagi gorengan.", "A short jam, but someone shared their snacks."], tip: 0 },
  { says: ["Ada payung tertinggal, dan sudah dikembalikan.", "Somebody left an umbrella, and got it back."], tip: 0.12 },
];
/** Sends one out. The caller has checked that it stands still and may do the job. */
export function angkotOut(a: AngkotFleet, c: Angkot, o: AngkotOrder, now: number) {
  const { pay, cost } = angkotOffer(a, c.kind, o), r = random((a.seed % 1_000_000_007) + a.n * 90_001 + c.id); r(); const story = Math.floor(r() * angkotStories.length);
  c.job = { job: o.job, route: o.route, start: now, end: now + angkotJob(o.job).min * MIN, pay, cost, tip: Math.round(pay * angkotStories[story].tip), story }; nextAngkotOrders(a);
}
export const runProfit = (x: AngkotRun) => x.pay + x.tip - x.cost;
export const angkotsBack = (a: Pick<AngkotFleet, "cars">, now: number) => a.cars.filter((c) => c.job && now >= c.job.end);
/** The red dot on the map: nothing was rented out yet, or one came back. */
export const angkotCalls = (s: Pick<State, "angkot">, now: number) => (!s.angkot.rentals && s.angkot.cars.every((c) => !c.job)) || angkotsBack(s.angkot, now).length > 0;
export type AngkotResult = { rentals: (AngkotRun & { car: number; kind: AngkotKind })[]; pay: number; tips: number; cost: number; profit: number; /** The new rank. */ rank?: number };

export const isAngkots = (x: unknown): x is AngkotFleet => {
  const a = x as AngkotFleet, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, known = (k: unknown) => angkotKinds.some((m) => m.id === k); if (!a || typeof a !== "object" || ![a.seed, a.n, a.top, a.rentals, a.profit].every(whole) || a.top < 1 || a.top > 5 || !Array.isArray(a.cars) || !a.cars.length || a.cars.length > ANGKOT.most || !Array.isArray(a.had) || !a.had.every(known) || new Set(a.had).size !== a.had.length) return false;
  return a.cars.every((c, i) => { if (!c || typeof c !== "object" || c.id !== i + 1 || !known(c.kind) || !a.had.includes(c.kind)) return false; const v = c.job; if (v === undefined) return true;
    if (!v || typeof v !== "object") return false; const j = angkotJobs.find((q) => q.id === v.job), w = angkotRoutes.find((q) => q.id === v.route); return !!j && !!w && [v.start, v.end, v.pay, v.cost, v.tip, v.story].every(whole) && v.end > v.start && v.end - v.start <= j.min * MIN && v.pay <= j.pay * 6 && v.cost <= wayOf(j, w).km * ANGKOT.km && v.tip <= v.pay && v.story < angkotStories.length; });
};
