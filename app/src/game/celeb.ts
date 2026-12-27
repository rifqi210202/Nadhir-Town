// Special guests: famous people who visit your business town and want to be driven in one of your cars. All of them are made up.
// Who comes and what they ask for follows from a number that belongs to the player, so only the number is saved.
// Whatever a guest asks for can be done with a car that is on sale at your level, and the extras only take paint or parts.
import { BIZ, kinds, levelOf, townCalls, type BizId } from "./biz.ts";
import { carFacts } from "./car-facts.ts";
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import type { Seen } from "./people.ts";
import { random } from "./race.ts";
import { dirtLevel } from "./wash.ts";

type Text = readonly [string, string];
const MIN = 60_000, DAY = 86_400_000;
/** `next` is the wait after a ride, `away` after a no. `perDay` rides, then nobody comes until tomorrow. `gemEvery`: one guest in so many brings a gem for a perfect ride. */
export const CELEB = { next: 40 * MIN, away: 10 * MIN, perDay: 5, fuel: 2, coins: 600, perLevel: 0.08, stars: [1, 1.4, 1.8], xp: [30, 45, 60], home: 0.25, gemEvery: 2 };

const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
export type Celeb = { id: string; name: string; job: Text; /** The business they like best. There they pay more. */ home: BizId; look: cat.Look; /** Where they have to be, and the word over that door. */ to: Text; word: Text; hello: Text; /** After a plain ride, and after a perfect one. */ thanks: Text; wow: Text };
/** Add at the end: the book in a save goes by id. */
export const celebs: Celeb[] = [
  { id: "raka", name: "Raka Volta", job: ["Penyanyi rok", "Rock singer"], home: "drive", look: look({ hair: "spiky", hairColor: "#c8452a", face: "grin", top: "leather", bottom: "black", shoes: "hightops", glasses: "shades" }), to: ["panggung konser", "the concert"], word: ["KONSER", "CONCERT"], hello: ["Gitarku sudah di panggung, akunya belum!", "My guitar is on stage. I am not!"], thanks: ["Pas sekali! Lagu pertama untukmu.", "Just in time! The first song is for you."], wow: ["Mobilmu lebih heboh dari konserku!", "Your car puts on a better show than I do!"] },
  { id: "melati", name: "Chef Melati", job: ["Koki acara TV", "TV chef"], home: "bakso", look: look({ skin: "#eebb8a", hair: "pony", face: "smile", top: "stripe", bottom: "black", hat: "beanie" }), to: ["lomba masak", "the cook-off"], word: ["MASAK", "COOK-OFF"], hello: ["Sausku masih hangat. Tolong jangan ada yang tumpah.", "My sauce is still warm. Please don't spill it."], thanks: ["Tidak tumpah setetes pun. Terima kasih!", "Not a drop was spilled. Thank you!"], wow: ["Perjalanan yang lezat! Bumbunya pas semua.", "A delicious ride! Seasoned just right."] },
  { id: "kumis", name: "Profesor Kumis", job: ["Penemu", "Inventor"], home: "fuel", look: look({ skin: "#d9995f", hair: "curly", hairColor: "#aab4bd", beard: "mustache", face: "grin", top: "montir", bottom: "cargo", shoes: "boots", glasses: "round" }), to: ["pameran penemuan", "the inventors' fair"], word: ["PENEMUAN", "INVENTIONS"], hello: ["Mobil terbangku mogok lagi. Boleh menumpang?", "My flying car broke down again. May I ride with you?"], thanks: ["Tiba dengan selamat. Itu sudah rekor bagiku.", "I arrived in one piece. That is a record for me."], wow: ["Luar biasa! Aku harus mencatat semuanya.", "Remarkable! I have to write all of this down."] },
  { id: "anjani", name: "Putri Anjani", job: ["Putri negeri jauh", "Princess from far away"], home: "hotel", look: look({ skin: "#d9995f", hair: "long", face: "lash", top: "batik", bottom: "sarong", shoes: "sandals", hat: "crown" }), to: ["pesta istana", "the palace ball"], word: ["ISTANA", "PALACE"], hello: ["Kereta kudaku belum punya sabuk pengaman.", "My carriage has no seat belts yet."], thanks: ["Jauh lebih empuk daripada kereta kuda.", "So much softer than a carriage."], wow: ["Mulai hari ini kamu sopir kerajaan!", "From today on you are the royal driver!"] },
  { id: "samudra", name: "Kapten Samudra", job: ["Pelaut keliling dunia", "Sailor of the seven seas"], home: "mart", look: look({ skin: "#b5763f", hair: "short", hairColor: "#aab4bd", beard: "full", face: "calm", top: "stripe", bottom: "jeans", shoes: "boots", hat: "beanie" }), to: ["pelabuhan", "the harbor"], word: ["PELABUHAN", "HARBOR"], hello: ["Kapalku berangkat sebentar lagi, dengan atau tanpa aku.", "My ship is about to leave, with or without me."], thanks: ["Kapalnya masih ada! Lancar, Nak.", "The ship is still here! Smooth sailing, kid."], wow: ["Kalau mobilmu bisa berenang, kubeli sekarang!", "If your car could swim, I would buy it right now!"] },
  { id: "dinda", name: "Dinda Kinclong", job: ["Bintang iklan sabun", "Star of soap commercials"], home: "wash", look: look({ skin: "#f8d3ae", hair: "bob", hairColor: "#f0c04c", face: "wink", top: "hoodie", bottom: "shorts", shoes: "sneakers" }), to: ["lokasi syuting", "the film shoot"], word: ["SYUTING", "FILMING"], hello: ["Aku harus tiba dalam keadaan berkilau!", "I have to arrive all shiny!"], thanks: ["Sampai! Rambutku juga masih rapi.", "We made it! And my hair is still perfect."], wow: ["Kilau mobilmu masuk iklan berikutnya!", "That shine goes into my next commercial!"] },
  { id: "bima", name: "Bima Tikungan", job: ["Juara balap", "Racing champion"], home: "tire", look: look({ hair: "buzz", face: "calm", top: "racesuit", bottom: "racepants", shoes: "raceshoes", glasses: "aviator" }), to: ["sirkuit", "the race track"], word: ["SIRKUIT", "RACEWAY"], hello: ["Mobil balapku tidak boleh lewat jalan biasa. Kamu yang menyetir.", "My race car is not allowed on this road. You drive."], thanks: ["Remnya halus. Aku memperhatikan, lho.", "Smooth braking. I do notice."], wow: ["Kapan-kapan kamu yang jadi juara.", "One day you will be the champion."] },
  { id: "oma", name: "Oma Viral", job: ["Nenek dengan sejuta penggemar", "Grandma with a million fans"], home: "bakery", look: look({ skin: "#eebb8a", hair: "bob", hairColor: "#aab4bd", face: "wink", top: "flannel", bottom: "sarong", shoes: "hightops", hat: "headphones", glasses: "round" }), to: ["jumpa penggemar", "the fan meeting"], word: ["JUMPA FANS", "FAN MEET"], hello: ["Oma mau siaran langsung dari kursi depan, ya.", "Grandma is going live from the front seat, dear."], thanks: ["Sejuta orang melihat kamu menyetir. Bagus!", "A million people watched you drive. Well done!"], wow: ["Penggemar Oma minta kamu terus yang menyetir!", "My fans want you to drive me every time!"] },
  { id: "tirta", name: "Astronaut Tirta", job: ["Penjelajah luar angkasa", "Space explorer"], home: "kart", look: look({ skin: "#8a5430", hair: "short", face: "smile", top: "racesuit", bottom: "racepants", shoes: "boots", hat: "helmet" }), to: ["landasan roket", "the launch pad"], word: ["ROKET", "ROCKET"], hello: ["Hitung mundurnya sudah mulai. Santai, masih ada waktu.", "The countdown has started. Relax, there is still time."], thanks: ["Mendarat dengan mulus. Sampai jumpa dari atas!", "A soft landing. I will wave from up there!"], wow: ["Lebih seru daripada gravitasi nol!", "More fun than zero gravity!"] },
  { id: "senja", name: "Detektif Senja", job: ["Pemecah misteri", "Solver of mysteries"], home: "museum", look: look({ skin: "#d9995f", face: "calm", top: "leather", bottom: "black", shoes: "boots", hat: "hijab", glasses: "square" }), to: ["tempat rahasia", "a secret place"], word: ["RAHASIA", "SECRET"], hello: ["Jangan menoleh. Kita sedang diikuti para penggemar.", "Don't look back. My fans are following us."], thanks: ["Tidak ada yang curiga. Kerja bagus.", "Nobody suspected a thing. Good work."], wow: ["Kasus terpecahkan: kamulah sopir terbaik di kota.", "Case closed: you are the best driver in town."] },
];
export const celeb = (id: string) => { const c = celebs.find((x) => x.id === id); if (!c) throw new Error(`Unknown guest: ${id}`); return c; };

/** The name of a color as people see it, or null for silver and grey. */
export type Tint = "red" | "yellow" | "green" | "blue" | "pink" | "white" | "black";
export function tintOf(hex: string): Tint | null {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (max < 0.27) return "black"; if (d < 0.12) return max > 0.86 ? "white" : null;
  const h = (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  return h < 16 || h >= 345 ? "red" : h < 70 ? "yellow" : h < 170 ? "green" : h < 255 ? "blue" : "pink";
}

/** `group`: the extra never comes from the same one, so two wishes cannot fight. `fix` is where in the game it can be changed. */
export type Wish = { id: string; group: "color" | "car" | cat.Slot | "livery" | "plate" | "rim"; fix: "paint" | "car" | "part" | "livery" | "plate"; slot?: cat.Slot | "rim"; name: Text; fits: (c: Seen) => boolean; level: number };
const tint = (id: Tint, name: Text): Wish => ({ id, group: "color", fix: "paint", name, fits: (c) => tintOf(c.paint) === id, level: BIZ.level });
/** From the level after the first car of that sort is for sale. */
const model = (id: string, name: Text, has: (m: cat.CarModel) => boolean): Wish => ({ id, group: "car", fix: "car", name, fits: (c) => has(cat.carModel(c.model)), level: Math.max(BIZ.level, 1 + Math.min(...cat.cars.filter(has).map((m) => m.level))) });
const fitted = (id: string, slot: cat.Slot, name: Text, ids = cat.parts.filter((p) => p.slot === slot).map((p) => p.id)): Wish => ({ id, group: slot, fix: "part", slot, name, fits: (c) => ids.includes(c.fit?.[slot] ?? ""), level: Math.max(BIZ.level, 1 + Math.min(...cat.parts.filter((p) => p.slot === slot && ids.includes(p.id)).map((p) => p.level))) });
const from = (land: string) => (m: cat.CarModel) => carFacts[m.id].from[1] === land;
export const wishes: Wish[] = [
  tint("red", ["Mobil merah", "A red car"]), tint("yellow", ["Mobil kuning atau oranye", "A yellow or orange car"]), tint("green", ["Mobil hijau", "A green car"]), tint("blue", ["Mobil biru", "A blue car"]), tint("pink", ["Mobil pink atau ungu", "A pink or purple car"]), tint("white", ["Mobil putih", "A white car"]), tint("black", ["Mobil hitam", "A black car"]),
  model("old", ["Mobil dari sebelum 1970", "A car from before 1970"], (m) => m.year < 1970), model("eighties", ["Mobil tahun 1980-an", "A car from the 1980s"], (m) => m.year >= 1980 && m.year < 1990), model("japan", ["Mobil dari Jepang", "A car from Japan"], from("Japan")), model("germany", ["Mobil dari Jerman", "A car from Germany"], from("Germany")), model("italy", ["Mobil dari Italia", "A car from Italy"], from("Italy")), model("america", ["Mobil dari Amerika", "A car from America"], from("United States")),
  model("roomy", ["Mobil dengan kursi untuk 4 penumpang", "A car with seats for 4 passengers"], (m) => cat.seatsIn(m.id) >= 4), model("sport", ["Mobil sport", "A sports car"], (m) => m.class === "sport"), model("fast", ["Mobil yang bisa 250 km/jam", "A car that can do 250 km/h"], (m) => m.top >= 250), model("rare", ["Mobil langka, epik, atau legendaris", "A rare, epic or legendary car"], (m) => ["rare", "epic", "legendary"].includes(m.rarity)), model("top", ["Mobil epik atau legendaris", "An epic or legendary car"], (m) => ["epic", "legendary"].includes(m.rarity)),
  fitted("low", "suspension", ["Mobil ceper", "A lowered car"], ["low", "slam"]), fitted("high", "suspension", ["Mobil tinggi", "A raised car"], ["high", "offroad", "monster"]), fitted("neon", "lights", ["Lampu neon", "Neon lights"], ["neonteal", "neonpink"]), fitted("wing", "body", ["Sayap GT atau paket balap", "A GT wing or a race kit"], ["gt", "race"]), fitted("rack", "body", ["Rak petualang di atap", "An adventure rack on the roof"], ["rack"]), fitted("glass", "glass", ["Kaca film", "Tinted windows"]), fitted("tires", "tires", ["Ban modifikasi", "Custom tires"]),
  { id: "livery", group: "livery", fix: "livery", name: ["Mobil dengan livery", "A car with a livery"], fits: (c) => !!c.fit?.livery, level: 5 }, { id: "plate", group: "plate", fix: "plate", name: ["Pelat nomor buatan sendiri", "A number plate of your own"], fits: (c) => !!c.fit?.plate, level: 4 }, { id: "rim", group: "rim", fix: "part", slot: "rim", name: ["Pelek modifikasi", "Custom rims"], fits: (c) => !!c.rim && c.rim !== cat.STANDARD_RIM, level: 3 },
];
const musts = (w: Wish) => ["color", "car", "suspension", "livery"].includes(w.group), extras = (w: Wish) => w.group !== "car";

/** `hearts` are the stars of all rides together. `car` is the one of the best ride, for the photo. */
export type Met = { hearts: number; rides: number; best: number; at: number; car: Seen };
/** `n` counts the guests, `at` is when the next one comes and `level` yours at that moment, so the wish does not change while they wait. */
export type Celebs = { seed: number; n: number; at: number; level: number; day: string; done: number; book: Record<string, Met> };
type Town = Pick<State, "celeb" | "business" | "level">;
export type Visit = { n: number; who: Celeb; plot: string; biz: BizId; /** This is their favorite place. */ home: boolean; must: Wish; extra: Wish; gem: boolean };
/** Who comes with this number. Everybody has been here once before anybody comes again. */
export const comer = (seed: number, n: number) => celebs[(seed + n * 3) % celebs.length];
export function wishOf(seed: number, n: number, level: number) {
  const r = random(seed + 7919 * n + 17), pick = (list: Wish[]) => list[Math.floor(r() * list.length)], open = wishes.filter((w) => w.level <= level), group = r(), first = open.filter((w) => musts(w) && (group < 0.45 ? w.group === "color" : group < 0.85 ? w.group === "car" : w.group !== "color" && w.group !== "car")), must = pick(first.length ? first : open.filter((w) => w.group === "color"));
  return { must, extra: pick(open.filter((w) => extras(w) && w.group !== must.group)) };
}
const finished = (s: Pick<State, "business">, now: number) => kinds.flatMap((k) => Object.entries(s.business.plots).filter(([, b]) => b.id === k.id && levelOf(b, now) > 0).map(([plot]) => ({ plot, id: k.id })));
/** The guest who is waiting in town, or null. They come once your first business is open, and they wait as long as it takes. */
export function celebNow(s: Town, now: number): Visit | null {
  if (s.level < BIZ.level || now < s.celeb.at) return null; const open = finished(s, now); if (!open.length) return null;
  const { n, seed } = s.celeb, who = comer(seed, n), at = open.find((x) => x.id === who.home) ?? open[(seed + n) % open.length];
  return { n, who, plot: at.plot, biz: at.id, home: at.id === who.home, ...wishOf(seed, n, Math.max(BIZ.level, s.celeb.level)), gem: (seed + n) % CELEB.gemEvery === 0 };
}
type Ride = Seen & { dirt?: number };
/** One star for the right car, one for the extra and one for a clean car. No stars: this car will not do. */
export const starsOf = (v: Pick<Visit, "must" | "extra">, c: Ride) => (v.must.fits(c) ? 1 + +v.extra.fits(c) + +(dirtLevel(c) === 0) : 0);
export const celebPay = (v: Pick<Visit, "home" | "gem">, stars: number, level: number) => ({ coins: Math.round((CELEB.coins * (1 + CELEB.perLevel * (level - 1)) * CELEB.stars[stars - 1] * (v.home ? 1 + CELEB.home : 1)) / 10) * 10, xp: CELEB.xp[stars - 1], ...(v.gem && stars === 3 && { credits: 1 }) });

export type Bond = { at: number; name: Text; coins: number; credits: number };
export const bonds: Bond[] = [{ at: 3, name: ["Kenalan", "Acquaintance"], coins: 1500, credits: 1 }, { at: 8, name: ["Teman", "Friend"], coins: 4000, credits: 2 }, { at: 15, name: ["Sahabat", "Best friend"], coins: 10000, credits: 4 }];
export const bondOf = (hearts: number) => bonds.findLast((b) => hearts >= b.at);
export const nextBond = (hearts: number) => bonds.find((b) => hearts < b.at);
/** Gifts of the bonds between two numbers of hearts. */
export const bondGift = (from: number, to: number) => bonds.filter((b) => from < b.at && to >= b.at);
export const bestFriends = (s: Pick<State, "celeb">) => Object.values(s.celeb.book).filter((m) => m.hearts >= bonds[2].at).length;
/** Something waits in town, coins or a guest. */
export const townWaits = (s: Town, now: number) => townCalls(s, now) || !!celebNow(s, now);
/** When the next one can come after a ride. */
export const nextVisit = (done: number, now: number) => (done >= CELEB.perDay ? (Math.floor(now / DAY) + 1) * DAY : now + CELEB.next);
