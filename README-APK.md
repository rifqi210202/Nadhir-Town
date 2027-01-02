# Garasi Gembul: panduan membuat APK Android native

Panduan ini untuk AI coding (Claude Code, Cursor, dan lainnya) yang diminta membuat APK dari game ini. Bagian pertama untuk pemilik, sisanya untuk AI.

**Status: APK sudah dibuat** di folder `apk` (mulai 1 Januari 2027), lengkap dengan layar pembuka serta masuk dan daftar akun lokal. Keadaan terakhirnya, termasuk yang belum diuji, ada di `apk/CATATAN.md`. Game versi web tetap di folder `app`.

**Untuk Claude: pakai skill `garasi-gembul-apk`** di `.claude/skills/garasi-gembul-apk`. Isinya lebih baru dan lebih lengkap daripada file ini: peta kode, proyek awal yang siap dipakai, versi paket, dan jebakan saat membangun. AI lain boleh membaca folder yang sama, mulai dari `SKILL.md`.

## Untuk pemilik: cara memakainya

1. Buka repo ini di AI coding pilihanmu.
2. Tempel perintah ini (di Claude Code cukup tulis *"Buatkan APK tahap 1"*):

   > Baca README-APK.md dan .claude/skills/garasi-gembul-apk/SKILL.md, lalu buatkan APK Android native dari game ini sesuai panduannya. Jangan pakai WebView atau pembungkus web apa pun. Kerjakan bertahap, tunjukkan hasil tiap tahap dengan gambar, dan balas dalam bahasa Indonesia sederhana.

3. Minta tahap 1 dulu, pasang APK-nya di HP, baru lanjut ke tahap berikutnya. Seluruh tampilan dibuat ulang untuk Android, jadi ini pekerjaan besar dan tidak selesai dalam satu kali perintah.
4. Simpan baik-baik file kunci (`.jks`) dan kata sandinya saat AI membuatnya. Tanpa kunci yang sama, APK baru tidak bisa dipasang di atas yang lama, dan progres di HP hilang saat game dihapus.

---

## Untuk AI: aturan yang tidak boleh dilanggar

### 1. Harus native, bukan browser

Permintaan pemilik: *"Harus native apk jangan kayak browser."*

**Dilarang:**
- WebView dalam bentuk apa pun, termasuk `react-native-webview` dan Expo DOM Components (`"use dom"`)
- Capacitor, Cordova, Ionic, Tauri, Electron
- TWA, Bubblewrap, PWABuilder, atau PWA yang dipasang ke layar utama
- Memuat game dari URL, server lokal, atau file HTML di dalam APK

**Wajib:**
- Semua layar digambar komponen native Android atau GPU
- Berjalan penuh tanpa internet. Semua gambar, suara, dan font ada di dalam APK
- Layar penuh tanpa bilah status dan navigasi, ikon sendiri, dan layar pembuka sendiri
- Tombol kembali Android menutup jendela yang terbuka. Di garasi, tombol itu bertanya dulu sebelum keluar
- Tidak ada perilaku khas halaman web: teks tidak terseleksi saat ditekan lama, halaman tidak bisa ditarik untuk memuat ulang, tidak ada jeda ketuk

### 2. Keputusan pemilik yang tetap berlaku

- Mobilnya gembul, tapi tetap mirip mobil asli dan bermerek sungguhan, tanpa logo.
- Tampilan cerah dan mengilap seperti game Facebook tahun 2010, bukan datar. Warna khas game tidak boleh diubah.
- Semua gambar, kode, dan teks dibuat sendiri, tidak menyalin dari game lain.
- Teks selalu dua bahasa: Indonesia dan Inggris.
- Tanpa server. Di APK ada masuk dan daftar **akun lokal** (permintaan pemilik, 1 Januari 2027): ID, kata sandi, dan simpanan hanya ada di HP sebagai file, dan filenya bisa diekspor lalu diimpor di HP lain. Versi web tetap tanpa login.
- Tanpa uang sungguhan. Hadiah acak harus menampilkan peluangnya.
- Bisa dimainkan tegak dan miring, keduanya layar penuh.
- Isi game sama dengan versi web. Jangan mengurangi fitur diam-diam. Kalau ada yang belum bisa, katakan.

Baca juga `.claude/skills/garasi-gembul/SKILL.md`, `replica/features.csv`, dan bagian bawah `replica/build-log.md`.

### 3. Versi web tidak boleh rusak

APK dibuat di folder baru bernama `apk`, di samping `app`. Kalau file di `app` harus diubah supaya bisa dipakai bersama, jalankan `npm test`, `npm run typecheck`, dan `npm run e2e` di `app` sebelum commit.

---

## Teknologi yang disarankan

**React Native dengan Expo (prebuild), TypeScript, dan mesin JavaScript Hermes.**

Alasannya: aturan game (harga, level, balapan, hadiah, simpanan) sudah ditulis sebagai fungsi TypeScript murni yang diuji 158 tes. React Native memakainya apa adanya, sedangkan layarnya menjadi tampilan Android asli, bukan halaman web. Menulis ulang aturan ke Kotlin atau C# berarti dua salinan yang lama-lama berbeda.

Kalau pemilik meminta 100% Kotlin, pakai Jetpack Compose. Terjemahkan juga `engine.test.ts`, dan pastikan `random()` di `race.ts` menghasilkan angka yang sama persis.

| Kebutuhan | Di versi web | Di APK |
|---|---|---|
| Tombol, jendela, daftar | HTML dan Tailwind | `View`, `Text`, `Pressable`, `FlatList` |
| Garasi isometrik, mobil, livery | CSS mask, canvas 2D, SVG | `@shopify/react-native-skia` |
| Ikon dan avatar | SVG | `react-native-svg` atau Skia |
| Animasi dan gerakan jari | CSS, pointer events | `react-native-reanimated`, `react-native-gesture-handler` |
| Mobil 3D yang diputar | `three` di WebGL | `expo-gl` dengan `three`, atau `react-native-filament` |
| Musik, suara mesin, efek | Web Audio | `react-native-audio-api` |
| Simpanan | `localStorage` | `react-native-mmkv` |
| Lagu MP3, livery, dan album foto milik pemain | IndexedDB, input file | `expo-document-picker`, `expo-image-picker`, `expo-file-system` |
| Bagikan foto dan file cadangan | unduhan browser | `expo-sharing` |
| Angka acak dan id | `crypto` | `expo-crypto` |
| Font | Baloo 2, Lilita One | `@expo-google-fonts/baloo-2`, `@expo-google-fonts/lilita-one` |
| Ikon garis | `lucide-react` | `lucide-react-native` |

Pasang paket dengan `npx expo install` supaya versinya cocok dengan Expo yang dipakai.

### Yang sudah dibuktikan (26 Desember 2026)

- Aturan game dan simpanan (`engine.ts`, `save.ts`, dan semua yang dipakainya) berhasil dibundel untuk Android oleh Metro dan diterima compiler Hermes, **tanpa mengubah satu baris pun**. Versinya: Expo 58.1.5, React Native 0.88.2, React 19.3.0.
- `structuredClone`, yang dipakai `engine.ts`, tersedia dari Expo.
- `react-native-audio-api` 1.0.3 punya semua simpul Web Audio yang dipakai game, kecuali `createDynamicsCompressor` di `sound.ts`. Lewati simpul itu dan turunkan volume induk supaya suara tidak pecah.

**Yang belum dibuktikan:** membangun APK-nya, menjalankannya di HP, dan semua paket lain di tabel.

---

## Yang dipakai ulang dan yang dibuat baru

### Pakai langsung dari `app`, jangan disalin

- **Aturan** di `app/src/game`: semua file kecuali tujuh di tabel berikut. Daftar lengkap dengan isinya ada di `.claude/skills/garasi-gembul-apk/references/peta-kode.md`.
- **Rumus suara**: `motors.ts` dan `synth.ts`. Keduanya menerima konteks audio dari luar.
- **Letak gambar mobil** di `app/src/components/ui`: `car-look.ts`, `car-layers.ts`, `car-sheets.json`, `car-skins.json`, `car-nets.json`, dan `tow-sheet.json` untuk truk derek. `car-layers.ts` memberi nama lembarnya, dan `assets.ts` memberi gambarnya.
- **Aset** di `app/public`: 390 gambar mobil (78 MB, terakhir berubah di v1.68), latar kota (4 MB), dan 3 file suara.
- **Warna dan ukuran** di `replica/design/tokens.json`. Buat skrip yang mengubahnya menjadi `tokens.ts`.

### Buat versi Androidnya (memakai fitur browser)

| File web | Tugasnya | Catatan |
|---|---|---|
| `api.ts` | baca dan tulis simpanan | nama fungsi dan perilakunya sama, tempat simpannya MMKV |
| `i18n.tsx` | bahasa dan `uid` | tanpa `document` dan `localStorage` |
| `store.tsx` | penghubung aturan ke layar | hampir sama. Pertahankan penjaga klik ganda 0,6 detik per `tag` |
| `pictures.ts` | gambar livery pemain | simpan sebagai file di folder app |
| `songs.ts` | lagu MP3 pemain | salin file ke folder app, paling banyak 20 lagu |
| `sound.ts` | musik, balapan, efek | berhenti saat app ke latar belakang |
| `bench.ts` | rakit mesin | apa adanya. Isi kotak dan titik hijau dihitung dari `seed`, layar mengirim daftar pilihan dan dua waktu tekan ke `finishBuild`. Gambar bagiannya di `public/bench/*.webp` |
| `party.ts` | pesta Tahun Baru | apa adanya, bersama `season.ts`. `midnightOf` memakai jam lokal perangkat. Layar mengirim sepuluh waktu tekan ke `partyShow`; percikannya dihitung di `fireworks-scene.ts` dan bisa digambar dengan Skia |
| `land.ts` | lahan untuk sebelas usaha milik pemain: taxi online, travel, derek, rumah sakit, Nadh Truck, Garasi Angkot, Terminal Bus, Cuci Mobil Kinclong, Spesialis Audio Mobil, Spesialis Desain Interior Mobil, dan Spesialis AC. Dibeli di Toko, letaknya acak di 11 tempat, lalu dibangun 3 sampai 16 jam, bisa dipercepat dengan gems | apa adanya. Aksinya `buyLand` dengan `seed`, dan `rushLand` untuk mempercepat (harganya `landRush`). `plotOf` untuk lahannya, `standing` untuk gedung yang sudah jadi, `built` untuk kemajuannya. Tanpa lahan, aksi usaha ditolak dengan kode `land`, dan selama dibangun dengan kode `building` |
| `trucks.ts` | Nadh Truck, sewa truk: tujuh truk dari Colt L300 sampai UD Trucks, sampai 20 truk, 2 sampai 6 pesanan (satu selalu food truck), dua belas bak dan livery | apa adanya, disimpan di `state.fleet`. Pesanannya `truckOrders(state.fleet)`, hitungan untungnya `truckOffer`, nama baknya `bodyName`, titik merahnya `truckCalls`. Aksinya `buyTruck`, `rentTruck`, `collectTrucks`, `upgradeTruck`, `passTrucks`. Gambarnya jadi di `public/trucks/loads.webp`, `renters.webp`, dan `yard.webp`, letaknya di `src/components/ui/trucks-sheet.json` |
| `angkot.ts` | Garasi Angkot: 19 model (15 bensin, 4 listrik), sampai 20 angkot, 27 rute Jakarta dan Tangerang, 2 sampai 6 pesanan (satu khusus listrik) | apa adanya, disimpan di `state.angkot`. Pesanannya `angkotOrders(state.angkot)`, untungnya `angkotOffer`, rutenya `angkotRoute` dan `wayOf`, titik merahnya `angkotCalls`. Aksinya `buyAngkot`, `upgradeAngkot`, `rentAngkot`, `collectAngkots`, `passAngkots`. Gambarnya jadi di `public/angkot/cars.webp` dan `yard.webp`, letaknya di `src/components/ui/angkot-sheet.json` |
| `bus.ts` | Terminal Bus, PO bus AKAP: 90 bus (20 bodi dengan sasisnya) dalam lima kelas, 50 bensin dan 40 listrik (`fuel`), dua armada (`fleets`, `fleet`) masing-masing sampai 20 bus, enam livery, trayek Jakarta ke tujuh kota | apa adanya, disimpan di `state.bus`. Hitungan keberangkatan `busPlan(state.bus, trayek, daftar bus, now)`, kota tempat bus berdiri `at`, bus yang sampai `busesIn`, titik merahnya `busCalls`. Energinya `used` (km sejak isi penuh), sisanya `busLeft` dan `busShare`, harganya `fillPrice`; bus yang tidak cukup ditolak dengan kode `bus_empty`. Simpanan lama lewat `refit`. Aksinya `fillBuses`, `buyBus`, `upgradeBus`, `paintBus`, `departBuses`, `collectBuses` (dengan `fuel` untuk satu armada). Gambarnya jadi di `public/bus/`, dua lembar per livery (`-ev` untuk listrik) dan `yard.webp`, letaknya di `src/components/ui/bus-sheet.json`. Nada telolet ada di `telolets` pada `synth.ts` |
| `audio.ts`, `tax.ts` | Spesialis Audio Mobil (layanan, merek, antrean, karyawan, promo, biaya operasional) dan pajak bulanan | apa adanya, disimpan di `state.audio`, `state.tax`, dan `car.audio`. Ditolak dengan kode `audio_gone`, `audio_full`, atau `audio_bill` |
| `interior.ts` | Spesialis Desain Interior Mobil: delapan pekerjaan, empat belas bahan dengan warnanya, antrean, karyawan, dan promo, di atas toko yang sama dengan `audio.ts` | apa adanya, disimpan di `state.interior` dan `car.interior`. Penolakannya memakai kode toko audio |
| `ac.ts` | Spesialis AC: 20 tempat, 14 layanan, 9 golongan kendaraan, kru dengan keahlian, promo, mode otomatis, dan tagihan dengan freon dan lahan | apa adanya, disimpan di `state.ac`. Ditolak dengan `ac_full`, `audio_gone`, atau `audio_bill` |
| `sidejob.ts` | 16 side job dan nego gajinya: papan, peluang, dan jawaban | apa adanya, disimpan di `state.side`. Ditolak dengan `side_busy` atau `side_wait` |
| `crowd.ts` | ramai dan sepi di semua usaha: peruntungan tiap 40 menit, jam, akhir pekan, libur, dan cuaca | apa adanya, tidak ada yang disimpan. Rinciannya di Ramai dan sepi (v2.24) |
| `carwash.ts` | Cuci Mobil Kinclong: 10 tempat, 10 pekerja, empat paket, empat ukuran mobil, antrean menurut jam dan cuaca, sabun, upah, dan tagihan listrik | apa adanya, disimpan di `state.carwash`. Aksinya `startWash`, `collectWash`, dan `payWashBill`; ditolak dengan kode `wash_gone`, `wash_full`, atau `wash_power`. Rinciannya di bagian Cuci mobil di bawah. Jangan tertukar dengan `wash.ts`, yaitu mencuci mobil sendiri |
| `works.ts` | daftar 127 kendaraan usaha menurut jenis, dan kendaraan usaha milik pemain | apa adanya, tidak menyimpan apa-apa. Daftar model `works`, jenis `workTypes`, milik pemain `fleetOf(state, now)`, statusnya `whereIs` (`home`, `out`, `back`), yang terbuka di galeri `knownWorks`. Gambar ruangnya `public/works/hall.webp`, letak tempatnya di `work-sheet.json` |
| `insure.ts` | asuransi mobil: tujuh musibah, enam perusahaan karangan, klaim, dan bonus tanpa klaim | apa adanya. Hitungan musibahnya di `state.insure`, polis dan kerusakannya di mobil (`car.policy`, `car.hit`). Harga `premium`, ongkos bengkel `billFor`, klaim `claimFor`, boleh beli `canInsure`, titik merah `insureCalls`. Aksinya `insureCar` dan `fixCar` (`by`: `claim`, `shop`, `home`). Mobil rusak membuat `carStop` menjawab `hit`. Kalau hasil `act` berisi `hit`, tampilkan pesannya. Gambarnya di `public/insure/`: `mascots.webp` (enam kolom, urutannya `companies`) dan `hall.webp` |
| `ice.ts` | 115 mobil bensin dan 34 dealernya di Distrik Bensin: merek, mesin, harga, dan mobil yang dipajang hari ini | apa adanya. Tidak masuk `allCars`, sama seperti mobil listrik |
| `sport.ts` | 13 dealer mobil sport dan 40 mobilnya, 26 di antaranya baru: dealer mana menjual apa, dan yang dipajang hari ini | apa adanya. Mobilnya tetap di `ice.ts` dan `ev.ts`. Rinciannya di Dealer mobil sport (v2.27) |
| `volt.ts` | Spesialis Kelistrikan Mobil: 31 layanan, 9 lampu, 17 merek, promo, biaya, dan mode otomatis | apa adanya |
| `repair.ts` | Bengkel Mobil: 102 layanan, kendaraan, token listrik, promo, komplain, tip, bonus, dan mode otomatis | apa adanya |
| `rating.ts` | Bintang dan ulasan semua usaha di Peta Gembul, dihitung, tidak disimpan | apa adanya |
| `staff.ts` | Karyawan semua usaha: lowongan, pelamar, wawancara, nego, semangat, resign, dan gajian | apa adanya |
| `ev.ts`, `charge.ts` | 107 mobil listrik dan 36 dealernya, baterai, servisnya, SPKLU tiga kecepatan, alat cas di garasi, dan token listrik prabayar | apa adanya. Baterai disimpan di `car.fuel`. Mengecas lewat `refuel` dengan `from`: `spklu` (tambah `speed` dan `gems`), `home`, atau `dealer`. Token lewat `buyToken`, isi meterannya di `state.power`, dan nomor tokennya dari `tokenDigits`. Kata dan ikon bensin atau baterai dipilih di `energy.tsx`. Nama bagian yang diservis selalu diambil dari `careFor(mobil)`: mobil listrik memakai cek baterai, cek pendingin, kampas rem, dan saringan kabin, tetapi id-nya tetap `oil`, `plugs`, `brakes`, `filter` |
| `catalog.ts` (bagian `ev-`) | balapan mobil listrik terpisah dari mobil bensin, di semua balapan | apa adanya. Setiap balapan punya kembaran listrik dengan id berawalan `ev-`. Daftarnya dari `spotsFor`, `rivalsFor`, `bettorsFor`, `leaguesFor`, `cupsFor`, `stripsFor`, `tracksFor`, `ovalsFor`, dan `tablesFor`, semuanya dengan `true` untuk listrik. Id cerita, tantangan, lawan teman, dan bos dibuat lewat `raceId(id, listrik)`. Mesin menolak mobil yang salah kelas dengan kesalahan `kind`. Sakelar dan layar kosongnya di `race-kind.tsx` |
| `ambulance.ts` | sewa ambulans dari rumah sakit: enam mobil dari Colt L300 sampai Alphard 2026, 2 sampai 5 pesanan, pangkat | apa adanya. Pesanannya `aidOrders(state.aid)`, hitungan untungnya `aidOffer`, titik merahnya `aidCalls`. Aksinya `buyAmbulance`, `rentAmbulance`, `collectAmbulances`, `upgradeAmbulance`, `passAid`. Gambarnya jadi di `public/ambulance/cars.webp` (enam baris, dua sudut) dan `yard.webp`, letaknya di `src/components/ui/ambulance-sheet.json` |
| `travel.ts` | usaha travel Jakarta-Bandung: kalender hari biasa, akhir pekan, dan libur, promo acak, penumpang yang menunggu, mobil, pangkat | apa adanya. Hari dan promo dari `calendar(seed, now)`, tawaran berangkat dari `offerOf`, titik merahnya `travelCalls`. Aksinya `departVan`, `collectVans`, `buyVan`, `upgradeVan`. Hari memakai jam Jakarta (WIB). Daftar libur (`moving`, termasuk Nyepi dan Waisak) sampai 2036; 2027 sesuai SKB, sesudahnya perkiraan. Gambar mobil dan jalannya di `public/travel/*.webp`, letaknya di `src/components/ui/travel-sheet.json` |
| `taxi.ts` | taxi online: kota, order dan penumpang, lampu merah, mobil lain, penunjuk jalan, rating, tarif, pangkat | apa adanya. `step` dijalankan 60 kali sedetik, setiap perubahan tombol dicatat lewat `press` dari `school.ts`, lalu daftarnya dikirim ke `finishTaxi`. Jalannya dari `routeTo` dan `wayOf`. Kota 3D-nya di `scripts/taxi/live.js` (three.js); tanpa kartu grafis kota yang sama digambar di kanvas biasa oleh `scripts/taxi/soft.js`, juga 3D; letak gedungnya di `scripts/taxi/plan.js`. Tombolnya harus menerima dua jari sekaligus |
| `school.ts` | sekolah mengemudi: 12 pelajaran, gerak mobil, kesalahan dan nilai, 3 SIM, dan instruktur otomatis | apa adanya. `step` dijalankan 60 kali sedetik, setiap perubahan tombol dicatat lewat `press`, lalu daftarnya dikirim ke `finishLesson`. Contoh dari instruktur memakai `instructor`. Lapangan 3D-nya di `scripts/school/live.js` (three.js); tanpa kartu grafis lapangan yang sama digambar di kanvas biasa oleh `scripts/school/soft.js`, juga 3D, dengan alat gambar di `scripts/cars/pen.js` dan mobil gembul dari `scripts/cars/shell.js`; letak pohon, ban, dan temboknya di `scripts/school/plan.js`. Tombolnya harus menerima dua jari sekaligus |
| `dyno.ts` | uji tenaga (dyno): bentuk tenaga setiap mesin, tarikan gas, bintang, dan hadiahnya | apa adanya. `pullStep` dijalankan 60 kali sedetik selama gas ditahan, lalu jumlah langkahnya dikirim ke `finishDyno`. Grafiknya bisa ditiru dengan `react-native-svg` dari `hpAt` dan `nmAt`. Bengkel 3D-nya di `scripts/dyno/live.js` (three.js); tanpa 3D pakai gambar mobil biasa |
| `strip.ts` | drag jarak 500 m sampai 2 km | apa adanya. `step` dijalankan 60 kali sedetik, dan setiap tekanan dicatat sebagai pasangan `[tick, tombol]` untuk `finishStrip`. Lintasan 3D-nya di `scripts/strip/live.js` (three.js); tanpa 3D pakai gambar mobil dari samping seperti balapan biasa |
| `scripts/cars/roll.js` | putaran roda di balapan | apa adanya: `seen` untuk kecepatan putar, `blur` untuk kaburnya jari-jari. Letak roda di gambar ada di `src/components/ui/car-wheels.json`, dan gambar rodanya di `{mobil}-rims.webp`, `rims.webp`, dan `tires.webp` |
| `scripts/city/plan.js` | letak semua blok kota di Peta kunjungan | salin angkanya. `blocks` dan `evBlocks` berisi titik tengah blok dalam petak, `lots` enam lahan usaha, `VIEW` bagian yang harus selalu terlihat, `PICTURE` luas gambar `public/city/town.webp`, dan `CUT` ukuran satu kotak di `lots.webp` (4 x 2: travel, taxi, derek, rumah sakit, truk, lalu tiga tahap proyek) |
| `tow.ts` | mobil derek | apa adanya. Peta jalannya dihitung dari `seed`, layar hanya menggambar. Truknya gambar 3D di `public/tow/*.webp` |
| `rent.ts` | sewa mobil | apa adanya. Mobil yang disewa adalah `trip` biasa dengan tambahan `rent` |
| `daytime.ts` | siang dan malam di garasi | ganti `localStorage` saja. Memakai jam setempat di HP, dan pilihannya disimpan terpisah dari simpanan game |
| `screen.ts` | layar penuh dan putar | tidak perlu, Android yang mengurus |

### Buat ulang tampilannya

Semua file `.tsx` di `app/src/components` menjadi komponen native. Jangan mengarang tampilan baru: jalankan versi web dan tiru.

Hampir setiap layar punya nomor (S01 sampai S92) di komentar di atas komponennya, misalnya `/** S46.`. Daftarnya ada di `.claude/skills/garasi-gembul-apk/references/layar.md`. Untuk mendapat gambar acuan semua layar di ukuran HP dan desktop:

```bash
cd app && npm install && npm run build
npm start                                             # terminal pertama
npm run e2e -- http://localhost:3000 /tmp/layar       # terminal kedua, perlu Playwright
```

File yang berakhiran `-phone.png` adalah acuan untuk APK. Gambar di `replica/clone-screens` sudah lama dan tidak lengkap.

---

## Susunan proyek

```
apk/
  app.json            nama, ikon, id paket, orientasi
  metro.config.js     menghubungkan ke folder app
  index.ts
  src/
    platform/         api, bahasa, suara, gambar, lagu versi Android
    ui/               tombol, jendela, mobil, ikon
    screens/          satu file per layar
    assets.ts         daftar gambar, dibuat oleh skrip
    tokens.ts         warna, dibuat oleh skrip
  scripts/
```

- Nama app: `Garasi Gembul`
- Id paket: `com.nadhirtown.garasigembul`. Tidak bisa diganti setelah game dirilis di Play Store, jadi pastikan ke pemilik sebelum rilis.
- `versionName` mengikuti versi teratas di `app/src/game/versions.ts`. `versionCode` naik setiap APK baru.
- `orientation`: `default`, supaya bisa tegak dan miring.
- Ikon: `app/public/icon.png`.

Semua file di atas sudah ada di `.claude/skills/garasi-gembul-apk/template`. Inti `metro.config.js`-nya:

```js
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);
const game = path.resolve(__dirname, "../app");

config.watchFolders = [...(config.watchFolders ?? []), path.join(game, "src"), path.join(game, "public")];
config.resolver.nodeModulesPaths = [path.join(__dirname, "node_modules")];
// import { run } from "@game/engine"
config.resolver.resolveRequest = (context, name, platform) =>
  context.resolveRequest(context, name.startsWith("@game/") ? path.join(game, "src/game", name.slice(6)) : name, platform);

module.exports = config;
```

Tambahkan juga `"@game/*": ["../app/src/game/*"]` pada `paths` di `apk/tsconfig.json`, dan nyalakan `allowImportingTsExtensions` karena file aturan saling mengimpor dengan akhiran `.ts`. File di `app` yang mengimpor `react` jangan dipakai dari `apk`, karena bisa memuat dua salinan React.

---

## Bagian yang paling mudah salah

1. **Uang dan hadiah hanya berubah di `engine.ts`.** Layar tidak menghitung sendiri. Semua lewat `run(state, action, input, now)`.
2. **Bentuk simpanan tidak boleh berubah.** Pemain memindahkan progres dari web ke APK dengan **Cadangkan** di web, lalu **Pulihkan** di APK. Pakai `makeBackup` dan `readBackup` dari `save.ts`, dan jangan mengganti `id` di katalog.
3. **Waktu balapan.** `judge()` menerima waktu dalam milidetik sejak layar start tampil. Catat saat jari menyentuh (`onPressIn`), bukan saat dilepas, dan pakai jam yang sama untuk lampu, jarum, dan pedal. Jeda sedikit saja membuat balapan terasa tidak adil.
4. **Menggambar mobil.** Satu mobil adalah tumpukan lapisan dari `carLayers()`. Cat memakai mode campur `multiply` atau `hard-light` yang dipotong mengikuti bentuk gambarnya. Skia punya keduanya. Bandingkan ke-43 mobil dengan versi web, berdampingan. Gambar mobil baru (v2.11): bentuk dan nama lembarnya sama, tetapi lembar `show`, `turn`, dan `rims` sekarang 1,5 kali lebih tajam (960 × 840 per foto). Ukuran di `carLayers()` tetap dihitung dalam 640 × 560, jadi selalu gambar lembarnya selebar `size`, jangan selebar pikselnya. Template APK sudah begitu.
5. **Memori.** Satu lembar gambar mobil besar kalau dibuka penuh. Muat hanya yang terlihat, dan pakai ukuran kecil di daftar.
6. **Gambar di Metro** harus didaftarkan dengan `require` yang tetap. Buat `assets.ts` dengan skrip, jangan ditulis tangan.
7. **Mobil 3D dan mesin rakitan.** Mesin di meja rakit (`app/scripts/bench/parts.js` dan `live.js`) hanya memakai bentuk dan bahan `three`, tanpa canvas untuk tekstur, jadi lebih mudah dipindah ke `expo-gl` daripada mobilnya. Mulailah dari situ. Tanpa 3D, pakai `public/bench/engines.webp`. Model mobilnya dibuat kode di `app/scripts/cars` (`live.js`, `build.js`, `models.js`, `panels.js`) dan memakai canvas browser untuk detail serta shader khusus. Canvas tidak ada di React Native, jadi buat teksturnya lebih dulu di komputer. Kalau 3D gagal di sebuah HP, tampilkan gambar biasa.
8. **Livery.** `livery-paint.ts`, `livery-art.ts`, dan `livery-net.ts` menggambar di canvas 2D. Pindahkan perintahnya ke Skia, dan simpan hasilnya supaya tidak digambar ulang terus.
9. **Efek mengilap** (kelas `gloss-*` di `app/src/styles/globals.css`) adalah ciri game ini. Buat sebagai satu komponen dasar yang dipakai semua tombol.
10. **Waktu tetap berjalan saat app ditutup.** Peti emas, pekerjaan, dan bensin dihitung dari jam, bukan dari penghitung mundur yang harus terus menyala.

---

## Urutan pengerjaan

Setiap tahap menghasilkan APK yang bisa dipasang. Selesaikan dan tunjukkan hasilnya sebelum lanjut.

1. **Pondasi.** Proyek, layar pembuka, nama pemain, simpanan, garasi dengan satu mobil yang bisa digeser dan diperbesar, bilah atas dan menu bawah.
2. **Inti permainan.** Pekerjaan bengkel, toko mobil, cat, part, mesin, livery bawaan, lapak khusus (`bays.ts`), Tata garasi, misi harian dan mingguan sampai 15 baris (`tasks.ts`, `quest.ts`), siang dan malam (`daytime.ts`), bonus harian, tutorial.
3. **Balapan.** Semua jenis balapan, speedometer, suara mesin, hitungan "one, two, three, go", XP.
4. **Fitur lain.** Peta kunjungan dengan gambar kota 3D yang sudah jadi (`public/city/`), mode cerita, petualangan dengan rintangan dan tokonya, acara, pasar mobil dan sewa mobil (`rent.ts`), mobil derek (`tow.ts`), rakit mesin (`bench.ts`), pesta Tahun Baru (`party.ts`), drag jarak (`strip.ts`), uji tenaga (`dyno.ts`), sekolah mengemudi (`school.ts`), taxi online (`taxi.ts`), usaha travel (`travel.ts`), sewa ambulans (`ambulance.ts`), sewa truk (`trucks.ts`), Garasi Angkot dengan 19 angkot bensin dan listrik (`angkot.ts`), Terminal Bus dengan 50 bus bensin, 40 bus listrik, dan telolet (`bus.ts`), cuci mobil 3D dengan 10 tempat (`carwash.ts`), asuransi mobil (`insure.ts`), garasi usaha (`works.ts`), Distrik EV dengan 36 dealer (`ev.ts`), baterai mobil listrik dengan SPKLU, alat cas, token listrik, dan servis baterai serta pendingin (`charge.ts`), balapan mobil listrik terpisah dari mobil bensin di semua balapan (id berawalan `ev-`), lahan usaha (`land.ts`), Mystery Box, gacha, peti emas, tetangga, avatar, foto garasi dan album foto, paspor petualangan, kota usaha, sponsor, bioskop drive-in, kuis mobil, kado untuk tetangga, halaman statistik dan rekor, tamu istimewa, garasi impian tetangga, toko oleh-oleh dan stiker, galeri mobil dan hadiah koleksi, main ganti ban, dealer Ferrari, tempat rongsokan, lelang, kopdar, kotak surat, profil dan VIP, lantai 2.
5. **Koleksi 3D dan milik pemain.** My Own Cars 3D, livery dari galeri, lagu MP3, Cadangkan dan Pulihkan, kirim garasi ke teman, balapan lawan teman di dalam game, balapan drift, dan balapan oval dengan pit stop.
6. **Rasa Android.** Getar halus saat menekan tombol dan oper gigi, serta notifikasi saat peti emas siap atau pekerjaan selesai. Minta izin dulu, sediakan tombol mati di Atur, dan jadwalkan di HP tanpa server.

Setelah setiap tahap, cocokkan dengan `replica/features.csv` dan sebutkan apa yang belum ada.

---

**Cuci mobil (v2.13).** Semua aturannya di `carwash.ts`: antrean `queueOf(state.carwash, now)` dihitung dari jam dan `seed`, harga dan biaya `quote(washes, model, paket, pekerja)`, tempat yang masih bisa dipakai `roomFor`, mobil yang selesai `washed`, tagihan `billOf`, dan titik merah `washCalls`. Aksinya `startWash` (daftar pelanggan dan pekerja per mobil), `collectWash`, dan `payWashBill` (dengan `meter` yang dilihat pemain, supaya klik ganda membayar sekali). Tempatnya 3D: bentuknya di `app/scripts/carwash/parts.js` (`station`, `worker`, `roller`), gerak busa, air, sikat, dan pekerjanya di `live.js`. Untuk HP yang lambat ada foto `public/carwash/station.webp`, dan letak kesepuluh tempatnya di `src/components/ui/carwash-sheet.json`, supaya gambar mobil `front` berdiri tepat di atasnya.

**Layanan dealer (v2.14).** Aturannya di `dealership.ts` dan tidak menyimpan apa pun: `dealers` (tarif `rate`, nilai tukar `own` dan `other`), `promoOf(id, now)`, `serviceBill(dealer, mobil, bagian, now)`, `tradeIn(...)`, dan `stockOf(id, now)`. Aksinya `dealerService` (dengan `total` yang dilihat pemain) dan `dealerTrade` (dengan `pay`). `cat.care` sekarang berisi 7 bagian, jadi simpanan lama harus diisi lewat `upgradeSave`. Test drive ada di `testdrive.ts` (60 langkah per detik, jalan lingkar `TRACK`), gratis dan tidak lewat mesin game. Bentuk 3D-nya di `app/scripts/dealer/parts.js` (`site`, `arms`, `mechanic`, `wrench`), kameranya di `views.js`, geraknya di `live.js`. Permintaan pemilik: mobil di bay servis dan di test drive harus model 3D asli dari mobil yang dicoba, dan kualitas grafiknya tidak boleh turun sendiri di HP lambat.

**Pameran mobil tahunan (v2.15).** Aturannya di `fair.ts`: tanggal di `FAIR` (mulai 26 Desember, 31 hari), 59 `booths`, `lineupOf`, `offerOf` (perang harga), `dealOf`, `fairSwap`, `nextGift`, `guestsOf`, dan `wage`. Semuanya dihitung dari tanggal, jadi yang disimpan hanya `state.fair` (kru) dan `car.promo` (persen potongan, dipakai saat mobil dijual lagi). Aksinya `fairBuy` dan `fairTrade` (dengan harga yang dilihat pemain), `fairJoin`, `fairShift`, dan `fairPay`. Masuknya pakai tiket harian (`fairTicket`, harga dari `ticketPrice`: 150 koin di hari biasa, 500 di akhir pekan); tanpa tiket hari itu aksi lain ditolak, kecuali `fairPay` untuk shift yang sudah dimulai. Hadiahnya 12 stiker `merch` di `stickers.ts`, bukan bagian dari toko. Daftar periksa: gedung di peta (`app/scripts/city/fair.js`), aula 3D dengan 49 booth, kru, dan pengunjung (`app/scripts/fair/parts.js`, kamera di `views.js`, gerak di `live.js`), mobil asli yang tajam di booth yang dilihat, dan bentuk ringan (`shell.js`) untuk booth yang jauh. Test drive memakai jalan yang sama dengan dealer, dengan gedung pameran di tengahnya (`site` dengan id `fair`).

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

**Pelek dan ban (v2.12).** Pelek ada di tiga daftar: `rims`, `moreRims`, dan `gemRims` (`allRims` untuk semuanya). Yang punya `gems` hanya boleh dibayar dengan gems lewat `fitRim`. Ban dipisah: `parts` berisi ban bensin, `evTires` ban mobil listrik, dan `suits(model, part)` menentukan cocok atau tidak. Hemat baterainya dihitung di `rolled` (`engine.ts`) dan sisanya disimpan di `car.eased`. Gambar pelek baru satu lembar untuk semua mobil (`rim-<id>.webp`), ditarik ke ukuran roda lewat `car-rims.json` (`moldLayers` di `car-layers.ts`): lebar dan tingginya punya skala sendiri.

<!-- fitur:awal -->
<!-- Dibuat oleh .claude/skills/garasi-gembul-apk/scripts/fitur.mjs. Jangan diedit, ubah skripnya lalu jalankan lagi. -->

## Daftar lengkap semua fitur

Semua 104 fitur sampai v2.29. **Aturan** ada di `app/src/game`, **Layar** di `app/src/components/game`. Di APK, semuanya sudah ikut karena aturan dan layarnya dipakai langsung dari `app`. Yang sudah dilihat di HP sungguhan hanya sebagian, lihat `apk/CATATAN.md`.

**Yang hanya ada di APK:** layar pembuka dengan progres, masuk dan daftar akun lokal, ekspor dan impor akun ke file (`apk/src/platform/akun.ts`), lima menu bernama di garasi (`tool-menu.tsx`: Hadiah, Main, Mobil, Kota, Garasi), dan gerak balapan yang disambung di layar (`apk/src/web/mulus.tsx`).

 Rincian setiap versi dari v1.0 ada di `.claude/skills/garasi-gembul-apk/references/fitur.md`.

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

## Membangun APK

Perlu Node.js 22.13 atau lebih baru, JDK 17, dan Android SDK. Versi tepatnya dan jebakannya ada di `.claude/skills/garasi-gembul-apk/references/membangun.md`.

```bash
cd apk
npm install
npx expo prebuild --platform android --clean
cd android
./gradlew :app:assembleRelease \
  -Pandroid.injected.signing.store.file="$KEYSTORE" \
  -Pandroid.injected.signing.store.password="$KEYSTORE_PASSWORD" \
  -Pandroid.injected.signing.key.alias="$KEY_ALIAS" \
  -Pandroid.injected.signing.key.password="$KEY_PASSWORD"
```

Hasilnya ada di `apk/android/app/build/outputs/apk/release/`. Folder `apk/android` dibuat otomatis, jadi masukkan ke `.gitignore`, begitu juga `node_modules` dan `.expo`.

**Kunci tanda tangan**
- Buat sekali dengan `keytool`, dan pakai sejak APK pertama yang diberikan ke pemilik.
- **Repo ini terbuka untuk umum. Jangan pernah commit file `.jks`, `.keystore`, atau kata sandinya.** Simpan di GitHub Secrets dan minta pemilik menyimpan salinannya.

**Kalau tidak ada Android SDK**, pakai workflow GitHub Actions `.claude/skills/garasi-gembul-apk/apk.yml`. Pemilik tinggal mengunduhnya dari tab **Actions**.

APK dipakai untuk dipasang langsung. Play Store meminta AAB: ganti `assembleRelease` dengan `bundleRelease`.

---

## Baru boleh disebut selesai kalau

- [ ] `npm test` di `app` lulus, dan `npx tsc --noEmit` di `apk` bersih
- [ ] APK rilis terpasang dan terbuka di HP atau emulator dalam **mode pesawat**
- [ ] Tidak ada WebView. Pencarian ini kosong:
  `grep -rniE "webview|use dom|capacitor|cordova" apk/package.json apk/src`
- [ ] Saat game terbuka, `adb shell uiautomator dump /dev/tty` tidak memuat `android.webkit.WebView`
- [ ] Progres tetap ada setelah app ditutup paksa, HP dinyalakan ulang, dan APK diperbarui
- [ ] File cadangan dari versi web bisa dipulihkan, dan isinya sama
- [ ] Balapan diuji di HP sungguhan: pedal langsung bereaksi, suara tidak terlambat
- [ ] Tegak dan miring sama-sama rapi, termasuk di layar kecil 360×640
- [ ] Semua teks tampil benar dalam bahasa Indonesia dan Inggris
- [ ] Gambar layar dibandingkan berdampingan dengan versi web

Kalau hanya diuji di emulator atau belum diuji sama sekali, katakan itu ke pemilik.

## Sebelum dirilis ke umum

Nama dan desain mobil milik pabrikan masing-masing. Izin merek perlu diurus sebelum game masuk Play Store atau dibagikan ke umum.
