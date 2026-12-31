// The shop corner that every business has: goods and packages on a shelf, and three small jobs a day.
// You buy the goods in boxes, they sell by themselves while you are away, and the money waits in the till. When something is sold follows from the clock alone, so it does not matter how often you look.
import { hash } from "./ev.ts";
import type { State } from "./engine.ts";
import { dayNumber } from "./kopdar.ts";
import { bizOf, shopIds, type ShopId } from "./names.ts";
import { kindOf } from "./biz.ts";

type Text = readonly [string, string];
const MIN = 60_000, HOUR = 60 * MIN;
export const KIOSK = { /** How many fit on the shelf, and how many come in a box. */ shelf: 30, box: 10, /** The favorite of the day pays this much more. */ hot: 0.5, /** After a job people talk about you: more for everything, for a while. */ buzz: 0.25, buzzFor: 2 * HOUR, /** How much must be sold before the packages come. */ open: [0, 0, 0, 0, 40, 120], bizOpen: [0, 0, 20, 60] } as const;
/** `art` and `tint` say what the picture looks like, see scripts/goods. `cost` is for one piece. */
export type Good = { id: string; art: string; tint: string; name: Text; cost: number; price: number; /** A package instead of a thing. */ deal?: true };
export type Chore = { id: string; name: Text; min: number };
export type Corner = { goods: Good[]; chores: Chore[] };
const g = (id: string, art: string, tint: string, idn: string, en: string, cost: number, price: number, deal?: true): Good => ({ id, art, tint, name: [idn, en], cost, price, ...(deal && { deal }) });
const c = (id: string, idn: string, en: string, min: number): Chore => ({ id, name: [idn, en], min });
/** Saves hold the ids, so only add at the end. */
export const corners: Record<ShopId, Corner> = {
  taxi: { goods: [g("water", "bottle", "#6fc7f2", "Air mineral dingin", "Cold water", 4, 9), g("candy", "jar", "#ff6f91", "Permen penumpang", "Candy for the ride", 5, 11), g("charger", "cable", "#ffffff", "Kabel cas HP", "Phone cable", 16, 30), g("neck", "pillow", "#7a5cd6", "Bantal leher", "Neck pillow", 24, 42), g("airport", "ticket", "#2fa85a", "Paket antar bandara", "Airport package", 45, 80, true), g("city", "ticket", "#ff8a1f", "Paket keliling kota 3 jam", "Three-hour city tour", 60, 108, true)],
    chores: [c("vacuum", "Vakum jok dan karpet", "Vacuum seats and mats", 5), c("app", "Balas ulasan penumpang", "Answer the reviews", 10), c("route", "Hafalkan jalan baru", "Learn a new road", 20)] },
  travel: { goods: [g("snack", "bag", "#ff8a1f", "Snack box perjalanan", "Travel snack box", 9, 18), g("coffee", "cup", "#8a4a2a", "Kopi susu gula aren", "Palm sugar coffee", 7, 15), g("blanket", "towel", "#2f7fe0", "Selimut travel", "Travel blanket", 22, 40), g("brownies", "cake", "#5a3420", "Brownies oleh-oleh", "Brownies to take home", 18, 34), g("lembang", "ticket", "#3f9a35", "Paket wisata Lembang", "Lembang day tour", 70, 125, true), g("family", "ticket", "#e8402c", "Paket keluarga sekali jalan", "Family package", 90, 158, true)],
    chores: [c("board", "Tulis jadwal berangkat", "Write the timetable", 5), c("bags", "Tata koper di bagasi", "Load the suitcases", 10), c("aircon", "Cek AC dan sabuk", "Check AC and belts", 25)] },
  tow: { goods: [g("strap", "rope", "#ffb31f", "Tali derek", "Tow rope", 18, 34), g("triangle", "triangle", "#e8402c", "Segitiga pengaman", "Warning triangle", 14, 27), g("jump", "cable", "#e8402c", "Kabel jumper aki", "Jumper cables", 26, 46), g("tireplug", "kit", "#1f8be0", "Kit tambal ban", "Tire repair kit", 20, 37), g("member", "ticket", "#1f8be0", "Kartu anggota derek", "Tow membership", 55, 98, true), g("night", "ticket", "#5b3fb8", "Paket siaga malam", "Night stand-by package", 75, 132, true)],
    chores: [c("grease", "Lumasi kait dan winch", "Grease hook and winch", 8), c("lights", "Cek lampu rotator", "Check the beacon", 5), c("patrol", "Patroli jalan rawan mogok", "Patrol the breakdown roads", 30)] },
  hospital: { goods: [g("mask", "mask", "#8fd0ee", "Masker medis", "Medical masks", 5, 11), g("vitamin", "jar", "#ff8a1f", "Vitamin C", "Vitamin C", 12, 23), g("firstaid", "kit", "#ffffff", "Kotak P3K", "First aid kit", 28, 50), g("fruit", "basket", "#e8402c", "Parsel buah", "Fruit basket", 35, 62), g("checkup", "ticket", "#2f9be0", "Paket cek kesehatan", "Health check package", 80, 140, true), g("homecare", "ticket", "#2fa85a", "Paket perawat ke rumah", "Nurse at home package", 100, 175, true)],
    chores: [c("steril", "Sterilkan kabin ambulans", "Clean the ambulance cabin", 10), c("oxygen", "Isi tabung oksigen", "Fill the oxygen bottles", 15), c("drill", "Latihan pertolongan pertama", "First aid practice", 30)] },
  truck: { goods: [g("carton", "box", "#c98f55", "Kardus pindahan", "Moving boxes", 6, 13), g("tarp", "towel", "#1f6fc4", "Terpal bak", "Truck tarp", 24, 43), g("ropes", "rope", "#e8b26a", "Tambang muatan", "Cargo rope", 15, 28), g("coffee", "cup", "#26333f", "Kopi sopir", "Driver's coffee", 5, 11), g("move", "ticket", "#ff8a1f", "Paket pindahan kos", "Student moving package", 85, 150, true), g("daily", "ticket", "#2fa85a", "Paket kirim harian toko", "Daily shop delivery", 110, 190, true)],
    chores: [c("weigh", "Timbang dan catat muatan", "Weigh and log the cargo", 8), c("tires", "Cek tekanan ban", "Check tire pressure", 12), c("forklift", "Rapikan gudang", "Tidy the warehouse", 30)] },
  angkot: { goods: [g("cracker", "bag", "#ffd23f", "Kerupuk dan cilok", "Crackers and cilok", 4, 9), g("tea", "cup", "#c9693f", "Es teh plastik", "Iced tea to go", 3, 7), g("toy", "toycar", "#2f9be0", "Miniatur angkot", "Toy angkot", 26, 47), g("shirt", "tee", "#3f9a35", "Kaus “Kiri, Bang!”", "“Stop here!” T-shirt", 30, 54), g("school", "ticket", "#ffb31f", "Langganan antar sekolah", "School run pass", 50, 90, true), g("week", "ticket", "#1f8be0", "Kartu trayek mingguan", "Weekly route pass", 65, 115, true)],
    chores: [c("chrome", "Lap krom dan kaca", "Polish chrome and glass", 5), c("music", "Pilih lagu trayek", "Pick the songs of the route", 10), c("stop", "Cat ulang papan trayek", "Repaint the route board", 25)] },
  bus: { goods: [g("rice", "bento", "#e8402c", "Nasi kotak perjalanan", "Boxed meal", 12, 24), g("pillow", "pillow", "#2f7fe0", "Bantal dan selimut bus", "Coach pillow", 20, 37), g("mini", "toycar", "#e8402c", "Miniatur bus", "Toy coach", 38, 68), g("horn", "horn", "#ffc823", "Gantungan telolet", "Telolet keyring", 14, 27), g("vip", "ticket", "#5b3fb8", "Naik kelas ke kursi VIP", "VIP seat upgrade", 95, 165, true), g("tour", "ticket", "#2fa85a", "Paket sewa rombongan", "Group charter package", 140, 240, true)],
    chores: [c("clean", "Bersihkan kabin dan toilet", "Clean cabin and restroom", 10), c("platform", "Umumkan jadwal peron", "Announce the platforms", 8), c("sound", "Setel klakson telolet", "Tune the telolet horn", 20)] },
  wash: { goods: [g("shampoo", "bottle", "#ff4f86", "Sampo mobil", "Car shampoo", 14, 27), g("wax", "can", "#ffc823", "Wax pengilap", "Shine wax", 24, 43), g("fresh", "tree", "#3f9a35", "Pewangi pinus", "Pine air freshener", 7, 15), g("cloth", "towel", "#2fb8e8", "Lap mikrofiber", "Microfiber cloth", 9, 18), g("member", "ticket", "#ff4f86", "Kartu cuci 10 kali", "Ten-wash card", 85, 150, true), g("family", "ticket", "#1f8be0", "Paket cuci sekeluarga", "Family wash package", 60, 108, true)],
    chores: [c("filter", "Bersihkan saringan air", "Clean the water filter", 8), c("duck", "Gosok bebek raksasa", "Scrub the giant duck", 12), c("leaflet", "Bagikan voucher cuci", "Hand out wash vouchers", 25)] },
  audio: { goods: [g("cable", "cable", "#e8402c", "Kabel RCA", "RCA cable", 15, 29), g("fuse", "box", "#ffb31f", "Kotak sekring", "Fuse box", 10, 20), g("usb", "remote", "#26333f", "USB lagu lawas", "USB stick of oldies", 18, 34), g("mini", "speaker", "#7a5cd6", "Speaker mini Bluetooth", "Mini Bluetooth speaker", 40, 70), g("tune", "ticket", "#7a5cd6", "Paket setel suara", "Sound tuning package", 75, 132, true), g("camera", "ticket", "#1f8be0", "Paket kamera parkir", "Parking camera package", 120, 208, true)],
    chores: [c("demo", "Putar lagu demo", "Play the demo song", 5), c("coil", "Gulung kabel bengkel", "Coil the workshop cables", 10), c("contest", "Latihan kontes audio", "Practice for the contest", 30)] },
  interior: { goods: [g("cushion", "pillow", "#a62b40", "Bantal jok", "Seat cushion", 22, 40), g("polish", "spray", "#8a4a2a", "Semir kulit", "Leather polish", 16, 31), g("mat", "towel", "#3d4852", "Karpet karet", "Rubber mat", 20, 37), g("cover", "bag", "#e0b27a", "Sarung setir", "Wheel cover", 18, 34), g("scent", "ticket", "#a62b40", "Paket kabin wangi", "Fresh cabin package", 55, 98, true), g("kids", "ticket", "#ff8a1f", "Paket kursi anak", "Child seat package", 95, 165, true)],
    chores: [c("needle", "Ganti jarum mesin jahit", "Change the sewing needle", 5), c("swatch", "Susun contoh warna", "Sort the color samples", 12), c("sketch", "Gambar desain kabin", "Sketch a cabin design", 25)] },
  ac: { goods: [g("filter", "filter", "#8fd0ee", "Filter kabin", "Cabin filter", 14, 27), g("spray", "spray", "#1fb8a8", "Semprotan antibau", "Odor spray", 12, 23), g("fan", "fan", "#1467c8", "Kipas dasbor", "Dashboard fan", 26, 47), g("shade", "towel", "#c7d2dc", "Pelindung kaca depan", "Windshield shade", 18, 34), g("cool", "ticket", "#1467c8", "Paket adem setahun", "A cool year package", 110, 190, true), g("fog", "ticket", "#1fb8a8", "Paket fogging kabin", "Cabin fogging package", 65, 115, true)],
    chores: [c("gauge", "Kalibrasi manometer", "Calibrate the gauges", 8), c("recycle", "Daur ulang freon bekas", "Recycle old refrigerant", 20), c("coil", "Semprot unit AC toko", "Rinse the shop's own AC", 12)] },
  cinema: { goods: [g("soda", "cup", "#e8402c", "Soda dingin", "Cold soda", 6, 13), g("nachos", "bag", "#ffb31f", "Nachos keju", "Cheese nachos", 10, 20), g("glasses", "shades", "#26333f", "Kacamata 3D", "3D glasses", 12, 23), g("poster", "poster", "#5b3fb8", "Poster film", "Film poster", 15, 29), g("date", "ticket", "#ff6f91", "Paket malam mingguan", "Date night package", 60, 108, true), g("birthday", "ticket", "#ffc823", "Paket ulang tahun", "Birthday package", 110, 190, true)],
    chores: [c("screen", "Lap layar raksasa", "Wipe the giant screen", 10), c("reel", "Cek proyektor", "Check the projector", 8), c("trailer", "Gunting cuplikan film", "Cut a film trailer", 25)] },
  "biz:wash": { goods: [g("sponge", "sponge", "#ffd23f", "Spons cuci", "Wash sponge", 3, 7), g("soap", "bottle", "#2fb8e8", "Sabun busa", "Foam soap", 6, 13), g("fresh", "tree", "#ff8a1f", "Pewangi jeruk", "Orange freshener", 7, 15), g("polish", "ticket", "#1f6fc4", "Paket poles bodi", "Body polish package", 30, 55, true)],
    chores: [c("brush", "Ganti bulu sikat", "Change the brushes", 5), c("drain", "Bersihkan saluran", "Clear the drain", 10), c("foam", "Campur busa warna-warni", "Mix colorful foam", 15)] },
  "biz:bakso": { goods: [g("bakso", "bowl", "#c98a55", "Bakso urat", "Beef tendon meatballs", 6, 13), g("mie", "bowl", "#ffc823", "Mi ayam", "Chicken noodles", 6, 13), g("esteh", "cup", "#c9693f", "Es teh manis", "Sweet iced tea", 3, 7), g("jumbo", "bowl", "#e8402c", "Paket bakso beranak", "Giant meatball set", 14, 27, true)],
    chores: [c("broth", "Aduk kuah kaldu", "Stir the broth", 5), c("sambal", "Ulek sambal", "Grind the sambal", 8), c("cart", "Keliling dengan gerobak", "Go around with the cart", 20)] },
  "biz:fuel": { goods: [g("oil", "jerry", "#ffb31f", "Oli mesin", "Engine oil", 18, 34), g("wiper", "spray", "#1f8be0", "Cairan wiper", "Washer fluid", 7, 15), g("roti", "bread", "#e0a050", "Roti dan kopi", "Bread and coffee", 8, 16), g("nitro", "ticket", "#2fa85a", "Paket isi nitrogen", "Nitrogen package", 24, 44, true)],
    chores: [c("pump", "Lap mesin pompa", "Wipe the pumps", 5), c("tank", "Ukur isi tangki", "Measure the tank", 10), c("restroom", "Rapikan musala dan toilet", "Tidy prayer room and restroom", 15)] },
  "biz:mart": { goods: [g("noodle", "noodle", "#e8402c", "Mi instan", "Instant noodles", 4, 9), g("milk", "carton", "#8fd0ee", "Susu kotak", "Milk carton", 6, 13), g("umbrella", "umbrella", "#7a5cd6", "Payung lipat", "Umbrella", 20, 37), g("basket", "basket", "#2fa85a", "Paket sembako", "Grocery package", 38, 68, true)],
    chores: [c("shelf", "Tata rak depan", "Arrange the front shelf", 5), c("count", "Hitung stok gudang", "Count the stock", 12), c("promo", "Tempel label diskon", "Put up the sale tags", 8)] },
  "biz:tire": { goods: [g("used", "tire", "#3d4852", "Ban motor", "Motorcycle tire", 24, 43), g("valve", "box", "#c7d2dc", "Tutup pentil warna", "Colored valve caps", 5, 11), g("foam", "spray", "#26333f", "Semir ban", "Tire shine", 10, 20), g("balance", "ticket", "#ff8a1f", "Paket spooring balancing", "Alignment package", 40, 71, true)],
    chores: [c("pile", "Susun menara ban", "Stack the tire tower", 6), c("jack", "Cek dongkrak", "Check the jacks", 10), c("race", "Adu cepat ganti ban", "Tire change contest", 15)] },
  "biz:bakery": { goods: [g("choco", "bread", "#8a4a2a", "Roti cokelat", "Chocolate bread", 6, 13), g("donut", "donut", "#ff8fb0", "Donat gembul", "Chubby donut", 6, 13), g("cake", "cake", "#ffc6da", "Kue ulang tahun", "Birthday cake", 34, 61), g("hampers", "basket", "#c9693f", "Hampers kue kering", "Cookie hamper", 45, 80, true)],
    chores: [c("dough", "Uleni adonan pagi", "Knead the morning dough", 8), c("oven", "Panaskan oven batu", "Heat the stone oven", 12), c("taste", "Bagikan roti cicip", "Hand out tasters", 6)] },
  "biz:drive": { goods: [g("popcorn", "popcorn", "#e8402c", "Popcorn karamel", "Caramel popcorn", 9, 18), g("soda", "cup", "#5b3fb8", "Es soda warna", "Colorful soda", 7, 15), g("plush", "plush", "#c98a55", "Boneka tokoh film", "Film plush toy", 32, 57), g("season", "ticket", "#5b3fb8", "Tiket terusan bulanan", "Monthly pass", 60, 106, true)],
    chores: [c("bulbs", "Ganti lampu papan nama", "Change the sign bulbs", 8), c("rope", "Pasang tali antrean", "Set up the queue ropes", 5), c("premiere", "Siapkan karpet merah", "Roll out the red carpet", 20)] },
  "biz:kart": { goods: [g("helmet", "helmet", "#e8402c", "Helm balap anak", "Kids' racing helmet", 36, 64), g("gloves", "gloves", "#1f6fc4", "Sarung tangan balap", "Racing gloves", 20, 37), g("medal", "medal", "#ffc823", "Medali juara", "Winner's medal", 16, 31), g("party", "ticket", "#ff8a1f", "Paket pesta gokart", "Kart party package", 90, 157, true)],
    chores: [c("cone", "Tata kerucut lintasan", "Set out the cones", 6), c("kart", "Servis gokart nomor 7", "Service kart number 7", 15), c("time", "Umumkan rekor lap", "Announce the lap record", 8)] },
  "biz:hotel": { goods: [g("breakfast", "bento", "#ffb31f", "Sarapan ke kamar", "Breakfast in bed", 24, 43), g("robe", "towel", "#ffffff", "Handuk dan jubah", "Towel and robe", 38, 68), g("postcard", "poster", "#2f9be0", "Kartu pos kota", "City postcards", 9, 18), g("honeymoon", "ticket", "#ff6f91", "Paket bulan madu", "Honeymoon package", 150, 258, true)],
    chores: [c("lobby", "Ganti bunga lobi", "Fresh lobby flowers", 6), c("pool", "Bersihkan kolam renang", "Clean the pool", 15), c("vip", "Sambut tamu penting", "Welcome a VIP", 20)] },
  "biz:museum": { goods: [g("model", "toycar", "#c8202a", "Miniatur mobil klasik", "Classic model car", 45, 79), g("book", "book", "#1f6fc4", "Buku sejarah mobil", "Car history book", 32, 57), g("mug", "mug", "#ffffff", "Mug museum", "Museum mug", 20, 37), g("guide", "ticket", "#8a4a00", "Paket tur berpemandu", "Guided tour package", 160, 275, true)],
    chores: [c("dust", "Kemoceng koleksi", "Dust the collection", 8), c("label", "Tulis label pameran", "Write exhibit labels", 12), c("school", "Pandu rombongan sekolah", "Guide a school class", 25)] },
};
export const cornerOf = (id: ShopId) => corners[id];
/** All goods in one row, in the order of the picture. */
export const allGoods = shopIds.flatMap((shop) => corners[shop].goods.map((good) => ({ shop, good })));
/** What one kind of goods brings in an hour, before anything extra. */
export const rateOf = (id: ShopId) => { const b = bizOf(id); return b ? 12 + kindOf(b).level : id === "cinema" ? 25 : 30; };
/** How long until the next one is sold. */
export const gapOf = (id: ShopId, x: Good) => Math.round(((x.price - x.cost) * 60) / rateOf(id)) * MIN;
export const opensAt = (id: ShopId, i: number) => (bizOf(id) ? KIOSK.bizOpen : KIOSK.open)[i];
/** What everybody wants today. */
export const hotOf = (id: ShopId, now: number) => { const list = corners[id].goods; return list[hash(`hot:${id}:${dayNumber(now)}`) % list.length].id; };
export const chorePay = (id: ShopId, x: Chore) => ({ coins: Math.round((rateOf(id) * (1 + x.min / 8)) / 5) * 5, xp: 3 + Math.round(x.min / 5) });

/** `at` is when the last one was sold, or when the shelf was filled. `buzz` is until when people talk about you. */
export type Shelf = { stock: Record<string, number>; at: Record<string, number>; till: number; sold: number; day: number; done: string[]; job: { id: string; end: number } | null; buzz: [number, number] };
export type Kiosk = Partial<Record<ShopId, Shelf>>;
export const newShelf = (): Shelf => ({ stock: {}, at: {}, till: 0, sold: 0, day: 0, done: [], job: null, buzz: [0, 0] });
export const priceAt = (id: ShopId, x: Good, s: Pick<Shelf, "buzz">, at: number) => Math.round(x.price * (1 + (hotOf(id, at) === x.id ? KIOSK.hot : 0) + (at >= s.buzz[0] && at < s.buzz[1] ? KIOSK.buzz : 0)));
/** Writes down everything that was sold until now. */
export function settleShelf(id: ShopId, s: Shelf, now: number) {
  for (const x of corners[id].goods) { let n = s.stock[x.id] ?? 0; if (!n) continue; const gap = gapOf(id, x); if (s.at[x.id] > now) s.at[x.id] = now;
    while (n > 0 && s.at[x.id] + gap <= now) { s.at[x.id] += gap; s.till += priceAt(id, x, s, s.at[x.id]); s.sold++; n--; } s.stock[x.id] = n; }
}
/** The corner as it is at this moment. */
export function shelfNow(s: Pick<State, "kiosk">, id: ShopId, now: number): Shelf { const x = s.kiosk?.[id] ? structuredClone(s.kiosk[id]!) : newShelf(); settleShelf(id, x, now); return x; }
/** The jobs that are done today, without looking at yesterday. */
export const doneToday = (x: Shelf, now: number) => (x.day === dayNumber(now) ? x.done : []);
/** Boxes that fit on the shelf of every kind that is open, and what they cost. */
export function refill(id: ShopId, x: Shelf) { return corners[id].goods.flatMap((good, i) => { const boxes = x.sold >= opensAt(id, i) ? Math.floor((KIOSK.shelf - (x.stock[good.id] ?? 0)) / KIOSK.box) : 0; return boxes > 0 ? [{ good, boxes, cost: boxes * KIOSK.box * good.cost }] : []; }); }
/** Worth a visit: money to take, or a job that is done. */
export const cornerCalls = (s: Pick<State, "kiosk">, id: ShopId, now: number) => { const x = shelfNow(s, id, now); return x.till >= 100 || (!!x.job && now >= x.job.end); };
export function isKiosk(k: unknown): k is Kiosk {
  const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0, rec = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
  return rec(k) && Object.entries(k).every(([id, v]) => { if (!shopIds.includes(id as ShopId) || !rec(v)) return false; const x = v as unknown as Shelf, { goods, chores } = corners[id as ShopId];
    return rec(x.stock) && rec(x.at) && Object.entries(x.stock).every(([y, n]) => goods.some((q) => q.id === y) && whole(n) && n <= KIOSK.shelf && Number.isFinite(x.at[y])) && Object.keys(x.at).every((y) => y in x.stock) && [x.till, x.sold, x.day].every(whole) && x.till <= x.sold * 1000 && Array.isArray(x.done) && x.done.every((y) => chores.some((q) => q.id === y)) && new Set(x.done).size === x.done.length && (x.job === null || (rec(x.job) && chores.some((q) => q.id === x.job!.id) && Number.isFinite(x.job.end))) && Array.isArray(x.buzz) && x.buzz.length === 2 && x.buzz.every(Number.isFinite); });
}
/** How many pictures stand side by side on the sheet. */
export const SHEET = 12;
