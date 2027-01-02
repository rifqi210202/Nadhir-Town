// The car electrics specialist: ten bays, one, two or three people on each car, more than thirty kinds of electrical work, and lamps of many brands for customers and for the player's own cars.
// The owner of the game asked for ten cars at once, crews that follow the crowd, promotions on days that come by chance, bills for taxes, power and wages, lamps whose price follows their quality, and exclusive goods that only gems can buy.
// Who comes follows from the player's own number and the minute, so only the work, the team, the special tools and the books are saved. It works like the AC shop, see ac.ts.
import { kwhPrice } from "./angkot.ts";
import { dueAt, spanOf, stopped, unpaid, wageFor, type Bill } from "./audio.ts";
import { carSize, sizeOf } from "./carwash.ts";
import { allCars, carModel } from "./catalog.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { evCars, hash, isEv as isElectric } from "./ev.ts";
import { gasCars } from "./ice.ts";
import { weekEnd, weekOf } from "./league.ts";
import { random } from "./race.ts";
import { sportNew } from "./sport.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
/** `wait`: how many minutes a customer waits. `auto`: how long the shop runs by itself while you are away. `idle` and `each`: kWh a month for the shop and for everybody in the team. `care` and `rag`: tools a month and for each car.
 * `rent`: land a month. `tax`: business tax, a share of what comes in. `scan`: the licence of the scanner and the internet. `waste`: taking an old battery away. `parts`: what a lamp costs you, as a share of its price. */
export const VOLT = { level: 9, bays: 10, team: 10, queue: 14, wait: 45, auto: 4 * HOUR, idle: 50, each: 4, care: 50, rag: 3, rent: 260, tax: 0.02, scan: 90, waste: 6, parts: 0.5, grace: 3 * DAY, xp: 4, perMin: 0.28, log: 12 } as const;

// The team.
export type RoleId = "wire" | "lamp" | "ecu" | "desk";
export const voltRoles: { id: RoleId; name: Text; says: Text; pay: number; step: number; most: number }[] = [
  { id: "wire", name: ["Teknisi kelistrikan", "Electrician"], says: ["Aki, dinamo, kabel, dan semua yang korslet.", "Batteries, motors, wiring and everything that shorts."], pay: 50, step: 20, most: 4 },
  { id: "lamp", name: ["Ahli lampu", "Lamp expert"], says: ["Pasang, retrofit, dan setel sorot lampu.", "Fits, retrofits and aims lamps."], pay: 50, step: 22, most: 3 },
  { id: "ecu", name: ["Ahli diagnosa ECU & EV", "ECU and EV diagnostics"], says: ["Scan komputer mobil, sensor, dan baterai mobil listrik.", "Scans the car's computer, sensors and EV batteries."], pay: 60, step: 25, most: 2 },
  { id: "desk", name: ["Kasir", "Cashier"], says: ["Menyambut pelanggan: antrean lebih panjang dan tip lebih besar.", "Greets everybody: a longer queue and bigger tips."], pay: 45, step: 15, most: 1 },
];
export type Staff = { who: number; role: RoleId; skill: number; pay: number; since: number };

// Lamps.
export type LampId = "head" | "proj" | "fog" | "drl" | "sign" | "stop" | "cabin" | "under" | "bar";
/** `price` is for a brand in the middle, `gems` for an exclusive one. `glow`: how much it adds to the light of a car. */
export type Lamp = { id: LampId; name: Text; says: Text; price: number; gems: number; min: number; kwh: number; glow: number; share: number };
export const lamps: Lamp[] = [
  { id: "head", name: ["Headlamp LED", "LED Headlamps"], says: ["Bohlam LED putih terang, tinggal ganti bohlamnya.", "Bright white LED bulbs in the old lamp."], price: 300, gems: 4, min: 14, kwh: 1, glow: 20, share: 8 },
  { id: "proj", name: ["Projector Bi-LED", "Bi-LED Projectors"], says: ["Lensa projector: sorotnya rata, jauh, dan tidak menyilaukan.", "A projector lens: even, far, and never blinding."], price: 620, gems: 8, min: 45, kwh: 3, glow: 32, share: 7 },
  { id: "fog", name: ["Foglamp", "Fog Lamps"], says: ["Lampu kabut di bumper untuk hujan dan kabut.", "Low in the bumper, for rain and mist."], price: 290, gems: 4, min: 18, kwh: 1, glow: 12, share: 6 },
  { id: "drl", name: ["DRL & Angel Eyes", "DRL and Angel Eyes"], says: ["Cincin dan alis lampu yang menyala siang hari.", "Rings and brows that shine by day."], price: 340, gems: 5, min: 28, kwh: 2, glow: 10, share: 5 },
  { id: "sign", name: ["Sein Sequential", "Sequential Indicators"], says: ["Sein yang mengalir ke samping seperti mobil mewah.", "Indicators that run sideways like on a luxury car."], price: 280, gems: 4, min: 20, kwh: 1, glow: 5, share: 4 },
  { id: "stop", name: ["Lampu Belakang LED", "LED Tail Lamps"], says: ["Lampu rem dan belakang LED, lebih cepat terlihat.", "LED brake and tail lamps, seen sooner."], price: 320, gems: 5, min: 20, kwh: 1, glow: 8, share: 4 },
  { id: "cabin", name: ["Lampu Kabin LED", "LED Cabin Lights"], says: ["Plafon, kolong dasbor, dan pintu jadi terang.", "Roof, footwells and doors light up."], price: 250, gems: 2, min: 12, kwh: 1, glow: 3, share: 4 },
  { id: "under", name: ["Lampu Kolong", "Underglow"], says: ["Cahaya warna di kolong mobil, khusus acara dan kontes.", "Colored light under the car, for shows and contests."], price: 360, gems: 5, min: 30, kwh: 2, glow: 4, share: 3 },
  { id: "bar", name: ["Lampu Tembak & Light Bar", "Spot Lamps and Light Bar"], says: ["Empat lampu bulat di hidung mobil untuk jalan gelap.", "Four round lamps on the nose for dark roads."], price: 480, gems: 7, min: 32, kwh: 2, glow: 18, share: 3 },
];
export const lampOf = (id: LampId) => lamps.find((x) => x.id === id)!;
export type Tier = 0 | 1 | 2 | 3;
export const tiers: Text[] = [["Hemat", "Value"], ["Standar", "Standard"], ["Premium", "Premium"], ["Eksklusif", "Exclusive"]];
export type BrandId = "autovision" | "narva" | "stanley" | "ge" | "valeo" | "bosch" | "hella" | "osram" | "philips" | "koito" | "piaa" | "morimoto" | "baja" | "lazer" | "aurora" | "garuda" | "galaksi";
/** `cost` is the price against a brand in the middle, `light` how good it is from 0 to 100. Tier 3 is made up, and for gems only. `glow`: its light under the car. */
export type Brand = { id: BrandId; name: string; from: Text; tier: Tier; cost: number; light: number; color: string; glow: string; makes: LampId[]; says: Text };
const all: LampId[] = lamps.map((x) => x.id);
export const brands: Brand[] = [
  { id: "autovision", name: "Autovision", from: ["Indonesia", "Indonesia"], tier: 0, cost: 0.55, light: 55, color: "#e8402c", glow: "#37e0c0", makes: all, says: ["Merek yang gampang dicari di toko mana saja.", "Easy to find in any shop."] },
  { id: "narva", name: "Narva", from: ["Jerman", "Germany"], tier: 0, cost: 0.62, light: 58, color: "#2fa85a", glow: "#37e0c0", makes: ["head", "fog", "sign", "stop", "cabin"], says: ["Sederhana dan awet.", "Simple, and it lasts."] },
  { id: "stanley", name: "Stanley", from: ["Jepang", "Japan"], tier: 0, cost: 0.68, light: 62, color: "#1f8be0", glow: "#37e0c0", makes: ["head", "fog", "sign", "stop", "cabin"], says: ["Terangnya pas, seperti bawaan pabrik.", "Just right, like from the factory."] },
  { id: "ge", name: "GE", from: ["Amerika", "USA"], tier: 0, cost: 0.72, light: 64, color: "#3b5fb0", glow: "#37e0c0", makes: ["head", "fog", "stop", "cabin"], says: ["Cahaya hangat yang enak untuk mata.", "A warm light that is kind to the eyes."] },
  { id: "valeo", name: "Valeo", from: ["Prancis", "France"], tier: 1, cost: 0.92, light: 73, color: "#35a852", glow: "#4f8dff", makes: ["head", "proj", "fog", "drl", "sign", "stop"], says: ["Lampu belakangnya rapi sekali.", "Their tail lamps fit to the millimetre."] },
  { id: "bosch", name: "Bosch", from: ["Jerman", "Germany"], tier: 1, cost: 1, light: 77, color: "#d4232c", glow: "#4f8dff", makes: ["head", "proj", "fog", "sign", "stop", "cabin"], says: ["Pilihan aman para bengkel.", "The safe choice of every workshop."] },
  { id: "hella", name: "Hella", from: ["Jerman", "Germany"], tier: 1, cost: 1.08, light: 80, color: "#f0b21a", glow: "#4f8dff", makes: ["head", "proj", "fog", "drl", "stop", "bar"], says: ["Jago di kabut dan hujan.", "At its best in mist and rain."] },
  { id: "osram", name: "Osram", from: ["Jerman", "Germany"], tier: 1, cost: 1.15, light: 83, color: "#ff7a1a", glow: "#4f8dff", makes: ["head", "proj", "fog", "drl", "sign", "cabin", "under"], says: ["Putih bersih dan hemat listrik.", "Clean white, and easy on the battery."] },
  { id: "philips", name: "Philips", from: ["Belanda", "Netherlands"], tier: 1, cost: 1.2, light: 85, color: "#1467c8", glow: "#4f8dff", makes: all, says: ["Lengkap, terang, dan tahan lama.", "The whole range, bright and long-lived."] },
  { id: "koito", name: "Koito", from: ["Jepang", "Japan"], tier: 2, cost: 1.6, light: 91, color: "#8a1f3c", glow: "#ff4fa0", makes: ["head", "proj", "drl", "sign", "stop"], says: ["Dipakai banyak mobil mewah dari pabriknya.", "Many luxury cars leave the factory with it."] },
  { id: "piaa", name: "PIAA", from: ["Jepang", "Japan"], tier: 2, cost: 1.7, light: 92, color: "#e6b800", glow: "#ff4fa0", makes: ["head", "fog", "bar", "stop"], says: ["Langganan mobil reli.", "A regular on rally cars."] },
  { id: "morimoto", name: "Morimoto", from: ["Amerika", "USA"], tier: 2, cost: 1.85, light: 94, color: "#6b3fd6", glow: "#ff4fa0", makes: ["proj", "fog", "drl", "sign", "stop", "under"], says: ["Favorit tukang retrofit.", "What retrofitters dream of."] },
  { id: "baja", name: "Baja Designs", from: ["Amerika", "USA"], tier: 2, cost: 1.95, light: 95, color: "#ff5a1f", glow: "#ff4fa0", makes: ["fog", "bar", "cabin", "under"], says: ["Terangnya sampai ujung gurun.", "Lights the desert to the other end."] },
  { id: "lazer", name: "Lazer Lamps", from: ["Inggris", "UK"], tier: 2, cost: 2.1, light: 96, color: "#20262d", glow: "#ff4fa0", makes: ["head", "bar", "fog"], says: ["Tipis, ringan, dan sangat jauh.", "Slim, light and very far."] },
  { id: "aurora", name: "Gembul Aurora", from: ["Bengkel Setrum Jaya", "Setrum Jaya workshop"], tier: 3, cost: 1, light: 98, color: "#12c7b4", glow: "#2affc8", makes: all, says: ["Hijau toska seperti langit kutub.", "Teal like the polar sky."] },
  { id: "garuda", name: "Gembul Garuda Emas", from: ["Bengkel Setrum Jaya", "Setrum Jaya workshop"], tier: 3, cost: 1.5, light: 99, color: "#ffb800", glow: "#ffc21f", makes: all, says: ["Emas hangat, hanya untuk kolektor.", "Warm gold, for collectors only."] },
  { id: "galaksi", name: "Gembul Galaksi Laser", from: ["Bengkel Setrum Jaya", "Setrum Jaya workshop"], tier: 3, cost: 2, light: 100, color: "#a13bff", glow: "#b04bff", makes: all, says: ["Laser ungu, paling terang di kota.", "A purple laser, the brightest in town."] },
];
export const brandOf = (id: BrandId) => brands.find((b) => b.id === id)!;
export const makersOf = (lamp: LampId) => brands.filter((b) => b.makes.includes(lamp));

// The work.
export type ToolId = "meter" | "battery" | "alternator" | "fuse" | "harness" | "motor" | "scanner" | "horn" | "plug" | "sensor" | "key" | "polisher";
export type ServiceId = "check" | "aki" | "charge" | "alt" | "starter" | "relay" | "short" | "harness" | "wiper" | "window" | "lock" | "alarm" | "horn" | "scan" | "flash" | "sensor" | "mirror" | "coil" | "ground" | "blink" | "cluster" | "fan" | "polish" | "aim" | "key" | "seat" | "bms" | "port" | "hv" | "aki12" | "inverter";
/** `for`: only cars with an engine, or only electric ones. `waste`: an old battery goes away. */
export type Service = { id: ServiceId; name: Text; says: Text; tool: ToolId; role: RoleId; min: number; pay: number; parts: number; kwh: number; share: number; for?: "gas" | "ev"; waste?: true };
export const services: Service[] = [
  { id: "check", name: ["Cek Kelistrikan Lengkap", "Full Electrical Check"], says: ["Aki, pengisian, sekring, dan semua lampu diukur satu per satu.", "Battery, charging, fuses and every lamp, measured one by one."], tool: "meter", role: "wire", min: 8, pay: 65, parts: 2, kwh: 1, share: 12 },
  { id: "aki", name: ["Ganti Aki", "New Battery"], says: ["Aki soak diganti, yang lama dikirim ke tempat daur ulang.", "Out with the tired one, which goes to be recycled."], tool: "battery", role: "wire", min: 10, pay: 260, parts: 150, kwh: 1, share: 12, for: "gas", waste: true },
  { id: "charge", name: ["Setrum Aki", "Battery Charge"], says: ["Aki tekor diisi pelan sampai penuh.", "A flat battery, filled slowly to the top."], tool: "battery", role: "wire", min: 15, pay: 75, parts: 2, kwh: 4, share: 8 },
  { id: "alt", name: ["Servis Alternator", "Alternator Service"], says: ["Dinamo ampere dibongkar, arang dan regulatornya diganti.", "Apart it comes, for new brushes and a new regulator."], tool: "alternator", role: "wire", min: 35, pay: 340, parts: 90, kwh: 5, share: 6, for: "gas" },
  { id: "starter", name: ["Servis Dinamo Starter", "Starter Motor Service"], says: ["Mobil yang cuma bunyi cetek bisa hidup lagi.", "No more click and nothing else."], tool: "alternator", role: "wire", min: 35, pay: 330, parts: 85, kwh: 5, share: 6, for: "gas" },
  { id: "relay", name: ["Ganti Sekring & Relay", "Fuses and Relays"], says: ["Sekring putus dicari, relay lemah diganti.", "Finds the blown fuse and swaps the weak relay."], tool: "fuse", role: "wire", min: 6, pay: 58, parts: 12, kwh: 1, share: 8 },
  { id: "short", name: ["Lacak Korsleting", "Short Circuit Hunt"], says: ["Kabel yang bocor arus dicari sampai ketemu.", "Follows the leak until it is found."], tool: "meter", role: "wire", min: 40, pay: 380, parts: 40, kwh: 3, share: 5 },
  { id: "harness", name: ["Ganti Kabel Bodi", "New Wiring Harness"], says: ["Kabel getas dan digigit tikus diganti satu jalur penuh.", "Brittle or chewed wiring, replaced from end to end."], tool: "harness", role: "wire", min: 55, pay: 580, parts: 130, kwh: 5, share: 3 },
  { id: "wiper", name: ["Servis Motor Wiper", "Wiper Motor Service"], says: ["Wiper lemas jadi kencang lagi.", "Lazy wipers get their speed back."], tool: "motor", role: "wire", min: 22, pay: 215, parts: 70, kwh: 2, share: 5 },
  { id: "window", name: ["Servis Power Window", "Power Window Service"], says: ["Kaca macet naik turun lagi dengan mulus.", "A stuck window runs smoothly again."], tool: "motor", role: "wire", min: 25, pay: 240, parts: 70, kwh: 2, share: 6 },
  { id: "lock", name: ["Servis Central Lock", "Central Locking Service"], says: ["Semua pintu mengunci bareng lagi.", "Every door locks together again."], tool: "key", role: "wire", min: 24, pay: 230, parts: 70, kwh: 2, share: 5 },
  { id: "alarm", name: ["Alarm & Immobilizer", "Alarm and Immobilizer"], says: ["Mobil tidak bisa dibawa kabur tanpa kuncinya.", "Nobody drives off without the key."], tool: "key", role: "ecu", min: 30, pay: 370, parts: 130, kwh: 2, share: 4 },
  { id: "horn", name: ["Ganti Klakson", "New Horn"], says: ["Dari cempreng jadi berwibawa.", "From a squeak to a proper voice."], tool: "horn", role: "wire", min: 8, pay: 92, parts: 30, kwh: 1, share: 5 },
  { id: "scan", name: ["Scan ECU", "ECU Scan"], says: ["Kode error dibaca dan lampu indikator dipadamkan.", "Reads the error codes and clears the warning lights."], tool: "scanner", role: "ecu", min: 12, pay: 140, parts: 3, kwh: 1, share: 9 },
  { id: "flash", name: ["Update Software ECU", "ECU Software Update"], says: ["Program komputer mobil diperbarui ke versi terakhir.", "The latest program for the car's computer."], tool: "scanner", role: "ecu", min: 25, pay: 290, parts: 10, kwh: 2, share: 4 },
  { id: "sensor", name: ["Ganti Sensor", "New Sensor"], says: ["Sensor oksigen, suhu, parkir, atau ABS yang mati diganti.", "Oxygen, temperature, parking or ABS: the dead one goes."], tool: "sensor", role: "ecu", min: 20, pay: 260, parts: 95, kwh: 1, share: 6 },
  { id: "mirror", name: ["Servis Spion Elektrik", "Power Mirror Service"], says: ["Spion melipat dan bergeser lagi dari tombol.", "Folds and turns at the touch of a button again."], tool: "motor", role: "wire", min: 18, pay: 190, parts: 60, kwh: 1, share: 4 },
  { id: "coil", name: ["Ganti Koil Pengapian", "New Ignition Coil"], says: ["Mesin pincang kembali halus.", "A limping engine runs smoothly."], tool: "fuse", role: "wire", min: 18, pay: 255, parts: 100, kwh: 1, share: 5, for: "gas" },
  { id: "ground", name: ["Kabel Massa & Grounding", "Ground Cables"], says: ["Massa karatan dibersihkan dan ditambah kabel baru.", "Rusty grounds cleaned, and new cables added."], tool: "harness", role: "wire", min: 14, pay: 135, parts: 30, kwh: 1, share: 4 },
  { id: "blink", name: ["Perbaikan Sein & Lampu Rem", "Indicator and Brake Light Repair"], says: ["Lampu yang mati atau berkedip terlalu cepat dibetulkan.", "Fixes lamps that are dead or blink too fast."], tool: "fuse", role: "lamp", min: 8, pay: 72, parts: 18, kwh: 1, share: 7 },
  { id: "cluster", name: ["Servis Panel Instrumen", "Dashboard Cluster Service"], says: ["Speedometer mati dan layar bergaris disolder ulang.", "Dead dials and striped screens, soldered back to life."], tool: "scanner", role: "ecu", min: 35, pay: 390, parts: 110, kwh: 3, share: 3 },
  { id: "fan", name: ["Motor Kipas Radiator", "Radiator Fan Motor"], says: ["Kipas mati bikin mesin panas, jadi motornya diganti.", "A dead fan boils the engine, so it gets a new motor."], tool: "motor", role: "wire", min: 28, pay: 290, parts: 95, kwh: 2, share: 4, for: "gas" },
  { id: "polish", name: ["Poles Mika Lampu", "Headlamp Polish"], says: ["Mika kuning dan buram jadi bening lagi.", "Yellow, cloudy lenses turn clear again."], tool: "polisher", role: "lamp", min: 25, pay: 205, parts: 22, kwh: 3, share: 7 },
  { id: "aim", name: ["Setel Sorot Lampu", "Headlamp Aiming"], says: ["Sorotnya diluruskan supaya tidak menyilaukan.", "Straightens the beam so that it blinds nobody."], tool: "polisher", role: "lamp", min: 8, pay: 75, parts: 1, kwh: 1, share: 6 },
  { id: "key", name: ["Program Kunci Pintar", "Smart Key Programming"], says: ["Kunci hilang? Yang baru langsung dikenali mobilnya.", "Lost it? The car learns the new one right away."], tool: "key", role: "ecu", min: 18, pay: 290, parts: 80, kwh: 1, share: 4 },
  { id: "seat", name: ["Servis Kursi Elektrik", "Power Seat Service"], says: ["Motor dan saklar kursi dibetulkan.", "New life for the seat motors and switches."], tool: "motor", role: "wire", min: 30, pay: 310, parts: 90, kwh: 2, share: 2 },
  { id: "bms", name: ["Cek Baterai Traksi & BMS", "Traction Battery and BMS Check"], says: ["Kesehatan tiap sel baterai mobil listrik dibaca.", "Reads the health of every cell."], tool: "scanner", role: "ecu", min: 30, pay: 360, parts: 8, kwh: 4, share: 14, for: "ev" },
  { id: "port", name: ["Servis Port Pengecasan", "Charging Port Service"], says: ["Port yang longgar atau gosong diganti.", "Swaps a loose or burnt port."], tool: "plug", role: "ecu", min: 30, pay: 390, parts: 110, kwh: 3, share: 9, for: "ev" },
  { id: "hv", name: ["Cek Kabel Tegangan Tinggi", "High-Voltage Cable Check"], says: ["Kabel oranye diperiksa dengan sarung tangan khusus.", "The orange cables, checked with special gloves."], tool: "plug", role: "wire", min: 35, pay: 430, parts: 45, kwh: 3, share: 8, for: "ev" },
  { id: "aki12", name: ["Aki 12V Mobil Listrik", "12V Battery for EVs"], says: ["Mobil listrik juga punya aki kecil, dan itu bisa soak.", "Electric cars have a small battery too, and it gets tired."], tool: "battery", role: "wire", min: 12, pay: 300, parts: 165, kwh: 1, share: 9, for: "ev", waste: true },
  { id: "inverter", name: ["Servis Pendingin Inverter", "Inverter Cooling Service"], says: ["Cairan dan pompa pendingin inverter diganti.", "Fresh coolant and a new pump for the inverter."], tool: "sensor", role: "ecu", min: 40, pay: 470, parts: 110, kwh: 4, share: 6, for: "ev" },
];
/** What a customer wants: a service, or a lamp of some brand. */
export type WorkId = ServiceId | `l:${LampId}`;
const lampIn = (id: string) => (id.startsWith("l:") ? lamps.find((x) => x.id === id.slice(2)) : undefined);
export const workOf = (id: WorkId) => { const l = lampIn(id); return l ? { id, name: l.name, says: l.says, role: "lamp" as RoleId, min: l.min, kwh: l.kwh, share: l.share, lamp: l } : { ...services.find((s) => s.id === id)!, lamp: undefined }; };
const isWork = (id: unknown): id is WorkId => typeof id === "string" && (!!lampIn(id) || services.some((s) => s.id === id));
export const works: WorkId[] = [...services.map((s) => s.id), ...lamps.map((l): WorkId => `l:${l.id}`)];
export const canGet = (model: string) => works.filter((id) => { const f = services.find((s) => s.id === id)?.for; return !f || (f === "ev") === isElectric(model); });

/** Exclusive things for the shop, for gems only. Each is bought once. */
export type GearId = "scanner" | "robot" | "solar" | "neon" | "lounge" | "recycle";
export const gears: { id: GearId; name: Text; says: Text; gems: number }[] = [
  { id: "scanner", name: ["Scanner Hologram", "Hologram Scanner"], says: ["Semua kerjaan ahli ECU & EV 20% lebih cepat.", "ECU and EV work goes 20% faster."], gems: 9 },
  { id: "robot", name: ["Robot Solder Gembul", "Chubby Solder Robot"], says: ["Semua pekerjaan 10% lebih cepat.", "All work goes 10% faster."], gems: 14 },
  { id: "solar", name: ["Atap Panel Surya", "Solar Roof"], says: ["Tagihan listrik turun 40%.", "The power bill is 40% lower."], gems: 12 },
  { id: "neon", name: ["Papan Neon Petir", "Lightning Neon Sign"], says: ["Dua pelanggan lebih banyak di antrean.", "Two more customers in the queue."], gems: 10 },
  { id: "lounge", name: ["Ruang Tunggu Sultan", "Sultan's Lounge"], says: ["Tip pelanggan jadi satu setengah kali.", "Tips are half as much again."], gems: 8 },
  { id: "recycle", name: ["Mesin Daur Ulang Aki", "Battery Recycler"], says: ["Limbah aki tidak perlu dibayar lagi.", "No more paying for old batteries."], gems: 6 },
];
export const gearOf = (id: GearId) => gears.find((g) => g.id === id)!;

export type Crew = 1 | 2 | 3;
export const crews: { n: Crew; speed: number }[] = [{ n: 1, speed: 1 }, { n: 2, speed: 1.8 }, { n: 3, speed: 2.5 }];
export const voltRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Tukang Sekring", "Fuse Fixer"], pay: 1, coins: 0, credits: 0 }, { at: 90, name: ["Jagoan Aki", "Battery Ace"], pay: 1.05, coins: 1600, credits: 1 }, { at: 400, name: ["Dokter Korslet", "Short Circuit Doctor"], pay: 1.12, coins: 5500, credits: 2 },
  { at: 1400, name: ["Pawang Petir", "Lightning Tamer"], pay: 1.2, coins: 15_000, credits: 4 }, { at: 4500, name: ["Raja Setrum Nusantara", "Voltage King of the Islands"], pay: 1.3, coins: 34_000, credits: 6 },
];
export const voltRank = (stars: number) => voltRanks.findLastIndex((r) => stars >= r.at);

export type Job = { bay: number; /** The minute the customer came, or 0 for a car of your own. */ id: number; car?: string; v: string; paint: string; work: WorkId; brand?: BrandId; crew: Crew; start: number; end: number; price: number; parts: number; stars: number; tip: number; promo?: true };
export type Till = { n: number; lamps: number; evs: number; promo: number; pay: number; tips: number; parts: number; stars: number; xp: number };
export type Use = { week: number; jobs: number; in: number; parts: number; kwh: number; waste: number; wage: number };
export type VoltShop = { seed: number; jobs: Job[]; served: number[]; done: number; stars: number; staff: Staff[]; gear: GearId[]; run: boolean; crew: 0 | Crew; at: number; till: Till; use: Use; bills: Bill[]; auto: boolean };
const EMPTY: Till = { n: 0, lamps: 0, evs: 0, promo: 0, pay: 0, tips: 0, parts: 0, stars: 0, xp: 0 }, noUse = (week: number): Use => ({ week, jobs: 0, in: 0, parts: 0, kwh: 0, waste: 0, wage: 0 });
/** The shop opens with a full team, so all ten bays can be busy from the first day. */
export function newVolt(from: number): VoltShop {
  const seed = (from * 23 + 59) % 2_147_483_647, staff = voltRoles.flatMap((r) => Array.from({ length: r.most }, (_, i): Staff => { const who = hash(`${seed}:volt:first:${r.id}:${i}`) || 1, skill = 2 + (Math.floor(who / 13) % 2); return { who, role: r.id, skill, pay: Math.round(((r.pay + r.step * skill) * (95 + (Math.floor(who / 71) % 11))) / 1000) * 10, since: 0 }; }));
  return { seed, jobs: [], served: [], done: 0, stars: 0, staff, gear: [], run: false, crew: 0, at: 0, till: { ...EMPTY }, use: noUse(0), bills: [], auto: false };
}
const has = (w: { gear?: GearId[] }, id: GearId) => !!w.gear?.includes(id);

// Promotions: the day, the hours, the kind and the discount are all drawn.
export type PromoId = "aki" | "lamp" | "scan" | "ev" | "happy";
export const promos: { id: PromoId; name: Text; says: Text; fits: (w: WorkId, model: string) => boolean }[] = [
  { id: "aki", name: ["Pekan Aki Sehat", "Healthy Battery Days"], says: ["Cek, setrum, dan ganti aki lebih murah", "Battery checks, charges and swaps cost less"], fits: (w) => ["check", "aki", "charge", "aki12", "alt"].includes(w) },
  { id: "lamp", name: ["Festival Lampu", "Festival of Lamps"], says: ["Semua lampu baru lebih murah", "Every new lamp costs less"], fits: (w) => w.startsWith("l:") },
  { id: "scan", name: ["Scan Hemat", "Scan for Less"], says: ["Semua kerjaan komputer mobil lebih murah", "All work on the car's computer costs less"], fits: (w) => workOf(w).role === "ecu" },
  { id: "ev", name: ["Hari Mobil Listrik", "Electric Car Day"], says: ["Semua servis mobil listrik lebih murah", "Every service for electric cars costs less"], fits: (_, m) => isElectric(m) },
  { id: "happy", name: ["Jam Setrum", "Happy Volt Hours"], says: ["Semua layanan lebih murah", "Everything costs less"], fits: () => true },
];
export type Promo = { id: PromoId; cut: number; from: number; to: number };
export const promoOf = (id: PromoId) => promos.find((p) => p.id === id)!;
export function promoDay(seed: number, now: number): Promo | null {
  const d = new Date(now), r = random((seed % 1_000_000_007) + (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()) * 7177); r(); if (r() > (d.getDay() % 6 ? 0.42 : 0.65)) return null;
  const from = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8 + Math.floor(r() * 9)).getTime(); return { id: promos[Math.floor(r() * promos.length)].id, from, to: from + (4 + Math.floor(r() * 5)) * HOUR, cut: 10 + 5 * Math.floor(r() * 4) };
}
export const promoOn = (seed: number, now: number) => { const p = promoDay(seed, now); return p && now >= p.from && now < p.to ? p : null; };
export const promosAhead = (seed: number, now: number, days = 7) => Array.from({ length: days }, (_, i) => { const d = new Date(now); return promoDay(seed, new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12).getTime()); }).filter((p): p is Promo => !!p && p.to > now);
export const cutFor = (seed: number, now: number, work: WorkId, model: string) => { const p = promoOn(seed, now); return p && promoOf(p.id).fits(work, model) ? p.cut : 0; };

type Who = Pick<VoltShop, "seed"> & { staff?: Pick<Staff, "role">[]; gear?: GearId[] };
/** How many customers wait when nobody is served, 3 to 14. Rain, rush hours, weekends and promotions bring more. */
export function crowdAt(w: Who, now: number) {
  const d = new Date(now), h = d.getHours(), base = h < 6 ? 3 : h < 9 ? 6 : h < 16 ? 7 : h < 20 ? 8 : 5;
  return Math.max(3, Math.min(VOLT.queue, base + (d.getDay() % 6 || h < 8 || h >= 20 ? 0 : 2) + (promoOn(w.seed, now) ? 3 : 0) + [-4, -2, 0, 2, 4][luckAt("volt", w.seed, now) + 2] + (w.staff?.some((p) => p.role === "desk") ? 1 : 0) + (has(w, "neon") ? 2 : 0)));
}
export const crowdLevel = (n: number) => (n <= 5 ? 0 : n <= 8 ? 1 : n <= 11 ? 2 : 3);

export type Customer = { id: number; v: string; paint: string; work: WorkId; brand?: BrandId; cut: number; leaves: number };
const paints = ["#e8402c", "#1f7fd6", "#f7f9f9", "#262d34", "#ffc21f", "#2fa85a", "#b9c1c9", "#ff8a1f", "#8a3fd6", "#12a3a8"];
const often = (price: number) => (price < 12_000 ? 5 : price < 30_000 ? 2 : 1), passing = [...allCars, ...gasCars, ...evCars, ...sportNew].flatMap((c) => Array.from({ length: often(c.price) }, () => c)), electric = passing.filter((c) => isElectric(c.id));
/** Who came in this minute, or nobody. One in every fifteen minutes always comes. */
export function comer(w: Who, minute: number): Customer | null {
  const at = minute * MIN, r = random((w.seed % 1_000_000_007) + (minute % 9_999_991) * 149); r(); const luck = r(); if (minute % 15 && luck >= (crowdAt(w, at) - 3) / VOLT.wait) return null;
  const promo = promoOn(w.seed, at), want = promo && r() < 0.5 ? promoOf(promo.id) : null, list = want?.id === "ev" ? electric : passing, c = list[Math.floor(r() * list.length)], fits = canGet(c.id).filter((id) => !want || want.fits(id, c.id)), can = fits.length ? fits : canGet(c.id);
  let q = r() * can.reduce((n, id) => n + workOf(id).share, 0); const work = can.find((id) => (q -= workOf(id).share) < 0) ?? can[0], lamp = workOf(work).lamp, k = r() + (c.price > 30_000 ? 0.3 : c.price > 12_000 ? 0.1 : 0), tier = k < 0.4 ? 0 : k < 0.8 ? 1 : 2;
  const makers = lamp ? makersOf(lamp.id).filter((b) => b.tier < 3) : [], able = makers.filter((b) => b.tier === tier), pick = able.length ? able : makers;
  return { id: minute, v: c.id, paint: r() < 0.5 ? c.paint : paints[Math.floor(r() * paints.length)], work, ...(lamp && { brand: pick[Math.floor(r() * pick.length)].id }), cut: cutFor(w.seed, at, work, c.id), leaves: (minute + VOLT.wait) * MIN };
}
export function queueOf(w: Who & Pick<VoltShop, "served">, now: number, who = comer): Customer[] {
  const minute = Math.floor(now / MIN), out: Customer[] = [];
  for (let m = minute - VOLT.wait + 1; m <= minute && out.length < VOLT.queue; m++) { const c = w.served.includes(m) ? null : who(w, m); if (c) out.push(c); }
  return out;
}

type Hands = Pick<VoltShop, "staff"> & { gear?: GearId[] };
export const roleCrew = (w: Hands, role: RoleId) => w.staff.filter((p) => p.role === role);
/** How much faster work of this kind goes, from 0 to 0.4, and the best skill for it. */
export const speedOf = (w: Hands, role: RoleId) => Math.min(0.4, roleCrew(w, role).reduce((n, p) => n + p.skill * 0.03, 0));
export const bestOf = (w: Hands, role: RoleId) => Math.max(0, ...roleCrew(w, role).map((p) => p.skill));
/** What a job costs and brings for this car, with this many people on it. `own`: what you pay for a lamp on a car of your own. */
export function quote(w: Hands & Pick<VoltShop, "stars">, v: string, work: WorkId, brand: BrandId | undefined, crew: Crew, cut = 0) {
  const x = workOf(work), z = sizeOf(carSize(v)), b = x.lamp ? brandOf(brand ?? "bosch") : undefined, big = 1 + (z.pay - 1) * 0.6, lux = carModel(v).price > 45_000 ? 1.35 : carModel(v).price > 20_000 ? 1.15 : 1;
  const min = (x.min * z.work) / crews.find((k) => k.n === crew)!.speed / (1 + speedOf(w, x.role)) / (has(w, "robot") ? 1.1 : 1) / (has(w, "scanner") && x.role === "ecu" ? 1.2 : 1), five = (n: number) => Math.round(n / 5) * 5, base = x.lamp ? x.lamp.price * b!.cost : services.find((s) => s.id === work)!.pay * big;
  const price = five(base * lux * voltRanks[voltRank(w.stars)].pay * (1 - cut / 100)), parts = x.lamp ? Math.round(base * VOLT.parts) : Math.ceil(services.find((s) => s.id === work)!.parts * big), kwh = Math.ceil(x.kwh * z.work), power = kwh * kwhPrice, waste = x.lamp || !services.find((s) => s.id === work)!.waste || has(w, "recycle") ? 0 : VOLT.waste;
  return { ms: Math.round(min * 60) * 1000, price, parts, kwh, power, waste, own: five(base * 0.7 * (1 - cut / 100)), gems: x.lamp && b!.tier === 3 ? Math.ceil(x.lamp.gems * b!.cost) : 0, profit: Math.round(price - parts - power - waste) };
}
export function starsFor(w: Hands & Pick<VoltShop, "seed">, c: Pick<Customer, "id" | "work">, crew: Crew) {
  const best = bestOf(w, workOf(c.work).role), luck = hash(`${w.seed}:${c.id}:volt`) % 100; return Math.max(1, Math.min(5, Math.floor(3 + (best >= 4 ? 1.4 : best >= 2 ? 0.8 : best ? 0.4 : 0) + (crew > 1 ? 0.4 : 0) + (luck < 15 ? -1 : luck < 60 ? 0 : 0.8))));
}
const tipFor = (w: Hands, stars: number, price: number) => Math.min(price, Math.round(price * [0, 0, 0, 0, 0.04, 0.1][stars] * (roleCrew(w, "desk").length ? 1.4 : 1) * (has(w, "lounge") ? 1.5 : 1)));

export const freeBays = (w: Pick<VoltShop, "jobs">) => Array.from({ length: VOLT.bays }, (_, i) => i + 1).filter((b) => !w.jobs.some((j) => j.bay === b));
/** You, and everybody who is not behind the desk. */
export const handsOf = (w: Hands) => 1 + w.staff.filter((p) => p.role !== "desk").length;
export const freeHands = (w: Hands & Pick<VoltShop, "jobs">, now: number) => Math.max(0, handsOf(w) - w.jobs.reduce((n, j) => n + (now < j.end ? j.crew : 0), 0));
export const roomFor = (w: Hands & Pick<VoltShop, "jobs" | "bills">, crew: Crew, now: number) => (stopped(w, now) ? 0 : Math.min(freeBays(w).length, Math.floor(freeHands(w, now) / crew)));
/** With a long queue everybody gets a car of their own, with a short one three work together. */
export const crewFor = (level: number): Crew => (level >= 2 ? 1 : level === 1 ? 2 : 3);

export function startJobs(w: VoltShop, list: Customer[], crew: Crew, now: number) {
  const free = freeBays(w); list.forEach((c, i) => { const q = quote(w, c.v, c.work, c.brand, crew, c.cut), stars = starsFor(w, c, crew); w.use.jobs++; w.use.kwh += q.kwh; w.use.waste += q.waste; w.jobs.push({ bay: free[i], id: c.id, v: c.v, paint: c.paint, work: c.work, ...(c.brand && { brand: c.brand }), crew, start: now, end: now + q.ms, price: q.price, parts: q.parts, stars, tip: tipFor(w, stars, q.price), ...(c.cut && { promo: true as const }) }); });
  w.served = [...w.served.filter((m) => m > now / MIN - VOLT.wait), ...list.map((c) => c.id)];
}
/** Customers' cars that are done. Your own drive out by themselves. */
export const doneJobs = (w: Pick<VoltShop, "jobs">, now: number) => w.jobs.filter((j) => !j.car && now >= j.end);
const into = (t: Till, j: Job) => { t.n++; if (j.work.startsWith("l:")) t.lamps++; if (isElectric(j.v)) t.evs++; if (j.promo) t.promo++; t.pay += j.price; t.tips += j.tip; t.parts += j.parts; t.stars += j.stars; t.xp += Math.round(VOLT.xp + workOf(j.work).min * VOLT.perMin); };
export const tillOf = (w: Pick<VoltShop, "till" | "jobs">, now: number): Till => { const t = { ...w.till }; for (const j of doneJobs(w, now)) into(t, j); return t; };
export const takings = (t: Pick<Till, "pay" | "tips" | "parts">) => t.pay + t.tips - t.parts;
/** Lets the shop work by itself from the last time until now, as if somebody had pressed Start every minute. */
export function runShop(w: VoltShop, now: number) {
  if (!w.run) return; const seen = new Map<number, Customer | null>(), who = (x: Who, m: number) => { if (!seen.has(m)) seen.set(m, comer(x, m)); return seen.get(m)!; };
  for (let at = Math.max(w.at, now - VOLT.auto); at <= now; at += MIN) {
    const done = doneJobs(w, at); if (done.length) for (const j of done) into(w.till, j); w.jobs = w.jobs.filter((j) => j.end > at);
    w.at = at; if (!freeBays(w).length || stopped(w, at)) continue; const crew = w.crew || crewFor(crowdLevel(crowdAt(w, at))), room = roomFor(w, crew, at); if (room > 0) { const list = queueOf(w, at, who).slice(0, room); if (list.length) startJobs(w, list, crew, at); }
  }
}
export function emptyTill(w: VoltShop, now: number) { const t = tillOf(w, now); w.jobs = w.jobs.filter((j) => now < j.end); w.till = { ...EMPTY }; w.done += t.n; w.stars += t.stars; w.use.in += t.pay + t.tips; w.use.parts += t.parts; return t; }

// The books. A month of the game is one week, and a month without a single car costs nothing.
export function costsOf(w: Hands & Pick<VoltShop, "use">, now: number) {
  const u = w.use; if (!u.jobs) return { power: 0, care: 0, rent: 0, tax: 0, scan: 0, waste: 0, wage: 0, total: 0 };
  const share = spanOf(0, now, u.week), power = Math.ceil((VOLT.idle * share + VOLT.each * w.staff.length * share + u.kwh) * kwhPrice * (has(w, "solar") ? 0.6 : 1)), care = Math.round(VOLT.care * share) + VOLT.rag * u.jobs, rent = Math.round(VOLT.rent * share), tax = Math.round(u.in * VOLT.tax), scan = Math.round(VOLT.scan * share), wage = u.wage + w.staff.reduce((n, p) => n + wageFor(p, u.week, now), 0);
  return { power, care, rent, tax, scan, waste: u.waste, wage, total: power + care + rent + tax + scan + u.waste + wage };
}
export function settleVolt(w: VoltShop, now: number) {
  if (w.jobs.some((j) => j.car && now >= j.end)) w.jobs = w.jobs.filter((j) => !j.car || now < j.end);
  const week = weekOf(now), u = w.use; if (week <= u.week) return;
  if (u.week && u.jobs) { const { total: _, ...x } = costsOf(w, weekEnd(u.week)), all: Bill[] = [{ week: u.week, jobs: u.jobs, in: u.in, parts: u.parts, ...x, due: dueAt(week, VOLT.grace, now) }, ...w.bills]; w.bills = all.filter((b, i) => i < VOLT.log || b.paid === undefined).slice(0, 60); }
  w.use = noUse(week);
}
export const voltBooks = (w: VoltShop, now: number): VoltShop => { if (weekOf(now) <= w.use.week) return w; const x = structuredClone(w); settleVolt(x, now); return x; };
/** The red dot on the map. */
export const voltCalls = (s: Pick<State, "volt">, now: number) => { const w = s.volt; return (!w.done && !w.jobs.length) || w.till.n > 0 || (w.run && now - w.at > HOUR) || doneJobs(w, now).length > 0 || unpaid(voltBooks(w, now)).length > 0; };
export type VoltResult = Till & { jobs: Job[]; profit: number; rank?: number };

// The player's own cars.
/** The brand of every lamp. New headlamps and projectors take the same place. */
export type CarLamps = Partial<Record<LampId, BrandId>>;
export const withLamp = (a: CarLamps | undefined, lamp: LampId, brand: BrandId): CarLamps => { const x = { ...a }; if (lamp === "head") delete x.proj; if (lamp === "proj") delete x.head; x[lamp] = brand; return x; };
const inside = (a: CarLamps | undefined) => Object.entries(a ?? {}) as [LampId, BrandId][];
/** How well a car lights the road, from 12 to 100. */
export const glowOf = (a: CarLamps | undefined) => Math.round(Math.min(100, 12 + inside(a).reduce((n, [k, b]) => n + (lampOf(k).glow * brandOf(b).light) / 100, 0)));
export const glowName = (n: number): Text => (n <= 12 ? ["Lampu bawaan", "Factory lamps"] : n < 35 ? ["Mulai terang", "Getting brighter"] : n < 60 ? ["Terang", "Bright"] : n < 85 ? ["Sangat terang", "Very bright"] : ["Siang di malam hari", "Daylight at night"]);
export const lampWorth = (a: CarLamps | undefined) => inside(a).reduce((n, [k, b]) => n + (brandOf(b).tier === 3 ? Math.round(lampOf(k).price * 1.2) : Math.round(lampOf(k).price * brandOf(b).cost * 0.5)), 0);
export const topLamps = (a: CarLamps | undefined) => inside(a).filter(([, b]) => brandOf(b).tier >= 2).length;
/** How the lamps look on the 3D car: the set of the front lamps, and the color under the car. */
export function lampLook(a: CarLamps | undefined): { lights?: string; neon?: string } {
  const front = a?.proj ?? a?.head, lights = a?.bar ? "rally" : front ? (a?.proj || brandOf(front).tier >= 2 ? "xenon" : "led") : a?.fog || a?.drl ? "retro" : undefined; return { ...(lights && { lights }), ...(a?.under && { neon: brandOf(a.under).glow }) };
}
export const isCarLamps = (x: unknown): x is CarLamps => !!x && typeof x === "object" && !Array.isArray(x) && Object.entries(x).every(([k, b]) => lamps.some((l) => l.id === k) && brands.some((q) => q.id === b && q.makes.includes(k as LampId))) && !("head" in x && "proj" in x);

const known = new Set(passing.map((c) => c.id));
export const isVolt = (x: unknown): x is VoltShop => {
  const w = x as VoltShop, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, list = (l: unknown, most: number) => Array.isArray(l) && l.length <= most;
  if (!w || typeof w !== "object" || ![w.seed, w.done, w.stars, w.at].every(whole) || typeof w.run !== "boolean" || typeof w.auto !== "boolean" || ![0, 1, 2, 3].includes(w.crew) || !list(w.jobs, VOLT.bays) || !list(w.served, 500) || !w.served.every(whole) || !list(w.staff, VOLT.team) || !list(w.bills, 60)) return false;
  if (!w.till || !(Object.keys(EMPTY) as (keyof Till)[]).every((k) => whole(w.till[k])) || !w.use || !(Object.keys(noUse(0)) as (keyof Use)[]).every((k) => whole(w.use[k]))) return false;
  if (!list(w.gear, gears.length) || new Set(w.gear).size !== w.gear.length || !w.gear.every((g) => gears.some((q) => q.id === g)) || new Set(w.jobs.map((j) => j?.bay)).size !== w.jobs.length || new Set(w.staff.map((p) => p?.who)).size !== w.staff.length) return false;
  return w.staff.every((p) => p && voltRoles.some((r) => r.id === p.role) && [p.who, p.pay, p.since].every(whole) && p.pay < 1e5 && Number.isInteger(p.skill) && p.skill >= 1 && p.skill <= 5) && voltRoles.every((r) => roleCrew(w, r.id).length <= r.most)
    && w.bills.every((b) => b && [b.week, b.jobs, b.in, b.parts, b.power, b.care, b.wage, b.rent, b.tax, b.scan, b.waste, b.due].every(whole) && [b.paid, b.fine].every((n) => n === undefined || whole(n)))
    && w.jobs.every((j) => j && typeof j === "object" && (j.car === undefined ? known.has(j.v) : typeof j.car === "string" && typeof j.v === "string") && /^#[0-9a-f]{6}$/i.test(j.paint) && isWork(j.work) && (j.work.startsWith("l:") ? makersOf(j.work.slice(2) as LampId).some((b) => b.id === j.brand) : j.brand === undefined) && crews.some((k) => k.n === j.crew) && [j.bay, j.id, j.start, j.end, j.price, j.parts, j.tip].every(whole) && j.bay >= 1 && j.bay <= VOLT.bays && j.end > j.start && j.end - j.start <= 3 * HOUR && j.price < 20_000 && j.tip <= j.price && Number.isInteger(j.stars) && j.stars >= 0 && j.stars <= 5);
};
