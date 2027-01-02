// The big pool behind the daily and weekly missions. A day and a week start with the same five as ever and go on with ten more from here.
// Only things that can be done again and again are asked for, never something you can run out of, and nothing that is still closed at your level.
import * as cat from "./catalog.ts";
import { random } from "./race.ts";
import type { Text } from "./i18n";

export type Task = cat.Mission & { level: number };
/** How many a day and a week have, as soon as enough is open. */
export const TASKS = 15;
/** One thing to do, in several sizes: [how often, coins, level, gems]. A day has at most one size of each. */
type Size = [number, number, number] | [number, number, number, number];
type Kind = { event: cat.EventName; say: (n: number) => Text; day?: Size[]; week?: Size[] };
/** The bigger the size, the more XP on top of the coins. It grows with the level, like the XP a level asks for. */
const XP = { day: [8, 16, 28, 40], week: [50, 100, 160, 220] };
export const taskXp = (xp: number, level: number) => Math.round(xp * (1 + level * 0.03));
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`), many = (n: number, one: string, more = `${one}s`) => (n === 1 ? `1 ${one}` : `${n} ${more}`);
const kinds: Kind[] = [
  // The workshop
  { event: "job_collected", say: (n) => [`Selesaikan ${n} pekerjaan`, `Finish ${many(n, "job")}`], day: [[4, 180, 1], [6, 260, 5], [9, 380, 12]], week: [[30, 1500, 4], [45, 2200, 10], [60, 3000, 18]] },
  { event: "job_started", say: (n) => [`Mulai ${n} pekerjaan`, `Start ${many(n, "job")}`], day: [[3, 110, 1], [6, 180, 5], [9, 260, 12]], week: [[25, 900, 1], [40, 1400, 8]] },
  { event: "quick_collected", say: (n) => [`Dapat bonus cepat ${n} kali`, `Get the quick bonus ${times(n)}`], day: [[1, 90, 1], [2, 140, 1], [4, 260, 6]], week: [[8, 800, 1], [15, 1500, 6]] },
  { event: "special_job", say: (n) => [`Selesaikan ${n} pekerjaan di lapak khususnya`, `Finish ${many(n, "job")} in the bay made for ${n === 1 ? "it" : "them"}`], day: [[1, 150, 9], [3, 300, 12]], week: [[8, 1300, 9], [15, 2200, 14]] },
  { event: "tires_changed", say: (n) => [`Main ganti ban ${n} kali`, `Play the tire change ${times(n)}`], day: [[1, 100, 2], [2, 150, 2], [4, 260, 6]], week: [[8, 1000, 2], [15, 1700, 8]] },
  { event: "tires_gold", say: (n) => [`Raih ${n} medali emas ganti ban`, `Win ${many(n, "gold medal")} in the tire change`], day: [[1, 220, 4], [2, 340, 10]], week: [[4, 1300, 4], [8, 2200, 10]] },
  // On the road
  { event: "delivery_done", say: (n) => [`Antar ${n} barang`, `Make ${n === 1 ? "a delivery" : `${n} deliveries`}`], day: [[1, 90, 1], [3, 200, 3], [5, 320, 9]], week: [[15, 1500, 4], [25, 2300, 10]] },
  { event: "tour_done", say: (n) => [`Selesaikan ${n} jalan-jalan`, `Finish ${many(n, "long trip")}`], day: [[1, 220, 3], [2, 360, 9]], week: [[5, 2000, 6], [8, 3000, 12]] },
  { event: "engine_built", say: (n) => [`Rakit ${n} mesin`, `Build ${n === 1 ? "an engine" : `${n} engines`}`], day: [[1, 260, 7], [2, 460, 10]], week: [[5, 1800, 7], [12, 3200, 13]] },
  { event: "engine_perfect", say: (n) => [`Dapat 3 bintang saat merakit mesin ${n} kali`, `Get 3 stars for building an engine ${times(n)}`], day: [[1, 320, 8]], week: [[3, 1900, 8]] },
  { event: "tow_done", say: (n) => [`Derek ${n} mobil mogok`, `Tow ${n === 1 ? "a car" : `${n} cars`} that broke down`], day: [[1, 220, 6], [3, 420, 9]], week: [[6, 1700, 6], [14, 3000, 12]] },
  { event: "tow_perfect", say: (n) => [`Dapat 3 bintang saat menderek ${n} kali`, `Get 3 stars for towing ${times(n)}`], day: [[1, 300, 8]], week: [[4, 1800, 8]] },
  { event: "car_rented", say: (n) => [`Sewakan mobil ${n} kali`, `Rent out a car ${times(n)}`], day: [[1, 200, 5], [2, 330, 9]], week: [[5, 1500, 5], [10, 2600, 12]] },
  { event: "celeb_ride", say: (n) => [`Antar ${n} tamu istimewa`, `Drive ${many(n, "special guest")}`], day: [[1, 220, 6], [2, 340, 10]], week: [[5, 1500, 6], [10, 2600, 12]] },
  { event: "celeb_perfect", say: (n) => [`Dapat 3 bintang dari tamu istimewa ${n} kali`, `Get 3 stars from a special guest ${times(n)}`], day: [[1, 300, 8]], week: [[3, 1600, 8]] },
  // Races
  { event: "race_run", say: (n) => [`Ikut ${n} balapan atau latihan`, `Run ${many(n, "race")} or practice laps`], day: [[2, 90, 1], [5, 180, 4], [8, 280, 10]], week: [[20, 1100, 1], [35, 1900, 8]] },
  { event: "race_won", say: (n) => [`Menang ${n} balapan`, `Win ${many(n, "race")}`], day: [[1, 120, 1], [3, 260, 5], [5, 400, 12]], week: [[15, 1800, 5], [25, 2800, 12]] },
  { event: "perfect_shift", say: (n) => [`Oper gigi sempurna ${n} kali`, `Make ${many(n, "perfect shift")}`], day: [[3, 100, 1], [8, 220, 5], [14, 340, 12]], week: [[40, 1400, 5], [60, 2100, 12]] },
  { event: "street_won", say: (n) => [`Menang ${n} kali di peta kota`, `Win ${times(n)} on the town map`], day: [[1, 180, 1], [2, 300, 6]], week: [[6, 1200, 2], [10, 1900, 8]] },
  { event: "duel_run", say: (n) => [`Balapan lawan teman ${n} kali`, `Race a friend ${times(n)}`], day: [[1, 120, 1], [2, 190, 3], [4, 300, 9]], week: [[8, 1100, 2], [15, 1900, 9]] },
  { event: "duel_won", say: (n) => [`Kalahkan teman ${n} kali`, `Beat a friend ${times(n)}`], day: [[1, 180, 2], [2, 280, 6]], week: [[5, 1300, 3], [10, 2300, 9]] },
  { event: "pot_entered", say: (n) => [`Ikut ${n} balapan taruhan koin`, `Enter ${many(n, "coin race")}`], day: [[1, 220, 4]], week: [[4, 1500, 4], [7, 2400, 10]] },
  { event: "drift_run", say: (n) => [`Ikut ${n} balapan drift`, `Run ${many(n, "drift race")}`], day: [[1, 130, 4], [2, 210, 5], [3, 300, 10]], week: [[8, 1300, 4], [14, 2100, 10]] },
  { event: "drift_won", say: (n) => [`Menangkan ${n} balapan drift`, `Win ${many(n, "drift race")}`], day: [[1, 240, 5], [2, 360, 12]], week: [[4, 1500, 5], [8, 2500, 12]] },
  { event: "drift_perfect", say: (n) => [`Ngedrift sempurna di ${n} tikungan`, `Drift perfectly through ${many(n, "bend")}`], day: [[3, 170, 4], [6, 280, 9]], week: [[20, 1400, 5], [40, 2400, 12]] },
  { event: "strip_run", say: (n) => [`Ikut ${n} drag jarak`, `Run ${many(n, "distance drag race")}`], day: [[1, 160, 3], [3, 300, 4]], week: [[8, 1500, 3], [15, 2600, 8]] },
  { event: "bus_trip", say: (n) => [`Berangkatkan bus ${n} kali`, `Send out ${many(n, "coach", "coaches")}`], day: [[2, 240, 8], [5, 520, 11]], week: [[15, 2000, 8], [30, 3400, 13]] },
  { event: "carwash_done", say: (n) => [`Cuci ${n} mobil di cucianmu`, `Wash ${many(n, "car")} at your car wash`], day: [[4, 180, 5], [10, 360, 8]], week: [[30, 1700, 5], [60, 2900, 10]] },
  { event: "interior_done", say: (n) => [`Selesaikan ${n} pengerjaan interior`, `Finish ${many(n, "job")} at your interior shop`], day: [[2, 200, 8], [5, 420, 11]], week: [[14, 1900, 8], [30, 3200, 13]] },
  { event: "ac_done", say: (n) => [`Selesaikan ${n} servis AC di bengkelmu`, `Finish ${many(n, "service")} at your AC shop`], day: [[5, 220, 9], [15, 480, 12], [30, 760, 25]], week: [[40, 2000, 9], [120, 4000, 14, 1], [250, 6500, 30, 2]] },
  { event: "volt_done", say: (n) => [`Selesaikan ${n} mobil di bengkel kelistrikanmu`, `Finish ${many(n, "car")} at your electrics shop`], day: [[5, 230, 10], [14, 480, 13], [26, 760, 26]], week: [[35, 2000, 10], [100, 4000, 15, 1], [200, 6500, 30, 2]] },
  { event: "repair_done", say: (n) => [`Selesaikan ${n} kendaraan di bengkel mobilmu`, `Finish ${many(n, "vehicle")} at your workshop`], day: [[5, 240, 11], [14, 500, 14], [26, 780, 26]], week: [[35, 2100, 11], [100, 4200, 16, 1], [200, 6800, 30, 2]] },
  { event: "ac_bus", say: (n) => [`Servis AC ${n} bus`, `Service the AC of ${many(n, "coach", "coaches")}`], day: [[1, 200, 9], [3, 420, 14]], week: [[8, 2100, 9], [20, 3800, 18, 1]] },
  { event: "ac_promo", say: (n) => [`Layani ${n} pelanggan promo di bengkel AC`, `Serve ${many(n, "customer")} who came for an AC promotion`], week: [[6, 1800, 10], [25, 3600, 16, 1]] },
  { event: "side_done", say: (n) => [`Selesaikan ${n} side job`, `Finish ${many(n, "side job")}`], day: [[1, 160, 3], [2, 320, 6], [4, 620, 15]], week: [[6, 1700, 3], [14, 3300, 10, 1]] },
  { event: "side_deal", say: (n) => [`Menangkan ${n} nego gaji di atas tarif normal`, `Win ${many(n, "pay talk")} above the usual rate`], day: [[1, 260, 6]], week: [[3, 1700, 6], [7, 3200, 15, 1]] },
  { event: "dealer_served", say: (n) => [`Servis mobil di dealer resmi ${n} kali`, `Have a car serviced at a dealer ${times(n)}`], day: [[1, 240, 7]], week: [[3, 1500, 7], [6, 2600, 14]] },
  { event: "hrd_hired", say: (n) => [`Rekrut ${n} karyawan dealer`, `Hire ${many(n, "person", "people")} for the dealers`], day: [[1, 220, 10]], week: [[4, 1900, 10]] },
  { event: "food_truck", say: (n) => [`Sewakan food truck ${n} kali`, `Rent out a food truck ${times(n)}`], week: [[2, 1500, 8], [5, 2700, 13]] },
  { event: "audio_done", say: (n) => [`Selesaikan ${n} pemasangan audio`, `Finish ${many(n, "job")} at your audio shop`], day: [[2, 200, 7], [5, 420, 10]], week: [[14, 1900, 7], [30, 3200, 12]] },
  { event: "angkot_rented", say: (n) => [`Sewakan angkot ${n} kali`, `Rent out ${many(n, "angkot")}`], day: [[1, 170, 6], [3, 380, 9]], week: [[8, 1600, 6], [16, 2700, 11]] },
  { event: "truck_rented", say: (n) => [`Sewakan truk ${n} kali`, `Rent out ${many(n, "truck")}`], day: [[1, 190, 6], [3, 420, 9]], week: [[8, 1800, 6], [16, 3000, 11]] },
  { event: "ambulance_rented", say: (n) => [`Sewakan ambulans ${n} kali`, `Rent out ${many(n, "ambulance")}`], day: [[1, 180, 6], [3, 400, 9]], week: [[8, 1700, 6], [16, 2900, 11]] },
  { event: "travel_trip", say: (n) => [`Berangkatkan travel ${n} kali`, `Send out ${many(n, "travel van")}`], day: [[2, 180, 4], [4, 380, 8]], week: [[14, 1700, 4], [28, 2900, 10]] },
  { event: "travel_full", say: (n) => [`Berangkatkan ${n} travel yang penuh`, `Send out ${many(n, "full travel van")}`], day: [[2, 220, 5]], week: [[10, 1700, 5]] },
  { event: "taxi_ride", say: (n) => [`Antar ${n} penumpang taxi online`, `Drive ${many(n, "taxi passenger")}`], day: [[1, 120, 3], [3, 280, 5], [5, 420, 9]], week: [[12, 1700, 3], [25, 2900, 9]] },
  { event: "taxi_perfect", say: (n) => [`Dapat rating 5,0 dari ${n} penumpang`, `Get a rating of 5.0 from ${many(n, "passenger")}`], day: [[1, 220, 5]], week: [[5, 1700, 5]] },
  { event: "lesson_done", say: (n) => [`Lulus ${n} pelajaran mengemudi`, `Pass ${many(n, "driving lesson")}`], day: [[1, 140, 2], [3, 320, 4]], week: [[7, 1300, 2], [14, 2300, 8]] },
  { event: "lesson_perfect", say: (n) => [`Dapat 3 bintang di sekolah mengemudi ${n} kali`, `Get 3 stars at the driving school ${times(n)}`], day: [[1, 220, 4]], week: [[4, 1500, 4]] },
  { event: "dyno_run", say: (n) => [`Uji tenaga ${n} kali`, `Run ${many(n, "power test")}`], day: [[1, 150, 5], [3, 320, 6]], week: [[7, 1400, 5], [15, 2500, 10]] },
  { event: "oval_run", say: (n) => [`Ikut ${n} balapan oval`, `Run ${many(n, "oval race")}`], day: [[1, 160, 6], [2, 270, 8]], week: [[6, 1500, 6], [12, 2600, 12]] },
  { event: "oval_podium", say: (n) => [`Masuk 3 besar di oval ${n} kali`, `Finish in the top 3 on an oval ${times(n)}`], day: [[1, 240, 6], [2, 380, 12]], week: [[4, 1700, 6], [8, 2800, 12]] },
  { event: "pit_perfect", say: (n) => [`Pit stop sempurna ${n} kali`, `Make ${many(n, "perfect pit stop")}`], day: [[1, 280, 8]], week: [[3, 1700, 8]] },
  { event: "prix_won", say: (n) => [`Menang ${n} balapan Grand Prix`, `Win ${many(n, "Grand Prix race")}`], week: [[2, 1300, 6], [5, 2600, 12]] },
  { event: "champ_race", say: (n) => [`Jadi tercepat di ${n} seri kejuaraan`, `Win ${many(n, "championship race")}`], week: [[1, 1000, 5], [3, 2200, 12]] },
  { event: "pit_raced", say: (n) => [`Balapan ${n} kali bersama kru balap`, `Race ${times(n)} with your race crew`], day: [[2, 170, 7], [4, 280, 10]], week: [[10, 1400, 7], [20, 2300, 12]] },
  // Cars and the garage
  { event: "car_washed", say: (n) => [`Cuci mobil ${n} kali`, `Wash cars ${times(n)}`], day: [[1, 110, 1], [2, 190, 5]], week: [[5, 900, 1], [10, 1600, 6]] },
  { event: "car_painted", say: (n) => [`Cat ${n} mobil`, `Paint ${many(n, "car")}`], day: [[1, 600, 3]], week: [[2, 1700, 3], [4, 3200, 9]] },
  { event: "plate_on", say: (n) => [`Pasang ${n} pelat nomor baru`, `Put on ${many(n, "new number plate")}`], day: [[1, 90, 2]], week: [[3, 600, 2]] },
  { event: "item_bought", say: (n) => [`Beli ${n} barang garasi`, `Buy ${many(n, "garage item")}`], day: [[1, 160, 1], [2, 260, 5]], week: [[4, 1100, 2], [8, 2000, 9]] },
  { event: "photo_taken", say: (n) => [`Ambil ${n} foto`, `Take ${many(n, "photo")}`], day: [[2, 110, 1], [4, 170, 4]], week: [[8, 800, 1], [15, 1300, 6]] },
  { event: "car_photo", say: (n) => [`Foto mobilmu ${n} kali`, `Photograph your cars ${times(n)}`], day: [[1, 100, 1], [3, 180, 4]], week: [[6, 800, 1], [12, 1400, 6]] },
  { event: "chest_opened", say: (n) => [`Buka peti emas ${n} kali`, `Open the gold chest ${times(n)}`], day: [[1, 90, 1], [2, 150, 1], [3, 220, 5]], week: [[8, 900, 1], [16, 1700, 5]] },
  { event: "junk_dug", say: (n) => [`Gali rongsokan ${n} kali`, `Search the scrap heaps ${times(n)}`], day: [[2, 140, 6], [5, 250, 7]], week: [[12, 1200, 6], [25, 2100, 9]] },
  // People and places
  { event: "chore_done", say: (n) => [`Kerjakan ${n} tugas di rumah tetangga`, `Do ${many(n, "chore")} for the neighbors`], day: [[2, 110, 1], [5, 220, 4], [8, 330, 9]], week: [[25, 1700, 5], [40, 2500, 10]] },
  { event: "neighbor_helped", say: (n) => [`Bereskan semua tugas di ${n} rumah tetangga`, `Finish every chore at ${many(n, "neighbor's house", "neighbors' houses")}`], day: [[1, 150, 1], [2, 240, 4], [3, 340, 6]], week: [[5, 1200, 1], [12, 2200, 6]] },
  { event: "gift_sent", say: (n) => [`Kirim ${n} kado`, `Send ${many(n, "gift")}`], day: [[1, 170, 3], [2, 280, 5]], week: [[6, 1500, 3], [12, 2600, 9]] },
  { event: "gift_loved", say: (n) => [`Kirim ${n} kado yang paling disukai`, `Send ${many(n, "gift")} they love`], day: [[1, 260, 5]], week: [[3, 1600, 5]] },
  { event: "meet_joined", say: (n) => [`Datang ke ${n} kopdar`, `Go to ${many(n, "coffee meet")}`], week: [[1, 700, 3], [2, 1300, 5]] },
  { event: "dream_done", say: (n) => [`Selesaikan ${n} mobil impian`, `Finish ${many(n, "dream car")}`], day: [[1, 160, 2], [2, 270, 4]], week: [[6, 1500, 2], [12, 2600, 8]] },
  { event: "dream_perfect", say: (n) => [`Dapat 3 bintang di garasi impian ${n} kali`, `Get 3 stars in the dream garage ${times(n)}`], day: [[1, 230, 3], [2, 360, 7]], week: [[4, 1600, 3], [8, 2600, 9]] },
  { event: "dream_memory", say: (n) => [`Selesaikan ${n} mobil impian dari ingatan`, `Finish ${many(n, "dream car")} from memory`], day: [[1, 260, 5]], week: [[3, 1500, 5]] },
  { event: "biz_collected", say: (n) => [`Ambil hasil usaha ${n} kali`, `Collect from your businesses ${times(n)}`], day: [[2, 160, 6], [5, 280, 10]], week: [[15, 1500, 6], [30, 2600, 12]] },
  // Events
  { event: "box_opened", say: (n) => [`Buka ${n} kotak kejutan`, `Open ${many(n, "surprise box", "surprise boxes")}`], day: [[1, 90, 1]], week: [[6, 1100, 1]] },
  { event: "show_joined", say: (n) => [`Ikut kontes mobil${n > 1 ? ` ${n} kali` : ""}`, `Enter ${n === 1 ? "the car show" : `${n} car shows`}`], day: [[1, 150, 3]], week: [[3, 900, 3], [6, 1900, 8]] },
  { event: "quiz_done", say: (n) => [`Selesaikan ${n} kuis mobil`, `Finish ${n === 1 ? "a car quiz" : `${n} car quizzes`}`], day: [[1, 130, 3], [2, 220, 5]], week: [[6, 1200, 3], [12, 2100, 8]] },
  { event: "quiz_right", say: (n) => [`Jawab ${n} soal kuis dengan benar`, `Answer ${many(n, "quiz question")} right`], day: [[6, 140, 3], [12, 240, 5], [18, 340, 9]], week: [[40, 1300, 3], [80, 2300, 9]] },
  { event: "show_done", say: (n) => [`Putar ${n} film di bioskop drive-in`, `Show ${many(n, "film")} at the drive-in`], day: [[1, 180, 7], [2, 290, 9], [3, 400, 14]], week: [[7, 1600, 7], [14, 2700, 12]] },
  { event: "show_full", say: (n) => [`Dapat 3 bintang di bioskop ${n} kali`, `Get 3 stars at the drive-in ${times(n)}`], day: [[1, 260, 8]], week: [[4, 1700, 8]] },
  { event: "snack_sold", say: (n) => [`Antar ${n} camilan di bioskop`, `Bring ${many(n, "snack")} at the drive-in`], day: [[4, 170, 7], [8, 280, 10]], week: [[25, 1500, 7], [50, 2600, 12]] },
  { event: "goods_filled", say: (n) => [`Isi rak toko usahamu ${n} kali`, `Fill a shelf in your shops ${times(n)}`], day: [[2, 150, 8], [4, 240, 12]], week: [[10, 1300, 8], [20, 2200, 12]] },
  { event: "shop_task", say: (n) => [`Selesaikan ${n} kegiatan usaha`, `Finish ${many(n, "small job")} at your shops`], day: [[1, 150, 8], [2, 250, 12]], week: [[6, 1400, 8], [12, 2300, 12]] },
  { event: "auction_won", say: (n) => [`Menangkan ${n} lelang mobil`, `Win ${many(n, "car auction")}`], week: [[1, 1300, 6]] },
];
const pool = (when: "day" | "week"): Task[][] => kinds.filter((k) => k[when]).map((k) => k[when]!.map(([target, coins, level, credits], i) => ({ id: `${when}-${k.event}-${target}`, title: k.say(target), event: k.event, target, coins, level, xp: XP[when][i], ...(credits && { credits }) })));
export const dayTasks = pool("day"), weekTasks = pool("week");

/** Fills up a list to fifteen. Everything already on it is left out, and so is what is still closed. */
function fill<T extends cat.Mission>(first: T[], from: Task[][], level: number, seed: number): (T | Task)[] {
  const r = random(seed), used = new Set(first.map((m) => m.event)), open = from.map((sizes) => sizes.filter((m) => m.level <= level)).filter((sizes) => sizes.length && !used.has(sizes[0].event)), out: (T | Task)[] = [...first];
  while (out.length < TASKS && open.length) { const [sizes] = open.splice(Math.floor(r() * open.length), 1); out.push(sizes[Math.floor(r() * sizes.length)]); }
  return out;
}
/** The missions of a day, for somebody who began it at this level. */
export const tasksOn = (day: string, level: number): cat.Mission[] => fill(cat.missionsOn(day), dayTasks, level, Math.floor(Date.parse(day) / 86_400_000) * 97 + 13);
export const weekFill = <T extends cat.Mission>(first: T[], week: number, level: number) => fill(first, weekTasks, level, week * 211 + 29);
