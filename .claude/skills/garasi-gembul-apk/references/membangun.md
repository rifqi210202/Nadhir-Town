# Membangun APK

## Yang dibutuhkan

| Alat | Versi | Catatan |
|---|---|---|
| Node.js | 22.13 ke atas | |
| JDK | **17** | Dengan JDK 21 saja, build berhenti: "Cannot find a Java installation … languageVersion=17". `apt-get install openjdk-17-jdk-headless` |
| Android platform | `platforms;android-37.0` | bukan `android-37` |
| Build tools | `build-tools;37.0.0` | |
| NDK | `ndk;27.1.12297006` | sekitar 1,9 GB |
| CMake | `cmake;3.22.1` | |
| Paket npm | lihat `template/package.json` | Expo 58.1.5, React Native 0.88.2, React 19.3.0 |

Pasang SDK di mesin kosong (perlu sekitar 10 GB untuk SDK, paket, dan hasil build):

```bash
export ANDROID_HOME=$HOME/android-sdk
mkdir -p $ANDROID_HOME/cmdline-tools && cd $ANDROID_HOME/cmdline-tools
curl -LO https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip && unzip -q commandlinetools-linux-*.zip && mv cmdline-tools latest
latest/bin/sdkmanager "platform-tools" "platforms;android-37.0" "build-tools;37.0.0" "ndk;27.1.12297006" "cmake;3.22.1"
```

## Perintah

```bash
cd apk
npm install                                   # juga menulis src/assets.ts dan src/tokens.ts
npm run typecheck
npx expo prebuild --platform android --clean --no-install
cd android
NODE_ENV=production ./gradlew :app:assembleRelease --console=plain --max-workers=2 \
  -Pandroid.injected.signing.store.file="$KEYSTORE" -Pandroid.injected.signing.store.password="$KEYSTORE_PASSWORD" \
  -Pandroid.injected.signing.key.alias="$KEY_ALIAS" -Pandroid.injected.signing.key.password="$KEY_PASSWORD"
```

Hasilnya di `apk/android/app/build/outputs/apk/release/`. Build pertama lama (lihat bagian Terbukti), jadi jalankan di latar belakang dan baca log-nya. Build berikutnya sekitar 2 menit, karena bagian C++ tidak diulang. `prebuild --clean` membuat sebagian C++ dikompilasi lagi, jadi jalankan hanya kalau `app.json` atau paketnya berubah.

`apk/android` selalu dibuat ulang oleh `prebuild`. Jangan mengeditnya. Setelan ditulis di `app.json`.

Kalau hanya mengubah kode TypeScript, periksa dulu dengan `npm run typecheck` dan `npm run gambar`. Tidak perlu membangun APK setiap kali. Untuk memastikan semua impor ketemu di Android (kurang dari semenit):

```bash
EXPO_OFFLINE=1 NODE_ENV=production npx expo export:embed --platform android --dev false --entry-file index.ts --bundle-output /tmp/b.js --assets-dest /tmp/b-aset
```

## Jebakan yang sudah ditemukan

| Gejala | Sebab dan jalan keluar |
|---|---|
| `npx expo install` gagal: "HTTP Proxy Network Error: Forbidden" | `api.expo.dev` diblokir di sesi cloud. Pakai `EXPO_OFFLINE=1 CI=1 npx expo install …`, versinya diambil dari paket `expo` sendiri |
| `Received status code 429` dari `repo.maven.apache.org` | Maven Central sedang membatasi. Tambahkan `-I ../scripts/cermin.gradle` pada `./gradlew` untuk memakai cermin resminya di Google |
| `Killed` atau kompilasi C++ berhenti tanpa pesan | Memori habis. Pakai `--max-workers=2` dan jangan menjalankan hal berat lain. Jalankan lagi, hasil yang sudah jadi tidak diulang |
| Modul `expo-dom-webview` muncul di log | Expo memasukkannya sendiri. `expo.autolinking.exclude` di `package.json` mengeluarkannya |
| `Cannot find module 'react'` saat `tsc`, dari file di `app` | `paths` di `tsconfig.json` harus menunjuk `react` ke `node_modules` milik `apk`. Sudah ada di template |
| `Unable to resolve "react"`, menunjuk ke `@types/react` | Metro ikut membaca `paths` di `tsconfig.json`. `experiments.tsconfigPaths: false` di `app.json` mematikannya, dan alias diurus `metro.config.js` |
| Izin rekam suara ikut masuk | `react-native-audio-api` memintanya. `blockedPermissions` di `app.json` membuangnya. Periksa lagi setelah menambah paket dengan `aapt2 dump badging`. Izin angka di ikon (Samsung, Huawei, dan lainnya) datang dari `expo-notifications` |
| `crypto` tidak dikenal | Hermes tidak punya. `src/platform/crypto.ts` harus diimpor paling awal di `index.ts` |
| Angka ringkas dan satuan tampil aneh | `ui/format.ts` memakai `Intl.NumberFormat` dengan `compact`. **Belum dicek** di HP. Kalau berbeda, tulis sendiri |
| Kode web memakai `@/…` | Alias itu milik `app` dan tidak ada di Metro. Impor tipe saja tidak masalah, karena hilang saat dibundel |
| App tertutup saat layar 3D dibuka, hanya di APK rilis | R8 membuang kelas yang dipanggil `expo-gl` dari C++. Pengecilan kode harus tetap mati |
| Ditambah gambar atau suara baru, tetapi kosong di HP | Aset masuk lewat Gradle, jadi APK harus dibangun ulang. Mengganti JS saja tidak cukup |
| Kanvas 3D kosong tanpa pesan | TextureView dengan opasitas 0 tidak pernah membuat permukaan. Pakai 0,01 |
| Kartu muncul lalu tidak terlihat kalau animasi HP dimatikan | `entering` dari Reanimated berhenti di awal. Pakai animasi sendiri (`Appear`) |
| Kotak hitam di belakang mobil | Filter warna Skia ikut mewarnai piksel kosong. Jepit dengan bentuk gambarnya |
| Garis putus-putus tampil penuh | Android hanya membuat garis putus kalau keempat sisinya sama |
| Daftar ratusan kartu membeku | Pasang `data-long` di pembungkusnya dan `data-cards` di setiap `<section>`, lalu hanya baris di sekitar layar yang dipasang (`web/panjang.tsx`). Setiap kartu harus komponen sendiri |
| Kartu di petak jadi sangat panjang, jutaan titik | Ada yang masih bertinggi "100%" di dalam ScrollView. Lihat aturan "h-full" di `host.tsx` |
| Layar macet saat banyak mobil listrik atau bensin tampil | Mobilnya dipotret 3D satu per satu. Foto cat asli ada di `assets/foto`; jalankan `node scripts/foto.mjs` di `apk` sesudah mobilnya berubah atau bertambah |
| Layar tertahan saat mobil 3D dibuka | Hitungan di `app/scripts/cars` jalan di jalur utama Hermes, jauh lebih lambat daripada di Chrome. Ukur dengan `node --jitless`, bukan node biasa. Jangan hitung nilai yang sama per titik, dan buat body kit hanya saat dipakai |
| Efek kabur di kanvas lambat atau hilang | `filter: blur()` di browser berukuran piksel dan tidak ikut skala. Skia mengikutkan skala, jadi `canvas.ts` membaginya dulu |
| Peta tidak bisa digeser ke dua arah | ScrollView Android hanya satu arah. Pakai `src/ganti/components/ui/drag-map.tsx` |
| Menu yang bisa digulir ke samping tidak punya latar | HorizontalScrollView tidak menggambar gradasi. Latarnya dipasang di tampilan luar |
| Gambar kota tidak muncul di sebagian HP | 5203 piksel melebihi batas tekstur 4096. Gambarnya dipotong empat di `assets/kota-*.webp`. Buat ulang kalau `town.webp` berubah |
| Layar tersendat setiap detik | Seluruh layar digambar ulang oleh jam. `sama.ts` melewati bagian yang isinya tidak berubah |
| Arena F1 membeku lama | Cat mobil F1 dihitung 4 juta piksel di JS. Gambarnya disiapkan dulu dengan `node scripts/cat-f1.mjs` |
| Mobil 3D hilang setelah halaman selesai dimuat | Kanvas dipasang ulang karena urutannya di induk berubah. Kunci dan susunan induknya harus tetap |
| Mobil 3D kecil di pojok kiri bawah | three.js melewati `viewport` yang nilainya sama, padahal expo-gl sudah menggantinya. `src/web/gl.ts` memasangnya lagi setiap sasaran gambar berganti |
| Gambar 3D gepeng dan melorot setelah kotaknya berubah tinggi atau HP diputar | expo-gl mencatat ukuran permukaan hanya sekali. `fit` di `src/web/canvas-host.tsx` menulis ulang `drawingBufferWidth` dan `drawingBufferHeight` di setiap `onLayout` |
| Balapan atau panggung 3D kosong di HP yang sibuk | Kanvasnya belum punya ukuran saat three.js meminta WebGL, jadi mendapat permukaan tersembunyi. `ready3d` di `src/web/gl.ts` menunggu sampai susunannya selesai |
| Gerakan tersendat walau HP-nya cepat | Layar mengirim letak baru lewat `setState` pada setiap gambar. Sambung di sisi Android dengan `web/mulus.tsx` |
| Roda diam, padahal `style.transform` ditulis setiap gambar | Pakai Reanimated, lihat `ganti/components/ui/wheels.tsx` |
| `<svg>` yang berubah terus menghilang | PNG-nya berganti sebelum sempat tampil. Gambar langsung dengan Skia (`Quick` di `svg.tsx`) |
| Kolom grid menyusut dan mobil balap diam di tempat | `self-start` di petak grid mengatur atas-bawah, tetapi di Yoga mengatur lebar. `host.tsx` membuangnya untuk isi petak (`upright`) |
| Latar selebar layar tidak tampak, tanpa pesan | Gambar `data:` PNG besar dimuat tetapi tidak tergambar. Gambar langsung dengan Skia |
| Label pendek terpotong satu huruf | Android membulatkan lebar teks ke bawah. Beri `minWidth` dari `widthOf` |
| Jendela kehilangan data | Isi jendela dipasang di tempat lain, jadi konteks React harus dibawa (`Carry`) |

## Kunci tanda tangan

Kunci dibuat **sekali** dan dipakai untuk semua APK sesudahnya. Dengan kunci lain, APK baru tidak bisa dipasang di atas yang lama dan progres di HP hilang.

```bash
keytool -genkeypair -keystore garasi-gembul.jks -alias garasi -keyalg RSA -keysize 4096 -validity 20000 -dname "CN=Garasi Gembul"
```

- Sebelum membuat, tanya pemilik apakah kuncinya sudah ada.
- Buat di luar folder repo. Kirim filenya ke pemilik sebagai file, dan minta disimpan di dua tempat.
- Jangan meminta kata sandi lewat chat dan jangan menulisnya di file yang di-commit.
- Untuk percobaan yang tidak dikirim ke pemilik, pakai kunci sementara.

## Membangun di GitHub

`mulai.mjs` menyalin `apk.yml` ke `.github/workflows/`. Pemilik mengisi empat rahasia di **Settings → Secrets and variables → Actions** (`APK_KEYSTORE_BASE64`, `APK_KEYSTORE_PASSWORD`, `APK_KEY_ALIAS`, `APK_KEY_PASSWORD`), lalu menjalankannya dari tab **Actions**. Workflow ini **belum pernah dijalankan**.

`versionCode` di `app.json` naik satu setiap APK baru. `version` mengikuti `app/src/game/versions.ts`.

Untuk Play Store, ganti `assembleRelease` dengan `bundleRelease`. Hasilnya AAB.

## Terbukti dan belum

Dicoba 27 Desember 2026 di mesin cloud 4 inti dan memori 16 GB, dengan isi `template` ini.

**Terbukti:**
- APK rilis berhasil dibangun dan ditandatangani. Build pertama sekitar 20 menit, build ulang tanpa `prebuild` sekitar 2 menit, dengan `prebuild --clean` sekitar 7 menit.
- Isinya diperiksa: kode game dan semua gambar mobil ada di dalam, tidak ada halaman HTML dan modul WebView.
- Ukurannya 158 MB: gambar sekitar 79 MB, kode native 42 MB untuk prosesor 64-bit dan 29 MB untuk 32-bit. Untuk mengecilkan, buang `armeabi-v7a` di `app.json` (HP lama tidak bisa memasang) atau pakai AAB. Jangan mengecilkan gambar tanpa bertanya.
- Aturan game dan simpanan versi Android dijalankan di Node dengan MMKV tiruan: mulai kerja, dibayar sekali, dan simpanan rusak tetap disimpan.
- Gambar mobil Skia dilihat di komputer dengan `scripts/gambar.mjs`.

**Emulator di mesin cloud bisa dipakai** (dicoba 1 Januari 2027). Tanpa `/dev/kvm` ia berjalan dengan `-accel off`, memakai gambar sistem API 30 x86_64, dan sekitar 20 sampai 50 kali lebih lambat daripada HP. Cukup untuk membandingkan gambar layar, tidak bisa untuk menilai kelancaran. Bangun dengan `-PreactNativeArchitectures=x86_64`, atur `wm size 540x1180` dan `wm density 240` supaya ukurannya sama dengan iQOO 15R, dan jangan menjalankannya bersama kompilasi C++.

**Jebakan saat menguji di emulator lambat** (1 Januari 2027):
- `adb shell input` bisa butuh 35 detik saat musik game menyala. Kalau diputus lebih cepat, ketukannya hilang dan layar tampak macet. Matikan musik dan efek suara dulu.
- Usapan cepat juga hilang. Pakai `input swipe` dengan lama 2.500 ms atau lebih.
- Pemilih file Android tidak menerima ketukan tiruan pada nama file. Pakai tombol Tab (61) lalu Enter (66).
- Emulator memerlukan `ANDROID_I_WANT_MY_TCG=yes` bersama `-accel off`.
- Kanvas 3D yang tetap polos belum tentu rusak. Emulator sering melewati batas tunggu kanvas (10 detik di `gl.ts`, 30 detik di `canvas-host.tsx`), lalu memakai permukaan tersembunyi. Untuk bundel uji saja, naikkan keduanya, lalu kembalikan sebelum membangun APK yang dikirim. Isi adegan dengan 1 atau 2 mobil supaya cepat; sepuluh mobil butuh belasan menit.
- APK uji lama tidak berisi gambar baru. Setelah menambah file di `app/public`, bangun ulang APK x86_64, jangan hanya mengganti bundel JS.
- Android menolak folder akar dan Download di pemilih folder, jadi ekspor dibuka langsung di Documents.

**Jebakan di `apk/src/web`:**
- `transform` bisa berisi kurung bersarang, misalnya `translate(calc(...))`.
- Komponen yang mencari `<canvas>` lewat `children` atau `querySelector` membutuhkan kembarannya di `pohon.ts`.
- Kesalahan di dalam efek ditangkap di `antre.js`. Tanpa itu satu jendela yang salah menutup seluruh app.
- Alamat `blob:` diubah menjadi file sementara dulu, karena `Image` Android tidak bisa membacanya.

**Belum terbukti, jangan bilang sudah ke pemilik:**
- Di HP sungguhan APK-nya belum dicoba oleh AI. Suara belum pernah didengar, dan kelancaran belum diukur.
- Notifikasi dan getaran belum dibuat.
- Workflow GitHub Actions.

Untuk pertama kali di HP, periksa tiga hal lebih dulu: app terbuka, gambar mobil muncul (dimuat dari dalam APK lewat `fromURI`), dan simpanan tetap ada setelah app ditutup.

**Bundel lama ikut terpasang.** Gradle hanya memantau folder `apk`. Kalau yang berubah cuma file di `app/src`, `createBundleReleaseJsAndAssets` dianggap `UP-TO-DATE` dan APK berisi kode lama. Hapus dulu `apk/android/app/build/generated/assets/createBundleReleaseJsAndAssets`, lalu pastikan satu teks baru ada di `assets/index.android.bundle`.

**Teks terpecah di dalam `grid`.** `{`−`}{angka}%` menjadi beberapa anak grid, jadi tampil di beberapa baris. Tulis sebagai satu teks: `` {`−${angka}%`} ``.

**Adegan 3D yang lama muncul.** Hermes tidak punya JIT, jadi membangun bentuk jauh lebih lambat dari di browser. Hitung jumlah titiknya dulu; benda kecil yang banyak dibuat lewat `simply` (`app/scripts/towns/toys.js`).
