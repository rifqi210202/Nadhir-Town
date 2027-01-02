# Garasi Gembul: panduan membuat versi Windows native dengan Rust

Panduan ini untuk AI coding (Claude Code, Cursor, dan lainnya) yang diminta membuat versi Windows dari game ini. Bagian pertama untuk pemilik, sisanya untuk AI.

**Status: versi Windows belum dibuat.** Yang ada sekarang adalah game versi web di folder `app`. Untuk Android, lihat [README-APK.md](README-APK.md).

## Untuk pemilik

### Menyuruh AI membuatnya

1. Buka repo ini di AI coding pilihanmu.
2. Tempel perintah ini:

   > Baca README-WINDOWS.md, lalu buatkan versi Windows native dari game ini dengan bahasa Rust sesuai panduannya. Jangan pakai browser atau WebView apa pun, dan jangan mengecilkan gambar mobilnya. Kerjakan bertahap, tunjukkan hasil tiap tahap dengan gambar, dan balas dalam bahasa Indonesia sederhana.

3. Minta tahap 1 dulu, coba di komputermu, baru lanjut. Semua layar dan aturan ditulis ulang dalam Rust, jadi ini pekerjaan besar dan tidak selesai dalam satu kali perintah.

### Memasangnya nanti

AI akan memberi dua pilihan. Pilih salah satu:

- **`GarasiGembul-Setup.exe`**: klik dua kali dan ikuti langkahnya. Game muncul di Start Menu dan bisa dihapus lewat Settings.
- **`GarasiGembul.exe`**: tanpa dipasang. Klik dua kali, game langsung terbuka.

Windows mungkin menampilkan peringatan "Windows protected your PC", karena game ini belum punya tanda tangan digital berbayar. Kalau filenya memang dari repo kamu sendiri, pilih **More info**, lalu **Run anyway**.

Progres dari versi web bisa dipindah: tekan **Cadangkan** di web, lalu **Pulihkan** di versi Windows.

### Seberapa kecil ukurannya

| Bagian | Ukuran | Dari mana angkanya |
|---|---|---|
| Program Rust | sekitar 2 sampai 4 MB | perkiraan. Program percobaan yang sudah bisa menggambar mobil, membaca MP3, dan membunyikan suara berukuran 1,1 MB |
| Gambar mobil dan kota | 82 MB | diukur, mutu asli, 43 mobil pribadi |
| Suara dan font | kurang dari 2 MB | perkiraan |
| **Jumlah** | **sekitar 88 MB** | |

Hematnya datang dari Rust: tidak ada browser yang ikut dibungkus. Aplikasi yang membungkus browser, misalnya dengan Electron, biasanya menambah lebih dari 100 MB sebelum gamenya sendiri dihitung.

---

## Untuk AI: aturan yang tidak boleh dilanggar

### 1. Rust dan native, tanpa browser

**Dilarang:**
- Tauri, Wry, Dioxus Desktop, dan semua yang memakai WebView2. Tauri memang ditulis dengan Rust, tetapi layarnya tetap browser
- Electron, NW.js, CEF, Neutralino, atau PWA
- Membuka game lewat server lokal atau file HTML

**Wajib:**
- Semua layar digambar langsung lewat GPU oleh program Rust
- Berjalan penuh tanpa internet
- Tidak perlu memasang apa pun lebih dulu, termasuk Visual C++ Runtime
- Tidak meminta hak administrator
- Windows 10 dan 11, 64-bit

### 2. Ukuran kecil datang dari programnya, bukan dari gambarnya

Kata pemilik: *"Bukan kecilkan mobilnya tapi karena make bahasa Rust size gamenya bisa jadi kecil."*

- **Pakai semua gambar di `app/public` apa adanya.** Jangan memperkecil, mengompres ulang, menurunkan mutu, atau membuang satu pun.
- Mobil tampil sebesar dan setajam di versi web.
- Yang dijaga kecil adalah programnya: pakai pustaka ringan, matikan fitur yang tidak dipakai, dan bangun dengan pengaturan di bawah. Batas untuk program tanpa aset: **8 MB**. Kalau lewat, cari penyebabnya dengan `cargo bloat`.
- Jangan pakai UPX atau pemadat `.exe` lain. Antivirus sering salah mengiranya sebagai virus.

### 3. Keputusan pemilik yang tetap berlaku

- Mobilnya gembul, tapi tetap mirip mobil asli dan bermerek sungguhan, tanpa logo.
- Tampilan cerah dan mengilap seperti game Facebook tahun 2010, bukan datar. Warna khas game tidak boleh diubah.
- Semua gambar, kode, dan teks dibuat sendiri, tidak menyalin dari game lain.
- Teks selalu dua bahasa: Indonesia dan Inggris.
- Tanpa login dan tanpa server. Progres hanya tersimpan di komputer.
- Tanpa uang sungguhan. Hadiah acak harus menampilkan peluangnya.
- Isi game sama dengan versi web. Jangan mengurangi fitur diam-diam. Kalau ada yang belum bisa, katakan.

Baca juga `.claude/skills/garasi-gembul/SKILL.md`, `replica/features.csv`, dan bagian bawah `replica/build-log.md`.

### 4. Versi web tidak boleh rusak

Semua dikerjakan di folder baru bernama `windows`, di samping `app`. Isi `app` hanya dibaca.

---

## Teknologi yang disarankan

| Kebutuhan | Di versi web | Di Rust |
|---|---|---|
| Jendela, gambar, tombol, 3D | HTML, CSS, canvas, WebGL | `macroquad` |
| Membuka gambar WebP | browser | `image-webp` |
| Suara dan musik | Web Audio | `cpal`, dengan pencampur suara sendiri |
| Lagu MP3 milik pemain | browser | `symphonia` (hanya fitur `mp3`) |
| Memilih file (MP3, livery, cadangan) | input file | `rfd` |
| Simpanan | `localStorage` | `serde_json` dan `directories` |
| Font | Baloo 2, Lilita One | file TTF dari paket npm `@expo-google-fonts/baloo-2` dan `@expo-google-fonts/lilita-one` |

Bevy juga bagus, tetapi terlalu besar untuk game 2D seperti ini.

`Cargo.toml` ini sudah dicoba dan berhasil dibangun untuk Windows:

```toml
[package]
name = "garasi-gembul"
version = "0.1.0"
edition = "2021"

[dependencies]
macroquad = { version = "0.4.16", default-features = false }
image-webp = "0.2.5"
cpal = "0.18.2"
symphonia = { version = "0.6.1", default-features = false, features = ["mp3"] }
rfd = { version = "0.18.0", default-features = false, features = ["xdg-portal"] }
serde_json = "1.0.157"
directories = "6.0.0"

[profile.release]
opt-level = "z"
lto = true
codegen-units = 1
panic = "abort"
strip = true

# Kecil boleh, tetapi membuka gambar harus tetap cepat.
[profile.release.package.image-webp]
opt-level = 3
```

### Yang sudah dibuktikan (26 Desember 2026, Rust 1.100.1)

- Program percobaan dengan semua pustaka di atas berhasil dibangun menjadi `.exe` Windows 64-bit. Ukurannya **1,1 MB**, sudah termasuk dua gambar mobil, satu font, dan satu suara.
- Program yang sama dijalankan di Linux. Mobil dengan cat berwarna, font, dan teks tampil benar.
- Semua 291 gambar WebP yang ada saat itu di `app/public/cars` dan `app/public/story` terbuka dengan `image-webp`. Peta livery yang dicoba hasilnya sama persis dengan pustaka WebP resmi.
- Pengacak angka dari `race.ts` yang ditulis ulang ke Rust menghasilkan angka yang sama persis pada empat benih yang dicoba.

**Yang belum dibuktikan:** menjalankan `.exe` di Windows, bunyi suaranya, kotak pilih file, mobil 3D, dan pemasangnya.

---

## Memindahkan game ke Rust

### Data: ambil dari game, jangan diketik ulang

Harga, level, nama mobil, dan teks di `app/src/game/catalog.ts` tidak berisi fungsi di dalam tabelnya, jadi bisa diekspor utuh ke JSON. Percobaan menghasilkan 54 tabel, sekitar 40 KB. Buat `windows/scripts/export-data.mjs` dengan isi dasar ini, dan jalankan lagi setiap kali versi web berubah:

```js
import * as cat from "../../app/src/game/catalog.ts";
const data = Object.fromEntries(Object.entries(cat).filter(([, v]) => typeof v !== "function"));
console.log(JSON.stringify(data));
```

Tabel di file lain (`story.ts`, `dare.ts`, `expo.ts`, `hood.ts`, dan seterusnya) diambil dengan cara yang sama. Data gambar ada di `app/src/components/ui`: `car-sheets.json`, `car-skins.json`, `car-nets.json`, dan `tow-sheet.json` untuk truk derek. Warna ada di `replica/design/tokens.json`.

### Aturan: tulis ulang, lalu buktikan sama

Aturan ada di `app/src/game`, sekitar 2.500 baris fungsi murni tanpa tampilan. Pindahkan file demi file, dengan nama fungsi yang mirip.

Kesamaannya harus diuji, bukan dikira-kira:

1. Buat skrip Node yang menjalankan ribuan aksi acak lewat `run()` di `engine.ts`, lalu simpan aksi, waktu, dan hasilnya ke file.
2. Uji Rust menjalankan aksi yang sama dan membandingkan hasilnya.
3. Pindahkan juga uji di `app/src/game/engine.test.ts`.

Yang sering berbeda antara JavaScript dan Rust:

| JavaScript | Di Rust |
|---|---|
| `Math.round(x)` | `(x + 0.5).floor()`. `f64::round` berbeda untuk angka negatif |
| `Math.imul`, `>>>`, `\| 0` | `u32` dengan `wrapping_mul` dan `wrapping_add` |
| angka biasa | `f64` saat menghitung, baru dibulatkan di tempat yang sama |
| urutan isi objek | `serde_json` dengan fitur `preserve_order` |
| `toISOString().slice(0, 10)` | tanggal UTC, bukan jam setempat |
| `getHours()` di `daytime.ts` | jam setempat, bukan UTC. Hanya untuk siang dan malam di garasi |
| kolom yang tidak ada | `Option`, dan jangan ditulis saat kosong |

### Simpanan

- Bentuknya sama persis dengan versi web, termasuk semua `id` di katalog. File dari **Cadangkan** di web harus bisa dibuka, dan sebaliknya. Lihat `save.ts`, serta `upgradeSave` di `engine.ts`.
- Letaknya di folder data pengguna (`directories::ProjectDirs`), bukan di samping `.exe`.
- Tulis ke file sementara dulu, baru ganti nama. Simpan satu salinan sebelumnya, supaya progres selamat kalau listrik mati.
- Menghapus game tidak menghapus progres, kecuali pemain memilihnya.
- Pilihan bahasa, suara, dan siang malam milik perangkat. Simpan terpisah, jangan masuk ke simpanan game.

### Tampilan

Jangan mengarang tampilan baru: jalankan versi web dan tiru. Hampir setiap layar punya nomor (S02 sampai S147) di komentar di atas komponennya. Untuk mendapat gambar acuan semua layar:

```bash
cd app && npm install && npm run build
npm start                                             # terminal pertama
npm run e2e -- http://localhost:3000 /tmp/layar       # terminal kedua, perlu Playwright
```

Acuan untuk Windows adalah gambar yang **tidak** berakhiran `-phone.png`.

---

## Susunan proyek

```
windows/
  Cargo.toml
  Cargo.lock          ikut di-commit
  build.rs            ikon dan keterangan versi
  data/               JSON hasil ekspor
  scripts/            ekspor data dan contoh uji
  src/
    main.rs
    rules/            satu file untuk setiap file di app/src/game
    platform/         simpanan, suara, pilih file
    ui/               tombol, jendela, mobil, ikon
    screens/          satu file per layar
  tests/
  installer/          skrip Inno Setup
```

Gambar dan suara dimasukkan ke dalam `.exe` saat dibangun, langsung dari `app/public`. Jangan membuat salinan kedua di repo.

---

## Bagian yang paling mudah salah

1. **Menggambar mobil.** Satu mobil adalah tumpukan lapisan, lihat `carLayers()` di `car-layers.ts`. Cat memakai mode `multiply`, kaca film `hard-light`, dan neon `flat`. Ketiganya mencampur warna dengan gambar lapisan itu sendiri, jadi cukup satu shader pendek. Bandingkan ke-43 mobil dengan versi web, berdampingan. Gambar mobil baru (v2.11): bentuk dan nama lembarnya sama, tetapi lembar `show`, `turn`, dan `rims` sekarang 1,5 kali lebih tajam (960 × 840 per foto). Ukuran di `carLayers()` tetap dihitung dalam 640 × 560, jadi kalikan `from`, `only`, dan `size` dengan lebar gambar dibagi `size[0]` sebelum memotong. Jangan mengecilkan lembarnya.
2. **Memori.** File WebP kecil menjadi besar setelah dibuka: satu lembar body kit memakan sekitar 17 MB. Buka hanya yang terlihat, dan lepaskan yang lama tidak dipakai.
3. **Membuka gambar jangan di jalur utama.** Satu gambar butuh sekitar 30 milidetik, cukup untuk membuat game tersendat. Kerjakan di thread lain.
4. **Peta livery (`*-skin.webp`) berisi angka, bukan foto.** Matikan penghalusan tekstur (`FilterMode::Nearest`). Cara membacanya ada di `livery-paint.ts`.
5. **Waktu balapan.** `judge()` menerima milidetik sejak layar start tampil. Catat saat tombol ditekan, bukan saat dilepas, dan pakai jam yang sama untuk lampu, jarum, dan pedal.
6. **Suara.** `synth.ts` dan `motors.ts` berisi rumus musik dan suara mesin untuk Web Audio. Tulis ulang sebagai pencampur suara. Jangan mengunci atau memesan memori di dalam fungsi suara `cpal`, karena suaranya akan putus-putus.
7. **Mobil 3D.** Modelnya dibuat oleh kode di `app/scripts/cars`. Ekspor bentuknya sekali ke file ringkas dengan skrip, lalu gambar di Rust.
8. **Efek mengilap** (kelas `gloss-*` di `app/src/styles/globals.css`) adalah ciri game ini. Buat satu komponen dasar untuk semua tombol dan jendela.
9. **Waktu tetap berjalan saat game ditutup.** Peti emas, pekerjaan, dan bensin dihitung dari jam.
10. **Hemat daya.** Batasi gambar ulang saat jendela diperkecil atau tidak ada yang bergerak.

### Rasa Windows

- Jendela bisa diubah ukurannya, `F11` untuk layar penuh, `Esc` menutup jendela yang terbuka
- Tetap tajam di layar dengan skala 125% sampai 200%
- Balapan bisa dimainkan dengan spasi dan tetikus
- Ikon sendiri di taskbar dan Start Menu
- Kalau game dibuka dua kali, jendela yang sudah ada yang muncul, supaya simpanan tidak saling menimpa

---

## Urutan pengerjaan

Setiap tahap menghasilkan `.exe` yang bisa dicoba. Selesaikan dan tunjukkan hasilnya sebelum lanjut.

1. **Pondasi.** Ekspor data, jendela, nama pemain, simpanan, garasi dengan satu mobil, bilah atas dan menu bawah.
2. **Aturan.** Semua isi `app/src/game` dalam Rust, dengan uji kesamaan yang lulus.
3. **Inti permainan.** Pekerjaan bengkel, toko mobil, cat, part, mesin, livery bawaan, lapak khusus (`bays.ts`), Tata garasi, misi harian dan mingguan sampai 15 baris (`tasks.ts`, `quest.ts`), siang dan malam (`daytime.ts`, warnanya di `climate-looks.ts`), bonus harian, tutorial.
4. **Balapan.** Semua jenis balapan termasuk drift (`drift.ts`, gambarnya di `drift-scene.ts`) dan oval dengan pit stop (`oval.ts`, gambarnya di `oval-scene.ts`), speedometer, suara mesin, hitungan "one, two, three, go", XP.
5. **Fitur lain.** Peta kunjungan (kotanya satu gambar 3D jadi, `public/city/town.webp`; usaha milik pemain dan proyeknya dipotong dari `lots.webp` lalu ditaruh di atasnya; semua letak ada di `scripts/city/plan.js`, jadi tidak ada gedung yang perlu digambar ulang), mode cerita, petualangan dengan rintangan dan tokonya, acara, pasar mobil dan sewa mobil (`rent.ts`), mobil derek (`tow.ts`, truknya gambar 3D di `public/tow/*.webp`), rakit mesin (`bench.ts`, bagiannya gambar 3D di `public/bench/parts.webp`), pesta Tahun Baru (`party.ts` dan `season.ts`, percikannya di `fireworks-scene.ts` bisa ditiru dengan garis di `macroquad`), drag jarak (`strip.ts`, lintasannya di `scripts/strip/live.js`), uji tenaga (`dyno.ts`, grafiknya garis biasa dari `hpAt` dan `nmAt`, bengkel 3D-nya di `scripts/dyno/live.js`), cuci mobil (`carwash.ts`, tempatnya 3D di `scripts/carwash/`), garasi usaha (`works.ts`, ruangnya `public/works/hall.webp`, kendaraannya diputar 3D lewat `scripts/works/models.js`), asuransi mobil (`insure.ts`, enam maskot 3D di `public/insure/mascots.webp` dan gedungnya di `hall.webp`), sewa truk Nadh Truck (`trucks.ts`, sampai 20 truk, satu untuk setiap penyewa, tujuh jenis dengan dua belas bak dan livery, gambar 3D jadi di `public/trucks/*.webp`, letaknya di `trucks-sheet.json`), Garasi Angkot (`angkot.ts`, 19 angkot bensin dan listrik, sampai 20 unit, rute Jakarta dan Tangerang, gambar 3D jadi di `public/angkot/*.webp`, letaknya di `angkot-sheet.json`), Terminal Bus (`bus.ts`, 90 bus dari 20 bodi: 50 bensin dan 40 listrik (`fuel`), dua armada terpisah masing-masing sampai 20 bus, enam livery, energi dicatat sebagai kilometer sejak isi penuh di `used` dan diisi lewat `fillBuses`, biaya isi `fillPrice`, trayek Jakarta ke tujuh kota, gambar 3D jadi di `public/bus/*.webp`, dua lembar per livery (`-ev` untuk listrik), letaknya di `bus-sheet.json`, nada telolet di `telolets` pada `synth.ts`; galeri mobil jadi 277 kendaraan), sewa ambulans (`ambulance.ts`, enam ambulans dan halaman rumah sakitnya gambar 3D jadi di `public/ambulance/*.webp`, letaknya di `ambulance-sheet.json`), taxi online (`taxi.ts`, kotanya di `scripts/taxi/live.js`, atau tanpa WebGL di `scripts/taxi/soft.js` yang cukup mengisi bidang datar), sekolah mengemudi (`school.ts`, lapangannya di `scripts/school/live.js`, atau tanpa WebGL di `scripts/school/soft.js`; alat gambarnya `scripts/cars/pen.js` dan mobilnya `scripts/cars/shell.js`, sama dengan taxi), roda yang berputar di semua balapan (`scripts/cars/roll.js`, letaknya di `car-wheels.json`), lahan usaha (`land.ts`: lahan tujuh usaha dibeli di Toko lewat `buyLand`, dapat tempat acak di peta, lalu dibangun 3 sampai 16 jam atau dipercepat dengan gems lewat `rushLand`; proyek dan gedungnya digambar di `plot-art.tsx`), usaha travel (`travel.ts`, daftar libur `moving` termasuk Nyepi dan Waisak sampai 2036, 2027 sesuai SKB dan sesudahnya perkiraan, hari memakai jam Jakarta, mobil dan jalannya gambar 3D di `public/travel/*.webp`, letaknya di `travel-sheet.json`), peta kota yang bisa digeser dan diperbesar (`drag-map.tsx`, di `macroquad` cukup kamera 2D yang ikut seretan), Distrik EV dengan 36 dealer mobil listrik (`ev.ts`, foto kecilnya di `public/cars/ev.webp`), baterai mobil listrik dengan SPKLU tiga kecepatan, alat cas di garasi, token listrik prabayar, dan servis baterai serta pendingin lewat `careFor` (`charge.ts`, id bagiannya tetap `oil`, `plugs`, `brakes`, `filter`, `u32` cukup untuk `tokenDigits`, dan hasil kalinya harus `wrapping_mul`), balapan mobil listrik terpisah dari mobil bensin di semua balapan (setiap balapan punya kembaran dengan id berawalan `ev-`, daftarnya dari `spotsFor`, `leaguesFor`, `cupsFor`, dan seterusnya, mesin menolak mobil yang salah kelas dengan `kind`, dan sakelarnya di `race-kind.tsx`), Mystery Box, gacha, peti emas, tetangga, avatar, foto garasi dan album foto, paspor petualangan, kota usaha, sponsor, bioskop drive-in, kuis mobil, kado untuk tetangga, halaman statistik dan rekor, tamu istimewa, garasi impian tetangga, toko oleh-oleh dan stiker, galeri mobil dan hadiah koleksi, main ganti ban, dealer Ferrari, tempat rongsokan, lelang, kopdar, kotak surat, profil dan VIP, lantai 2.
6. **Koleksi 3D dan milik pemain.** Mesin 3D di meja rakit (bentuk dan geraknya di `app/scripts/bench/parts.js`, tanpa tekstur, jadi cocok untuk percobaan 3D pertama di Rust), My Own Cars 3D, livery dari komputer, lagu MP3, Cadangkan dan Pulihkan, kirim garasi ke teman, balapan lawan teman di dalam game.
7. **Pemasang.** Setup, ikon, dan uji di Windows yang bersih.

Setelah setiap tahap, cocokkan dengan `replica/features.csv` dan sebutkan apa yang belum ada.

---

**Cuci mobil (v2.13).** Semua aturannya di `carwash.ts`: antrean `queueOf(state.carwash, now)` dihitung dari jam dan `seed`, harga dan biaya `quote(washes, model, paket, pekerja)`, tempat yang masih bisa dipakai `roomFor`, mobil yang selesai `washed`, tagihan `billOf`, dan titik merah `washCalls`. Aksinya `startWash` (daftar pelanggan dan pekerja per mobil), `collectWash`, dan `payWashBill` (dengan `meter` yang dilihat pemain, supaya klik ganda membayar sekali). Bentuk 3D-nya di `app/scripts/carwash/parts.js`, hanya kotak, bola, dan tabung tanpa tekstur, jadi mudah dibuat ulang di Rust; geraknya di `live.js`. Foto jadinya `public/carwash/station.webp`, dengan letak kesepuluh tempat di `src/components/ui/carwash-sheet.json`.

**Layanan dealer (v2.14).** Aturannya di `dealership.ts` dan tidak menyimpan apa pun: `dealers` (tarif `rate`, nilai tukar `own` dan `other`), `promoOf(id, now)`, `serviceBill(dealer, mobil, bagian, now)`, `tradeIn(...)`, dan `stockOf(id, now)`. Aksinya `dealerService` (dengan `total` yang dilihat pemain) dan `dealerTrade` (dengan `pay`). `cat.care` sekarang berisi 7 bagian, jadi simpanan lama harus diisi lewat `upgradeSave`. Test drive ada di `testdrive.ts` (60 langkah per detik, jalan lingkar `TRACK`), gratis dan tidak lewat mesin game. Bentuk 3D-nya di `app/scripts/dealer/parts.js`, hanya segitiga berwarna tanpa tekstur, jadi mudah dibuat ulang di Rust; `soft.js` sudah menggambarnya tanpa kartu grafis. Permintaan pemilik: mobil di bay servis dan di test drive harus model 3D asli dari mobil yang dicoba, dan kualitas grafiknya tidak boleh diturunkan.

**Pameran mobil tahunan (v2.15).** Aturannya di `fair.ts`: tanggal di `FAIR` (mulai 26 Desember, 31 hari), 59 `booths`, `lineupOf`, `offerOf` (perang harga), `dealOf`, `fairSwap`, `nextGift`, `guestsOf`, dan `wage`. Semuanya dihitung dari tanggal, jadi yang disimpan hanya `state.fair` (kru) dan `car.promo` (persen potongan, dipakai saat mobil dijual lagi). Aksinya `fairBuy` dan `fairTrade` (dengan harga yang dilihat pemain), `fairJoin`, `fairShift`, dan `fairPay`. Masuknya pakai tiket harian (`fairTicket`, harga dari `ticketPrice`: 150 koin di hari biasa, 500 di akhir pekan); tanpa tiket hari itu aksi lain ditolak, kecuali `fairPay` untuk shift yang sudah dimulai. Hadiahnya 12 stiker `merch` di `stickers.ts`, bukan bagian dari toko. Daftar periksa: gedung di peta (`app/scripts/city/fair.js`), aula 3D dengan 49 booth, kru, dan pengunjung (`app/scripts/fair/parts.js`, hanya segitiga berwarna tanpa tekstur), papan nama dari `nameplate` di `views.js`, dan mobil asli yang tajam di booth yang dilihat. `soft.js` sudah menggambar semuanya tanpa kartu grafis. Test drive memakai jalan yang sama dengan dealer, dengan gedung pameran di tengahnya.

**Kuis booth, brosur harga, dan HRD (v2.16).** Tiga file aturan tanpa gambar: `boothquiz.ts` (`questionsAt` membuat 3 soal dari tahun dan merek, `prizesOf` daftar hadiah tiap merek, `boothsLeft`, `quizDone`), `priceList` di `fair.ts` (harga pameran dan harga showroom), dan `hrd.ts` (`shopAt` menghitung satu dealer sampai bulan ini, `chanceOf`, `offerPay`, `askRaise`, `monthReport`, `serviceCut`). Aksinya `fairQuiz` (dengan `picks`), `fairDrive`, `hrdOffer` (dengan `left`, supaya ketukan ganda tidak menawar dua kali), `hrdRaise`, dan `hrdSeen`. Simpanan baru: `fair.quiz`, `fair.coupons`, dan `hrd`. Jawaban diperiksa di aturan, bukan di layar. `dealOf` dan `fairSwap` menerima persen kupon, `serviceBill` menerima persen voucher. Hasil `hash` harus sama persis dengan versi web, karena orang dan undiannya berasal dari situ. Test drive VIP memakai `newTest(TEST.vip)`. Tas ada di `bag.ts` (`state.bag.items`, aksi `takeBrochure` dan `dropBrochure`): brosur hanya menyimpan merek, tempat, dan waktu diambil, lalu harganya dihitung lagi dengan `priceList` untuk hari itu. Layarnya S169 sampai S173.

**Harga dealer 6 bulan dan Teman Secret (v2.17).** Dua fitur aturan tanpa gambar baru. Harga: `listPrice(dealer, model, now)` di `dealership.ts` (periode 6 bulan per dealer, undian dari id dealer dan nomor periode), `askOf` dan `lineNow` di `bag.ts` (harga yang dibayar dan status satu baris brosur), dan `markOf` (potongan yang ikut menurunkan harga jual, supaya tidak ada untung bolak-balik). Teman Secret: `secret-friends.ts` (empat tokoh, peluang, ucapan, garasi) dan `secret.ts` (`comes`, `secretHere`, `numberOf`, `contactOf`). Yang disimpan `state.phone`: `seed`, `list`, `met`, `visits`, `stamps`. Aksinya `meetSecret`, `saveContact`, `seeSecret`, dan `stampSecret`. Undian harus memberi hasil yang sama dengan versi web, jadi salin `hash` apa adanya dan bandingkan beberapa contoh dari `npm test`. Layarnya S173 sampai S177; tampilannya di `secret.tsx`.

**Karier NASCAR (v2.18).** Aturan ada di `nascar.ts` (mobil, 14 pembalap, upgrade, kru, pelatih, tiga kejuaraan, biaya, hadiah, piala) dan `nascar-sim.ts` (balapan 15 mobil, 60 langkah per detik). Yang dikirim ke `nascarFinish` hanya pasangan langkah dan tombol, lalu mesin game menyetir ulang seluruh balapan, jadi `step`, `press`, dan urutan undiannya harus persis sama dengan versi web: bandingkan `resultOf` untuk beberapa `seed` dari `npm test`. Yang disimpan `state.nascar`. Aksinya `nascarBuy`, `nascarUp`, `nascarHire`, `nascarCoach`, `nascarStart`, dan `nascarFinish`. Gambar 3D: badan mobil di `scripts/nascar/body.js`, livery di `livery.js`, delapan sirkuit di `plan.js`, balapan di `live.js` (cadangan tanpa kartu grafis `soft.js`), garasi balap dan piala di `hall.js`. Foto mobilnya `public/cars/nascar.webp`, dan arena serta 14 garasi sudah ada di foto kota. Layarnya S178 sampai S181. Kerjakan bertahap: aturan dan simpanan, menu, balapan, lalu Galeri Piala.

**Karier Formula 1 (v2.19).** Kerjakan sesudah Karier NASCAR, karena memakai simulasi, layar balapan, dan garasi 3D yang sama. Aturan ada di `f1.ts` (12 mobil, 11 pembalap, 5 upgrade per mobil, tiga kejuaraan, biaya, hadiah, piala), dan balapannya di `nascar-sim.ts` (`circuits`, `ERS`, tombol `BOOST`). Yang dikirim ke `f1Finish` hanya pasangan langkah dan tombol, lalu mesin game menyetir ulang seluruh balapan, jadi hasilnya harus sama persis dengan versi web: bandingkan `resultOf(r, ERS.late)` untuk beberapa `seed` dari `npm test`. Yang disimpan `state.f1`; simpanan lama tanpa kolom itu diisi `newF1()`. Aksinya `f1Buy`, `f1Up`, `f1Start`, dan `f1Finish`. Gambar 3D: bentuk mobil di `scripts/f1/shape.js` dan `car.js`, livery di `coat.js`, delapan sirkuit di `scripts/nascar/plan.js`, piala di `hall.js`. Foto 23 mobilnya satu lembar `public/cars/f1.webp`. Arena, garasi pemain, dan 11 garasi lawan sudah ada di foto kota; mobil milik pemain ditumpuk di atasnya pada `F1_BAYS` (`scripts/city/plan.js`). Layarnya S182 sampai S186. Tahapnya: aturan dan simpanan, menu dan bengkel, balapan, lalu garasi dan lemari piala.

**Dealer mobil bensin (v2.20).** Kerjakan sesudah dealer listrik, karena layarnya sama. Data ada di `ice.ts`: 34 `gasBrands` (id `ic-merek`) dan 115 `gasCars` (id `ic-bentuk-nama`), `gasToday` (yang dipajang hari ini), `gasSeller`, dan `engineOf` (mesin di kartu mobil). Aturannya di `dealership.ts` yang sekarang berisi 71 dealer: `stockOf`, `listPrice`, `servesHere`, dan `drivesLeft` (test drive 3 kali sehari di dealer bensin, `null` di dealer listrik). Aksinya `gasBuy`, `testDrive`, `fitPart`, `fitRim`, dan `refuel` dengan `from: "desk"` (bensin di dealer, langsung penuh). Yang disimpan hanya `state.trials`. HRD memakai `roleName` karena jabatan di dealer bensin berbeda. Brosur showroom lewat `boardOf(id, "room")`, booth pameran lewat `boardOf(id, "fair")` karena satu booth bisa menjual bensin dan listrik (59 booth). Letak gedungnya `gasBlocks` di `scripts/city/plan.js`, gedungnya sudah ada di gambar kota. Mobilnya tidak punya file sendiri: gambar kecil di `public/cars/gas.webp` (11 kolom, urutan `gasCars`), bentuk 3D dari `scripts/cars/gas.js` dan `gas-face.js`. Di versi Windows, ekspor semua bentuknya sekali ke glTF seperti mobil listrik.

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
- **Status Windows:** belum dibuat, baru panduannya. Angka pembanding dari versi web untuk mengecek hasil Rust ada di tes `engine.test.ts` bagian bengkel.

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
- Di Windows ukuran jendela bebas, jadi aturan ini hanya dipakai kalau tinggi jendela paling banyak 480 piksel.

**Pelek dan ban (v2.12).** Pelek ada di tiga daftar: `rims`, `moreRims`, dan `gemRims` (`allRims` untuk semuanya). Yang punya `gems` hanya boleh dibayar dengan gems lewat `fitRim`. Ban dipisah: `parts` berisi ban bensin, `evTires` ban mobil listrik, dan `suits(model, part)` menentukan cocok atau tidak. Hemat baterainya dihitung di `rolled` (`engine.ts`) dan sisanya disimpan di `car.eased`. Gambar pelek baru satu lembar untuk semua mobil (`rim-<id>.webp`), ditarik ke ukuran roda lewat `car-rims.json`: lebar dan tingginya punya skala sendiri, jadi jangan memakai satu angka skala.

<!-- fitur:awal -->
<!-- Dibuat oleh .claude/skills/garasi-gembul-apk/scripts/fitur.mjs. Jangan diedit, ubah skripnya lalu jalankan lagi. -->

## Daftar lengkap semua fitur

Semua 104 fitur sampai v2.29. **Aturan** ada di `app/src/game`, **Layar** di `app/src/components/game`. Versi Windows belum dibuat, jadi daftar ini adalah semua yang harus dipindahkan ke Rust. Centang satu per satu dan cocokkan hasilnya dengan versi web. Rincian setiap versi dari v1.0 ada di `.claude/skills/garasi-gembul-apk/references/fitur.md`.

### Inti permainan

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.0 | Garasi: bengkel, toko, tingkat, dan simpanan | `catalog`, `engine`, `save`, `iso` | `garage`, `scene`, `jobs-window`, `windows` | Uang dan hadiah hanya berubah di `engine.ts`. Semua `id` katalog tersimpan di progres pemain |
| v1.3 | Modifikasi, cat, part, dan gaya garasi | `catalog` | `parts`, `room-window`, `avatar-window` | Setiap part mengubah gambar mobil lewat lapisan yang sama |
| v1.4 | Cadangkan dan Pulihkan | `save`, `api` | `backup` | File cadangan harus bisa dibuka di web, Android, dan Windows |
| v1.6 | Perluasan garasi sampai 32 x 32 petak | `catalog` | `land-window` | Jangan tertukar dengan lahan usaha |
| v1.7 | Gems, mata uang kedua | `catalog` | `gems-window` | Namanya `credits` di simpanan. Tidak ada uang sungguhan |
| v1.8 | Karyawan garasi | `people` | `windows`, `jobs-window` | Semua orangnya karangan |
| v1.42 | Keahlian kerja, 5 tingkat per pekerjaan | `mastery` | `jobs-window` | Dihitung dari pekerjaan yang sudah diambil bayarannya |
| v1.43 | Barang penghasil koin | `till` | `till-window` | Terisi sekali, lalu menunggu dikosongkan |
| v1.46 | Garasi dua lantai | `loft` | `loft-window`, `loft-room` | Mobil di lantai dua tidak punya tempat di bawah |
| v1.48 | Level sampai 200 (100 sejak v1.48, 200 sejak v2.25) | `levels` | `level-window` | Isinya dibaca dari daftar lain, tidak ditulis dua kali |
| v1.79 | Lapak khusus ban, cat, mesin, interior | `bays` | `jobs-window` | Setiap pekerjaan ada di tepat satu lapak |
| v1.80 | Misi harian, mingguan, dan berantai | `tasks`, `quest` | `missions` | Levelnya dikunci saat hari dimulai |
| v2.22 | Keuangan, biaya operasional, dan pajak | `tax` | `money-window` | Pajak paling banyak 15% dari pemasukan |
| v1.0 | Dua bahasa, penghubung layar, dan riwayat versi | `i18n`, `store`, `versions` | `landing` | Semua teks ada versi Indonesia dan Inggris. Ketuk ganda dalam 0,6 detik diabaikan |

### Mobil dan koleksi

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.18 | My Own Cars, mobil 3D yang bisa diputar, dan cerita mobilnya | `car-facts` | `my-cars` | Mobil selalu model 3D asli yang tajam dan gembul |
| v1.24 | Bensin dan servis setiap mobil | `catalog` | `car-care`, `energy` | Bagian servis diambil lewat `careFor(mobil)` |
| v1.29 | Livery bawaan dan livery dari galeri | `livery`, `pictures` | `livery` | Gambar pemain disimpan di luar simpanan game |
| v1.38 | Galeri mobil, kelangkaan, dan hadiah koleksi | `sets` | `gallery-window`, `sets-tab` | Yang belum dimiliki abu-abu. Hadiah koleksi sekali saja |
| v1.39 | Upgrade bagian mesin | `motors` | `engine-parts` | Suara dan grafik tenaga ikut jenis mesinnya |
| v1.40 | Dealer Ferrari | `dealer` | `dealer` | Mobil yang dipajang berganti setiap minggu |
| v1.50 | Pelat nomor dan bonus cepat | `plates` | `plate-window` | Tampilan pelat dibeli sekali untuk semua mobil |
| v1.51 | Cuci mobil sendiri | `wash` | `wash-window` | Berbeda dari usaha Cuci Mobil Kinclong |
| v1.60 | Main ganti ban | `tires` | `tires` | Semua tekanan lewat `press` |
| v1.69 | Sponsor | `sponsor` | `sponsor-window` | Merek karangan. Stikernya bagian dari tampilan mobil |
| v1.85 | Rakit mesin 3D | `bench` | `bench-window` | Yang dikirim hanya daftar pilihan dan dua waktu tekan |
| v1.89 | Uji tenaga (dyno) | `dyno` | `dyno-window` | Puncak grafik selalu sama dengan `carPower` |
| v2.03 | Distrik EV, 107 mobil listrik dari 36 merek | `ev` | `ev-dealer` | Tidak masuk `allCars`, supaya undian lama tidak berubah |
| v2.04 | Baterai, SPKLU, dan token listrik garasi | `charge` | `charge`, `spklu-window` | Baterai disimpan di `car.fuel` |
| v2.14 | Layanan dealer: servis, promo, tukar tambah, test drive | `dealership`, `testdrive` | `dealer-hub`, `dealer-stage` | Test drive memakai mobil 3D aslinya, ketajamannya tidak boleh turun |
| v2.16 | HRD di semua dealer | `hrd` | `hrd-room` | Satu bulan = satu minggu sungguhan |
| v2.17 | Tas dan harga brosur terkunci | `bag` | `bag-window`, `brochure` | Harga beli di dealer selalu lewat `askOf` |
| v2.20 | Distrik Bensin, 115 mobil dari 34 merek | `ice` | `ev-dealer` | Setiap merek punya gedungnya sendiri |
| v2.27 | 13 dealer mobil sport dan 40 mobilnya | `sport` | `ev-dealer` | Dealer kelompok bisa menjual bensin dan listrik sekaligus |

### Balapan

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.1 | Drag race, kota lawan, tantangan, dan speedometer | `race`, `dare` | `race`, `dare`, `race-street`, `race-kind` | Kelas bensin dan listrik terpisah di semua balapan (v2.06) |
| v1.11 | Liga mingguan | `league` | `league` | Poin lawan dihitung dari minggu dan jam |
| v1.12 | Taruhan mobil | `bet` | `bet-tab` | Pemenang membawa pulang dua mobil |
| v1.20 | Mode cerita, 20 bab | `story` | `story-page` | Urutan undian tidak boleh berubah |
| v1.52 | Kru balap | `pit` | `pit-crew` | Setiap kru punya satu tugas di balapan |
| v1.56 | Grand Prix tim | `prix` | `prix`, `prix-race` | 2 sampai 6 mobil, tiga balapan satu piala |
| v1.57 | Kejuaraan balap | `champ` | `champ` | Lima balapan, tujuh lawan yang sama |
| v1.58 | Balapan taruhan koin | `pot` | `pot` | Empat pembalap, pemenang mengambil semuanya |
| v1.72 | Balapan drift | `drift` | `drift-window` | Seluruh balapan dihitung ulang dari `moves` |
| v1.77 | Balapan lawan teman di dalam game | `duel` | `duel` | Temannya tetangga dan kenalan kopdar, bukan pemain lain |
| v1.78 | Balapan oval dan pit stop | `oval` | `oval-window` | Gas hanya lepas oleh jari yang menekannya |
| v1.87 | Drag jarak 500 m sampai 2 km | `strip` | `strip-window` | Simulasi 60 langkah per detik |
| v2.18 | Karier NASCAR | `nascar`, `nascar-sim` | `nascar-window`, `nascar-race`, `nascar-hall` | Tidak boleh memakai jam atau angka acak dari sistem |
| v2.19 | Karier Formula 1 | `f1` | `f1-window`, `f1-cars` | Champion Special F1 tidak pernah dijual |

### Usaha milik pemain

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.63 | Kota usaha, 10 jenis di 12 petak | `biz` | `biz-window` | Satu dari setiap jenis |
| v1.83 | Mobil derek | `tow` | `tow-window` | Peta jalannya dihitung dari `seed` |
| v1.91 | Taxi online | `taxi` | `taxi-window` | Tanpa batas harian. Menyetirnya selalu 3D |
| v1.97 | Usaha travel Jakarta-Bandung | `travel` | `travel-window` | Mobil tidak pernah berangkat rugi |
| v1.98 | Beli lahan di Toko, 13 usaha | `land` | `plot-window` | Nomor lahan tersimpan, jadi tambah hanya di belakang |
| v1.99 | Sewa ambulans | `ambulance` | `ambulance-window` | Urutan enam ambulans tetap |
| v2.00 | Nadh Truck | `trucks` | `truck-window` | Livery truk ikut penyewanya, bukan nama usahanya |
| v2.02 | Garasi usaha dan 127 kendaraannya | `works` | `works-window`, `work-exhibit` | Dihitung, tidak disimpan |
| v2.08 | Garasi Angkot | `angkot` | `angkot-window` | 19 model, 27 rute |
| v2.09 | Terminal Bus, termasuk bus listrik (v2.10) | `bus` | `bus-window` | Dua armada terpisah. Bus yang jalan keluar dari garasinya |
| v2.13 | Cuci Mobil Kinclong | `carwash` | `carwash-window` | Tidak ada cucian yang rugi |
| v2.22 | Spesialis Audio Mobil | `audio` | `audio-window` | Dasar aturan semua toko sesudahnya |
| v2.23 | Spesialis Desain Interior Mobil | `interior` | `interior-window` | Bahan dan warna disimpan di `car.interior` |
| v2.24 | Ramai dan sepi di semua usaha | `crowd` | `garage` | Sepi tidak pernah berarti kosong |
| v2.25 | Spesialis AC, 20 kendaraan sekaligus | `ac` | `ac-window` | Mode otomatis harus memberi hasil sama, sering atau jarang dilihat |
| v2.26 | Nama usaha sendiri, toko, dan kegiatan | `names`, `kiosk` | `shop-corner` | Nama baru juga tampil di papan 3D |
| v2.28 | Spesialis Kelistrikan Mobil | `volt` | `volt-window` | Lampu disimpan di `car.lamps` |
| v2.28 | Karyawan di semua usaha: lowongan, wawancara, nego, resign, gajian | `staff` | `staff-room`, `money-window` | Jawaban nego tetap, memuat ulang tidak mengundi lagi |
| v2.29 | Bengkel Mobil, 102 layanan dan 10 tempat | `repair` | `repair-window` | Token listrik dibayar di muka. Kalau habis, pekerjaan baru ditolak |
| v2.29 | Rating semua usaha di Peta Gembul | `rating` | `rating-window` | Dihitung, tidak disimpan, dan tidak bisa dibeli |

### Kota, teman, dan acara

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.5 | Petualangan peta, rintangan, dan toko | `trail` | `trail-window`, `trail-map`, `trail-stops` | Peta berganti tiap 14 hari, dihitung dari jam |
| v1.9 | Jalan-jalan dan antar barang | `catalog` | `tour-window`, `delivery` | Mobil yang pergi tidak bisa dipakai |
| v1.10 | Kontes mobil | `show` | `events-window` | Juri memakai satu aturan untuk semua mobil |
| v1.13 | Peta kunjungan dan tetangga | `hood` | `visit`, `city-map` | Kotanya gambar 3D yang sudah jadi (`public/city`) |
| v1.14 | Kirim garasi ke teman | `share` | `friends-window` | Setiap isi file diperiksa dulu |
| v1.15 | Acara musiman dan pesta Tahun Baru (v1.86) | `season`, `party` | `season-tab`, `party` | Berjalan sendiri setiap tahun |
| v1.26 | Pameran mobil berkala | `expo` | `expo` | Jadwalnya dari kalender |
| v1.27 | Pasar mobil | `market` | `market-window` | Harga naik turun menurut peminat |
| v1.49 | Tempat rongsokan | `junkyard` | `junkyard` | Rongsokan dirakit sampai jadi mobil lagi |
| v1.53 | Balai lelang | `auction` | `auction-hall` | Empat mobil setiap empat jam |
| v1.55 | Kopdar, Sunmori, dan kotak surat | `kopdar`, `mail` | `kopdar`, `mail-window` | Surat disimpan sebagai jenis dan angka, bukan teks |
| v1.64 | Tamu istimewa | `celeb` | `celeb-window`, `celeb-ride` | Semua tamunya karangan |
| v1.65 | Garasi impian tetangga | `dream` | `dream-window` | Pilihan yang tidak terlihat bedanya tidak ikut |
| v1.70 | Bioskop drive-in | `cinema` | `cinema-window`, `cinema-lot` | Film karangan |
| v1.71 | Kuis berhadiah | `quiz` | `quiz-window` | Soal dan jawaban teman dihitung dari `seed` |
| v1.73 | Kado untuk tetangga | `gifts` | `gift-window` | Kado baru hanya di akhir daftar |
| v1.82 | Sewakan mobil | `rent` | `rent-window` | Mobil tidak pernah hilang atau rusak |
| v1.90 | Sekolah mengemudi | `school` | `school-window` | 12 pelajaran, selalu 3D |
| v2.01 | Asuransi mobil | `insure` | `insure-window`, `hit-panel` | Selalu ada jalan gratis |
| v2.15 | Pameran Mobil Gembul tahunan | `fair` | `fair-window`, `fair-stage` | Semua cara menjual mobil memotong `promo` |
| v2.16 | Kuis booth | `boothquiz` | `booth-quiz` | 49 daftar hadiah yang berbeda |
| v2.17 | Teman Secret dan kontak | `secret`, `secret-friends` | `secret` | Orang sungguhan: ucapannya netral, perlu izin sebelum rilis |
| v2.25 | Side job dan nego gaji | `sidejob` | `side-jobs` | Peluang selalu tertulis di tombolnya |
| v2.26 | Arisan | `arisan` | `arisan-window` | Setiap orang pasti dapat satu kali |
| v2.26 | Touring antar kota | `touring` | `touring-window` | Hanya di libur panjang |

### Hadiah, profil, dan kenangan

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.16 | Hadiah masuk tiap hari | `login` | `login-window` | Papan 7 hari dan 30 hari, keduanya berakhir dengan mobil |
| v1.28 | Mystery Box | `spin` | `mystery-window`, `box-window` | Semua peluang tertulis. Mobilnya diundi saat roda mulai |
| v1.37 | Gacha | `gacha` | `gacha-window` | Setiap tarikan diundi sendiri |
| v1.54 | Halaman profil dan VIP | `profile`, `vip` | `profile-page`, `profile-stage` | VIP hanya dari koin dan gems yang dipakai |
| v1.61 | Album foto | `album`, `album-shelf` | `album`, `photo-window` | Foto disimpan di luar simpanan game |
| v1.62 | Paspor petualangan | `passport` | `passport-window`, `stamps` | Satu cap per tempat |
| v1.66 | Toko oleh-oleh dan stiker | `stickers` | `sticker-window` | Id stiker tersimpan dan dipakai file teman |
| v1.74 | Statistik dan rekor | `stats` | `stats-window` | Dicatat sekali di akhir setiap aksi |

### Suasana, suara, dan layar

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.32 | Musik, efek suara, dan lagu sendiri | `sound`, `synth`, `songs` | `music-window` | Paling banyak 20 lagu pemain |
| v1.35 | Lima musim dan cuaca | `climate` | `climate-window`, `weather` | Berbeda dari `season.ts` (acara kalender) |
| v1.81 | Siang dan malam | `daytime` | `climate-window` | Hanya tampilan, tanpa hadiah |
| v2.21 | Pas di HP, tegak dan miring | `screen` | `screen-tools` | Diperiksa di 360 x 786 dan 786 x 360 |

<!-- fitur:akhir -->

## Membangun

**Di Windows.** Pasang Rust dari https://rustup.rs dan Visual Studio Build Tools dengan pilihan "Desktop development with C++". Lalu:

```powershell
cd windows
$env:RUSTFLAGS = "-C target-feature=+crt-static"
cargo test
cargo build --release
```

Hasilnya `windows\target\release\garasi-gembul.exe`. Pengaturan `crt-static` membuat pemain tidak perlu memasang Visual C++ Runtime.

**Dari Linux.** Cara ini yang sudah dicoba:

```bash
sudo apt install gcc-mingw-w64-x86-64
rustup target add x86_64-pc-windows-gnu
cd windows && cargo build --release --target x86_64-pc-windows-gnu
```

**Tanpa memasang apa pun.** Buat workflow `.github/workflows/windows.yml` yang dijalankan manual (`workflow_dispatch`) di `windows-latest`: uji, bangun, buat pemasang, lalu unggah keduanya sebagai artifact. Pemilik mengunduhnya dari tab **Actions**. Cara ini paling mudah untuk pemilik.

**Pemasang** dibuat dengan Inno Setup. Pakai `PrivilegesRequired=lowest`, supaya terpasang untuk pengguna itu saja tanpa hak administrator.

Masukkan `windows/target` ke `.gitignore`. Kalau nanti ada sertifikat tanda tangan, jangan pernah commit ke repo ini, karena repo ini terbuka untuk umum.

---

## Baru boleh disebut selesai kalau

- [ ] `cargo test` lulus, termasuk uji kesamaan dengan versi web
- [ ] `npm test` di `app` tetap lulus, dan tidak ada gambar di `app/public` yang berubah
- [ ] Game terpasang dan terbuka di Windows yang belum pernah dipasangi alat pemrograman, **tanpa internet**
- [ ] Tidak ada browser. Perintah ini tidak menemukan apa pun:
  `cargo tree --target x86_64-pc-windows-msvc | grep -iE "webview|wry|tauri|cef"`
- [ ] Di Task Manager tidak ada proses `msedgewebview2.exe` milik game
- [ ] Program tanpa aset tidak lebih dari 8 MB, dan ukuran akhirnya dilaporkan
- [ ] Progres tetap ada setelah game ditutup paksa dan setelah versi baru dipasang
- [ ] File cadangan dari versi web bisa dipulihkan, dan isinya sama
- [ ] Balapan diuji di komputer sungguhan: pedal langsung bereaksi, suara tidak putus
- [ ] Semua teks tampil benar dalam bahasa Indonesia dan Inggris
- [ ] Gambar layar dibandingkan berdampingan dengan versi web

Kalau belum diuji di Windows sungguhan, katakan itu ke pemilik.

## Sebelum dirilis ke umum

Nama dan desain mobil milik pabrikan masing-masing. Izin merek perlu diurus sebelum game dibagikan ke umum atau masuk Microsoft Store.
