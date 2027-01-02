// The profile page: frames, photos, titles, and the car that stands next to them. Plain lists and functions, drawn by portrait.tsx and profile-page.tsx.
import { rungs, strips } from "./strip.ts";
import { marks } from "./dyno.ts";
import { ranks as taxiRanks } from "./taxi.ts";
import { aidRanks } from "./ambulance.ts";
import { truckRanks } from "./trucks.ts";
import { fleetOf } from "./works.ts";
import { ranks as travelRanks, spots as vanSpots } from "./travel.ts";
import { lessons, lessonStars, licenses, licensesOf } from "./school.ts";
import { specials } from "./bays.ts";
import { pages } from "./album.ts";
import { BIZ, kinds, stars } from "./biz.ts";
import { dreams, framed } from "./dream.ts";
import { films } from "./cinema.ts";
import { tracks } from "./drift.ts";
import { ovals } from "./oval.ts";
import { f1Diffs, f1Titles } from "./f1.ts";
import { diffs, titlesOf } from "./nascar.ts";
import { BOWS, bowsFor } from "./gifts.ts";
import { brands, SPONSOR, trustOf } from "./sponsor.ts";
import { shops, stickers } from "./stickers.ts";
import { bestFriends, celebs } from "./celeb.ts";
import { places, stamped } from "./passport.ts";
import * as cat from "./catalog.ts";
import { leagues } from "./champ.ts";
import type { State } from "./engine.ts";
import { carPower } from "./engine.ts";
import { members, ranks } from "./kopdar.ts";
import { heartsFor, neighbors } from "./hood.ts";
import { VIP, vipLevel } from "./vip.ts";
import { carSets } from "./sets.ts";
import { tireClasses } from "./tires.ts";

type Text = readonly [string, string];
export type Profile = {
  /** "me" is the avatar, "own" the uploaded picture, "car:<model>" a car you know, "art:<id>" a drawing. */ photo: string;
  /** The uploaded picture, by its key in pictures.ts. Empty when there is none. */ face: string;
  /** The frame around it, and the ones that were bought. */ frame: string; frames: string[];
  /** The title under the name, and the ones you have looked at. */ title: string; seen: string[];
  /** The car on the page. Empty means your strongest one. */ car: string;
  /** How often the name was changed. The first time is free. */ renamed: number;
};
export const NEW_TITLE = "newcomer";
export const NEW_PROFILE: Profile = { photo: "me", face: "", frame: "blue", frames: [], title: NEW_TITLE, seen: [NEW_TITLE], car: "", renamed: 0 };

/** Without a price a frame comes by itself with the level or the VIP level. */
export type Frame = { id: string; name: Text; level: number; coins?: number; credits?: number; vip?: number };
export const frames: Frame[] = [
  { id: "blue", name: ["Biru Garasi", "Garage Blue"], level: 1 },
  { id: "tire", name: ["Ban Balap", "Race Tire"], level: 1 },
  { id: "chrome", name: ["Krom Mengilap", "Shiny Chrome"], level: 3, coins: 3_000 },
  { id: "finish", name: ["Garis Finis", "Finish Line"], level: 8, coins: 6_000 },
  { id: "flame", name: ["Api Knalpot", "Exhaust Fire"], level: 12, credits: 12 },
  { id: "bolts", name: ["Baja Baut", "Bolted Steel"], level: 14, coins: 10_000 },
  { id: "batik", name: ["Batik Kawung", "Kawung Batik"], level: 20, coins: 15_000 },
  { id: "neon", name: ["Neon Malam", "Night Neon"], level: 24, credits: 20 },
  { id: "wings", name: ["Sayap Perak", "Silver Wings"], level: 30 },
  { id: "crystal", name: ["Kristal Ungu", "Purple Crystal"], level: 35, credits: 35 },
  { id: "laurel", name: ["Daun Emas", "Golden Laurel"], level: 50 },
  { id: "legend", name: ["Mahkota Legenda", "Crown of Legends"], level: 100 },
  { id: "vip1", name: ["VIP Perunggu", "Bronze VIP"], level: 1, vip: 1 },
  { id: "vip3", name: ["VIP Perak", "Silver VIP"], level: 1, vip: 3 },
  { id: "vip5", name: ["VIP Emas", "Gold VIP"], level: 1, vip: 5 },
  { id: "vip7", name: ["VIP Rubi", "Ruby VIP"], level: 1, vip: 7 },
  { id: "vip10", name: ["VIP Berlian", "Diamond VIP"], level: 1, vip: 10 },
];
export const frame = (id: string) => { const f = frames.find((x) => x.id === id); if (!f) throw new Error(`Unknown frame: ${id}`); return f; };
type Who = Pick<State, "level" | "vip" | "profile">;
/** Whether you may wear it right now without paying. */
export const hasFrame = (s: Who, f: Frame) => (f.coins || f.credits ? s.profile.frames.includes(f.id) : s.level >= f.level && vipLevel(s.vip.spent) >= (f.vip ?? 0));

/** Drawings anybody can use. */
export const arts: { id: string; name: Text }[] = [
  { id: "cat", name: ["Kucing Montir", "Mechanic Cat"] }, { id: "tiger", name: ["Macan", "Tiger"] }, { id: "panda", name: ["Panda", "Panda"] }, { id: "robot", name: ["Robot", "Robot"] },
  { id: "racer", name: ["Pembalap", "Racer"] }, { id: "wheel", name: ["Pelek", "Rim"] }, { id: "piston", name: ["Piston", "Piston"] }, { id: "turbo", name: ["Turbo", "Turbo"] }, { id: "cup", name: ["Piala", "Cup"] }, { id: "flag", name: ["Bendera Finis", "Finish Flag"] },
];
/** What a photo is about, or null when this player cannot use it. */
export function readPhoto(s: Pick<State, "known" | "profile">, photo: string): { kind: "me" } | { kind: "own"; picture: string } | { kind: "car"; model: string } | { kind: "art"; id: string } | null {
  if (photo === "me") return { kind: "me" };
  if (photo === "own") return s.profile.face ? { kind: "own", picture: s.profile.face } : null;
  const [kind, id] = photo.split(":");
  if (kind === "car" && s.known.includes(id)) return { kind, model: id };
  return kind === "art" && arts.some((a) => a.id === id) ? { kind, id } : null;
}
/** The pictures of this garage: liveries, and the photo of the player. Everything else in the browser can go. */
export const pictureIds = (s: Pick<State, "prints" | "profile">) => [...s.prints.map((p) => p.id), ...(s.profile.face ? [s.profile.face] : [])];

export type Title = { id: string; name: Text; rarity: cat.Rarity; /** What it takes. */ how: Text; target: number; of: (s: State) => number };
const n = (event: cat.EventName) => (s: State) => s.counts[event] ?? 0, models = (list: readonly cat.CarModel[]) => (s: State) => list.filter((m) => s.known.includes(m.id)).length;
/** What was won with one kind of car. Electric cars have races of their own, and the better of the two counts. */
const inOne = <T,>(list: Record<string, T>, of: (x: T) => number) => Math.max(...[false, true].map((ev) => Object.entries(list).reduce((sum, [id, x]) => sum + (id.startsWith(cat.EV) === ev ? of(x) : 0), 0)));
const legends = cat.allCars.filter((c) => c.rarity === "legendary"), ferraris = cat.allCars.filter((c) => c.id.startsWith("ferrari-"));
/** Every title is earned by playing, and nothing it counts ever goes down, so a title never gets lost. */
export const titles: Title[] = [
  { id: NEW_TITLE, name: ["Anak Baru", "New Kid"], rarity: "common", how: ["Buka garasi pertamamu", "Open your first garage"], target: 1, of: () => 1 },
  { id: "helper", name: ["Montir Muda", "Young Mechanic"], rarity: "common", how: ["Selesaikan 25 pekerjaan", "Finish 25 jobs"], target: 25, of: n("job_collected") },
  { id: "rookie", name: ["Pembalap Kampung", "Village Racer"], rarity: "common", how: ["Menang 10 balapan", "Win 10 races"], target: 10, of: n("race_won") },
  { id: "painter", name: ["Tukang Cat", "Paint Fan"], rarity: "common", how: ["Cat mobil 10 kali", "Paint cars 10 times"], target: 10, of: n("car_painted") },
  { id: "shiny", name: ["Si Kinclong", "Squeaky Clean"], rarity: "common", how: ["Cuci mobil 15 kali", "Wash cars 15 times"], target: 15, of: n("car_washed") },
  { id: "courier", name: ["Kurir Andalan", "Trusty Courier"], rarity: "common", how: ["Selesaikan 30 antaran", "Finish 30 deliveries"], target: 30, of: n("delivery_done") },
  { id: "camera", name: ["Tukang Foto", "Shutterbug"], rarity: "common", how: ["Ambil 10 foto garasi", "Take 10 garage photos"], target: 10, of: n("photo_taken") },
  { id: "screwdriver", name: ["Dewa Obeng", "Screwdriver Wizard"], rarity: "uncommon", how: ["Selesaikan 150 pekerjaan", "Finish 150 jobs"], target: 150, of: n("job_collected") },
  { id: "asphalt", name: ["Raja Aspal", "King of Asphalt"], rarity: "uncommon", how: ["Menang 50 balapan", "Win 50 races"], target: 50, of: n("race_won") },
  { id: "shifter", name: ["Jari Kilat", "Lightning Fingers"], rarity: "uncommon", how: ["Oper gigi sempurna 100 kali", "Make 100 perfect shifts"], target: 100, of: n("perfect_shift") },
  { id: "collector", name: ["Kolektor Muda", "Young Collector"], rarity: "uncommon", how: ["Pernah punya 10 model mobil", "Have owned 10 car models"], target: 10, of: models(cat.allCars) },
  { id: "driver", name: ["Sopir Kesayangan", "Favorite Driver"], rarity: "uncommon", how: ["Selesaikan 25 jalan-jalan", "Finish 25 long trips"], target: 25, of: n("tour_done") },
  { id: "neighbor", name: ["Tetangga Idaman", "Dream Neighbor"], rarity: "uncommon", how: ["Kumpulkan 10 hati dari tetangga", "Collect 10 hearts from neighbors"], target: 10, of: (s) => hearts(s) },
  { id: "boss", name: ["Juragan Muda", "Young Boss"], rarity: "uncommon", how: ["Capai level 20", "Reach level 20"], target: 20, of: (s) => s.level },
  { id: "tuner", name: ["Tukang Ngebut", "Speed Freak"], rarity: "rare", how: ["Upgrade bagian mesin 40 kali", "Upgrade engine parts 40 times"], target: 40, of: n("engine_upgraded") },
  { id: "saver", name: ["Penyelamat Rongsok", "Wreck Rescuer"], rarity: "rare", how: ["Perbaiki 5 mobil rongsokan", "Restore 5 wrecks"], target: 5, of: n("car_restored") },
  { id: "gavel", name: ["Raja Palu", "Gavel King"], rarity: "rare", how: ["Menang 10 lelang", "Win 10 auctions"], target: 10, of: n("auction_won") },
  { id: "star", name: ["Bintang Kontes", "Show Star"], rarity: "rare", how: ["Juara satu 5 kali di kontes mobil", "Win 5 car shows"], target: 5, of: n("show_won") },
  { id: "guts", name: ["Nyali Baja", "Nerves of Steel"], rarity: "rare", how: ["Menang 5 taruhan mobil", "Win 5 races for cars"], target: 5, of: n("bet_won") },
  { id: "hero", name: ["Tokoh Utama", "Main Character"], rarity: "rare", how: ["Tamatkan 10 bab cerita", "Finish 10 story chapters"], target: 10, of: n("story_chapter") },
  { id: "regular", name: ["Anak Kopdar", "Meet Regular"], rarity: "uncommon", how: ["Ikut 10 kopdar atau Sunmori", "Join 10 car meets"], target: 10, of: n("meet_joined") },
  { id: "leader", name: ["Kapten Tim", "Team Captain"], rarity: "uncommon", how: ["Menang 15 balapan Grand Prix", "Win 15 Grand Prix races"], target: 15, of: n("prix_won") },
  { id: "cups", name: ["Lemari Piala", "Trophy Cabinet"], rarity: "epic", how: ["Rebut 25 piala Grand Prix", "Win 25 Grand Prix cups"], target: 25, of: n("prix_cup") },
  { id: "season", name: ["Juara Musim", "Season Champion"], rarity: "rare", how: ["Juara umum kejuaraan 3 kali", "Win 3 championships"], target: 3, of: n("champ_won") },
  { id: "classes", name: ["Juara Semua Kelas", "Champion of All Classes"], rarity: "epic", how: ["Medali emas di keempat kejuaraan", "Gold in all four championships"], target: leagues.length, of: (s) => inOne(s.champ.medals, (m) => (m[0] > 0 ? 1 : 0)) },
  { id: "roads", name: ["Pembuka Jalan", "Trailblazer"], rarity: "uncommon", how: ["Bereskan 12 rintangan di petualangan", "Deal with 12 obstacles on the adventure"], target: 12, of: n("block_cleared") },
  { id: "rival", name: ["Sahabat Aspal", "Friendly Rival"], rarity: "uncommon", how: ["Menang 10 kali lawan teman", "Beat your friends 10 times"], target: 10, of: n("duel_won") },
  { id: "pot", name: ["Raja Patungan", "King of the Pot"], rarity: "rare", how: ["Menangkan 5 balapan taruhan koin", "Win 5 coin races"], target: 5, of: n("pot_won") },
  { id: "high-pot", name: ["Dompet Tebal", "Deep Pockets"], rarity: "epic", how: ["Menangkan 25 balapan taruhan koin", "Win 25 coin races"], target: 25, of: n("pot_won") },
  { id: "fourbays", name: ["Bos Empat Lapak", "Boss of Four Bays"], rarity: "rare", how: ["Punya keempat jenis lapak khusus", "Own all four kinds of special bay"], target: specials.length, of: (s) => specials.filter((b) => s.items.some((x) => x.item === b.id)).length },
  { id: "wrench", name: ["Tangan Kilat", "Quick Hands"], rarity: "uncommon", how: ["Raih 10 medali emas ganti ban", "Win gold in 10 tire changes"], target: 10, of: n("tires_gold") },
  { id: "pit-chief", name: ["Kepala Pit", "Pit Chief"], rarity: "epic", how: [`Medali emas ganti ban di ketiga kelas`, `Gold in all three classes of the tire change`], target: tireClasses.length, of: (s) => s.tires.gold.length },
  { id: "traveler", name: ["Tukang Jalan", "Road Tripper"], rarity: "uncommon", how: ["Kumpulkan 15 cap di paspor", "Collect 15 stamps in the passport"], target: 15, of: (s) => stamped(s) },
  { id: "archipelago", name: ["Penjelajah Nusantara", "Archipelago Explorer"], rarity: "legendary", how: [`Kumpulkan semua ${places.length} cap di paspor`, `Collect all ${places.length} stamps in the passport`], target: places.length, of: (s) => stamped(s) },
  { id: "stickers", name: ["Tukang Tempel", "Sticker Fan"], rarity: "uncommon", how: ["Kumpulkan 12 stiker", "Collect 12 stickers"], target: 12, of: (s) => s.stickers.own.length },
  { id: "allstickers", name: ["Raja Stiker", "Sticker Champion"], rarity: "epic", how: [`Kumpulkan semua ${stickers.length} stiker dari ${shops.length} toko`, `Collect all ${stickers.length} stickers from ${shops.length} shops`], target: stickers.length, of: (s) => stickers.filter((x) => s.stickers.own.includes(x.id)).length },
  { id: "unbeaten", name: ["Tak Terkalahkan", "Unbeaten"], rarity: "epic", how: ["Menang 10 balapan berturut-turut", "Win 10 races in a row"], target: 10, of: (s) => s.stats.best.streak?.v ?? 0 },
  { id: "resident", name: ["Penghuni Garasi", "Lives in the Garage"], rarity: "rare", how: ["Main di 60 hari yang berbeda", "Play on 60 different days"], target: 60, of: (s) => s.stats.played },
  { id: "giver", name: ["Si Murah Hati", "Generous Heart"], rarity: "rare", how: ["Kirim 40 kado ke tetangga", "Send the neighbors 40 gifts"], target: 40, of: n("gift_sent") },
  { id: "beloved", name: ["Kesayangan Warga", "Darling of the Block"], rarity: "legendary", how: [`Kumpulkan ${BOWS.length} pita dari semua ${neighbors.length} tetangga`, `Collect all ${BOWS.length} bows from each of the ${neighbors.length} neighbors`], target: neighbors.length, of: (s) => Object.values(s.gifts.points).filter((p) => bowsFor(p) === BOWS.length).length },
  { id: "sideways", name: ["Jagoan Miring", "Sideways Ace"], rarity: "rare", how: ["Menangkan 10 balapan drift", "Win 10 drift races"], target: 10, of: n("drift_won") },
  { id: "leftturn", name: ["Raja Belok Kiri", "King of Left Turns"], rarity: "rare", how: ["Menangkan 10 balapan oval", "Win 10 oval races"], target: 10, of: n("oval_won") },
  { id: "insured", name: ["Nasabah Teladan", "Model Customer"], rarity: "rare", how: ["Ajukan 5 klaim asuransi", "Make 5 insurance claims"], target: 5, of: (s) => s.insure.claims },
  { id: "fleetboss", name: ["Raja Armada", "King of the Fleet"], rarity: "epic", how: ["Punya 12 kendaraan usaha", "Own 12 business vehicles"], target: 12, of: (s) => fleetOf(s, Infinity).length },
  { id: "truckboss", name: ["Juragan Truk", "Truck Boss"], rarity: "rare", how: [`Sewakan truk ${truckRanks[2].at} kali`, `Rent out trucks ${truckRanks[2].at} times`], target: truckRanks[2].at, of: (s) => s.fleet.rentals },
  { id: "bigrig", name: ["Raja Jalan Raya", "King of the Highway"], rarity: "legendary", how: ["Punya UD Trucks di Nadh Truck", "Own a UD at Nadh Truck"], target: 1, of: (s) => s.fleet.cars.filter((c) => c.kind === "ud").length },
  { id: "sirens", name: ["Juragan Ambulans", "Ambulance Boss"], rarity: "rare", how: [`Sewakan ambulans ${aidRanks[2].at} kali`, `Rent out ambulances ${aidRanks[2].at} times`], target: aidRanks[2].at, of: (s) => s.aid.rentals },
  { id: "firstclassaid", name: ["Penolong Kelas Atas", "First Class Helper"], rarity: "legendary", how: ["Punya ambulans Toyota Alphard 2026", "Own a Toyota Alphard 2026 ambulance"], target: 1, of: (s) => s.aid.cars.filter((c) => c.kind === "alphard").length },
  { id: "travelboss", name: ["Juragan Travel", "Travel Boss"], rarity: "rare", how: [`Antar ${travelRanks[2].at} penumpang travel`, `Take ${travelRanks[2].at} riders with your travel vans`], target: travelRanks[2].at, of: (s) => s.travel.riders },
  { id: "tollking", name: ["Raja Jalan Tol", "King of the Toll Road"], rarity: "legendary", how: [`Punya ${vanSpots.length} travel yang semuanya Toyota Hiace`, `Own ${vanSpots.length} travel vans, all of them a Toyota Hiace`], target: vanSpots.length, of: (s) => s.travel.vans.filter((v) => v.kind === "hiace").length },
  { id: "taxidriver", name: ["Sopir Taxi Online", "Online Taxi Driver"], rarity: "uncommon", how: ["Antar 10 penumpang taxi online", "Drive 10 online taxi passengers"], target: 10, of: (s) => s.taxi.rides },
  { id: "taxilegend", name: ["Raja Taxi Online", "Online Taxi King"], rarity: "legendary", how: [`Antar ${taxiRanks[4].at} penumpang dengan rating 4,5 ke atas`, `Drive ${taxiRanks[4].at} passengers with a rating of 4.5 or more`], target: taxiRanks[4].at, of: (s) => s.taxi.good },
  { id: "licensed", name: ["Sopir Bersertifikat", "Licensed Driver"], rarity: "uncommon", how: ["Dapatkan SIM Perunggu di sekolah mengemudi", "Earn the Bronze License at the driving school"], target: 1, of: (s) => Math.min(1, licensesOf(s)) },
  { id: "goldlicense", name: ["Pemegang SIM Emas", "Gold License Holder"], rarity: "epic", how: ["Dapatkan ketiga SIM di sekolah mengemudi", "Earn all three licenses at the driving school"], target: licenses.length, of: licensesOf },
  { id: "teacher", name: ["Calon Instruktur", "Future Instructor"], rarity: "legendary", how: [`Raih 3 bintang di semua ${lessons.length} pelajaran mengemudi`, `Earn 3 stars in all ${lessons.length} driving lessons`], target: lessons.length, of: (s) => lessons.filter((l) => lessonStars(s, l.id) === 3).length },
  { id: "powerhouse", name: ["Penjinak Badai", "Storm Tamer"], rarity: "epic", how: [`Tunjukkan ${marks.at(-1)!.hp} HP di uji tenaga`, `Show ${marks.at(-1)!.hp} HP on the dyno`], target: marks.at(-1)!.hp, of: (s) => s.dyno.top },
  { id: "dragking", name: ["Raja Drag", "Drag King"], rarity: "legendary", how: [`Kalahkan semua ${strips.length * rungs.length} lawan drag jarak`, `Beat all ${strips.length * rungs.length} rivals of the distance races`], target: strips.length * rungs.length, of: (s) => inOne(s.strip.won, (n) => n) },
  { id: "ovalking", name: ["Penguasa Oval", "Master of the Ovals"], rarity: "legendary", how: [`Juara 1 di semua ${ovals.length} oval`, `Finish first on all ${ovals.length} ovals`], target: ovals.length, of: (s) => inOne(s.oval.best, (x) => (x === 1 ? 1 : 0)) },
  { id: "driftking", name: ["Raja Drift", "Drift King"], rarity: "legendary", how: [`Raih 3 bintang di semua ${tracks.length} lintasan drift`, `Earn 3 stars on all ${tracks.length} drift courses`], target: tracks.length, of: (s) => inOne(s.drift.stars, (x) => (x === 3 ? 1 : 0)) },
  { id: "bookworm", name: ["Kutu Buku Mobil", "Car Bookworm"], rarity: "uncommon", how: ["Jawab 60 soal kuis dengan benar", "Answer 60 quiz questions right"], target: 60, of: n("quiz_right") },
  { id: "professor", name: ["Profesor Mobil", "Professor of Cars"], rarity: "epic", how: [`Kenali semua ${cat.allCars.length} mobil di kuis`, `Know all ${cat.allCars.length} cars in the quiz`], target: cat.allCars.length, of: (s) => s.quiz.known.length },
  { id: "projectionist", name: ["Juru Putar Film", "Projectionist"], rarity: "uncommon", how: ["Putar 25 film di bioskop drive-in", "Show 25 films at the drive-in"], target: 25, of: n("show_done") },
  { id: "premiere", name: ["Raja Layar Lebar", "King of the Big Screen"], rarity: "epic", how: [`Raih 3 bintang untuk semua ${films.length} film`, `Earn 3 stars for all ${films.length} films`], target: films.length, of: (s) => Object.values(s.cinema.best).filter((x) => x === 3).length },
  { id: "sponsored", name: ["Bintang Iklan", "Poster Star"], rarity: "rare", how: ["Selesaikan 5 kontrak sponsor tanpa minggu yang terlewat", "Finish 5 sponsor contracts without missing a week"], target: 5, of: (s) => Object.values(s.sponsor.trust).reduce((n, x) => n + x, 0) },
  { id: "ambassador", name: ["Duta Merek", "Brand Ambassador"], rarity: "legendary", how: [`Dapat ${SPONSOR.stars} bintang kepercayaan dari 5 merek`, `Earn ${SPONSOR.stars} stars of trust from 5 brands`], target: 5, of: (s) => brands.filter((b) => trustOf(s, b.id) === SPONSOR.stars).length },
  { id: "dreamer", name: ["Perancang Impian", "Dream Designer"], rarity: "rare", how: ["Wujudkan 10 mobil impian tetangga", "Build 10 dream cars for the neighbors"], target: 10, of: (s) => framed(s) },
  { id: "dreammaker", name: ["Tangan Ajaib", "Magic Hands"], rarity: "legendary", how: [`Dapat 3 bintang untuk semua ${dreams.length} mobil impian`, `Get 3 stars for all ${dreams.length} dream cars`], target: dreams.length, of: (s) => framed(s, 3) },
  { id: "chauffeur", name: ["Sopir Bintang", "Driver to the Stars"], rarity: "rare", how: [`Antar semua ${celebs.length} tamu istimewa`, `Drive all ${celebs.length} special guests`], target: celebs.length, of: (s) => Object.keys(s.celeb.book).length },
  { id: "starfriend", name: ["Sahabat Para Bintang", "Friend of the Famous"], rarity: "legendary", how: [`Jadi sahabat semua ${celebs.length} tamu istimewa`, `Become best friends with all ${celebs.length} special guests`], target: celebs.length, of: bestFriends },
  { id: "founder", name: ["Pengusaha Muda", "Young Entrepreneur"], rarity: "rare", how: ["Punya 5 usaha di kota usaha", "Own 5 businesses in the business town"], target: 5, of: (s) => Object.keys(s.business.plots).length },
  { id: "mayor", name: ["Wali Kota", "The Mayor"], rarity: "legendary", how: [`Naikkan semua ${kinds.length} usaha ke tingkat ${BIZ.max}`, `Bring all ${kinds.length} businesses to level ${BIZ.max}`], target: kinds.length * BIZ.max, of: (s) => stars(s, 0) },
  { id: "album", name: ["Juru Kamera", "Camera Operator"], rarity: "uncommon", how: ["Penuhi 3 halaman album", "Fill 3 pages of the album"], target: 3, of: (s) => s.album.done.length },
  { id: "album-all", name: ["Fotografer Keliling", "Roving Photographer"], rarity: "legendary", how: [`Penuhi semua ${pages.length} halaman album`, `Fill all ${pages.length} pages of the album`], target: pages.length, of: (s) => s.album.done.length },
  { id: "sets", name: ["Pemburu Koleksi", "Set Hunter"], rarity: "rare", how: ["Lengkapi 4 koleksi mobil", "Complete 4 car sets"], target: 4, of: (s) => s.sets.length },
  { id: "curator", name: ["Kurator Agung", "Grand Curator"], rarity: "legendary", how: [`Lengkapi semua ${carSets.length} koleksi mobil`, `Complete all ${carSets.length} car sets`], target: carSets.length, of: (s) => s.sets.length },
  { id: "known", name: ["Kenal Semua Orang", "Knows Everybody"], rarity: "rare", how: [`Kenal ${members.length} orang di kopdar`, `Know ${members.length} people from the meets`], target: members.length, of: (s) => Object.keys(s.kopdar.friends).length },
  { id: "famous", name: ["Selebritas Kota", "City Celebrity"], rarity: "epic", how: [`Kumpulkan ${ranks[5].at} ketenaran`, `Collect ${ranks[5].at} fame`], target: ranks[5].at, of: (s) => s.kopdar.fame },
  { id: "loyal", name: ["Setia Garasi", "Garage Loyal"], rarity: "rare", how: ["Ambil bonus harian 30 kali", "Take the daily bonus 30 times"], target: 30, of: (s) => s.daily.days },
  { id: "vip", name: ["Tamu Kehormatan", "Guest of Honor"], rarity: "rare", how: ["Capai VIP 3", "Reach VIP 3"], target: 3, of: (s) => vipLevel(s.vip.spent) },
  { id: "town", name: ["Penguasa Kota", "Ruler of the City"], rarity: "epic", how: [`Kalahkan semua lawan di ${cat.spots.length} tempat balap`, `Beat everybody at the ${cat.spots.length} racing places`], target: cat.spots.length, of: n("spot_cleared") },
  { id: "drag", name: ["Dewa Drag", "Drag God"], rarity: "epic", how: ["Menang 200 balapan", "Win 200 races"], target: 200, of: n("race_won") },
  { id: "museum", name: ["Penjaga Museum", "Museum Keeper"], rarity: "epic", how: ["Pernah punya 25 model mobil", "Have owned 25 car models"], target: 25, of: models(cat.allCars) },
  { id: "ferrari", name: ["Pencinta Ferrari", "Ferrari Lover"], rarity: "epic", how: ["Pernah punya 5 model Ferrari", "Have owned 5 Ferrari models"], target: 5, of: models(ferraris) },
  { id: "tycoon", name: ["Juragan Besar", "Big Boss"], rarity: "epic", how: ["Capai level 50", "Reach level 50"], target: 50, of: (s) => s.level },
  { id: "gold", name: ["Sahabat Emas", "Golden Friend"], rarity: "epic", how: ["Capai VIP 6", "Reach VIP 6"], target: 6, of: (s) => vipLevel(s.vip.spent) },
  { id: "hunter", name: ["Pemburu Legenda", "Legend Hunter"], rarity: "legendary", how: [`Pernah punya semua ${legends.length} mobil Legendary`, `Have owned all ${legends.length} legendary cars`], target: legends.length, of: models(legends) },
  { id: "everything", name: ["Raja Koleksi", "King of Collectors"], rarity: "legendary", how: [`Pernah punya semua ${cat.allCars.length} model mobil`, `Have owned all ${cat.allCars.length} car models`], target: cat.allCars.length, of: models(cat.allCars) },
  { id: "story", name: ["Legenda Jalanan", "Street Legend"], rarity: "legendary", how: ["Tamatkan 60 bab cerita", "Finish 60 story chapters"], target: 60, of: n("story_chapter") },
  { id: "sultan", name: ["Sultan Garasi", "Sultan of Garages"], rarity: "legendary", how: ["Capai VIP 10", "Reach VIP 10"], target: 10, of: (s) => vipLevel(s.vip.spent) },
  ...diffs.map((x, i): Title => ({ id: `nascar-${x.id}`, name: [["Juara Dunia NASCAR (Easy)", "NASCAR World Champion (Easy)"], ["Juara Dunia NASCAR (Medium)", "NASCAR World Champion (Medium)"], ["Raja Dunia NASCAR (Hard)", "NASCAR World King (Hard)"]][i] as [string, string], rarity: (["rare", "epic", "legendary"] as const)[i], how: [`Jadi juara dunia NASCAR di ${x.name[0]}`, `Become NASCAR world champion on ${x.name[1]}`], target: 1, of: (s) => titlesOf(s.nascar, x.id) })),
  ...f1Diffs.map((x, i): Title => ({ id: `f1-${x.id}`, name: [["Juara Dunia F1 (Easy)", "F1 World Champion (Easy)"], ["Juara Dunia F1 (Medium)", "F1 World Champion (Medium)"], ["Raja Dunia F1 (Hard)", "F1 World King (Hard)"]][i] as [string, string], rarity: (["rare", "epic", "legendary"] as const)[i], how: [`Jadi juara dunia F1 di ${x.name[0]}`, `Become F1 world champion on ${x.name[1]}`], target: 1, of: (s) => f1Titles(s.f1, x.id) })),
  { id: "eternal", name: ["Legenda Garasi", "Garage Legend"], rarity: "legendary", how: ["Capai level 100", "Reach level 100"], target: 100, of: (s) => s.level },
  { id: "polar", name: ["Penguasa Kutub", "Ruler of the Poles"], rarity: "epic", how: ["Selesaikan 500 servis AC", "Finish 500 AC services"], target: 500, of: n("ac_done") },
  { id: "voltage", name: ["Raja Setrum", "Voltage King"], rarity: "epic", how: ["Selesaikan 500 mobil di bengkel kelistrikan", "Finish 500 cars at the electrics shop"], target: 500, of: n("volt_done") },
  { id: "workshop", name: ["Juragan Bengkel", "Workshop Boss"], rarity: "epic", how: ["Selesaikan 500 kendaraan di bengkel mobilmu", "Finish 500 vehicles at your workshop"], target: 500, of: n("repair_done") },
  { id: "dealmaker", name: ["Jago Nego", "Master of Deals"], rarity: "rare", how: ["Menangkan 10 nego gaji di atas tarif normal", "Win 10 pay talks above the usual rate"], target: 10, of: n("side_deal") },
  { id: "beyond", name: ["Dewa Garasi", "Garage Deity"], rarity: "legendary", how: ["Capai level 200", "Reach level 200"], target: cat.MAX_LEVEL, of: (s) => s.level },
];
export const title = (id: string) => { const x = titles.find((y) => y.id === id); if (!x) throw new Error(`Unknown title: ${id}`); return x; };
export const hasTitle = (s: State, x: Title) => x.of(s) >= x.target;
export const myTitles = (s: State) => titles.filter((x) => hasTitle(s, x));
export const newTitles = (s: State) => myTitles(s).filter((x) => !s.profile.seen.includes(x.id));

/** All hearts from the neighbors. */
export function hearts(s: Pick<State, "hood">) { return Object.values(s.hood.friends).reduce((sum, days) => sum + heartsFor(days), 0); }
/** The car on the page: the chosen one, or the strongest when it is gone. */
export const mainCar = (s: Pick<State, "cars" | "profile">, id = s.profile.car) => s.cars.find((c) => c.id === id) ?? strongest(s)[0];
export const strongest = (s: Pick<State, "cars">) => [...s.cars].sort((a, b) => carPower(b) - carPower(a));
/** Eight digits that stay the same for as long as the garage does. Nobody hands them out, so they are only for show. */
export const playerNumber = (s: Pick<State, "dare">) => String(10_000_000 + (s.dare.seed % 90_000_000));
/** What a new name costs in gems. The first one is free, and always from a VIP level on. */
export const RENAME = 5;
export const renameCost = (s: Pick<State, "profile" | "vip">) => (!s.profile.renamed || vipLevel(s.vip.spent) >= VIP.rename ? 0 : RENAME);

const collectors: { at: number; name: Text }[] = [{ at: 0, name: ["Kolektor Baru", "New Collector"] }, { at: 5, name: ["Kolektor Rajin", "Keen Collector"] }, { at: 12, name: ["Kolektor Ahli", "Expert Collector"] }, { at: 22, name: ["Kolektor Elite", "Elite Collector"] }, { at: 32, name: ["Kolektor Agung", "Grand Collector"] }, { at: cat.allCars.length, name: ["Kolektor Sejati", "True Collector"] }];
export const collectorOf = (known: number) => collectors.findLast((x) => known >= x.at)!;
