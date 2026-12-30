# Menambah atau memperbaiki mobil

Satu mobil disentuh di empat file, lalu digambar menjadi 12 file gambar. Kerjakan berurutan, dan lihat hasilnya sebelum menggambar part-nya.

## 1. Kenali mobil aslinya

Tulis dulu tiga sampai lima ciri yang membuat orang langsung mengenalinya, misalnya bentuk lampu, gril, garis bodi, dan lampu belakang. Kalau pemilik memberi foto, foto itu acuannya. Ciri inilah yang digambar. Detail lain boleh disederhanakan.

## 2. Data di `src/game/catalog.ts`, daftar `cars`

```ts
{ id: "fiat-500-1957", name: "Fiat 500", year: 1957, class: "classic", rarity: "common", price: 2400, level: 3, power: 215, top: 95, tank: 8, paint: "#8fc9d9" },
```

- `id` memakai huruf kecil dan tanda hubung, dan tidak boleh diganti setelah dirilis.
- `class`: `street`, `classic`, `muscle`, atau `sport`.
- Urutan daftar harus dari harga termurah. Ada uji yang memeriksanya.
- Tambahkan juga suara mesinnya di `src/game/motors.ts` (jumlah silinder, putaran tertinggi, jenis mesin, turbo), sesuai mobil aslinya dan tidak sama dengan mobil lain.
- `rarity` adalah kategori mobil: `common`, `uncommon`, `rare`, `epic`, atau `legendary`. Urutannya mengikuti harga, dan uji otomatis menolak mobil mahal di kategori yang lebih rendah.
- `top` adalah kecepatan puncak mobil aslinya dalam km/h, untuk speedometer balapan. Setiap mobil harus punya angka `top` dan `tank` yang berbeda.
- Samakan `price`, `level`, dan `power` dengan tetangganya di daftar, supaya mobil mahal selalu lebih kuat.

## 3. Bentuk di `scripts/cars/models.js`, objek `real`

Isi ukuran mobil **asli** dalam meter. Fungsi `chubby()` yang membuatnya gembul, jadi jangan dipendekkan sendiri.

Yang diatur `chubby()` untuk semua mobil sekaligus:

- `kinds` memasukkan mobil ke jenisnya: `van`, `big` (SUV, pikap), `low` (sport), `small`, atau biasa kalau tidak ditulis. **Mobil baru harus dimasukkan ke jenis yang tepat.** `ways` berisi ukuran tiap jenis: `loft` tinggi kabin, `long` panjang, `wide` lebar, `wheel` besar roda, `crown` lengkung atap. Alphard hampir menyentuh tepi atas foto, jadi mobil yang ditinggikan harus dipendekkan juga.
- `plump` memendekkan mobil panjang lebih banyak, supaya sedan besar segembul mobil kecil.
- `crown` lengkung atap dan kap, `corner` serta `round` sudut yang membulat (dibatasi, supaya mobil kotak tetap kotak), `half` lebar bodi.
- `tire` tebal ban, `WHEEL` besar roda, `tuck` seberapa dalam roda masuk ke fender. Kalau roda menonjol keluar bodi, naikkan `tuck` atau jauhkan roda dari ujung bodi, jangan mengubah mobilnya.
- `LONG` dan `ROOM` membuat mobil pribadi dan mobil listrik lebih panjang dan proporsional (v2.11), sampai batas foto: panjang ditambah lebar paling banyak `ROOM` meter. Travel, ambulans, truk, dan angkot tidak ikut dipanjangkan karena tempatnya di gambar sudah pas.
- Setelah mengubahnya: `look` untuk semua mobil (kurang dari semenit), lihat semuanya, terutama kaca belakang mobil kotak (Jimny, Kombi, Kijang), rel atap, dan mobil rendah (Ferrari). Baru gambar ulang semuanya.
- Kaca belakang mobil kotak yang tinggal segaris diperbaiki dengan menggeser angka pertama `glass` sedikit ke depan.

- `length` panjang, `wheels` posisi roda belakang dan depan dari tengah, `half` setengah lebar.
- `top` garis atas bodi dari belakang (x negatif) ke depan, `cabin.roof` garis atap, `cabin.belt` tinggi garis kaca bawah.
- `glass` ujung belakang dan depan kaca samping, `pillars` posisi tiang di antaranya.
- `corner` dan `round` seberapa membulat, `flare` lebar fender, `sill` tinggi bagian bawah.
- `tall` dan `squash` untuk mengatur tinggi dan pendeknya hasil akhir kalau bentuknya belum pas.

  | Jenis | Contoh | `squash` | `tall` | `sill` |
  |---|---|---|---|---|
  | MPV rendah | `honda-mobilio-rs-2017` | 0,665 | 0,83 | 0,085 |
  | SUV | `toyota-fortuner-2026` | 0,59 | 0,92 | 0,24 |

  Kalau mobil terlihat terlalu tinggi, turunkan `tall`, naikkan `squash` supaya lebih panjang, dan turunkan `sill` supaya dekat ke jalan. Angka tinggi di `panels.js` tidak ikut mengecil, jadi kalikan ulang dengan perubahan `tall`-nya. Taruh di sebelah mobil sejenis dan SUV dengan `look.mjs` untuk membandingkan.
- `spoiler: 1` sayap biasa, `spoiler: 2` sayap melingkar seperti F40, `rails: 1` rel atap hitam, `rails: 2` rel perak, `bed` bak terbuka.
- `rim` memilih pelek bawaan (0 sampai 8: 5 jari-jari kawat, 6 lima jari kembar perak di atas hitam, 7 sama tapi hitam semua, 8 enam pasang jari), `panels` nama gambar mukanya di langkah 4.

Paling cepat: salin mobil yang bentuknya mirip. SUV dari Fortuner, hatchback dari Brio, sedan sport dari E30, mobil rendah dari Supra atau F40.

### Cat, kaca, lampu, dan pelek (v2.11)

Semuanya di shader `scripts/cars/build.js` dan berlaku untuk semua mobil sekaligus, juga untuk 3D langsung:

- `around` adalah lingkungan yang dipantulkan (langit, garis pohon, jalan), `coat` gelap terangnya cat, `gloss` kilap putihnya. Cat tetap abu-abu paling terang 1 dan kilap tetap lapisan putih, karena warna cat dikalikan belakangan.
- Garis di `panels.js` otomatis punya tepi terang dan gelap, lubang hitam di muka dan ekor otomatis berisi kawat, dan lampu otomatis cekung. Jadi gambar cukup bentuk datarnya.
- `swell` membuat moncong dan buritan tidak rata. Pelat nomor (`findPlates`) memakainya juga, jadi jangan menghitung letaknya sendiri.
- `bowl` memberi kedalaman pelek, `behind` cakram remnya. Jangan menambah kaliper, karena rodanya diputar sebagai gambar di balapan.
- `FINE` di `scene.js` adalah ketajaman lembar `show`, `turn`, dan `rims` (1,5 kali 640 × 560). Letak di `car-sheets.json` tetap dihitung dalam 640 × 560. Kode yang memotong piksel sendiri harus mengalikan dengan lebar gambar.
- Shader ini juga dipakai 3D langsung, jadi harus ringan. Pembacaan gambar (`texture2D`) dan `anisotropy` paling mahal: foto memakai `crisp.value = 2`, 3D langsung tidak. Ukur sebelum dan sesudah di browser tanpa kartu grafis. Kalau lebih lambat dari sebelumnya, tes browser gagal di layar 3D karena klik melewati batas waktu.
- Setelah mengubah `build.js`, jalankan juga: `node scripts/cars/ev-sheet.mjs`, `npm run travel`, `ambulance`, `trucks`, `angkot`, dan `works`, karena semuanya memakai cat, kaca, atau roda yang sama.

### Pelek dan ban (v2.12)

- Enam pelek lama tertulis di shader (`design`). Pelek baru cukup satu baris angka di `molds` (`scripts/cars/rims.js`: jumlah dan lebar jari-jari, putaran, belah, silang, cakram aero, baut, cahaya, warna), satu baris di `moreRims` atau `gemRims` (`catalog.ts`), lalu `node scripts/cars/render.mjs molds` (10 detik).
- Pelek dari tabel itu dipotret sekali untuk semua mobil (`rim-<id>.webp`) dan ditarik ke roda setiap mobil lewat `car-rims.json`. Setelah menambah mobil atau mengubah letak roda, jalankan `molds` lagi.
- Tambah pelek dan ban di akhir daftar `rims.js`, karena urutannya adalah nomor di shader dan di lembar gambar.
- Ban EV digambar di `tireDesign` (nomor 7 ke atas). `evstock` adalah ban bawaan semua mobil listrik dan tidak dijual. Mobil listrik difoto utuh, jadi ban EV tidak butuh lembar per mobil.

## 4. Muka dan ekor di `scripts/cars/panels.js`, objek `art`

Setiap mobil punya satu fungsi yang menggambar di pita keliling bodi: `u = 0` di tengah moncong, berputar lewat sisi, sampai tengah buritan. Kiri dan kanan dicerminkan otomatis, jadi cukup gambar satu sisi.

- `T` tinggi moncong, `D` tinggi buritan, `front` dan `back` posisi roda.
- `flanks` pintu, gagang, dan lengkung roda. `low` adalah tinggi pinggiran hitam di bawah pintu; isi `0.1` kalau bagian bawahnya sewarna bodi. `crease` lekukan bodi. `side` untuk menggambar memakai posisi x mobil.
- `headDisc`, `headBox`, `headShape` lampu depan. `brakeBox`, `brakeDisc` lampu belakang. Pakai fungsi ini supaya lampunya ikut menyala untuk xenon, LED, dan yang lain.
- `tail(() => { ... })` semua yang di belakang. `plate(y)` pelat nomor. `bars` garis-garis gril.

- `hood(() => { ... })` menggambar di kap dilihat dari atas: angka pertama meter ke belakang dari hidung, angka kedua meter dari tengah. Pakai ini untuk lampu, lubang, atau penutup di atas kap, karena gambar pita di sana melebar jadi garis.

Tanpa logo dan tanpa tulisan. Baca satu fungsi yang sudah ada sebelum menulis yang baru, misalnya `fiat` untuk lampu bulat atau `fortuner` untuk lampu tajam.

## 5. Gambar dan lihat

Perlu Playwright dengan Chromium. Dari folder `app`:

```bash
npm run cars -- base toyota-avanza-2012
node ../.claude/skills/garasi-gembul/scripts/look.mjs avanza.png toyota-avanza-2012
```

Kata pertama setelah `--` adalah jenis gambar: `base`, `rims`, atau `parts`. Untuk mencoba bentuk, pakai `look`: hanya foto mobilnya, jauh lebih cepat. Setelah pas, jalankan `base`. Jangan langsung menulis nama mobil di situ, karena namanya akan dianggap jenis dan semua mobil ikut digambar ulang.

`look.mjs` membuat satu gambar berisi empat sudut tiap mobil. Tambahkan warna dengan `id=#rrggbb`, atau beberapa mobil sekaligus untuk membandingkan. Simpan hasilnya di luar repo atau hapus setelah dilihat.

Buka gambarnya dan periksa: ciri dari langkah 1 terlihat, lampu tidak terpotong lengkung roda, gril tidak miring, dan ukurannya wajar di sebelah mobil lain. Ulangi langkah 3 sampai 5 sampai pas. Biasanya perlu dua atau tiga putaran.

## 6. Gambar pelek, ban, dan part

```bash
npm run cars -- rims toyota-avanza-2012
npm run cars -- parts toyota-avanza-2012
```

Untuk satu mobil, ketiga jenis gambar butuh sekitar satu menit. Setelah itu harus ada 9 file `public/cars/<id>-*.webp`: `show`, `turn`, `skin`, `net`, `rims`, `body-a`, `body-b`, `lights`, dan `tires`. Beberapa part berbagi satu lembar, dan letaknya ditulis otomatis ke `src/components/ui/car-sheets.json`. `skin` bukan foto, melainkan peta bodi untuk livery; ukurannya ditulis ke `car-skins.json`. `net` adalah pola untuk menggambar livery, dengan letak roda, kaca, dan kap di `car-nets.json`. Jenis `base` juga membuat ulang pola universal `net.webp` dari semua mobil (`npm run cars -- nets` hanya polanya, sekitar 40 detik). Jangan mengubah file-file itu dengan tangan, tapi ikutkan di commit. `npm test` memeriksa kelengkapannya.

Kalau menambah desain pelek atau ban baru, urutannya di `src/components/ui/car-look.ts` harus sama dengan di `scripts/cars/scene.js`. Bodi, lampu, dan ban baru juga ditulis di `shelves` (di `scene.js`) supaya punya lembar. Lalu semua mobil digambar ulang, sekitar 8 menit.

## 7. Cerita mobil dan tampilan 3D

Isi satu entri di `src/game/car-facts.ts`: asal merek, mesin, letak mesin, penggerak, dan satu cerita pendek dalam dua bahasa. Tulis hanya fakta yang yakin benar. `npm test` gagal kalau entrinya belum ada. Lalu beli mobilnya di game, buka **Koleksi**, dan putar sekali penuh, karena bagian belakang dan samping kirinya hanya terlihat di sana.

## 8. Sesuaikan uji

`e2e/play.mjs` dan `e2e/more.mjs` menghitung mobil di toko, `e2e/people.mjs` menghitung mobil di galeri dan setiap kategori. Naikkan angkanya, lalu jalankan semua pemeriksaan di `SKILL.md`.

## Mobil dealer Ferrari

Mobil yang hanya dijual dealer masuk ke `dealerCars` di `catalog.ts`, lalu ke `pairs` di `src/game/dealer.ts`. Setiap tempat di showroom punya dua mobil yang bergantian, dari yang termurah ke termahal. Susunan minggu tertentu dihitung dari tanggal, jadi mengubah `pairs` atau `coats` juga mengubah susunan minggu ini.

## Mobil khusus acara gacha

Mobil yang hanya keluar dari gacha masuk ke `eventCars` di `catalog.ts`, bukan `cars`, supaya toko, pasar, dan jalur cerita tidak berubah. Peluangnya ditulis di `src/game/gacha.ts`: totalnya harus 100%, mobil yang lebih mahal harus lebih kecil peluangnya, dan harga tarikan harus sedikit di atas nilai jual rata-ratanya. Uji di `engine.test.ts` menghitung semuanya.

Bentuk tambahan di `models.js`: `lip` (`roof`, `deck`, `tail`) untuk spoiler kecil, dan `hood` (`bulge`, `scoop`, `blower`) untuk kap. Gambar lampu jangan melewati tepi atas hidung atau ekor, karena akan melebar jadi garis di seluruh bodi.

Untuk mobil keluarga modern (contoh: `honda-cr-v-2026` dan `toyota-alphard-2026`):

- `neat: 1` menjaga gambar lampu tidak menetes ke kap dan pintu belakang. Pakai untuk mobil yang lampunya sampai ke sudut.
- `tower: [tinggi bawah, tinggi atas, lebar]` lampu rem tegak di samping kaca belakang, dalam meter.
- `fin: 1` antena kecil di atap, `mirrors: 1` spion hitam.
- `windows({ frame, panes, trims })` di `panels.js` menggambar bingkai, kaca, dan garis krom samping dengan titik-titik sendiri. Pasang sebagai `panels.<nama>.drawCabin`.

## Yang ikut berubah kalau mobil toko bertambah

- **Cerita:** masukkan id mobil baru ke `later` di `src/game/story.ts`. Kalau tidak, lawan di jalur cerita berubah untuk pemain yang sedang di tengah jalan, dan ujinya gagal.
- **Kategori:** jumlah mobil toko di kategori yang lebih tinggi tidak boleh lebih banyak dari kategori di bawahnya.
- **Lelang dan rongsokan:** `strides` di `auction.ts` tidak boleh membagi habis panjang raknya, atau ada mobil yang tidak pernah muncul.
- **Tangki:** angka 8 sampai 50 sudah terpakai semua, jadi berikutnya 51.
- **Koleksi:** `src/game/sets.ts`, dan tandanya di `set-badge.tsx`.
