# Catatan APK Garasi Gembul

Sesi berikutnya mulai dari sini. Cara membangun dan jebakannya ada di `.claude/skills/garasi-gembul-apk/references/membangun.md`.

## Keputusan pemilik (31 Desember 2026 dan 1 Januari 2027)

- APK lengkap sekaligus, tidak dikirim per tahap. Rasio layarnya untuk iQOO 15R (sekitar 360 x 786 dp).
- Dibuka dengan layar pembuka, lalu masuk atau daftar. Keduanya dengan wallpaper bergerak dan lagu.
- Akun hanya lokal. ID, sidik kata sandi, dan simpanan jadi satu file di HP. Filenya bisa diekspor dan diimpor di HP lain.
- APK disimpan di Google Drive pemilik, tidak lewat git.

## Cara kerjanya

- Layar di `app/src/components` dijalankan langsung. `src/web` mengubah tag dan kelas Tailwind menjadi tampilan Android, Skia, dan `expo-gl`. Tidak ada HTML atau browser.
- `src/ganti` berisi pengganti untuk file yang tidak cocok di Android. Alamatnya sama dengan di `app/src`.
- `src/platform/akun.ts` mengurus file akun, `src/platform/kotak.ts` mengurus simpanan MMKV per akun, dan `src/screens` berisi layar pembuka, masuk, dan keluar.
- Kalau `globals.css` atau kelas Tailwind di `app` berubah, jalankan `node scripts/gaya.mjs`.

## Sudah dibandingkan dengan web di emulator (tegak, Indonesia)

Layar pembuka, masuk, daftar, garasi, bonus harian, toko, koleksi, petualangan, avatar, pasar mobil, lelang, acara, paspor, peta kunjungan, profil, tas, lantai 2, kotak surat, kota usaha, keuangan, pilih pekerjaan, lahan, peti emas, penghasil koin, musim, jendela mobil, dan tata garasi.
