// Land in the town. A business of your own needs a plot first. It is sold in the shop, not on the map: once it is paid, the building goes up on a random free spot of the town, and that takes a while.
// The owner of the game named thirteen: the online taxi, the travel business, the tow truck, the hospital with ambulances for hire, Nadh Truck, the Angkot Garage, the bus terminal, the car wash, the car audio shop, the car interior shop, the AC specialist, the car electrics specialist, and a car workshop. Everything else on the map is always there.
import type { State } from "./engine.ts";
import { AC } from "./ac.ts";
import { AID } from "./ambulance.ts";
import { ANGKOT } from "./angkot.ts";
import { AUDIO } from "./audio.ts";
import { INTERIOR } from "./interior.ts";
import { BUS } from "./bus.ts";
import { CARWASH } from "./carwash.ts";
import { TAXI } from "./taxi.ts";
import { TOW } from "./tow.ts";
import { TRAVEL } from "./travel.ts";
import { HAUL } from "./trucks.ts";
import { REPAIR } from "./repair.ts";
import { VOLT } from "./volt.ts";

const HOUR = 3_600_000;
/** How many places in town a business can end up on. Where they lie is in plot-art.tsx. */
export const SPOTS = 13;
/** A plot you bought: which business, on which spot, and when the building is done. */
export type Plot = { id: LandId; spot: number; ready: number };
type Text = readonly [string, string];
export type LandId = "taxi" | "travel" | "tow" | "hospital" | "truck" | "angkot" | "bus" | "wash" | "audio" | "interior" | "ac" | "volt" | "repair";
export type Land = { id: LandId; name: Text; /** What you can do there. */ says: Text; level: number; price: number; /** For gems instead. */ gems?: number; /** How long the builders need. */ ms: number };
export const lands: Land[] = [
  { id: "taxi", name: ["Kantor taxi online", "Online taxi office"], says: ["Tarik penumpang kapan saja, tanpa batas dan tanpa bensin.", "Drive passengers whenever you like, without a limit and without fuel."], level: TAXI.level, price: 1000, ms: 3 * HOUR },
  { id: "travel", name: ["Kantor travel", "Travel office"], says: ["Antar orang dari Jakarta ke Bandung dan sebaliknya. Satu Isuzu Elf sudah termasuk.", "Take people from Jakarta to Bandung and back. One Isuzu Elf comes with it."], level: TRAVEL.level, price: 2500, ms: 12 * HOUR },
  { id: "tow", name: ["Garasi derek", "Tow truck yard"], says: ["Tolong mobil yang mogok di kota. Truk dereknya dibeli terpisah.", "Help cars that broke down in town. You buy the truck separately."], level: TOW.level, price: 1200, ms: 6 * HOUR },
  { id: "hospital", name: ["Rumah sakit", "Hospital"], says: ["Sewakan ambulans untuk antar pasien dan siaga acara. Ambulans pertamanya, Colt L300, dibeli terpisah.", "Rent out ambulances for patients and events. You buy the first one, a Colt L300, separately."], level: AID.level, price: 2000, ms: 8 * HOUR },
  { id: "truck", name: ["Nadh Truck", "Nadh Truck"], says: ["Sewakan truk untuk sayuran, hewan, paket, dan belanjaan, atau buka food truck. Satu Mitsubishi Colt L300 gratis.", "Rent out trucks for vegetables, animals, parcels and groceries, or open a food truck. One Mitsubishi Colt L300 comes for free."], level: HAUL.level, price: 3000, ms: 14 * HOUR },
  { id: "angkot", name: ["Garasi Angkot", "Angkot Garage"], says: ["Sewakan sampai 20 angkot, bensin atau listrik, dari oplet sampai Mikrotrans EV. Satu Oplet Morris gratis.", "Rent out up to 20 public minibuses, gasoline or electric, from the oplet to the Mikrotrans EV. One Morris oplet comes for free."], level: ANGKOT.level, price: 1800, ms: 7 * HOUR },
  { id: "bus", name: ["Terminal Bus", "Bus Terminal"], says: ["Lahan terminal untuk PO bus AKAP-mu sendiri. Berangkatkan sampai 20 bus bensin dan 20 bus listrik dari Jakarta ke Bandung dan kota lain. Satu bus bensin dan satu bus listrik gratis.", "Land for a coach company of your own. Send up to 20 gasoline and 20 electric coaches from Jakarta to Bandung and other towns. One of each comes for free."], level: BUS.level, price: 6000, ms: 16 * HOUR },
  { id: "wash", name: ["Cuci Mobil Kinclong", "Kinclong Car Wash"], says: ["Cuci sampai 10 mobil pelanggan sekaligus, dari kilat sampai detailing. Sepuluh pekerja sudah siap. Listrik, sabun, dan upah kamu yang bayar.", "Wash up to 10 customers' cars at once, from a quick rinse to full detailing. Ten workers are ready. You pay for power, soap and wages."], level: CARWASH.level, price: 4500, ms: 12 * HOUR },
  { id: "audio", name: ["Spesialis Audio Mobil", "Car Audio Specialist"], says: ["Pasang head unit, speaker, subwoofer, sampai DSP di mobil pelanggan dan mobilmu sendiri. Delapan merek, tim sendiri, dan promo di hari tertentu.", "Fit head units, speakers, subwoofers and DSP in customers' cars and your own. Eight brands, a team of your own, and promotions on some days."], level: AUDIO.level, price: 5000, gems: 10, ms: 10 * HOUR },
  { id: "interior", name: ["Spesialis Desain Interior Mobil", "Car Interior Specialist"], says: ["Jok, setir, dasbor, pintu, karpet, plafon, dan lampu ambient untuk mobil pelanggan dan mobilmu sendiri. Tujuh belas bahan, banyak warna, dan hasilnya terlihat 3D di dalam mobil.", "Seats, wheel, dashboard, doors, carpet, headliner and ambient light for customers' cars and your own. Seventeen materials, many colors, and you see the result in 3D inside the car."], level: INTERIOR.level, price: 5500, gems: 11, ms: 11 * HOUR },
  { id: "ac", name: ["Spesialis AC Mobil & Bus", "Car & Coach AC Specialist"], says: ["Servis AC sampai 20 kendaraan sekaligus: mobil, SUV, van, pikap, truk, angkot, dan bus. Empat belas layanan, kru spesialis, promo acak, dan bisa jalan otomatis.", "AC service for up to 20 vehicles at once: cars, SUVs, vans, pickups, trucks, angkots and coaches. Fourteen services, a crew of specialists, promotions by chance, and it can run by itself."], level: AC.level, price: 7500, gems: 15, ms: 18 * HOUR },
  { id: "volt", name: ["Spesialis Kelistrikan Mobil", "Car Electrics Specialist"], says: ["Kerjakan sampai 10 mobil sekaligus: aki, dinamo, korsleting, ECU, mobil listrik, dan upgrade lampu dari 17 merek. Tim lengkap sudah siap. Listrik, gaji, pajak, dan sewa lahan kamu yang bayar.", "Work on up to 10 cars at once: batteries, motors, short circuits, ECUs, electric cars, and lamps from 17 brands. A full team is ready. You pay for power, wages, tax and land."], level: VOLT.level, price: 9000, gems: 18, ms: 20 * HOUR },
  { id: "repair", name: ["Bengkel Mobil", "Car Workshop"], says: ["Bengkel umum milikmu sendiri: 102 layanan dari ganti oli sampai turun mesin, kelistrikan, dan AC. Sampai 10 kendaraan sekaligus, juga truk dan bus. Empat belas karyawan sudah siap. Gaji, token listrik, dan biaya lain kamu yang bayar.", "A workshop of your own: 102 services from an oil change to an engine rebuild, electrics and air conditioning. Up to 10 vehicles at once, trucks and coaches too. Fourteen people are ready. You pay for wages, electricity tokens and the rest."], level: REPAIR.level, price: 12_000, gems: 24, ms: 24 * HOUR },
];
export const landOf = (id: LandId) => lands.find((l) => l.id === id)!;
export const plotOf = (s: Pick<State, "land">, id: LandId) => s.land.find((p) => p.id === id);
/** Whether the building stands and the business can be used. */
export const standing = (s: Pick<State, "land">, id: LandId, now: number) => { const p = plotOf(s, id); return !!p && now >= p.ready; };
/** How far the builders are, from 0 to 1. */
export const built = (p: Plot, now: number) => Math.min(1, Math.max(0, 1 - (p.ready - now) / landOf(p.id).ms));
/** What it costs in gems to have the building at once: one for every hour that has begun. */
export const landRush = (p: Plot, now: number) => Math.max(1, Math.ceil((p.ready - now) / HOUR));
/** The spot a new business gets: any one that is still empty. */
export const spotFor = (s: Pick<State, "land">, seed: number) => { const free = Array.from({ length: SPOTS }, (_, i) => i).filter((i) => !s.land.some((p) => p.spot === i)); return free[seed % free.length]; };
/** The land of a save from before land was sold: whoever already ran a business there keeps it for free, where it always was. */
export const landInUse = (s: Pick<State, "taxi" | "travel" | "tow" | "aid" | "fleet" | "angkot" | "bus">): Plot[] => {
  const used: Record<LandId, boolean> = { taxi: s.taxi.rides > 0, travel: s.travel.trips > 0 || s.travel.vans.length > 1, tow: s.tow.truck > 0, hospital: s.aid.cars.length > 0, truck: s.fleet.rentals > 0, angkot: s.angkot.rentals > 0, bus: s.bus.n > 0, wash: false /* newer than the land */, audio: false, interior: false, ac: false, volt: false, repair: false };
  return lands.flatMap((l, spot) => (used[l.id] ? [{ id: l.id, spot, ready: 0 }] : []));
};
export const isLand = (x: unknown): x is Plot[] => Array.isArray(x) && x.every((p) => p && lands.some((l) => l.id === p.id) && Number.isInteger(p.spot) && p.spot >= 0 && p.spot < SPOTS && Number.isFinite(p.ready) && p.ready >= 0) && new Set(x.map((p) => p.id)).size === x.length && new Set(x.map((p) => p.spot)).size === x.length;
