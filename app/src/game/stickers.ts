// Souvenir shops and stickers: every place on the town map sells four stickers of its own, and you put them on your garage door or your toolbox.
// A sticker is a design you own from then on, so you can use it as often as you like. All drawings and names are our own, without any brand.
import { HALL } from "./auction.ts";
import { DEALER } from "./dealer.ts";
import type { State } from "./engine.ts";
import { YARD } from "./junkyard.ts";
import { CAFE, dayNumber } from "./kopdar.ts";
import { stampPage } from "./passport.ts";
import { random } from "./race.ts";

type Text = readonly [string, string];
/** `size` in percent. `sale` is the share that is left of the price. `full` is the gift for all stickers of one shop. */
export const STICK = { perBoard: 14, size: { min: 60, max: 180, step: 20 }, turn: 15, sale: 0.5, full: { coins: 800, credits: 1, xp: 30 } };

/** The shiny ones cost gems and wait until you have the other three of that shop. */
export type Sticker = { id: string; shop: string; name: Text; coins?: number; credits?: number };
export type Souvenirs = { id: string; name: Text; level: number; hello: Text; stickers: Sticker[] };
const spots = stampPage("city").places.filter((p) => p.way === "visit");
const shop = (id: string, tier: number, hello: Text, list: [id: string, name: Text][]): Souvenirs => {
  const p = spots.find((x) => x.id === `city:${id}`)!;
  return { id, name: p.name, level: p.level, hello, stickers: list.map(([key, name], i) => ({ id: key, shop: id, name, ...(i === 3 ? { credits: 1 + tier } : { coins: [200, 300, 450][i] + tier * [100, 150, 200][i] }) })) };
};
/** Never change an id: saves and the files of friends go by them. */
export const shops: Souvenirs[] = [
  shop("sari", 1, ["Ibu gambar sendiri, lho. Pilih yang kamu suka.", "I drew these myself, you know. Pick one you like."], [["sunflower", ["Bunga Matahari", "Sunflower"]], ["cat", ["Kucing Oren", "Orange Cat"]], ["lunchbox", ["Rantang Ibu", "Lunch Tower"]], ["butterfly", ["Kupu-kupu Kilau", "Shiny Butterfly"]]]),
  shop("bagas", 1, ["Tahan hujan, tahan lumpur. Sudah kuuji!", "Rain proof, mud proof. I tested them!"], [["peak", ["Puncak Gunung", "Mountain Top"]], ["campfire", ["Api Unggun", "Campfire"]], ["tent", ["Tenda Malam", "Night Tent"]], ["compass", ["Kompas Kilau", "Shiny Compass"]]]),
  shop("rina", 2, ["Tempel satu, langsung terasa liburan.", "Stick one on and it feels like a holiday."], [["wave", ["Ombak Besar", "Big Wave"]], ["coconut", ["Es Kelapa", "Coconut Drink"]], ["surfboard", ["Papan Selancar", "Surfboard"]], ["sun", ["Matahari Kilau", "Shiny Sun"]]]),
  shop("mei", 2, ["Kumpulkan semuanya untuk membuka yang rahasia!", "Collect them all to unlock the secret one!"], [["pixelheart", ["Hati Piksel", "Pixel Heart"]], ["gamepad", ["Stik Gim", "Gamepad"]], ["robot", ["Robot Mungil", "Tiny Robot"]], ["bolt", ["Petir Kilau", "Shiny Bolt"]]]),
  shop("tigor", 3, ["Yang ini menambah tenaga. Bercanda, tapi keren.", "This one adds power. Just kidding, but it looks great."], [["flag", ["Bendera Finis", "Finish Flag"]], ["piston", ["Piston", "Piston"]], ["gauge", ["Jarum Merah", "Into the Red"]], ["firewheel", ["Roda Api Kilau", "Shiny Fire Wheel"]]]),
  shop("wayan", 3, ["Silakan. Semuanya dicetak dengan sabar.", "Please. They were all printed with patience."], [["record", ["Piringan Hitam", "Vinyl Record"]], ["mustache", ["Kumis Klasik", "Classic Mustache"]], ["fan", ["Kipas Batik", "Batik Fan"]], ["key", ["Kunci Kilau", "Shiny Key"]]]),
  shop(DEALER, 2, ["Mobilnya mahal, stikernya tidak.", "The cars are expensive. The stickers are not."], [["redcar", ["Mobil Merah", "Red Racer"]], ["helmet", ["Helm Balap", "Racing Helmet"]], ["shield", ["Perisai Juara", "Champion's Shield"]], ["ruby", ["Rubi Kilau", "Shiny Ruby"]]]),
  shop(YARD, 2, ["Bekas, tapi lemnya baru!", "Second hand, but the glue is new!"], [["nut", ["Mur Karatan", "Rusty Nut"]], ["magnet", ["Magnet Derek", "Crane Magnet"]], ["oldtire", ["Ban Tambalan", "Patched Tire"]], ["scrapbot", ["Anjing Besi Kilau", "Shiny Iron Dog"]]]),
  shop(HALL, 3, ["Satu kali, dua kali... terjual untukmu!", "Going once, going twice... sold to you!"], [["hammer", ["Palu Lelang", "Auction Hammer"]], ["tag", ["Label Harga", "Price Tag"]], ["vase", ["Guci Tua", "Old Vase"]], ["crown", ["Mahkota Kilau", "Shiny Crown"]]]),
  shop(CAFE, 1, ["Beli kopi, bawa pulang stiker.", "Buy a coffee, take home a sticker."], [["mug", ["Cangkir Ceria", "Happy Cup"]], ["donut", ["Donat Meses", "Sprinkle Donut"]], ["bean", ["Biji Kopi", "Coffee Bean"]], ["iced", ["Es Kopi Kilau", "Shiny Iced Coffee"]]]),
];
export const stickers: Sticker[] = shops.flatMap((s) => s.stickers);
/** The souvenirs of the motor show. They are not for sale: one comes with every car you buy there, see fair.ts. */
export const FAIR_SHOP = "fair";
export const merch: Sticker[] = ([["fairballoon", ["Balon Pameran", "Show Balloons"]], ["fairbag", ["Tas Suvenir", "Goodie Bag"]], ["fairpass", ["Kartu Pengunjung", "Visitor Pass"]], ["fairmegaphone", ["Pengeras Suara", "Megaphone"]], ["faircap", ["Topi Kru", "Crew Cap"]], ["fairspot", ["Lampu Sorot", "Spotlight"]], ["fairsale", ["Banting Harga", "Price Smash"]], ["fairbottle", ["Botol Minum", "Water Bottle"]], ["fairhall", ["Balai Pameran", "Show Hall"]], ["faircamera", ["Kamera Berita", "Press Camera"]], ["fairstage", ["Panggung Putar", "Turntable"]], ["fairtrophy", ["Piala Pameran", "Show Trophy"]]] as [string, Text][]).map(([id, name]) => ({ id, shop: FAIR_SHOP, name }));
/** What the quiz at the booths gives away, see boothquiz.ts. Not with a car, and not for sale either. */
export const quizMerch: Sticker[] = ([["quizmedal", ["Medali Kuis", "Quiz Medal"]], ["quizbulb", ["Lampu Ide", "Bright Idea"]], ["quizcard", ["Kartu Tanya", "Question Card"]], ["quizkey", ["Gantungan Mobil", "Car Keyring"]], ["quizflag", ["Panji Pameran", "Show Pennant"]], ["quizglasses", ["Kacamata Bintang", "Star Glasses"]]] as [string, Text][]).map(([id, name]) => ({ ...merch[0], id, name }));
const byId = new Map([...stickers, ...merch, ...quizMerch].map((s) => [s.id, s]));
export const sticker = (id: string) => { const s = byId.get(id); if (!s) throw new Error(`Unknown sticker: ${id}`); return s; };
export const shopOf = (id: string) => { const s = shops.find((x) => x.id === id); if (!s) throw new Error(`Unknown souvenir shop: ${id}`); return s; };
export const hasShop = (place: string) => shops.some((s) => s.id === place);
export const isShiny = (s: Sticker) => !!s.credits;

/** One sticker on a board. `x` and `y` are where its middle is, in percent of the board. `size` in percent, `turn` in degrees. The last one lies on top. */
export type Stuck = { id: string; x: number; y: number; size: number; turn: number };
export const boards = ["door", "box"] as const;
export type Board = (typeof boards)[number];
export type Stickers = { own: string[]; door: Stuck[]; box: Stuck[] };
export const NO_STICKERS: Stickers = { own: [], door: [], box: [] };
type Has = Pick<State, "stickers">;

export const owns = (s: Has, id: string) => s.stickers.own.includes(id);
export const gotFrom = (s: Has, shop: Souvenirs) => shop.stickers.filter((x) => owns(s, x.id)).length;
export const fullShops = (s: Has) => shops.filter((x) => gotFrom(s, x) === x.stickers.length).length;
/** What the neighbors have on their own doors. */
export const doorOf = (place: string): Stuck[] => shopOf(place).stickers.slice(0, 3).map((s, i) => ({ id: s.id, x: [22, 76, 48][i], y: [34, 42, 66][i], size: [140, 120, 110][i], turn: [-10, 9, -4][i] }));
/** One sticker a day is half price, the same one for everybody. Shiny ones never are. */
export function saleOn(now: number): Sticker { const list = stickers.filter((s) => !isShiny(s)); return list[Math.floor(random(dayNumber(now) * 71 + 13)() * list.length)]; }
export const priceOf = (x: Sticker, now: number): { coins?: number; credits?: number } => (x.credits ? { credits: x.credits } : { coins: Math.round((x.coins! * (saleOn(now).id === x.id ? STICK.sale : 1)) / 10) * 10 });
/** Why a sticker cannot be bought yet, apart from the money. */
export const lockOn = (s: Has & Pick<State, "level">, x: Sticker): "level" | "others" | null => { const from = shopOf(x.shop); return s.level < from.level ? "level" : isShiny(x) && gotFrom(s, from) < from.stickers.length - 1 ? "others" : null; };

const whole = (n: unknown, low: number, high: number) => Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
/** A board as this game could have written it. */
export const boardOk = (list: unknown): list is Stuck[] => Array.isArray(list) && list.length <= STICK.perBoard && list.every((p) => p && typeof p === "object" && byId.has(p.id) && whole(p.x, 0, 100) && whole(p.y, 0, 100) && whole(p.size, STICK.size.min, STICK.size.max) && whole(p.turn, -180, 180));
/** Only the known columns, so nothing else gets into a save or a file. */
export const cleanBoard = (list: Stuck[]): Stuck[] => list.map(({ id, x, y, size, turn }) => ({ id, x, y, size, turn }));
