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

- Cat mobil F1 dibuat lebih dulu oleh `scripts/cat-f1.mjs` ke `assets/f1`, karena menghitungnya di HP terlalu lama. Jalankan lagi kalau `app/scripts/f1/coat.js` berubah. Pengganti untuk file di `app/scripts` ada di `src/ganti/scripts`.
- Gambar SVG selebar layar digambar langsung dengan Skia (`Large` di `src/web/svg.tsx`), bukan lewat PNG.

## Sudah diuji di emulator (Android 11, 1 Januari 2027)

- **Akun, lewat sentuhan dan ketikan, dalam mode pesawat:** daftar, kata sandi salah, masuk, ganti kata sandi, keluar, ekspor ke folder Documents, hapus data app, lalu impor filenya dan lanjut bermain.
- **Dibandingkan dengan web, tegak, Indonesia:** layar pembuka, masuk, daftar, garasi, panduan, bonus harian, toko, koleksi, petualangan, avatar, pasar mobil, lelang, acara, paspor, peta kunjungan, profil, tas, lantai 2, kotak surat, kota usaha, keuangan, pilih pekerjaan, lahan, peti emas, penghasil koin, musim, jendela mobil, tata garasi, cuci, mesin, cat, livery, misi, galeri, sekolah mengemudi, dealer Ferrari, uji tenaga, Arena NASCAR, dan Arena F1 dengan mobil 3D.
- **Miring, Inggris:** garasi, toko, balapan, misi, gacha, kota usaha, dan profil.
- **Balapan:** latihan drag race dijalankan sampai selesai dengan tombol gas dan pindah gigi. Drift race dan balapan F1 (12 mobil) tampil sampai hitungan mundur.

- **APK final 2.26.0 (versionCode 1, 199 MB, arm64):** kembarannya untuk emulator, dengan kode JS yang sama persis, dipasang dari nol dalam mode pesawat: pembuka, daftar, dan garasi baru tampil. Kunci tanda tangannya dipegang pemilik. APK berikutnya harus memakai kunci yang sama dan versionCode yang lebih besar.

- **versionCode 2:** drag race posisi miring. Di iQOO 15R milik pemilik area jalannya sempit dan mobilnya diam. Sesudah diperbaiki, hanya layar itu yang diuji ulang.
- **versionCode 3:** drag race (`race.tsx` dan `strip-window.tsx`). Dari rekaman pemilik di iQOO 15R: rodanya diam, mobilnya hanya pindah 30 kali sedetik, dan speedometernya hilang selama melaju. Sekarang geraknya disambung di `src/web/mulus.tsx`, rodanya di `src/ganti/components/ui/wheels.tsx`, speedometer langsung digambar Skia (`Quick` di `svg.tsx`), dan panel Drag jarak dihitung paling sering 30 kali sedetik (`react-hemat.js`). Yang diuji hanya dua layar itu, di emulator lambat, jadi kelancaran di HP belum diukur.
- **versionCode 4:** di drag race tampak samping kameranya ikut melaju, hanya di APK. Web menulis kecepatan di `ride` (`race.tsx`), lalu `src/ganti/components/game/race-street.tsx` menggeser jalan, penonton, kota, dan garis finis di thread layar. Badan mobil mengayun terpisah dari rodanya (`Sway` di `car-sprite.tsx`, hanya saat `arena.on`). Daun dan kru pinggir jalan ikut tertinggal lewat `src/native/laju.ts`. Filter warna musim pada jalan sengaja belum dipakai, sama seperti APK sebelumnya. Drag jarak (3D) tidak diubah.
- **versionCode 5:** tombol bulat di garasi dikelompokkan jadi lima menu bernama (Hadiah, Main, Mobil, Kota, Garasi), atas permintaan pemilik: dikelompokkan agar tidak berantakan. Kodenya `app/src/components/game/tool-menu.tsx` dan daftar `groups` di `garage.tsx`. Hanya aktif di APK lewat `grouped` di `src/ganti/game/screen.ts`; web tetap memakai tombol terpisah. Tombol baru: tambahkan di `kit`, di daftar web, dan di salah satu `groups`.
- **versionCode 6:** tata letak layar garasi dirapikan (kata pemilik: jangan terlihat acak-acakan). Lima menu jadi satu panel di kanan, angka di atas jadi dua kolom sama lebar di sebelah foto profil, perbesaran di kiri bawah. Bonus harian pindah ke menu Hadiah; Musim dan acara musiman pindah ke menu Main. Semua tetap di balik `grouped`.
- **versionCode 7:** Galeri mobil macet dan kartunya sangat panjang (kata pemilik: lag dan stuck). Empat sebab, semuanya dibetulkan: (1) tombol kartu "h-full overflow-hidden" tetap bertinggi 100%, dan di dalam daftar Yoga melipatgandakannya sampai jutaan (`host.tsx`); (2) semua 267 mobil listrik, bensin, NASCAR, dan F1 dipotret 3D begitu galeri dibuka, sekarang fotonya sudah ada di `assets/foto` (`scripts/foto.mjs`) dan sisanya antre di `src/native/ev-foto.ts`; (3) 412 kartu dipasang semua, sekarang hanya yang di sekitar layar (`src/web/panjang.tsx`, lewat `data-long`); (4) garasi di belakangnya menghitung ulang galeri setiap detik (`gallery-window.tsx`). Halaman satu mobil juga diringankan: bentuk 3D-nya disusun 13 kali lebih cepat (1.680 menjadi 125 ms di komputer uji, `scripts/cars/build.js`, `live.js`, `src/web/three-cepat.ts`) dengan hasil yang sama persis untuk 310 mobil, dan efek kabur di kanvas tidak lagi ikut diperbesar 700 kali (`canvas.ts`), jadi garis halus di bodi juga muncul kembali. Yang diuji hanya galeri.
- **versionCode 8 (2.27.0):** 13 dealer mobil sport dan 40 mobilnya dari daftar Excel pemilik. Kodenya dari `app`; di sini hanya lembar `sport` di `ganti/components/ui/ev-picture.tsx`, kelompok `sport` di `scripts/foto.mjs`, dan 26 foto baru di `assets/foto`. Mobil baru berikutnya: jalankan `siapkan.mjs`, `isi.mjs`, `foto.mjs sport`, dan `gaya.mjs`, lalu bangun ulang APK karena gambarnya ikut dibungkus. Sesudah `npm run city` di `app`, jalankan juga `scripts/kota.mjs`: APK memakai gambar kota yang dipotong empat, dan potongan lama membuat nama dan gedung bergeser satu baris.
- **versionCode 9 (2.28.0):** Spesialis Kelistrikan Mobil dan karyawan di semua usaha (S203 sampai S207). Kodenya dari `app`, tanpa pengganti baru; gambar baru `volt/*.webp`, `goods.webp`, dan kota dengan `lot11` (`kota.mjs`). Adegan 3D bengkelnya diringankan (1,35 juta titik jadi 0,44 juta, penggabungan bentuk 7 kali lebih cepat), karena Hermes tidak punya JIT. Lembar gambar (`background-size` dalam persen) sekarang diukur dari kotaknya sendiri, bukan dari induknya (`host.tsx`). Setelah mengubah kelas Tailwind jalankan lagi `gaya.mjs`.
- **versionCode 10 (2.29.0):** Bengkel Mobil dan rating semua usaha (S208 sampai S213). Kodenya dari `app`, tanpa pengganti baru; gambar baru `repair/*.webp`, `goods.webp`, dan kota dengan `lot12` (`kota.mjs`). Urutannya: `siapkan.mjs`, `isi.mjs`, `gaya.mjs`, `kota.mjs`, lalu bangun. Ditemukan di emulator: `expo-gl` hanya mencatat ukuran permukaan sekali, jadi saat foto berganti ke 3D (kotaknya ikut lebih tinggi) gambarnya gepeng dan melorot. `canvas-host.tsx` sekarang menulis ulang `drawingBufferWidth/Height` setiap kali kotaknya berubah. Berlaku untuk semua kanvas 3D. Sudah dilihat di emulator, belum di HP sungguhan.

## Belum diuji

- APK sudah terpasang dan jalan di iQOO 15R milik pemilik, tetapi kelancaran dan pemakaian baterai belum diukur.
- Suara belum pernah didengar, karena mesin cloud tidak punya pengeras suara.
- Balapan oval, F1, dan NASCAR sampai garis finis, taksi, test drive, dan servis di dealer belum dimainkan sampai selesai.
- Efek kabur di bawah mobil hanya ada di Android 12 ke atas, jadi belum terlihat di emulator ini.

## Belum dibuat

- Getaran dan notifikasi.
- Pemutar MP3 sendiri belum dicoba, walau jendelanya ada.
