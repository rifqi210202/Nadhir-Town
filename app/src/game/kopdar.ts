// Car meets at the coffee shop. Every Sunday there is a Sunmori (a morning ride that ends at the shop), every Saturday a Kopdar,
// and one more Kopdar on a weekday that is different every week. The calendar decides all of it, so it needs no server.
// Whoever joins gets to know people (connections) and becomes better known (fame). Everybody there is made up.
import * as cat from "./catalog.ts";
import type { OwnedCar, Place, State } from "./engine.ts";
import type { Seen } from "./people.ts";
import { random } from "./race.ts";
import type { PlaceId } from "./story.ts";
type Text = readonly [string, string];
const DAY = 86_400_000;

export const CAFE = "coffee-shop", CAFE_NAME = "Kopi Gembul";
/** `fuel` and `fame` are for a kopdar and a sunmori. Every part on the car is noticed. */
export const KOPDAR = { level: 3, people: 6, fuel: { kopdar: 1, sunmori: 2 }, fame: { kopdar: 10, sunmori: 15, theme: 5, part: 1, good: 4, other: 2, all: 5 }, xp: { join: 25, talk: 5 }, all: 250 } as const;

export type Topic = "engine" | "style" | "story" | "road" | "snack";
/** What you can talk about, and two answers to a topic somebody loves. */
export const topics: { id: Topic; name: Text; yes: Text[] }[] = [
  { id: "engine", name: ["Mesin dan tenaga", "Engines and power"], yes: [["Nah, itu dia! Dengar saja bunyinya, langsung ketahuan sehat.", "That's it! Just listen to it, you can hear how healthy it is."], ["Wah, kamu paham mesin. Kapan-kapan bongkar bareng, yuk!", "You know your engines. Let's take one apart together some day!"]] },
  { id: "style", name: ["Cat dan modifikasi", "Paint and parts"], yes: [["Matamu jeli! Warna ini kucampur sendiri semalaman.", "Good eye! I spent a whole night mixing this color."], ["Setuju, kecil-kecil begini yang bikin mobil beda.", "Exactly, the small things make a car stand out."]] },
  { id: "story", name: ["Cerita di balik mobil", "The story of the car"], yes: [["Duduk dulu, ceritanya panjang. Mobil ini sudah seperti keluarga.", "Sit down, it's a long one. This car is family."], ["Jarang ada yang tanya soal itu. Terima kasih, ya!", "Hardly anybody asks about that. Thank you!"]] },
  { id: "road", name: ["Jalan-jalan jauh", "Long road trips"], yes: [["Minggu depan kutunjukkan rute favoritku. Ada warung di puncaknya!", "I'll show you my favorite road next week. There's a food stall at the top!"], ["Betul! Yang dicari bukan sampainya, tapi jalannya.", "Right! It's about the road, not about getting there."]] },
  { id: "snack", name: ["Kopi dan camilan", "Coffee and snacks"], yes: [["Akhirnya ada yang mengerti! Sini, pisang gorengnya kita bagi dua.", "Finally, somebody who gets it! Here, let's share the fried bananas."], ["Kopi susu di sini juaranya. Yang berikutnya aku yang bayar!", "The milk coffee here is the best. The next one is on me!"]] },
];
export const topic = (id: Topic) => topics.find((x) => x.id === id)!;
/** When it was not quite their topic. They are friendly all the same. */
export const polite: Text[] = [["Hehe, boleh juga. Senang kenalan denganmu!", "Ha, fair enough. Nice to meet you!"], ["Oh, soal itu aku kurang tahu. Tapi seru mengobrol denganmu.", "I don't know much about that. But it's fun to talk to you."], ["Lain kali kita bahas lagi, ya!", "Let's talk about that another time!"]];

export type Member = { id: string; name: string; work: Text; look: cat.Look; car: Seen; /** What they say when you walk up. The words give away what they like to talk about. They take turns. */ hello: { topic: Topic; line: Text }[] };
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
const h = (topic: Topic, id: string, en: string) => ({ topic, line: [id, en] as Text });
/** Everybody here is made up. Saves keep these ids, so only add at the end. */
export const members: Member[] = [
  { id: "kirana", name: "Kirana", work: ["Fotografer", "Photographer"], look: look({ skin: "#eebb8a", hair: "long", hairColor: "#5a3420", face: "wink", top: "leather", bottom: "jeans", shoes: "boots" }), car: { model: "mini-cooper-1965", paint: "#e02d2d", rim: "wire", fit: { lights: "retro", livery: "stripes" } }, hello: [h("style", "Berdiri di situ sebentar. Warna mobilku pas sekali kena lampu ini!", "Stand there for a second. The color of my car looks great in this light!"), h("road", "Foto terbaikku selalu dari pinggir jalan yang jauh sekali.", "My best pictures always come from the side of some faraway road.")] },
  { id: "nino", name: "Nino", work: ["Anak kuliahan", "Student"], look: look({ hair: "spiky", hairColor: "#2f7fe0", face: "grin", top: "hoodie", bottom: "shorts" }), car: { model: "honda-brio-2019", paint: "#e8a317", rim: "star", fit: { suspension: "low", body: "lip" } }, hello: [h("snack", "Uang jajanku habis buat pelek. Untung di sini gorengannya murah.", "I spent my pocket money on rims. Luckily the snacks here are cheap."), h("style", "Tebak, stiker mana yang kupasang sendiri? Agak miring, sih.", "Guess which sticker I put on myself? It's a little crooked.")] },
  { id: "darmo", name: "Pak Darmo", work: ["Pensiunan masinis", "Retired train driver"], look: look({ skin: "#b5763f", hairColor: "#aab4bd", beard: "mustache", face: "calm", hat: "cap", top: "flannel", bottom: "black", shoes: "boots" }), car: { model: "vw-beetle-1967", paint: "#a9d8c0", rim: "dish", fit: { tires: "whitewall" } }, hello: [h("story", "Kodok ini saksi waktu saya melamar istri, lho.", "This Beetle was there when I proposed to my wife, you know."), h("engine", "Tiga puluh tahun saya dengar mesin lokomotif. Yang kecil ini lebih rewel!", "I listened to train engines for thirty years. This little one is fussier!")] },
  { id: "felix", name: "Ko Felix", work: ["Pemilik toko ban", "Tire shop owner"], look: look({ skin: "#f8d3ae", hair: "buzz", face: "smile", glasses: "square", top: "stripe", bottom: "cargo" }), car: { model: "bmw-m3-e30", paint: "#f1f2f2", rim: "mesh", fit: { suspension: "low", body: "gt" } }, hello: [h("engine", "Jangan lihat catnya. Buka kapnya, di situ rahasianya.", "Never mind the paint. Open the hood, that's where the secret is."), h("snack", "Aku datang untuk mobilnya, tapi pulang selalu bawa martabak.", "I come for the cars, but I always go home with martabak.")] },
  { id: "tiwi", name: "Mbak Tiwi", work: ["Perawat", "Nurse"], look: look({ skin: "#eebb8a", hat: "hijab", face: "smile", top: "tee", bottom: "jeans" }), car: { model: "suzuki-jimny-2018", paint: "#3f7d4e", rim: "star", fit: { suspension: "high", tires: "mud", body: "rack" } }, hello: [h("road", "Begitu libur jaga, aku langsung kabur ke pegunungan.", "As soon as I'm off duty I head straight for the mountains."), h("story", "Mobil ini hadiah untuk diriku sendiri setelah lulus. Perjuangannya panjang!", "I gave myself this car when I graduated. It was a long way to get there!")] },
  { id: "rizky", name: "Rizky", work: ["Montir bengkel sebelah", "Mechanic from next door"], look: look({ skin: "#8a5430", hair: "short", face: "grin", hat: "beanie", top: "montir", bottom: "cargo", shoes: "boots" }), car: { model: "nissan-240sx-1995", paint: "#6b3f73", rim: "turbine", fit: { body: "wide", suspension: "slam", lights: "neonpink" }, engine: 3 }, hello: [h("engine", "Dengar itu? Turbonya baru kupasang tadi sore!", "Hear that? I only fitted the turbo this afternoon!"), h("style", "Bodinya kulebarkan sendiri. Masih ada sisa dempul di celanaku.", "I widened the body myself. There's still some filler on my trousers.")] },
  { id: "bayu", name: "Bayu", work: ["Pemandu wisata", "Tour guide"], look: look({ skin: "#b5763f", hair: "curly", face: "wink", glasses: "shades", top: "batik", bottom: "shorts", shoes: "sandals" }), car: { model: "vw-kombi-1965", paint: "#f4f2ea", rim: "dish", fit: { body: "rack", tires: "whitewall", livery: "retro" } }, hello: [h("road", "Dari ujung barat sampai timur pulau, si kombi ini sudah kenal semua tikungan.", "From the west end of the island to the east, this old bus knows every bend."), h("snack", "Aku selalu bawa kompor kecil. Seduh kopi di mana saja bisa!", "I always bring a little stove. I can make coffee anywhere!")] },
  { id: "yanto", name: "Om Yanto", work: ["Juragan bakso", "Meatball soup boss"], look: look({ skin: "#d9995f", hair: "bald", beard: "goatee", face: "grin", top: "tee", bottom: "black", shoes: "sandals" }), car: { model: "toyota-kijang-1992", paint: "#1557a3", rim: "star", fit: { lights: "led", glass: "smoke" } }, hello: [h("snack", "Mobil boleh pelan, asal kuah baksonya tidak tumpah!", "The car may be slow, as long as the soup doesn't spill!"), h("story", "Dulu kijang ini gerobak baksoku. Sekarang dia yang kuajak santai.", "This Kijang used to be my food cart. Now I take it out to relax.")] },
  { id: "mamat", name: "Bang Mamat", work: ["Sopir truk", "Truck driver"], look: look({ skin: "#8a5430", hair: "buzz", beard: "full", face: "smile", hat: "cap", top: "flannel", bottom: "jeans", shoes: "boots" }), car: { model: "dodge-charger-1969", paint: "#26333f", rim: "star", fit: { tires: "letters", body: "scoop" } }, hello: [h("road", "Seminggu di jalan, liburnya ya… di jalan juga.", "A week on the road, and on my day off… I'm on the road again."), h("engine", "Delapan silinder. Truk saya saja minder dengar suaranya.", "Eight cylinders. Even my truck feels shy next to it.")] },
  { id: "galuh", name: "Teh Galuh", work: ["Perajin batik", "Batik maker"], look: look({ skin: "#d9995f", hair: "bob", face: "lash", glasses: "round", top: "batik", bottom: "sarong", shoes: "sandals" }), car: { model: "fiat-500-1957", paint: "#c97f4c", rim: "wire", fit: { livery: "retro", tires: "whitewall" } }, hello: [h("style", "Motif di mobilku kugambar dengan kuas kecil, tiga malam lamanya.", "I painted the pattern on my car with a tiny brush. It took three nights."), h("story", "Mobil mungil ini kutemukan di kandang ayam nenek!", "I found this tiny car in my grandmother's chicken shed!")] },
  { id: "bimo", name: "Bimo", work: ["Pembuat gim", "Game maker"], look: look({ skin: "#f8d3ae", hair: "curly", face: "calm", glasses: "square", hat: "headphones", top: "hoodie", bottom: "black" }), car: { model: "toyota-ae86", paint: "#f1f2f2", rim: "mesh", fit: { suspension: "low" }, engine: 2 }, hello: [h("engine", "Mesinnya kecil, tapi putarannya tinggi. Itu yang bikin senyum.", "It's a small engine, but it revs high. That's what makes me smile."), h("road", "Turunan gunung jam lima pagi. Tidak ada gim yang bisa menandingi.", "A mountain road at five in the morning. No game can match that.")] },
  { id: "nisa", name: "Nisa", work: ["Guru TK", "Kindergarten teacher"], look: look({ skin: "#eebb8a", hat: "hijab", face: "lash", glasses: "round", top: "stripe", bottom: "jeans" }), car: { model: "toyota-veloz-2022", paint: "#d96a9c", rim: "turbine", fit: { glass: "violet", lights: "xenon" } }, hello: [h("style", "Anak-anak yang memilih warna pink ini. Aku cuma menurut!", "The children chose this pink. I just did as I was told!"), h("snack", "Ada yang mau kue cubit? Aku membawa satu kotak penuh.", "Who wants mini pancakes? I brought a whole box.")] },
  { id: "reza", name: "Reza", work: ["Penyiar radio", "Radio host"], look: look({ hair: "pony", beard: "goatee", face: "wink", glasses: "aviator", top: "leather", bottom: "black", shoes: "hightops" }), car: { model: "ford-mustang-1967", paint: "#c8202a", rim: "dish", fit: { livery: "stripes", body: "scoop" } }, hello: [h("story", "Radionya masih asli. Lagu pertama yang diputar dulu, lagu ayahku.", "The radio is still original. The first song it ever played was my father's."), h("engine", "Mikrofon siaranku pernah kutaruh di knalpot. Pendengar minta lagi!", "I once held my microphone to the exhaust on air. The listeners wanted more!")] },
  { id: "opick", name: "Opick", work: ["Tukang las", "Welder"], look: look({ skin: "#5f3a24", hair: "short", face: "grin", glasses: "goggles", top: "montir", bottom: "jeans", shoes: "boots" }), car: { model: "toyota-hilux-1988", paint: "#d9601a", rim: "star", fit: { suspension: "monster", tires: "mud", lights: "rally" } }, hello: [h("style", "Bemper besi ini kulas sendiri. Banting saja, tidak bakal penyok!", "I welded this bumper myself. Hit it if you like, it won't bend!"), h("road", "Kalau jalannya sudah habis, baru aku mulai menyetir.", "I only start driving where the road ends.")] },
  { id: "dimas", name: "Dimas", work: ["Pilot", "Pilot"], look: look({ skin: "#d9995f", hair: "short", face: "calm", glasses: "aviator", top: "leather", bottom: "jeans", shoes: "sneakers" }), car: { model: "porsche-911-1973", paint: "#c0c4c8", rim: "wire", fit: { body: "gt", livery: "number" } }, hello: [h("road", "Di atas awan sepi. Lebih seru jalan berkelok bareng kalian.", "It's lonely above the clouds. Winding roads with you all are more fun."), h("engine", "Mesinnya di belakang, sama seperti pesawat. Rasanya juga mirip!", "The engine is in the back, like on a plane. It feels like one too!")] },
  { id: "ferdi", name: "Ferdi", work: ["Koki", "Chef"], look: look({ skin: "#f8d3ae", hair: "bald", face: "smile", beard: "mustache", top: "tee", bottom: "black", shoes: "sneakers" }), car: { model: "bmw-540i-2001", paint: "#24292b", rim: "split", fit: { glass: "black", suspension: "low" } }, hello: [h("snack", "Pisang gorengnya kurang renyah. Boleh aku masuk dapurnya sebentar?", "The fried bananas could be crispier. Mind if I step into the kitchen?"), h("style", "Hitam polos. Sama seperti masakan, yang sederhana paling sulit.", "Plain black. It's like cooking: simple is the hardest.")] },
  { id: "inka", name: "Inka", work: ["Atlet panjat tebing", "Rock climber"], look: look({ skin: "#b5763f", hair: "pony", hairColor: "#c8452a", face: "grin", top: "racesuit", bottom: "cargo", shoes: "hightops" }), car: { model: "subaru-wrx-sti-2009", paint: "#1557a3", rim: "turbine", fit: { lights: "rally", body: "gt" }, engine: 3 }, hello: [h("engine", "Empat silinder berhadapan. Deru khasnya bikin merinding, kan?", "Four cylinders lying flat. That rumble gives you goosebumps, right?"), h("road", "Tebing terbaik ada di ujung jalan yang paling berlumpur.", "The best cliffs are at the end of the muddiest roads.")] },
  { id: "deden", name: "Kang Deden", work: ["Petani teh", "Tea farmer"], look: look({ skin: "#b5763f", hairColor: "#5a3420", hair: "short", face: "smile", hat: "peci", top: "flannel", bottom: "sarong", shoes: "sandals" }), car: { model: "plymouth-road-runner-1970", paint: "#3f9a35", rim: "dish", fit: { tires: "letters" } }, hello: [h("story", "Mobil besar ini warisan kakek. Dulu dipakai mengangkut teh, percaya tidak?", "I got this big car from my grandfather. He used it to carry tea, can you believe it?"), h("snack", "Orang sini minum kopi. Aku bawa teh dari kebunku, mau coba?", "Everybody here drinks coffee. I brought tea from my own fields. Want some?")] },
  { id: "naya", name: "Naya", work: ["Pemain gitar", "Guitar player"], look: look({ skin: "#8a5430", hair: "curly", hairColor: "#f0669c", face: "wink", top: "hoodie", bottom: "shorts", shoes: "hightops" }), car: { model: "mazda-rx7-1993", paint: "#e8a317", rim: "split", fit: { body: "race", lights: "neonteal", suspension: "slam" }, engine: 3 }, hello: [h("engine", "Mesin rotari itu seperti solo gitar: nadanya naik terus!", "A rotary engine is like a guitar solo: it only goes up!"), h("story", "Mobil ini kubeli dari honor konser pertamaku.", "I bought this car with the money from my first concert.")] },
  { id: "puspa", name: "Bu Puspa", work: ["Kepala museum", "Head of the museum"], look: look({ skin: "#eebb8a", hairColor: "#aab4bd", hair: "bob", face: "calm", glasses: "round", top: "batik", bottom: "black", shoes: "sneakers" }), car: { model: "chevrolet-chevelle-1970", paint: "#6b3f73", rim: "star", fit: { livery: "stripes", glass: "smoke" } }, hello: [h("story", "Setiap goresan di mobil ini punya tanggalnya. Mau dengar yang mana?", "Every scratch on this car has a date. Which one do you want to hear about?"), h("style", "Ungu ini warna pabriknya. Saya sampai mencari catatannya di arsip.", "This purple is the factory color. I looked it up in the archives.")] },
];
export const member = (id: string) => { const m = members.find((x) => x.id === id); if (!m) throw new Error(`Unknown member: ${id}`); return m; };

/** The owner of the coffee shop, who also calls the kopdar, and the captain of the morning ride. */
export const barista = { name: "Mbak Rara", look: look({ skin: "#eebb8a", hair: "pony", hairColor: "#5a3420", face: "smile", hat: "cap", top: "stripe", bottom: "black", shoes: "sneakers" }) };
export const captain = { name: "Bang Bokir", look: look({ skin: "#8a5430", hair: "short", beard: "mustache", face: "grin", glasses: "shades", top: "leather", bottom: "jeans", shoes: "boots" }) };

export type Kind = "kopdar" | "sunmori";
export type Theme = { id: cat.CarClass; name: Text; ask: Text };
const themes: Theme[] = [
  { id: "classic", name: ["Malam Klasik", "Classic Night"], ask: ["mobil klasik", "a classic car"] }, { id: "street", name: ["Malam Harian", "Daily Driver Night"], ask: ["mobil harian", "an everyday car"] },
  { id: "sport", name: ["Malam Sport", "Sports Night"], ask: ["mobil sport", "a sports car"] }, { id: "muscle", name: ["Malam Otot", "Muscle Night"], ask: ["mobil muscle", "a muscle car"] },
];
/** Where the morning ride goes. The pictures are the ones of the story mode. */
export const routes: { town: PlaceId; name: Text }[] = [
  { town: "tea", name: ["Kebun Teh", "the tea fields"] }, { town: "bay", name: ["Teluk Pagi", "the morning bay"] }, { town: "lakes", name: ["Tiga Danau", "the three lakes"] }, { town: "volcano", name: ["Kaki Gunung", "the foot of the volcano"] }, { town: "bridge", name: ["Jembatan Besar", "the great bridge"] }, { town: "isles", name: ["Jalur Pulau", "the island road"] },
];
/** One meet, known by its day (counted from 1970). */
export type Meet = { n: number; kind: Kind; /** A kopdar has a theme, a ride goes somewhere. */ theme?: Theme; route?: (typeof routes)[number]; start: number; end: number };
export const dayNumber = (now: number) => Math.floor(now / DAY);
/** 0 is Sunday. */
export const weekday = (n: number) => (n + 4) % 7;
/** Weeks run from Monday to Sunday. */
const weekOfDay = (n: number) => Math.floor((n + 3) / 7);
/** The weekday of this week's extra kopdar: 1 is Monday, 5 is Friday. */
export const extraDay = (week: number) => 1 + Math.floor(random(week * 61 + 7)() * 5);
/** What is on that day, if anything. */
export function meetOn(n: number): Meet | null {
  const d = weekday(n), week = weekOfDay(n), at = { n, start: n * DAY, end: (n + 1) * DAY };
  if (d === 0) return { ...at, kind: "sunmori", route: routes[week % routes.length] };
  // The two evenings of a week never have the same theme, and every theme comes by in two weeks.
  return d === 6 ? { ...at, kind: "kopdar", theme: themes[(week * 2) % themes.length] } : d === extraDay(week) ? { ...at, kind: "kopdar", theme: themes[(week * 2 + 1) % themes.length] } : null;
}
export const meetNow = (now: number) => meetOn(dayNumber(now));
/** The next ones after today, soonest first. */
export function nextMeets(now: number, count = 3): Meet[] { const out: Meet[] = []; for (let n = dayNumber(now) + 1; out.length < count; n++) { const m = meetOn(n); if (m) out.push(m); } return out; }

export type Guest = { m: Member; topic: Topic; line: Text; /** What you can bring up, their own topic among them. */ choices: Topic[] };
/** Who is there. On a theme night most of them have a car that fits. */
export function guestsAt(x: Meet): Guest[] {
  const r = random(x.n * 131 + 17), mixed = members.map((m) => ({ m, at: r() - (x.theme && cat.carModel(m.car.model).class === x.theme.id ? 0.7 : 0) })).sort((a, b) => a.at - b.at).slice(0, KOPDAR.people);
  return mixed.map(({ m }) => { const say = m.hello[Math.floor(r() * m.hello.length)], others = topics.map((t) => t.id).filter((t) => t !== say.topic), a = others.splice(Math.floor(r() * others.length), 1)[0], b = others[Math.floor(r() * others.length)], choices = [a, b]; choices.splice(Math.floor(r() * 3), 0, say.topic); return { m, topic: say.topic, line: say.line, choices }; });
}

/** The car as you brought it, and who you have talked to. */
export type Entry = { n: number; car: Seen; talked: string[] };
/** `friends` holds how well you know somebody: 2 for a talk about what they love, 1 for any other. */
export type Club = { /** The last invitation you answered. */ said: number; entry: Entry | null; fame: number; friends: Record<string, number> };
export const NO_CLUB: Club = { said: -1, entry: null, fame: 0, friends: {} };
export const entryAt = (s: Pick<State, "kopdar">, x: Meet | null) => (x && s.kopdar.entry?.n === x.n ? s.kopdar.entry : null);
/** The invitation that waits for an answer. */
export function meetCall(s: Pick<State, "kopdar" | "level">, now: number): Meet | null { const x = meetNow(now); return x && s.level >= KOPDAR.level && s.kopdar.said < x.n && !entryAt(s, x) ? x : null; }
/** Does something wait in the coffee shop? */
export function cafeCalls(s: Pick<State, "kopdar" | "level">, now: number) { const x = meetNow(now); if (!x || s.level < KOPDAR.level) return false; const e = entryAt(s, x); return !e || e.talked.length < KOPDAR.people; }

const spots = ["body", "lights", "tires", "suspension", "glass"] as const;
/** What a car brings in fame when it rolls up, line by line. */
export function arrival(x: Meet, c: Seen) {
  const theme = x.theme && cat.carModel(c.model).class === x.theme.id ? KOPDAR.fame.theme : 0, parts = (spots.filter((p) => c.fit?.[p]).length + (c.rim ? 1 : 0)) * KOPDAR.fame.part, base = KOPDAR.fame[x.kind];
  return { base, theme, parts, total: base + theme + parts };
}

export const bonds: { at: number; name: Text }[] = [{ at: 1, name: ["Kenalan", "Acquaintance"] }, { at: 2, name: ["Teman", "Friend"] }, { at: 5, name: ["Akrab", "Good friend"] }, { at: 8, name: ["Sahabat", "Best friend"] }];
/** 0 for a stranger, 4 for a best friend. */
export const bondOf = (points = 0) => bonds.filter((b) => points >= b.at).length;
export const contacts = (s: Pick<State, "kopdar">) => members.flatMap((m) => { const p = s.kopdar.friends[m.id]; return p ? [{ m, points: p, bond: bondOf(p) }] : []; }).sort((a, b) => b.points - a.points);

/** `gift` comes once in a letter, `week` every Monday from a sponsor. */
export type Rank = { at: number; name: Text; gift: { coins: number; credits?: number }; week: number };
export const ranks: Rank[] = [
  { at: 0, name: ["Wajah Baru", "New Face"], gift: { coins: 0 }, week: 0 }, { at: 40, name: ["Mulai Dikenal", "Getting Known"], gift: { coins: 300 }, week: 150 }, { at: 120, name: ["Anak Tongkrongan", "One of the Crowd"], gift: { coins: 600, credits: 1 }, week: 250 },
  { at: 280, name: ["Jagoan Kopdar", "Meet Hero"], gift: { coins: 1000, credits: 1 }, week: 400 }, { at: 550, name: ["Bintang Parkiran", "Star of the Lot"], gift: { coins: 1500, credits: 2 }, week: 600 }, { at: 950, name: ["Selebritas Kota", "City Celebrity"], gift: { coins: 2500, credits: 3 }, week: 850 },
  { at: 1500, name: ["Idola Nusantara", "Idol of the Islands"], gift: { coins: 4000, credits: 4 }, week: 1200 }, { at: 2300, name: ["Legenda Kopdar", "Legend of the Meets"], gift: { coins: 6000, credits: 6 }, week: 1600 },
];
export const rankOf = (fame: number) => ranks.findLastIndex((r) => fame >= r.at);

const CARS = [[2, 4], [6, 4], [2, 7], [6, 7], [2, 10], [6, 10]] as const, YOURS = [10, 7] as const;
const things: [string, number, number][] = [["coffeebar", 1, 0], ["cafetable", 7, 0], ["cafetable", 11, 1], ["cafetable", 11, 4], ["cafetable", 11, 11], ["plant", 0, 0], ["plant", 13, 0], ["plant", 0, 13], ["plant", 13, 13]];
/** The coffee shop as a garage somebody can visit. The cars are there on the day of a meet, and yours once you joined. */
export function cafeRoom(x: Meet | null, mine?: Seen | null): Pick<State, "name" | "lot" | "room" | "avatar"> & { cars: OwnedCar[]; items: State["items"] } {
  const put = ([a, b]: readonly number[]): Place => ({ x: a, y: b, turn: 0 });
  return { name: "KOPI GEMBUL", lot: 2, avatar: barista.look, room: { floor: "cafe" as cat.RoomStyleId<"floor">, wall: "cafe" as cat.RoomStyleId<"wall"> }, items: things.map(([item, a, b], i) => ({ id: `cafe-i${i}`, item, place: put([a, b]) })),
    cars: [...(x ? guestsAt(x).map(({ m }, i) => ({ id: m.id, ...structuredClone(m.car), dirt: 0, place: put(CARS[i]) })) : []), ...(mine ? [{ id: MINE, ...structuredClone(mine), dirt: 0, place: put(YOURS) }] : [])] };
}
/** The id of your own car in the room. */
export const MINE = "cafe-mine";
/** Where somebody stands: at the nose of their car. */
export const standsAt = (i: number) => ({ x: CARS[i][0] + 3.25, y: CARS[i][1] + 1.6 });
