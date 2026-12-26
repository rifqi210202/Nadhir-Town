// Story mode: ten towns, ten champions, three difficulties. The words are written here. The races between them are
// drawn from one number that belongs to the player, so every garage gets its own road and it never changes midway.
// Changing how the draws are made would change the road of everybody who is on their way, so add, don't reorder.
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { dareRace } from "./dare.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export type ModeId = "easy" | "medium" | "hard";
export type Mode = { id: ModeId; name: Text; level: number; /** Prizes are this many times as big. */ pay: number; gems: number; lastGems: number; fuel: number; xp: number; /** Power and skill of the first rival, and what every chapter adds. */ power: [number, number]; skill: [number, number]; /** What clothes, rims and parts are worth here. */ worth: [number, number]; /** Halfway, and at the very end. */ cars: [string, string]; cup: string };
export const modes: Mode[] = [
  { id: "easy", name: ["Mudah", "Easy"], level: 1, pay: 1, gems: 1, lastGems: 3, fuel: 4, xp: 40, power: [165, 24], skill: [0.4, 0.03], worth: [300, 1500], cars: ["fiat-500-1957", "suzuki-jimny-2018"], cup: "cup-bronze" },
  { id: "medium", name: ["Sedang", "Medium"], level: 4, pay: 2, gems: 2, lastGems: 6, fuel: 6, xp: 60, power: [220, 34], skill: [0.58, 0.024], worth: [900, 3500], cars: ["toyota-ae86", "ford-mustang-1967"], cup: "cup-silver" },
  { id: "hard", name: ["Sulit", "Hard"], level: 8, pay: 3.5, gems: 3, lastGems: 12, fuel: 8, xp: 90, power: [330, 36], skill: [0.71, 0.017], worth: [2200, 12000], cars: ["nissan-skyline-r34", "ferrari-f40-1987"], cup: "cup-gold" },
];
export const modeOf = (id: ModeId) => modes.find((m) => m.id === id)!;
/** Races in a chapter, the champion included. */
export const RACES = { min: 3, max: 7 };
/** For beating somebody again. */
export const AGAIN = { coins: 100, xp: 40 };

const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
export type Person = { name: string; look: cat.Look };
export type Line = { by: "darma" | "champ" | "krom"; say: Text };
export type PlaceId = "city" | "tea" | "bridge" | "temple" | "volcano" | "gate" | "bay" | "ships" | "isles" | "circuit";
export type Chapter = { place: PlaceId; time: "day" | "dusk" | "night"; town: Text; title: Text; champ: Person & { paint: string; rim: string; fit: cat.Fit }; open: Line[]; /** Said before the last race. */ dare: Text; /** Said once the champion is beaten. */ end: Line[] };
/** Everybody in the story is made up. */
export const darma: Person = { name: "Pak Darma", look: look({ skin: "#b5763f", hair: "short", hairColor: "#aab4bd", face: "smile", beard: "mustache", top: "montir", bottom: "cargo", shoes: "boots", glasses: "round" }) };
export const chapters: Chapter[] = [
  { place: "city", time: "day", town: ["Jakarta", "Jakarta"], title: ["Buku di Laci Tua", "The Book in the Old Drawer"],
    champ: { name: "Bang Somad", look: look({ skin: "#d9995f", hat: "peci", beard: "goatee", top: "flannel", bottom: "sarong", shoes: "sandals", face: "grin" }), paint: "#e02d2d", rim: "star", fit: { tires: "whitewall" } },
    open: [{ by: "darma", say: ["Lihat ini. Buku kecil, terselip di laci perkakasmu. Sepuluh kotak kosong untuk sepuluh cap.", "Look at this. A little book, stuck in your tool drawer. Ten empty boxes for ten stamps."] }, { by: "darma", say: ["Dulu ada Piala Khatulistiwa. Sepuluh kota, sepuluh juara. Pialanya hilang, balapannya berhenti. Mau kita hidupkan lagi?", "There used to be an Equator Cup. Ten towns, ten champions. The cup vanished and the racing stopped. Shall we bring it back?"] }],
    dare: ["Mau cap pertama? Kejar dulu mobil merah Abang!", "You want the first stamp? Catch my red car first!"], end: [{ by: "champ", say: ["Waduh, kencang juga! Nih, cap Jakarta. Salam buat Pak Darma.", "Well, you are quick! Here, the Jakarta stamp. Say hello to Pak Darma."] }] },
  { place: "tea", time: "day", town: ["Puncak", "Puncak"], title: ["Kabut Kebun Teh", "Fog over the Tea Hills"],
    champ: { name: "Teh Euis", look: look({ skin: "#eebb8a", hat: "hijab", face: "lash", top: "hoodie", bottom: "black", shoes: "boots" }), paint: "#3f9a35", rim: "wire", fit: { suspension: "high", body: "rack" } },
    open: [{ by: "darma", say: ["Di sini kabutnya tebal. Jangan percaya mata, percaya bunyi mesinmu.", "The fog is thick up here. Don't trust your eyes, trust the sound of your engine."] }, { by: "champ", say: ["Pemetik teh lebih cepat dari kamu, lho. Coba kalahkan teman-temanku dulu.", "Our tea pickers are faster than you. Try beating my friends first."] }],
    dare: ["Aku hafal semua tikungan di sini. Kamu hafal jalan pulang?", "I know every bend up here. Do you know the way home?"], end: [{ by: "champ", say: ["Kabutnya kalah sama kamu. Ini capnya. Oh ya, kemarin ada orang bermobil krom menanyakan buku itu.", "Even the fog gave way to you. Here is the stamp. By the way, a man in a chrome car was asking about that book."] }] },
  { place: "bridge", time: "dusk", town: ["Bandung", "Bandung"], title: ["Lampu Jembatan", "Lights on the Bridge"],
    champ: { name: "Kang Dadan", look: look({ skin: "#f8d3ae", hair: "spiky", hairColor: "#2f7fe0", face: "wink", top: "leather", bottom: "black", shoes: "hightops", glasses: "shades" }), paint: "#4a3796", rim: "turbine", fit: { suspension: "low", lights: "neonpink" } },
    open: [{ by: "darma", say: ["Mobil krom? Hmm. Itu Juragan Krom. Dulu dia satu bengkel denganku.", "A chrome car? Hmm. That is Juragan Krom. We used to share a workshop."] }, { by: "champ", say: ["Di jembatan ini gaya dinilai duluan, kecepatan belakangan. Eh, dua-duanya deng.", "On this bridge style comes first and speed second. Well, both, actually."] }],
    dare: ["Kalau kalah, kamu traktir seblak satu geng.", "If you lose, you buy the whole crew a spicy seblak."], end: [{ by: "champ", say: ["Oke, aku yang traktir. Capnya ambil. Hati-hati, Krom menawar semua garasi di kota ini.", "Fine, dinner is on me. Take the stamp. Careful, Krom is making offers on every garage in town."] }] },
  { place: "temple", time: "dusk", town: ["Jogja", "Jogja"], title: ["Senja di Candi", "Dusk at the Temple"],
    champ: { name: "Mas Panji", look: look({ skin: "#b5763f", hair: "pony", face: "calm", beard: "goatee", top: "batik", bottom: "sarong", shoes: "sandals" }), paint: "#7a4a28", rim: "mesh", fit: { glass: "gold", tires: "whitewall", livery: "kawung" } },
    open: [{ by: "champ", say: ["Pelan-pelan saja, yang penting sampai. Tapi aku selalu sampai duluan.", "No hurry, what matters is getting there. I just always get there first."] }, { by: "darma", say: ["Jangan tertipu senyumnya. Oper giginya paling halus di Jawa.", "Don't be fooled by that smile. Nobody on Java shifts smoother."] }],
    dare: ["Monggo. Setelah matahari menyentuh atap candi, kita jalan.", "Please, after you. We go when the sun touches the temple roof."], end: [{ by: "champ", say: ["Halus sekali caramu menyetir. Ini capnya. Di halaman belakang buku ada foto lama, sudah lihat?", "You drive beautifully. Here is the stamp. There is an old photo at the back of that book. Have you seen it?"] }] },
  { place: "volcano", time: "day", town: ["Bromo", "Bromo"], title: ["Lautan Pasir", "The Sea of Sand"],
    champ: { name: "Cak Supri", look: look({ skin: "#8a5430", hair: "curly", face: "grin", beard: "full", hat: "beanie", top: "hoodie", bottom: "cargo", shoes: "boots" }), paint: "#e8a317", rim: "split", fit: { suspension: "offroad", tires: "mud", lights: "rally", livery: "camo" } },
    open: [{ by: "darma", say: ["Fotonya aku kenal. Aku, Krom, dan pialanya. Kami menang bersama, lalu dia membawanya pergi malam itu.", "I know that photo. Me, Krom and the cup. We won it together, and that night he drove off with it."] }, { by: "champ", say: ["Di pasir begini yang ragu-ragu tenggelam, Rek!", "On sand like this, whoever hesitates sinks!"] }],
    dare: ["Setengah jalan sudah kamu lewati. Setengahnya lagi lewat aku!", "You are halfway there. The other half goes through me!"], end: [{ by: "champ", say: ["Jos! Lima cap sudah. Mobil di gudangku ini buat kamu, biar kuat sampai ujung.", "Brilliant! That makes five stamps. Take the car from my shed, it will help you to the end."] }] },
  { place: "gate", time: "dusk", town: ["Bali", "Bali"], title: ["Gerbang Matahari", "The Gate of the Sun"],
    champ: { name: "Bli Ketut", look: look({ skin: "#b5763f", hair: "long", hairColor: "#a8693a", face: "calm", top: "stripe", bottom: "shorts", shoes: "sandals", glasses: "aviator" }), paint: "#ff8a1f", rim: "dish", fit: { body: "rack", glass: "blue" } },
    open: [{ by: "krom", say: ["Jadi kamu yang mengumpulkan cap. Jual saja bukunya padaku. Sebut harganya.", "So you are the one collecting stamps. Sell me the book. Name your price."] }, { by: "champ", say: ["Buku itu tidak dijual, Juragan. Di sini urusan diselesaikan di jalan.", "That book is not for sale, Juragan. Around here we settle things on the road."] }],
    dare: ["Ombaknya bagus, jalannya kosong. Yuk, sebelum mataharinya habis.", "Good waves, empty road. Come on, before we run out of sun."], end: [{ by: "champ", say: ["Suksma! Ini capnya. Krom takut, makanya dia mau membeli.", "Suksma! Here is the stamp. Krom is scared, that is why he wants to buy."] }] },
  { place: "bay", time: "day", town: ["Lombok", "Lombok"], title: ["Teluk Bukit Hijau", "The Bay of Green Hills"],
    champ: { name: "Baiq Lale", look: look({ skin: "#d9995f", hair: "bob", hairColor: "#c8452a", face: "lash", top: "racesuit", bottom: "racepants", shoes: "raceshoes" }), paint: "#1f9fb0", rim: "turbine", fit: { body: "gt", tires: "slick" } },
    open: [{ by: "champ", say: ["Krom membayar kami supaya kamu kalah. Uangnya kami kembalikan. Kami mau menang dengan jujur.", "Krom paid us to make you lose. We sent the money back. We want to win fairly."] }, { by: "darma", say: ["Nah, itu baru lawan. Dia pembalap sungguhan, jadi jangan pernah telat menekan gas.", "Now that is a rival. A real racing driver, so never be late on the gas."] }],
    dare: ["Tidak ada hadiah hiburan di garis finisku.", "There is no consolation prize at my finish line."], end: [{ by: "champ", say: ["Bersih dan cepat. Capnya milikmu. Rebut piala itu untuk kami semua.", "Clean and quick. The stamp is yours. Win that cup back for all of us."] }] },
  { place: "ships", time: "night", town: ["Makassar", "Makassar"], title: ["Dermaga Malam", "The Night Pier"],
    champ: { name: "Daeng Rani", look: look({ skin: "#8a5430", hair: "curly", face: "wink", hat: "headphones", top: "leather", bottom: "jeans", shoes: "hightops" }), paint: "#26333f", rim: "split", fit: { lights: "neonteal", glass: "black", suspension: "slam", livery: "galaxy" } },
    open: [{ by: "champ", say: ["Kapal ke timur berangkat subuh. Tiketnya satu: kalahkan aku sebelum pagi.", "The boat east leaves at dawn. There is one ticket: beat me before morning."] }, { by: "darma", say: ["Malam-malam begini garis putihnya susah dilihat. Rasakan mesinnya.", "The white line is hard to see at night. Feel the engine."] }],
    dare: ["Ewako! Mesinku sudah panas dari tadi.", "Ewako! My engine has been warm for a while."], end: [{ by: "champ", say: ["Naik ke kapal, cepat! Ini capnya. Krom sudah berangkat ke Pontianak membawa pialanya.", "On the boat, quick! Here is the stamp. Krom has left for Pontianak with the cup."] }] },
  { place: "isles", time: "day", town: ["Raja Ampat", "Raja Ampat"], title: ["Pulau-Pulau Biru", "The Blue Islands"],
    champ: { name: "Kaka Yosep", look: look({ skin: "#5f3a24", hair: "buzz", face: "grin", beard: "full", top: "tee", bottom: "shorts", shoes: "sneakers", glasses: "goggles" }), paint: "#1557a3", rim: "mesh", fit: { suspension: "high", lights: "led", body: "wide", livery: "rally" } },
    open: [{ by: "champ", say: ["Jauh-jauh ke sini cuma untuk cap? Bagus! Orang yang niat begini yang kami suka.", "You came all this way for a stamp? Good! We like people who mean it."] }, { by: "darma", say: ["Satu cap lagi setelah ini, dan bukunya penuh kecuali satu kotak: kotak Krom.", "After this one the book is full except for one box: Krom's."] }],
    dare: ["Anak-anak satu kampung sudah menonton. Jangan pelan-pelan, ya!", "The whole village is watching. Don't you dare go slowly!"], end: [{ by: "champ", say: ["Mantap sekali! Sembilan cap. Satu kampung mendoakan kamu menang.", "Fantastic! Nine stamps. The whole village is cheering for you."] }] },
  { place: "circuit", time: "night", town: ["Pontianak", "Pontianak"], title: ["Garis Khatulistiwa", "The Equator Line"],
    champ: { name: "Juragan Krom", look: look({ skin: "#eebb8a", hair: "bald", face: "calm", beard: "mustache", top: "leather", bottom: "black", shoes: "goldshoes", glasses: "shades" }), paint: "#c0c4c8", rim: "split", fit: { body: "race", glass: "silver", lights: "xenon", tires: "lightring", suspension: "slam" } },
    open: [{ by: "champ", say: ["Sembilan cap. Dulu aku juga punya sembilan. Kamu tahu kenapa piala ini kusimpan?", "Nine stamps. I had nine once. Do you know why I kept this cup?"] }, { by: "darma", say: ["Karena kamu takut ada yang lebih cepat, Krom. Dan orangnya sekarang berdiri di depanmu.", "Because you were afraid somebody would be faster, Krom. And now they are standing in front of you."] }],
    dare: ["Tepat di garis khatulistiwa. Menang, piala ini milikmu. Kalah, bukunya untukku.", "Right on the equator. Win, and the cup is yours. Lose, and I keep the book."], end: [{ by: "champ", say: ["Ambil. Sudah lama aku ingin ada yang mengalahkanku dengan jujur.", "Take it. I have wanted somebody to beat me fairly for a long time."] }, { by: "darma", say: ["Bukunya penuh, pialanya pulang. Krom, besok bengkel buka jam delapan. Jangan telat.", "The book is full and the cup is home. Krom, the workshop opens at eight tomorrow. Don't be late."] }] },
];
export const LAST = chapters.length - 1, HALF = 4;

export type Prize = { coins: number; xp: number; credits?: number; fuel?: number; rim?: string; part?: string; cloth?: string; item?: string; car?: string };
export type StoryRace = { id: string; mode: ModeId; /** Counted from the first race of this difficulty. */ index: number; chapter: number; at: number; champion: boolean; rival: Omit<cat.Rival, "level">; prize: Prize };
export type Road = { mode: Mode; races: StoryRace[]; /** The races of each chapter. */ chapters: StoryRace[][] };

const names = ["Acil", "Beni", "Cahyo", "Dina", "Endang", "Fajar", "Gita", "Hendra", "Indah", "Jaka", "Kiki", "Lukman", "Maya", "Nando", "Oki", "Putri", "Qori", "Reno", "Sekar", "Tomi", "Umi", "Vina", "Wati", "Yayan", "Zaki", "Bu Ratna", "Pak Gatot", "Bang Kribo", "Mbak Asri", "Kak Melly"];
const paints = ["#e02d2d", "#1557a3", "#3f9a35", "#e8a317", "#f1f2f2", "#26333f", "#d96a9c", "#4a3796", "#1f9fb0", "#d9601a", "#c0c4c8", "#a9d8c0"];
const TOP = cat.engine.length, roads = new Map<string, Road>();

/** All races of one difficulty for this player. */
export function roadOf(seed: number, id: ModeId): Road {
  const key = `${seed}:${id}`, old = roads.get(key); if (old) return old;
  const mode = modeOf(id), r = random(seed + 7717 * (modes.indexOf(mode) + 1)), below = (n: number) => Math.floor(r() * n);
  const shuffle = <T,>(from: readonly T[]) => { const list = [...from]; for (let i = list.length - 1; i > 0; i--) { const j = below(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const fair = (x: { price: number }) => x.price >= mode.worth[0] && x.price <= mode.worth[1], ids = (list: readonly { id: string; price: number }[]) => shuffle(list.filter(fair)).map((x) => x.id);
  const shelf = { cloth: ids(cat.clothes), rim: ids(cat.rims), part: ids(cat.parts) }, turn = (list: string[], n: number) => list[n % list.length];
  /** A car that can reach this power, with the engine that gets closest. */
  const ride = (power: number) => {
    const fits = cat.cars.filter((c) => c.power <= power + 15 && cat.powerAt(c.id, TOP) >= power - 15).slice(-6), car = fits[below(fits.length)] ?? cat.cars.at(-1)!;
    let engine = 0; while (engine < TOP && Math.abs(cat.powerAt(car.id, engine + 1) - power) < Math.abs(cat.powerAt(car.id, engine) - power)) engine++;
    return { car: car.id, ...(engine && { engine }) };
  };
  const races: StoryRace[] = [], byChapter = chapters.map((c, chapter) => {
    const count = RACES.min + below(RACES.max - RACES.min + 1), who = shuffle(names), base = mode.pay * (250 + 50 * chapter), round = (n: number) => Math.round(n / 10) * 10;
    // Six kinds of prizes, and never the same kind twice in a chapter.
    const kinds = shuffle(["coins", "credits", "fuel", "rim", "part", "cloth"] as const);
    return Array.from({ length: count }, (_, at): StoryRace => {
      const champion = at === count - 1, ease = (at / (count - 1)) * 0.8, power = mode.power[0] + mode.power[1] * (chapter + ease), skill = Math.round((mode.skill[0] + mode.skill[1] * (chapter + ease) + (champion ? 0.02 : 0)) * 1000) / 1000;
      const kind = kinds[at], race = { id: `story:${id}:${races.length}`, mode: id, index: races.length, chapter, at, champion };
      const dress = () => { const fit: cat.Fit = {}; for (const slot of shuffle(["body", "lights", "tires", "suspension", "glass"] as const).slice(0, below(3))) { const list = cat.parts.filter((p) => p.slot === slot); fit[slot] = list[below(list.length)].id; } return { fit, ...(r() < 0.6 && { rim: cat.rims[below(cat.rims.length)].id }) }; };
      const rival = champion ? { id: race.id, name: c.champ.name, paint: c.champ.paint, rim: c.champ.rim, fit: c.champ.fit, skill, ...ride(power + 12) } : { id: race.id, name: who[at], paint: paints[below(paints.length)], skill, ...ride(power), ...dress() };
      const prize: Prize = champion ? { coins: round(base * 2), xp: 2 * mode.xp, ...(chapter === HALF && { car: mode.cars[0] }), ...(chapter === LAST && { credits: mode.lastGems, item: mode.cup, car: mode.cars[1] }) }
        : kind === "coins" ? { coins: round(base * (1.2 + r() * 0.4)), xp: mode.xp }
        : { coins: round(base * (0.35 + r() * 0.15)), xp: mode.xp, ...(kind === "credits" ? { credits: mode.gems } : kind === "fuel" ? { fuel: mode.fuel } : { [kind]: turn(shelf[kind], chapter) }) };
      const made: StoryRace = { ...race, rival, prize }; races.push(made); return made;
    });
  });
  const road = { mode, races, chapters: byChapter }; roads.set(key, road); return road;
}

type Has = Pick<State, "story">;
/** The story race with this id, or null for any other rival. */
export function storyRace(s: Has, id: string): StoryRace | null {
  const [mark, mode, at] = id.split(":"); if (mark !== "story" || !s.story.seed || !modes.some((m) => m.id === mode)) return null;
  return roadOf(s.story.seed, mode as ModeId).races[Number(at)] ?? null;
}
/** Anyone you can race, the people of the story and the challengers included. */
export const racerOf = (s: Pick<State, "story" | "dare">, id: string) => storyRace(s, id)?.rival ?? dareRace(s, id)?.rival ?? cat.racer(id);
/** Where the player is on one difficulty. `here` is null once it is finished. */
export function storyAt(s: Has, id: ModeId) {
  const road = roadOf(s.story.seed, id), done = Math.min(s.story.done[id], road.races.length), here = road.races[done] ?? null;
  return { road, done, here, chapter: here?.chapter ?? LAST, finished: !here };
}
export type StorySpot = { mode: ModeId; /** Missing means wherever the player is. */ chapter?: number };
/** What the story shows: the difficulty and chapter that were picked, or else the ones the player is on. */
export function storyNow(s: Pick<State, "story" | "level">, spot: StorySpot | null) {
  const open = (m: Mode) => s.level >= m.level && !storyAt(s, m.id).finished;
  const id = spot?.mode ?? ([...modes].reverse().find((m) => s.story.done[m.id] > 0 && open(m)) ?? modes.find(open) ?? modes[0]).id, at = storyAt(s, id), chapter = spot?.chapter ?? at.chapter, low = s.level < at.road.mode.level;
  return { ...at, id, now: at.chapter, chapter, low, /** The race to run next, when it is in this chapter. */ next: !low && at.here?.chapter === chapter ? at.here : null };
}
/** Coins in place of something this player, or this car, has already. */
export function insteadOf(p: Prize, s: Pick<State, "wardrobe">, car?: { rims?: string[]; parts?: string[] }): number {
  const x = p.cloth && s.wardrobe.includes(p.cloth) ? cat.cloth(p.cloth) : p.rim && car?.rims?.includes(p.rim) ? cat.rim(p.rim) : p.part && car?.parts?.includes(p.part) ? cat.part(p.part) : null;
  return x ? Math.floor(x.price / 2) : 0;
}
