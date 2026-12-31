// Nadh Truck: trucks for hire. The business starts with one truck, a Colt L300 pickup. Every rental brings money, and with money you trade up: nothing else is asked, as the owner wants it.
// The same truck gets another body for every job: an open bed, a box, a cage for animals, or a kitchen. What people ask for follows from the seed and a counter, so only the trucks and the counters are saved.
import { eager, type Level } from "./crowd.ts";
import type { State } from "./engine.ts";
import { GEMS } from "./catalog.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
const MIN = 60_000;
export type TruckKind = "l300" | "rangga" | "dyna" | "giga" | "dutro" | "fuso" | "ud";
/** The ladder, from the first truck to the best. `price` is what you pay to trade the one before for it, and `pay` multiplies what a job brings. */
export const truckKinds: { id: TruckKind; name: string; price: number; pay: number; says: Text }[] = [
  { id: "l300", name: "Mitsubishi Colt L300", price: 0, pay: 1, says: ["Pickup sejuta umat. Kecil, tapi baknya tidak pernah kosong.", "The pickup everybody knows. Small, but never empty for long."] },
  { id: "rangga", name: "Toyota Hilux Rangga", price: 6000, pay: 1.25, says: ["Hidungnya panjang, mukanya gagah, baknya lebih lega.", "A longer nose, a tougher face and a roomier bed."] },
  { id: "dyna", name: "Toyota Dyna", price: 10_000, pay: 1.55, says: ["Truk sungguhan pertamamu. Sapi pun muat.", "Your first real truck. Even cows fit."] },
  { id: "giga", name: "Isuzu Elf Giga", price: 17_000, pay: 1.95, says: ["Irit solar dan betah jalan malam.", "Sips its fuel, and loves the road at night."] },
  { id: "dutro", name: "Hino Dutro", price: 27_000, pay: 2.4, says: ["Kuat menanjak sambil membawa besi.", "Climbs any hill with a load of steel."] },
  { id: "fuso", name: "Mitsubishi Fuso", price: 40_000, pay: 2.95, says: ["Kepala kuning yang dihormati di semua terminal.", "The yellow face that every depot respects."] },
  { id: "ud", name: "UD Trucks", price: 60_000, pay: 3.7, says: ["Rodanya sepuluh, kabinnya setinggi rumah. Rajanya jalan raya.", "Ten wheels, and a cab as tall as a house. King of the highway."] },
];
export const truckStep = (k: TruckKind) => truckKinds.findIndex((x) => x.id === k);
export const HAUL = { level: 7, xp: 8, perHour: 10 } as const;
/** Every place in the yard, and what the Colt L300 for it costs. The first one comes with the business; the owner wants room for 20. */
export const truckBays: number[] = [0, 7000, 11_000, 16_000, ...Array.from({ length: 16 }, (_, i) => 17_000 + i * 1000)];
/** The same price in gems, for whoever would rather pay with those: what the coins would cost in the swap of the gems window, rounded up. */
export const inGems = (coins: number) => Math.ceil(coins / GEMS.coins);
/** What a truck costs, in the money the player picked. */
export const truckCost = (coins: number, gems?: boolean) => (gems ? { credits: -inGems(coins) } : { coins: -coins });
/** The picture of the yard shows this many places at a time. */
export const ROW = 4;

/** What stands behind the cab, in the livery of whoever rents it: Nadh Truck is only the name of the business. `bed` is the empty one; the pictures have a column for each. */
export type TruckBody = "bed" | "veg" | "goods" | "live" | "parcel" | "mart" | "super" | "moving" | "fish" | "stage" | "coffee" | "snack";
export const bodies: TruckBody[] = ["bed", "veg", "goods", "live", "parcel", "mart", "super", "moving", "fish", "stage", "coffee", "snack"];
export const isFood = (b: TruckBody) => b === "coffee" || b === "snack";
/** From the Dyna on it is a large truck. */
export const isBig = (k: TruckKind) => truckStep(k) >= 2;
export const bodyName = (b: TruckBody, big: boolean): Text => b === "coffee" ? ["Food truck kopi", "Coffee truck"] : b === "snack" ? ["Food truck jajanan", "Snack truck"] : b === "bed" || b === "veg" || b === "goods" || b === "live" ? (big ? ["Pickup besar", "Large pickup"] : ["Pickup", "Pickup"]) : big ? ["Truk box besar", "Large box truck"] : ["Truk box kecil", "Small box truck"];

/** The work. `need` is the first truck of the ladder that may do it, `cost` is fuel, the crew, and for a food truck what it cooks. */
const work = [
  { id: "greens", body: "veg", name: ["Sayuran ke pasar pagi", "Vegetables to the morning market"], says: ["Tomatnya harus sampai sebelum ibu-ibu datang.", "The tomatoes have to be there before the first shoppers."], min: 15, pay: 190, cost: 35, need: 0 },
  { id: "hens", body: "live", name: ["Ayam dan kambing ke pasar", "Hens and goats to the market"], says: ["Kambingnya ikut menyapa di setiap lampu merah.", "The goats say hello at every red light."], min: 20, pay: 240, cost: 40, need: 0 },
  { id: "parcels", body: "parcel", name: ["Kirim paket belanja online", "Deliver parcels"], says: ["Lima puluh paket, dan semuanya bertulis “jangan dibanting”.", "Fifty parcels, and every one says “do not drop”."], min: 30, pay: 310, cost: 50, need: 0 },
  { id: "mart", body: "mart", name: ["Isi rak minimarket", "Restock the minimarket"], says: ["Gembul Mart di ujung jalan kehabisan mi instan.", "The Gembul Mart on the corner has run out of noodles."], min: 60, pay: 500, cost: 70, need: 0 },
  { id: "nightpost", body: "parcel", name: ["Paket malam antarkota", "Night mail between towns"], says: ["Berangkat malam, pulang pagi. Cocok sebelum kamu tidur.", "Out at night, back in the morning. Just right before you go to sleep."], min: 480, pay: 1800, cost: 220, need: 0 },
  { id: "bricks", body: "goods", name: ["Semen dan bata ke proyek", "Cement and bricks to a building site"], says: ["Tukangnya sudah menunggu sambil minum teh.", "The builders are waiting with a cup of tea."], min: 45, pay: 440, cost: 65, need: 1 },
  { id: "sheep", body: "live", name: ["Domba ke peternakan baru", "Sheep to their new farm"], says: ["Hitung dombanya, tapi jangan sampai mengantuk.", "Count the sheep, but do not fall asleep."], min: 60, pay: 540, cost: 75, need: 1 },
  { id: "moving", body: "moving", name: ["Pindahan rumah", "Move a family"], says: ["Lemarinya besar, kucingnya ikut di depan.", "A big wardrobe in the back, and the cat rides in front."], min: 90, pay: 760, cost: 90, need: 1 },
  { id: "cows", body: "live", name: ["Sapi ke pameran ternak", "Cows to the cattle show"], says: ["Mereka sudah mandi dan minta jalannya pelan.", "They had a bath, and ask you to drive gently."], min: 120, pay: 960, cost: 120, need: 2 },
  { id: "super", body: "super", name: ["Stok supermarket", "Stock for the supermarket"], says: ["Beras, minyak, susu, dan satu palet es krim.", "Rice, oil, milk and a whole pallet of ice cream."], min: 150, pay: 1150, cost: 140, need: 2 },
  { id: "fish", body: "fish", name: ["Ikan segar dari pelabuhan", "Fresh fish from the harbor"], says: ["Boxnya dingin, kucing sekampung ikut mengantar.", "The box is cold, and all the cats of the village see you off."], min: 180, pay: 1350, cost: 170, need: 3 },
  { id: "steel", body: "goods", name: ["Material ke proyek jembatan", "Building material for the new bridge"], says: ["Berat sekali. Hanya truk kuat yang berani.", "Very heavy. Only a strong truck dares."], min: 240, pay: 1700, cost: 230, need: 4 },
  { id: "harvest", body: "veg", name: ["Panen raya antarkota", "The big harvest to another city"], says: ["Satu desa panen bersama. Baknya menggunung.", "The whole village harvests at once, and the bed is piled high."], min: 300, pay: 2100, cost: 270, need: 5 },
  { id: "stage", body: "stage", name: ["Panggung konser keliling", "The stage of a touring band"], says: ["Lampu, pengeras suara, dan satu drum raksasa.", "Lights, speakers and one giant drum."], min: 480, pay: 3000, cost: 330, need: 6 },
  { id: "campus", body: "coffee", name: ["Jual kopi di kampus", "Sell coffee on campus"], says: ["Mahasiswa skripsi butuh kopi susu, sekarang juga.", "Students with a deadline need coffee, right now."], min: 45, pay: 430, cost: 90, need: 0 },
  { id: "school", body: "snack", name: ["Jajanan di depan sekolah", "Snacks outside the school"], says: ["Cilok, bakso, dan burger mini. Belnya sebentar lagi berbunyi.", "Meatballs and little burgers. The bell is about to ring."], min: 30, pay: 330, cost: 80, need: 0 },
  { id: "sunday", body: "coffee", name: ["Kopi di car free day", "Coffee on the car-free Sunday"], says: ["Yang lari cuma sebentar, yang antre kopi lama.", "They run for a minute, and queue for coffee for an hour."], min: 120, pay: 900, cost: 170, need: 1 },
  { id: "nightfood", body: "snack", name: ["Jajanan di pasar malam", "Snacks at the night market"], says: ["Parkir di sebelah bianglala, tempat paling ramai.", "Parked next to the Ferris wheel, the best spot of all."], min: 180, pay: 1350, cost: 240, need: 2 },
  { id: "gig", body: "coffee", name: ["Kopi di konser musik", "Coffee at a concert"], says: ["Vokalisnya pesan tiga gelas tanpa gula.", "The singer orders three cups without sugar."], min: 240, pay: 1750, cost: 290, need: 3 },
  { id: "festival", body: "snack", name: ["Festival jajanan kota", "The food festival of the town"], says: ["Seharian penuh, dan juri lombanya suka pedas.", "A whole day, and the judges like it hot."], min: 480, pay: 2900, cost: 420, need: 5 },
  { id: "plants", body: "veg", name: ["Tanaman hias ke pameran", "House plants to the flower show"], says: ["Kaktusnya duduk sendiri, tidak ada yang mau dekat.", "The cactus rides alone. Nobody wants to sit next to it."], min: 40, pay: 390, cost: 55, need: 0 },
  { id: "market", body: "coffee", name: ["Kopi di pasar kreatif", "Coffee at the craft market"], says: ["Cangkirnya buatan tangan, antreannya juga panjang.", "Hand-made cups, and a very long queue."], min: 90, pay: 740, cost: 150, need: 0 },
  { id: "office", body: "moving", name: ["Pindahan kantor", "Move an office"], says: ["Dua puluh kursi putar, dan semuanya ikut berputar.", "Twenty swivel chairs, all of them swiveling."], min: 180, pay: 1300, cost: 150, need: 2 },
  { id: "icecream", body: "fish", name: ["Es krim ke pulau wisata", "Ice cream to the holiday island"], says: ["Berpacu dengan matahari.", "A race against the sun."], min: 210, pay: 1500, cost: 190, need: 3 },
  { id: "horses", body: "live", name: ["Kuda ke arena berkuda", "Horses to the riding club"], says: ["Empat tenaga kuda tambahan di belakang.", "Four extra horsepower in the back."], min: 270, pay: 1900, cost: 240, need: 4 },
  { id: "fashion", body: "stage", name: ["Panggung peragaan busana", "The catwalk of a fashion show"], says: ["Jangan sampai ada gaun yang kusut.", "Not one dress may crease."], min: 360, pay: 2500, cost: 290, need: 5 },
] as const satisfies readonly { id: string; body: TruckBody; name: Text; says: Text; min: number; pay: number; cost: number; need: number }[];
export type TruckJobId = (typeof work)[number]["id"];
export const truckJobs: readonly { id: TruckJobId; body: TruckBody; name: Text; says: Text; min: number; pay: number; cost: number; need: number }[] = work;
export const truckJob = (id: TruckJobId) => truckJobs.find((j) => j.id === id)!;

/** The more often you rent out, the better the name of Nadh Truck, and the more people pay. */
export const truckRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Truk Baru Jalan", "New on the Road"], pay: 1, coins: 0, credits: 0 }, { at: 10, name: ["Truk Langganan Pasar", "Friend of the Market"], pay: 1.05, coins: 1000, credits: 1 }, { at: 40, name: ["Truk Andalan Kota", "The Truck the Town Trusts"], pay: 1.12, coins: 3500, credits: 2 },
  { at: 100, name: ["Raja Muatan", "King of the Load"], pay: 1.2, coins: 9000, credits: 3 }, { at: 250, name: ["Legenda Jalan Raya", "Legend of the Highway"], pay: 1.3, coins: 22_000, credits: 5 },
];
export const truckRank = (rentals: number) => truckRanks.findLastIndex((r) => rentals >= r.at);

export type Haul = { job: TruckJobId; start: number; end: number; pay: number; cost: number; tip: number; story: number };
export type Truck = { id: number; kind: TruckKind; /** What stood behind the cab on the last job. */ body: TruckBody; job?: Haul };
export type Fleet = { seed: number; /** Counts the lists of requests seen so far. */ n: number; /** The best truck of the ladder when this list was drawn, so a new truck does not chase the requests away. */ top: number; cars: Truck[]; /** Rentals that came back. */ rentals: number; /** All pay and tips minus all costs. */ profit: number };
export const newFleet = (seed: number): Fleet => ({ seed, n: 0, top: 0, cars: [{ id: 1, kind: "l300", body: "bed" }], rentals: 0, profit: 0 });
export type TruckOrder = { job: TruckJobId; pay: number };
/** How many people want to rent, from a quiet moment to a very busy one, see crowd.ts. */
export const truckCount = [2, 4, 5, 6] as const;
/** Everybody who could ask now; `truckCount` says how many of them are really there. The first can be done with any truck, the second is always for a food truck, and from the fourth on they may ask for the next truck of the ladder. */
export function truckOrders(a: Pick<Fleet, "seed" | "n" | "top">, crowd: Level = 1): TruckOrder[] {
  const r = random((a.seed % 1_000_000_007) + a.n * 6959), out: TruckOrder[] = []; r();
  for (const [most, food] of [[0, false], [a.top, true], [a.top, false], [a.top + 1, false], [a.top, false], [a.top + 1, false]] as const) { const list = truckJobs.filter((j) => j.need <= most && isFood(j.body) === food && !out.some((o) => o.job === j.id)), j = list[Math.floor(r() * list.length)]; out.push({ job: j.id, pay: Math.round(j.pay * (0.9 + r() * 0.25) * eager[crowd]) }); }
  return out;
}
/** Draws the next four requests. */
export const nextHauls = (a: Fleet) => { a.n++; a.top = Math.max(0, ...a.cars.map((c) => truckStep(c.kind))); };
/** What a truck brings home for a request, before the tip. */
export function truckOffer(a: Pick<Fleet, "rentals">, c: Pick<Truck, "kind">, o: TruckOrder) { const step = truckStep(c.kind), j = truckJob(o.job), pay = Math.round(o.pay * truckKinds[step].pay * truckRanks[truckRank(a.rentals)].pay); return { pay, cost: j.cost, profit: pay - j.cost, able: j.need <= step }; }
/** How it went, for a load and for a food truck. `tip` is a part of the pay. */
export const truckStories: { says: Text; tip: number; food?: true }[] = [
  { says: ["Sampai tepat waktu, dan muatannya utuh semua.", "Right on time, and nothing was broken."], tip: 0 },
  { says: ["Penerimanya kaget karena sampai lebih cepat dari janjinya.", "It got there sooner than promised, to everyone's surprise."], tip: 0.08 },
  { says: ["Klakson telolet di tikungan, anak-anak bersorak.", "A tune on the horn at the corner, and the children cheered."], tip: 0.05 },
  { says: ["Kuli angkutnya diberi es teh. Bongkar muatnya jadi cepat.", "There was iced tea for the loaders, so it went fast."], tip: 0.05 },
  { says: ["Macet dua lampu merah, tapi radionya memutar lagu enak.", "Stuck at two red lights, but the radio played a good song."], tip: 0 },
  { says: ["Pelanggannya puas dan minta truk yang sama minggu depan.", "They were pleased, and want the same truck next week."], tip: 0.12 },
  { says: ["Habis sebelum tutup. Pelanggan terakhir membeli gelas pajangannya.", "Sold out early. The last customer even bought the cup on display."], tip: 0.12, food: true },
  { says: ["Antreannya sampai ke tikungan, tapi semua kebagian.", "The queue went around the corner, but everyone got some."], tip: 0.08, food: true },
  { says: ["Seorang pembeli datang empat kali. Katanya untuk temannya.", "One customer came back four times. For a friend, they said."], tip: 0.05, food: true },
  { says: ["Hujan turun, jadi semua berteduh di bawah atapmu. Sambil jajan.", "It rained, so everybody hid under your awning. And had a bite."], tip: 0.1, food: true },
];
/** Sends a truck out. The caller has checked that it stands still and may do the job. */
export function truckOut(a: Fleet, c: Truck, o: TruckOrder, now: number) {
  const { pay, cost } = truckOffer(a, c, o), j = truckJob(o.job), r = random((a.seed % 1_000_000_007) + a.n * 104_729 + c.id); r(); const fits = truckStories.flatMap((s, i) => (!!s.food === isFood(j.body) ? [i] : [])), story = fits[Math.floor(r() * fits.length)];
  c.body = j.body; c.job = { job: o.job, start: now, end: now + j.min * MIN, pay, cost, tip: Math.round(pay * truckStories[story].tip), story }; nextHauls(a);
}
export const haulProfit = (x: Haul) => x.pay + x.tip - x.cost;
export const trucksBack = (a: Pick<Fleet, "cars">, now: number) => a.cars.filter((c) => c.job && now >= c.job.end);
/** The red dot on the map: nothing was rented out yet, or a truck came back. */
export const truckCalls = (s: Pick<State, "fleet">, now: number) => (!s.fleet.rentals && s.fleet.cars.every((c) => !c.job)) || trucksBack(s.fleet, now).length > 0;
export type FleetResult = { rentals: (Haul & { car: number; kind: TruckKind })[]; pay: number; tips: number; cost: number; profit: number; /** The new rank. */ rank?: number };

export const isFleet = (x: unknown): x is Fleet => {
  const a = x as Fleet, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0; if (!a || typeof a !== "object" || ![a.seed, a.n, a.top, a.rentals, a.profit].every(whole) || a.top >= truckKinds.length || !Array.isArray(a.cars) || !a.cars.length || a.cars.length > truckBays.length) return false;
  return a.cars.every((c, i) => { if (!c || typeof c !== "object" || c.id !== i + 1 || !truckKinds.some((k) => k.id === c.kind) || !bodies.includes(c.body)) return false; const v = c.job; if (v === undefined) return true;
    if (!v || typeof v !== "object") return false; const j = truckJobs.find((q) => q.id === v.job); return !!j && [v.start, v.end, v.pay, v.cost, v.tip, v.story].every(whole) && v.end > v.start && v.end - v.start <= j.min * MIN && v.pay <= j.pay * 7 && v.cost === j.cost && v.tip <= v.pay && v.story < truckStories.length; });
};
