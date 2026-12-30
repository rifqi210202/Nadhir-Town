// Story mode: two journeys of ten towns and ten champions, three difficulties. The words are written here. The races between them are
// drawn from one number that belongs to the player, so every garage gets its own road and it never changes midway.
// Changing how the draws are made would change the road of everybody who is on their way, so add, don't reorder.
import { champRace } from "./champ.ts";
import { potRace } from "./pot.ts";
import * as cat from "./catalog.ts";
import type { State } from "./engine.ts";
import { dareRace } from "./dare.ts";
import { duelRace } from "./duel.ts";
import { random } from "./race.ts";
type Text = readonly [string, string];

export type ModeId = "easy" | "medium" | "hard";
export type Mode = { id: ModeId; name: Text; level: number; /** Prizes are this many times as big. */ pay: number; gems: number; lastGems: number[]; fuel: number; xp: number; /** Power and skill of the first rival, what every chapter adds, and what it adds on the second journey. */ power: [number, number, number]; skill: [number, number, number]; /** What clothes, rims and parts are worth here. */ worth: [number, number]; /** Halfway and at the end of each journey. */ cars: string[]; /** One for each journey. */ cups: string[] };
export const modes: Mode[] = [
  { id: "easy", name: ["Mudah", "Easy"], level: 1, pay: 1, gems: 1, lastGems: [3, 6], fuel: 4, xp: 40, power: [165, 24, 15], skill: [0.4, 0.03, 0.01], worth: [300, 1500], cars: ["fiat-500-1957", "suzuki-jimny-2018", "toyota-ae86", "bmw-m3-e30"], cups: ["cup-bronze", "compass-bronze"] },
  { id: "medium", name: ["Sedang", "Medium"], level: 4, pay: 2, gems: 2, lastGems: [6, 12], fuel: 6, xp: 60, power: [220, 34, 12], skill: [0.58, 0.024, 0.005], worth: [900, 3500], cars: ["toyota-ae86", "ford-mustang-1967", "mazda-rx7-1993", "porsche-911-1973"], cups: ["cup-silver", "compass-silver"] },
  { id: "hard", name: ["Sulit", "Hard"], level: 8, pay: 3.5, gems: 3, lastGems: [12, 24], fuel: 8, xp: 90, power: [330, 36, 8], skill: [0.71, 0.017, 0.002], worth: [2200, 12000], cars: ["nissan-skyline-r34", "ferrari-f40-1987", "toyota-supra-1994", "lamborghini-countach-1985"], cups: ["cup-gold", "compass-gold"] },
];
export const modeOf = (id: ModeId) => modes.find((m) => m.id === id)!;
/** Races in a chapter, the champion included. */
export const RACES = { min: 3, max: 7 };
/** For beating somebody again. */
export const AGAIN = { coins: 100, xp: 40 };

const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
export type Person = { name: string; look: cat.Look };
export type Line = { by: "darma" | "champ" | "krom"; say: Text };
export type PlaceId = "city" | "tea" | "bridge" | "temple" | "volcano" | "gate" | "bay" | "ships" | "isles" | "circuit" | "lantern" | "market" | "toraja" | "fort" | "snow" | "komodo" | "lakes" | "light" | "clock" | "zero";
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
  // The second journey. It starts on the morning after, at eight.
  { place: "lantern", time: "night", town: ["Singkawang", "Singkawang"], title: ["Seribu Lampion", "A Thousand Lanterns"],
    champ: { name: "Ko Aming", look: look({ skin: "#f8d3ae", hair: "spiky", face: "grin", top: "racesuit", bottom: "racepants", shoes: "hightops" }), paint: "#d9281c", rim: "star", fit: { livery: "scales", lights: "neonpink", body: "lip" } },
    open: [{ by: "krom", say: ["Jam delapan kurang lima. Aku tidak telat. Dan aku membawa ini, dulu terselip di kaki piala.", "Five to eight. I am not late. And I brought this. It was tucked into the foot of the cup."] }, { by: "darma", say: ["Peta! Sepuluh kota lagi, dari sini sampai ujung barat. Tulisan tangannya... ini tulisan guru kami, Nek Nila.", "A map! Ten more towns, from here to the far west. And that handwriting... it is our old teacher's, Nek Nila."] }],
    dare: ["Lampion terakhir padam, kita berangkat. Jangan berkedip!", "When the last lantern goes out, we go. Don't blink!"], end: [{ by: "champ", say: ["Terang sekali jalanmu! Ini cap petanya. Kemarin ada kartu pos untukmu, tanpa nama, cuma huruf N.", "You light up the road! Here is the stamp for your map. A postcard came for you yesterday. No name, just the letter N."] }] },
  { place: "market", time: "day", town: ["Banjarmasin", "Banjarmasin"], title: ["Pasar di Atas Air", "The Market on the Water"],
    champ: { name: "Acil Imah", look: look({ skin: "#d9995f", hat: "hijab", face: "wink", top: "batik", bottom: "sarong", shoes: "sandals" }), paint: "#ffc823", rim: "wire", fit: { body: "rack", tires: "whitewall", livery: "dots" } },
    open: [{ by: "krom", say: ["Kartu posnya berbunyi: kalian lambat, seperti dulu. Itu memang gaya Nek Nila.", "The postcard says: you are slow, just like you used to be. That is Nek Nila all right."] }, { by: "champ", say: ["Beli jeruk dulu, baru balapan. Aturan pasar terapung!", "Buy some oranges first, then we race. Floating market rules!"] }],
    dare: ["Perahuku penuh, mobilku kosong. Tebak mana yang lebih kencang.", "My boat is loaded and my car is empty. Guess which one is faster."], end: [{ by: "champ", say: ["Habis daganganku, habis juga alasanku. Ini capnya, dan jeruknya gratis.", "My fruit is gone and so are my excuses. Here is the stamp, and the oranges are free."] }] },
  { place: "toraja", time: "day", town: ["Toraja", "Toraja"], title: ["Atap Perahu", "Roofs like Boats"],
    champ: { name: "Ambe Rante", look: look({ skin: "#8a5430", hair: "buzz", face: "calm", beard: "full", top: "flannel", bottom: "cargo", shoes: "boots" }), paint: "#26333f", rim: "mesh", fit: { suspension: "high", tires: "letters", livery: "retro" } },
    open: [{ by: "champ", say: ["Seorang nenek lewat sini minggu lalu. Mobilnya kuning, jalannya seperti angin.", "An old lady came through last week. Yellow car, and it went like the wind."] }, { by: "darma", say: ["Dia yang mengajari kami menyetir. Suatu hari dia pergi, dan tidak ada yang tahu ke mana.", "She taught us both to drive. One day she left, and nobody knew where to."] }],
    dare: ["Kerbauku saja menoleh kalau aku lewat. Ayo!", "Even my buffalo looks up when I drive past. Come on!"], end: [{ by: "champ", say: ["Kuat dan sabar, seperti rumah kami. Capnya untukmu.", "Strong and patient, like our houses. The stamp is yours."] }] },
  { place: "fort", time: "dusk", town: ["Ternate", "Ternate"], title: ["Benteng Rempah", "The Spice Fort"],
    champ: { name: "Om Jafar", look: look({ skin: "#8a5430", hat: "peci", beard: "mustache", face: "smile", top: "leather", bottom: "jeans", shoes: "sneakers" }), paint: "#8a3a1f", rim: "split", fit: { body: "scoop", glass: "smoke", livery: "flames" } },
    open: [{ by: "champ", say: ["Dulu orang menyeberangi samudra demi cengkih. Kamu menyeberang demi cap?", "People once crossed oceans for our cloves. And you crossed one for a stamp?"] }, { by: "krom", say: ["Aku ingat tempat ini. Di sini aku pertama kali kalah dari Darma, lalu marah berhari-hari.", "I remember this place. This is where Darma first beat me, and I sulked for days."] }],
    dare: ["Meriam berbunyi, kita jalan. Tenang, meriamnya cuma pajangan.", "When the cannon goes off, we go. Relax, the cannon is only for show."], end: [{ by: "champ", say: ["Wangi kemenangan, seperti cengkih kering. Ini capmu, dan satu kartu pos lagi.", "Victory smells like dried cloves. Here is your stamp, and one more postcard."] }] },
  { place: "snow", time: "day", town: ["Jayawijaya", "Jayawijaya"], title: ["Salju di Khatulistiwa", "Snow on the Equator"],
    champ: { name: "Mama Wene", look: look({ skin: "#5f3a24", hair: "curly", face: "grin", hat: "beanie", top: "hoodie", bottom: "cargo", shoes: "boots" }), paint: "#ffffff", rim: "dish", fit: { suspension: "offroad", tires: "mud", lights: "led", livery: "zebra" } },
    open: [{ by: "darma", say: ["Kartunya bilang: setengah jalan, jangan lupa jaket. Dia masih seperti dulu.", "The card says: halfway there, don't forget your jacket. She has not changed."] }, { by: "champ", say: ["Dingin? Itu karena mesinmu belum dipakai sungguh-sungguh.", "Cold? That is because you have not really used that engine yet."] }],
    dare: ["Udara di sini tipis. Alasan juga harus tipis!", "The air is thin up here. Keep your excuses thin too!"], end: [{ by: "champ", say: ["Hebat! Lima cap di petamu. Nenek itu menitipkan sebuah mobil untuk siapa pun yang mengalahkanku.", "Wonderful! Five stamps on your map. That old lady left a car here for whoever beats me."] }] },
  { place: "komodo", time: "day", town: ["Labuan Bajo", "Labuan Bajo"], title: ["Tamu Sang Naga", "Guest of the Dragon"],
    champ: { name: "Enu Rista", look: look({ skin: "#b5763f", hair: "pony", face: "wink", top: "tee", bottom: "shorts", shoes: "sneakers", glasses: "shades" }), paint: "#5f8f3a", rim: "turbine", fit: { tires: "redstripe", glass: "gold", livery: "camo" } },
    open: [{ by: "champ", say: ["Pelan-pelan parkirnya. Yang hijau besar itu bukan patung.", "Park gently. That big green one is not a statue."] }, { by: "krom", say: ["Aku menunggu di mobil saja. Bukan takut, cuma... menjaga peta.", "I will wait in the car. I am not scared, I am just... guarding the map."] }],
    dare: ["Komodo bisa lari 20 kilometer per jam. Aku lebih dari itu.", "A Komodo dragon runs 20 kilometers an hour. I do rather more."], end: [{ by: "champ", say: ["Naganya sampai menengok! Ini capnya. Nenek bermobil kuning itu titip salam.", "Even the dragon turned its head! Here is the stamp. The old lady in the yellow car says hello."] }] },
  { place: "lakes", time: "day", town: ["Ende", "Ende"], title: ["Danau Tiga Warna", "The Lakes of Three Colors"],
    champ: { name: "Om Goris", look: look({ skin: "#8a5430", hair: "short", hairColor: "#aab4bd", beard: "goatee", face: "calm", top: "stripe", bottom: "jeans", shoes: "boots", hat: "cap" }), paint: "#1fa89a", rim: "dish", fit: { lights: "neonteal", glass: "blue", livery: "mendung" } },
    open: [{ by: "champ", say: ["Danau di sini berganti warna sendiri. Orang juga bisa berubah, asal mau.", "The lakes here change color by themselves. People can change too, if they want to."] }, { by: "krom", say: ["Kenapa semua orang melihat ke arahku?", "Why is everybody looking at me?"] }],
    dare: ["Pilih satu danau. Kalau warnanya berubah sebelum finis, kamu kelamaan.", "Pick a lake. If it changes color before you finish, you took too long."], end: [{ by: "champ", say: ["Cepat, dan tetap sopan di tikungan. Capnya pantas untukmu.", "Fast, and still polite in the corners. You deserve this stamp."] }] },
  { place: "light", time: "night", town: ["Belitung", "Belitung"], title: ["Penjaga Mercusuar", "The Lighthouse Keeper"],
    champ: { name: "Pak Long Din", look: look({ skin: "#d9995f", hair: "bald", beard: "full", hairColor: "#aab4bd", face: "smile", top: "hoodie", bottom: "jeans", shoes: "boots", hat: "beanie" }), paint: "#1557a3", rim: "star", fit: { lights: "xenon", tires: "lightring", livery: "number" } },
    open: [{ by: "champ", say: ["Tiap malam ada mobil kuning berlatih di jalan pantai. Lampunya kedip tiga kali ke menaraku.", "Every night a yellow car practiced on the coast road. It blinked its lights at my tower three times."] }, { by: "darma", say: ["Kedip tiga kali. Itu tanda kami dulu: aku tunggu di garis finis.", "Three blinks. That was our old signal: I will be waiting at the finish."] }],
    dare: ["Lampuku berputar sekali, dan kamu harus sudah sampai.", "My light goes round once, and by then you had better be there."], end: [{ by: "champ", say: ["Kutandai jalanmu dengan cahaya. Ini capnya. Tinggal dua kota!", "I will light your way. Here is the stamp. Only two towns left!"] }] },
  { place: "clock", time: "day", town: ["Bukittinggi", "Bukittinggi"], title: ["Tepat Waktu", "Right on Time"],
    champ: { name: "Uni Rosna", look: look({ skin: "#eebb8a", hat: "hijab", face: "lash", top: "leather", bottom: "racepants", shoes: "raceshoes", glasses: "square" }), paint: "#4a3796", rim: "mesh", fit: { body: "gt", tires: "slick", suspension: "low", livery: "holo" } },
    open: [{ by: "champ", say: ["Kalian terlambat dua menit. Di kota jam ini, dua menit itu lama sekali.", "You are two minutes late. In the town of the clock, two minutes is a very long time."] }, { by: "krom", say: ["Darma, kalau Nek Nila ada di ujung sana, aku harus minta maaf soal pialanya.", "Darma, if Nek Nila is at the end of this road, I owe her an apology about that cup."] }],
    dare: ["Saat jarum besar menyentuh angka dua belas. Tidak sedetik pun lebih.", "When the big hand touches twelve. Not one second later."], end: [{ by: "champ", say: ["Tepat waktu, akhirnya! Ini capnya. Jalan terakhir menuju angka nol.", "On time at last! Here is the stamp. The last road leads to zero."] }] },
  { place: "zero", time: "dusk", town: ["Sabang", "Sabang"], title: ["Kilometer Nol", "Kilometer Zero"],
    champ: { name: "Nek Nila", look: look({ skin: "#d9995f", hair: "bob", hairColor: "#aab4bd", face: "smile", top: "racesuit", bottom: "racepants", shoes: "goldshoes", glasses: "round" }), paint: "#ffb800", rim: "split", fit: { body: "race", glass: "gold", lights: "xenon", tires: "slick", suspension: "slam", livery: "checker" } },
    open: [{ by: "champ", say: ["Akhirnya sampai. Piala itu kubuat supaya kalian keliling negeri, bukan supaya disimpan di lemari.", "You made it at last. I had that cup made so you would travel the country, not so it could sit in a cupboard."] }, { by: "krom", say: ["Maafkan aku, Nek. Piala itu sudah pulang.", "I am sorry, Nek. The cup is home now."] }, { by: "darma", say: ["Tinggal satu pelajaran lagi: mengalahkan guru kami. Kami sendiri tidak pernah bisa.", "There is one lesson left: beating our teacher. We never could."] }],
    dare: ["Umurku tujuh puluh, mesinku baru dipanaskan. Ayo, Nak, jangan sungkan.", "I am seventy and my engine is just warming up. Come on, child, don't hold back."], end: [{ by: "champ", say: ["Nah, begitu caranya! Kompas ini milikmu. Mulai sekarang kamu yang menunjukkan jalan.", "Now that is how it is done! This compass is yours. From now on, you show the way."] }, { by: "darma", say: ["Dua puluh kota, satu keluarga. Pulang, yuk. Besok bengkel tetap buka jam delapan.", "Twenty towns, one family. Let's go home. The workshop still opens at eight tomorrow."] }, { by: "krom", say: ["Aku datang jam tujuh.", "I will be there at seven."] }] },
];
/** The story comes in journeys of ten chapters. Each has a car halfway, and a car, gems and a trophy at its end. */
export const PART = 10, LAST = chapters.length - 1, HALF = 4;
export const journeys: { name: Text; place: PlaceId; note: Text }[] = [
  { name: ["Piala Khatulistiwa", "The Equator Cup"], place: "circuit", note: ["Piala Khatulistiwa sudah pulang. Jalur Nusantara terbuka: sepuluh kota baru menunggu!", "The Equator Cup is home. The Archipelago Trail is open: ten new towns are waiting!"] },
  { name: ["Jalur Nusantara", "The Archipelago Trail"], place: "zero", note: ["Kamu sampai di Kilometer Nol. Semua kota sudah kamu taklukkan!", "You reached Kilometer Zero. You have beaten every town!"] },
];
export const journeyOf = (chapter: number) => Math.floor(chapter / PART);

export type Prize = { coins: number; xp: number; credits?: number; fuel?: number; rim?: string; part?: string; cloth?: string; item?: string; car?: string };
export type StoryRace = { id: string; mode: ModeId; /** Counted from the first race of this difficulty. */ index: number; chapter: number; at: number; champion: boolean; rival: Omit<cat.Rival, "level">; prize: Prize };
export type Road = { mode: Mode; races: StoryRace[]; /** The races of each chapter. */ chapters: StoryRace[][] };

const names = ["Acil", "Beni", "Cahyo", "Dina", "Endang", "Fajar", "Gita", "Hendra", "Indah", "Jaka", "Kiki", "Lukman", "Maya", "Nando", "Oki", "Putri", "Qori", "Reno", "Sekar", "Tomi", "Umi", "Vina", "Wati", "Yayan", "Zaki", "Bu Ratna", "Pak Gatot", "Bang Kribo", "Mbak Asri", "Kak Melly"];
const paints = ["#e02d2d", "#1557a3", "#3f9a35", "#e8a317", "#f1f2f2", "#26333f", "#d96a9c", "#4a3796", "#1f9fb0", "#d9601a", "#c0c4c8", "#a9d8c0"];
/** Cars that came after the roads of the story were drawn. They stay off them, or players who are on their way would get another road. */
const later = ["honda-mobilio-rs-2017", "toyota-fortuner-2026", "honda-cr-v-2026", "toyota-alphard-2026"], riders = cat.cars.filter((c) => !later.includes(c.id));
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
    const fits = riders.filter((c) => c.power <= power + 15 && cat.powerAt(c.id, TOP) >= power - 15).slice(-6), car = fits[below(fits.length)] ?? riders.at(-1)!;
    let engine = 0; while (engine < TOP && Math.abs(cat.powerAt(car.id, engine + 1) - power) < Math.abs(cat.powerAt(car.id, engine) - power)) engine++;
    return { car: car.id, ...(engine && { engine }) };
  };
  /** Steeper on the first journey than on the second, or nobody could build a car for the last towns. */
  const climb = ([from, step, far]: [number, number, number], x: number) => from + step * Math.min(x, PART) + far * Math.max(0, x - PART);
  const races: StoryRace[] = [], byChapter = chapters.map((c, chapter) => {
    const count = RACES.min + below(RACES.max - RACES.min + 1), who = shuffle(names), base = mode.pay * (250 + 50 * chapter), part = journeyOf(chapter), step = chapter % PART, round = (n: number) => Math.round(n / 10) * 10;
    // Six kinds of prizes, and never the same kind twice in a chapter.
    const kinds = shuffle(["coins", "credits", "fuel", "rim", "part", "cloth"] as const);
    return Array.from({ length: count }, (_, at): StoryRace => {
      const champion = at === count - 1, ease = (at / (count - 1)) * 0.8, power = climb(mode.power, chapter + ease), skill = Math.round((climb(mode.skill, chapter + ease) + (champion ? 0.02 : 0)) * 1000) / 1000;
      const kind = kinds[at], race = { id: `story:${id}:${races.length}`, mode: id, index: races.length, chapter, at, champion };
      const dress = () => { const fit: cat.Fit = {}; for (const slot of shuffle(["body", "lights", "tires", "suspension", "glass"] as const).slice(0, below(3))) { const list = cat.parts.filter((p) => p.slot === slot); fit[slot] = list[below(list.length)].id; } return { fit, ...(r() < 0.6 && { rim: cat.rims[below(cat.rims.length)].id }) }; };
      const rival = champion ? { id: race.id, name: c.champ.name, paint: c.champ.paint, rim: c.champ.rim, fit: c.champ.fit, skill, ...ride(power + 12) } : { id: race.id, name: who[at], paint: paints[below(paints.length)], skill, ...ride(power), ...dress() };
      const prize: Prize = champion ? { coins: round(base * 2), xp: 2 * mode.xp, ...(step === HALF && { car: mode.cars[2 * part] }), ...(step === PART - 1 && { credits: mode.lastGems[part], item: mode.cups[part], car: mode.cars[2 * part + 1] }) }
        : kind === "coins" ? { coins: round(base * (1.2 + r() * 0.4)), xp: mode.xp }
        : { coins: round(base * (0.35 + r() * 0.15)), xp: mode.xp, ...(kind === "credits" ? { credits: mode.gems } : kind === "fuel" ? { fuel: mode.fuel } : { [kind]: turn(shelf[kind], chapter) }) };
      const made: StoryRace = { ...race, rival, prize }; races.push(made); return made;
    });
  });
  const road = { mode, races, chapters: byChapter }; roads.set(key, road); return road;
}

type Has = Pick<State, "story">;
/** The road is the same for both kinds of car. Whoever comes with an electric one meets the same people in electric cars. */
export const inElectric = (r: StoryRace): StoryRace => { const rival = cat.electric(r.rival); return { ...r, id: rival.id, rival }; };
/** The story race with this id, or null for any other rival. */
export function storyRace(s: Has, id: string): StoryRace | null {
  const [mark, mode, at] = cat.plainId(id).split(":"); if (mark !== "story" || !s.story.seed || !modes.some((m) => m.id === mode)) return null;
  const race = roadOf(s.story.seed, mode as ModeId).races[Number(at)] ?? null; return race && cat.isEvRace(id) ? inElectric(race) : race;
}
/** Anyone you can race, the people of the story and the challengers included. */
export const racerOf = (s: Pick<State, "story" | "dare" | "duel" | "level" | "kopdar" | "phone">, id: string) => champRace(id)?.rival ?? potRace(id)?.rival ?? storyRace(s, id)?.rival ?? dareRace(s, id)?.rival ?? duelRace(s, id)?.rival ?? cat.racer(id);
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
/** Coins in place of something this player, or this car, has already, or that does not fit this car. */
export function insteadOf(p: Prize, s: Pick<State, "wardrobe">, car?: { model: string; rims?: string[]; parts?: string[] }): number {
  const x = p.cloth && s.wardrobe.includes(p.cloth) ? cat.cloth(p.cloth) : p.rim && car?.rims?.includes(p.rim) ? cat.rim(p.rim) : p.part && car && (car.parts?.includes(p.part) || !cat.suits(car.model, cat.part(p.part))) ? cat.part(p.part) : null;
  return x ? Math.floor(x.price / 2) : 0;
}
