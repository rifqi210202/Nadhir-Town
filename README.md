# Garasi Gembul

Game garasi di browser: beli mobil, layani pelanggan, modifikasi, balapan, antar barang, jalankan misi, lalu foto garasimu. Ada 20 mobil gembul, dengan bahasa Indonesia dan Inggris.

Terinspirasi dari game tycoon garasi tahun 2010-an. Semua kode, gambar, dan teks dibuat baru untuk proyek ini.

## Menjalankan

Perlu Node.js 22 atau lebih baru.

```bash
cd app
npm install
npm run dev
```

Buka http://localhost:3000. Progres pemain tersimpan di browser masing-masing, belum ada akun atau server.

## Perintah lain (di folder `app`)

| Perintah | Gunanya |
|---|---|
| `npm run build` lalu `npm start` | versi siap pakai |
| `npm test` | uji aturan game |
| `npm run typecheck` | periksa tipe TypeScript |
| `npm run e2e` | uji klik otomatis, game harus sedang berjalan dan Playwright terpasang |
| `npm run cars` | gambar ulang semua mobil, perlu Playwright |

## Isi folder

- `app/src/game`: aturan game dan katalog mobil, part, serta misi
- `app/src/components`: tampilan
- `app/scripts/cars`: model 3D yang menghasilkan gambar mobil
- `app/public/cars`: gambar mobil yang sudah jadi
- `replica`: riset, rancangan, daftar fitur, dan catatan pengerjaan

## Merek mobil

Nama dan desain mobil adalah milik pabrikan masing-masing. Proyek ini tidak berafiliasi dengan mereka. Perlu izin sebelum game dirilis ke publik.
