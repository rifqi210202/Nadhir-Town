// Gifts for the neighbors: everybody has a taste of their own, somebody has a happy day now and then, and the next day the postman brings something back.
import type { State } from "./engine.ts";
import { neighbor, neighbors, openTo } from "./hood.ts";
import type { Letter, MailGift } from "./mail.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

/** `points` and `back` go by how much they like it: 0 is a puzzled look, 3 is love. `back` is the share of the price that comes back in coins, so knowing somebody pays. */
export const GIFT = { level: 3, perDay: 3, points: [1, 2, 4, 6], back: [0.5, 0.9, 1.3, 1.6], xp: [4, 6, 9, 12], /** Their favorite paper. */ paper: 1, /** On a happy day the points count this often, and a loved gift brings a gem back. */ party: 2, partyChance: 0.4, gems: 1, fuel: 10 } as const;
/** Points it takes for every bow, and what comes with it. The third one is a thing for your garage that nobody sells. */
export const BOWS: { points: number; coins?: number; credits?: number; keepsake?: true }[] = [{ points: 8, coins: 300 }, { points: 25, coins: 700 }, { points: 55, keepsake: true }, { points: 100, coins: 2000, credits: 1 }, { points: 160, coins: 4000, credits: 2 }];
export const bowsFor = (points: number) => BOWS.filter((b) => points >= b.points).length;

export type Gift = { id: string; name: Text; price: number; level: number };
/** Only add at the end: letters go by the place in this list. */
export const gifts: Gift[] = [
  { id: "fritters", name: ["Pisang goreng", "Banana fritters"], price: 60, level: 3 }, { id: "flowers", name: ["Buket bunga", "Bunch of flowers"], price: 90, level: 3 }, { id: "coffee", name: ["Termos kopi", "Flask of coffee"], price: 120, level: 3 },
  { id: "comic", name: ["Buku komik", "Comic book"], price: 160, level: 4 }, { id: "cap", name: ["Topi balap", "Racing cap"], price: 220, level: 5 }, { id: "wax", name: ["Semir mobil", "Car wax"], price: 280, level: 6 },
  { id: "lantern", name: ["Lampu kemah", "Camping lantern"], price: 350, level: 7 }, { id: "headset", name: ["Headset gim", "Gaming headset"], price: 450, level: 8 }, { id: "wrenches", name: ["Set kunci pas", "Wrench set"], price: 560, level: 9 },
  { id: "record", name: ["Piringan hitam", "Vinyl record"], price: 680, level: 12 }, { id: "toycar", name: ["Mobil mainan", "Toy car"], price: 800, level: 14 }, { id: "watch", name: ["Arloji balap", "Racing watch"], price: 1000, level: 17 },
];
export const gift = (id: string) => { const g = gifts.find((x) => x.id === id); if (!g) throw new Error(`Unknown gift: ${id}`); return g; };

export type PaperId = "dots" | "leaves" | "waves" | "stars" | "checks" | "batik";
export type RibbonId = "gold" | "white" | "red" | "blue";
export const papers: { id: PaperId; name: Text; color: string; deep: string }[] = [
  { id: "dots", name: ["Polkadot", "Dots"], color: "#ff7ab0", deep: "#d63f7d" }, { id: "leaves", name: ["Dedaunan", "Leaves"], color: "#6fcf52", deep: "#2f8f35" }, { id: "waves", name: ["Ombak", "Waves"], color: "#45c4d6", deep: "#157f97" },
  { id: "stars", name: ["Bintang", "Stars"], color: "#8f6bf0", deep: "#5733b8" }, { id: "checks", name: ["Kotak balap", "Race checks"], color: "#f0503a", deep: "#ad2415" }, { id: "batik", name: ["Batik", "Batik"], color: "#c98a42", deep: "#84501d" },
];
export const ribbons: { id: RibbonId; name: Text; color: string; deep: string }[] = [{ id: "gold", name: ["Emas", "Gold"], color: "#ffd23f", deep: "#c98a00" }, { id: "white", name: ["Putih", "White"], color: "#ffffff", deep: "#b9c8d8" }, { id: "red", name: ["Merah", "Red"], color: "#f0402c", deep: "#a81d0e" }, { id: "blue", name: ["Biru", "Blue"], color: "#2f8fe8", deep: "#0f559c" }];

type Taste = { /** What they say when you ask, which is a riddle about the two they love. */ hint: Text; love: [string, string]; like: string[]; odd: [string, string]; paper: PaperId; /** The thing for your garage, see catalog.ts. */ keepsake: string; party: Text; says: [odd: Text, fine: Text, like: Text, love: Text] };
export const tastes: Record<string, Taste> = {
  sari: { hint: ["Ibu suka yang harum dan yang renyah.", "I like what smells sweet and what is crunchy."], love: ["flowers", "fritters"], like: ["record", "coffee", "toycar", "lantern"], odd: ["headset", "wrenches"], paper: "dots", keepsake: "lunchtower", party: ["Hari ini ada arisan di rumah Bu Sari", "Bu Sari has all her friends over today"],
    says: [["Hmm, ini cara pakainya bagaimana, ya?", "Hmm, now how does this thing work?"], ["Terima kasih, Nak. Jadi merepotkan.", "Thank you, dear. You should not have."], ["Wah, senangnya! Pas sekali buat sore ini.", "How lovely! Just right for this afternoon."], ["Aduh, Ibu terharu! Kok tahu kesukaan Ibu?", "Oh my, I could cry! How did you know I love this?"]] },
  bagas: { hint: ["Di gunung itu gelap dan dingin.", "It gets dark and cold in the hills."], love: ["lantern", "coffee"], like: ["wrenches", "cap", "fritters", "watch"], odd: ["flowers", "headset"], paper: "leaves", keepsake: "minitent", party: ["Bagas baru saja menaklukkan puncak baru", "Bagas just came back from a new summit"],
    says: [["Eh, ini kubawa ke hutan bisa rusak, dong.", "Hm, this would not last a day in the woods."], ["Oke, masuk ransel dulu. Makasih!", "Okay, into the backpack it goes. Thanks!"], ["Nah, ini berguna di jalan!", "Now this will come in handy on the road!"], ["Mantap! Ini yang selalu kurang di tendaku!", "Awesome! My tent has always needed this!"]] },
  rina: { hint: ["Di pantai silau, dan perjalanan butuh lagu.", "The beach is bright, and every trip needs a song."], love: ["cap", "record"], like: ["flowers", "fritters", "lantern", "comic"], odd: ["wrenches", "watch"], paper: "waves", keepsake: "surfboards", party: ["Kombi Rina berulang tahun hari ini", "It is the birthday of Rina's van"],
    says: [["Hehe, aku liburan terus, ini kapan dipakainya?", "Haha, I am always on holiday. When would I use it?"], ["Makasih, ya! Kusimpan di laci Kombi.", "Thanks! It goes in the drawer of my van."], ["Seru! Langsung kubawa ke pantai.", "Fun! It is coming to the beach with me."], ["Ya ampun, ini aku banget! Peluk dulu!", "Oh wow, this is so me! Give me a hug!"]] },
  mei: { hint: ["Main sampai malam, baca sampai pagi.", "I play until night and read until morning."], love: ["headset", "comic"], like: ["toycar", "fritters", "cap", "watch"], odd: ["coffee", "wax"], paper: "stars", keepsake: "pixelheart", party: ["Mei memecahkan rekor dingdongnya", "Mei just broke her own arcade record"],
    says: [["Item langka? Aku belum tahu gunanya.", "A rare item? I do not know what it does yet."], ["Masuk inventaris! Terima kasih.", "Added to my inventory! Thank you."], ["Wah, bonus! Poinmu naik.", "Ooh, a bonus! Your score goes up."], ["Hadiah legendaris! Kamu pemain terbaik!", "A legendary drop! You are the best player!"]] },
  tigor: { hint: ["Semua soal kunci yang pas dan waktu yang tepat.", "It is all about the right wrench and the right time."], love: ["wrenches", "watch"], like: ["wax", "coffee", "cap", "toycar"], odd: ["comic", "flowers"], paper: "checks", keepsake: "chromeengine", party: ["Tigor menang balapan tadi pagi", "Tigor won a race this morning"],
    says: [["Ini dipasang di sebelah mana, ya?", "And where on the car does this go?"], ["Terima kasih. Kutaruh dekat toolbox.", "Thanks. It goes next to the toolbox."], ["Cocok! Anak bengkel tahu selera.", "Good one! You know your way around a workshop."], ["Gila, ini barang bagus! Kau memang saudaraku!", "Whoa, this is the good stuff! You are family!"]] },
  wayan: { hint: ["Kecil atau besar, mobil harus mengilap.", "Big or small, a car has to shine."], love: ["wax", "toycar"], like: ["record", "coffee", "flowers", "watch"], odd: ["cap", "headset"], paper: "batik", keepsake: "gramophone", party: ["Mobil antik Wayan menang lomba keindahan", "Wayan's classic car won a beauty contest"],
    says: [["Unik. Saya perlu waktu untuk memahaminya.", "Unusual. I will need time to understand it."], ["Suksma. Akan saya simpan dengan rapi.", "Suksma. I will put it away with care."], ["Indah. Selera yang baik.", "Beautiful. You have good taste."], ["Sempurna! Ini akan saya pajang paling depan.", "Perfect! This gets the best place on my shelf."]] },
};
export const REPEAT: Text = ["Lho, sama seperti yang terakhir? Tetap terima kasih, ya.", "Oh, the same as last time? Thank you all the same."];

/** `day` counts from 1970. `done` are the neighbors who got something that day. `tried` is what you found out: how much they like a gift when it is not the same as the last one. */
export type Gifts = { day: number; done: string[]; points: Record<string, number>; tried: Record<string, Record<string, number>>; last: Record<string, string>; /** On their way. The thanks arrive the day after. */ sent: Sent[] };
export type Sent = { who: string; gift: string; day: number; like: number; party: boolean; paper: PaperId; ribbon: RibbonId };
export const NO_GIFTS: Gifts = { day: 0, done: [], points: {}, tried: {}, last: {}, sent: [] };
export const dayAt = (now: number) => Math.floor(now / 86_400_000);
export const givenOn = (s: Pick<State, "gifts">, day: number) => (s.gifts.day === day ? s.gifts.done : []);
export const giftsLeft = (s: Pick<State, "gifts">, day: number) => GIFT.perDay - givenOn(s, day).length;
export const pointsOf = (s: Pick<State, "gifts">, who: string) => s.gifts.points[who] ?? 0;
/** Who has a happy day. Only people you know by now. */
export function partyOn(s: Pick<State, "level">, day: number): string | null { const r = random(day * 61 + 17); if (r() >= GIFT.partyChance) return null; const list = openTo(s); return list[Math.floor(r() * list.length)]?.id ?? null; }
/** Is somebody celebrating who has nothing from you yet? */
export const giftCalls = (s: Pick<State, "gifts" | "level">, day: number) => { const who = partyOn(s, day); return s.level >= GIFT.level && giftsLeft(s, day) > 0 && !!who && !givenOn(s, day).includes(who); };
/** How much somebody likes a gift: 0 to 3. */
export function likes(who: string, id: string): number { const x = tastes[who]; return x.love.includes(id) ? 3 : x.like.includes(id) ? 2 : x.odd.includes(id) ? 0 : 1; }
export type GiftResult = { who: string; gift: string; like: number; points: number; before: number; party: boolean; /** In their favorite paper. */ paper: boolean; /** The same as the last time, which is worth one step less. */ again: boolean; /** The bows it brought. */ bows: number[]; keepsake?: string; stored?: boolean };
/** What it would bring. The engine and the window use the same sum. */
export function weigh(s: Pick<State, "gifts" | "level">, who: string, id: string, paper: string, day: number): Omit<GiftResult, "bows"> {
  const again = s.gifts.last[who] === id, like = Math.max(0, likes(who, id) - Number(again)), party = partyOn(s, day) === who, fits = tastes[who].paper === paper;
  return { who, gift: id, like, party, paper: fits, again, before: pointsOf(s, who), points: (GIFT.points[like] + (fits ? GIFT.paper : 0)) * (party ? GIFT.party : 1) };
}
/** What comes back for it. */
export function backFor(x: Pick<Sent, "gift" | "like" | "party" | "day">): MailGift {
  return { coins: Math.round((gift(x.gift).price * GIFT.back[x.like]) / 10) * 10, ...(x.party && x.like === 3 && { credits: GIFT.gems }), ...(x.like >= 2 && x.day % 3 === 0 && { fuel: GIFT.fuel }) };
}
/** The thanks of everybody who got something before today. */
export const thanksDue = (s: Pick<State, "gifts">, day: number): Letter[] => s.gifts.sent.filter((x) => x.day < day).map((x) => ({ id: `thanks-${x.day}-${x.who}`, kind: "thanks", at: (x.day + 1) * 86_400_000, n: gifts.findIndex((g) => g.id === x.gift) * 4 + x.like, who: x.who, gift: backFor(x) }));
/** The letter in words. */
export function thanks(l: Pick<Letter, "n" | "who">) {
  const n = neighbor(l.who!), g = gifts[Math.floor(l.n / 4)], like = l.n % 4, [id, en] = [g.name[0].toLowerCase(), g.name[1].toLowerCase()];
  const [title, body]: [Text, Text] = like === 3 ? [["Kadomu kesukaanku!", "I love your gift!"], [`Aku masih tersenyum setiap melihat kadomu, ${id}. Sekarang giliranku. Semoga kamu suka!`, `I still smile about your gift, the ${en}. Now it is my turn. I hope you like it!`]]
    : like === 2 ? [["Terima kasih kadonya!", "Thank you for the gift!"], [`Kadomu, ${id}, pas sekali buatku. Ini balasan kecil dariku.`, `Your gift, the ${en}, was a good choice. Here is a little something in return.`]]
    : like === 1 ? [["Sudah kuterima, ya", "It arrived safely"], [`Terima kasih sudah ingat aku dan mengirim ${id}. Ini sedikit balasannya.`, `Thank you for thinking of me and sending the ${en}. Here is something small in return.`]]
    : [["Kado yang unik", "What an unusual gift"], [`Aku masih bingung mau kuapakan kadomu, ${id}. Tapi niat baiknya terasa! Ini dariku.`, `I am still not sure what to do with your gift, the ${en}. But it was kind of you! This is from me.`]];
  return { from: n.name, look: n.look, title, body };
}
/** Could the game have written this? */
export function isGifts(x: Gifts): boolean {
  const whole = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max, who = (id: unknown) => neighbors.some((n) => n.id === id), what = (id: unknown) => gifts.some((g) => g.id === id), by = (l: unknown): l is Record<string, unknown> => !!l && typeof l === "object" && !Array.isArray(l) && Object.keys(l).every(who);
  return !!x && whole(x.day, 1e6) && Array.isArray(x.done) && x.done.length <= GIFT.perDay && x.done.every(who) && new Set(x.done).size === x.done.length && by(x.points) && Object.values(x.points).every((n) => whole(n, 1e7)) && by(x.last) && Object.values(x.last).every(what)
    && by(x.tried) && Object.values(x.tried).every((l) => !!l && typeof l === "object" && !Array.isArray(l) && Object.entries(l).every(([g, n]) => what(g) && whole(n, 3)))
    && Array.isArray(x.sent) && x.sent.length <= GIFT.perDay * 2 && x.sent.every((o) => !!o && who(o.who) && what(o.gift) && whole(o.day, 1e6) && whole(o.like, 3) && typeof o.party === "boolean" && papers.some((p) => p.id === o.paper) && ribbons.some((r) => r.id === o.ribbon));
}
