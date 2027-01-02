// The car workshop of the player: ten bays, every kind of service there is, from an oil change to an engine rebuild, electrics, air conditioning and paint, for cars, vans, trucks and coaches.
// The owner of the game asked for a business of their own next to the specialists: a very complete list, ten vehicles at once or one by one as the crowd allows, other prices for trucks and coaches, a prepaid electricity token that can run out, complaints about the staff, tips for good work, and a bonus at the end of the month.
// Who comes follows from the player's own number and the minute, so only the work, the team, the meter, the complaints and the books are saved. It works like the electrics shop, see volt.ts.
import { vehicles as others, type ClassId } from "./ac.ts";
import { kwhPrice } from "./angkot.ts";
import { dueAt, spanOf, stopped, unpaid, wageFor, type Bill } from "./audio.ts";
import { carModel } from "./catalog.ts";
import { tokens as meter } from "./charge.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { evCars, hash, isEv } from "./ev.ts";
import { weekEnd, weekOf } from "./league.ts";
import { random } from "./race.ts";
import { sportNew } from "./sport.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
/** `wait`: how many minutes a customer waits. `auto`: how long the shop runs by itself while you are away. `first`: kWh on the meter when it opens. `drain`: watt-hours a minute for lights and compressors. `low`: when the meter starts to beep, in kWh.
 * `care` and `rag`: tools a month and for each vehicle. `rent`: land a month. `tax`: business tax. `scan`: software, internet and the till. `waste`: taking used oil and parts away. `good` and `great`: the average stars for a bonus at the end of the month, `few` the least vehicles for it. `answer`: how long a complaint waits. */
export const REPAIR = { level: 10, bays: 10, team: 14, queue: 14, wait: 45, auto: 4 * HOUR, first: 60, drain: 4, low: 12, free: 5, care: 60, rag: 3, rent: 300, tax: 0.02, scan: 80, waste: 2, grace: 3 * DAY, xp: 4, perMin: 0.28, log: 12, recent: 40, reviews: 12, complaints: 6, answer: DAY, refund: 0.4, good: 4.2, great: 4.6, few: 4 } as const;

// The team.
export type RoleId = "engine" | "legs" | "volt" | "body" | "big" | "desk";
export const repairRoles: { id: RoleId; name: Text; says: Text; pay: number; step: number; most: number }[] = [
  { id: "engine", name: ["Mekanik mesin", "Engine mechanic"], says: ["Servis berkala, mesin, bahan bakar, pendingin, dan transmisi.", "Regular service, engines, fuel, cooling and gearboxes."], pay: 50, step: 20, most: 4 },
  { id: "legs", name: ["Mekanik kaki-kaki & rem", "Brakes and suspension"], says: ["Rem, suspensi, kemudi, ban, dan spooring.", "Brakes, suspension, steering, tyres and alignment."], pay: 48, step: 19, most: 3 },
  { id: "volt", name: ["Teknisi listrik & AC", "Electrics and AC"], says: ["Kelistrikan, AC, dan mobil listrik.", "Electrics, air conditioning and electric cars."], pay: 55, step: 22, most: 2 },
  { id: "body", name: ["Tukang bodi & cat", "Body and paint"], says: ["Ketok magic, cat, kaca, dan kabin.", "Dents, paint, glass and the cabin."], pay: 50, step: 20, most: 2 },
  { id: "big", name: ["Mekanik truk & bus", "Truck and coach mechanic"], says: ["Diesel besar, rem angin, dan as roda.", "Big diesels, air brakes and axles."], pay: 62, step: 24, most: 2 },
  { id: "desk", name: ["Penerima servis", "Service desk"], says: ["Menyambut pelanggan: antrean lebih panjang dan tip lebih besar.", "Greets everybody: a longer queue and bigger tips."], pay: 45, step: 15, most: 1 },
];
export type Staff = { who: number; role: RoleId; skill: number; pay: number; since: number; mood?: number; /** This month: vehicles, their stars, and tips from happy customers. */ n?: number; sum?: number; tips?: number; /** Warning letters. */ warn?: number; /** The month before, with the bonus it brought. */ last?: Report };
/** `stars` is the average times a hundred. */
export type Report = { week: number; n: number; stars: number; tips: number; bonus: number };

// The vehicles: every car there is, and those of the businesses in town. A truck or a coach costs more.
export const classes: { id: ClassId; name: Text; pay: number; work: number; share: number }[] = [
  { id: "small", name: ["Mobil kecil & sedan", "Small cars & sedans"], pay: 1, work: 1, share: 30 }, { id: "suv", name: ["SUV", "SUV"], pay: 1.2, work: 1.1, share: 20 }, { id: "van", name: ["Van & MPV", "Vans & MPVs"], pay: 1.25, work: 1.12, share: 15 }, { id: "pickup", name: ["Pikap", "Pickup"], pay: 1.15, work: 1.08, share: 7 },
  { id: "angkot", name: ["Angkot", "Angkot"], pay: 1.2, work: 1.1, share: 5 }, { id: "fleet", name: ["Travel & ambulans", "Travel vans & ambulances"], pay: 1.35, work: 1.18, share: 4 }, { id: "truck", name: ["Truk", "Truck"], pay: 1.9, work: 1.35, share: 10 },
  { id: "bus", name: ["Bus bensin", "Coach with an engine"], pay: 2.4, work: 1.5, share: 6 }, { id: "ebus", name: ["Bus listrik", "Electric coach"], pay: 2.5, work: 1.5, share: 3 },
];
export const classOf = (id: ClassId) => classes.find((x) => x.id === id)!;
export const isBig = (c: ClassId) => c === "truck" || c === "bus" || c === "ebus";
type Vehicle = { v: string; cls: ClassId; name: string; paint: string; /** No engine, no oil. */ ev?: true };
const shaped: Record<string, ClassId> = { S: "suv", M: "van", V: "van", B: "truck", P: "pickup", K: "pickup" };
export const vehicles: Vehicle[] = [...others.map(({ v, cls, name, paint }): Vehicle => ({ v, cls, name, paint, ...((cls === "ebus" || (v.startsWith("w:angkot:") && others.find((x) => x.v === v)!.yf)) && { ev: true }) })), ...[...evCars, ...sportNew].filter((c, i, l) => l.findIndex((x) => x.id === c.id) === i).map((c): Vehicle => ({ v: c.id, cls: /\bBus\b/.test(c.name) ? "ebus" : isEv(c.id) ? shaped[(c as { shape?: string }).shape ?? ""] ?? "small" : "small", name: c.name, paint: c.paint, ...(isEv(c.id) && { ev: true }) }))];
const byId = new Map(vehicles.map((x) => [x.v, x]));
export const vehicleOf = (v: string) => byId.get(v)!;

// The services.
export type CatId = "check" | "engine" | "fuel" | "cool" | "gear" | "brake" | "legs" | "tyre" | "volt" | "ac" | "body" | "cabin" | "ev" | "big";
export const cats: { id: CatId; name: Text; role: RoleId; tool: ToolId }[] = [
  { id: "check", name: ["Servis berkala", "Regular service"], role: "engine", tool: "toolbox" }, { id: "engine", name: ["Mesin", "Engine"], role: "engine", tool: "engine" }, { id: "fuel", name: ["Bahan bakar & knalpot", "Fuel and exhaust"], role: "engine", tool: "injector" }, { id: "cool", name: ["Pendingin mesin", "Cooling"], role: "engine", tool: "radiator" },
  { id: "gear", name: ["Transmisi & kopling", "Gearbox and clutch"], role: "engine", tool: "gearbox" }, { id: "brake", name: ["Rem", "Brakes"], role: "legs", tool: "disc" }, { id: "legs", name: ["Kaki-kaki & kemudi", "Suspension and steering"], role: "legs", tool: "shock" }, { id: "tyre", name: ["Ban & pelek", "Tyres and rims"], role: "legs", tool: "wheel" },
  { id: "volt", name: ["Kelistrikan", "Electrics"], role: "volt", tool: "battery" }, { id: "ac", name: ["AC mobil", "Air conditioning"], role: "volt", tool: "gauge" }, { id: "ev", name: ["Mobil & bus listrik", "Electric vehicles"], role: "volt", tool: "scanner" }, { id: "body", name: ["Bodi & cat", "Body and paint"], role: "body", tool: "paint" },
  { id: "cabin", name: ["Kabin & kaca", "Cabin and glass"], role: "body", tool: "glass" }, { id: "big", name: ["Khusus truk & bus", "Trucks and coaches only"], role: "big", tool: "airbrake" },
];
export const catOf = (id: CatId) => cats.find((c) => c.id === id)!;
/** In the order of the picture sheet, see KINDS in scripts/repair/tools.js. */
export const toolIds = ["oil", "toolbox", "engine", "belt", "injector", "exhaust", "radiator", "gearbox", "disc", "shock", "wheel", "aligner", "jack", "welder", "paint", "glass", "airbrake", "genset", "gauge", "machine", "filter", "foam", "vacuum", "condenser", "compressor", "blower", "roof", "hoist", "meter", "battery", "alternator", "fuse", "harness", "motor", "scanner", "horn", "plug", "sensor", "key", "polisher"] as const;
export type ToolId = (typeof toolIds)[number];
/** `for`: only with an engine, only electric, or only trucks and coaches. `cars`: nothing for trucks and coaches. `up`: the vehicle goes up on the lift. */
export type Service = { id: string; cat: CatId; name: Text; says: Text; tool: ToolId; min: number; pay: number; parts: number; kwh: number; share: number; for?: "gas" | "ev" | "big"; cars?: true; up?: true };
type Flag = "gas" | "ev" | "big" | "cars" | "up";
/** `pay`, `parts` (what they cost you), `min` and `kwh` are for a small car. */
const s = (cat: CatId, id: string, tool: ToolId, idn: string, en: string, a: string, b: string, [min, pay, parts, kwh, share]: [number, number, number, number, number], ...flags: Flag[]): Service => { const only = flags.find((f) => f === "gas" || f === "ev" || f === "big"); return { id, cat, name: [idn, en], says: [a, b], tool, min, pay, parts, kwh, share, ...(only && { for: only as "gas" }), ...(flags.includes("cars") && { cars: true as const }), ...(flags.includes("up") && { up: true as const }) }; };
export const services: Service[] = [
  s("check", "oil", "oil", "Ganti oli mesin & filter", "Engine oil and filter", "Oli lama dikuras, filter baru, lalu diisi sesuai takaran.", "Old oil out, a new filter, and the right amount back in.", [12, 150, 62, 1, 16], "gas", "up"),
  s("check", "small", "toolbox", "Servis ringan 10.000 km", "Small 10,000 km service", "Cek 25 titik, setel yang kendur, isi semua cairan.", "25 points checked, loose ones tightened, fluids topped up.", [20, 190, 40, 2, 12]),
  s("check", "large", "toolbox", "Servis besar 40.000 km", "Large 40,000 km service", "Oli, busi, filter, rem, dan semua cairan sekaligus.", "Oil, plugs, filters, brakes and every fluid at once.", [45, 460, 170, 4, 6], "gas", "up"),
  s("check", "trip", "toolbox", "Cek sebelum mudik", "Check before a long trip", "Rem, ban, aki, lampu, dan radiator dipastikan aman.", "Brakes, tyres, battery, lamps and radiator made sure of.", [15, 120, 12, 1, 8]),
  s("check", "used", "scanner", "Inspeksi mobil bekas", "Used car inspection", "150 titik diperiksa sebelum pelanggan membelinya.", "150 points before the customer buys it.", [25, 210, 10, 2, 4], "cars", "up"),
  s("engine", "tune", "plug", "Tune up mesin", "Engine tune-up", "Busi, throttle, dan setelan idle kembali halus.", "Plugs, throttle and idle, smooth again.", [25, 240, 60, 3, 10], "gas"),
  s("engine", "plug", "plug", "Ganti busi & koil", "Plugs and coils", "Api kuat lagi, tarikan enteng, dan irit.", "A strong spark, light pull and less fuel.", [15, 190, 78, 1, 8], "gas"),
  s("engine", "airf", "filter", "Ganti filter udara", "New air filter", "Mesin bernapas lega.", "The engine can breathe.", [7, 80, 30, 1, 9], "gas"),
  s("engine", "belt", "belt", "Ganti timing belt & tensioner", "Timing belt and tensioner", "Diganti sebelum putus dan merusak klep.", "Replaced before it snaps and bends the valves.", [55, 560, 210, 6, 4], "gas"),
  s("engine", "fan", "belt", "Ganti fan belt", "New fan belt", "Tidak ada lagi bunyi cicit saat pagi.", "No more squeal in the morning.", [14, 130, 46, 1, 5], "gas"),
  s("engine", "valve", "engine", "Setel klep", "Valve adjustment", "Bunyi tek-tek-tek hilang.", "The ticking is gone.", [30, 260, 24, 3, 4], "gas"),
  s("engine", "head", "engine", "Ganti paking & skir klep", "Head gasket and valves", "Kop mesin turun, diratakan, dan dipasang lagi.", "The head comes off, is levelled and goes back on.", [80, 820, 260, 12, 2], "gas"),
  s("engine", "over", "engine", "Turun mesin (overhaul)", "Engine rebuild", "Dibongkar total: ring piston, metal, dan semua seal.", "All apart: rings, bearings and every seal.", [120, 1450, 470, 20, 2], "gas", "up"),
  s("engine", "mount", "hoist", "Ganti engine mounting", "New engine mounts", "Getaran ke kabin hilang.", "No more shaking in the cabin.", [35, 340, 120, 3, 3], "gas", "up"),
  s("engine", "leak", "toolbox", "Perbaiki oli rembes", "Oil leak repair", "Seal dan paking yang basah diganti.", "Wet seals and gaskets are replaced.", [40, 330, 70, 4, 4], "gas", "up"),
  s("engine", "turbo", "engine", "Servis turbo", "Turbo service", "Turbin dibersihkan dan oil line diganti.", "The turbine is cleaned and the oil line replaced.", [60, 690, 230, 8, 2], "gas"),
  s("engine", "carbon", "foam", "Carbon clean ruang bakar", "Carbon cleaning", "Kerak hitam di ruang bakar luntur.", "The black crust in the cylinders comes off.", [28, 270, 50, 5, 4], "gas"),
  s("fuel", "inj", "injector", "Cuci injektor", "Injector cleaning", "Semprotan bensinnya kembali jadi kabut halus.", "The spray is a fine mist again.", [30, 260, 36, 5, 6], "gas"),
  s("fuel", "pump", "injector", "Ganti pompa bensin", "New fuel pump", "Mobil tidak lagi brebet di tanjakan.", "No more stutter uphill.", [35, 420, 170, 3, 3], "gas"),
  s("fuel", "ffilt", "filter", "Ganti filter bahan bakar", "New fuel filter", "Kotoran tangki tidak ikut ke mesin.", "Dirt from the tank stays out of the engine.", [15, 150, 58, 1, 4], "gas"),
  s("fuel", "tank", "vacuum", "Kuras tangki", "Tank cleaning", "Air dan karat di dasar tangki dibuang.", "Water and rust leave the tank.", [35, 270, 24, 4, 2], "gas", "up"),
  s("fuel", "exh", "exhaust", "Perbaikan knalpot", "Exhaust repair", "Yang bocor dilas, yang keropos diganti.", "Leaks are welded and rust is replaced.", [30, 290, 90, 5, 4], "gas", "up"),
  s("fuel", "cat", "exhaust", "Ganti catalytic converter", "New catalytic converter", "Lolos uji emisi lagi.", "Passes the emissions test again.", [40, 720, 310, 4, 2], "gas", "up"),
  s("fuel", "emi", "sensor", "Uji emisi", "Emissions test", "Selang ukur di knalpot, hasilnya dicetak.", "A probe in the exhaust and a printed result.", [10, 95, 4, 2, 5], "gas"),
  s("cool", "rad", "radiator", "Kuras radiator & coolant", "Radiator flush", "Air karat keluar, coolant baru masuk.", "Rusty water out, fresh coolant in.", [20, 170, 48, 2, 6]),
  s("cool", "radn", "radiator", "Ganti radiator", "New radiator", "Yang bocor diganti, tidak overheat lagi.", "The leaking one goes, no more overheating.", [45, 560, 230, 4, 2]),
  s("cool", "wpump", "radiator", "Ganti water pump", "New water pump", "Air pendingin berputar lagi.", "The coolant moves again.", [45, 430, 150, 4, 3], "gas"),
  s("cool", "thermo", "sensor", "Ganti thermostat", "New thermostat", "Suhu mesin stabil di tengah.", "The needle stays in the middle.", [22, 190, 58, 2, 3], "gas"),
  s("cool", "efan", "motor", "Perbaiki kipas radiator", "Radiator fan repair", "Kipas berputar saat macet.", "The fan turns in a traffic jam.", [28, 260, 86, 2, 3]),
  s("gear", "clutch", "gearbox", "Ganti kampas kopling", "New clutch", "Kampas, matahari, dan laher kopling satu set.", "Plate, cover and bearing as a set.", [75, 760, 270, 7, 5], "gas", "up"),
  s("gear", "atf", "oil", "Ganti oli transmisi", "Gearbox oil change", "Oli matik atau manual diganti dengan mesin sirkulasi.", "For automatics and manuals, with a circulation machine.", [25, 310, 130, 3, 6], "gas", "up"),
  s("gear", "auto", "gearbox", "Overhaul transmisi matik", "Automatic gearbox rebuild", "Body valve, kampas, dan torque converter dibongkar.", "Valve body, plates and converter, all apart.", [115, 1550, 520, 16, 2], "gas", "up"),
  s("gear", "cvt", "gearbox", "Servis CVT", "CVT service", "Sabuk baja dan pulley diperiksa dan dibersihkan.", "The steel belt and pulleys, checked and cleaned.", [55, 540, 150, 6, 3], "gas", "cars", "up"),
  s("gear", "axle", "gearbox", "Ganti oli & seal gardan", "Differential oil and seals", "Dengung dari belakang hilang.", "The hum from the back is gone.", [28, 230, 78, 2, 4], "up"),
  s("gear", "cv", "shock", "Ganti CV joint & boot", "CV joints and boots", "Bunyi klotok saat belok hilang.", "No more clunk in a bend.", [45, 440, 160, 3, 4], "up"),
  s("brake", "pad", "disc", "Ganti kampas rem", "New brake pads", "Depan dan belakang, sekaligus dibersihkan.", "Front and rear, and a good clean.", [22, 260, 104, 2, 10], "up"),
  s("brake", "disc", "disc", "Bubut & ganti cakram", "Brake discs", "Setir tidak lagi bergetar saat mengerem.", "No more shaking when you brake.", [40, 430, 150, 5, 4], "up"),
  s("brake", "fluid", "oil", "Kuras minyak rem", "Brake fluid flush", "Minyak lama yang berair diganti dan dibuang anginnya.", "Old fluid out, and every bubble with it.", [18, 140, 36, 1, 6], "up"),
  s("brake", "drum", "disc", "Servis rem tromol", "Drum brake service", "Debu dibersihkan, setelan rem tangan pas lagi.", "Dust out, and the handbrake set again.", [26, 200, 52, 2, 5], "up"),
  s("brake", "abs", "scanner", "Perbaiki ABS & sensor", "ABS and sensors", "Lampu ABS padam dan rem pintar hidup lagi.", "The ABS light goes out and the brakes think again.", [35, 410, 130, 2, 3]),
  s("brake", "cal", "disc", "Servis kaliper & master rem", "Calipers and master cylinder", "Piston yang macet dibersihkan, karetnya baru.", "Stuck pistons are cleaned and get new seals.", [38, 350, 96, 3, 4], "up"),
  s("legs", "shock", "shock", "Ganti shockbreaker", "New shock absorbers", "Mobil tidak lagi membal seperti kapal.", "It no longer bobs like a boat.", [45, 590, 250, 3, 6], "up"),
  s("legs", "ball", "shock", "Ganti ball joint & tie rod", "Ball joints and tie rods", "Setir presisi, bunyi gluduk hilang.", "Precise steering and no more rattle.", [40, 420, 150, 3, 5], "up"),
  s("legs", "bush", "jack", "Ganti bushing arm", "New control arm bushes", "Karet arm yang pecah dipres baru.", "Cracked rubber is pressed out and replaced.", [38, 360, 110, 4, 4], "up"),
  s("legs", "bear", "wheel", "Ganti bearing roda", "New wheel bearing", "Dengung di kecepatan tinggi hilang.", "No more hum at speed.", [35, 320, 105, 3, 4], "up"),
  s("legs", "ps", "key", "Servis power steering", "Power steering service", "Pompa, selang, atau motor EPS dicek dan diperbaiki.", "Pump, hoses or the electric motor, checked and mended.", [40, 390, 110, 3, 4]),
  s("legs", "rack", "aligner", "Servis rack steer", "Steering rack service", "Rumah setir dibongkar dan diberi gemuk baru.", "The rack is opened and greased.", [60, 610, 190, 4, 3], "up"),
  s("legs", "spring", "shock", "Perbaiki per keong & per daun", "Coil and leaf springs", "Mobil yang miring berdiri tegak lagi.", "A car that leans stands straight again.", [42, 400, 140, 3, 3], "up"),
  s("tyre", "new", "wheel", "Ganti ban baru", "New tyres", "Empat ban baru, pentil baru, langsung balancing.", "Four new tyres, new valves, and balanced.", [30, 660, 300, 4, 7], "up"),
  s("tyre", "bal", "wheel", "Balancing roda", "Wheel balancing", "Setir tidak bergetar di jalan tol.", "No shaking on the toll road.", [16, 130, 12, 2, 8], "up"),
  s("tyre", "align", "aligner", "Spooring 3D", "3D wheel alignment", "Kamera membaca sudut keempat roda.", "Cameras read the angle of all four wheels.", [22, 200, 6, 3, 8], "cars", "up"),
  s("tyre", "patch", "jack", "Tambal ban tubeless", "Tubeless puncture repair", "Paku dicabut, lubangnya ditutup dari dalam.", "The nail comes out and the hole is closed from inside.", [10, 70, 8, 1, 10], "up"),
  s("tyre", "rota", "jack", "Rotasi ban & isi nitrogen", "Rotation and nitrogen", "Ban aus merata dan tekanannya awet.", "Even wear and steady pressure.", [14, 95, 8, 1, 8], "up"),
  s("tyre", "rim", "welder", "Press & las pelek", "Rim straightening", "Pelek peyang bulat lagi.", "A bent rim is round again.", [35, 280, 36, 7, 3], "up"),
  s("volt", "check", "meter", "Cek kelistrikan lengkap", "Full electrical check", "Aki, pengisian, arus bocor, dan semua lampu diukur.", "Battery, charging, leaks and every lamp, measured.", [10, 85, 4, 1, 7]),
  s("volt", "aki", "battery", "Ganti aki", "New battery", "Aki soak diganti, yang lama didaur ulang.", "A tired battery goes to be recycled.", [12, 390, 190, 1, 8]),
  s("volt", "charge", "battery", "Setrum aki", "Battery charging", "Aki lemah diisi pelan semalaman dalam setengah jam.", "A weak battery gets a slow, full charge.", [25, 105, 4, 7, 6]),
  s("volt", "alt", "alternator", "Servis dinamo ampere", "Alternator service", "Aki terisi lagi waktu mesin hidup.", "The battery charges again while you drive.", [38, 410, 130, 4, 4], "gas"),
  s("volt", "start", "motor", "Servis dinamo starter", "Starter motor service", "Sekali putar langsung hidup.", "Starts at the first turn.", [35, 360, 105, 4, 4], "gas"),
  s("volt", "short", "harness", "Lacak korsleting & kabel bodi", "Short circuits and wiring", "Kabel yang terkelupas dicari dan dibungkus ulang.", "The bare wire is found and wrapped again.", [45, 420, 48, 3, 5]),
  s("volt", "fuse", "fuse", "Ganti sekring & relay", "Fuses and relays", "Yang putus diganti, penyebabnya dicari.", "The blown one is replaced, and the cause found.", [10, 75, 14, 1, 6]),
  s("volt", "lamp", "horn", "Perbaiki lampu, sein & klakson", "Lamps, indicators and horn", "Semua menyala, berkedip, dan berbunyi lagi.", "Everything shines, blinks and honks again.", [14, 125, 38, 1, 8]),
  s("volt", "scan", "scanner", "Scan OBD & reset ECU", "OBD scan and ECU reset", "Kode kesalahan dibaca, check engine padam.", "Codes are read, and the warning light goes out.", [14, 150, 4, 1, 8]),
  s("volt", "sens", "sensor", "Ganti sensor mesin", "Engine sensors", "Sensor oksigen, MAP, atau crankshaft yang mati diganti.", "A dead oxygen, pressure or crank sensor is replaced.", [24, 310, 115, 1, 4], "gas"),
  s("volt", "win", "motor", "Perbaiki power window & central lock", "Power windows and locks", "Kaca dan kunci pintu kembali menurut.", "Windows and doors do as they are told.", [28, 260, 82, 2, 5]),
  s("volt", "wiper", "motor", "Perbaiki wiper", "Wiper repair", "Motor, karet, dan semprotan air kaca.", "Motor, blades and washer.", [16, 140, 48, 1, 5]),
  s("volt", "key", "key", "Program kunci & immobilizer", "Keys and immobilizer", "Kunci cadangan dikenali lagi oleh mobilnya.", "The car knows its spare key again.", [22, 330, 125, 1, 3], "cars"),
  s("volt", "cam", "scanner", "Pasang kamera mundur & sensor parkir", "Reversing camera and sensors", "Parkir mundur jadi tenang.", "Calm reversing.", [30, 350, 130, 2, 4]),
  s("ac", "press", "gauge", "Cek AC & tekanan freon", "AC and freon check", "Manifold gauge membaca tekanan tinggi dan rendah.", "The gauge reads the high and the low side.", [8, 70, 3, 1, 7]),
  s("ac", "freon", "machine", "Isi freon", "Freon refill", "Divakum dulu, baru diisi sesuai takaran.", "A vacuum first, then exactly enough.", [18, 210, 70, 5, 7]),
  s("ac", "cabf", "filter", "Ganti filter kabin", "New cabin filter", "Udara kabin wangi lagi.", "Fresh air in the cabin.", [8, 95, 32, 1, 7]),
  s("ac", "evap", "foam", "Cuci evaporator", "Evaporator cleaning", "Lendir dan bau apek luntur.", "Slime and smell wash away.", [28, 260, 32, 6, 5]),
  s("ac", "comp", "compressor", "Ganti kompresor AC", "New AC compressor", "Jantung AC baru, oli dan freon baru.", "A new heart, with fresh oil and gas.", [65, 920, 380, 12, 2]),
  s("ac", "cond", "condenser", "Perbaiki kondensor", "Condenser repair", "Sirip yang bocor ditambal atau diganti.", "Leaking fins are mended or replaced.", [42, 490, 160, 8, 3]),
  s("ac", "blow", "blower", "Servis blower & double blower", "Blower service", "Angin kencang lagi sampai kursi belakang.", "Strong air all the way to the back.", [30, 280, 60, 4, 4]),
  s("ac", "roof", "roof", "Servis AC atap bus", "Coach roof AC service", "Unit atap, ducting, dan louver penumpang.", "The roof unit, the ducts and every vent.", [50, 380, 60, 14, 6], "big"),
  s("body", "dent", "jack", "Ketok magic", "Dent removal", "Penyok ditarik tanpa merusak cat.", "Dents come out and the paint stays.", [35, 330, 20, 5, 5]),
  s("body", "panel", "paint", "Cat satu panel", "One panel painted", "Didempul, dicat oven, dan warnanya sama persis.", "Filled, baked and a perfect match.", [50, 480, 130, 14, 5]),
  s("body", "full", "paint", "Cat ulang seluruh bodi", "Full respray", "Dibuka semua, dicat di ruang oven, dan dipoles.", "Stripped, sprayed in the booth and polished.", [120, 1700, 560, 40, 2]),
  s("body", "bump", "welder", "Las & perbaiki bumper", "Bumper repair", "Retakan disambung lalu dihaluskan.", "Cracks are joined and smoothed.", [32, 270, 52, 6, 4]),
  s("body", "pol", "polisher", "Poles & nano coating", "Polish and nano coating", "Baret halus hilang, air langsung menggelinding.", "Swirls vanish and water rolls off.", [60, 620, 130, 9, 4]),
  s("body", "lens", "polisher", "Poles lampu kusam", "Cloudy headlamps", "Mika kuning bening lagi.", "Yellow lenses turn clear.", [18, 130, 14, 2, 5]),
  s("body", "rust", "welder", "Perbaiki karat & lapisan kolong", "Rust repair and underseal", "Yang keropos dilas lalu dilapis antikarat.", "Holes are welded and sealed.", [55, 540, 130, 10, 3], "up"),
  s("cabin", "glass", "glass", "Ganti kaca depan", "New windscreen", "Kaca retak dilepas, lem baru, kering sempurna.", "The cracked glass leaves, and new glue dries.", [45, 690, 300, 3, 3]),
  s("cabin", "film", "glass", "Pasang kaca film", "Window film", "Adem, dan tetap jelas di malam hari.", "Cool, and still clear at night.", [40, 480, 180, 2, 4]),
  s("cabin", "deep", "vacuum", "Salon kabin", "Cabin deep clean", "Jok, plafon, dan karpet disedot sampai bersih.", "Seats, roof and carpet, truly clean.", [40, 300, 36, 6, 5]),
  s("cabin", "fog", "foam", "Fogging antibakteri", "Antibacterial fogging", "Kabut disinfektan masuk ke semua sudut.", "A mist reaches every corner.", [10, 100, 12, 2, 5]),
  s("cabin", "seat", "toolbox", "Perbaiki sabuk & engsel pintu", "Seat belts and hinges", "Sabuk menggulung lagi dan pintu menutup empuk.", "Belts roll up again and doors close softly.", [22, 180, 46, 1, 3]),
  s("ev", "batt", "scanner", "Cek kesehatan baterai EV", "EV battery health", "Setiap modul diukur, laporannya dicetak.", "Every module measured, with a report.", [22, 260, 5, 3, 12], "ev"),
  s("ev", "cell", "battery", "Ganti modul baterai EV", "EV battery module", "Modul yang lemah diganti, jarak tempuh kembali.", "A weak module goes, and the range returns.", [85, 1500, 600, 16, 3], "ev", "up"),
  s("ev", "cool", "radiator", "Servis pendingin baterai", "Battery cooling", "Cairan khusus EV dikuras dan diisi lagi.", "The special coolant is renewed.", [30, 300, 86, 4, 8], "ev", "up"),
  s("ev", "motor", "motor", "Servis motor penggerak", "Drive motor service", "Bearing dan oli reduksi baru, dengungnya hilang.", "New bearings and oil, and the whine is gone.", [60, 720, 200, 9, 5], "ev", "up"),
  s("ev", "port", "plug", "Perbaiki port cas & inverter", "Charging port and inverter", "Mobil mau dicas cepat lagi.", "It takes a fast charge again.", [45, 590, 190, 5, 6], "ev"),
  s("ev", "soft", "scanner", "Update software & BMS", "Software and BMS update", "Versi terbaru dipasang, sel diseimbangkan.", "The latest version, and balanced cells.", [20, 230, 3, 3, 9], "ev"),
  s("big", "air", "airbrake", "Servis rem angin", "Air brake service", "Tabung, selang, dan brake chamber diuji tekanannya.", "Tanks, hoses and chambers, all pressure tested.", [45, 330, 80, 7, 22], "big", "up"),
  s("big", "chas", "welder", "Las & luruskan sasis", "Chassis welding", "Sasis bengkok ditarik lurus lalu diperkuat.", "A bent frame is pulled straight and made stronger.", [80, 690, 130, 18, 8], "big", "up"),
  s("big", "six", "wheel", "Ganti ban besar 6 roda", "Six big tyres", "Ban dalam, luar, dan muur roda dikencangkan.", "Six big ones, every nut tightened.", [50, 790, 350, 7, 14], "big", "up"),
  s("big", "dies", "injector", "Kalibrasi pompa diesel", "Diesel pump calibration", "Asap hitam hilang dan tenaganya kembali.", "No more black smoke, and the power is back.", [60, 520, 90, 9, 10], "big", "gas"),
  s("big", "hydr", "jack", "Servis hidrolik & bak", "Hydraulics and bed", "Silinder dan pintu hidrolik naik turun mulus.", "Cylinders and doors move smoothly.", [45, 390, 90, 7, 9], "big"),
  s("big", "kir", "sensor", "Persiapan uji KIR", "Roadworthiness check", "Rem, lampu, emisi, dan speedometer dibuat lulus.", "Brakes, lamps, smoke and speedometer made to pass.", [25, 170, 16, 3, 20], "big"),
  s("big", "grease", "oil", "Gemuk semua titik", "Greasing every point", "Kopel, per, dan engsel dipompa gemuk baru.", "Shafts, springs and hinges get fresh grease.", [18, 105, 20, 2, 20], "big", "up"),
  s("big", "gen", "genset", "Servis genset & kompresor", "Generator and compressor", "Listrik dan angin di dalam kendaraan kembali stabil.", "Steady power and air on board.", [40, 340, 80, 7, 9], "big"),
];
const known = new Map(services.map((x) => [x.id, x]));
export const serviceOf = (id: string) => known.get(id)!;
const fits = (x: Service, v: Vehicle) => (x.for === "big" ? isBig(v.cls) && !(x.id === "dies" && v.ev) : x.for === "gas" ? !v.ev : x.for === "ev" ? !!v.ev : true) && !(x.cars && isBig(v.cls));
export const canGet = (v: string) => { const x = vehicleOf(v); return services.filter((q) => fits(q, x)); };
/** Who does it: trucks and coaches go to the mechanics who know them, except for electrics, paint and the cabin. */
export const roleFor = (x: Service, cls: ClassId): RoleId => { const r = catOf(x.cat).role; return isBig(cls) && (r === "engine" || r === "legs") ? "big" : r; };

export type Crew = 1 | 2 | 3;
export const crews: { n: Crew; speed: number }[] = [{ n: 1, speed: 1 }, { n: 2, speed: 1.8 }, { n: 3, speed: 2.5 }];
export const repairRanks: { at: number; name: Text; pay: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Bengkel Pinggir Jalan", "Roadside Workshop"], pay: 1, coins: 0, credits: 0 }, { at: 100, name: ["Bengkel Langganan", "Neighborhood Favorite"], pay: 1.05, coins: 1800, credits: 1 }, { at: 450, name: ["Bengkel Terpercaya", "Trusted Workshop"], pay: 1.12, coins: 6000, credits: 2 },
  { at: 1500, name: ["Bengkel Resmi Kota", "The Town's Own Workshop"], pay: 1.2, coins: 16_000, credits: 4 }, { at: 5000, name: ["Raja Bengkel Nusantara", "Workshop King of the Islands"], pay: 1.3, coins: 36_000, credits: 7 },
];
export const repairRank = (stars: number) => repairRanks.findLastIndex((r) => stars >= r.at);

export type Job = { bay: number; /** The minute the customer came. */ id: number; v: string; paint: string; work: string; crew: Crew; /** Who leads it, 0 is you. */ by: number; start: number; end: number; price: number; parts: number; stars: number; /** For the mechanic, not for the till. */ tip: number; promo?: true };
export type Till = { n: number; big: number; promo: number; pay: number; tips: number; parts: number; stars: number; xp: number };
export type Use = { week: number; jobs: number; in: number; parts: number; kwh: number; waste: number; wage: number; /** Coins for electricity tokens. */ token: number };
export type Review = { id: number; v: string; work: string; stars: number; who: number; at: number };
/** Somebody is not happy with a mechanic. `seen`: you looked at the camera. */
export type Complaint = { id: number; v: string; work: string; who: number; price: number; at: number; seen?: true };
export type RepairShop = { seed: number; jobs: Job[]; served: number[]; done: number; stars: number; staff: Staff[]; run: boolean; crew: 0 | Crew; /** How many at once when it runs by itself, 0 for what fits the crowd. */ batch: number; at: number; till: Till; use: Use; bills: Bill[]; auto: boolean;
  /** The prepaid meter in watt-hours, and the minute that was worked out. */ wh: number; pm: number; /** The last token that was put in, and the day of the last free one. */ token: string; gift: number; /** The last stars, for the rating. */ recent: number[]; /** Complaints that were not put right. */ bad: number; reviews: Review[]; complaints: Complaint[]; /** Whether good people get a bonus at the end of the month. */ bonus: boolean };
const EMPTY: Till = { n: 0, big: 0, promo: 0, pay: 0, tips: 0, parts: 0, stars: 0, xp: 0 }, noUse = (week: number): Use => ({ week, jobs: 0, in: 0, parts: 0, kwh: 0, waste: 0, wage: 0, token: 0 });
/** The shop opens with a full team, so all ten bays can be busy from the first day. */
export function newRepair(from: number): RepairShop {
  const seed = (from * 37 + 71) % 2_147_483_647, staff = repairRoles.flatMap((r) => Array.from({ length: r.most }, (_, i): Staff => { const who = hash(`${seed}:repair:first:${r.id}:${i}`) || 1, skill = 2 + (Math.floor(who / 13) % 2); return { who, role: r.id, skill, pay: Math.round(((r.pay + r.step * skill) * (95 + (Math.floor(who / 71) % 11))) / 1000) * 10, since: 0 }; }));
  return { seed, jobs: [], served: [], done: 0, stars: 0, staff, run: false, crew: 0, batch: 0, at: 0, till: { ...EMPTY }, use: noUse(0), bills: [], auto: false, wh: REPAIR.first * 1000, pm: 0, token: "", gift: 0, recent: [], bad: 0, reviews: [], complaints: [], bonus: true };
}

// The prepaid meter.
/** What you can buy. The big ones are cheaper for each kWh. */
export const tokens = [...meter, { kwh: 250, price: 2150 }];
/** Nothing runs on the meter before the first vehicle came. */
const on = (w: Pick<RepairShop, "pm">) => w.pm > 0;
/** Watt-hours left at this moment. */
export const whAt = (w: Pick<RepairShop, "wh" | "pm">, now: number) => (on(w) ? Math.max(0, w.wh - REPAIR.drain * Math.max(0, Math.floor(now / MIN) - w.pm)) : w.wh);
export const kwhLeft = (w: Pick<RepairShop, "wh" | "pm">, now: number) => Math.round(whAt(w, now) / 100) / 10;
export const dark = (w: Pick<RepairShop, "wh" | "pm">, now: number) => whAt(w, now) <= 0;
function read(w: RepairShop, now: number) { const m = Math.floor(now / MIN); if (on(w) && m > w.pm) { w.wh = whAt(w, now); w.pm = m; } }
/** Puts a token in the meter. The engine takes the coins. */
export function charge(w: RepairShop, id: string, kwh: number, price: number, now: number) { read(w, now); w.wh += kwh * 1000; w.token = id; w.use.token += price; }
/** A small token for free, once a day, for whoever sits in the dark without money: the shop can always start again. */
export const canGift = (w: RepairShop, coins: number, day: number, now: number) => dark(w, now) && coins < tokens[0].price && w.gift !== day;

// Promotions: the day, the hours, the kind and the discount are all drawn.
export type PromoId = "oil" | "brake" | "ac" | "volt" | "big" | "ev" | "body" | "happy";
export const promos: { id: PromoId; name: Text; says: Text; fits: (x: Service, v: Vehicle) => boolean }[] = [
  { id: "oil", name: ["Pekan Ganti Oli", "Oil Change Days"], says: ["Semua servis berkala lebih murah", "Every regular service costs less"], fits: (x) => x.cat === "check" }, { id: "brake", name: ["Rem Pakem Hemat", "Brakes for Less"], says: ["Rem, kaki-kaki, dan ban lebih murah", "Brakes, suspension and tyres cost less"], fits: (x) => ["brake", "legs", "tyre"].includes(x.cat) },
  { id: "ac", name: ["Adem Sepanjang Hari", "Cool All Day"], says: ["Semua servis AC lebih murah", "All AC work costs less"], fits: (x) => x.cat === "ac" }, { id: "volt", name: ["Diskon Kelistrikan", "Electrics Sale"], says: ["Semua kelistrikan lebih murah", "All electrics cost less"], fits: (x) => x.cat === "volt" },
  { id: "big", name: ["Hari Sopir Truk & Bus", "Truckers' Day"], says: ["Semua servis truk dan bus lebih murah", "Every service for trucks and coaches costs less"], fits: (_, v) => isBig(v.cls) }, { id: "ev", name: ["Promo Mobil Listrik", "Electric Deal"], says: ["Semua servis kendaraan listrik lebih murah", "Everything for electric vehicles costs less"], fits: (_, v) => !!v.ev },
  { id: "body", name: ["Festival Kinclong", "Shine Festival"], says: ["Bodi, cat, dan kabin lebih murah", "Body, paint and cabin cost less"], fits: (x) => x.cat === "body" || x.cat === "cabin" }, { id: "happy", name: ["Jam Hemat Bengkel", "Workshop Happy Hours"], says: ["Semua layanan lebih murah", "Everything costs less"], fits: () => true },
];
export type Promo = { id: PromoId; cut: number; from: number; to: number };
export const promoOf = (id: PromoId) => promos.find((p) => p.id === id)!;
export function promoDay(seed: number, now: number): Promo | null {
  const d = new Date(now), r = random((seed % 1_000_000_007) + (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()) * 8287); r(); if (r() > (d.getDay() % 6 ? 0.42 : 0.65)) return null;
  const from = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 8 + Math.floor(r() * 9)).getTime(); return { id: promos[Math.floor(r() * promos.length)].id, from, to: from + (4 + Math.floor(r() * 5)) * HOUR, cut: 10 + 5 * Math.floor(r() * 4) };
}
export const promoOn = (seed: number, now: number) => { const p = promoDay(seed, now); return p && now >= p.from && now < p.to ? p : null; };
export const promosAhead = (seed: number, now: number, days = 7) => Array.from({ length: days }, (_, i) => { const d = new Date(now); return promoDay(seed, new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12).getTime()); }).filter((p): p is Promo => !!p && p.to > now);
export const cutFor = (seed: number, now: number, work: string, v: string) => { const p = promoOn(seed, now); return p && promoOf(p.id).fits(serviceOf(work), vehicleOf(v)) ? p.cut : 0; };

/** What people think of the workshop, from 1 to 5: the last vehicles, and what was never put right. */
export const ratingOf = (w: Pick<RepairShop, "recent" | "bad">) => Math.max(1, Math.min(5, (w.recent.reduce((n, x) => n + x, 0) + 4.2 * 6) / (w.recent.length + 6) - Math.min(0.9, w.bad * 0.1)));

type Who = Pick<RepairShop, "seed" | "recent" | "bad"> & { staff?: Pick<Staff, "role">[] };
/** How many customers wait when nobody is served, 3 to 14. Weekends, promotions and a good rating bring more. */
export function crowdAt(w: Who, now: number) {
  const d = new Date(now), h = d.getHours(), base = h < 6 ? 3 : h < 9 ? 7 : h < 16 ? 8 : h < 20 ? 7 : 4, rate = ratingOf(w);
  return Math.max(3, Math.min(REPAIR.queue, base + (d.getDay() % 6 || h < 8 || h >= 20 ? 0 : 2) + (promoOn(w.seed, now) ? 3 : 0) + [-4, -2, 0, 2, 4][luckAt("repair", w.seed, now) + 2] + (w.staff?.some((p) => p.role === "desk") ? 1 : 0) + (rate >= 4.5 ? 1 : rate < 3.4 ? -2 : 0)));
}
export const crowdLevel = (n: number) => (n <= 5 ? 0 : n <= 8 ? 1 : n <= 11 ? 2 : 3);
/** How many at once fit the crowd: two when it is quiet, all ten when it is very busy. */
export const batchFor = (level: number) => [2, 4, 7, 10][level];
/** With a long queue everybody gets a vehicle of their own, with a short one three work together. */
export const crewFor = (level: number): Crew => (level >= 2 ? 1 : level === 1 ? 2 : 3);

export type Customer = { id: number; v: string; paint: string; work: string; cut: number; leaves: number };
const paints = ["#e8402c", "#1f7fd6", "#f7f9f9", "#262d34", "#ffc21f", "#2fa85a", "#b9c1c9", "#ff8a1f", "#8a3fd6", "#12a3a8"];
const priceOf = (v: string) => (v.startsWith("w:") ? 20_000 : carModel(v).price), passing = Object.fromEntries(classes.map((c) => [c.id, vehicles.filter((x) => x.cls === c.id).flatMap((x) => Array.from({ length: x.v.startsWith("w:") ? 1 : priceOf(x.v) < 12_000 ? 5 : priceOf(x.v) < 30_000 ? 2 : 1 }, () => x))])) as Record<ClassId, Vehicle[]>;
const drawn = <T extends { share: number }>(list: T[], q: number) => { let x = q * list.reduce((n, y) => n + y.share, 0); return list.find((y) => (x -= y.share) < 0) ?? list[0]; };
/** Who came in this minute, or nobody. One in every fifteen minutes always comes. How many come follows the crowd without the rating, so a better name never changes who already waits. */
export function comer(w: Pick<RepairShop, "seed">, minute: number): Customer | null {
  const at = minute * MIN, r = random((w.seed % 1_000_000_007) + (minute % 9_999_991) * 167); r(); const luck = r(); if (minute % 15 && luck >= (crowdAt({ seed: w.seed, recent: [], bad: 0, staff: [{ role: "desk" }] }, at) - 3) / REPAIR.wait) return null;
  const promo = promoOn(w.seed, at), want = promo && r() < 0.5 ? promoOf(promo.id) : null, cls = want?.id === "big" ? classOf((["truck", "bus", "ebus"] as const)[Math.floor(r() * 3)]) : drawn(classes, r()), pool = want?.id === "ev" ? passing[cls.id].filter((x) => x.ev) : [], list = pool.length ? pool : passing[cls.id], c = list[Math.floor(r() * list.length)];
  const all = canGet(c.v), some = all.filter((x) => !want || want.fits(x, c)), work = drawn(some.length ? some : all, r()).id;
  return { id: minute, v: c.v, paint: c.v.startsWith("w:") || r() < 0.5 ? c.paint : paints[Math.floor(r() * paints.length)], work, cut: cutFor(w.seed, at, work, c.v), leaves: (minute + REPAIR.wait) * MIN };
}
/** Who waits now. A bad name or an empty desk sends the last ones in the line away. */
export function queueOf(w: Who & Pick<RepairShop, "served">, now: number, who: typeof comer = comer): Customer[] {
  const minute = Math.floor(now / MIN), out: Customer[] = [], most = Math.max(4, REPAIR.queue - (w.staff?.some((p) => p.role === "desk") ? 0 : 3) - (ratingOf(w) < 3.4 ? 4 : 0));
  for (let m = minute - REPAIR.wait + 1; m <= minute && out.length < most; m++) { const c = w.served.includes(m) ? null : who(w, m); if (c) out.push(c); }
  return out;
}

type Hands = Pick<RepairShop, "staff">;
export const roleCrew = (w: Hands, role: RoleId) => w.staff.filter((p) => p.role === role);
export const speedOf = (w: Hands, role: RoleId) => Math.min(0.4, roleCrew(w, role).reduce((n, p) => n + p.skill * 0.03, 0));
/** What a job costs and brings for this vehicle, with this many people on it. */
export function quote(w: Hands & Pick<RepairShop, "stars">, v: string, work: string, crew: Crew, cut = 0) {
  const x = serviceOf(work), q = vehicleOf(v), z = classOf(q.cls), dear = v.startsWith("w:") ? 1 : priceOf(v) > 45_000 ? 1.35 : priceOf(v) > 20_000 ? 1.15 : 1, five = (n: number) => Math.round(n / 5) * 5;
  const min = (x.min * z.work) / crews.find((k) => k.n === crew)!.speed / (1 + speedOf(w, roleFor(x, q.cls))), price = five(x.pay * z.pay * dear * repairRanks[repairRank(w.stars)].pay * (1 - cut / 100)), parts = Math.ceil(x.parts * (1 + (z.pay - 1) * 0.8) * (1 + (dear - 1) * 0.8)), kwh = Math.ceil(x.kwh * z.work), power = kwh * kwhPrice;
  return { ms: Math.round(min * 60) * 1000, price, parts, kwh, power, waste: REPAIR.waste, profit: Math.round(price - parts - power - REPAIR.waste) };
}
/** Who leads a job: somebody who knows this work and is free, or else you. */
export function leadFor(w: Hands & Pick<RepairShop, "jobs" | "seed">, c: Pick<Customer, "id" | "v" | "work">, now: number): Staff | null {
  const team = roleCrew(w, roleFor(serviceOf(c.work), vehicleOf(c.v).cls)), free = team.filter((p) => !w.jobs.some((j) => j.by === p.who && now < j.end)), list = free.length ? free : team; return list.length ? list[hash(`${w.seed}:${c.id}:lead`) % list.length] : null;
}
/** One to five: the skill and the mood of whoever leads it, a second pair of hands, and a bit of luck. */
export function starsFor(w: Pick<RepairShop, "seed">, c: Pick<Customer, "id">, lead: Pick<Staff, "skill" | "mood"> | null, crew: Crew) {
  const luck = hash(`${w.seed}:${c.id}:repair`) % 100; return Math.max(1, Math.min(5, Math.round((lead ? 3.1 + lead.skill * 0.3 + ((lead.mood ?? 65) - 65) / 60 : 3.2) + (crew > 1 ? 0.3 : 0) + (luck < 7 ? -2 : luck < 21 ? -1 : luck < 58 ? 0 : 0.9))));
}
const tipFor = (w: Hands, lead: Staff | null, stars: number, price: number) => (lead ? Math.min(price, Math.round(price * [0, 0, 0, 0, 0.03, 0.08][stars] * (roleCrew(w, "desk").length ? 1.4 : 1))) : 0);

export const freeBays = (w: Pick<RepairShop, "jobs">) => Array.from({ length: REPAIR.bays }, (_, i) => i + 1).filter((b) => !w.jobs.some((j) => j.bay === b));
/** You, and everybody who is not behind the desk. */
export const handsOf = (w: Hands) => 1 + w.staff.filter((p) => p.role !== "desk").length;
export const freeHands = (w: Hands & Pick<RepairShop, "jobs">, now: number) => Math.max(0, handsOf(w) - w.jobs.reduce((n, j) => n + (now < j.end ? j.crew : 0), 0));
/** How many more can start: free bays, free people, and power on the meter. */
export const roomFor = (w: Hands & Pick<RepairShop, "jobs" | "bills" | "wh" | "pm">, crew: Crew, now: number) => (stopped(w, now) || dark(w, now) ? 0 : Math.min(freeBays(w).length, Math.floor(freeHands(w, now) / crew)));

export function startJobs(w: RepairShop, list: Customer[], crew: Crew, now: number) {
  if (!on(w)) w.pm = Math.floor(now / MIN); read(w, now); const free = freeBays(w);
  list.forEach((c, i) => { const q = quote(w, c.v, c.work, crew, c.cut), lead = leadFor(w, c, now), stars = starsFor(w, c, lead, crew); w.use.jobs++; w.use.kwh += q.kwh; w.use.waste += q.waste; w.wh = Math.max(0, w.wh - q.kwh * 1000); w.jobs.push({ bay: free[i], id: c.id, v: c.v, paint: c.paint, work: c.work, crew, by: lead?.who ?? 0, start: now, end: now + q.ms, price: q.price, parts: q.parts, stars, tip: tipFor(w, lead, stars, q.price), ...(c.cut && { promo: true as const }) }); });
  w.served = [...w.served.filter((m) => m > now / MIN - REPAIR.wait), ...list.map((c) => c.id)];
}
export const doneJobs = (w: Pick<RepairShop, "jobs">, now: number) => w.jobs.filter((j) => now >= j.end);
const into = (t: Till, j: Job) => { t.n++; if (isBig(vehicleOf(j.v).cls)) t.big++; if (j.promo) t.promo++; t.pay += j.price; t.tips += j.tip; t.parts += j.parts; t.stars += j.stars; t.xp += Math.round(REPAIR.xp + serviceOf(j.work).min * REPAIR.perMin); };
export const tillOf = (w: Pick<RepairShop, "till" | "jobs">, now: number): Till => { const t = { ...w.till }; for (const j of doneJobs(w, now)) into(t, j); return t; };
/** Tips are for the mechanics, so they are not in here. */
export const takings = (t: Pick<Till, "pay" | "parts">) => t.pay - t.parts;
/** What a finished job leaves behind besides money: the record of whoever did it, a review, and sometimes a complaint. */
function credit(w: RepairShop, j: Job) {
  const p = w.staff.find((x) => x.who === j.by); if (p) { p.n = (p.n ?? 0) + 1; p.sum = (p.sum ?? 0) + j.stars; p.tips = (p.tips ?? 0) + j.tip; }
  w.recent = [...w.recent, j.stars].slice(-REPAIR.recent); w.reviews = [{ id: j.id, v: j.v, work: j.work, stars: j.stars, who: j.by, at: j.end }, ...w.reviews].slice(0, REPAIR.reviews);
  if (p && w.complaints.length < REPAIR.complaints && (j.stars === 1 || (j.stars === 2 && hash(`${w.seed}:${j.id}:angry`) % 100 < 60))) w.complaints.push({ id: j.id, v: j.v, work: j.work, who: j.by, price: j.price, at: j.end });
}
const finish = (w: RepairShop, at: number) => { const done = doneJobs(w, at).sort((a, b) => a.end - b.end || a.bay - b.bay); if (!done.length) return; for (const j of done) { into(w.till, j); credit(w, j); } w.jobs = w.jobs.filter((j) => j.end > at); };
/** Lets the shop work by itself from the last time until now, as if somebody had pressed Start every minute. */
export function runShop(w: RepairShop, now: number) {
  if (!w.run) return; const seen = new Map<number, Customer | null>(), who: typeof comer = (x, m) => { if (!seen.has(m)) seen.set(m, comer(x, m)); return seen.get(m)!; };
  for (let at = Math.max(w.at, now - REPAIR.auto); at <= now; at += MIN) {
    finish(w, at); w.at = at; if (!freeBays(w).length || stopped(w, at) || dark(w, at)) continue;
    const level = crowdLevel(crowdAt(w, at)), crew = w.crew || crewFor(level), room = Math.min(roomFor(w, crew, at), (w.batch || batchFor(level)) - w.jobs.length); if (room > 0) { const list = queueOf(w, at, who).slice(0, room); if (list.length) startJobs(w, list, crew, at); }
  }
}
export function emptyTill(w: RepairShop, now: number) { finish(w, now); const t = { ...w.till }; w.till = { ...EMPTY }; w.done += t.n; w.stars += t.stars; w.use.in += t.pay; w.use.parts += t.parts; return t; }

// Complaints.
/** `level` 0 is a trifle, 1 a mistake, and 2 is behaviour that no boss should accept. Only add at the end. */
export const gripes: { says: Text; film: Text; level: 0 | 1 | 2 }[] = [
  { says: ["Nunggunya lama banget, tidak dikabari.", "I waited forever and nobody told me why."], film: ["Dia sibuk dan lupa memberi kabar.", "Busy, and forgot to say so."], level: 0 }, { says: ["Jok saya jadi belepotan oli!", "There is oil all over my seat!"], film: ["Dia duduk tanpa memasang pelapis jok.", "Sat down without a seat cover."], level: 0 }, { says: ["Orangnya jutek, ditanya malah diam.", "Grumpy, and never answered my questions."], film: ["Dia memang kurang ramah hari itu.", "Not very friendly that day."], level: 0 },
  { says: ["Baru keluar sudah bunyi lagi, harus balik.", "It rattled again before I got home."], film: ["Ada baut yang lupa dikencangkan.", "One bolt was never tightened."], level: 1 }, { says: ["Mobil saya baret habis diservis!", "My car came back with a scratch!"], film: ["Kunci pasnya menggores pintu.", "The wrench scraped along the door."], level: 1 }, { says: ["Part yang dipasang salah ukuran.", "They fitted the wrong size."], film: ["Dia salah ambil part di rak.", "Took the wrong part from the shelf."], level: 1 },
  { says: ["Dia minta uang tambahan di luar nota!", "I was asked for cash on the side!"], film: ["Terlihat jelas: dia meminta uang dan mengantonginya.", "Plain to see: asked for cash and pocketed it."], level: 2 }, { says: ["Part lamanya dipasang lagi, tapi ditagih baru!", "The old part went back in, and I paid for a new one!"], film: ["Dia memasang part lama dan menyimpan yang baru.", "Fitted the old part and kept the new one."], level: 2 }, { says: ["Mobil saya dipakai jalan-jalan, kilometernya nambah!", "My car went for a joyride, look at the mileage!"], film: ["Mobilnya keluar bengkel 40 menit tanpa izin.", "The car left for 40 minutes without permission."], level: 2 }, { says: ["Saya dibentak-bentak di depan anak saya!", "I was shouted at in front of my child!"], film: ["Dia membentak pelanggan berkali-kali.", "Shouted at the customer, again and again."], level: 2 }, { says: ["Uang receh di laci mobil saya hilang!", "The money in my glovebox is gone!"], film: ["Dia mengambil isi laci mobilnya.", "Emptied the glovebox."], level: 2 },
];
/** What it is about, and whether it is true. The same answer every time you look. */
export function gripeOf(w: Pick<RepairShop, "seed">, c: Pick<Complaint, "id">) { const h = hash(`${w.seed}:${c.id}:gripe`), u = h % 100, level = u < 42 ? 0 : u < 76 ? 1 : 2, list = gripes.filter((g) => g.level === level); return { ...list[Math.floor(h / 100) % list.length], real: hash(`${w.seed}:${c.id}:true`) % 100 < 70 }; }
/** What a wise boss would do, once the camera was checked. */
export const wise = (g: { level: number; real: boolean }, warn = 0): Verdict => (!g.real ? "defend" : g.level === 2 || warn >= 2 ? "fire" : g.level === 1 ? "warn" : "sorry");
export type Verdict = "sorry" | "warn" | "fire" | "defend";
export const verdicts: Verdict[] = ["sorry", "warn", "fire", "defend"];
export const refundOf = (c: Pick<Complaint, "price">) => Math.max(5, Math.round(c.price * REPAIR.refund));
/** Behaviour like this, or a third warning, ends the contract without severance. */
export const justified = (w: Pick<RepairShop, "seed">, c: Complaint, p: Pick<Staff, "warn"> | undefined) => { const g = gripeOf(w, c); return g.real && (g.level === 2 || (p?.warn ?? 0) >= 2); };
const mood = (p: Staff | undefined, by: number) => { if (p) p.mood = Math.max(5, Math.min(98, (p.mood ?? 65) + by)); };
/** Closes a complaint. The engine pays the customer, and lets somebody go. Says whether it was put right. */
export function judge(w: RepairShop, c: Complaint, how: Verdict) {
  const g = gripeOf(w, c), p = w.staff.find((x) => x.who === c.who), just = justified(w, c, p), right = how === "sorry" ? !g.real || g.level < 2 : how === "warn" ? g.real && g.level < 2 : how === "fire" ? g.real && (g.level === 2 || just) : !g.real;
  w.complaints = w.complaints.filter((x) => x !== c); if (!right) w.bad = Math.min(20, w.bad + (g.real && g.level === 2 ? 2 : 1)); else if (w.bad) w.bad--;
  if (how === "warn" && p) { p.warn = Math.min(9, (p.warn ?? 0) + 1); mood(p, g.real ? -5 : -16); } if (how === "defend") mood(p, g.real ? 2 : 10); return { right, real: g.real, level: g.level };
}
/** Nobody answered in a day: the customer tells everybody. */
const forget = (w: RepairShop, now: number) => { const old = w.complaints.filter((c) => now > c.at + REPAIR.answer); if (old.length) { w.bad = Math.min(20, w.bad + old.length); w.complaints = w.complaints.filter((c) => !old.includes(c)); } };

// The books. A month of the game is one week, and a month without a single vehicle costs nothing.
/** The bonus somebody has earned this month: a part of the pay for good work, more for great work. */
export function bonusOf(p: Staff): number { const n = p.n ?? 0, avg = n ? (p.sum ?? 0) / n : 0; return n < REPAIR.few || avg < REPAIR.good ? 0 : Math.round((p.pay * (avg >= REPAIR.great ? 0.3 : 0.15)) / 5) * 5; }
/** Power is paid in advance, so `token` is not in the total. */
export function costsOf(w: Hands & Pick<RepairShop, "use" | "bonus">, now: number) {
  const u = w.use; if (!u.jobs) return { power: 0, care: 0, rent: 0, tax: 0, scan: 0, waste: 0, wage: 0, bonus: 0, token: u.token, total: 0 };
  const share = spanOf(0, now, u.week), care = Math.round(REPAIR.care * share) + REPAIR.rag * u.jobs, rent = Math.round(REPAIR.rent * share), tax = Math.round(u.in * REPAIR.tax), scan = Math.round(REPAIR.scan * share), wage = u.wage + w.staff.reduce((n, p) => n + wageFor(p, u.week, now), 0), bonus = w.bonus ? w.staff.reduce((n, p) => n + bonusOf(p), 0) : 0;
  return { power: 0, care, rent, tax, scan, waste: u.waste, wage, bonus, token: u.token, total: care + rent + tax + scan + u.waste + wage + bonus };
}
export function settleRepair(w: RepairShop, now: number) {
  forget(w, now); const week = weekOf(now), u = w.use; if (week <= u.week) return;
  if (u.week && u.jobs) {
    const { total: _, token: __, ...x } = costsOf(w, weekEnd(u.week)), all: Bill[] = [{ week: u.week, jobs: u.jobs, in: u.in, parts: u.parts, ...x, due: dueAt(week, REPAIR.grace, now) }, ...w.bills]; w.bills = all.filter((b, i) => i < REPAIR.log || b.paid === undefined).slice(0, 60);
    for (const p of w.staff) { const n = p.n ?? 0, bonus = w.bonus ? bonusOf(p) : 0; if (bonusOf(p)) mood(p, bonus ? 10 : -4); if ((p.tips ?? 0) >= p.pay * 0.1) mood(p, 4); p.last = { week: u.week, n, stars: n ? Math.round(((p.sum ?? 0) / n) * 100) : 0, tips: p.tips ?? 0, bonus }; delete p.n; delete p.sum; delete p.tips; }
    w.bad = Math.floor(w.bad / 2);
  }
  w.use = noUse(week);
}
export const repairBooks = (w: RepairShop, now: number): RepairShop => { if (weekOf(now) <= w.use.week && !w.complaints.some((c) => now > c.at + REPAIR.answer)) return w; const x = structuredClone(w); settleRepair(x, now); return x; };
/** The red dot on the map. */
export const repairCalls = (q: Pick<State, "repair">, now: number) => { const w = q.repair; return (!w.done && !w.jobs.length) || w.till.n > 0 || (w.run && now - w.at > HOUR) || doneJobs(w, now).length > 0 || w.complaints.length > 0 || (on(w) && dark(w, now)) || unpaid(repairBooks(w, now)).length > 0; };
export type RepairResult = Till & { jobs: Job[]; profit: number; rank?: number };

export const isRepair = (x: unknown): x is RepairShop => {
  const w = x as RepairShop, whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, list = (l: unknown, most: number) => Array.isArray(l) && l.length <= most, star = (n: unknown) => whole(n) && (n as number) >= 1 && (n as number) <= 5;
  if (!w || typeof w !== "object" || ![w.seed, w.done, w.stars, w.at, w.wh, w.pm, w.gift, w.bad, w.batch].every(whole) || w.batch > REPAIR.bays || w.bad > 20 || ![w.run, w.auto, w.bonus].every((b) => typeof b === "boolean") || typeof w.token !== "string" || w.token.length > 80 || ![0, 1, 2, 3].includes(w.crew) || !list(w.jobs, REPAIR.bays) || !list(w.served, 500) || !w.served.every(whole) || !list(w.staff, REPAIR.team) || !list(w.bills, 60)) return false;
  if (!w.till || !(Object.keys(EMPTY) as (keyof Till)[]).every((k) => whole(w.till[k])) || !w.use || !(Object.keys(noUse(0)) as (keyof Use)[]).every((k) => whole(w.use[k])) || !list(w.recent, REPAIR.recent) || !w.recent.every(star) || !list(w.reviews, REPAIR.reviews) || !list(w.complaints, REPAIR.complaints)) return false;
  if (!w.reviews.every((r) => r && [r.id, r.who, r.at].every(whole) && star(r.stars) && byId.has(r.v) && known.has(r.work)) || !w.complaints.every((c) => c && [c.id, c.who, c.at, c.price].every(whole) && byId.has(c.v) && known.has(c.work) && (c.seen === undefined || c.seen === true))) return false;
  if (new Set(w.jobs.map((j) => j?.bay)).size !== w.jobs.length || new Set(w.staff.map((p) => p?.who)).size !== w.staff.length) return false;
  return w.staff.every((p) => p && repairRoles.some((r) => r.id === p.role) && [p.who, p.pay, p.since].every(whole) && p.pay < 1e5 && star(p.skill) && (p.last === undefined || (!!p.last && [p.last.week, p.last.n, p.last.stars, p.last.tips, p.last.bonus].every(whole)))) && repairRoles.every((r) => roleCrew(w, r.id).length <= r.most)
    && w.bills.every((b) => b && [b.week, b.jobs, b.in, b.parts, b.power, b.care, b.wage, b.rent, b.tax, b.scan, b.waste, b.bonus, b.due].every(whole) && [b.paid, b.fine].every((n) => n === undefined || whole(n)))
    && w.jobs.every((j) => j && typeof j === "object" && byId.has(j.v) && known.has(j.work) && /^#[0-9a-f]{6}$/i.test(j.paint) && crews.some((k) => k.n === j.crew) && [j.bay, j.id, j.by, j.start, j.end, j.price, j.parts, j.tip].every(whole) && j.bay >= 1 && j.bay <= REPAIR.bays && j.end > j.start && j.end - j.start <= 4 * HOUR && j.price < 20_000 && j.tip <= j.price && star(j.stars));
};
