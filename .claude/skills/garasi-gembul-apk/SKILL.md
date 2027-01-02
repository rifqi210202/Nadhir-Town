---
name: garasi-gembul-apk
description: Membuat, melanjutkan, atau memperbaiki APK Android native untuk game Garasi Gembul (repo Nadhir-Town). Pakai skill ini setiap kali pemilik menyebut APK, Android, "build apk", "versi HP", "pasang di HP", aplikasi native, Play Store, atau AAB, juga saat bekerja di folder apk/ atau membaca README-APK.md. Isinya peta kode lengkap, proyek awal yang sudah terbukti bisa dibangun, versi paket yang cocok, dan jebakan yang sudah ditemukan, jadi kode game tidak perlu dibaca dari awal.
---

# APK native Garasi Gembul

Game web ada di `app`. APK dibuat di folder `apk` di sampingnya, dengan React Native dan Expo. Aturan game (`app/src/game`) dipakai langsung tanpa disalin, sedangkan layarnya digambar sebagai tampilan Android. Sejak 1 Januari 2027 layar `.tsx` milik web dijalankan lewat lapisan `apk/src/web`, yang mengubah setiap tag dan kelas Tailwind menjadi `View`, `Text`, Skia, atau `expo-gl`. Tidak ada HTML dan browser di dalamnya.

Pemiliknya berbahasa Indonesia dan bukan programmer. Balas dalam bahasa Indonesia sederhana, tunjukkan hasil dengan gambar, dan katakan terus terang apa yang belum diuji.

## Mulai dari sini

1. **Lihat apakah folder `apk` sudah ada.** Kalau ada, baca `apk/CATATAN.md` dan lanjutkan dari sana. Kalau belum:
   ```bash
   node .claude/skills/garasi-gembul-apk/scripts/mulai.mjs
   cd apk && npm install && npm run typecheck
   ```
2. **Segarkan peta kode**, karena gamenya terus bertambah:
   ```bash
   node .claude/skills/garasi-gembul-apk/scripts/peta.mjs
   node .claude/skills/garasi-gembul-apk/scripts/fitur.mjs
   ```
3. Baca `references/tahapan.md`, lalu kerjakan satu tahap saja. Tunjukkan hasilnya ke pemilik sebelum lanjut.

Jangan membaca `engine.ts` atau `catalog.ts` utuh. Cari dulu di peta, lalu buka baris yang perlu.

## Baca saat perlu

| Yang dikerjakan | Baca |
|---|---|
| Aturan, aksi, isi simpanan, kode kesalahan | `references/peta-kode.md` |
| Mencari sebuah fitur, aturannya, layarnya, dan sejak versi berapa | `references/fitur.md` |
| Membuat sebuah layar | `references/layar.md` untuk mencari filenya, lalu file web itu |
| Mobil, livery, garasi, warna, kilap, 3D | `references/gambar.md` |
| Balapan, musik, suara mesin | `references/balapan-dan-suara.md` |
| Membangun, tanda tangan, kesalahan build | `references/membangun.md` |
| Urutan kerja dan syarat selesai | `references/tahapan.md` |

## Aturan yang tidak boleh dilanggar

- **Native, bukan browser.** Kata pemilik: *"Harus native apk jangan kayak browser."* Tidak boleh ada WebView, Expo DOM Components (`"use dom"`), Capacitor, Cordova, TWA, PWA, atau halaman HTML di dalam APK. Expo diam-diam memasukkan modul WebView `@expo/dom-webview`. Template sudah mengeluarkannya, jangan dikembalikan.
- **Berjalan penuh tanpa internet**, tanpa server, tanpa uang sungguhan. Masuk dan daftar akun hanya lokal: filenya di HP, bisa diekspor dan diimpor (permintaan pemilik).
- **Uang dan hadiah hanya berubah di `engine.ts`**, lewat `act(aksi, input, tag)`. Layar tidak menghitung sendiri. Aksi dengan `tag` sama dalam 0,6 detik dianggap ketuk ganda.
- **Bentuk simpanan sama dengan web**: kunci `garage-save-v1`, `id` katalog tidak berubah. Pemain pindah dari web ke APK lewat Cadangkan dan Pulihkan (`makeBackup`, `readBackup` di `save.ts`).
- **Tiru layar web, jangan mengarang.** Teks dua bahasa, warna, dan susunannya sama. Hadiah acak tetap menampilkan peluangnya. Kalau ada fitur yang belum dibuat, katakan.
- **Mobil selalu model 3D aslinya dan tajam.** Kata pemilik untuk test drive dan servis di dealer (v2.14): bentuk mobil harus sesuai mobilnya dan *"kualitas grafiknya jangan diturunkan"*. Jangan menurunkan ketajaman sendiri di HP lambat pada dua layar itu.
- **Versi web tidak boleh rusak.** Kalau file di `app` harus diubah, jalankan `npm test`, `npm run typecheck`, dan `npm run e2e` di `app` sebelum commit.
- **Repo ini terbuka untuk umum.** Jangan pernah commit `.jks`, `.keystore`, kata sandi, atau APK.

Keputusan pemilik lainnya ada di skill `garasi-gembul`.

## Pola yang dipakai

```tsx
import { carModel, jobs } from "@game/catalog";        // app/src/game, dipakai langsung
import { carLayers } from "@ui/car-layers";            // app/src/components/ui, hanya file .ts tanpa document
import { useGame, useNow } from "../platform/store";   // pengganti versi web

const { state, act } = useGame(), { t } = useLang();
act("startJob", { id: randomUUID(), job: "rinse", bay }, "start-rinse");
t("Mulai", "Start")
```

- File web di `app/src/game` yang memakai browser (`api`, `i18n`, `store`, `pictures`, `songs`, `sound`, `screen`) punya pengganti di `apk/src/platform`. Yang belum ada di template: `pictures`, `songs`, `sound`.
- File `.tsx` di `app` **dipakai langsung** oleh APK. Aman karena `metro.config.js` mengarahkan `react` ke satu salinan. Kalau sebuah file tidak cocok untuk Android, buat penggantinya di `apk/src/ganti/<alamat yang sama>`, dan Metro menukarnya. `asli:@/…` memuat versi aslinya.
- Layar yang tampil salah biasanya diperbaiki di `apk/src/web/host.tsx` (susunan) atau `engine.ts` (gaya), bukan di layarnya. Kelas Tailwind baru masuk lewat `node scripts/gaya.mjs`.
- Isi yang acak ditentukan `seed`. Layar mengirim `seed` dari `crypto.getRandomValues`, mesin yang mengundi.
- Kanvas 3D boleh berubah ukuran: `canvas-host.tsx` menyamakan permukaan `expo-gl` dengan kotaknya. Kalau 3D tampak gepeng atau polos, baca dulu tabel jebakan di `references/membangun.md`.
- Waktu dihitung dari jam (`useNow`), jadi pekerjaan tetap selesai walau app ditutup.

## Sebelum bilang selesai

```bash
cd apk && npm run typecheck
node .claude/skills/garasi-gembul-apk/scripts/periksa.mjs apk/android/app/build/outputs/apk/release/app-release.apk   # dari folder utama
```

1. Bandingkan setiap layar baru dengan versi web, berdampingan, tegak dan miring, Indonesia dan Inggris.
2. Uji di HP atau emulator dalam mode pesawat. Kalau tidak ada HP dan emulator, katakan ke pemilik bahwa APK-nya **belum pernah dijalankan**.
3. Tulis di `apk/CATATAN.md`: tahap yang selesai, yang belum, dan keputusan penting. Sesi berikutnya mulai dari file itu.
4. Kalau menemukan jebakan baru, tambahkan ke `references/membangun.md`.
5. Commit dan push ke `main`. APK dikirim ke pemilik sebagai file, tidak lewat git.
