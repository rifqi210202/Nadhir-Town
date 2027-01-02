// The car audio shop: eight kinds of work, eight brands in three tiers, four bays, a small team of your own, a promotion on some days, and bills once a month.
// The owner of the game asked for real brands with their own price and quality, for customers and for the player's own cars, for hiring and firing, and for power, water and wages to pay.
// Who comes and who applies follows from the player's own number and the clock, so only the cars in the bays, the team and the books are saved. A month of the game is one real week, as in hrd.ts.
import { kwhPrice } from "./angkot.ts";
import { carSize, sizeOf } from "./carwash.ts";
import { allCars } from "./catalog.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { gasCars } from "./ice.ts";
import { weekEnd, weekOf } from "./league.ts";
import { random } from "./race.ts";
import type { Person } from "./staff.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
/** `wait`: how many minutes a customer waits. `parts`: what the parts cost you, as a share of the price. `idle` and `each`: kWh in a month for the shop itself and for every employee. `care` and `rag`: cleaning and tools in a month, and for every car. */
export const AUDIO = { level: 6, bays: 4, queue: 8, wait: 45, parts: 0.55, idle: 24, each: 5, care: 40, rag: 6, grace: 3 * DAY, fine: 0.1, xp: 6, perMin: 0.3, log: 12, team: 5 } as const;

export type Tier = 0 | 1 | 2;
export const tiers: { name: Text; says: Text }[] = [{ name: ["Entry", "Entry"], says: ["Hemat", "Good value"] }, { name: ["Mid", "Mid"], says: ["Seimbang", "Balanced"] }, { name: ["High", "High"], says: ["Mewah", "Luxury"] }];
export type ItemId = "head" | "coax" | "split" | "sub" | "amp" | "dsp" | "damp" | "full" | "tv" | "cam";
/** `price` is for a brand in the middle, `min` how long an average hand needs, `sound` how much it adds to a car. `big`: a bigger car needs more of it. */
export type Item = { id: ItemId; name: Text; says: Text; price: number; min: number; kwh: number; sound: number; big?: true; /** How many of a hundred customers want it. */ share: number };
export const items: Item[] = [
  { id: "head", name: ["Ganti Head Unit", "New Head Unit"], says: ["Layar sentuh besar di dasbor, lengkap dengan panel dan soketnya.", "A big touch screen in the dash, with its frame and plugs."], price: 260, min: 12, kwh: 1, sound: 15, share: 17 },
  { id: "coax", name: ["Speaker Coaxial", "Coaxial Speakers"], says: ["Speaker dua arah di pintu. Paling cepat terasa bedanya.", "Two-way speakers in the doors. The quickest difference you can hear."], price: 180, min: 10, kwh: 1, sound: 11, share: 15 },
  { id: "split", name: ["Speaker Split", "Component Speakers"], says: ["Midbass di pintu, tweeter di pilar, dan kotak crossover.", "Midbass in the door, a tweeter on the pillar, and a crossover box."], price: 340, min: 18, kwh: 2, sound: 22, share: 12 },
  { id: "sub", name: ["Pasang Subwoofer", "Subwoofer"], says: ["Kotak kayu di bagasi dengan bass yang terasa di jok.", "A wooden box in the trunk, with bass you feel in the seat."], price: 300, min: 18, kwh: 2, sound: 18, share: 14 },
  { id: "amp", name: ["Power Amplifier", "Power Amplifier"], says: ["Tenaga untuk speaker dan subwoofer, dengan kabel besar dari aki.", "Power for speakers and subwoofer, on a thick cable from the battery."], price: 320, min: 16, kwh: 2, sound: 15, share: 11 },
  { id: "dsp", name: ["DSP Tuning", "DSP Tuning"], says: ["Prosesor suara, lalu disetel dengan mikrofon di jok pengemudi.", "A sound processor, tuned with a microphone on the driver's seat."], price: 380, min: 22, kwh: 2, sound: 18, share: 8 },
  { id: "damp", name: ["Peredam Pintu & Kabin", "Door and Cabin Damping"], says: ["Lembaran butil dan busa: jalan jadi senyap, bass jadi padat.", "Butyl sheets and foam: a quiet road and a tight bass."], price: 240, min: 20, kwh: 1, sound: 12, big: true, share: 8 },
  { id: "full", name: ["Paket Full Audio", "Full Audio Package"], says: ["Head unit, split, subwoofer, power, DSP, dan peredam sekaligus.", "Head unit, components, subwoofer, amplifier, DSP and damping in one go."], price: 1560, min: 75, kwh: 8, sound: 0, big: true, share: 5 },
  { id: "tv", name: ["Layar Headrest", "Headrest Screens"], says: ["Dua layar untuk penumpang belakang, kartun aman sepanjang jalan.", "Two screens for the back seat, and cartoons all the way."], price: 290, min: 15, kwh: 1, sound: 4, share: 5 },
  { id: "cam", name: ["Dashcam & Kamera Parkir", "Dashcam and Parking Camera"], says: ["Kamera depan dan belakang, lengkap dengan layar kecilnya.", "Cameras front and rear, with a little screen of their own."], price: 220, min: 13, kwh: 1, sound: 2, share: 5 },
];
export const itemOf = (id: ItemId) => items.find((x) => x.id === id)!;
/** What the full package puts in a car. */
export const inFull = ["head", "split", "sub", "amp", "dsp", "damp"] as const;

export type BrandId = "sony" | "kenwood" | "venom" | "pioneer" | "jbl" | "rockford" | "alpine" | "focal";
/** `cost` is the price against a brand in the middle, `ear` how good it sounds from 0 to 100. */
export type Brand = { id: BrandId; name: string; from: Text; tier: Tier; cost: number; ear: number; color: string; makes: ItemId[]; says: Text };
export const brands: Brand[] = [
  { id: "sony", name: "Sony", from: ["Jepang", "Japan"], tier: 0, cost: 0.7, ear: 62, color: "#3b4652", makes: ["head", "coax", "sub", "amp", "full", "tv", "cam"], says: ["Layarnya bagus, harganya ramah.", "A good screen at a friendly price."] },
  { id: "kenwood", name: "Kenwood", from: ["Jepang", "Japan"], tier: 0, cost: 0.75, ear: 65, color: "#c8322b", makes: ["head", "coax", "split", "sub", "amp", "full", "cam"], says: ["Awet dan suaranya bersih.", "It lasts, and it sounds clean."] },
  { id: "venom", name: "Venom", from: ["Indonesia", "Indonesia"], tier: 0, cost: 0.65, ear: 60, color: "#2fa85a", makes: ["coax", "split", "sub", "amp", "dsp", "damp", "full"], says: ["Merek lokal yang bass-nya berani.", "A local brand with a bold bass."] },
  { id: "pioneer", name: "Pioneer", from: ["Jepang", "Japan"], tier: 1, cost: 1, ear: 76, color: "#1f6fc4", makes: ["head", "coax", "split", "sub", "amp", "dsp", "full", "tv", "cam"], says: ["Pilihan aman untuk semua selera.", "A safe choice for every taste."] },
  { id: "jbl", name: "JBL", from: ["Amerika", "USA"], tier: 1, cost: 1.08, ear: 79, color: "#ff6a1a", makes: ["head", "coax", "split", "sub", "amp", "dsp", "full", "tv"], says: ["Vokal ke depan, seru untuk pop dan dangdut.", "Voices up front, great for pop and dangdut."] },
  { id: "rockford", name: "Rockford Fosgate", from: ["Amerika", "USA"], tier: 1, cost: 1.18, ear: 82, color: "#e0b01a", makes: ["coax", "split", "sub", "amp", "dsp", "damp", "full"], says: ["Rajanya bass dan power.", "The king of bass and power."] },
  { id: "alpine", name: "Alpine", from: ["Jepang", "Japan"], tier: 2, cost: 1.65, ear: 92, color: "#2b57d6", makes: ["head", "coax", "split", "sub", "amp", "dsp", "full", "tv", "cam"], says: ["Detail halus, andalan kontes.", "Fine detail, a favorite at contests."] },
  { id: "focal", name: "Focal", from: ["Prancis", "France"], tier: 2, cost: 1.9, ear: 97, color: "#b0353f", makes: ["coax", "split", "sub", "amp", "dsp", "damp", "full"], says: ["Seperti konser di kursi depan.", "Like a concert in the front seat."] },
];
export const brandOf = (id: BrandId) => brands.find((b) => b.id === id)!;
export const makersOf = (item: ItemId) => brands.filter((b) => b.makes.includes(item));

/** The more stars you collect, the better the name: more customers, and they pay more. */
export const audioRanks: { at: number; name: Text; pay: number; crowd: number; coins: number; credits: number }[] = [
  { at: 0, name: ["Tukang Kabel", "Cable Guy"], pay: 1, crowd: 0, coins: 0, credits: 0 }, { at: 40, name: ["Telinga Komplek", "Ear of the Block"], pay: 1.05, crowd: 1, coins: 1200, credits: 1 }, { at: 160, name: ["Jagoan Bass", "Bass Ace"], pay: 1.12, crowd: 1, coins: 4000, credits: 2 },
  { at: 500, name: ["Maestro Kabin", "Cabin Maestro"], pay: 1.2, crowd: 2, coins: 10_000, credits: 3 }, { at: 1400, name: ["Legenda Kontes", "Contest Legend"], pay: 1.3, crowd: 2, coins: 25_000, credits: 5 },
];
export const audioRank = (stars: number) => audioRanks.findLastIndex((r) => stars >= r.at);

// The promotion of the day. It is the same all day long and follows from the date alone.
export type Promo = { id: string; name: Text; says: Text; /** Off the price. */ off: number; /** More customers at once. */ crowd: number; item?: ItemId; brand?: BrandId };
const offers: Promo[] = [
  { id: "sub", name: ["Diskon Paket Subwoofer", "Subwoofer Sale"], says: ["Semua subwoofer 20% lebih murah", "Every subwoofer is 20% off"], off: 0.2, crowd: 2, item: "sub" },
  { id: "damp", name: ["Gratis Pasang Peredam", "Free Damping Work"], says: ["Ongkos pasang peredam gratis, harganya turun 30%", "The work is free, so damping is 30% off"], off: 0.3, crowd: 1, item: "damp" },
  { id: "head", name: ["Cashback Head Unit", "Head Unit Cashback"], says: ["Pembeli head unit dapat cashback 15%", "Buyers of a head unit get 15% back"], off: 0.15, crowd: 2, item: "head" },
  { id: "full", name: ["Pekan Full Audio", "Full Audio Days"], says: ["Paket Full Audio 10% lebih murah", "The full package is 10% off"], off: 0.1, crowd: 1, item: "full" },
  { id: "split", name: ["Naik Kelas ke Split", "Step Up to Components"], says: ["Speaker split 15% lebih murah", "Component speakers are 15% off"], off: 0.15, crowd: 1, item: "split" },
];
const dayNo = (now: number) => { const d = new Date(now); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
/** What runs today, or nothing. On most weekends one brand has a promotion; on other days it is a matter of luck. */
export function promoOn(now: number): Promo | null {
  const n = dayNo(now), r = hash(`audio-promo:${n}`), weekend = [0, 6].includes(new Date(now).getDay());
  if (weekend) { if (r % 100 >= 65) return null; const b = brands[hash(`audio-brand:${Math.floor((n + 3) / 7)}`) % brands.length]; return { id: "brand", name: [`Promo Weekend ${b.name}`, `${b.name} Weekend`], says: [`Semua barang ${b.name} 15% lebih murah`, `Everything from ${b.name} is 15% off`], off: 0.15, crowd: 2, brand: b.id }; }
  return r % 100 < 38 ? offers[Math.floor(r / 100) % offers.length] : null;
}
const promoFits = (p: Promo | null, item: ItemId, brand: BrandId) => !!p && (p.item ? p.item === item : p.brand === brand);

// The team.
export type RoleId = "tech" | "tuner" | "admin";
export const roles: { id: RoleId; name: Text; says: Text; pay: number; step: number; most: number }[] = [
  { id: "tech", name: ["Teknisi audio", "Audio technician"], says: ["Memasang semua alat. Makin jago, makin cepat dan makin rapi.", "Fits everything. The better, the faster and the neater."], pay: 220, step: 60, most: 3 },
  { id: "tuner", name: ["Tuner / Installer", "Tuner / Installer"], says: ["Paling cepat untuk DSP dan Full Audio, dan bintangnya naik.", "The fastest with DSP and full packages, and they get more stars."], pay: 280, step: 70, most: 1 },
  { id: "admin", name: ["Kasir / Admin", "Cashier / Admin"], says: ["Menyapa pelanggan: antrean lebih panjang dan tip lebih besar.", "Greets everybody: a longer queue and bigger tips."], pay: 170, step: 40, most: 1 },
];
export const roleOf = (id: RoleId) => roles.find((r) => r.id === id)!;
/** How somebody feels about the work, whether they want more, and when they go, see staff.ts. */
export type Life = Pick<Person, "mood" | "ask" | "quit" | "talk">;
/** `who` is a number that says everything about a person, see `personOf` in hrd.ts. */
export type Staff = { who: number; role: RoleId; skill: number; /** For one month. */ pay: number; since: number } & Life;
/** An advertisement from before version 2.28. They are in `hr` now, see staff.ts. */
export type Vacancy = { role: RoleId; at: number };
export const placesFor = (w: Pick<AudioShop, "staff">, role: RoleId) => roleOf(role).most - w.staff.filter((p) => p.role === role).length;
/** The hand that does the work: 0 is the player. */
export const handOf = (w: Pick<AudioShop, "staff">, by: number) => (by ? w.staff.find((p) => p.who === by && p.role !== "admin") : { who: 0, role: "tech" as RoleId, skill: 2, pay: 0, since: 0 });
const speedOf = (p: Pick<Staff, "who" | "role" | "skill">, item: ItemId) => (0.8 + 0.16 * (p.who ? p.skill : 0)) * (p.role === "tuner" ? (item === "dsp" || item === "full" ? 1.35 : 0.9) : 1);

/** What a job costs and brings. */
export function quote(w: Pick<AudioShop, "stars">, model: string, item: ItemId, brand: BrandId, by: Pick<Staff, "who" | "role" | "skill">, now: number) {
  const x = itemOf(item), b = brandOf(brand), z = sizeOf(carSize(model)), promo = promoOn(now), off = promoFits(promo, item, brand) ? promo!.off : 0, base = x.price * b.cost * (x.big ? 1 + (z.pay - 1) * 0.5 : 1), five = (n: number) => Math.round(n / 5) * 5;
  const full = five(base * audioRanks[audioRank(w.stars)].pay), price = five(full * (1 - off)), parts = five(base * AUDIO.parts * (1 - off * 0.6)), kwh = Math.ceil(x.kwh * z.work);
  // Your own car pays for the parts and the power only. The promotion counts there too.
  return { full, price, off, parts, kwh, own: parts + Math.ceil(kwh * kwhPrice), ms: Math.round((x.min * z.work * 60) / speedOf(by, item)) * 1000, profit: price - parts };
}
export type Quote = ReturnType<typeof quote>;

export type Customer = { id: number; model: string; paint: string; item: ItemId; /** What they can pay for. */ tier: Tier; /** The brand they hope for. */ wish?: BrandId; leaves: number };
export type Job = { bay: number; /** The minute the customer came, or 0 for a car of your own. */ id: number; car?: string; model: string; paint: string; item: ItemId; brand: BrandId; by: number; start: number; end: number; price: number; parts: number; kwh: number; stars: number; tip: number };
/** What happened in this month so far. `wage` is what is owed to people who already left. */
export type Use = { week: number; jobs: number; in: number; parts: number; kwh: number; wage: number };
export type Bill = { week: number; jobs: number; in: number; parts: number; power: number; care: number; wage: number; /** Only on a bill of the AC shop, see ac.ts. */ freon?: number; rent?: number; /** Only on a bill of the car electrics shop, see volt.ts. */ tax?: number; scan?: number; waste?: number; /** Only on a bill of the car workshop, see repair.ts: for people who did good work. */ bonus?: number; due: number; paid?: number; fine?: number };
/** A shop with bays, a team and books. The interior shop is one as well, with jobs of its own, see interior.ts. */
export type Shop<J> = { seed: number; jobs: J[]; /** Customers who were served and could still be waiting. */ served: number[]; done: number; stars: number; staff: Staff[]; open: Vacancy[]; use: Use; /** The newest first. */ bills: Bill[]; /** Pays the bills by itself. */ auto: boolean };
export type AudioShop = Shop<Job>;
type Work = Pick<Job, "bay" | "car" | "by" | "end">;
/** What a job in any of the shops has, whatever is being fitted. */
export type AnyJob = Omit<Job, "item" | "brand">;
const noUse = (week: number): Use => ({ week, jobs: 0, in: 0, parts: 0, kwh: 0, wage: 0 });
export const newShop = <J,>(seed: number): Shop<J> => ({ seed, jobs: [], served: [], done: 0, stars: 0, staff: [], open: [], use: noUse(0), bills: [], auto: false });
export const newAudio = (seed: number): AudioShop => newShop(seed);

export const hasAdmin = (w: Pick<AudioShop, "staff">) => w.staff.some((p) => p.role === "admin");
/** How many customers wait when nobody is served. Luck makes it busier or quieter, see crowd.ts. */
export function crowdAt(w: Pick<AudioShop, "seed" | "stars" | "staff">, now: number) {
  const d = new Date(now), h = d.getHours(), weekend = d.getDay() === 0 || d.getDay() === 6, base = h < 7 ? 2 : h < 10 ? 3 : h < 16 ? 4 : h < 21 ? 5 : 3;
  return Math.max(2, Math.min(AUDIO.queue, luckAt("audio", w.seed, now) + base + (weekend && h >= 9 && h < 21 ? 1 : 0) + audioRanks[audioRank(w.stars)].crowd + (promoOn(now)?.crowd ?? 0) + (hasAdmin(w) ? 1 : 0)));
}
export const crowdLevel = (n: number) => (n <= 3 ? 0 : n <= 5 ? 1 : n <= 6 ? 2 : 3);
const paints = ["#e8402c", "#1f7fd6", "#f7f9f9", "#262d34", "#ffc21f", "#b9c1c9", "#8a3fd6", "#12a3a8"];
const passing = [...allCars, ...gasCars].flatMap((c) => Array.from({ length: c.price < 12_000 ? 4 : c.price < 30_000 ? 3 : 1 }, () => c));
/** Who came in this minute, or nobody. One in every fifteen minutes always comes. */
export function comer(w: Pick<AudioShop, "seed" | "stars" | "staff">, minute: number): Customer | null {
  const at = minute * MIN, r = random((w.seed % 1_000_000_007) + (minute % 9_999_991) * 113); r(); const luck = r(); if (minute % 15 && luck >= Math.max(0, crowdAt(w, at) - 3) / AUDIO.wait) return null;
  const c = passing[Math.floor(r() * passing.length)], promo = promoOn(at), pull = r() < 0.35, q = r() * 100; let sum = 0; const item = pull && promo?.item ? itemOf(promo.item) : items.find((x) => q < (sum += x.share)) ?? items[0];
  const rich = c.price > 30_000 ? 0.3 : c.price > 12_000 ? 0.1 : 0, k = r() + rich, tier: Tier = k < 0.4 ? 0 : k < 0.78 ? 1 : 2, able = makersOf(item.id).filter((b) => b.tier === tier), hope = r();
  const wish = pull && promo?.brand && brandOf(promo.brand).makes.includes(item.id) ? brandOf(promo.brand) : hope < 0.45 ? able[Math.floor(r() * able.length)] : undefined;
  return { id: minute, model: c.id, paint: r() < 0.5 ? c.paint : paints[Math.floor(r() * paints.length)], item: item.id, tier: wish ? wish.tier : tier, ...(wish && { wish: wish.id }), leaves: (minute + AUDIO.wait) * MIN };
}
/** Everybody who waits now, the longest waiting first. */
export function queueOf(w: Pick<AudioShop, "seed" | "stars" | "staff" | "served">, now: number): Customer[] {
  const minute = Math.floor(now / MIN), out: Customer[] = [];
  for (let m = minute - AUDIO.wait + 1; m <= minute && out.length < AUDIO.queue; m++) { const c = w.served.includes(m) ? null : comer(w, m); if (c) out.push(c); }
  return out;
}
/** The brands that make it and that this customer can pay for. */
export const canFit = (c: Pick<Customer, "item" | "tier">) => makersOf(c.item).filter((b) => b.tier <= c.tier);
/** How happy they will be, from 1 to 5: the tier they came for, the brand they like, and a skilled hand. */
export function starsFor(c: Pick<Customer, "item" | "tier" | "wish">, brand: BrandId, by: Pick<Staff, "who" | "role" | "skill">) {
  const less = c.tier - brandOf(brand).tier, n = 3 + (less ? -less : 0.8) + (c.wish === brand ? 0.8 : c.wish ? -0.4 : 0) + (by.skill - 3) * 0.3 + (by.role === "tuner" && (c.item === "dsp" || c.item === "full") ? 0.5 : 0);
  return Math.min(5, Math.max(1, Math.round(n)));
}
const tips = [0, 0, 0, 0, 0.04, 0.1];
export const tipFor = (stars: number, price: number, admin: boolean) => Math.round(price * tips[stars] * (admin ? 1.5 : 1));

export const freeBays = (w: { jobs: Pick<Job, "bay">[] }) => Array.from({ length: AUDIO.bays }, (_, i) => i + 1).filter((b) => !w.jobs.some((j) => j.bay === b));
/** Somebody works on one car at a time, and is free when it is done. */
export const busyWith = <J extends Pick<Job, "by" | "end">>(w: { jobs: J[] }, who: number, now: number) => w.jobs.find((j) => j.by === who && now < j.end);
export const handsOf = (w: Pick<AudioShop, "staff">) => [handOf(w, 0)!, ...w.staff.filter((p) => p.role !== "admin")];
export const freeHands = (w: Pick<AudioShop, "staff"> & { jobs: Work[] }, now: number) => handsOf(w).filter((p) => !busyWith(w, p.who, now));
export const doneJobs = <J extends Pick<Job, "end">>(w: { jobs: J[] }, now: number) => w.jobs.filter((j) => now >= j.end);
/** What a customer's car brings in at the till. */
export const takings = (j: Pick<Job, "price" | "tip" | "parts">) => j.price + j.tip - j.parts;

// The books.
export const spanOf = (from: number, to: number, week: number) => Math.max(0, Math.min(1, (Math.min(to, weekEnd(week)) - Math.max(from, weekEnd(week - 1))) / (weekEnd(week) - weekEnd(week - 1))));
/** Wages from the first day in this month until `now`, for everybody who is there. */
export const wageFor = (p: Pick<Staff, "pay" | "since">, week: number, now: number) => Math.round(p.pay * spanOf(p.since, now, week));
/** What the month costs if it ended now. A month without a single car is a holiday: nobody works, and nothing has to be paid. */
export function costsOf(w: Pick<AudioShop, "use" | "staff">, now: number) {
  const u = w.use; if (!u.jobs) return { power: 0, care: 0, wage: 0, total: 0 };
  const share = spanOf(0, now, u.week), power = Math.ceil((AUDIO.idle * share + AUDIO.each * w.staff.length * share + u.kwh) * kwhPrice), care = Math.round(AUDIO.care * share) + AUDIO.rag * u.jobs, wage = u.wage + w.staff.reduce((n, p) => n + wageFor(p, u.week, now), 0);
  return { power, care, wage, total: power + care + wage };
}
export const billSum = (b: Pick<Bill, "power" | "care" | "wage" | "freon" | "rent" | "tax" | "scan" | "waste" | "bonus">) => b.power + b.care + b.wage + (b.freon ?? 0) + (b.rent ?? 0) + (b.tax ?? 0) + (b.scan ?? 0) + (b.waste ?? 0) + (b.bonus ?? 0);
export const fineFor = (b: Bill, now: number) => (b.paid === undefined && now > b.due ? Math.ceil(billSum(b) * AUDIO.fine) : b.fine ?? 0);
export const unpaid = (w: Pick<AudioShop, "bills">) => w.bills.filter((b) => b.paid === undefined);
/** With a bill that is too late the power is off: cars that are being worked on are finished, but no new one can start. */
export const stopped = (w: Pick<AudioShop, "bills">, now: number) => unpaid(w).some((b) => now > b.due);
/** The last day to pay. Whoever was away for a while still gets two days. */
export const dueAt = (week: number, grace: number, now: number) => Math.max(weekEnd(week - 1) + grace, now + 2 * DAY);
/** Closes the month that is over and writes its bill. Your own cars that are done drive out by themselves. */
export function settleAudio<J extends Work>(w: Shop<J>, now: number) {
  if (w.jobs.some((j) => j.car && now >= j.end)) w.jobs = w.jobs.filter((j) => !j.car || now < j.end);
  const week = weekOf(now), u = w.use; if (week <= u.week) return;
  if (u.week && u.jobs) { const { power, care, wage } = costsOf(w, weekEnd(u.week)), all = [{ week: u.week, jobs: u.jobs, in: u.in, parts: u.parts, power, care, wage, due: dueAt(week, AUDIO.grace, now) }, ...w.bills]; w.bills = all.filter((b, i) => i < AUDIO.log || b.paid === undefined).slice(0, 60); }
  w.use = noUse(week);
}
/** The books as they are now, without changing the save. */
export const booksNow = <J extends Work>(w: Shop<J>, now: number): Shop<J> => { if (weekOf(now) <= w.use.week && !w.jobs.some((j) => j.car && now >= j.end)) return w; const x = structuredClone(w); settleAudio(x, now); return x; };

// The player's own cars.
/** What is in a car: the brand of every part. Coaxial and component speakers do not go together. */
export type CarAudio = Partial<Record<Exclude<ItemId, "full">, BrandId>>;
export const withItem = (a: CarAudio | undefined, item: ItemId, brand: BrandId): CarAudio => {
  const x = { ...a }; if (item === "full") { delete x.coax; for (const k of inFull) x[k] = brand; return x; }
  if (item === "coax") delete x.split; if (item === "split") delete x.coax; x[item] = brand; return x;
};
export const hasItem = (a: CarAudio | undefined, item: ItemId, brand: BrandId) => (item === "full" ? inFull.every((k) => a?.[k] === brand) : a?.[item] === brand);
const parts = (a: CarAudio | undefined) => Object.entries(a ?? {}) as [Exclude<ItemId, "full">, BrandId][];
/** How good a car sounds, from 0 to 100. The factory radio is worth 8. */
export const soundOf = (a: CarAudio | undefined) => { const n = parts(a).reduce((sum, [k, b]) => sum + (itemOf(k).sound * brandOf(b).ear) / 97, 0); return Math.round(Math.max(8, Math.min(100, n))); };
export const soundName = (n: number): Text => (n <= 8 ? ["Radio bawaan", "Factory radio"] : n < 30 ? ["Mulai enak", "Getting nice"] : n < 55 ? ["Jernih", "Clear"] : n < 75 ? ["Nendang", "Punchy"] : n < 92 ? ["Kelas studio", "Studio class"] : ["Juara kontes", "Contest winner"]);
/** What the parts in a car cost once, for its value. */
export const audioWorth = (a: CarAudio | undefined) => parts(a).reduce((n, [k, b]) => n + Math.round(itemOf(k).price * brandOf(b).cost * AUDIO.parts * 0.8), 0);
/** Parts of a brand in the top tier, for the luxury tax. */
export const topParts = (a: CarAudio | undefined) => parts(a).filter(([, b]) => brandOf(b).tier === 2).length;
export const isCarAudio = (x: unknown): x is CarAudio => !!x && typeof x === "object" && !Array.isArray(x) && Object.entries(x).every(([k, b]) => k !== "full" && items.some((i) => i.id === k) && brands.some((q) => q.id === b)) && !("coax" in x && "split" in x);

/** The red dot on the map. */
export const audioCalls = (s: Pick<State, "audio">, now: number) => { const w = s.audio; return (!w.done && !w.jobs.length) || doneJobs(w, now).length > 0 || unpaid(booksNow(w, now)).length > 0; };
export type AudioResult = { jobs: Job[]; pay: number; tips: number; parts: number; stars: number; profit: number; /** The new rank. */ rank?: number };

const whole = (n: unknown, most = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && (n as number) >= 0 && (n as number) <= most, big = 2 ** 32;
/** `fits` looks at what only this kind of shop writes down for a job. */
export const isShop = <J extends Job | Omit<Job, "item" | "brand">>(x: unknown, fits: (j: J) => boolean): x is Shop<J> => {
  const w = x as Shop<J>; if (!w || typeof w !== "object" || ![w.seed, w.done, w.stars].every((n) => whole(n)) || w.stars > w.done * 5 || typeof w.auto !== "boolean" || ![w.jobs, w.served, w.staff, w.open, w.bills].every(Array.isArray) || w.served.length > 500 || !w.served.every((n) => whole(n))) return false;
  const role = (r: unknown) => roles.some((q) => q.id === r), uses = (u: Use) => !!u && typeof u === "object" && [u.week, u.jobs, u.in, u.parts, u.kwh, u.wage].every((n) => whole(n));
  return uses(w.use) && w.staff.length <= AUDIO.team && w.staff.every((p) => p && whole(p.who, big) && p.who > 0 && role(p.role) && whole(p.skill, 5) && p.skill > 0 && whole(p.pay, 1e5) && whole(p.since)) && new Set(w.staff.map((p) => p.who)).size === w.staff.length && roles.every((r) => placesFor(w, r.id) >= 0)
    && w.open.length <= roles.length && w.open.every((v) => v && role(v.role) && whole(v.at)) && new Set(w.open.map((v) => v.role)).size === w.open.length
    && w.bills.length <= 60 && w.bills.every((b) => b && [b.week, b.jobs, b.in, b.parts, b.power, b.care, b.wage, b.due].every((n) => whole(n)) && (b.paid === undefined || whole(b.paid)) && (b.fine === undefined || whole(b.fine)))
    && w.jobs.length <= AUDIO.bays && new Set(w.jobs.map((j) => j?.bay)).size === w.jobs.length && w.jobs.every((j) => j && [j.bay, j.id, j.by, j.start, j.end, j.price, j.parts, j.kwh, j.stars, j.tip].every((n) => whole(n)) && j.bay >= 1 && j.bay <= AUDIO.bays && j.end > j.start && j.stars <= 5 && j.price < 20_000 && j.tip <= j.price && (j.car === undefined || typeof j.car === "string") && fits(j) && /^#[0-9a-f]{6}$/i.test(j.paint));
};
export const isAudio = (x: unknown): x is AudioShop => isShop<Job>(x, (j) => items.some((i) => i.id === j.item) && brands.some((b) => b.id === j.brand));

/** What a car sounds like, for the test in the shop: how low and how high it goes, how loud and clean it is, and whether it was tuned. All from 0 to 1. */
export type Voice = { low: number; high: number; loud: number; clean: number; tuned: number };
export const voiceOf = (a: CarAudio | undefined): Voice => { const e = (k: Exclude<ItemId, "full">) => (a?.[k] ? brandOf(a[k]!).ear / 100 : 0), front = Math.max(e("coax") * 0.75, e("split")); return { low: Math.max(e("sub"), front * 0.35), high: Math.max(front, e("head") * 0.3), loud: 0.35 + e("amp") * 0.65, clean: Math.min(1, e("head") * 0.35 + front * 0.35 + e("damp") * 0.4), tuned: e("dsp") }; };
