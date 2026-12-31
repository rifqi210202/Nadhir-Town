// The car interior shop: eight kinds of work, seventeen materials in three tiers, each in several colors, for customers and for the player's own cars.
// The owner of the game asked for a copy of the car audio shop, see audio.ts. The bays, the team, the books and the bills are the same code; only what is sold and who comes is different.
import { AUDIO, audioRanks, booksNow, doneJobs, hasAdmin, isShop, newShop, unpaid, type Job as AudioJob, type RoleId, type Shop, type Staff, type Tier } from "./audio.ts";
import { kwhPrice } from "./angkot.ts";
import { carSize, sizeOf } from "./carwash.ts";
import { allCars } from "./catalog.ts";
import { luckAt } from "./crowd.ts";
import type { State } from "./engine.ts";
import { hash } from "./ev.ts";
import { gasCars } from "./ice.ts";
import { random } from "./race.ts";
import { inGems } from "./trucks.ts";

type Text = readonly [string, string];
const MIN = 60_000, DAY = 24 * 60 * MIN;
/** The same shop as in audio.ts, one level later. */
export const INTERIOR = { ...AUDIO, level: 7 } as const;

export type PartId = "seat" | "wheel" | "dash" | "door" | "floor" | "roof" | "lamp" | "full";
/** `price` is for a material in the middle, `min` how long an average hand needs, `plush` how much it adds to a car. `big`: a bigger car needs more of it. */
export type Part = { id: PartId; name: Text; says: Text; price: number; min: number; kwh: number; plush: number; big?: true; /** How many of a hundred customers want it. */ share: number };
export const parts: Part[] = [
  { id: "seat", name: ["Jok & Sarung Jok", "Seats"], says: ["Jok depan dan belakang dibungkus ulang, lengkap dengan jahitannya.", "The front and back seats in a new cover, stitching and all."], price: 420, min: 24, kwh: 2, plush: 28, big: true, share: 26 },
  { id: "wheel", name: ["Setir", "Steering Wheel"], says: ["Lingkar setir baru yang pas di genggaman.", "A new rim that sits well in your hands."], price: 190, min: 10, kwh: 1, plush: 10, share: 16 },
  { id: "dash", name: ["Dasbor & Trim", "Dashboard and Trim"], says: ["Bagian atas dasbor dan panel di tengahnya dilapis ulang.", "The top of the dashboard and its trim in a new skin."], price: 320, min: 18, kwh: 2, plush: 16, share: 14 },
  { id: "door", name: ["Panel Pintu", "Door Panels"], says: ["Panel pintu dan sandaran tangan, senada dengan joknya.", "Door panels and armrests that go with the seats."], price: 260, min: 16, kwh: 1, plush: 12, share: 11 },
  { id: "floor", name: ["Karpet", "Carpet"], says: ["Karpet dasar dan alas kaki yang dipotong pas.", "A carpet and mats, cut to fit."], price: 170, min: 10, kwh: 1, plush: 12, big: true, share: 14 },
  { id: "roof", name: ["Plafon", "Headliner"], says: ["Langit-langit kabin yang kendur diganti yang rapi.", "A neat new ceiling in place of one that sags."], price: 240, min: 16, kwh: 1, plush: 10, big: true, share: 7 },
  { id: "lamp", name: ["Lampu Ambient", "Ambient Light"], says: ["Garis cahaya di dasbor, pintu, dan kaki. Yang mewah berbintang di plafon.", "Lines of light in the dash, the doors and the floor. The best one has stars in the ceiling."], price: 220, min: 14, kwh: 2, plush: 12, share: 7 },
  { id: "full", name: ["Paket Full Interior", "Full Interior Package"], says: ["Jok, setir, dasbor, pintu, karpet, plafon, dan lampu sekaligus.", "Seats, wheel, dash, doors, carpet, headliner and lights in one go."], price: 1640, min: 80, kwh: 8, plush: 0, big: true, share: 5 },
];
export const partOf = (id: PartId) => parts.find((x) => x.id === id)!;
/** The parts of a car, without the package. */
export type Place = Exclude<PartId, "full">;
export const places = parts.map((x) => x.id).filter((id): id is Place => id !== "full");

export type ColorId = "black" | "grey" | "cream" | "white" | "tan" | "red" | "maroon" | "orange" | "green" | "blue" | "purple" | "pink" | "walnut" | "oak" | "ebony" | "ice" | "amber";
export const colors: { id: ColorId; name: Text; hex: string }[] = [
  { id: "black", name: ["Hitam", "Black"], hex: "#2b2d35" }, { id: "grey", name: ["Abu-abu", "Grey"], hex: "#8d95a0" }, { id: "cream", name: ["Krem", "Cream"], hex: "#ead9b4" }, { id: "white", name: ["Putih", "White"], hex: "#f3f1ec" }, { id: "tan", name: ["Cokelat", "Tan"], hex: "#b8703a" },
  { id: "red", name: ["Merah", "Red"], hex: "#d3262f" }, { id: "maroon", name: ["Marun", "Maroon"], hex: "#7d1d30" }, { id: "orange", name: ["Oranye", "Orange"], hex: "#f0761e" }, { id: "green", name: ["Hijau", "Green"], hex: "#2c8050" }, { id: "blue", name: ["Biru", "Blue"], hex: "#2a5fd0" }, { id: "purple", name: ["Ungu", "Purple"], hex: "#7a42c4" }, { id: "pink", name: ["Merah muda", "Pink"], hex: "#f0679a" },
  { id: "walnut", name: ["Walnut", "Walnut"], hex: "#7a4826" }, { id: "oak", name: ["Ek", "Oak"], hex: "#c08a4e" }, { id: "ebony", name: ["Eboni", "Ebony"], hex: "#3a2a22" }, { id: "ice", name: ["Biru es", "Ice blue"], hex: "#6fe6ff" }, { id: "amber", name: ["Kuning hangat", "Amber"], hex: "#ffb02e" },
];
export const colorOf = (id: ColorId) => colors.find((c) => c.id === id)!;

export type MaterialId = "fabric" | "vinyl" | "rubber" | "led" | "leather" | "suede" | "velvet" | "wood" | "neon" | "nappa" | "alcantara" | "carbon" | "wool" | "star" | "denim" | "batik" | "songket";
/** `cost` is the price against a material in the middle, `feel` how good it is from 0 to 100. The first color is the one on the pictures. */
export type Material = { id: MaterialId; name: Text; says: Text; tier: Tier; cost: number; feel: number; makes: PartId[]; colors: ColorId[] };
const cloth: ColorId[] = ["grey", "black", "cream", "tan", "red", "green", "blue", "purple"], hide: ColorId[] = ["tan", "black", "cream", "white", "red", "maroon", "orange", "blue"], soft: ColorId[] = ["maroon", "black", "grey", "cream", "tan", "green", "blue", "purple"], timber: ColorId[] = ["walnut", "oak", "ebony"], beams: ColorId[] = ["ice", "amber", "red", "pink", "purple", "green", "blue"];
export const materials: Material[] = [
  { id: "fabric", name: ["Kain Jacquard", "Jacquard Fabric"], says: ["Adem dan bermotif anyaman.", "Cool to sit on, with a woven pattern."], tier: 0, cost: 0.65, feel: 60, makes: ["seat", "door", "roof"], colors: cloth },
  { id: "vinyl", name: ["Kulit Sintetis", "Synthetic Leather"], says: ["Mirip kulit, tinggal dilap.", "Looks like leather, and wipes clean."], tier: 0, cost: 0.75, feel: 64, makes: ["seat", "wheel", "dash", "door", "roof", "full"], colors: ["black", "grey", "cream", "tan", "red", "maroon", "orange", "blue"] },
  { id: "rubber", name: ["Karet TPE", "TPE Rubber"], says: ["Tahan air dan lumpur.", "Water and mud do nothing to it."], tier: 0, cost: 0.65, feel: 58, makes: ["floor"], colors: ["black", "grey", "tan", "red", "blue"] },
  { id: "led", name: ["LED Satu Warna", "Single-Color LED"], says: ["Garis cahaya tipis di dasbor dan pintu.", "Thin lines of light in the dash and doors."], tier: 0, cost: 0.7, feel: 62, makes: ["lamp"], colors: beams },
  { id: "leather", name: ["Kulit Asli", "Genuine Leather"], says: ["Berpori, wangi, dan makin bagus dipakai.", "It has pores, it smells good, and it gets better with use."], tier: 1, cost: 1.1, feel: 82, makes: ["seat", "wheel", "dash", "door", "full"], colors: hide },
  { id: "suede", name: ["Suede", "Suede"], says: ["Berbulu halus dan tidak licin.", "A fine nap that does not slip."], tier: 1, cost: 1, feel: 79, makes: ["seat", "wheel", "dash", "door", "roof", "full"], colors: soft },
  { id: "velvet", name: ["Beludru", "Velvet"], says: ["Mengilap lembut kalau kena cahaya.", "It shines softly in the light."], tier: 1, cost: 0.95, feel: 77, makes: ["floor", "roof"], colors: soft },
  { id: "wood", name: ["Kayu Asli", "Real Wood"], says: ["Serat kayu di bawah pernis tebal.", "Real grain under a thick varnish."], tier: 1, cost: 1.2, feel: 81, makes: ["wheel", "dash", "door"], colors: timber },
  { id: "neon", name: ["LED Neon", "Neon LED"], says: ["Garis tebal di dasbor, pintu, dan kolong jok.", "Thick lines in the dash, the doors and under the seats."], tier: 1, cost: 1.05, feel: 80, makes: ["lamp"], colors: beams },
  { id: "nappa", name: ["Kulit Nappa", "Nappa Leather"], says: ["Kulit paling lembut, dijahit pola berlian.", "The softest leather, quilted in diamonds."], tier: 2, cost: 1.75, feel: 95, makes: ["seat", "wheel", "dash", "door", "full"], colors: ["cream", "black", "tan", "white", "red", "maroon", "orange", "blue"] },
  { id: "alcantara", name: ["Alcantara", "Alcantara"], says: ["Bahan mobil balap: ringan, halus, dan lengket di tangan.", "What race cars use: light, fine and grippy."], tier: 2, cost: 1.85, feel: 97, makes: ["seat", "wheel", "dash", "door", "roof", "full"], colors: ["black", "grey", "tan", "red", "maroon", "green", "blue", "purple"] },
  { id: "carbon", name: ["Serat Karbon", "Carbon Fiber"], says: ["Anyaman karbon di bawah lapisan bening.", "Woven carbon under a clear coat."], tier: 2, cost: 1.7, feel: 93, makes: ["wheel", "dash", "door"], colors: ["black", "red", "blue", "grey"] },
  { id: "wool", name: ["Karpet Wol", "Wool Carpet"], says: ["Tebal seperti di hotel.", "As deep as in a hotel."], tier: 2, cost: 1.65, feel: 94, makes: ["floor"], colors: ["cream", "black", "grey", "tan", "maroon", "blue"] },
  { id: "star", name: ["Lampu Bintang", "Starlight"], says: ["Ratusan titik cahaya di plafon, ditambah garis di dasbor dan pintu.", "Hundreds of points of light in the ceiling, plus lines in the dash and doors."], tier: 2, cost: 1.9, feel: 98, makes: ["lamp"], colors: beams },
  { id: "denim", name: ["Denim", "Denim"], says: ["Santai seperti celana jin, makin pudar makin keren.", "As easy as a pair of jeans, and better with age."], tier: 0, cost: 0.7, feel: 63, makes: ["seat", "door", "roof"], colors: ["blue", "black", "grey", "tan"] },
  { id: "batik", name: ["Kain Batik", "Batik Cloth"], says: ["Motif kawung, dibuat khusus untuk jok.", "The kawung pattern, made for car seats."], tier: 1, cost: 1.05, feel: 81, makes: ["seat", "door", "roof"], colors: ["tan", "maroon", "blue", "green", "purple", "black"] },
  { id: "songket", name: ["Tenun Songket", "Songket Weave"], says: ["Benang berkilau ditenun jadi berlian kecil.", "Shining thread, woven into little diamonds."], tier: 2, cost: 1.8, feel: 96, makes: ["seat", "door", "roof"], colors: ["maroon", "purple", "green", "blue", "black", "red"] },
];
export const materialOf = (id: MaterialId) => materials.find((m) => m.id === id)!;
export const makersOf = (part: PartId) => materials.filter((m) => m.makes.includes(part));
/** What the package puts in the places that this material is not made for, for each tier. */
const rest: Record<"floor" | "roof" | "lamp", MaterialId>[] = [{ floor: "rubber", roof: "fabric", lamp: "led" }, { floor: "velvet", roof: "suede", lamp: "neon" }, { floor: "wool", roof: "alcantara", lamp: "star" }];

/** The more stars you collect, the better the name. The steps are those of the audio shop. */
const names: Text[] = [["Tukang Jok", "Seat Fixer"], ["Penjahit Komplek", "Tailor of the Block"], ["Juragan Jok", "Seat Boss"], ["Perancang Kabin", "Cabin Designer"], ["Legenda Interior", "Interior Legend"]];
export const interiorRanks = audioRanks.map((r, i) => ({ ...r, name: names[i] }));
export const interiorRank = (stars: number) => interiorRanks.findLastIndex((r) => stars >= r.at);

export type Promo = { id: string; name: Text; says: Text; off: number; crowd: number; part?: PartId; material?: MaterialId };
const offers: Promo[] = [
  { id: "seat", name: ["Pekan Jok Baru", "New Seat Days"], says: ["Semua jok 15% lebih murah", "Every seat is 15% off"], off: 0.15, crowd: 2, part: "seat" },
  { id: "floor", name: ["Gratis Pasang Karpet", "Free Carpet Work"], says: ["Ongkos pasang karpet gratis, harganya turun 30%", "The work is free, so carpets are 30% off"], off: 0.3, crowd: 1, part: "floor" },
  { id: "lamp", name: ["Malam Ambient", "Ambient Nights"], says: ["Lampu ambient 20% lebih murah", "Ambient light is 20% off"], off: 0.2, crowd: 1, part: "lamp" },
  { id: "full", name: ["Kabin Serba Baru", "All-New Cabin"], says: ["Paket Full Interior 10% lebih murah", "The full package is 10% off"], off: 0.1, crowd: 1, part: "full" },
  { id: "wheel", name: ["Setir Naik Kelas", "A Better Wheel"], says: ["Setir 20% lebih murah", "Steering wheels are 20% off"], off: 0.2, crowd: 2, part: "wheel" },
];
const dayNo = (now: number) => { const d = new Date(now); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
/** What runs today, or nothing: on most weekends one material, on other days a matter of luck. */
export function promoOn(now: number): Promo | null {
  const n = dayNo(now), r = hash(`interior-promo:${n}`), weekend = [0, 6].includes(new Date(now).getDay());
  if (weekend) { if (r % 100 >= 65) return null; const m = materials[hash(`interior-material:${Math.floor((n + 3) / 7)}`) % materials.length]; return { id: "material", name: [`Promo Weekend ${m.name[0]}`, `${m.name[1]} Weekend`], says: [`Semua ${m.name[0]} 15% lebih murah`, `Everything in ${m.name[1].toLowerCase()} is 15% off`], off: 0.15, crowd: 2, material: m.id }; }
  return r % 100 < 38 ? offers[Math.floor(r / 100) % offers.length] : null;
}
const promoFits = (p: Promo | null, part: PartId, material: MaterialId) => !!p && (p.part ? p.part === part : p.material === material);

/** The same three places in the team as in the audio shop, with a trade of their own. */
export const crew: Record<RoleId, { name: Text; short: Text; says: Text }> = {
  tech: { name: ["Tukang interior", "Interior fitter"], short: ["Tukang", "Fitter"], says: ["Memasang semuanya. Makin jago, makin cepat dan makin rapi.", "Fits everything. The better, the faster and the neater."] },
  tuner: { name: ["Penjahit jok", "Upholsterer"], short: ["Penjahit", "Upholsterer"], says: ["Paling cepat untuk Jok dan Full Interior, dan bintangnya naik.", "The fastest with seats and full packages, and they get more stars."] },
  admin: { name: ["Kasir / Admin", "Cashier / Admin"], short: ["Kasir", "Cashier"], says: ["Menyapa pelanggan: antrean lebih panjang dan tip lebih besar.", "Greets everybody: a longer queue and bigger tips."] },
};
type Hand = Pick<Staff, "who" | "role" | "skill">;
const sews = (p: Pick<Hand, "role">, part: PartId) => p.role === "tuner" && (part === "seat" || part === "full");
const speedOf = (p: Hand, part: PartId) => (0.8 + 0.16 * (p.who ? p.skill : 0)) * (p.role === "tuner" ? (sews(p, part) ? 1.35 : 0.9) : 1);

/** What a job costs and brings. */
export function quote(w: Pick<InteriorShop, "stars">, model: string, part: PartId, material: MaterialId, by: Hand, now: number) {
  const x = partOf(part), m = materialOf(material), z = sizeOf(carSize(model)), promo = promoOn(now), off = promoFits(promo, part, material) ? promo!.off : 0, base = x.price * m.cost * (x.big ? 1 + (z.pay - 1) * 0.5 : 1), five = (n: number) => Math.round(n / 5) * 5;
  const full = five(base * interiorRanks[interiorRank(w.stars)].pay), price = five(full * (1 - off)), cost = five(base * INTERIOR.parts * (1 - off * 0.6)), kwh = Math.ceil(x.kwh * z.work), own = cost + Math.ceil(kwh * kwhPrice);
  // Your own car pays for the material and the power only, in coins or in gems.
  return { full, price, off, parts: cost, kwh, own, gems: inGems(own), ms: Math.round((x.min * z.work * 60) / speedOf(by, part)) * 1000, profit: price - cost };
}

export type Customer = { id: number; model: string; paint: string; part: PartId; /** What they can pay for. */ tier: Tier; /** The material they hope for. */ wish?: MaterialId; /** The color they ask for, see `tintFor`. */ luck: number; leaves: number };
export type Job = Omit<AudioJob, "item" | "brand"> & { part: PartId; material: MaterialId; color: ColorId };
export type InteriorShop = Shop<Job>;
/** One more than the seed of the audio shop, so that other people apply here. */
export const newInterior = (seed: number): InteriorShop => newShop(seed + 1);

/** How many customers wait when nobody is served. */
export function crowdAt(w: Pick<InteriorShop, "seed" | "stars" | "staff">, now: number) {
  const d = new Date(now), h = d.getHours(), weekend = d.getDay() === 0 || d.getDay() === 6, base = h < 7 ? 2 : h < 10 ? 3 : h < 16 ? 4 : h < 21 ? 5 : 3;
  return Math.max(2, Math.min(INTERIOR.queue, luckAt("interior", w.seed, now) + base + (weekend && h >= 9 && h < 21 ? 1 : 0) + interiorRanks[interiorRank(w.stars)].crowd + (promoOn(now)?.crowd ?? 0) + (hasAdmin(w) ? 1 : 0)));
}
const paints = ["#e8402c", "#1f7fd6", "#f7f9f9", "#262d34", "#ffc21f", "#b9c1c9", "#8a3fd6", "#12a3a8"];
const passing = [...allCars, ...gasCars].flatMap((c) => Array.from({ length: c.price < 12_000 ? 4 : c.price < 30_000 ? 3 : 1 }, () => c));
/** Who came in this minute, or nobody. One in every fifteen minutes always comes. */
export function comer(w: Pick<InteriorShop, "seed" | "stars" | "staff">, minute: number): Customer | null {
  const at = minute * MIN, r = random((w.seed % 1_000_000_007) + 70_001 + (minute % 9_999_991) * 127); r(); const luck = r(); if (minute % 15 && luck >= Math.max(0, crowdAt(w, at) - 3) / INTERIOR.wait) return null;
  const c = passing[Math.floor(r() * passing.length)], promo = promoOn(at), pull = r() < 0.35, q = r() * 100; let sum = 0; const part = pull && promo?.part ? partOf(promo.part) : parts.find((x) => q < (sum += x.share)) ?? parts[0];
  const rich = c.price > 30_000 ? 0.3 : c.price > 12_000 ? 0.1 : 0, k = r() + rich, tier: Tier = k < 0.4 ? 0 : k < 0.78 ? 1 : 2, able = makersOf(part.id).filter((m) => m.tier === tier), hope = r();
  const wish = pull && promo?.material && materialOf(promo.material).makes.includes(part.id) ? materialOf(promo.material) : hope < 0.45 ? able[Math.floor(r() * able.length)] : undefined;
  return { id: minute, model: c.id, paint: r() < 0.5 ? c.paint : paints[Math.floor(r() * paints.length)], part: part.id, tier: wish ? wish.tier : tier, ...(wish && { wish: wish.id }), luck: Math.floor(r() * 1000), leaves: (minute + INTERIOR.wait) * MIN };
}
/** Everybody who waits now, the longest waiting first. */
export function queueOf(w: Pick<InteriorShop, "seed" | "stars" | "staff" | "served">, now: number): Customer[] {
  const minute = Math.floor(now / MIN), out: Customer[] = [];
  for (let m = minute - INTERIOR.wait + 1; m <= minute && out.length < INTERIOR.queue; m++) { const c = w.served.includes(m) ? null : comer(w, m); if (c) out.push(c); }
  return out;
}
/** The materials it can be made of and that this customer can pay for. */
export const canFit = (c: Pick<Customer, "part" | "tier">) => makersOf(c.part).filter((m) => m.tier <= c.tier);
/** The color this customer picks from the ones a material comes in. */
export const tintFor = (c: Pick<Customer, "luck">, material: MaterialId) => { const list = materialOf(material).colors; return list[c.luck % list.length]; };
/** How happy they will be, from 1 to 5: the tier they came for, the material they like, and a skilled hand. */
export function starsFor(c: Pick<Customer, "part" | "tier" | "wish">, material: MaterialId, by: Hand) {
  const less = c.tier - materialOf(material).tier, n = 3 + (less ? -less : 0.8) + (c.wish === material ? 0.8 : c.wish ? -0.4 : 0) + (by.skill - 3) * 0.3 + (sews(by, c.part) ? 0.5 : 0);
  return Math.min(5, Math.max(1, Math.round(n)));
}

// The player's own cars.
/** What a car is done up with: the material and its color, for every place that is not as it left the factory. */
export type CarInterior = Partial<Record<Place, [MaterialId, ColorId]>>;
/** What a job puts in: for the package also the places its own material is not made for. Those come in the same color when they can. */
export function piecesOf(part: PartId, material: MaterialId, color: ColorId): CarInterior {
  if (part !== "full") return { [part]: [material, color] };
  const m = materialOf(material), extra = rest[m.tier]; return Object.fromEntries(places.map((k) => { const id = m.makes.includes(k) ? material : extra[k as "floor"], list = materialOf(id).colors; return [k, [id, list.includes(color) ? color : list[0]]]; }));
}
export const withPart = (a: CarInterior | undefined, part: PartId, material: MaterialId, color: ColorId): CarInterior => ({ ...a, ...piecesOf(part, material, color) });
export const hasPart = (a: CarInterior | undefined, part: PartId, material: MaterialId, color: ColorId) => Object.entries(piecesOf(part, material, color)).every(([k, [m, c]]) => a?.[k as Place]?.[0] === m && a[k as Place]![1] === c);
const inside = (a: CarInterior | undefined) => Object.entries(a ?? {}) as [Place, [MaterialId, ColorId]][];
/** How nice a cabin is, from 0 to 100. The factory gives it 10. */
export const comfortOf = (a: CarInterior | undefined) => Math.round(Math.max(10, Math.min(100, inside(a).reduce((n, [k, [m]]) => n + (partOf(k).plush * materialOf(m).feel) / 97, 0))));
export const comfortName = (n: number): Text => (n <= 10 ? ["Bawaan pabrik", "Factory standard"] : n < 30 ? ["Mulai nyaman", "Getting cosy"] : n < 55 ? ["Nyaman", "Comfortable"] : n < 75 ? ["Mewah", "Luxurious"] : n < 92 ? ["Kelas sultan", "Fit for a sultan"] : ["Istana berjalan", "A palace on wheels"]);
/** What the materials in a car cost once, for its value. */
export const interiorWorth = (a: CarInterior | undefined) => inside(a).reduce((n, [k, [m]]) => n + Math.round(partOf(k).price * materialOf(m).cost * INTERIOR.parts * 0.8), 0);
/** Parts in a material of the top tier, for the luxury tax. */
export const topPieces = (a: CarInterior | undefined) => inside(a).filter(([, [m]]) => materialOf(m).tier === 2).length;
const ofColor = (m: unknown, c: unknown) => materials.some((x) => x.id === m && x.colors.includes(c as ColorId));
export const isCarInterior = (x: unknown): x is CarInterior => !!x && typeof x === "object" && !Array.isArray(x) && Object.entries(x).every(([k, v]) => places.includes(k as Place) && Array.isArray(v) && v.length === 2 && ofColor(v[0], v[1]) && materialOf(v[0]).makes.includes(k as Place));

/** The red dot on the map. */
export const interiorCalls = (s: Pick<State, "interior">, now: number) => { const w = s.interior; return (!w.done && !w.jobs.length) || doneJobs(w, now).length > 0 || unpaid(booksNow(w, now)).length > 0; };
export type InteriorResult = { jobs: Job[]; pay: number; tips: number; parts: number; stars: number; profit: number; /** The new rank. */ rank?: number };
export const isInterior = (x: unknown): x is InteriorShop => isShop<Job>(x, (j) => parts.some((p) => p.id === j.part) && ofColor(j.material, j.color) && materialOf(j.material).makes.includes(j.part));
