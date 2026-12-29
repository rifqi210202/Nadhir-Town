import type { Text } from "./i18n";

/** What changed for the player, newest first. Add a line here with every feature. */
export type Version = { id: string; date: string; name: Text; changes: Text[] };
export const versions: Version[] = [
  { id: "1.95", date: "2026-12-29", name: ["Peta lebih lega", "Room for the map"], changes: [
    ["Peta kecil di taxi online tidak lagi menempel pada kotak rating.", "The small map of the online taxi no longer touches the rating."],
    ["Kotak ratingnya lebih kecil, jadi jalannya lebih terlihat.", "The rating is smaller, so you see more of the road."]] },
  { id: "1.94", date: "2026-12-29", name: ["Gembul di mana-mana", "Chubby everywhere"], changes: [
    ["Di HP dan browser yang kartu grafisnya tidak bisa dipakai, mobil di sekolah mengemudi dan taxi online sekarang gembul seperti di garasi, dengan bentuk, livery, pelek, ban, body kit, dan pelatnya sendiri.", "On phones and browsers whose graphics card can not be used, the cars of the driving school and the online taxi are now as chubby as in the garage, with their own shape, livery, rims, tires, body kit and plate."],
    ["Sekolah mengemudi dan taxi online berjalan lagi di versi satu halaman.", "The driving school and the online taxi work again in the one-page version."]] },
  { id: "1.93", date: "2026-12-29", name: ["Sekolah selalu 3D", "The school is always in 3D"], changes: [
    ["Lapangan sekolah mengemudi sekarang tampil 3D juga di HP dan browser yang kartu grafisnya tidak bisa dipakai, dengan kerucut, rambu, lampu merah, dan garasinya.", "The training ground of the driving school is now in 3D as well on phones and browsers whose graphics card can not be used, with its cones, signs, lights and garages."],
    ["Kalau gambar 3D berhenti di tengah pelajaran, pelajaranmu tetap lanjut.", "When the 3D picture stops during a lesson, your lesson goes on."]] },
  { id: "1.92", date: "2026-12-29", name: ["Taxi selalu 3D", "The taxi is always in 3D"], changes: [
    ["Kota taxi online sekarang tampil 3D juga di HP dan browser yang kartu grafisnya tidak bisa dipakai. Denah datar dari atas sudah tidak ada.", "The town of the online taxi is now in 3D as well on phones and browsers whose graphics card can not be used. The flat plan from above is gone."],
    ["Kalau gambar 3D berhenti di tengah jalan, perjalananmu tetap lanjut.", "When the 3D picture stops during a ride, your ride goes on."]] },
  { id: "1.91", date: "2026-12-29", name: ["Taxi online", "Online taxi"], changes: [
    ["Kantor taxi online berdiri di Peta kunjungan, mulai level 3. Kamu bisa menarik penumpang kapan saja, sebanyak yang kamu mau.", "The online taxi office opened on the map of Places to visit, from level 3. Drive passengers at any time, as many as you like."],
    ["Kamu menyetir mobilmu sendiri di kota 3D, dengan lampu merah, mobil lain, dan peta mini yang menunjukkan jalan.", "You drive your own car through a 3D town with red lights, other cars, and a little map that shows the way."],
    ["Pilih satu dari tiga order. Ada penumpang yang buru-buru dan ada yang minta santai, dan tip mereka dua kali lipat.", "Pick one of three orders. Some passengers are in a hurry and some want it easy, and they tip twice as much."],
    ["Penumpang memberi rating sampai 5,0. Menabrak, menerobos lampu merah, naik trotoar, dan terlambat menurunkannya.", "Passengers rate you up to 5.0. Crashes, red lights, sidewalks and being late bring it down."],
    ["Tarif naik di jam sibuk dan malam hari. Ada bonus untuk 3, 6, dan 10 penumpang sehari, dan lima pangkat mitra dengan tarif yang makin tinggi.", "Fares go up in the rush hour and at night. There are prizes for 3, 6 and 10 passengers a day, and five partner ranks with better and better fares."],
    ["Ada juga 3 misi, 2 gelar, dan tugas harian baru.", "There are also 3 new missions, 2 titles, and new daily tasks."]] },
  { id: "1.90", date: "2026-12-29", name: ["Sekolah mengemudi", "Driving school"], changes: [
    ["Ada gedung baru di Peta kunjungan: Sekolah mengemudi, mulai level 2. Kamu menyetir mobilmu sendiri di lapangan latihan 3D.", "There is a new building on the map of Places to visit: the driving school, from level 2. You drive your own car on a 3D training ground."],
    ["Dua belas pelajaran: zig-zag, rem mendadak, parkir maju, mundur, dan paralel, rambu dan lampu merah, putar balik, angka delapan, sampai ujian akhir.", "Twelve lessons: slalom, emergency stop, parking forwards, in reverse and parallel, signs and red lights, turning around, a figure eight, and the final exam."],
    ["Setir, gas, rem, dan mundur kamu pegang sendiri, dengan jari atau papan ketik. Kameranya bisa dari belakang mobil atau dari atas.", "Steering, gas, brake and reverse are all yours, by finger or keyboard. The camera looks from behind the car or from above."],
    ["Bingung? Tekan Contoh, dan Pak Sabar menyetir dulu di depanmu.", "Not sure how? Press Watch, and Pak Sabar drives it for you first."],
    ["Nilai mulai dari 100 dan berkurang kalau menyenggol kerucut atau menerobos lampu. Setiap bintang baru dibayar koin.", "Your score starts at 100 and drops when you hit a cone or run a light. Every new star pays coins."],
    ["Kumpulkan SIM Perunggu, Perak, dan Emas dengan fotomu sendiri. Ada juga 3 misi, 3 gelar, dan tugas harian baru.", "Collect the Bronze, Silver and Gold License with your own photo on them. There are also 3 new missions, 3 titles, and new daily tasks."]] },
  { id: "1.89", date: "2026-12-29", name: ["Uji tenaga", "Power test"], changes: [
    ["Mobilmu naik ke atas rol di bengkel uji 3D. Tahan gasnya, dan roda penggeraknya berputar di atas rol sementara grafik tenaganya digambar di layar besar. Buka Acara, tab Uji tenaga, mulai level 5.", "Your car goes on the rollers in a 3D test workshop. Hold the gas, and its driven wheels turn on the rollers while the big screen draws the power chart. Open Events, tab Power test, from level 5."],
    ["Lepas gasnya di kotak hijau untuk tiga bintang. Kalau terlalu lama, mesinnya kena pembatas putaran dan knalpotnya meletup.", "Let go of the gas in the green box for three stars. Hold it too long, and the engine hits its limiter and the exhaust pops."],
    ["Hasilnya grafik tenaga dan torsi. Uji lagi setelah upgrade mesin, dan garis putus-putus menunjukkan tenaga sebelumnya.", "The result is a chart of power and torque. Test again after an engine upgrade, and a dashed line shows how it was before."],
    ["Tangga tenaga dari 200 sampai 950 HP. Setiap anak tangga membayar koin sekali, dan yang tinggi juga gems.", "A power ladder from 200 to 950 HP. Every step pays coins once, and the high ones gems too."],
    ["Menguji gratis dan tidak memakai bensin. Tiga uji yang bagus setiap hari dibayar koin.", "Testing is free and uses no fuel. Three good tests a day pay coins."],
    ["Dua misi baru, tugas harian dan mingguan baru, dan gelar Penjinak Badai.", "Two new missions, new daily and weekly tasks, and the title Storm Tamer."]] },
  { id: "1.88", date: "2026-12-28", name: ["Roda berputar", "Turning wheels"], changes: [
    ["Roda semua mobil berputar di semua balapan: balapan kota, cerita, teman, kejuaraan, taruhan, Grand Prix tim, drift, oval, dan drag jarak.", "The wheels of every car turn in every race: town, story, friends, championship, bets, team Grand Prix, drift, oval and distance drag."],
    ["Putarannya mengikuti laju mobil. Pelan saat berangkat, dan jari-jari peleknya kabur saat kencang.", "They follow the speed of the car. Slow at the start, and the spokes blur when it goes fast."],
    ["Roda belakang selip lebih dulu saat gas ditahan di garis start dan saat mobil meluncur di balapan drift.", "The rear wheels spin first when you hold the gas on the line, and while the car slides in a drift race."],
    ["Pelek dan ban dari toko ikut berputar, juga di perjalanan Sunmori.", "Rims and tires from the shop turn too, also on the Sunday ride."],
    ["Velg bawaan VW Beetle, VW Kombi, Mini Cooper, dan Fiat 500 punya lubang angin seperti mobil lama yang asli.", "The standard wheels of the VW Beetle, VW Kombi, Mini Cooper and Fiat 500 have slots for the air, like the real old cars."]] },
  { id: "1.87", date: "2026-12-28", name: ["Drag jarak", "Distance drag"], changes: [
    ["Balapan lurus dengan jarak sungguhan: 500 m, 750 m, 1 km, 1,25 km, 1,5 km, 1,75 km, dan 2 km. Buka Balapan, tab Drag jarak.", "Straight races over a real distance: 500 m, 750 m, 1 km, 1.25 km, 1.5 km, 1.75 km and 2 km. Open Races, tab Distance drag."],
    ["Lintasannya 3D. Kamu melihat mobilmu dari belakang, dengan tribun penonton, papan jarak, dan gerbang finis. Setiap jarak ada di tempat yang berbeda.", "The strip is in 3D. You see your car from behind, with stands full of people, distance boards and a finish arch. Every distance is in another place."],
    ["Mobilmu punya enam gigi dan tabung nitro. Jarak yang lebih jauh memberi lebih banyak tabung.", "Your car has six gears and bottles of nitro. Longer distances give you more bottles."],
    ["Setiap jarak punya tiga lawan. Kalahkan semua 21 lawan untuk Trofi Raja Drag dan gelar baru.", "Every distance has three rivals. Beat all 21 for the Drag King Trophy and a new title."],
    ["Waktu terbaikmu tercatat di setiap jarak, dan ada misi harian dan mingguan baru.", "Your best time is kept for every distance, and there are new daily and weekly missions."]] },
  { id: "1.86", date: "2026-12-28", name: ["Pesta Tahun Baru", "New Year party"], changes: [
    ["Pesta Tahun Baru berlangsung sampai 4 Januari. Tekan tombol kembang api di atas garasi, atau buka Acara, tab Tahun Baru.", "The New Year party runs until 4 January. Press the fireworks button above your garage, or open Events, tab New Year."],
    ["Jalur hadiah memberi koin, gems, dan Menara Jam Tahun Baru. Di ujungnya kamu memilih satu mobil emas: Toyota Supra, Nissan Skyline, atau Lamborghini Countach.", "The road of prizes holds coins, gems and the New Year Clock Tower. At its end you pick a golden car: a Toyota Supra, a Nissan Skyline or a Lamborghini Countach."],
    ["Tepat tengah malam 1 Januari terbuka kado 20.270 koin dan 10 gems. Hitung mundurnya ada di layar acara.", "At midnight on 1 January a gift opens with 20,270 coins and 10 gems. The countdown is on the event screen."],
    ["Setiap hari kamu bisa menyalakan sepuluh roket di atas kota. Tekan tepat saat roket melewati cincin emas untuk ledakan yang paling besar.", "Every day you can light ten rockets over the town. Press just as a rocket passes the golden ring for the biggest burst."],
    ["Hadiah yang sudah kamu capai tidak hangus. Masih bisa diambil setelah pestanya selesai.", "Prizes you reached are never lost. You can still take them after the party."]] },
  { id: "1.85", date: "2026-12-28", name: ["Rakit mesin 3D", "Build an engine in 3D"], changes: [
    ["Orang membawa mesin yang terbongkar, dan kamu yang merakitnya. Buka Acara, tab Rakit mesin, mulai level 6.", "People bring you engines in pieces, and you put them together. Open Events, tab Engine bench, from level 6."],
    ["Mesinnya 3D dan bisa kamu putar dengan jari. Pasang kruk as, piston, sabuk timing, busi, dan yang lain dalam urutan yang masuk akal. Awas, ada bebek karet di dalam kotaknya.", "The engine is 3D, and you can turn it with your finger. Fit the crankshaft, pistons, timing belt, spark plugs and the rest in an order that works. Careful, there is a rubber duck in the box."],
    ["Kencangkan baut dan setel timing pada saat yang tepat, lalu hidupkan. Pistonnya bergerak, sabuknya berputar, dan suaranya sesuai jenis mesinnya.", "Tighten the bolts and set the timing at the right moment, then start it. The pistons move, the belt turns, and it sounds like that kind of engine."],
    ["Ada lima mesin, dari 4 silinder sampai V12, dengan rak bintang, lima sebutan, misi baru, dan latihan tanpa batas.", "There are five engines, from an inline four to a V12, with a shelf of stars, five titles, new missions and unlimited practice."]] },
  { id: "1.84", date: "2026-12-28", name: ["Mobil derek 3D", "A tow truck in 3D"], changes: [
    ["Ketiga truk derek sekarang model 3D dengan wajahnya masing-masing, difoto dari sudut yang sama dengan mobil yang mogok.", "All three tow trucks are 3D models now, each with a face of its own, seen from the same corner as the car that broke down."],
    ["Di jalan, mobilnya mundur ke pengait lalu moncongnya terangkat. Jalan, rumah, dan pohonnya juga 3D.", "On the road the car rolls up to the hook and its nose goes up. The street, houses and trees are 3D too."]] },
  { id: "1.83", date: "2026-12-28", name: ["Mobil derek", "Tow truck"], changes: [
    ["Mobil orang mogok di kota, dan sekarang kamu bisa menjemputnya. Pangkalan derek ada di Peta kunjungan, mulai level 5.", "Cars break down in town, and now you can pick them up. The yard of the tow truck is on the map of Places to visit, from level 5."],
    ["Cari jalan tercepat lewat macet, jalan yang ditutup, dan gang sempit. Pulangnya harus lewat jalan lain, karena gang tidak muat kalau ada mobil di belakang.", "Find the quickest way past traffic jams, closed streets and narrow alleys. The way home is another one, because an alley is too tight with a car behind you."],
    ["Kaitkan dua rantai saat jarumnya di hijau. Jalan yang cepat dan rantai yang pas memberi sampai 3 bintang.", "Hook two chains while the needle is in the green. A quick way and good chains earn up to 3 stars."],
    ["Ada tiga truk derek, lima sebutan dengan hadiah gems, dan misi menderek yang baru.", "There are three tow trucks, five titles with gems, and new towing missions."]] },
  { id: "1.82", date: "2026-12-28", name: ["Sewakan mobilmu", "Rent out your cars"], changes: [
    ["Mobil yang menganggur bisa disewakan. Buka Pasar mobil, tab Sewakan, mulai level 4. Mobil dari gudang dan lantai 2 juga boleh.", "Cars that stand still can be rented out. Open the Car market, tab Rent out, from level 4. Cars from storage and from the second floor may go too."],
    ["Ada empat orang di loket, dan setiap 4 jam datang orang baru. Mereka menyewa 2, 6, 12, atau 24 jam.", "Four people wait at the counter, and new ones come every 4 hours. They rent for 2, 6, 12 or 24 hours."],
    ["Mobil yang sesuai keinginan penyewa dibayar 40% lebih banyak, dan mobil bersih 10% lebih banyak. Penyewa yang puas memberi sampai 3 bintang.", "The car a customer dreams of pays 40% more, and a clean one 10% more. A happy customer gives up to 3 stars."],
    ["Makin banyak bintang, makin terkenal rentalmu, dan semua penyewa membayar lebih. Mobilnya selalu kembali, dan bayarannya menunggu.", "More stars make your rental better known, and then everybody pays more. The car always comes back, and the pay waits for you."]] },
  { id: "1.81", date: "2026-12-28", name: ["Siang dan malam", "Day and night"], changes: [
    ["Garasimu sekarang punya pagi, siang, senja, dan malam, mengikuti jam perangkatmu.", "Your garage has morning, day, dusk and night now, by the clock of your device."],
    ["Saat gelap, lampu jalan dan jendela kota menyala, bintang terlihat dari jendela garasi, dan kunang-kunang keluar kalau tidak hujan atau bersalju.", "When it is dark the street lamps and the windows of the town light up, stars show in the garage windows, and fireflies come out unless it rains or snows."],
    ["Lebih suka selalu siang atau selalu malam? Tekan gambar musim di atas garasi dan pilih sendiri.", "Do you prefer it always day or always night? Press the season above the garage and choose."],
    ["Lantai atas, garasi tetangga, dan balapan di kotamu ikut suasana yang sama. Kamera juga langsung memilih suasana yang cocok.", "The upper floor, the garages of neighbors and races in your own town share the same light. The camera starts with the matching mood too."]] },
  { id: "1.80", date: "2026-12-28", name: ["Misi jauh lebih banyak", "Many more missions"], changes: [
    ["Sekarang ada 15 misi setiap hari dan sampai 15 misi setiap minggu, dulu 5. Isinya diambil dari lebih dari 200 jenis dan disesuaikan dengan level kamu.", "There are 15 missions a day and up to 15 a week now, up from 5. They come from more than 200 kinds and fit your level."],
    ["Misinya juga tentang drift, oval, kuis, bioskop, garasi impian, kado, rongsokan, peti emas, lapak khusus, dan masih banyak lagi.", "They also ask for drifting, ovals, the quiz, the drive-in, dream cars, gifts, the scrap heaps, the gold chest, special bays and much more."],
    ["Hadiah tambahan baru setelah 8 dan 12 misi, dengan gems. Tiga misi yang tidak kamu suka boleh dilewati.", "New extras after 8 and 12 missions, with gems. You can skip three missions you do not like."],
    ["Tombol Ambil semua hadiah mengambil semuanya sekali tekan.", "The Claim all rewards button collects everything with one press."],
    ["Misi membantu tetangga sekarang menghitung setiap tugas. Dulu harus membereskan satu rumah penuh, dan di level awal misinya tidak bisa selesai.", "The missions about helping neighbors count every chore now. It used to take a whole house, and at low levels they could not be finished."]] },
  { id: "1.79", date: "2026-12-28", name: ["Lapak khusus", "Special work bays"], changes: [
    ["Empat lapak khusus: ban, cat, mesin, dan interior. Pekerjaan yang cocok selesai 25% lebih cepat dengan bayaran yang sama.", "Four special bays: tires, paint, engines and interiors. The jobs they are made for take 25% less time for the same pay."],
    ["Ubah lapak yang sudah ada lewat tab Lapak di jendela pekerjaan, tanpa perlu tempat baru. Atau beli yang baru lewat Tata.", "Change the bay you have in the Bay tab of the job window, without any new space. Or buy a new one under Edit."],
    ["Setiap lapak punya warna lantai dan peralatannya sendiri, dan pekerjaan yang cocok ditandai petir.", "Every bay has its own floor and its own equipment, and the jobs made for it carry a lightning bolt."],
    ["Dua misi baru dan satu gelar baru: Bos Empat Lapak.", "Two new missions and one new title: Boss of Four Bays."]] },
  { id: "1.78", date: "2026-12-28", name: ["Balapan oval dan pit stop", "Oval races and pit stops"], changes: [
    ["Balapan baru: 8 mobil, 4 sampai 5 putaran, di 4 sirkuit oval. Buka Balapan lalu Oval, mulai level 6.", "A new kind of race: 8 cars, 4 to 5 laps, on 4 ovals. Open Races and then Oval, from level 6."],
    ["Lawannya teman-temanmu di dalam game, dengan mobil mereka sendiri. Pindah lajur dan pakai slipstream untuk menyalip.", "You race your friends inside the game, in their own cars. Change lanes and use the slipstream to pass."],
    ["Pit stop kamu kerjakan sendiri: ganti empat ban tepat waktu sambil bensin diisi. Kru balapmu ikut membantu.", "You do the pit stop yourself: change four tires at the right moment while the fuel goes in. Your race crew helps."],
    ["Misi, gelar, dan rekor putaran tercepat yang baru.", "New missions, titles and a record for your fastest lap."],
    ["Jarum drift sekarang bergerak benar untuk pemain yang menyalakan kurangi gerakan di perangkatnya.", "The drift needle now moves properly for players whose device is set to reduce motion."],
    ["Tombol putar mobil di Garasi impian tidak lagi lepas dari jari saat ditekan agak lama.", "The button that turns the cars in the dream garage no longer slips away from a longer press."]] },
  { id: "1.77", date: "2026-12-28", name: ["Teman di dalam game", "Friends inside the game"], changes: [
    ["Tab Lawan teman sekarang berisi teman yang ada di dalam game: tetanggamu dan semua kenalan dari kopdar. Tidak perlu file lagi.", "The Friends tab of the races now holds the friends inside the game: your neighbors and everybody you know from the coffee meets. No more files needed."],
    ["Setiap teman punya mobil dan cara menyetir sendiri. Setiap kali kalah mereka berlatih, jadi makin lama makin sulit.", "Every friend has their own car and their own way of driving. They practice every time they lose, so they get harder to beat."],
    ["Sedang berkunjung? Klik mobil tetangga atau kenalanmu, lalu Balapan lawan mobil ini.", "On a visit? Click the car of a neighbor or somebody you know, then Race this car."],
    ["File garasi tetap bisa dikirim dan dikunjungi, dan tidak lagi berisi nilai cara menyetirmu.", "You can still send garage files and visit them, and they no longer hold how well you drive."]] },
  { id: "1.76", date: "2026-12-28", name: ["Balapan lawan teman", "Race your friends"], changes: [
    ["Balapan melawan mobil teman dari file garasi yang mereka kirim. Buka Balapan lalu Lawan teman, atau tekan Balapan saat berkunjung ke garasinya.", "Race the cars of your friends from the garage files they sent. Open Races and then Friends, or press Race on a visit to their garage."],
    ["Mobilnya tampil persis seperti di garasi mereka, dengan tenaga mesinnya. Cara menyetir temanmu juga ikut di file yang dibuat mulai versi ini.", "The car looks just like it does in their garage and has the power of its engine. Files made from this version on also carry how well your friend drives."],
    ["Mobil temanmu jauh lebih kuat? Pilih Setara, dan tenaganya disamakan dengan mobilmu.", "Is your friend's car much stronger? Pick Even, and it gets the same power as yours."],
    ["Setiap teman memberi koin sekali sehari, dan skor kalian berdua dicatat.", "Each friend pays coins once a day, and the score between you is kept."],
    ["Satu misi baru dan satu gelar baru: Sahabat Aspal.", "One new mission and one new title: Friendly Rival."]] },
  { id: "1.75", date: "2026-12-28", name: ["Rintangan dan toko di petualangan", "Obstacles and shops on the adventure"], changes: [
    ["Peta petualangan sekarang punya rintangan: jalan tergenang, pasir, pohon tumbang, batu longsor, lumpur, dan kabut tebal. Setiap peta punya tiga jenis.", "The adventure map has obstacles now: a flooded road, sand, a fallen tree, a rockslide, mud and thick fog. Every map has three kinds."],
    ["Bereskan sendiri dengan menekan tiga kali saat jarum di hijau. Makin pas tekananmu, makin besar hadiahnya, dan jalannya selalu terbuka di akhir.", "Clear them yourself: press three times while the needle is in the green. The better you do, the more you get, and the road is always open in the end."],
    ["Mobil yang cocok bisa langsung menerobos: ban lumpur, suspensi tinggi, Rak Petualang, Lampu Reli, atau mobil 4x4 seperti Jimny. Bisa juga pakai tali derek, atau jalan memutar.", "The right car drives straight on: mud tires, a raised suspension, the Adventure Rack, Rally Lamps, or a 4x4 like the Jimny. Or use a tow rope, or take the long way around."],
    ["Setiap bagian peta punya toko dengan tiga barang: jeriken, tali derek, bekal makan yang menambah 50% koin, dan satu barang yang sedang diskon 30%.", "Every part of the map has a shop with three things: a jerrycan, a tow rope, a lunch box that adds 50% coins, and one of them is 30% off."],
    ["Tiga pajangan garasi baru, satu untuk setiap peta: perahu layar, api unggun, dan orang-orangan sawah. Hanya dijual di toko petualangan.", "Three new pieces for your garage, one for each map: a sailboat, a campfire and a scarecrow. Only sold in the adventure shops."],
    ["Dua misi baru dan satu gelar baru: Pembuka Jalan.", "Two new missions and one new title: Trailblazer."]] },
  { id: "1.74", date: "2026-12-28", name: ["Halaman statistik", "Statistics page"], changes: [
    ["Buka Profil, lalu Statistik, lalu Buka halaman statistik. Di sana ada tipe pemainmu, angka-angka utama, dan apa yang paling sering kamu lakukan.", "Open Profile, then Statistics, then the statistics page. It shows your kind of player, the main numbers, and what you do most."],
    ["Grafik harian untuk balapan, pekerjaan, koin, dan XP, selama 7 atau 30 hari terakhir. Sentuh satu hari untuk membaca angkanya, atau lihat sebagai tabel.", "A daily chart of races, jobs, coins and XP for the last 7 or 30 days. Touch a day to read it, or see it as a table."],
    ["Rekor pribadi: waktu tercepat, kecepatan tertinggi, reaksi tercepat, menang beruntun, dan lainnya. Rekor balapan yang pecah langsung disebut di layar hasil.", "Personal records: fastest time, top speed, quickest start, wins in a row and more. A race that breaks one says so on the result."],
    ["Mobil andalan dengan podium tiga besar, koin dan gems yang masuk dan keluar, dan semua angka lain per bagian.", "Your busiest cars with a podium, the coins and gems that came in and went out, and every other number by topic."],
    ["Garasi lama tetap membawa jumlah balapan dan pekerjaannya. Koin, rekor, dan grafik baru dicatat mulai versi ini.", "Older garages keep their totals of races and jobs. Coins, records and the chart start with this version."],
    ["Dua gelar baru: Tak Terkalahkan dan Penghuni Garasi.", "Two new titles: Unbeaten and Lives in the Garage."]] },
  { id: "1.73", date: "2026-12-28", name: ["Kado untuk tetangga", "Gifts for the neighbors"], changes: [
    ["Mulai level 3 kamu bisa mengirim kado ke tetangga. Buka peta kunjungan lalu Kado, atau ketuk tombol kado saat berkunjung. Setiap hari ada 3 kado, satu untuk setiap tetangga.", "From level 3 you can send gifts to the neighbors. Open the map and then Gifts, or tap the gift button on a visit. There are 3 gifts a day, one for each neighbor."],
    ["Ada 12 pilihan isi, 6 kertas kado, dan 4 warna pita. Setiap tetangga punya selera sendiri: baca petunjuknya, lalu lihat wajahnya saat kado dibuka.", "Pick from 12 gifts, 6 papers and 4 ribbons. Every neighbor has a taste of their own: read the hint, then watch their face when they open it."],
    ["Besoknya mereka membalas lewat kotak surat. Makin suka mereka, makin besar balasannya.", "The next day they send something back to your mailbox. The more they like your gift, the more comes back."],
    ["Kado mengumpulkan pita persahabatan, sampai 5 untuk setiap tetangga. Pita ketiga memberi pajangan garasi yang tidak dijual, berbeda untuk setiap tetangga.", "Gifts earn bows of friendship, up to 5 for each neighbor. The third bow brings a piece for your garage that nobody sells, a different one from everybody."],
    ["Sesekali ada tetangga yang sedang bahagia. Hari itu poin kadonya dua kali lipat, dan kado kesukaannya dibalas dengan gems.", "Now and then a neighbor has a happy day. A gift counts double then, and one they love brings a gem back."],
    ["Tiga misi baru dan dua gelar baru: Si Murah Hati dan Kesayangan Warga.", "Three new missions and two new titles: Generous Heart and Darling of the Block."]] },
  { id: "1.72", date: "2026-12-28", name: ["Balapan drift", "Drift races"], changes: [
    ["Mulai level 4 ada balapan drift. Buka Balapan, lalu Drift: mobilmu sendiri meluncur menyamping di lintasan penuh tikungan, lengkap dengan asap dan bekas ban.", "From level 4 there are drift races. Open Races, then Drift: your own car slides sideways around a course full of corners, with smoke and tire marks."],
    ["Satu pedal saja: tahan untuk menambah miring, lepas untuk mengurangi. Jaga jarumnya di zona hijau, dan jangan sampai melintir.", "Just one pedal: hold to lean more, let go to lean less. Keep the needle in the green zone, and do not spin out."],
    ["Lima lintasan: Parkiran Mal, Kelok Kebun Teh, Dermaga Malam, Kelok Hutan Pinus, dan Stadion Drift. Tiga lawan menjalani lintasan yang sama denganmu.", "Five courses: Mall Parking, Tea Garden Bends, Night Docks, Pine Forest Hairpins and the Drift Stadium. Three others drive the same course as you."],
    ["Lima balapan drift setiap hari berhadiah koin, dan 3 bintang pertama di setiap lintasan memberi gems.", "Five drift races every day pay coins, and your first 3 stars on every course bring gems."],
    ["Tiga misi baru dan dua gelar baru: Jagoan Miring dan Raja Drift.", "Three new missions and two new titles: Sideways Ace and Drift King."]] },
  { id: "1.71", date: "2026-12-28", name: ["Kuis berhadiah", "Quiz show"], changes: [
    ["Mulai level 3 ada Kuis Gembul. Buka Acara, lalu Kuis: 10 soal tentang mobil di game ini, dan tiga kuis setiap hari berhadiah koin.", "From level 3 there is the Garage Quiz. Open Events, then Quiz: 10 questions about the cars in this game, and three quizzes every day pay coins."],
    ["Tebak mobil dari bayangan, ekor, potongan gambar, suara mesin, atau ceritanya. Ada juga soal negara asal, mesin, mobil tertua, dan mobil terkencang.", "Guess a car from its shadow, its tail, a piece of the picture, its engine sound or its story. There are also questions about countries, engines, the oldest and the fastest car."],
    ["Dua bantuan di setiap kuis: Buang 2 jawaban salah, atau Telepon teman yang tidak selalu benar.", "Two helps in every quiz: drop 2 wrong answers, or call a friend who is not always right."],
    ["Semua benar memberi 1 gem setiap hari. Mobil yang pernah kamu jawab benar tercatat, dan mengenal 10, 20, 30, dan 40 mobil juga memberi gems.", "Ten out of ten brings 1 gem every day. Cars you got right are kept in a list, and knowing 10, 20, 30 and 40 cars brings gems too."],
    ["Tiga misi baru dan dua gelar baru: Kutu Buku Mobil dan Profesor Mobil.", "Three new missions and two new titles: Car Bookworm and Professor of Cars."]] },
  { id: "1.70", date: "2026-12-28", name: ["Bioskop drive-in", "Drive-in cinema"], changes: [
    ["Mulai level 7 ada bioskop drive-in di peta kunjungan. Pilih film, dan tetangga serta teman kopdar datang menonton dengan mobilnya.", "From level 7 there is a drive-in cinema on the map of places to visit. Choose a film, and neighbors and friends from the coffee meet come to watch in their cars."],
    ["Parkirkan mobil mereka. Mobil yang tinggi menutupi layar untuk mobil di belakangnya, dan sebagian penonton punya keinginan khusus. Tukang parkir siap membantu.", "Park their cars. A tall car hides the screen from the cars behind it, and some guests have a special wish. The parking man is there to help."],
    ["Selama film berjalan, antar jajanan ke mobil yang memesan. Uangnya dari tiket, tip, dan jajanan. Tiga bintang pertama di setiap film memberi gems.", "While the film runs, bring snacks to the cars that want them. You earn from tickets, tips and snacks. The first three stars with every film bring a gem."],
    ["Ada 8 film karangan dengan adegan bergerak. Tempat parkir, layar, dan warung jajannya bisa ditingkatkan. Empat pertunjukan setiap hari.", "There are 8 made-up films with moving scenes. The parking lot, the screen and the snack stand can be upgraded. Four shows every day."],
    ["Tiga misi baru dan dua gelar baru: Juru Putar Film dan Raja Layar Lebar.", "Three new missions and two new titles: Projectionist and King of the Big Screen."]] },
  { id: "1.69", date: "2026-12-28", name: ["Sponsor", "Sponsors"], changes: [
    ["Mulai level 5, merek menawarkan kontrak. Setiap minggu ada 3 tawaran: kecil, sedang, dan besar. Buka Balapan, lalu Sponsor.", "From level 5 brands offer you contracts. There are 3 offers every week: small, medium and big. Open Races, then Sponsors."],
    ["Stiker mereknya menempel di pintu dan kap mobil pilihanmu. Kelihatan di garasi, di balapan, di foto, dan di mobil 3D, juga di atas livery.", "The sticker of the brand goes on the doors and the hood of the car you choose. You see it in the garage, in races, in photos and on the car in 3D, also over a livery."],
    ["Penuhi target balapan dengan mobil itu, lalu ambil bayarannya setiap minggu. Kontrak tanpa minggu yang terlewat memberi bonus gems.", "Reach the goal by racing that car, and collect your pay every week. A contract without a missed week ends with a bonus in gems."],
    ["Ada 10 merek karangan dengan bintang kepercayaan. Makin dipercaya, makin besar bayarannya. Mulai level 25 kamu bisa punya 2 kontrak, dan mulai level 60 ada 3.", "There are 10 made-up brands with stars of trust. The more they trust you, the more they pay. From level 25 you can have 2 contracts, and from level 60 there are 3."],
    ["Tiga misi baru dan dua gelar baru: Bintang Iklan dan Duta Merek.", "Three new missions and two new titles: Poster Star and Brand Ambassador."]] },
  { id: "1.68", date: "2026-12-28", name: ["Mobilio RS lebih rendah", "A lower Mobilio RS"], changes: [
    ["Bentuk Honda Mobilio RS diperbaiki. Sekarang bodinya panjang, atapnya rendah, dan jaraknya dekat ke jalan, seperti MPV aslinya.", "The Honda Mobilio RS has a better shape. It is now long, with a low roof, and sits close to the road like the real one."],
    ["Bemper dan sisi bawahnya sekarang sewarna bodi, dan ikut berubah kalau mobilnya dicat.", "Its bumper and side skirts now have the color of the body, and change with the paint."],
    ["Mobil, modifikasi, dan livery yang sudah kamu punya tetap aman.", "The cars, parts and liveries you already have stay as they are."]] },
  { id: "1.67", date: "2026-12-28", name: ["Empat mobil keluarga baru", "Four new family cars"], changes: [
    ["Ada 4 mobil baru di toko: Honda Mobilio RS, Honda CR-V 2026, Toyota Fortuner GR 2026, dan Toyota Alphard 2026. Sekarang semuanya ada 43 mobil.", "There are 4 new cars in the shop: Honda Mobilio RS, Honda CR-V 2026, Toyota Fortuner GR 2026 and Toyota Alphard 2026. That makes 43 cars in all."],
    ["Mobilnya bisa dimodifikasi penuh: pelek, ban, bodi, lampu, cat, pelat, dan livery buatanmu sendiri. Setiap mobil punya suara mesin dan isi tangki sendiri.", "You can change everything on them: rims, tires, body, lights, paint, plate and your own livery. Each has its own engine sound and tank."],
    ["Koleksi baru: Keluarga Masa Kini. Kumpulkan keempatnya untuk mendapat koin, gems, dan XP.", "A new set: Families of Today. Collect all four for coins, gems and XP."],
    ["Koleksi Keluarga Toyota dan Empat Roda Bertenaga ikut bertambah. Hadiah yang sudah kamu ambil tetap milikmu.", "The Toyota and four-wheel-drive sets have grown too. Rewards you have collected stay yours."]] },
  { id: "1.66", date: "2026-12-28", name: ["Toko oleh-oleh dan stiker", "Souvenir shops and stickers"], changes: [
    ["Setiap tempat di peta sekarang punya toko oleh-oleh dengan 4 stiker sendiri. Ada 10 toko dan 40 stiker. Tekan tombol tas saat berkunjung.", "Every place on the map now has a souvenir shop with 4 stickers of its own. There are 10 shops and 40 stickers. Press the bag button on a visit."],
    ["Tempel stikernya di pintu garasi atau kotak perkakas. Geser, besarkan, dan putar sesukamu. Ketuk pintu garasimu untuk mulai.", "Stick them on your garage door or your toolbox. Drag, resize and turn them as you like. Tap your garage door to start."],
    ["Pintu garasimu ikut terlihat di foto garasi, dan teman yang membuka file garasimu juga melihatnya.", "Your garage door shows up in garage photos, and friends who open your garage file see it too."],
    ["Setiap hari ada satu stiker setengah harga. Stiker kilau dibayar dengan gems dan terbuka setelah 3 stiker lain dari toko itu kamu punya.", "Every day one sticker is half price. Shiny stickers cost gems and open once you have the other 3 of that shop."],
    ["Toko yang lengkap memberi hadiah koin dan gems. Ada juga 3 misi dan 2 gelar baru.", "A complete shop brings a gift of coins and gems. There are also 3 new missions and 2 new titles."]] },
  { id: "1.65", date: "2026-12-28", name: ["Garasi impian tetangga", "Dream cars of the neighbors"], changes: [
    ["Tetangga sekarang menitipkan mobil bersama gambar mobil impiannya. Ubah mobilnya sampai sama dengan gambar. Ada 24 impian dari 6 tetangga.", "Neighbors now leave a car with a picture of their dream car. Change the car until it looks the same. There are 24 dreams from 6 neighbors."],
    ["Kamu mengatur 7 bagian: cat, pelek, ban, tinggi, bodi, lampu, dan kaca. Semuanya gratis, karena part-nya milik tetangga.", "You set 7 parts: paint, rims, tires, height, body, lights and glass. It is all free, because the parts belong to the neighbor."],
    ["Persis sama memberi 3 bintang. Kalau bingung, minta petunjuk. Dengan petunjuk, paling banyak 2 bintang.", "An exact match earns 3 stars. Ask for a hint when you are stuck. With a hint you get 2 stars at most."],
    ["Mau lebih sulit? Main dari ingatan: gambarnya tertutup setelah 12 detik, dan bayarannya 50% lebih banyak.", "Want it harder? Play from memory: the picture closes after 12 seconds and the pay is 50% higher."],
    ["Mobil yang jadi dipajang di dinding impian. Empat impian dari satu tetangga memberi hadiah koin dan gems. Buka lewat peta kunjungan atau saat berkunjung. Ada juga 3 misi dan 2 gelar baru.", "Finished cars hang on the dream wall. All four dreams of one neighbor bring a gift of coins and gems. Open it from the town map or on a visit. There are also 3 new missions and 2 new titles."]] },
  { id: "1.64", date: "2026-12-28", name: ["Tamu istimewa", "Special guests"], changes: [
    ["Orang terkenal sekarang mampir ke kota usahamu dan minta diantar. Ada 10 tamu, dari penyanyi rok sampai astronaut. Semuanya tokoh buatan kami.", "Famous people now visit your business town and ask for a ride. There are 10 guests, from a rock singer to an astronaut. We made all of them up."],
    ["Setiap tamu minta mobil tertentu, misalnya mobil merah, mobil dari Jepang, atau mobil langka. Mobil yang cocok memberi 1 bintang. Permintaan tambahan dan mobil yang bersih masing-masing menambah 1 bintang lagi.", "Every guest wants a certain car, such as a red one, one from Japan or a rare one. The right car earns 1 star. The extra wish and a clean car add 1 star each."],
    ["Makin banyak bintang, makin besar bayarannya. Di usaha kesukaannya, tamu membayar 25% lebih banyak. Tamu sabar menunggu, dan menolak itu gratis.", "More stars mean better pay. At their favorite business guests pay 25% more. They wait patiently, and saying no is free."],
    ["Dari daftar permintaan kamu bisa langsung ke cat, part, livery, pelat, atau cuci mobil, lalu kembali ke tamunya.", "From the list of wishes you can go straight to paint, parts, livery, plate or the wash, and come back to the guest."],
    ["Bintang dari setiap perjalanan menjadi persahabatan dengan 3 hadiah untuk setiap tamu. Buku tamu menyimpan foto perjalanan terbaik. Ada juga 3 misi dan 2 gelar baru.", "The stars of all rides grow into a friendship with 3 gifts for every guest. The guest book keeps a photo of the best ride. There are also 3 new missions and 2 new titles."]] },
  { id: "1.63", date: "2026-12-28", name: ["Kota usaha", "Business town"], changes: [
    ["Bangun kotamu sendiri lewat tombol toko di kiri bawah layar atau dari peta kunjungan. Ada 10 usaha: dari cuci mobil dan warung bakso sampai hotel dan museum mobil.", "Build a town of your own with the shop button at the bottom left of the screen or from the town map. There are 10 businesses, from a car wash and a meatball stall to a hotel and a car museum."],
    ["Setiap usaha mengumpulkan koin sampai penuh, lalu menunggu kamu ambil. Sekali tekan mengambil semua yang penuh. Pom bensin juga memberi bensin dan museum memberi gems.", "Every business gathers coins until it is full and then waits for you. One press collects from all the full ones. The gas station also gives fuel and the museum gives gems."],
    ["Setiap usaha punya dua teman. Kalau bersebelahan, hasilnya naik 15% untuk setiap teman, jadi susunannya seperti teka-teki kecil. Memindahkan usaha gratis.", "Every business has two friends. Side by side they earn 15% more for each friend, so the layout is a small puzzle. Moving a business is free."],
    ["Tingkatkan usaha sampai tingkat 5 dan lihat bangunannya ikut tumbuh. Setiap hari ada satu usaha yang ramai dan memberi 50% lebih banyak.", "Upgrade a business up to level 5 and watch the building grow. Every day one of them is busy and earns 50% more."],
    ["Mobil yang kamu pajang di garasi ikut lewat di jalan kotamu. Ada juga 5 hadiah kota, 4 misi, dan 2 gelar baru.", "Cars on show in your garage drive through the streets of your town. There are also 5 town gifts, 4 missions and 2 new titles."]] },
  { id: "1.62", date: "2026-12-27", name: ["Paspor petualangan", "Adventure passport"], changes: [
    ["Tombol buku merah di kanan layar membuka paspormu. Setiap tempat yang pernah kamu datangi mendapat cap dengan gambar dan tanggalnya sendiri.", "The red book on the right of the screen opens your passport. Every place you have been to gets a stamp with a picture and date of its own."],
    ["Ada 48 tempat di 6 halaman: 20 kota cerita, 3 jalan-jalan jauh, 11 tempat di kotamu, 9 bagian peta petualangan, dan 5 jalanan balap.", "There are 48 places on 6 pages: 20 towns of the story, 3 long trips, 11 places in your own town, 9 parts of the adventure maps and 5 race streets."],
    ["Kamu sendiri yang menekan capnya. Setiap cap memberi koin dan XP, dan halaman yang penuh juga memberi gems.", "You press the stamps yourself. Every stamp pays coins and XP, and a full page pays gems too."],
    ["Kota yang sudah kamu menangkan di mode cerita langsung bisa dicap. Kalahkan juaranya di setiap tingkat kesulitan untuk 3 bintang.", "Towns you already won in the story can be stamped right away. Beat the champion on every difficulty for 3 stars."],
    ["Sampul paspor berganti warna kalau capnya bertambah: hijau, biru, merah, ungu, lalu emas. Ada juga 3 misi dan 2 gelar baru.", "The cover changes color as you collect stamps: green, blue, red, purple, then gold. There are also 3 new missions and 2 new titles."]] },
  { id: "1.61", date: "2026-12-27", name: ["Album foto", "Photo album"], changes: [
    ["Tombol kamera sekarang membuka kamera dan album. Setiap foto yang kamu jepret otomatis masuk ke album, sampai 60 foto.", "The camera button now opens a camera and an album. Every photo you take goes into the album by itself, up to 60 photos."],
    ["Mobilmu juga bisa difoto sendirian: pilih mobilnya, pilih satu dari 20 kota, lalu putar mobilnya sampai sudutnya pas.", "You can photograph one car too: pick the car, pick one of 20 towns, and turn the car until the angle is right."],
    ["Di album, foto bisa diberi tulisan dan bintang, disimpan ke perangkat, dijadikan foto profil, atau dihapus.", "In the album you can add words and a star to a photo, save it to your device, make it your profile photo, or delete it."],
    ["Ada 8 halaman hadiah, misalnya Keliling barat dan Lima musim. Isi semua tempatnya dengan foto, lalu ambil koin, gems, dan XP.", "There are 8 reward pages, such as Around the west and Five seasons. Fill every place with a photo, then collect coins, gems and XP."],
    ["Ada juga 3 misi dan 2 gelar baru.", "There are also 3 new missions and 2 new titles."]] },
  { id: "1.60", date: "2026-12-27", name: ["Main ganti ban", "Tire change game"], changes: [
    ["Ada permainan baru di Acara: Ganti ban. Buka baut, lepas roda lama, ambil ban yang diminta papan, lalu kencangkan bautnya menyilang, secepat mungkin.", "There is a new game under Events: Tire change. Loosen the bolts, pull off the old wheel, take the tire on the sign, and tighten the bolts crosswise, as fast as you can."],
    ["Ada tiga kelas: Bengkel, Balapan, dan Juara. Waktumu menentukan medali emas, perak, atau perunggu, dan rekormu disimpan.", "There are three classes: Workshop, Race and Champion. Your time decides between gold, silver and bronze, and your record is kept."],
    ["Lima permainan pertama setiap hari memberi koin dan XP. Emas pertama di setiap kelas memberi gems.", "The first five games of a day pay coins and XP. The first gold of every class pays gems."],
    ["Ada juga 3 misi dan 2 gelar baru.", "There are also 3 new missions and 2 new titles."]] },
  { id: "1.59", date: "2026-12-27", name: ["Hadiah koleksi mobil", "Car set rewards"], changes: [
    ["Galeri mobil punya tab baru: Hadiah koleksi. Semua 39 mobil dikelompokkan ke dalam 12 koleksi, misalnya Legenda Jepang, Bintang 80-an, dan Keluarga Ferrari.", "The car gallery has a new tab: Set rewards. All 39 cars are grouped into 12 sets, such as Legends of Japan, Stars of the Eighties and The Ferrari Family."],
    ["Punya semua mobil dalam satu koleksi? Ambil hadiahnya: koin, gems, dan XP. Makin sulit koleksinya, makin besar hadiahnya.", "Got every car of a set? Collect the reward: coins, gems and XP. The harder the set, the bigger the reward."],
    ["Mobil yang dulu pernah kamu punya ikut dihitung, walau sudah dijual. Titik di tombol galeri memberi tahu kalau ada hadiah yang siap diambil.", "Cars you had before count too, even if you sold them. A dot on the gallery button tells you when a reward is waiting."],
    ["Ada juga 2 misi dan 2 gelar baru.", "There are also 2 new missions and 2 new titles."]] },
  { id: "1.58", date: "2026-12-27", name: ["Balapan taruhan koin", "Race for coins"], changes: [
    ["Balapan punya tab baru: Taruhan koin. Empat pembalap patungan koin yang sama banyak, lalu adu gugur di semifinal dan final. Pemenangnya membawa pulang semua koin.", "Races have a new tab: Race for coins. Four drivers put in the same number of coins and race a knockout with a semifinal and a final. The winner takes all the coins."],
    ["Ada lima patungan, dari 100 sampai 4.000 koin. Makin besar patungannya, makin jago lawannya. Tenaga mobil lawan mengikuti mobilmu.", "There are five pots, with entries from 100 to 4,000 coins. The bigger the pot, the better the rivals. Their cars are as strong as yours."],
    ["Kamu boleh ikut paling banyak 3 kali sehari. Finalnya menunggu, jadi kamu bisa isi bensin atau servis dulu.", "You can enter up to 3 times a day. The final waits for you, so you can fill up or have your car serviced first."],
    ["Ada juga 3 misi dan 2 gelar baru.", "There are also 3 new missions and 2 new titles."]] },
  { id: "1.57", date: "2026-12-27", name: ["Kejuaraan balap", "Championships"], changes: [
    ["Balapan punya tab baru: Kejuaraan. Satu musim berisi lima seri di lima kota, melawan tujuh pembalap yang sama. Setiap seri memberi poin, dan poin terbanyak jadi juara umum.", "Races have a new tab: Championship. A season has five races in five towns, against the same seven drivers. Every race gives points, and the most points win the season."],
    ["Ada empat kelas dengan batas tenaga: 250, 400, 600, dan 900 HP. Jadi mobil kecilmu juga bisa juara, asal tidak melebihi batas kelasnya.", "There are four classes with a power limit: 250, 400, 600 and 900 HP. So your small cars can win too, as long as they stay under the limit."],
    ["Tiga besar naik podium dan membawa pulang medali emas, perak, atau perunggu. Musim baru dengan lawan dan kota baru dibuka setiap Senin. Musim yang sudah berjalan boleh diselesaikan kapan saja.", "The first three stand on the podium and take home a gold, silver or bronze medal. A new season with new rivals and towns opens every Monday. A season that has begun can be finished at any time."],
    ["Ada juga 3 misi dan 2 gelar baru.", "There are also 3 new missions and 2 new titles."]] },
  { id: "1.56", date: "2026-12-27", name: ["Grand Prix tim", "Team Grand Prix"], changes: [
    ["Balapan punya tab baru: Grand Prix tim. Bentuk tim dari 2 sampai 6 mobilmu, lalu adu total tenaganya dengan tim lawan. Mobil yang selama ini menganggur jadi berguna.", "Races have a new tab: Team Grand Prix. Make a team of 2 to 6 of your own cars and put their power against another team. Cars that stood idle are useful now."],
    ["Ada enam piala dari level 3 sampai 25. Kalahkan tiga tim untuk merebut satu piala. Setiap Senin semua piala, tim lawan, dan lintasannya berganti.", "There are six cups, from level 3 to 25. Beat three teams to win one. Every Monday the cups, the teams and the tracks change."],
    ["Setiap lintasan cocok untuk satu jenis mobil, yang dapat tenaga tambahan 10%. Di setiap putaran kamu boleh mendorong timmu satu kali: tekan saat jarumnya di bagian hijau.", "Every track suits one kind of car, which gets 10% more power. Once a lap you may push your team: press while the needle is on the green part."],
    ["Balapan yang terputus bisa dilanjutkan tanpa bensin lagi. Ada juga 3 misi dan 2 gelar baru.", "A race that was cut off can go on without more fuel. There are also 3 new missions and 2 new titles."]] },
  { id: "1.55", date: "2026-12-27", name: ["Kopdar, Sunmori, dan kotak surat", "Car meets, Sunmori and the mailbox"], changes: [
    ["Bangunan baru di peta kunjungan mulai level 3: kedai Kopi Gembul. Setiap Sabtu ada kopdar bertema, setiap Minggu ada Sunmori, dan satu hari kerja acak setiap minggu juga ada kopdar.", "A new building on the map with places to visit, from level 3: the coffee shop Kopi Gembul. There is a meet with a theme every Saturday, a Sunmori every Sunday, and one more meet on a random weekday each week."],
    ["Undangannya muncul di garasi. Ikut atau tidak, terserah kamu. Di hari Sunmori kamu konvoi dulu bersama rombongan, lengkap dengan klakson.", "The invitation appears in your garage. Join or not, it is up to you. On a Sunmori you first ride in a convoy, with your own horn."],
    ["Ajak orang-orang di kopdar mengobrol. Tebak topik kesukaannya, lalu jadikan mereka kenalan, teman, sampai sahabat. Ada 20 orang.", "Talk to the people at the meet. Guess what they love to talk about, and turn them into friends, up to best friends. There are 20 people."],
    ["Setiap kopdar menambah ketenaran. Ada 7 gelar ketenaran dengan hadiah, dan sponsor mengirim koin setiap minggu.", "Every meet adds to your fame. There are 7 ranks of fame with gifts, and a sponsor sends coins every week."],
    ["Kotak surat di kiri bawah garasi: undangan, surat dari teman, uang sponsor, dan hadiah yang bisa diambil sekaligus.", "A mailbox at the bottom left of the garage: invitations, letters from friends, sponsor money, and gifts you can take all at once."]] },
  { id: "1.54", date: "2026-12-27", name: ["Halaman profil dan VIP", "The profile page and VIP"], changes: [
    ["Halaman profil baru: tekan fotomu di kiri atas garasi. Di sana ada nama, ID, medali, mobil terkuat, tetangga paling akrab, dan statistikmu.", "A new profile page: press your photo at the top left of the garage. It shows your name, ID, medals, strongest cars, closest neighbors and statistics."],
    ["Mobil utama: pilih satu mobil untuk berdiri di panggung profilmu, dan putar sesukamu dalam 3D.", "A main car: choose the car that stands on the platform of your profile, and turn it around in 3D."],
    ["Ganti foto profil dengan avatar, 10 gambar, mobil yang pernah kamu punya, atau foto dari perangkatmu. Hiasi dengan 17 bingkai.", "Change your photo to your avatar, one of 10 pictures, a car you have owned, or a photo from your device. Put it in one of 17 frames."],
    ["Kumpulkan 33 gelar dari yang kamu lakukan di garasi, lalu pakai yang paling kamu suka. Namamu juga bisa diganti; yang pertama gratis.", "Collect 33 titles for what you do in the garage, and wear the one you like best. You can change your name too; the first time is free."],
    ["VIP sampai level 10. Naiknya dari koin dan gems yang kamu belanjakan di dalam game, tanpa uang sungguhan. Ada hadiah harian, hadiah sekali, bayaran kerja lebih besar, dan bingkai khusus.", "VIP up to level 10. It grows with the coins and gems you spend in the game, never with real money. There is a daily gift, a gift for each level, more pay for jobs, and special frames."]] },
  { id: "1.53", date: "2026-12-27", name: ["Balai lelang mobil", "The car auction"], changes: [
    ["Gedung baru di peta kunjungan mulai level 5: Balai Lelang. Setiap 4 jam ada 4 mobil, banyak yang sudah dimodifikasi. Tawar bersaing dengan warga kota, sampai Pak Sutan mengetuk palunya.", "A new building on the map with places to visit, from level 5: the auction hall. There are 4 cars every 4 hours, many with extra parts. Bid against people of the city until Pak Sutan lets the hammer fall."],
    ["Koin tawaranmu ditahan dulu, dan kembali semuanya kalau kamu kalah. Setiap mobil bisa kamu coba satu kali.", "The coins of your bid are held, and you get all of them back if you lose. You can try for each car once."],
    ["Daftarkan mobilmu sendiri, sampai 3 mobil sehari. Pilih harga buka dan lamanya, lihat peluang lakunya, lalu tonton harganya naik.", "Bring a car of your own, up to 3 a day. Choose the opening price and how long it stays, see the chance to sell, and watch the price go up."],
    ["Tombol palu di garasi membawamu langsung ke sana, tanpa lewat peta. Ada tiga misi baru.", "The hammer button in the garage takes you there at once, without the map. There are three new missions."]] },
  { id: "1.52", date: "2026-12-27", name: ["Kru balap", "A race crew"], changes: [
    ["Karyawanmu sekarang bisa ikut balapan. Pilih lewat tombol Pilih kru di jendela Balapan: 1 orang mulai level 2, 2 orang mulai level 12, dan 3 orang mulai level 40.", "Your employees can now come along to races. Pick them with the Pick crew button in the Races window: 1 person from level 2, 2 from level 12 and 3 from level 40."],
    ["Setiap orang punya tugas sendiri: start lebih mudah, oper gigi lebih longgar, koin atau XP lebih banyak, balapan tanpa bensin, atau mobil yang tidak ikut aus.", "Everybody has a duty: an easier start, more forgiving shifts, more coins or XP, a race without fuel, or a car that does not wear."],
    ["Kru punya bintang sendiri untuk balapan, dan ada tiga misi baru.", "The crew earns its own stars for racing, and there are three new missions."],
    ["Foto garasi yang berisi banyak mobil jadi lebih cepat.", "The photo of a garage full of cars is quicker."]] },
  { id: "1.51", date: "2026-12-27", name: ["Cuci mobil sendiri", "Wash your own cars"], changes: [
    ["Mobil sekarang jadi kotor karena dipakai: balapan, antar barang, dan jalan-jalan. Saat musim hujan dan salju lebih cepat kotor. Mobil kotor tetap sekuat biasanya.", "Cars now get dirty when they are used: races, deliveries and long trips. It goes faster in the rain and in the snow. A dirty car is as strong as ever."],
    ["Cuci sendiri: klik mobil yang kotor, tekan Cuci, gosok dengan spons, lalu semprot busanya. Makin kotor mobilnya, makin besar koin dan XP-nya.", "Wash it yourself: click a dirty car, press Wash, rub it with the sponge, then spray the foam away. The dirtier the car, the more coins and XP."],
    ["Tiga misi baru untuk mencuci mobil.", "Three new missions for washing cars."]] },
  { id: "1.50", date: "2026-12-27", name: ["Pelat nomor dan bonus cepat", "Number plates and the quick bonus"], changes: [
    ["Pasang pelat nomormu sendiri di semua mobil: tulis sampai 10 huruf dan angka, atau biarkan game memilih. Tulisannya gratis. Ada 12 model pelat, dari putih biasa sampai batik kawung, neon, dan emas.", "Put a number plate of your own on every car: write up to 10 letters and digits, or let the game pick. The letters are free. There are 12 looks, from plain white to kawung batik, neon and gold."],
    ["Bonus cepat: ambil bayaran begitu pekerjaan selesai untuk tambahan 10% koin. Tombol di lapak menunjukkan bonusnya dan berapa lama lagi.", "The quick bonus: collect as soon as a job is done for 10% more coins. The button on the bay shows the bonus and how long it lasts."],
    ["Tiga misi baru: satu untuk pelat nomor pertamamu, dua untuk bayaran yang diambil cepat.", "Three new missions: one for your first number plate, two for collecting quickly."],
    ["Diperbaiki: mobil teman yang memakai livery sekarang bisa dibuka partnya saat berkunjung.", "Fixed: a friend's car that wears a livery can now be opened to see its parts during a visit."]] },
  { id: "1.49", date: "2026-12-27", name: ["Tempat rongsokan", "The junkyard"], changes: [
    ["Tempat baru di peta kunjungan mulai level 6: tempat rongsokan Bang Jupri. Gali tumpukannya untuk mencari suku cadang, lima kali gratis setiap hari.", "A new place on the map with places to visit, from level 6: the junkyard of Bang Jupri. Dig in the heaps for parts, five times a day for free."],
    ["Setiap tiga hari ada tiga mobil rongsokan yang bisa dibeli murah. Pasang suku cadangnya, lihat karatnya hilang sedikit demi sedikit, lalu cat dengan warna pilihanmu.", "Every three days there are three wrecks to buy for little. Put the parts on, watch the rust go away bit by bit, and paint the car in a color you like."],
    ["Tiga barang garasi yang hanya ada di tumpukan rongsokan: Dino Rongsokan, Meja Mobil Pres, dan Menara Dop Antik.", "Three garage items that only the scrap heaps have: the Scrap Dino, the Crushed Car Table and the Vintage Hubcap Tower."],
    ["Dua misi baru untuk mobil rongsokan yang selesai diperbaiki.", "Two new missions for wrecks you restore."]] },
  { id: "1.48", date: "2026-12-27", name: ["Seratus level", "A hundred levels"], changes: [
    ["Level tertinggi naik dari 50 menjadi 100, dengan lima gelar baru sampai Legenda Abadi. Di atas level 50 hadiah koinnya tiga kali lipat, dan setiap kelipatan 5 level memberi 10 gems.", "The highest level went up from 50 to 100, with five new ranks up to Eternal Legend. Above level 50 the coins are three times as much, and every fifth level pays 10 gems."],
    ["Level 60, 70, 80, 90, dan 100 masing-masing memberi mobil. Mobil level 100 berwarna emas.", "Levels 60, 70, 80, 90 and 100 each give a car. The one of level 100 is gold."],
    ["Sembilan barang garasi baru, dari podium juara sampai monumen legenda. Bilik foto dan bioskop mini menghasilkan koin.", "Nine new garage items, from the winners' podium to the monument of legends. The photo booth and the mini cinema earn coins."],
    ["Empat lantai, tiga dinding, empat livery, dan dua baju baru.", "Four new floors, three walls, four liveries and two pieces of clothing."],
    ["Lantai 2 bisa diperluas sampai 49 mobil, pekerja sampai 12 orang, dan ada dua karyawan baru: Bu Marni dan Togar.", "The second floor grows up to 49 cars, you can have up to 12 workers, and there are two new employees: Bu Marni and Togar."],
    ["Gambar barang garasi dirapikan: bantalan sofa, kain meja biliar, isi rak, dan gerobak tidak lagi hilang saat diputar.", "Garage items are drawn right from every side: the sofa cushions, the billiard cloth, the shelf and the food cart no longer lose parts when turned."]] },
  { id: "1.47", date: "2026-12-27", name: ["Lima puluh level", "Fifty levels"], changes: [
    ["Level tertinggi naik dari 30 menjadi 50. Di atas level 30 hadiah koinnya dua kali lipat, dan level 40 serta 50 memberi mobil.", "The highest level went up from 30 to 50. Above level 30 the coins double, and levels 40 and 50 give a car."],
    ["Tekan bintang levelmu untuk melihat hadiah dan apa saja yang terbuka di setiap level.", "Press your level star to see the prize of every level and what opens there."],
    ["Sembilan barang garasi, tiga lantai, dan tiga dinding baru, dari level 19 sampai 50. Dua barang menghasilkan koin.", "Nine new garage items, three floors and three walls, from level 19 to 50. Two of the items earn coins."],
    ["Lantai 2 bisa diperluas lagi sampai 25 mobil, dan pekerja bertambah sampai 10 orang.", "The second floor can grow once more, up to 25 cars, and you can have up to 10 workers."]] },
  { id: "1.46", date: "2026-12-27", name: ["Garasi dua lantai", "A garage with two floors"], changes: [
    ["Bangun lantai 2 di atas garasimu: ruang pamer untuk mobil koleksi dan barang pajangan.", "Build a second floor on top of your garage: a showroom for your cars and things to show."],
    ["Mulai dari 4 mobil, dan bisa diperluas dua kali sampai 16 mobil.", "It starts with 4 cars and can grow twice, up to 16 cars."],
    ["Lantai dan dindingnya dipilih sendiri, terpisah dari lantai 1.", "It has a floor and walls of its own choice, apart from the first floor."]] },
  { id: "1.45", date: "2026-12-27", name: ["Ban selip saat start", "Wheelspin at the start"], changes: [
    ["Tahan tombol gas saat lampu hijau, lalu lepas di kotak hijau: ban menggigit dan mobilmu lebih cepat.", "Hold the gas on the green light and let go in the green box: the tires bite and your car is quicker."],
    ["Terlalu lama menahan membuat ban selip dan berasap, dan kamu rugi waktu. Tekan sebentar tetap aman seperti dulu.", "Hold it too long and the tires spin and smoke, which costs time. A short press is as safe as before."],
    ["Asap ban, bunyi decit, dan hasil start tampil di semua balapan drag.", "Tire smoke, squealing tires and the result of your start are in every drag race."]] },
  { id: "1.44", date: "2026-12-27", name: ["Pilihan kerja lebih banyak", "More jobs to choose from"], changes: [
    ["Enam pekerjaan baru: servis rem, servis AC, jahit jok, cat ulang bodi, rakit mobil kemping, dan turun mesin yang butuh 24 jam.", "Six new jobs: brake service, air-con service, new seat covers, full respray, camper build, and an engine overhaul that takes 24 hours."],
    ["Setiap pekerjaan punya gambar sendiri, dan daftarnya bisa disaring menurut lamanya.", "Every job has a picture of its own, and you can filter the list by how long they take."],
    ["Pekerjaan baru juga punya keahlian dan musim yang membayar lebih.", "The new jobs have mastery too, and a season that pays more for them."],
    ["Menyelesaikan pekerjaan seketika butuh 2 gems, lebih banyak kalau sisa waktunya di atas 8 jam.", "Finishing a job at once costs 2 gems, and more when over 8 hours are left."]] },
  { id: "1.43", date: "2026-12-27", name: ["Barang penghasil koin", "Things that earn coins"], changes: [
    ["Sepuluh barang garasi sekarang menghasilkan koin sendiri, juga saat game ditutup. Kalau sudah penuh, muncul koin di atasnya: tekan satu, semua terambil.", "Ten things for the garage now earn coins by themselves, also while the game is closed. A coin shows over what is full: press one and you collect them all."],
    ["Kulkas minuman, pompa bensin lawas, mesin permen, mesin dingdong, gerobak bakso, dan jukebox yang sudah kamu punya langsung ikut bekerja.", "The drinks fridge, vintage fuel pump, gumball machine, arcade machine, meatball cart and jukebox you already own start working right away."],
    ["Empat barang baru: kedai kopi mini, mesin camilan, rak aksesoris mobil, dan gerbang cuci mobil.", "Four new things: a coffee corner, a snack machine, a car accessories rack and a car wash arch."],
    ["Tekan angka koin di atas layar untuk melihat semuanya. Hanya satu dari setiap jenis yang menghasilkan.", "Press the coin counter at the top to see them all. Only one of each kind earns."]] },
  { id: "1.42", date: "2026-12-27", name: ["Keahlian kerja", "Job mastery"], changes: [
    ["Setiap pekerjaan di lapak servis punya 5 tingkat keahlian. Makin sering diselesaikan, makin tinggi tingkatnya.", "Every job in the work bay has 5 levels of mastery. The more often you finish it, the higher you get."],
    ["Naik tingkat memberi bonus 200 sampai 5.000 koin, dan tingkat tertinggi menambah 1 gems.", "A new level pays a bonus of 200 to 5,000 coins, and the highest one adds 1 gem."],
    ["Setiap tingkat menaikkan bayaran pekerjaan itu 3% dan XP-nya 10%, untuk seterusnya.", "Every level raises the pay of that job by 3% and its XP by 10%, for good."],
    ["Tab Keahlian di jendela lapak menampilkan kemajuanmu. Hitungannya mulai dari versi ini.", "The Mastery tab in the bay window shows how far you are. Counting starts with this version."]] },
  { id: "1.41", date: "2026-12-27", name: ["Kelangkaan mobil di galeri", "Rarity in the gallery"], changes: [
    ["Setiap kategori di galeri punya warna dan bintang sendiri: Common abu-abu 1 bintang, Uncommon hijau 2, Rare biru 3, Epic ungu 4, dan Legendary emas 5.", "Every category in the gallery has its own color and stars: Common gray with 1 star, Uncommon green with 2, Rare blue with 3, Epic purple with 4 and Legendary gold with 5."],
    ["Tombol baru di atas galeri menampilkan satu kategori saja, lengkap dengan jumlah mobil yang sudah terbuka.", "New buttons above the gallery show a single category, with how many of its cars you unlocked."]] },
  { id: "1.40", date: "2026-12-27", name: ["Dealer Ferrari", "Ferrari dealer"], changes: [
    ["Tombol rumah di kanan layar sekarang membuka peta kunjungan: tetangga, teman, dan dealer Ferrari ada di sana.", "The house button on the right now opens a map with the places you can visit: neighbors, friends and the Ferrari dealer."],
    ["Dealer memajang 5 Ferrari. Setiap Senin susunan dan warnanya berganti, dan dua di antaranya datang dengan pelek bonus.", "The dealer has 5 Ferraris on show. Every Monday the cars and their colors change, and two of them come with free rims."],
    ["Sembilan mobil baru yang hanya dijual di dealer: 308 GTB, F355, Daytona, Testarossa, Purosangue, 458 Italia, 250 GTO, Enzo, dan LaFerrari.", "Nine new cars that only the dealer sells: 308 GTB, F355, Daytona, Testarossa, Purosangue, 458 Italia, 250 GTO, Enzo and LaFerrari."],
    ["Semua orang boleh berkunjung dan melihat mobilnya dalam 3D. Untuk membeli, kamu butuh koin dan level yang cukup.", "Everybody can visit and look at the cars in 3D. To buy one you need the coins and the level."]] },
  { id: "1.39", date: "2026-12-27", name: ["Upgrade bagian mesin", "Engine part upgrades"], changes: [
    ["Mesin setiap mobil sekarang punya 8 bagian: filter udara, knalpot, radiator, ECU, injektor, turbo, noken as, dan piston. Masing-masing bisa naik sampai level 5.", "The engine of every car now has 8 parts: air filter, exhaust, radiator, ECU, injectors, turbo, camshaft and pistons. Each goes up to level 5."],
    ["Setiap level dibayar dengan koin, menambah HP, dan butuh waktu: 1, 2, 4, 8, lalu 12 jam. Mobilnya tetap bisa dipakai selama dikerjakan.", "Every level costs coins, adds HP and takes time: 1, 2, 4, 8 and then 12 hours. You can keep driving the car meanwhile."],
    ["Tidak mau menunggu? Selesaikan dengan gems, 3 gems untuk setiap jam yang tersisa.", "No time to wait? Finish it with gems, 3 for every hour that is left."],
    ["Bagian mesin yang sudah kamu beli sebelumnya langsung MAX, jadi tenaga mobilmu tidak berkurang.", "Engine parts you bought before are at MAX right away, so none of your cars lost power."]] },
  { id: "1.38", date: "2026-12-27", name: ["Galeri mobil", "Car gallery"], changes: [
    ["Galeri berisi semua 30 mobil di game, lewat tombol bingkai di kanan layar.", "A gallery with all 30 cars of the game, behind the picture frame on the right."],
    ["Setiap mobil bisa diputar 360 derajat dalam 3D. Cubit layar dengan dua jari untuk zoom, atau pakai tombol + dan -.", "Every car turns 360 degrees in 3D. Pinch with two fingers to zoom, or use the + and - buttons."],
    ["Mobil yang belum pernah kamu punya terkunci dan berwarna pudar. Ada petunjuk cara mendapatkannya.", "Cars you never had are locked and pale, with a note on where to get them."],
    ["Mobil yang sudah dijual tetap terbuka di galeri. Mobil yang dijual sebelum versi ini tidak tercatat.", "A car you sold stays unlocked. Cars sold before this version were not recorded."]] },
  { id: "1.37", date: "2026-12-26", name: ["Gacha Fast & Furious", "Fast & Furious gacha"], changes: [
    ["Acara gacha bertema film Fast & Furious (2009) di tombol bola ungu. Bayar dengan koin atau gems, isi dan peluangnya sama.", "A gacha event about the film Fast & Furious (2009) behind the purple ball. Pay with coins or gems, the cars and chances are the same."],
    ["Banyak bayangan mobil melaju di jalan malam, lalu satu mobil maju ke depan dan jadi milikmu.", "A pack of shadows races down a night road, then one car drives forward and is yours."],
    ["Sepuluh mobil baru yang tidak dijual di toko: Focus, 240SX, 540i, Grand National, WRX STI, Road Runner, Gran Torino, Chevelle, NSX, dan Charger R/T 1970.", "Ten new cars that no shop sells: Focus, 240SX, 540i, Grand National, WRX STI, Road Runner, Gran Torino, Chevelle, NSX and the 1970 Charger R/T."],
    ["Peluangnya tertulis per kategori, dari Common 55% sampai Legendary 1%. Mobil yang sama bisa keluar lagi.", "The chances are written by category, from Common 55% to Legendary 1%. The same car can come out again."]] },
  { id: "1.36", date: "2026-12-26", name: ["Sepuluh bab cerita baru", "Ten new story chapters"], changes: [
    ["Mode cerita sekarang 20 bab. Setelah Piala Khatulistiwa ada Jalur Nusantara: Singkawang, Banjarmasin, Toraja, Ternate, Jayawijaya, Labuan Bajo, Ende, Belitung, Bukittinggi, dan Sabang.", "The story now has 20 chapters. After the Equator Cup comes the Archipelago Trail: Singkawang, Banjarmasin, Toraja, Ternate, Jayawijaya, Labuan Bajo, Ende, Belitung, Bukittinggi and Sabang."],
    ["Sepuluh juara baru, sepuluh kota 3D baru yang juga menjadi latar balapannya, dan kelanjutan kisah Pak Darma dan Juragan Krom.", "Ten new champions, ten new 3D towns that are also the scenery of their races, and what happened next to Pak Darma and Juragan Krom."],
    ["Juara bab 15 dan bab 20 memberi mobil. Bab 20 juga memberi gems dan Kompas Nusantara untuk dipajang, beda warna di tiap tingkat kesulitan.", "The champions of chapters 15 and 20 give a car. Chapter 20 also gives gems and an Archipelago Compass to display, in a different color for each difficulty."],
    ["Yang sudah menamatkan bab 10 langsung lanjut ke bab 11. Perjalanan lamamu tidak berubah.", "If you finished chapter 10 you go straight on to chapter 11. The road you were on has not changed."]] },
  { id: "1.35", date: "2026-12-26", name: ["Lima musim", "Five seasons"], changes: [
    ["Sekarang ada lima musim: hujan, kemarau, gugur, salju, dan semi. Musim berganti setiap 3 hari, dan kota di sekitar garasimu ikut berubah.", "There are now five seasons: rain, dry, autumn, snow and spring. They change every 3 days, and the town around your garage changes with them."],
    ["Hujan, salju, daun, dan kelopak bunga turun di luar garasi, di semua balapan, dan di foto garasimu. Hasil balapan tidak terpengaruh.", "Rain, snow, leaves and petals fall outside the garage, in every race and in your garage photo. They do not change the result of a race."],
    ["Setiap musim punya pekerjaan yang bayarannya naik 25%. Tekan gambar musim di atas garasi untuk melihat jadwalnya, dan untuk melihat garasimu di musim lain.", "Every season has work that pays 25% more. Press the season above the garage for the calendar, and to see your garage in any other season."],
    ["Ketukan ganda pada tombol beli tidak lagi membuka menu di belakang jendela pada HP yang lambat.", "A double tap on a buy button no longer opens the menu behind the window on a slow phone."]] },
  { id: "1.34", date: "2026-12-26", name: ["Peti emas, XP balapan, dan kategori mobil", "Golden chest, race XP and car categories"], changes: [
    ["Peti emas di pojok kiri garasi bisa dibuka gratis setiap 2 jam. Isinya selalu koin dan XP, ditambah satu bonus. Peluang setiap bonus tertulis di jendelanya.", "The golden chest in the left corner of the garage opens for free every 2 hours. It always holds coins and XP, plus one bonus. The chance of every bonus is on the page."],
    ["Semua balapan sekarang memberi XP, menang ataupun kalah. Menang memberi sekitar empat kali lipat. Hasil balapan menunjukkan berapa lagi sampai level berikutnya.", "Every race now pays XP, win or lose. A win pays about four times as much, and the result shows how far the next level is."],
    ["Setiap mobil punya kategori: Common, Uncommon, Rare, Epic, atau Legendary. Tandanya ada di toko, pasar, Mystery Box, dan koleksimu.", "Every car has a category: Common, Uncommon, Rare, Epic or Legendary. You see it in the shop, the market, the Mystery Box and your collection."]] },
  { id: "1.33", date: "2026-12-26", name: ["Suara balapan", "The sound of a race"], changes: [
    ["Di semua balapan ada penyiar yang menghitung \"one, two, three, go!\". Kata go tepat bersamaan dengan lampu hijau.", "Every race has an announcer who counts \"one, two, three, go!\", with go right on the green light."],
    ["Penonton bergemuruh sebelum start, bersorak saat mobil melaju, dan bersorak lagi di garis finis.", "The crowd hums before the start, cheers when the cars leave, and cheers again at the finish."],
    ["Mesin dan knalpot kedua mobil terdengar. Setiap mobil punya suara mesin sendiri, dari dua silinder Fiat 500 sampai V12 Lamborghini.", "You hear the engine and exhaust of both cars. Every car has an engine sound of its own, from the two cylinders of the Fiat 500 to the V12 of the Lamborghini."],
    ["Musik langsung berhenti saat balapan dimulai dan kembali setelah hasilnya keluar.", "The music stops at once when a race starts and comes back with the result."]] },
  { id: "1.32", date: "2026-12-26", name: ["Lagu sendiri", "Your own music"], changes: [
    ["Lagu game bisa diganti dengan lagumu sendiri. Buka Atur, tekan Ganti lagu, lalu pilih MP3 dari perangkatmu.", "You can swap the game music for your own. Open Settings, press Change song, then pick an MP3 from your device."],
    ["Muat sampai 20 lagu, masing-masing paling besar 30 MB. Lagunya diputar bergantian di garasi dan saat balapan, dan kerasnya bisa diatur.", "There is room for 20 songs of up to 30 MB each. They play one after another in the garage and in races, with a volume of their own."],
    ["Lagunya hanya disimpan di browser ini dan tidak dikirim ke mana pun. Lagu bawaan game bisa dipilih lagi kapan saja.", "The songs stay in this browser only and are sent nowhere. You can go back to the game's own tunes at any time."]] },
  { id: "1.31", date: "2026-12-26", name: ["Speedometer balapan", "Race speedometer"], changes: [
    ["Semua balapan sekarang punya speedometer. Jarum dan angkanya mengikuti kecepatan mobilmu saat itu juga.", "Every race now has a speedometer. The needle and the number follow your car as it speeds up."],
    ["Setiap mobil punya kecepatan puncak sendiri, dari Fiat 500 yang 95 km/h sampai Ferrari F40 yang 320 km/h. Skala speedometernya ikut menyesuaikan.", "Every car has a top speed of its own, from 95 km/h for the Fiat 500 to 320 km/h for the Ferrari F40, and the dial is made to fit."],
    ["Setiap tahap mesin menambah 5% kecepatan puncak. Dengan mesin balap, yang tercepat sampai 400 km/h.", "Each engine stage adds 5% to the top speed. With a race engine the fastest car reaches 400 km/h."]] },
  { id: "1.30", date: "2026-12-26", name: ["Pola livery universal", "Livery patterns for all cars"], changes: [
    ["Pola untuk menggambar livery sekarang berbentuk bodi mobil yang dibuka: atap di tengah, kedua sisi di kiri dan kanan, depan dan belakang di ujung.", "The pattern for drawing a livery is now the body of a car cut open: the roof in the middle, a side on the left and right, the front and back at the ends."],
    ["Satu gambar pas di semua mobil. Yang kamu gambar di pintu tetap di pintu, dan yang di kap tetap di kap.", "One drawing fits all cars. What you draw on a door stays on the door, and what you draw on the hood stays on the hood."],
    ["Unduh pola mobil yang sedang dibuka, atau pola universal dengan area hijau yang aman untuk tulisan.", "Get the pattern of the car you are looking at, or the one for all cars with green areas that are safe for text."]] },
  { id: "1.29", date: "2026-12-26", name: ["Livery mobil", "Car liveries"], changes: [
    ["18 livery siap pakai, dari garis balap sampai Mega Mendung dan sisik naga. Yang sederhana dibeli dengan koin, yang langka dengan gems, dan sekali beli bisa dipasang di semua mobilmu.", "18 ready-made liveries, from racing stripes to Mega Mendung and dragon scales. Simple ones cost coins, rare ones gems, and once bought they fit all your cars."],
    ["Unggah gambar PNG atau JPG buatanmu, dan gambarnya langsung menempel di mobil. Ukuran dan letaknya bisa diatur.", "Upload your own PNG or JPG picture and it goes straight onto the car. You can change its size and place."],
    ["Livery terlihat di garasi, di tampilan 3D, di balapan, dan di foto.", "Liveries show in the garage, in 3D, in races and in photos."]] },
  { id: "1.28", date: "2026-12-26", name: ["Mystery Box berisi mobil", "A Mystery Box full of cars"], changes: [
    ["Mesin Mystery Box di tombol kado: tekan Mulai, lalu Stop, dan mobilnya keluar. Ada kotak perunggu, perak, dan emas.", "The Mystery Box machine behind the gift button: press Start, then Stop, and out comes a car. There is a bronze, a silver and a gold box."],
    ["Mobil yang kamu dapat tampil di panggung sewarna catnya. Ambil, atau putar lagi dengan gems.", "The car you got shows up on a stage in its own color. Take it, or spin again for gems."],
    ["Kotak kejutan harian sekarang ada di tab sebelahnya.", "The daily surprise box is now on the tab next to it."]] },
  { id: "1.27", date: "2026-12-26", name: ["Pasar mobil", "The car market"], changes: [
    ["Jual dan beli mobil di pasar mobil. Harganya naik dan turun setiap 3 jam mengikuti peminatnya.", "Buy and sell cars at the car market. Prices go up and down every 3 hours with the demand."],
    ["Enam mobil incaran kolektor dibeli dengan gems, mobil lainnya dengan koin.", "Six cars for collectors cost gems, the others cost coins."],
    ["Lihat grafik harga tujuh hari terakhir sebelum membeli atau menjual.", "See the price of the last seven days before you buy or sell."]] },
  { id: "1.26", date: "2026-12-26", name: ["Pameran mobil", "The car exhibition"], changes: [
    ["Aula Pameran dibuka kira-kira seminggu sekali selama 2 atau 3 hari. Panitia mengundangmu lewat pesan di garasi, dan kamu boleh menerima atau menolak.", "The Exhibition Hall opens about once a week for 2 or 3 days. The committee invites you with a message in your garage, and you may accept or decline."],
    ["Pajang mobil terbaikmu. Juri menilai desain dan modifikasinya, dan kamu boleh memperbaikinya sampai hari terakhir.", "Show your best car. The judges look at its design and changes, and you can improve it until the last day."],
    ["Hadiahnya gems: 8 untuk juara 1, 5 untuk juara 2, dan 3 untuk juara 3.", "The prizes are gems: 8 for first place, 5 for second and 3 for third."]] },
  { id: "1.25", date: "2026-12-26", name: ["Ditantang pembalap lewat", "Challenged by passing racers"], changes: [
    ["Pembalap acak kini datang menantangmu lewat pesan di atas garasi. Terima, tolak, atau jawab nanti.", "Random racers now come to challenge you with a message above your garage. Accept, decline, or answer later."],
    ["Pilih Mudah, Sedang, atau Sulit. Makin sulit makin besar hadiahnya, dan ada penantang yang memberi gem.", "Pick Easy, Medium or Hard. The harder it is, the bigger the prize, and some challengers pay a gem."],
    ["Klik ganda pada tombol mulai tidak lagi dihitung sebagai start terlalu cepat.", "A double click on the start button no longer counts as a jumped start."]] },
  { id: "1.24", date: "2026-12-26", name: ["Bensin dan servis tiap mobil", "Fuel and service for every car"], changes: [
    ["Setiap mobil punya tangki sendiri dengan takaran yang berbeda-beda. Mobil yang bensinnya habis tidak bisa dipakai sampai diisi, jadi pakai mobilmu yang lain dulu.", "Every car has a tank of its own, and each model holds a different amount. A car that is out of fuel cannot be used until you fill it, so take another one meanwhile."],
    ["Oli, busi, kampas rem, dan saringan udara perlu servis setelah 3 bulan, atau setelah beberapa balapan yang berat atau ketat.", "The oil, spark plugs, brake pads and air filter need service after 3 months, or after a few hard or close races."],
    ["Klik angka mobil siap di atas layar untuk melihat bensin dan kondisi semua mobil. Bensin dari hadiah kini masuk ke jeriken.", "Press the number of cars that are ready, at the top, to see the fuel and condition of every car. Fuel from prizes now goes into a jerrycan."]] },
  { id: "1.23", date: "2026-12-26", name: ["Tegak atau miring", "Upright or sideways"], changes: [
    ["Game bisa dimainkan dengan HP tegak atau miring. Semua layar menata diri ulang, juga di tengah balapan.", "Play with your phone upright or on its side. Every screen arranges itself again, even in the middle of a race."],
    ["Tombol Layar penuh dan Putar layar ada di garasi dan di Pengaturan.", "The buttons Full screen and Turn the screen are in the garage and in Settings."],
    ["Game bisa ditambahkan ke Layar Utama HP, lengkap dengan ikonnya sendiri.", "The game can be added to the home screen of your phone, with an icon of its own."]] },
  { id: "1.22", date: "2026-12-26", name: ["Balapan 3D", "Races in 3D"], changes: [
    ["Latar semua balapan kini 3D: panorama kota yang bergeser saat mobil melaju, penonton di pinggir jalan, dan papan finis.", "Every race now has a 3D scene: a town view that slides as you drive, a crowd beside the road, and a finish board."],
    ["Di mode cerita, setiap kota punya jalannya sendiri, dari pasir Bromo sampai dermaga kayu Makassar.", "In story mode every town has its own street, from Bromo's sand to Makassar's wooden pier."],
    ["Tombol gas tetap terlihat di layar laptop yang pendek.", "The gas button stays in view on short laptop screens."]] },
  { id: "1.21", date: "2026-12-26", name: ["Sepuluh kota mini", "Ten little towns"], changes: [
    ["Gambar setiap bab cerita kini berupa miniatur 3D bergaya kartun, dengan mobil juaranya di depan.", "Every story chapter now has a cartoon 3D miniature for a picture, with the champion's car in front."],
    ["Di HP, kartu bab bisa digeser ke samping.", "On a phone the chapter cards slide sideways."]] },
  { id: "1.20", date: "2026-12-26", name: ["Mode cerita", "Story mode"], changes: [
    ["Rebut Piala Khatulistiwa: 10 bab di 10 kota, masing-masing dengan juara dan ceritanya sendiri.", "Win the Equator Cup: 10 chapters in 10 towns, each with its own champion and story."],
    ["Jumlah balapan di setiap bab diacak khusus untukmu, dan setiap kemenangan memberi hadiah yang berbeda.", "How many races a chapter has is drawn just for you, and every win pays something different."],
    ["Tiga tingkat: Mudah, Sedang, dan Sulit. Makin sulit, makin besar hadiahnya, sampai Ferrari F40.", "Three difficulties: Easy, Medium and Hard. The harder it is, the bigger the rewards, up to a Ferrari F40."]] },
  { id: "1.19", date: "2026-12-26", name: ["Ruang pamer baru", "A new showroom"], changes: [
    ["My Own Cars kini berupa ruang pamer satu layar, dengan nama, kelas, dan tenaga di samping mobil.", "My Own Cars is now a showroom, with the name, class and power beside the car."],
    ["Cat, pelek, ban, bodi, mesin, suspensi, kaca, dan lampu bisa dicoba dalam 3D dan dibeli di tempat yang sama.", "Try paint, rims, tires, body, engine, suspension, windows and lights in 3D, and buy them in the same place."],
    ["Mobil punya kelas dari D sampai S menurut tenaganya.", "Cars have a class from D to S, by their power."]] },
  { id: "1.18", date: "2026-12-26", name: ["My Own Cars", "My Own Cars"], changes: [
    ["Koleksi mobilmu kini bisa dilihat dalam 3D dan diputar 360 derajat, lengkap dengan part yang terpasang.", "See your cars in 3D and turn them all the way round, with every part you fitted."],
    ["Setiap mobil punya data lengkap dan cerita singkat tentang mobil aslinya.", "Every car has its full details and a short story about the real one."]] },
  { id: "1.17", date: "2026-12-26", name: ["Misi mingguan", "Weekly missions"], changes: [
    ["Lima misi mingguan baru setiap Senin, dengan hadiah sampai 3 gems kalau semuanya selesai.", "Five new weekly missions every Monday, with 3 gems for finishing them all."],
    ["Misi harian bertambah dari tiga menjadi lima, dengan hadiah tambahan di misi ketiga dan kelima.", "Daily missions grow from three to five, with extras at the third and the fifth."]] },
  { id: "1.16", date: "2026-12-26", name: ["Hadiah masuk tiap hari", "A gift every day"], changes: [
    ["Bonus harian kini berbeda setiap hari: koin dan gems bergantian, lalu mobil di hari ketujuh.", "The daily bonus is now different every day: coins and gems in turn, then a car on day seven."],
    ["Ada juga hadiah bulanan, dengan mobil yang lebih mahal di hari ke-30.", "There are monthly gifts too, with a more expensive car on day 30."]] },
  { id: "1.15", date: "2026-12-26", name: ["Acara musiman", "Seasonal events"], changes: [
    ["Tahun Baru, Lebaran, dan 17 Agustus dirayakan dua minggu. Kota dan garasimu ikut dihias.", "New Year, Eid and Independence Day last two weeks each, with decorations all around."],
    ["Kumpulkan tukaran acara dan dapatkan sembilan barang yang tidak dijual di toko.", "Collect tokens and trade them for nine items the shop never sells."]] },
  { id: "1.14", date: "2026-12-26", name: ["Kirim garasi ke teman", "Send your garage to a friend"], changes: [
    ["Buat file kecil berisi garasimu dan kirim lewat chat. Temanmu bisa berkunjung tanpa mengubah apa pun.", "Make a small file of your garage and send it by chat. Your friend can visit without changing anything."],
    ["Garasi teman yang kamu buka tersimpan di baris tetangga, paling banyak 12.", "Garages of friends stay in the row of neighbors, up to 12."]] },
  { id: "1.13", date: "2026-12-26", name: ["Kunjungi tetangga", "Visit the neighbors"], changes: [
    ["Enam tetangga komputer punya garasi sendiri. Lihat isinya, dan klik mobilnya untuk tahu part yang dipakai.", "Six computer neighbors have garages of their own. Look around, and click a car to see what is on it."],
    ["Setiap hari ada tiga bantuan kecil di setiap garasi. Sering membantu memberi hati dan hadiah.", "Every garage has three small chores a day. Helping often earns hearts and gifts."]] },
  { id: "1.12", date: "2026-12-26", name: ["Taruhan mobil", "Race for cars"], changes: [
    ["Tiga penantang setiap minggu mempertaruhkan mobilnya. Menang, mobilnya jadi milikmu. Kalah, mobilmu hilang selamanya.", "Three owners put up their cars every week. Win, and the car is yours. Lose, and yours is gone for good."],
    ["Latihannya gratis, dan mobil terakhirmu tidak bisa dipertaruhkan.", "Practice is free, and your last car cannot be put up."]] },
  { id: "1.11", date: "2026-12-26", name: ["Liga mingguan", "Weekly league"], changes: [
    ["Bersaing setiap minggu melawan 11 tokoh komputer. Hampir semua yang kamu lakukan memberi poin.", "Compete every week against 11 computer characters. Nearly everything you do earns points."],
    ["Empat target setiap minggu, dan hadiah koin serta gems untuk peringkat akhir.", "Four goals every week, and coins and gems for your final place."]] },
  { id: "1.10", date: "2026-12-26", name: ["Kontes mobil", "Car shows"], changes: [
    ["Setiap hari ada kontes mobil dengan tema dan warna baru. Tiga juri menilai semua mobil dengan aturan yang sama.", "Every day there is a car show with a new theme and color. Three judges score every car by the same rules."],
    ["Tombol piala di kanan layar membuka halaman Acara.", "The trophy button on the right opens Events."]] },
  { id: "1.9", date: "2026-12-26", name: ["Jalan-jalan", "Long trips"], changes: [
    ["Ajak penumpang ke Bandung, Jogja, atau Bali. Setiap hari ada enam orang yang menunggu.", "Take passengers to Bandung, Jogja or Bali. Six people are waiting every day."],
    ["Penumpang memberi tip kalau mobilnya sesuai keinginan mereka. Jumlah kursi tergantung mobilnya.", "Passengers tip when the car is what they wished for. The number of seats depends on the car."]] },
  { id: "1.8", date: "2026-12-26", name: ["Karyawan", "Employees"], changes: [
    ["Enam karyawan bisa diajak bekerja. Ada yang cepat, ada yang menaikkan bayaran, dan ada yang membuat pekerjaan tidak pernah hangus.", "Six employees to hire. Some are fast, some bring in more pay, and one makes sure a job never spoils."],
    ["Makin sering mereka bekerja, makin banyak bintangnya.", "The more they work, the more stars they earn."]] },
  { id: "1.7", date: "2026-12-26", name: ["Gems", "Gems"], changes: [
    ["Kredit sekarang bernama gems. Jumlah yang sudah kamu kumpulkan tetap.", "Credits are now called gems. You keep all the ones you have."],
    ["Gems lebih langka: didapat dari level kelipatan 5, misi harian lengkap, dan tantangan besar.", "Gems are rarer: they come from every fifth level, a full set of daily missions and big challenges."],
    ["Toko gems: jukebox, robot montir, air mancur, dan patung mobil emas.", "A gem shop: jukebox, robot mechanic, fountain and a golden car statue."]] },
  { id: "1.6", date: "2026-12-26", name: ["Lahan dijual", "Land for sale"], changes: [
    ["Garasi mulai dari sepetak lahan. Lahan di sebelahnya terlihat di samping garasi dan dibeli lewat papan DIJUAL.", "The garage starts on one plot. The land next door is visible and is bought at the FOR SALE sign."]] },
  { id: "1.5", date: "2026-12-26", name: ["Petualangan dan kejutan", "Adventures and surprises"], changes: [
    ["Petualangan: tiga peta bergantian setiap 14 hari, dengan persimpangan, bos, dan barang kenang-kenangan.", "Adventures: three maps take turns every 14 days, with forks, bosses and a souvenir."],
    ["Kotak kejutan: satu gratis setiap hari, dan semua peluangnya tertulis.", "Mystery box: one free every day, with every chance written down."],
    ["Garasi bisa diperluas sampai 32 x 32 petak.", "The garage now grows to 32 x 32 tiles."],
    ["Musik dan efek suara, dengan tombol untuk mematikannya.", "Music and sound effects, with a button to turn them off."]] },
  { id: "1.4", date: "2026-12-26", name: ["Cadangan", "Backups"], changes: [
    ["Garasi bisa dicadangkan ke file dan dipulihkan di browser lain.", "Back up your garage to a file and restore it in another browser."],
    ["Tetap tanpa akun: progres hanya tersimpan di browsermu.", "Still no account: progress stays in your browser."]] },
  { id: "1.3", date: "2026-12-26", name: ["Gayamu sendiri", "Your own style"], changes: [
    ["Avatar dengan wajah, rambut, dan pakaian.", "An avatar with a face, hair and clothes."],
    ["Misi berantai dari Mang Ujang.", "Stories told by Mang Ujang."],
    ["Pilihan lantai dan dinding garasi.", "Floors and walls for the garage."],
    ["Foto garasi yang bisa disimpan dan dibagikan.", "Garage photos to save and share."]] },
  { id: "1.2", date: "2026-12-26", name: ["Modifikasi lengkap", "Full tuning"], changes: [
    ["Body kit, lampu, ban, suspensi, dan kaca film.", "Body kits, lights, tires, suspension and window film."],
    ["Koleksi mobil bertambah menjadi 20.", "The collection grows to 20 cars."]] },
  { id: "1.1", date: "2026-12-26", name: ["Keliling kota", "Around town"], changes: [
    ["Peta kota dengan lima tempat balapan.", "A town map with five places to race."],
    ["Antar barang, misi harian, dan bensin.", "Deliveries, daily missions and fuel."],
    ["Pelek dan upgrade mesin.", "Rims and engine upgrades."],
    ["Tampilan baru yang cerah dan mengilap.", "A new bright and glossy look."]] },
  { id: "1.0", date: "2026-12-25", name: ["Garasi pertama", "The first garage"], changes: [
    ["Servis mobil pelanggan, beli dan cat mobil, tata garasi, dan balapan.", "Serve customers, buy and paint cars, arrange the garage and race."],
    ["Misi, bonus harian, serta bahasa Indonesia dan Inggris.", "Missions, a daily bonus, and Indonesian and English."]] },
];
