# Menambah isi dan fitur

Semua nama ditulis dua bahasa: `["Kerucut jalan", "Traffic cone"]`. Di komponen, pakai `t("Simpan", "Save")` dari `useT()`.

## Barang garasi

1. `src/game/catalog.ts`, daftar `items`: `id`, nama, `kind: "decor"`, ukuran `w` dan `d` dalam ubin, harga, level. Tambahkan `earns: { coins, ms }` kalau barangnya menghasilkan koin; aturannya ada di `till.ts`.
2. `src/components/game/art.tsx`, objek `parts`, dengan `id` yang sama. Barang disusun dari `box(x, y, z, lebar, dalam, tinggi, warna)` dan `can(x, y, z, jari, tinggi, warna)`, supaya bisa diputar. Tidak perlu file gambar.
3. Lihat hasilnya di toko dan di garasi pada keempat arah putar.

## Lantai dan dinding

1. `catalog.ts`, daftar `roomStyles`: `kind` berisi `floor` atau `wall`. Isi `chain` hanya kalau barangnya hadiah misi berantai.
2. `src/components/game/room-styles.tsx`, objek `floors` atau `walls`, dengan `id` yang sama. TypeScript menolak kalau salah satunya terlupa.

## Misi

- **Misi biasa:** daftar `missions`. **Misi harian:** `dailyPool`. **Misi berantai:** `chains`.
- `event` harus salah satu dari `EventName`. Kejadian baru ditambahkan ke tipe itu, lalu dicatat di `engine.ts` lewat `happened(s, "nama_event", now)`.
- Pada misi berantai, pakai `ever: true` untuk hal yang bisa habis, seperti memperluas garasi atau menaklukkan tempat. Tanpa itu, pemain yang sudah melakukannya akan macet. Ada uji yang menjaganya.

## Aturan atau aksi baru

1. Tambahkan fungsi di `actions` dalam `engine.ts`. Periksa syarat dengan `need(syarat, "kode")` dan bayar dengan `pay`.
2. Buat aksinya aman diulang. Permintaan kedua dengan `id` yang sama tidak boleh membayar lagi.
3. Kode kesalahan baru ditambahkan ke `ErrorCode`, dan pesannya ke `messages` di `store.tsx`.
4. Kolom baru di `State` diberi nilai awal di `newGame` dan `upgradeSave`, supaya simpanan lama tetap terbuka.
5. Tulis uji di `engine.test.ts`: jalan normal, klik ganda, koin kurang, level kurang, dan simpanan lama.

## Jendela atau tombol baru

1. Pakai `GameWindow`, `Button`, `ShopCard`, dan komponen lain di `src/components/ui/`. Jendela dibuka dari `src/components/game/garage.tsx`.
2. Siapkan semua keadaan: kosong, penuh, koin kurang, level kurang, dan nama yang panjang.
3. Harus bisa dipakai dengan jari di lebar 390 piksel dan dengan papan ketik. Kotak bergambar tanpa teks butuh `aria-label`.
4. Tambahkan langkahnya di `e2e/more.mjs` (atau `e2e/play.mjs` kalau bagian dari alur utama), dan jelaskan fiturnya di panduan pemain di `src/components/game/landing.tsx`.

## Akun dan simpan online

Pemilik memutuskan game tanpa login dan simpan lokal saja (26 Desember 2026), jadi jangan dikerjakan kecuali pemilik memintanya. Tetangga, papan peringkat, dan hadiah antar pemain membutuhkannya. Rancangannya ada di `replica/architecture.md` dan `replica/schema.sql`. Yang diganti hanya `src/game/api.ts`, sedangkan aturan di `engine.ts` dijalankan lagi di server supaya tidak bisa dicurangi. Pemilik perlu membuat proyek Supabase sendiri. Jangan minta kunci atau kata sandi lewat chat, dan jangan menyimpannya di repo, karena repo ini publik.
