# Menggambar: mobil, garasi, warna, 3D

## Mobil (sudah ada di template)

Pelek dari tabel `scripts/cars/rims.js` (v2.12) tidak punya gambar per mobil: `moldLayers` mengambil dua potong, roda belakang dan depan, dari satu lembar `rim-<id>.webp`, dengan skala lebar dan tinggi yang berbeda.

Satu mobil adalah tumpukan lapisan dari `carLayers(look, view)` di `app/src/components/ui/car-layers.ts`. Setiap lapisan dipotong dari satu lembar WebP di `app/public/cars`. Letaknya selalu dihitung dalam 640 × 560. Sejak v2.11 lembar `show`, `turn`, dan `rims` 1,5 kali lebih tajam dari hitungan itu, jadi gambar setiap lembar selebar `size` (template sudah benar), atau kalikan letaknya dengan `lebar gambar / size[0]` kalau memotong piksel sendiri seperti di `livery-paint.ts` dan `wheel-art.ts`.

- `template/src/ui/car-drawing.tsx` menggambar tumpukan itu dengan Skia. Terbukti benar untuk cat, pelek, ban, kit bodi, kaca film, neon, lampu, dan suspensi.
- `template/src/ui/car.tsx` memuat lembarnya di HP dan menyimpan 24 lembar terakhir.
- Empat sudut: `show` (toko, cat), `front` dan `rear` (garasi), `side` (balapan). Dua sudut lain didapat dengan `flip`. Tabel arah ada di `facing` pada `game/scene.tsx`.

Lihat hasilnya **tanpa HP**, langsung di komputer:

```bash
cd apk && node scripts/gambar.mjs /tmp/mobil.png toyota-ae86 '#e02d2d' show star '{"body":"race","lights":"neonteal","glass":"gold"}'
```

Urutannya: `arches` (naik), `ground` (diam), `body` (naik), pelat nomor, `over` (naik). "Naik" berarti digeser ke atas `lift` persen dari tinggi gambar.

| Campuran di web | Di Skia |
|---|---|
| `multiply` (cat) | `BlendColor` mode `modulate`. Potongan bentuknya ikut dengan sendirinya |
| `flat` (neon) | `BlendColor` mode `srcIn` |
| `hard-light` (kaca film) | `Group layer`: warna, lalu gambar `hardLight`, lalu gambar `dstIn`. Kotak warnanya 1 piksel lebih kecil, kalau tidak ada garis tipis di tepinya |

**Belum ada di template**, pindahkan dari file web ini:

| Bagian | File web | Catatan |
|---|---|---|
| Pelat nomor | `ui/plate-art.ts` | 12 gaya, digambar di kanvas 450 × 140, lalu diletakkan dengan `plateMatrix()`. Garis hurufnya butuh font Lilita One |
| Livery | `ui/livery-paint.ts`, `livery-art.ts`, `livery-net.ts` | Lima panel digambar di satu lembar, lalu peta bodi (`<mobil>-skin.webp`) menunjuk titik panel untuk setiap piksel. Cocok untuk satu `RuntimeEffect` Skia, tidak perlu mengolah piksel satu per satu. Simpan hasilnya |
| Debu dan lumpur | `ui/dirt-art.ts` | Bercaknya memakai `random(77)`, jadi selalu sama |

`game/photo.ts` menggambar seluruh garasi dan mobil di satu kanvas. Itu contoh terdekat dengan Skia, baca lebih dulu daripada `car-sprite.tsx` yang memakai CSS.

Jangan memakai `sheet-bitmap.ts`, `car-sprite.tsx`, `livery-paint.ts`, `plate-art.ts`, atau `dirt-art.ts` langsung dari `apk`: semuanya butuh `document`. `car-layers.ts`, `car-look.ts`, `format.ts`, dan file `.json` aman.

## Memori

Satu lembar `-turn` berukuran 1920 × 1680, sekitar 13 MB saat terbuka. Muat hanya lembar yang terlihat (`sheetsOf`), dan jangan membuka semua mobil di daftar panjang sekaligus: pakai `FlatList`. Untuk daftar mobil, gambar jadi ukuran kecil sekali saja lalu simpan sebagai gambar.

## Garasi

- `game/iso.ts` dipakai langsung: petak 64 × 32, `RISE` 39 piksel per meter ke atas, `iso(x, y)`, dan `depthSort` untuk urutan gambar.
- `game/art.tsx` berisi semua barang sebagai daftar balok dan tabung (`box`, `can`). Datanya bisa disalin apa adanya, yang diganti hanya `Shape` (SVG) menjadi `Path` Skia.
- Warna sisi gelap memakai `color-mix(in srgb, …)`. Itu CSS, tidak dikenal Skia dan `react-native-svg`. Hitung sendiri: `shade(c, k)` = warna × (1 − k/100).
- Lantai, dinding, kota, pohon, dan salju ada di `art.tsx` (`Town`, `Land`, `Shell`, `Room`) dan `room-styles.tsx`. Cuaca ada di `weather.tsx`.
- Bagian yang jarang berubah (kota, lantai, dinding) direkam sekali sebagai `Picture` Skia. Yang bergerak digambar di atasnya.
- Geser, cubit, dan tekan: satu `Canvas` dengan `react-native-gesture-handler`. Cari benda yang ditekan dari urutan `depthSort`, dari depan ke belakang.
- Pembaca layar tidak melihat isi kanvas. Beri `View` transparan dengan `accessibilityLabel` di atas setiap benda yang bisa ditekan, seperti tombol di `scene.tsx`.

## Warna, huruf, kilap

- `src/tokens.ts` dibuat dari `replica/design/tokens.json`. Pemilik melarang warnanya diubah.
- Kilap ada di `app/src/styles/globals.css`: `gloss-cta`, `gloss-blue`, `gloss-red`, `gloss-plain`. Polanya: putih transparan di atas, berhenti tajam di 46-47% tinggi, warna dasar di bawahnya, garis tepi, dan bayangan tebal tanpa blur. Buat satu komponen dasar, semua tombol memakainya.
- Huruf: Baloo 2 untuk teks, Lilita One untuk papan nama dan angka besar. Bobot huruf di Android dipilih lewat nama font (`Baloo2_700Bold`), bukan `fontWeight`.
- Warna yang ditulis `rgb(0 0 0 / .5)` di kode web tidak selalu dikenal. Ubah ke `rgba(0,0,0,0.5)`.

## Mobil 3D

Modelnya dibuat kode di `app/scripts/cars` (`live.js`, `build.js`, `models.js`, `panels.js`) dengan `three`, dan ditampilkan `ui/car-3d.tsx`. Belum dicoba di Android. Teksturnya digambar di canvas browser, jadi buat dulu di komputer menjadi file gambar. Sediakan gambar biasa kalau 3D gagal di sebuah HP. Kerjakan terakhir.

127 kendaraan usaha (travel, ambulans, truk, angkot, bus, derek) dibangun `makeWork` di `app/scripts/works/models.js`, dari `parts.js` di `app/scripts/{travel,ambulance,trucks,angkot,bus,tow}`, lalu ditampilkan lewat `viewer.work` di `live.js`. Di galeri, yang belum pernah dimiliki berwarna abu-abu penuh (`grey` di `ui/car-3d.tsx`); mobil pribadi yang terkunci tetap pucat (`pale`).
