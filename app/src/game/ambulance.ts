// The hospital and its ambulances for hire. You need money for the first one, a Colt L300; every rental brings some back, and better cars get better work.
// What people ask for follows from the seed and a counter, so only the cars and the counters are saved.
import { eager, type Level } from "./crowd.ts";
import type { State } from "./engine.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
const MIN = 60_000;
export type AidKind = "l300" | "apv" | "granmax" | "starex" | "hiace" | "alphard";
/** The ladder, from the first car to the best. `price` is what you pay to trade the one before for it, `rentals` how often you must have rented out by then, and `pay` multiplies what a job brings. */
export const aidKinds: { id: AidKind; name: string; price: number; rentals: number; pay: number; says: Text }[] = [
  { id: "l300", name: "Mitsubishi Colt L300", price: 0, rentals: 0, pay: 1, says: ["Tua, tapi tidak pernah menolak panggilan.", "Old, but it never turns down a call."] },
  { id: "apv", name: "Suzuki APV", price: 5000, rentals: 4, pay: 1.25, says: ["AC-nya dingin dan lebih enak di jalan jelek.", "Cool air inside, and kinder on bad roads."] },
  { id: "granmax", name: "Daihatsu Gran Max", price: 8000, rentals: 10, pay: 1.55, says: ["Bak lega, semua alat muat berjejer.", "A roomy box: every tool has its place."] },
  { id: "starex", name: "Hyundai Starex Mover", price: 15_000, rentals: 22, pay: 1.95, says: ["Lebar dan tenang, cocok untuk perjalanan jauh.", "Wide and calm, made for long trips."] },
  { id: "hiace", name: "Toyota Hiace", price: 26_000, rentals: 40, pay: 2.5, says: ["Atapnya tinggi, dokter bisa berdiri di dalam.", "The roof is so high that a doctor can stand inside."] },
  { id: "alphard", name: "Toyota Alphard 2026", price: 45_000, rentals: 70, pay: 3.2, says: ["Ambulans paling mewah di kota. Kursinya bisa jadi kasur.", "The finest ambulance in town. The seats turn into beds."] },
];
export const stepOf = (k: AidKind) => aidKinds.findIndex((x) => x.id === k);
export const AID = { level: 6, xp: 8, perHour: 10 } as const;
/** Every place in the yard: what the Colt L300 for it costs, and how often you must have rented out by then. */
export const bays: { price: number; rentals: number }[] = [{ price: 4500, rentals: 0 }, { price: 6000, rentals: 8 }, { price: 9000, rentals: 30 }];

export type AidJobId = "checkup" | "home" | "blood" | "run" | "night" | "move" | "match" | "film" | "concert" | "city" | "airport" | "circuit" | "guest" | "therapy" | "vaccine" | "marathon" | "baby" | "camp";
/** The work. `need` is the first car of the ladder that may do it, `cost` is fuel and the crew. */
export const aidJobs: { id: AidJobId; name: Text; says: Text; min: number; pay: number; cost: number; need: number }[] = [
  { id: "checkup", name: ["Antar kakek kontrol", "Take grandpa to his check-up"], says: ["Beliau minta sirenenya dinyalakan sebentar saja.", "He would love to hear the siren, just once."], min: 10, pay: 130, cost: 25, need: 0 },
  { id: "home", name: ["Antar pasien pulang", "Take a patient home"], says: ["Sudah sembuh dan tidak sabar makan masakan rumah.", "All better, and looking forward to a meal at home."], min: 20, pay: 210, cost: 35, need: 0 },
  { id: "blood", name: ["Antar kantong darah", "Deliver blood for the blood bank"], says: ["Kotaknya harus tetap dingin sampai tujuan.", "The box has to stay cold all the way."], min: 30, pay: 290, cost: 45, need: 0 },
  { id: "run", name: ["Siaga lomba lari sekolah", "Stand by at the school run"], says: ["Paling banter ada yang butuh plester.", "At worst somebody needs a plaster."], min: 60, pay: 460, cost: 60, need: 0 },
  { id: "night", name: ["Siaga malam di klinik", "Night watch at the clinic"], says: ["Disewa sampai pagi. Cocok sebelum kamu tidur.", "Hired until morning. Just right before you go to sleep."], min: 480, pay: 1700, cost: 200, need: 0 },
  { id: "move", name: ["Pindahan ke rumah sakit lain", "Move to another hospital"], says: ["Jalannya pelan-pelan, infusnya tidak boleh goyang.", "Nice and slow, so the drip does not swing."], min: 45, pay: 420, cost: 60, need: 1 },
  { id: "match", name: ["Siaga pertandingan bola", "Stand by at the football match"], says: ["Parkir di pinggir lapangan, dapat tempat nonton terbaik.", "Parked next to the field, with the best view of all."], min: 120, pay: 800, cost: 100, need: 1 },
  { id: "film", name: ["Dipakai syuting sinetron", "Star in a TV show"], says: ["Adegannya diulang tujuh kali karena aktornya tertawa.", "They film it seven times, because the actor keeps laughing."], min: 90, pay: 760, cost: 70, need: 2 },
  { id: "concert", name: ["Siaga konser", "Stand by at a concert"], says: ["Kebanyakan yang datang cuma kurang minum.", "Most visitors just forgot to drink."], min: 180, pay: 1200, cost: 140, need: 2 },
  { id: "city", name: ["Antar pasien ke luar kota", "Take a patient to another city"], says: ["Perjalanan jauh, jadi butuh mobil yang tenang.", "A long way, so the ride has to be calm."], min: 240, pay: 1600, cost: 240, need: 3 },
  { id: "airport", name: ["Jemput pasien di bandara", "Meet a patient at the airport"], says: ["Dokternya ikut naik dan minta berdiri.", "The doctor rides along and wants to stand."], min: 120, pay: 1150, cost: 120, need: 4 },
  { id: "circuit", name: ["Siaga hari balap di sirkuit", "Stand by at the race track"], says: ["Semua pembalap berharap tidak bertemu kamu.", "Every driver hopes not to meet you."], min: 360, pay: 2100, cost: 220, need: 4 },
  { id: "guest", name: ["Kawal tamu negara", "Ride along with a state guest"], says: ["Ikut iring-iringan sampai acaranya selesai.", "Part of the motorcade until the day is done."], min: 480, pay: 2900, cost: 300, need: 5 },
  { id: "therapy", name: ["Antar jemput fisioterapi", "Trips to the physiotherapist"], says: ["Berangkat pakai kursi roda, pulang sudah bercanda.", "Out in a wheelchair, back with a joke."], min: 25, pay: 240, cost: 40, need: 0 },
  { id: "vaccine", name: ["Vaksin keliling desa", "Vaccines for the villages"], says: ["Anak-anak dapat permen, orang tuanya juga minta.", "The children get candy, and so do the parents."], min: 90, pay: 640, cost: 80, need: 0 },
  { id: "marathon", name: ["Siaga maraton kota", "Stand by at the city marathon"], says: ["Empat puluh kilometer, dan kita mengikuti yang terakhir.", "Forty kilometers, right behind the last runner."], min: 240, pay: 1450, cost: 170, need: 1 },
  { id: "baby", name: ["Jemput ibu dan bayi", "Bring mother and baby home"], says: ["Seluruh keluarga ikut, balonnya juga.", "The whole family comes along, and so do the balloons."], min: 40, pay: 520, cost: 55, need: 2 },
  { id: "camp", name: ["Klinik keliling di pengungsian", "Clinic at the relief camp"], says: ["Dokter, obat, dan satu kotak mainan.", "Doctors, medicine, and one box of toys."], min: 300, pay: 1900, cost: 230, need: 3 },
];
export const aidJob = (id: AidJobId) => aidJobs.find((j) => j.id === id)!;

/** The more often you rent out, the better the name of the hospital, and the more people pay. */
export const aidRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Ambulans Baru Datang", "New in Town"], pay: 1, coins: 0, credits: 0 }, { at: 10, name: ["Ambulans Langganan", "The One They Call"], pay: 1.05, coins: 1000, credits: 1 }, { at: 40, name: ["Ambulans Andalan", "Trusted Ambulances"], pay: 1.12, coins: 3000, credits: 2 },
  { at: 100, name: ["Ambulans Juara", "Champion Ambulances"], pay: 1.2, coins: 8000, credits: 3 }, { at: 250, name: ["Sahabat Seluruh Kota", "Friend of the Whole Town"], pay: 1.3, coins: 20_000, credits: 5 },
];
export const aidRank = (rentals: number) => aidRanks.findLastIndex((r) => rentals >= r.at);

export type Rental = { job: AidJobId; start: number; end: number; pay: number; cost: number; tip: number; story: number };
export type Ambulance = { id: number; kind: AidKind; job?: Rental };
export type Aid = { seed: number; /** Counts the lists of requests seen so far. */ n: number; /** The best car of the ladder when this list was drawn, so a new car does not chase the requests away. */ top: number; cars: Ambulance[]; /** Rentals that came back. */ rentals: number; /** All pay and tips minus all costs. */ profit: number };
export const newAid = (seed: number): Aid => ({ seed, n: 0, top: 0, cars: [], rentals: 0, profit: 0 });
export type AidOrder = { job: AidJobId; pay: number };
/** How many people want to rent, from a quiet moment to a very busy one, see crowd.ts. */
export const aidCount = [2, 3, 4, 5] as const;
/** Everybody who could ask now; `aidCount` says how many of them are really there. The first can be done with any car; the third and the last may ask for the next car of the ladder. */
export function aidOrders(a: Pick<Aid, "seed" | "n" | "top">, crowd: Level = 1): AidOrder[] {
  const r = random((a.seed % 1_000_000_007) + a.n * 7919), out: AidOrder[] = []; r();
  for (const most of [0, a.top, a.top + 1, a.top + 1, a.top + 1]) { const list = aidJobs.filter((j) => j.need <= most && !out.some((o) => o.job === j.id)), j = list[Math.floor(r() * list.length)]; out.push({ job: j.id, pay: Math.round(j.pay * (0.9 + r() * 0.25) * eager[crowd]) }); }
  return out;
}
/** Draws the next three requests. */
export const nextOrders = (a: Aid) => { a.n++; a.top = Math.max(0, ...a.cars.map((c) => stepOf(c.kind))); };
/** What a car brings home for a request, before the tip. */
export function aidOffer(a: Pick<Aid, "rentals">, c: Pick<Ambulance, "kind">, o: AidOrder) { const k = aidKinds[stepOf(c.kind)], j = aidJob(o.job), pay = Math.round(o.pay * k.pay * aidRanks[aidRank(a.rentals)].pay); return { pay, cost: j.cost, profit: pay - j.cost, able: j.need <= stepOf(c.kind) }; }
/** How it went. `tip` is a part of the pay. */
export const aidStories: { says: Text; tip: number }[] = [
  { says: ["Semua kendaraan minggir. Tepuk tangan untuk kota ini.", "Every car made way. Well done, town."], tip: 0 },
  { says: ["Keluarganya membawakan kru sekotak kue lapis.", "The family gave the crew a box of layer cake."], tip: 0.05 },
  { says: ["Sopirnya hafal semua jalan tikus. Sampai lebih cepat.", "The driver knows every shortcut and was early."], tip: 0.08 },
  { says: ["Seorang anak bertanya apakah lampunya bisa dibawa pulang.", "A child asked whether the lights could come home with them."], tip: 0.03 },
  { says: ["Hujan deras, tapi mobilnya tetap kering dan hangat di dalam.", "Heavy rain, but warm and dry inside."], tip: 0.05 },
  { says: ["Perawatnya bercerita sepanjang jalan. Semua lupa rasa sakitnya.", "The nurse told stories all the way, and nothing hurt anymore."], tip: 0.1 },
  { says: ["Tidak ada kejadian apa-apa. Itu kabar paling baik.", "Nothing happened at all. That is the best news."], tip: 0 },
  { says: ["Penyewa memberi tip dan minta mobil yang sama minggu depan.", "They left a tip, and want the same car next week."], tip: 0.12 },
];
/** Sends a car out. The caller has checked that it stands still and may do the job. */
export function rentOut(a: Aid, c: Ambulance, o: AidOrder, now: number) {
  const { pay, cost } = aidOffer(a, c, o), r = random((a.seed % 1_000_000_007) + a.n * 104_729 + c.id); r(); const story = Math.floor(r() * aidStories.length);
  c.job = { job: o.job, start: now, end: now + aidJob(o.job).min * MIN, pay, cost, tip: Math.round(pay * aidStories[story].tip), story }; nextOrders(a);
}
export const rentalProfit = (x: Rental) => x.pay + x.tip - x.cost;
export const aidBack = (a: Pick<Aid, "cars">, now: number) => a.cars.filter((c) => c.job && now >= c.job.end);
/** The red dot on the map: the yard is still empty, or a car came back. */
export const aidCalls = (s: Pick<State, "aid">, now: number) => !s.aid.cars.length || aidBack(s.aid, now).length > 0;
export type AidResult = { rentals: (Rental & { car: number })[]; pay: number; tips: number; cost: number; profit: number; /** The new rank. */ rank?: number };

export const isAid = (x: unknown): x is Aid => {
  const a = x as Aid, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0; if (!a || typeof a !== "object" || ![a.seed, a.n, a.top, a.rentals, a.profit].every(whole) || a.top >= aidKinds.length || !Array.isArray(a.cars) || a.cars.length > bays.length) return false;
  return a.cars.every((c, i) => { if (!c || typeof c !== "object" || c.id !== i + 1 || !aidKinds.some((k) => k.id === c.kind)) return false; const v = c.job; if (v === undefined) return true;
    if (!v || typeof v !== "object") return false; const j = aidJobs.find((q) => q.id === v.job); return !!j && [v.start, v.end, v.pay, v.cost, v.tip, v.story].every(whole) && v.end > v.start && v.end - v.start <= j.min * MIN && v.pay <= j.pay * 6 && v.cost === j.cost && v.tip <= v.pay && v.story < aidStories.length; });
};
