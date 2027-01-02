# Tahapan

Semua fitur menurut kelompok dan versinya ada di `fitur.md`. Pakai daftar itu untuk memastikan tidak ada yang terlewat.

Setiap tahap menghasilkan APK yang bisa dipasang. Selesaikan satu, tunjukkan, baru lanjut. Seluruh tampilan dibuat ulang (sekitar 110 file), jadi ini tidak selesai dalam satu sesi.

| Tahap | Isi | Layar |
|---|---|---|
| 1. Pondasi | nama pemain, garasi yang bisa digeser dan dicubit, bilah atas, menu bawah, tombol dan jendela dasar, font, Pulihkan dan Cadangkan | S02, S04 |
| 2. Inti | pekerjaan, toko, cat, part, mesin, pelat nomor, livery bawaan, Tata garasi, misi, bonus harian, tutorial, level, bensin dan servis | S06-S10, S15, S22, S39, S58, S60 |
| 3. Balapan | drag, semua lawannya, speedometer, suara, Taruhan, Kejuaraan, Grand Prix, kru balap | S12-S14, S32, S40, S62, S71-S73 |
| 4. Kota dan acara | cerita, petualangan, pasar, lelang, dealer, rongsokan, kopi darat, Mystery Box, gacha, peti emas, pameran, main ganti ban, musim, tetangga, lantai 2, surat | S20, S21, S114, S115, S29-S31, S33, S35, S37, S41-S43, S46, S47, S52, S54, S56, S57, S61, S63, S64, S66-S70, S75, S76 |
| 5. Milik pemain | profil, avatar, galeri dan My Own Cars 3D, livery dari foto, lagu MP3, foto dan album, paspor petualangan, kota usaha, tamu istimewa, garasi impian, toko oleh-oleh dan stiker, kirim garasi ke teman, balapan lawan teman | S19, S24, S26, S34, S116, S36, S44, S45, S53, S65, S74, S77-S92 |
| 6. Rasa Android | getar halus, notifikasi (minta izin dulu, bisa dimatikan di Atur, dijadwalkan di HP tanpa server) | |

Main ganti ban (S76): aturannya sudah lengkap di `press` (`app/src/game/tires.ts`), jadi layar Android hanya menggambar. Hitung tekanan saat jari turun (`onPressIn`), bukan saat diangkat, dan izinkan dua jari sekaligus. Roda, baut, dan rem digambar dengan SVG di `tire-art.tsx`.

Album foto (S77 sampai S79): aturannya di `app/src/game/album.ts` dan jalan apa adanya. `album-shelf.ts` memakai IndexedDB, jadi ganti dengan file lewat `expo-file-system` dan daftar isinya. Foto mobil digabung dari latar kota, gambar 3D, dan papan nama (`takeCarPhoto` di `photo.ts`). Foto tidak ikut di file cadangan, jadi halaman hadiah harus tetap jalan tanpa filenya.

Balapan lawan teman (S116, v1.77): aturannya di `app/src/game/duel.ts` dan jalan apa adanya. Lawannya tetangga dan kenalan kopdar, jadi kerjakan setelah tetangga (S33) dan kopdar (S66 sampai S69) selesai. File garasi teman tidak dipakai.

Rintangan dan toko di petualangan (S114, S115): aturannya di `app/src/game/trail.ts` dan jalan apa adanya. Gambar rintangannya SVG di `trail-stops.tsx`, tiga potong yang hilang satu per satu; pindahkan ke `react-native-svg` dan gerakkan potongannya dengan Animated. Jarumnya dihitung dari waktu lewat `needleAt`, dan yang dikirim ke `clearBlock` adalah milidetik sejak ronde dimulai, jadi ukur saat jari menyentuh, bukan saat dilepas.

Paspor petualangan (S80): aturannya di `app/src/game/passport.ts` dan jalan apa adanya. Capnya digambar sebagai SVG satu warna di `stamps.tsx`; pindahkan ke `react-native-svg`, termasuk tulisan melingkar (`TextPath`). Layar kunjungan harus memanggil aksi `visit` setiap kali tempatnya berganti, kalau tidak capnya tidak pernah terbuka. Animasi stempel turun 0,7 detik, bunyinya `stamp` di `synth.ts`.

Kota usaha (S81, S82): aturannya di `app/src/game/biz.ts` dan jalan apa adanya. Bangunannya di `biz-art.tsx` hanya kotak dan silinder dari `art.tsx`, jadi kalau `art.tsx` sudah pindah ke `react-native-svg`, bangunan ini ikut jadi. Petanya digambar per deret supaya mobil bisa lewat di belakang bangunan; di HP peta lebih lebar dari layar dan digeser ke samping. Mobil yang lewat memakai animasi CSS `drive-by`; di APK pakai Reanimated, dan matikan kalau pemain memilih mengurangi gerakan.

Tamu istimewa (S83 sampai S86): aturannya di `app/src/game/celeb.ts` dan jalan apa adanya: 10 tamu, daftar permintaan, bintang, bayaran, dan persahabatan. Kartunya memakai `Notice` yang sama dengan tantangan. Adegan mengantar di `celeb-ride.tsx` adalah satu gambar SVG diam, orang-orangnya, dan satu mobil yang bergeser; di Android pakai `react-native-reanimated` dengan jeda yang sama (4,2 detik, berhenti di 32% sampai 46%). Hadiah sudah dibayar sebelum adegan mulai, jadi menutup aplikasi di tengah jalan tidak merugikan pemain. Tombol "Lewati" harus mengabaikan ketukan dalam 0,7 detik pertama, karena letaknya sama dengan tombol "Antar". Kalau pemain mematikan animasi, langsung tampilkan hasilnya.

Garasi impian tetangga (S87 sampai S89): aturannya di `app/src/game/dream.ts` dan jalan apa adanya: 24 impian, 7 bagian, bintang, petunjuk, dan main dari ingatan. Layarnya di `dream-window.tsx`. Kedua mobil digambar dengan `CarSprite` yang sama seperti di toko part, jadi selesaikan itu dulu. Gambar impian dan mobil titipan harus tetap terlihat saat pilihan digulir. Sisa waktu mengintip dihitung dari `until` di simpanan, bukan dari timer layar. Kain di S89 adalah satu gambar SVG yang digeser dengan `react-native-reanimated`.

Toko oleh-oleh dan stiker (S90 sampai S92): aturannya di `app/src/game/stickers.ts` dan jalan apa adanya: 10 toko, 40 stiker, diskon harian, hadiah toko lengkap, dan dua papan tempel. Gambar stikernya SVG di `sticker-art.tsx`, jadi bisa dipakai dengan `react-native-svg`; ubah tag `path`, `g`, dan lainnya ke komponennya, dan gradasi kilau perlu id yang berbeda untuk setiap stiker. Letak stiker disimpan dalam persen papan, jadi pintu di layar tempel dan di garasi harus memakai perhitungan `stuckAt` yang sama. Untuk menggeser pakai `react-native-gesture-handler`; simpan setelah jari diangkat.
Empat mobil keluarga baru (v1.67): tidak ada layar atau aturan baru. Mobil ke-40 sampai ke-43 ikut sendiri dari `catalog.ts`, `sets.ts`, dan file gambarnya. Tampilan 3D-nya memakai pilihan bentuk baru di `scripts/cars/build.js` (`tower`, `neat`, `fin`, rel perak, dan tiga pelek), jadi salin versi terbaru file itu kalau tampilan 3D sudah pernah dipindah. Bentuk Mobilio RS diganti di v1.68: kalau gambar mobil sudah pernah disalin ke aplikasi, salin ulang semua `honda-mobilio-rs-2017-*.webp`, `net.webp`, dan empat file `car-*.json`.

Sponsor (v1.69) memakai `sponsor.ts` apa adanya. Yang perlu digambar ulang: stiker di pintu dan kap. Di web, `liverySheet` di `livery-paint.ts` menggambarnya di atas livery pada lembar yang sama, dengan tempat roda dari `car-nets.json`. Di APK, buat logo dan lencana dari `sponsor-art.ts` sekali jadi gambar (10 merek, 2 bentuk), lalu tempel di lembar itu. Cuplikan mobil lain (bengkel, foto, 3D) tidak perlu tahu soal sponsor karena kata dari `coatOf` sudah memuatnya. Surat bertipe `offer`, `pay`, dan `deal` memakai logo merek, bukan wajah.

Bioskop drive-in (v1.70) memakai `cinema.ts` apa adanya. Yang perlu digambar ulang: lahan malam (`cinema-lot.tsx`, bentuk isometrik dari `box` dan `can`), dan 8 adegan film (`film-art.tsx`, SVG 320 x 180). Di APK, ubah adegannya jadi komponen `react-native-svg` dan gerakkan bagian-bagiannya dengan Reanimated; layar miringnya memakai matriks yang sama. Jam film hanya berjalan saat aplikasi terlihat: hentikan lewat `AppState`. Petak parkir di web adalah tombol yang dipotong `clip-path`; di APK hitung petak dari titik sentuh.

Kuis Gembul (v1.71) memakai `quiz.ts` apa adanya. Yang perlu digambar ulang: studio TV (`quiz-art.tsx`, satu SVG ditambah titik lampu) dan 9 jenis soal di `Shown` (`quiz-window.tsx`). Di APK, bayangan mobil bisa dibuat dengan `tintColor` hitam di atas gambar mobil, dan potongan gambar dengan `transform: scale` di dalam kotak `overflow: hidden`. Suara mesin memakai pemutar yang sama dengan balapan (`listen`); kalau efek suara mati, mulai kuis dengan `sound: false` supaya tidak ada soal suara. Jam soal harus berhenti saat aplikasi ke latar belakang (`AppState`).

Balapan drift (v1.72) memakai `drift.ts` apa adanya: panggil `step` 60 kali per detik dari jam, catat `tick` setiap pedal berubah, lalu kirim daftarnya ke `finishDrift`. Jangan menghitung nilai sendiri di layar. Yang perlu digambar ulang adalah `drift-scene.ts` (canvas 2D); di APK pakai Skia, urutan gambarnya bisa ditiru satu per satu: tanah, jalan, bekas ban, cincin sudut, benda dari belakang ke depan dengan mobil di antaranya, lalu asap. Mobil dari 48 arah dibuat oleh `above` di `live.js`; kalau 3D belum ada, mulai dengan 4 gambar mobil seperti `corners` di `drift-cars.ts`. Pedal harus lepas sendiri saat aplikasi ke latar belakang.

Balapan oval (S117 sampai S120, v1.78) memakai `oval.ts` apa adanya, dengan cara yang sama: panggil `step` 60 kali per detik, catat langkah dan tombolnya lewat `press`, lalu kirim ke `finishOval`. Kerjakan setelah drift, karena benda, tema, dan foto mobilnya dipakai bersama. Layar sentuhnya harus menerima dua jari sekaligus: satu menahan gas, satu lagi menekan lajur atau pit.

Lapak khusus (S121, v1.79) hanya butuh `bays.ts` dan tab keempat di jendela pekerjaan. Kerjakan bersama jendela pekerjaan. Lapak dikenali lewat `kind === "bay"`, bukan lewat id-nya.

Mobil derek (v1.83, S124) memakai `tow.ts` apa adanya: `callNow` memberi peta, `nextTo` titik yang bisa ditekan, `minutes` lamanya, lalu kirim kedua jalan dan dua tekanan ke `finishTow`. Truk dan jalan rayanya adalah gambar 3D jadi di `public/tow/trucks.webp` dan `street.webp`; letak dan rumus menaruh mobil di belakangnya ada di `ui/tow-art.tsx` (mobil memakai sudut `front`, dan moncongnya terangkat dengan `skewY`). Peta jalannya digambar dengan kode di `tow-window.tsx`, jadi bisa ditiru dengan SVG atau Skia. Titik di peta minimal 44 dp, dan tekanan rantai dihitung saat jari menyentuh, bukan saat diangkat.

Rakit mesin (v1.85, S125 dan S126) memakai `bench.ts` apa adanya: `benchNow` memberi isi kotaknya, `fits` memeriksa satu bagian, `assemble` menghitung yang sudah terpasang dan yang salah, lalu kirim `picks` dan dua `hits` ke `finishBuild`. Gambar bagian ada di `public/bench/parts.webp` (14 kolom: 11 bagian lalu 3 barang salah; 5 baris: urutan `engines`) dan mesin polos serta utuh di `engines.webp`. Mesin yang bergerak berasal dari `app/scripts/bench/parts.js`, yang hanya memakai bentuk dan bahan `three` tanpa canvas, jadi bisa dicoba di `expo-gl`; kalau gagal, tampilkan `engines.webp`. Suaranya memakai mesin mobil di `sound`, seperti kuis.

Pesta Tahun Baru (v1.86, S127 dan S128) memakai `party.ts` dan `season.ts` apa adanya: `roadNow` dan `reached` untuk jalur hadiah, `partyPrize` untuk mengambilnya (mobil dikirim dengan `car`), `partyMidnight` setelah `midnightOf(year)`, dan `partyShow` dengan tepat sepuluh waktu tekan (`null` kalau tidak ditekan). Posisi roket dari `heightAt`, cincinnya di `ring`. Hitung tekanan saat jari menyentuh, dari jam yang sama dengan animasinya. Latarnya `public/story/home-night-back.webp` dan penontonnya bagian atas `home-night-road.webp`. Percikan di `fireworks-scene.ts` memakai garis pendek di canvas 2D, jadi di APK pakai Skia.

Drag jarak (v1.87, S129 sampai S131) memakai `strip.ts` apa adanya: `startStrip`, lalu `newRun`, `press`, dan `step` 60 kali sedetik untuk mobil pemain, dan `foeOf(open).moves` untuk lawannya. Sebelum menghitung tekanan, majukan dulu simulasinya sampai saat itu (lihat `advance` di `strip-window.tsx`). Kirim semua tekanan ke `finishStrip`. Mulailah dengan tampilan samping (`flat` di layar itu), karena hanya memakai gambar yang sudah ada; lintasan 3D bisa menyusul.

Lahan usaha (v1.98, S143) memakai `land.ts` apa adanya. Lahan taxi online, travel, derek, rumah sakit, Nadh Truck, Garasi Angkot, Terminal Bus, dan Cuci Mobil Kinclong dijual di Toko, tab Lahan usaha, bukan di peta. Setelah `buyLand`, peta menampilkan proyek di tempat acak (`plot.spot`) dengan sisa waktunya, dalam tiga tahap gambar, lalu gedungnya setelah `standing` benar. Tanpa lahan, usahanya tidak ada di peta. Tombol Percepat memanggil `rushLand` dan menampilkan harga `landRush`. Beri tahu pemain saat gedungnya jadi (lihat `useBuilt`).

Distrik EV (v2.03, S150) memakai `ev.ts` apa adanya, tanpa isi simpanan baru. Membeli lewat aksi `evBuy`. Bentuk mobilnya dihitung oleh `app/scripts/cars/ev.js` dan `ev-face.js`, dan `app/public/cars/ev.webp` berisi foto kecil semua mobil dalam cat pertamanya. Foto dengan cat dan part lain harus digambar dari model 3D, karena tidak ada file per mobil.

Baterai dan SPKLU (v2.04, S151) memakai `charge.ts` apa adanya. Baterai adalah `car.fuel` yang sama dengan bensin, jadi simpanan lama tetap terbuka, dan hanya ada satu isi simpanan baru: `state.power` (meteran listrik garasi). Mengecas lewat `refuel`: `spklu` dengan `speed` dan boleh `gems`, `home` (butuh alat cas yang berdiri di garasi dan kWh di meteran), atau `dealer` (gratis, hanya ditampilkan di dealer merek mobilnya). Beli token lewat `buyToken`. Yang perlu digambar ulang: gedung dan adegan SPKLU (`spklu-art.tsx`, bentuk isometrik dari `box` dan `can`) serta meterannya (`Meter` di `charge.tsx`). Setelah membeli, jangan biarkan tombol lain bergeser ke bawah jari, karena ketukan kedua bisa ikut membeli.

Balapan mobil listrik (v2.06, S152) dipisah dari mobil bensin di semua balapan. Setiap balapan punya kembaran listrik dengan id berawalan `ev-`: `spotsFor`, `rivalsFor`, dan `bettorsFor` di `catalog.ts`, `leaguesFor`, `cupsFor`, `stripsFor`, `tracksFor`, `ovalsFor`, dan `tablesFor`. Pakai `isEvRace`, `raceId`, dan `plainId`, jangan memotong id sendiri. Cerita, tantangan, lawan teman, dan bos petualangan satu kemajuan; lawannya didapat dari `electric`. Mesin menolak mobil yang salah kelas dengan kesalahan `kind`. Yang perlu digambar: sakelar dua kelas di atas setiap tab, dan layar "Belum punya mobil listrik" dengan jalan ke dealer. Sakelarnya terkunci selama ada Grand Prix, taruhan koin, atau taruhan mobil yang belum selesai di tab itu. Tidak ada isi simpanan baru.

Servis mobil listrik (v2.05, S39) memakai `careFor(mobil)` di `charge.ts`: cek baterai, cek pendingin, kampas rem, dan saringan kabin. Id, harga, lama, dan batas balapannya sama dengan mobil bensin (`oil`, `plugs`, `brakes`, `filter`), jadi simpanan dan aksi `service` tidak berubah. Hasil balapan membawa `strain.electric`, yang memilih kalimat tentang bagian yang ikut aus. Ikonnya `BatteryCheckIcon` dan `RadiatorIcon`.

Garasi usaha (v2.02, S149) memakai `works.ts` apa adanya, tanpa isi simpanan baru. Layarnya: pilihan jenis, ruang 3D dengan tiga tempat per halaman, lalu kartu per jenis. Tombolnya di kiri bawah garasi hanya ada kalau `fleetOf` tidak kosong. Daftar yang sama ada di Koleksi (S36), dan Galeri (S53) punya pilihan jenis. Untuk 3D, `makeWork` di `app/scripts/works/models.js` membangun semua modelnya; `lit: true` (mobil derek) butuh lampu three.js, yang lain membawa cahayanya sendiri.

Asuransi mobil (v2.01, S148) memakai `insure.ts` apa adanya. Gedungnya selalu ada di peta mulai level 5 dan tidak butuh lahan. Layarnya: gambar gedung, pilihan mobil, panel kerusakan (`hit-panel.tsx`, juga dipakai di jendela mobil), pilihan 7 atau 30 hari, lalu enam kartu perusahaan. Kirim `insureCar` dan `fixCar`. Pesan musibah muncul dari `hit` di hasil `act`, termasuk setelah balapan. Tombol Perbaiki sendiri harus selalu ada supaya pemain tanpa koin tidak buntu, dan peluang musibahnya (`INSURE.every`) harus tertulis di layar.

Garasi Angkot (v2.08, S153 dan S154) memakai `angkot.ts` apa adanya: `angkotOrders` untuk empat pesanan beserta rutenya di Jakarta dan Tangerang, `angkotOffer` untuk untung setiap model, `newAngkotPrice` dan `tradePrice` untuk harga, lalu `buyAngkot`, `upgradeAngkot`, `rentAngkot`, `collectAngkots`, dan `passAngkots`. Kirim `n` yang sedang tampil bersama `pick`. 19 model, 4 di antaranya listrik (`fuel`): beri tanda Bensin atau Listrik di setiap kartu. Galeri abu-abu sampai modelnya ada di `had`. Gambarnya di `public/angkot/`, bentuk 3D-nya di `app/scripts/angkot/parts.js` lewat `makeWork`.

Terminal Bus (v2.09, S155 dan S156) memakai `bus.ts` apa adanya: `lines` dan `opened` untuk trayek, `busPlan` untuk penumpang dan untung setiap bus yang dipilih, `newBusPrice` dan `busTrade` untuk harga, lalu `buyBus`, `upgradeBus`, `paintBus`, `departBuses`, dan `collectBuses`. Tampilkan bus menurut kota tempatnya berdiri (`at`), dengan tombol 1–1, 2–2, 3–3, 5–5, 10–10, dan Semua yang mengambil bus dari kedua kota. Bus yang di jalan tidak berdiri di ruang Garasi usaha (`inHall`), tapi tetap ada di daftarnya. Galeri punya saringan kelas (`busClasses`) dan abu-abu sampai modelnya ada di `had`. Gambarnya di `public/bus/`, bentuk 3D-nya di `app/scripts/bus/parts.js` lewat `makeWork`. Telolet dibuat dari nada `telolets`, jadi buat dulu jadi file suara kalau Android tidak bisa menyusunnya langsung.

Cuci mobil (v2.13, S157 dan S158) memakai `carwash.ts` apa adanya. Layarnya dari atas ke bawah: tempat cuci 3D dengan nomor dan kemajuan setiap mobil, tombol Ambil bayaran, keadaan (pengunjung, tempat kosong, pekerja bebas), tagihan listrik, antrean, lalu daftar harga. Pemain memilih mobil atau menekan angka 1 sampai 10, dan pekerja per mobil 1–1, 1–2, atau 1–3; untung bersih dari `quote` tampil sebelum tombol Cuci ditekan. Paling banyak `roomFor` mobil. Bentuk 3D di `app/scripts/carwash/parts.js`, geraknya di `live.js` (`stageOf`: bilas, busa, bilas, lap), dan fotonya `public/carwash/station.webp` untuk HP yang lambat.

Layanan dealer (v2.14, S159 sampai S162) memakai `dealership.ts` dan `testdrive.ts` apa adanya. Setiap dealer punya empat tab: Mobil, Servis, Tukar tambah, dan Test drive, dengan pita promo minggu ini dan sisa waktunya di atasnya. Servis memakai `serviceBill` lalu `dealerService`, tukar tambah memakai `tradeIn` lalu `dealerTrade`. Bentuk 3D-nya dari `app/scripts/dealer/parts.js` (`site`, `arms`, `mechanic`, `wrench`) dan kameranya dari `views.js`. Permintaan pemilik: mobil di bay servis dan di test drive harus model 3D aslinya (mobil pemain lengkap dengan livery, bodi, dan pelatnya), dan ketajaman gambarnya tidak boleh turun sendiri di HP lambat.

Pameran mobil tahunan (v2.15, S163 sampai S168) memakai `fair.ts` apa adanya. Sebelum masuk ada loket tiket harian (150 koin di hari biasa, 500 di akhir pekan, permintaan pemilik). Jendelanya punya pilihan booth dan empat tab: Mobil, Tukar tambah, Test drive, dan Kru. Harga lama dicoret, harga promo dan persennya selalu terlihat. Bentuk 3D-nya dari `app/scripts/fair/parts.js` (`hall`, `booth`, `figure`, `people`, `moment`) dan kameranya dari `views.js`. Di luar 26 Desember sampai 25 Januari pemain hanya bisa melihat-lihat dan test drive.

**Kuis booth, brosur harga, dan HRD (v2.16).** Tiga file aturan tanpa gambar: `boothquiz.ts` (`questionsAt` membuat 3 soal dari tahun dan merek, `prizesOf` daftar hadiah tiap merek, `boothsLeft`, `quizDone`), `priceList` di `fair.ts` (harga pameran dan harga showroom), dan `hrd.ts` (`shopAt` menghitung satu dealer sampai bulan ini, `chanceOf`, `offerPay`, `askRaise`, `monthReport`, `serviceCut`). Aksinya `fairQuiz` (dengan `picks`), `fairDrive`, `hrdOffer` (dengan `left`, supaya ketukan ganda tidak menawar dua kali), `hrdRaise`, dan `hrdSeen`. Simpanan baru: `fair.quiz`, `fair.coupons`, dan `hrd`. Jawaban diperiksa di aturan, bukan di layar. `dealOf` dan `fairSwap` menerima persen kupon, `serviceBill` menerima persen voucher. Hasil `hash` harus sama persis dengan versi web, karena orang dan undiannya berasal dari situ. Test drive VIP memakai `newTest(TEST.vip)`. Tas ada di `bag.ts` (`state.bag.items`, aksi `takeBrochure` dan `dropBrochure`): brosur hanya menyimpan merek, tempat, dan waktu diambil, lalu harganya dihitung lagi dengan `priceList` untuk hari itu. Layarnya S169 sampai S173.

**Harga dealer 6 bulan dan Teman Secret (v2.17).** Dua fitur aturan tanpa gambar baru. Harga: `listPrice(dealer, model, now)` di `dealership.ts` (periode 6 bulan per dealer, undian dari id dealer dan nomor periode), `askOf` dan `lineNow` di `bag.ts` (harga yang dibayar dan status satu baris brosur), dan `markOf` (potongan yang ikut menurunkan harga jual, supaya tidak ada untung bolak-balik). Teman Secret: `secret-friends.ts` (empat tokoh, peluang, ucapan, garasi) dan `secret.ts` (`comes`, `secretHere`, `numberOf`, `contactOf`). Yang disimpan `state.phone`: `seed`, `list`, `met`, `visits`, `stamps`. Aksinya `meetSecret`, `saveContact`, `seeSecret`, dan `stampSecret`. Undian harus memberi hasil yang sama dengan versi web, jadi salin `hash` apa adanya dan bandingkan beberapa contoh dari `npm test`. Layarnya S173 sampai S177; tampilannya di `secret.tsx`.

**Karier NASCAR (v2.18).** Aturan ada di `nascar.ts` (mobil, 14 pembalap, upgrade, kru, pelatih, tiga kejuaraan, biaya, hadiah, piala) dan `nascar-sim.ts` (balapan 15 mobil, 60 langkah per detik). Yang dikirim ke `nascarFinish` hanya pasangan langkah dan tombol, lalu mesin game menyetir ulang seluruh balapan, jadi `step`, `press`, dan urutan undiannya harus persis sama dengan versi web: bandingkan `resultOf` untuk beberapa `seed` dari `npm test`. Yang disimpan `state.nascar`. Aksinya `nascarBuy`, `nascarUp`, `nascarHire`, `nascarCoach`, `nascarStart`, dan `nascarFinish`. Gambar 3D: badan mobil di `scripts/nascar/body.js`, livery di `livery.js`, delapan sirkuit di `plan.js`, balapan di `live.js` (cadangan tanpa kartu grafis `soft.js`), garasi balap dan piala di `hall.js`. Foto mobilnya `public/cars/nascar.webp`, dan arena serta 14 garasi sudah ada di foto kota. Layarnya S178 sampai S181. Kerjakan bertahap: aturan dan simpanan, menu, balapan, lalu Galeri Piala.

**Karier Formula 1 (v2.19).** Kerjakan sesudah Karier NASCAR, karena memakai simulasi, layar balapan, dan garasi 3D yang sama. Aturan ada di `f1.ts` (12 mobil, 11 pembalap, 5 upgrade per mobil, tiga kejuaraan, biaya, hadiah, piala), dan balapannya di `nascar-sim.ts` (`circuits`, `ERS`, tombol `BOOST`). Yang dikirim ke `f1Finish` hanya pasangan langkah dan tombol, lalu mesin game menyetir ulang seluruh balapan, jadi hasilnya harus sama persis dengan versi web: bandingkan `resultOf(r, ERS.late)` untuk beberapa `seed` dari `npm test`. Yang disimpan `state.f1`; simpanan lama tanpa kolom itu diisi `newF1()`. Aksinya `f1Buy`, `f1Up`, `f1Start`, dan `f1Finish`. Gambar 3D: bentuk mobil di `scripts/f1/shape.js` dan `car.js`, livery di `coat.js`, delapan sirkuit di `scripts/nascar/plan.js`, piala di `hall.js`. Foto 23 mobilnya satu lembar `public/cars/f1.webp`. Arena, garasi pemain, dan 11 garasi lawan sudah ada di foto kota; mobil milik pemain ditumpuk di atasnya pada `F1_BAYS` (`scripts/city/plan.js`). Layarnya S182 sampai S186. Tahapnya: aturan dan simpanan, menu dan bengkel, balapan, lalu garasi dan lemari piala.

**Dealer mobil bensin (v2.20).** Kerjakan sesudah dealer listrik, karena layarnya sama. Data ada di `ice.ts`: 34 `gasBrands` (id `ic-merek`) dan 115 `gasCars` (id `ic-bentuk-nama`), `gasToday` (yang dipajang hari ini), `gasSeller`, dan `engineOf` (mesin di kartu mobil). Aturannya di `dealership.ts` yang sekarang berisi 71 dealer: `stockOf`, `listPrice`, `servesHere`, dan `drivesLeft` (test drive 3 kali sehari di dealer bensin, `null` di dealer listrik). Aksinya `gasBuy`, `testDrive`, `fitPart`, `fitRim`, dan `refuel` dengan `from: "desk"` (bensin di dealer, langsung penuh). Yang disimpan hanya `state.trials`. HRD memakai `roleName` karena jabatan di dealer bensin berbeda. Brosur showroom lewat `boardOf(id, "room")`, booth pameran lewat `boardOf(id, "fair")` karena satu booth bisa menjual bensin dan listrik (59 booth). Letak gedungnya `gasBlocks` di `scripts/city/plan.js`, gedungnya sudah ada di gambar kota. Mobilnya tidak punya file sendiri: gambar kecil di `public/cars/gas.webp` (11 kolom, urutan `gasCars`), bentuk 3D dari `scripts/cars/gas.js` dan `gas-face.js`. Di APK, ekspor semua bentuknya sekali ke glTF seperti mobil listrik.

**Dealer mobil sport (v2.27, S201 dan S202).** Kerjakan sesudah dealer listrik dan bensin, karena jendelanya sama. Aturannya di `sport.ts`, tanpa server dan tanpa simpanan baru.

- **Data:** 13 `sportDealers` (id `sp-nama`) dan 40 `sportModels`. 14 mobil sudah ada di katalog dan dipakai lagi, 26 baru: 16 bensin di `sportGas` (`ice.ts`) dan 10 listrik di `sportEvs` (`ev.ts`). Keduanya tidak masuk `gasCars`, `evCars`, atau `allCars`, supaya undian lama tidak berubah.
- **Satu dealer, dua jenis mobil:** tanda Bensin atau EV, servis, dan cas gratis mengikuti mobilnya, bukan dealernya (`both` di `dealership.ts`). Membeli lewat aksi dealer bensin, `gasBuy`.
- **Gambar:** `public/cars/sport.webp` dari `scripts/cars/ev-sheet.mjs sport`, urutannya `sportNew`. Gedungnya di `scripts/city/sport.js`, letaknya `sportBlocks` di `plan.js`.
- **Galeri dan pasar:** saringan Mobil sport menurut merek (`sportShelves`) menampilkan semua 40 mobil; yang juga ada di rak lain tidak dihitung dua kali, jadi totalnya 438. Tab Mobil Sport di pasar berisi 26 mobil baru.

**Bengkel Mobil dan rating semua usaha (v2.29, S208 sampai S213).** Kerjakan sesudah Spesialis Kelistrikan. Aturannya di `repair.ts` dan `rating.ts`, tanpa server.

- S208 bengkel 10 tempat (`scripts/repair`), S209 meteran token listrik, S210 layanan dan promo, S211 komplain dengan rekaman kamera, S212 karyawan dengan rapor, tip, dan bonus, S213 Rating di Peta Gembul (`RatingWindow`, tombol bintang di setiap usaha dan di peta).
- Token dibayar di muka (`chargeShop`), jadi tagihan bulanannya tidak memuat listrik lagi. Kalau habis, pekerjaan yang sudah mulai tetap selesai, yang baru ditolak (`power_out`).
- Antrean, promo, komplain, dan ulasan dihitung dari `seed` dan jam. Yang disimpan hanya pekerjaan, meteran, komplain yang belum dijawab, dan nilai setiap karyawan.
- `raiseStaff` dan `bonusStaff` berlaku di semua usaha, masing-masing sekali sebulan per orang.
- Gambar baru: `repair/station.webp`, `repair/tools.webp`, `goods.webp`, dan lembar kota yang punya `lot12`.
- Kotak 3D Bengkel berubah tinggi saat foto cadangan diganti adegan langsung. Ukuran permukaan gambar harus dibaca ulang setiap kali kotaknya berubah, kalau tidak gambarnya gepeng dan nomor tempat tidak lagi di atas kendaraannya.
- Yang harus dicocokkan saat menguji Bengkel: klik ganda memulai satu pekerjaan saja, kas dibayar sekali, tip masuk ke mekanik dan bukan ke pemain, token darurat gratis sekali sehari, dan setiap harga sama dengan `quote`. Tesnya `app/e2e/repair.mjs` (`PART=repair`).
- **Status APK (2 Januari 2027):** sudah ada di `versionCode` 10 (2.29.0). Adegan 3D dan semua tabnya dilihat di emulator; di HP sungguhan belum diuji. Kodenya dipakai langsung dari `app`, pengaturan kanvasnya di `apk/src/web/canvas-host.tsx`.

**Spesialis Kelistrikan Mobil dan karyawan di semua usaha (v2.28, S203 sampai S207).** Kerjakan sesudah Spesialis AC dan Keuangan. Aturannya di `volt.ts` dan `staff.ts`, tanpa server.

- S203 bengkel 10 tempat (`scripts/volt`), S204 layanan, promo, dan barang eksklusif gems, S205 lampu untuk mobil sendiri (`LampStage`, disimpan di `car.lamps`), S206 ruang karyawan (`StaffRoom`, satu layar untuk 12 usaha), S207 Gajian di Keuangan.
- Pelamar, sifat, dan jawaban nego dihitung dari `hr.seed`, usaha, dan jam, jadi memuat ulang tidak mengundi lagi. Yang disimpan hanya lowongan, pembicaraan, dan orang yang bekerja.
- Delapan usaha tanpa pembukuan sendiri (`plainIds`) gajian lewat `hr.houses`, paling banyak 12% dari pemasukannya. Empat usaha lain lewat tagihan bulanannya.
- Gambar baru: `volt/station.webp`, `tools.webp`, `lamps.webp`, dan lembar kota yang punya `lot11`.

**Nama usaha, toko usaha, arisan, dan touring (v2.26, S195 sampai S200).** Aturannya di `names.ts`, `kiosk.ts`, `arisan.ts`, dan `touring.ts`, tanpa server. Kerjakan sesudah semua usaha jadi, karena keempatnya menempel di jendela yang sudah ada.

- **Disimpan:** `state.names` (nama buatan pemain, `NameId` → teks), `state.kiosk` (rak, laci, dan kegiatan per usaha), `state.arisan` (`seed`, undangan terakhir yang dijawab, dan kelompoknya), `state.touring` (libur terakhir yang dijawab dan kota yang sudah didatangi), dan `trip.convoy` untuk mobil yang sedang touring. Semuanya ikut cadangan. Simpanan lama tanpa kolom ini mendapat nilai awal.
- **Nama:** selalu ambil lewat `nameOf(state, id)`, jangan menulis nama usaha langsung. `goodName` memeriksa 3 sampai 20 karakter. Papannya: tulisan di atas foto (`shop-sign.tsx`, letaknya dalam piksel foto), tekstur papan di 3D (`name()` di `live.js` milik cuci mobil, audio, dan AC), dan dinding garasi.
- **Toko:** `shelfNow` menghitung ulang yang laku sejak terakhir dilihat. Hasilnya harus sama, sering atau jarang dibuka. Gambar barang satu lembar, `public/goods/goods.webp`, 12 kolom, urutannya sama dengan `allGoods`.
- **Arisan:** siapa yang mengajak dan siapa yang keluar dihitung dari `seed` dan hari. `drawArisan` membawa nomor putaran, jadi ketukan ganda hanya membayar sekali.
- **Touring:** `breakOn` mencari libur 3 hari berturut-turut dari kalender yang sama dengan usaha travel. Mobilnya memakai aturan perjalanan biasa, jadi terkunci sampai pulang.

**Spesialis AC, side job, dan level 200 (v2.25, S190 sampai S194).** Aturannya di `ac.ts` dan `sidejob.ts`, tanpa server. Kerjakan bengkel AC sesudah toko audio, karena tutup buku dan tagihannya (`Bill`, `dueAt`, `stopped`, `spanOf`) sama; tagihannya punya dua baris tambahan, `freon` dan `rent`.

- **Disimpan:** `state.ac` (pekerjaan, kru, mode, laci uang, buku bulan ini, dan tagihan) dan `state.side` (nama, pembicaraan, dan pekerjaan yang sedang jalan). Antrean, promo, pelamar, papan side job, dan jawaban negonya dihitung dari `seed` dan jam.
- **Bengkel:** 20 tempat, 14 layanan, 9 golongan kendaraan. 4 tempat langsung aktif, dan setiap kru membuka 2 lagi. `quote()` memberi harga, modal, freon, listrik, dan lamanya; pakai fungsi itu juga di tampilan.
- **Otomatis:** `runShop` memutar ulang setiap menit sejak terakhir dilihat, paling lama 4 jam. Hasilnya harus sama, sering atau jarang dibuka. Yang selesai masuk laci (`till`), lalu diambil pemain.
- **3D:** `scripts/ac/parts.js` (bengkel, 4 baris x 5 tempat), `tools.js` (11 alat), dan `live.js` (kamera semua baris atau satu baris). Kendaraannya model 3D gembul yang sudah ada, termasuk truk, angkot, travel, ambulans, dan bus. Tanpa kartu grafis dipakai foto `public/ac/station.webp`.
- **Side job:** empat cara meminta (`asks`), peluang dari `chanceOf`, jawaban dari `agrees`. Ditolak dua kali atau terlalu nekat berarti menunggu.
- **Level:** `MAX_LEVEL` 200. Rumus XP tidak berubah sampai level 100, jadi simpanan lama tidak kehilangan apa pun. Mobil hadiah di level 110 sampai 200.

**Ramai dan sepi (v2.24).** Aturannya di `crowd.ts`, tanpa server dan tanpa simpanan baru: semuanya dihitung dari `seed` usaha dan jam. Kerjakan sebelum usaha yang pertama, karena semua usaha memakainya.

- `luckAt(usaha, seed, now)` memberi −2 sampai 2 dan berganti tiap 40 menit (`CROWD.slot`), dengan menit ganti yang berbeda untuk setiap usaha. `momentOf` menambah atau mengurangi satu menurut jam, akhir pekan, libur, dan cuaca, beserta alasannya dalam dua bahasa. `crowdOf` menjumlahkannya jadi 0 (Sepi) sampai 3 (Ramai sekali).
- Cuci mobil, audio, dan interior menghitung kepala: `crowdAt` di file masing-masing, lalu `crowdLevel`. Travel mengalikan arus penumpang (`flow`) dan bus menambah kursi terisi (`rush`), keduanya hanya dengan `luckAt`, sebab hari libur sudah dihitung di sana.
- Pesanan: jumlah yang tampil dari `orderCount`, `aidCount`, `truckCount`, dan `angkotShown`. Aksinya menerima **semua** pesanan yang mungkin, jadi pesanan tidak hilang waktu pemain sedang melihatnya. Jeda panggilan derek dari `towWait`. Hari ramai toko Kota usaha dari `tideOf`.
- Papannya: 1, 3, 5, atau 7 wajah pelanggan, nama tingkatnya, sebabnya, dan perubahan berikutnya dari `nextChange`. Warna dan ukurannya lihat `ui/crowd-sign.tsx`.

**Interior mobil (v2.23, S163 dan S164).** Aturannya di `interior.ts`, tanpa server, dan memakai mesin yang sama dengan toko audio (`Shop` di `audio.ts`: tempat, karyawan, tutup buku, dan tagihan). Yang disimpan `state.interior` dan `car.interior` (`{ bagian: [bahan, warna] }`), serta `car.shop.what === "interior"` selama mobil sendiri dikerjakan.

- Antrean `queueOf`, harga `quote`, bahan yang sanggup dibayar `canFit`, warna pelanggan `tintFor`, promo `promoOn`, dan nilai nyaman `comfortOf` dihitung, jadi jangan mengundi ulang di layar.
- Aksinya `startInterior`, `collectInterior`, `fitInterior` (`gems: true` untuk membayar dengan gems), `seekInterior`, `hireInterior`, `fireInterior`, dan `payInteriorBill`.
- Layarnya: bengkel 3D dengan empat tempat, meja pilihan dengan **kabin mobil 3D**, Mobilku, Karyawan, dan Keuangan. Di HP kabinnya tetap terlihat di atas selagi bahan dan warnanya dipilih di bawah.
- Kabin: mobilnya model yang sama dengan di garasi. Shader membuang bagian atap dan kaca, bagian yang sama digambar lagi sebagai tutup yang terbuka, lalu jok, dasbor, setir, pintu, karpet, dan plafon dipasang di dalamnya menurut ukuran mobil itu. Bentuknya di `scripts/interior/` (`parts.js` dan `live.js`), tekstur bahannya di `cloth.js`. Mobil baru ikut sendiri.
- Foto cadangannya `public/interior/station.webp` dan `pieces.webp`, dibuat dengan `npm run interior`.

**Audio mobil, keuangan, dan pajak (v2.22, S159 sampai S162).** Aturannya di `audio.ts` dan `tax.ts`, tanpa server. Yang disimpan `state.audio`, `state.tax`, `car.audio` (merek untuk setiap bagian), dan `car.shop.what === "audio"` selama mobil sendiri dikerjakan.

- Antrean `queueOf`, harga `quote`, merek yang sanggup dibayar `canFit`, bintang `starsFor`, tip `tipFor`, pelamar `applicants`, dan promo `promoOn` dihitung dari jam dan `seed`, jadi jangan mengundi ulang di layar.
- Aksinya `startAudio`, `collectAudio`, `fitAudio`, `seekAudio`, `hireAudio`, `fireAudio`, `payAudioBill`, `payTax`, dan `autoPay`. `buyLand` menerima `gems: true` untuk lahan yang punya harga gems.
- Tutup buku (`settleAudio`, `settleTax`) berjalan sebelum aksi apa pun, sekali untuk bulan yang lewat. Untuk layar pakai `booksNow` dan `taxNow`, yang tidak mengubah simpanan. Bulan yang dilewati pemain tidak ditagih.
- Layarnya: bengkel 3D dengan empat tempat, promo, antrean, meja pilihan (alat 3D berputar, merek, pekerja), Mobilku, Karyawan, dan Keuangan dengan empat tab. Mobil harus 3D gembul dengan bentuk aslinya, dan alatnya juga 3D (permintaan pemilik).
- Bentuknya di `scripts/audio/`: `gear.js` (delapan alat, tiga kelas), `parts.js` (bengkel, pekerja, meja dorong), dan `live.js`. Foto cadangannya `public/audio/station.webp` dan `gear.webp` (8 merek × 8 alat), letaknya di `audio-sheet.json`.
- **Tes suara** memakai `beat` di `synth.ts` dengan nilai dari `voiceOf`: bass, treble, keras, bersih, dan lebar. Tidak ada file musik.
- Kabar promo dan tagihan muncul paling banyak sekali sehari.

**Pas di HP (v2.21).** Pemilik memakai iQOO 15R: layar 6,59 inci, 2750 × 1260 piksel, jadi rasionya 2,18 banding 1. Dalam dp kira-kira 360 × 786 tegak dan 786 × 360 miring. Semua layar harus lega di kedua posisi, juga di HP kecil 360 × 640 dan HP lebar 412 × 915. Aturannya:
- **Miring:** tab berdiri di bilah judul (satu baris, 44 dp), jendela besar memenuhi layar, gambar mobil di kiri dan tombolnya di kanan, tombol zoom berdiri tegak di tepi kanan, dan jarum serta waktu balapan sebaris di atas supaya tidak menutupi mobil.
- **Tegak:** tombol bulat garasi satu kolom di tepi kanan kalau tinggi layar 704 dp atau lebih, dua kolom kalau kurang. Tombol kiri dua kolom di bawah.
- **Isi yang masih ada di bawah** ditandai panah kecil (`More` di `game-window.tsx`).
- **Pesan singkat** tidak boleh menutupi tombol tutup, dan kartu tetangga tidak boleh menutupi tombol Pulang.
- Di aplikasi native tidak ada bilah alamat, jadi seluruh tinggi layar bisa dipakai. Tetap beri jarak dari lubang kamera dan sudut layar lewat `react-native-safe-area-context`, dan jangan mengunci arah layar. `screen.ts` (`useShort`) menentukan "miring" dengan tinggi paling banyak 480 dp.
- Bandingkan hasilnya dengan gambar dari `PART=android npm run e2e -- http://localhost:3000 /tmp/layar`.

Pelek dan ban (v2.12) memakai jendela yang sama (S36 dan S09), dengan penyaring di atas raknya: Ban EV atau Ban bensin, dan Semua, Koin, atau Eksklusif. Isi raknya dari `shelf(slot)` dan `allRims`, cocok atau tidak dari `suits`. Ban yang tidak cocok tetap terlihat tetapi tidak bisa dipilih. Harga pelek dengan `gems` dibayar gems. Permainan Ganti ban memakai roda EV (`tire-art.tsx`) kalau mobilnya listrik. Pelek baru digambar dari `rim-<id>.webp` lewat `moldLayers`.

Gambar mobil baru (v2.11) tidak menambah layar, aturan, atau isi simpanan. Yang berubah hanya lembar WebP di `app/public/cars` dan shader di `app/scripts/cars/build.js`. Salin lembar barunya, lalu lihat `gambar.md` soal ukuran 1,5 kali.

Bus listrik (v2.10) memakai layar yang sama. Buat dua tab dari `fleets`, Bus Bensin dan Bus Listrik, dan saring semuanya dengan `fleet(state.bus, fuel)`: halaman, keberangkatan, kartu, toko, dan `collectBuses({ fuel })`. Tampilkan sisa energi dengan `busShare` dan `busLeft`. Bus dengan `busLeft` di bawah jarak trayek tidak bisa dipilih, dan tombol Isi atau Cas memanggil `fillBuses` dengan harga `fillPrice`. Gambar bus listrik ada di `public/bus/<livery>-ev.webp`.

Nadh Truck (v2.00, S146 dan S147) memakai `trucks.ts` apa adanya: `truckOrders` untuk empat pesanan, `truckOffer` untuk untung setiap truk, `truckKinds` untuk tangga dari Colt L300 sampai UD Trucks, lalu `buyTruck`, `rentTruck`, `collectTrucks`, `upgradeTruck`, dan `passTrucks`. Kirim `n` yang sedang tampil bersama `pick`. Gambarnya di `public/trucks/`: `loads.webp` dan `renters.webp` (tujuh baris truk, enam kolom bak dan livery, urutannya `sheets` di `trucks-sheet.json`), dan `yard.webp` dengan empat tempat parkir; pemain bisa punya 20 truk, jadi halamannya dibalik per empat (`ROW`). `buyTruck` dan `upgradeTruck` menerima `gems: true` untuk dibayar dengan gems. Truk di halaman memakai `body` terakhirnya. Layar ini tidak butuh 3D langsung.

Sewa ambulans (v1.99, S144 dan S145) memakai `ambulance.ts` apa adanya: `aidOrders` untuk tiga pesanan, `aidOffer` untuk untung setiap mobil, `aidKinds` untuk tangga dari Colt L300 sampai Alphard, lalu `buyAmbulance`, `rentAmbulance`, `collectAmbulances`, `upgradeAmbulance`, dan `passAid`. Kirim `n` yang sedang tampil bersama `pick`, supaya ketuk ganda tidak menyewakan dua kali. Gambarnya dua file di `public/ambulance/`: satu lembar enam mobil dengan sudut `show` dan `front`, dan halaman dengan tiga tempat parkir (`places` di `ambulance-sheet.json`). Layar ini tidak butuh 3D langsung.

Usaha travel (v1.97, S141 dan S142) memakai `travel.ts` apa adanya: `calendar` untuk kalender ongkos, `waiting` dan `offerOf` untuk setiap mobil, lalu `departVan`, `collectVans`, `buyVan`, dan `upgradeVan`. Posisi mobil di jalan dihitung dari `start` dan `end` perjalanannya, jadi tetap benar setelah app ditutup. Gambarnya dua file di `public/travel/`, potongannya di `travel-sheet.json`. Hari liburnya, termasuk Nyepi dan Waisak, sudah ada di `travel.ts` sampai 2036. Layar ini tidak butuh 3D langsung, jadi termasuk yang mudah.

Kota di Peta kunjungan (v2.07, S54) adalah satu gambar 3D jadi: `public/city/town.webp`, dengan `town-small.webp` untuk ditampilkan dulu. Usaha pemain dan proyeknya ada di `lots.webp` (5 x 2 kotak sejak v2.08). Letak semuanya di `scripts/city/plan.js`: ubah petak ke piksel dengan `iso`, lalu kurangi `VIEW.x` dan `VIEW.y`. Yang digambar di layar hanya pin, nama dealer, dan mobil di depan Dealer Ferrari. Gambarnya 4080 x 2900 piksel, jadi pecah menjadi beberapa tekstur kalau batas perangkatnya lebih kecil.

Peta kunjungan bisa digeser sejak v1.97 (`drag-map.tsx`): di APK pakai cubit untuk memperbesar dan seret untuk menggeser, dengan tiga tombol yang sama di pojok.

Taxi online (v1.91, S138 sampai S140) memakai `taxi.ts` apa adanya: `ordersOf` untuk tiga order, `newRide`, lalu `press` setiap kali tombol berubah dan `step` 60 kali sedetik, dan `finishTaxi` hanya kalau `ride.over` berisi `done`. Penunjuk jalannya `routeTo` dan `wayOf`, dihitung ulang setiap kali `facing` berubah. Kerjakan setelah sekolah mengemudi, karena layar menyetir, tombol, dan jamnya sama. Pemilik menolak denah datar dari atas (Des 2026), jadi mulailah dengan kota 3D tanpa three.js: `scripts/taxi/soft.js` hanya mengisi bidang datar dari jauh ke dekat, dan itu bisa ditiru dengan Skia. Letak gedung, pohon, dan lampunya ada di `scripts/taxi/plan.js`, tanpa browser. Tidak ada batas harian dan tidak memakai bensin, sesuai permintaan pemilik.

Sekolah mengemudi (v1.90, S135 sampai S137) memakai `school.ts` apa adanya: `newRun`, lalu `press` setiap kali tombol berubah dan `step` 60 kali sedetik, dan kirim pasangan langkah dan tombol ke `finishLesson` hanya kalau `run.over` berisi `done`. Majukan dulu simulasinya sampai saat jari menyentuh (lihat `advance` di `school-window.tsx`), dan waktunya baru mulai saat tombol pertama ditekan. Pemilik mau lapangannya selalu 3D (Des 2026), jadi jangan mulai dengan denah. `scripts/cars/pen.js` menggambar 3D tanpa three.js, hanya dengan mengisi bidang datar dari jauh ke dekat, dan bisa ditiru dengan Skia; `scripts/school/soft.js` dan `scripts/taxi/soft.js` memakainya bersama. Mobilnya harus gembul (permintaan pemilik): `scripts/cars/shell.js` membuat bentuknya dan menempelkan foto dari `public/cars/flat-*.webp`. Empat tombolnya harus bisa ditahan dengan dua jari. Contoh dari Pak Sabar gratis lewat `instructor`. Gedungnya ada di Peta kunjungan, jadi kerjakan setelah peta itu.

Uji tenaga (v1.89, S132 sampai S134) memakai `dyno.ts` apa adanya: `newPull`, lalu `pullStep` 60 kali sedetik selama gas ditahan, `judgePull` saat dilepas, dan `finishDyno` dengan `pull.tick`. Majukan dulu simulasinya tepat saat jari diangkat (lihat `advance` di `dyno-window.tsx`). Mulailah dengan gambar mobil biasa (`flat` di layar itu) dan grafiknya; bengkel 3D bisa menyusul. Kerjakan bersama jendela Mesin, karena gunanya membandingkan sebelum dan sesudah upgrade.

Roda berputar (v1.88): di semua layar balapan, gambar rodanya diputar di atas gambar mobil, tapi di bawah lapisan bodi. Sudutnya bertambah `seen(laju / jari-jari) * dt`; di atasnya digambar versi kabur dengan ketebalan `blur(...)`. Letak dan miringnya ada di `car-wheels.json` (dua titik tengah, lalu satu jari-jari ke depan dan satu ke bawah, dalam piksel gambar 640 x 560). Cara membuat versi kaburnya ada di `smeared` pada `wheel-art.ts`.

Sewa mobil (v1.82, S123) memakai `rent.ts` apa adanya dan menumpang di jendela pasar mobil. Mobil yang disewa disimpan sebagai `trip` dengan kolom `rent`, jadi kerjakan setelah antar barang. Penandanya harus muncul di dua tempat: di atas mobil di garasi dan di tempat mobil lantai 2. Cocok untuk notifikasi "mobil sudah kembali".

Siang dan malam (v1.81, S122) memakai `daytime.ts`: jam lokal HP, atau pilihan pemain yang disimpan terpisah dari simpanan game. Warnanya ada di `veils` pada `climate-looks.ts`.

Misi harian dan mingguan (v1.80) memakai `tasks.ts` dan `quest.ts` apa adanya. Isinya sampai 15 baris, jadi pakai daftar yang bisa digulir, bukan kolom tetap.

Kado untuk tetangga (v1.73) memakai `gifts.ts` apa adanya. Layarnya hanya mengirim `sendGift` dan menampilkan hasilnya (`given`). Gambar kado, kertas, dan kotaknya ada di `gift-art.tsx` sebagai SVG, jadi bisa dipindah ke `react-native-svg` hampir tanpa perubahan; `pattern` untuk kertas kado didukung di sana. Gerakan tutup kotak (`gift-lid`) dan isi yang naik (`gift-up`) ada di `globals.css` dan perlu ditulis ulang dengan Reanimated. Surat balasannya muncul sendiri lewat `mailbox()`.

Halaman statistik (v1.74) memakai `stats.ts` apa adanya. Pencatatnya (`tally`) berjalan di dalam `run()`, jadi aplikasi tidak perlu mencatat apa pun sendiri. `stats-window.tsx` hanya menampilkan `state.stats` dan `state.counts`. Grafiknya kolom biasa dari `View` tanpa pustaka grafik; sentuhan memilih hari dari posisi jari, dan tabelnya bisa jadi `FlatList`. `Intl.DateTimeFormat` dengan `timeZone: "UTC"` perlu diperiksa di Hermes. Rekor yang pecah datang dari `out.records` dan muncul di `xp-gain.tsx`.

Tahap 1 sudah punya kerangka di template: simpanan, bahasa, satu pekerjaan, dan gambar mobil. Tampilannya sengaja polos dan harus diganti.

Pulihkan didahulukan di tahap 1, supaya progres dari web bisa langsung dipakai untuk menguji layar lain.

## Gambar acuan dari versi web

```bash
cd app && npm install && npm run build && npm start    # terminal pertama
npm run e2e -- http://localhost:3000 /tmp/layar        # terminal kedua, perlu Playwright
```

File `-phone.png` adalah acuan untuk APK. Gambar di `replica/clone-screens` sudah lama.

## Perilaku Android yang wajib ada

- Layar penuh tanpa bilah status dan navigasi, tegak dan miring. Beri jarak di sekitar lubang kamera (`react-native-safe-area-context`).
- Tombol kembali menutup jendela teratas. Di garasi, tombol itu bertanya dulu sebelum keluar.
- Teks tidak terseleksi saat ditekan lama, daftar tidak memantul, tidak ada tarik untuk memuat ulang.
- Tombol paling kecil 44 × 44. Setiap tombol punya `accessibilityLabel`.
- Animasi mengikuti setelan kurangi gerakan di HP (`useReducedMotion`).
- Suara berhenti saat app ke latar belakang.

## Selesai kalau

- [ ] `npm test` di `app` lulus, `npm run typecheck` di `apk` bersih, `periksa.mjs` bersih
- [ ] APK rilis terpasang dan terbuka dalam **mode pesawat**
- [ ] `adb shell uiautomator dump /dev/tty` tidak memuat `android.webkit.WebView`
- [ ] Progres tetap ada setelah app ditutup paksa, HP dinyalakan ulang, dan APK diperbarui
- [ ] Cadangan dari versi web bisa dipulihkan, isinya sama, dan sebaliknya
- [ ] Balapan diuji di HP sungguhan: pedal langsung bereaksi, suara tidak terlambat
- [ ] Rapi di layar 360 × 640, tegak dan miring, dua bahasa
- [ ] Dicocokkan dengan `replica/features.csv`, dan yang belum ada disebutkan ke pemilik

Sebelum dirilis ke umum, ingatkan pemilik soal izin nama dan desain mobil dari pabrikannya, juga nama film "Fast & Furious" di gacha.
