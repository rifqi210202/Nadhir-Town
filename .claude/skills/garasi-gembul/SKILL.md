---
name: garasi-gembul
description: Panduan kerja untuk game Garasi Gembul (repo Nadhir-Town), game garasi dan mobil gembul di browser. Pakai skill ini setiap kali mengerjakan game ini, termasuk menambah atau memperbaiki mobil, pelek, part, barang garasi, lantai, dinding, misi, balapan, harga, level, avatar, foto, tampilan, teks, atau terjemahan, juga saat menjalankan, menguji, dan memperbarui situsnya. Pakai juga untuk permintaan singkat seperti "tambah mobil", "mobilnya kurang mirip", "lanjutkan gamenya", "ada bug di balapan", "jalankan gamenya", "add a car" atau "continue the game", walaupun nama game tidak disebut.
---

# Garasi Gembul

Game garasi di browser: beli mobil, layani pelanggan, modifikasi, balapan, antar barang, jalankan misi. Dibuat dengan Next.js, React, dan TypeScript. Tanpa login dan tanpa server: progres pemain tersimpan di browsernya.

Pemiliknya berbahasa Indonesia dan bukan programmer. Balas dalam bahasa Indonesia sederhana, tunjukkan hasil dengan gambar, dan katakan terus terang apa yang belum diuji.

## Mulai dari sini

1. Baca `replica/features.csv` (kolom `clone`: `yes`, `partial`, `no`, atau `skip`) untuk tahu apa yang sudah ada. Kalau pemilik bertanya fitur apa yang belum ada, mulai dari baris `no` di bagian bawahnya.
2. Baca bagian bawah `replica/build-log.md` untuk alasan di balik keputusan lama dan batasan yang sudah diketahui.
3. Siapkan game: `cd app && npm install && npm run dev`, lalu buka http://localhost:3000.

Untuk fitur besar, baca juga `replica/architecture.md` (rancangan server dan database) dan `replica/design/components.md` (komponen tampilan).

## Keputusan pemilik

Semua ini lahir dari koreksi pemilik. Jangan diubah tanpa bertanya.

- **Mobil gembul, tapi tetap dikenali.** Pendek, lebar, kabin kecil, pelek besar. Pemilik pernah menolak mobil yang "tidak ada mirip-miripnya", jadi bandingkan muka dan ekornya dengan mobil asli sebelum bilang selesai. Tinggi bodi dan jarak ke tanah juga harus sesuai jenisnya: MPV dan sedan rendah, SUV tinggi. Pemilik pernah mengoreksi Mobilio yang terlalu tinggi.
- **Mobil sungguhan dengan merek sungguhan**, tapi tanpa logo dan tanpa tulisan merek di bodinya. Nama dan desain milik pabrikan, jadi ingatkan soal izin kalau game mau dirilis ke publik.
- **Cerah, mengilap, ramai**, seperti game Facebook tahun 2010. Tampilan datar dan minimalis sudah pernah ditolak.
- **Semuanya buatan sendiri.** Game ini terinspirasi Car Town, tapi jangan menyalin gambar, logo, teks, atau kodenya. Situs aslinya menolak akses otomatis (403), dan penolakan itu dihormati. Dicoba lagi 28 Desember 2026 setelah jaringannya diizinkan: tetap 403. Pakai cuplikan mesin pencari, atau minta tangkapan layar ke pemilik.
- **Dua bahasa.** Setiap teks yang dilihat pemain punya versi Indonesia dan Inggris.
- **Tanpa login, simpan lokal.** Pemain hanya mengisi nama, dan progres disimpan di browsernya. Jangan menambah akun atau server tanpa bertanya. Fitur yang butuh pemain lain (tetangga, papan peringkat, pesan) ikut ditunda.
- **Teman ada di dalam game.** Balapan lawan teman memakai tetangga dan kenalan kopdar. Versi 1.76 memakai mobil dari file garasi teman, dan pemilik meminta "temannya yang ada di gamenya saja, lokal". Untuk fitur sosial berikutnya, pakai tokoh di dalam game.
- **Dua mata uang: koin dan gems.** Gems langka dan lebih susah dikumpulkan. Di kode dan simpanan namanya `credits`. Lahan dibeli dengan koin dan tetap butuh level.
- **Nama tempat dan acara balap dikarang sendiri.** Sirkuit seperti Daytona atau Indianapolis dan ajang seperti NASCAR milik orang lain, jadi jangan dipakai.
- **Tanpa uang sungguhan.** Hadiah acak harus menampilkan peluangnya.

## Peta kode (di folder `app`)

| Lokasi | Isi |
|---|---|
| `src/game/catalog.ts` | Semua data: mobil, part, pekerjaan, barang, misi, harga, level |
| `src/game/dealer.ts` | Dealer Ferrari: mobil mana yang dipajang minggu ini |
| `src/game/engine.ts` | Semua aturan, berupa fungsi murni `(state, input, now)` |
| `src/game/sets.ts` | Koleksi mobil: mobil mana yang sekelompok dan hadiahnya. Mobil baru ikut sendiri lewat merek, negara, tahun, atau letak mesin. Setiap mobil harus punya minimal satu koleksi (diuji), dan gambar koleksi baru ada di `set-badge.tsx` |
| `src/game/album.ts`, `album-shelf.ts` | Album foto: halaman hadiah dan foto mana yang mengisinya. File fotonya di IndexedDB (`garage-album`), bukan di simpanan |
| `src/game/passport.ts`, `stamps.tsx` | Paspor petualangan: 48 tempat, kapan dianggap dikunjungi, dan gambar capnya. Tempat baru di game sebaiknya juga dapat cap di sini |
| `src/game/biz.ts`, `biz-art.tsx`, `biz-window.tsx` | Kota usaha: 10 usaha, 12 petak, teman bersebelahan, dan gambar bangunannya di 5 tingkat. Usaha baru harus masuk ke `kinds`, ke lingkaran teman `ring`, dan ke `looks` di `biz-art.tsx` |
| `src/game/celeb.ts`, `celeb-window.tsx`, `celeb-ride.tsx` | Tamu istimewa: 10 tamu, permintaan, bintang, persahabatan, dan adegan mengantar. Tamu baru ditambahkan di akhir `celebs`, permintaan baru di akhir `wishes`; setiap permintaan harus bisa dipenuhi dengan barang yang dijual di level itu |
| `src/game/dream.ts`, `dream-window.tsx` | Garasi impian: 24 mobil impian dari 6 tetangga, mencocokkan gambar, petunjuk, dan main dari ingatan. Jangan mengubah id impian. Pilihan yang tidak terlihat bedanya di gambar tidak boleh ikut (`unseen`, `sly`), supaya permainannya adil |
| `src/game/stickers.ts`, `sticker-window.tsx`, `sticker-art.tsx` | Toko oleh-oleh dan stiker: 10 toko, 40 stiker, album, dan menempel di pintu garasi atau kotak perkakas. Jangan mengubah id stiker, karena simpanan dan file teman memakainya. Stiker baru butuh gambar di `sticker-art.tsx`: garis potong (`cut`) dan isinya, tanpa huruf dan tanpa merek |
| `src/game/sponsor.ts`, `sponsor-window.tsx`, `ui/sponsor-art.ts` | Sponsor: 10 merek karangan, 3 tawaran seminggu, kontrak 1 sampai 3 minggu. Stikernya bagian dari tampilan mobil (`fit.sponsor`), jadi muncul sendiri di semua gambar mobil. Merek harus karangan, jangan memakai merek sungguhan. Merek baru butuh satu baris di `brands` dan gambar di `sponsor-art.ts`. Jangan mengubah id merek. |
| `src/game/cinema.ts`, `cinema-window.tsx`, `cinema-lot.tsx`, `film-art.tsx` | Bioskop drive-in: 8 film karangan, penonton dan pesanannya dihitung dari `seed`, jadi yang disimpan hanya pertunjukan yang belum selesai (`cinema.open`). Mobil tinggi menutupi yang di belakangnya; tinggi mobil ada di `heightOf`, dan mobil baru yang tinggi atau rendah perlu ditambahkan di sana. Film baru butuh satu baris di `films` dan satu adegan di `film-art.tsx`. Film harus karangan. Jangan mengubah id film. |
| `src/game/quiz.ts`, `quiz-window.tsx`, `quiz-art.tsx` | Kuis Gembul (tab Kuis di Acara): 10 soal, pilihan jawabannya, dan jawaban teman semua dihitung dari `seed`, jadi yang disimpan hanya jawaban yang sudah masuk (`quiz.open.given`). Mobil baru otomatis ikut ditanyakan lewat `car-facts.ts` dan `motors.ts`; cerita yang menyebut nama mobilnya sendiri dilewati (`tellable`). Suara satu mesin diputar lewat `listen(model)` di `sound.ts`. Layarnya S100 sampai S103. |
| `src/game/drift.ts`, `drift-window.tsx`, `drift-scene.ts`, `drift-cars.ts` | Balapan drift (tab Drift di Balapan). Simulasinya berjalan 60 langkah per detik, dan yang dikirim ke `finishDrift` hanya saat pedal ditekan dan dilepas (`moves`), jadi mesin game menghitung ulang seluruh balapan. Lawan (`fieldOf`) menjalani lintasan yang sama lewat `botMoves`. Lintasan baru: tambah satu baris di `tracks`; tesnya memeriksa jalannya tidak saling menyentuh. `drift-scene.ts` menggambar semuanya di canvas dengan kode, dan `drift-cars.ts` memotret mobil pemain dari 48 arah lewat model 3D (`above` di `scripts/cars/live.js`); tanpa WebGL dipakai 4 gambar mobil biasa. Layarnya S104 sampai S106. |
| `src/game/tow.ts`, `tow-window.tsx` | Mobil derek (titik Derek di Peta kunjungan, S124). Peta 5 x 5 dihitung dari `seed` dan nomor panggilan, jadi mengubah `cityFor` mengganti peta panggilan yang sedang menunggu. Yang dikirim ke `finishTow` hanya daftar perempatan dan waktu dua tekanan; bintangnya dihitung di `judgeTow`. Masalah baru: tambah di akhir `troubles` |
| `scripts/tow/`, `ui/tow-art.tsx` | Tiga truk derek dan jalannya sebagai model 3D. `npm run tow` memotretnya ke `public/tow/*.webp` dan menulis letaknya di `tow-sheet.json`, jadi jangan mengubah file itu dengan tangan. Kameranya sama dengan gambar mobil `front`, sehingga semua mobil bisa berdiri di belakang truk. Pemilik menolak truk yang digambar datar, jadi kendaraan baru harus 3D juga |
| `src/game/bench.ts`, `bench-window.tsx` | Rakit mesin (tab Rakit mesin di Acara, S125 dan S126). Bagian mana butuh bagian apa ada di `parts` (`needs`), jadi urutannya bebas selama syaratnya terpenuhi. Yang dikirim ke `finishBuild` hanya daftar pilihan (petunjuk ikut sebagai `hint`) dan dua waktu tekan; bintangnya dihitung di `judgeBuild`. Jangan mengubah id mesin. `sound` pada mesin adalah mobil yang suaranya dipinjam |
| `scripts/bench/`, `ui/bench-3d.tsx` | Lima mesin sebagai model 3D. `parts.js` membuat bentuknya dari `specs` (kemiringan baris silinder dan sudut kruk as), `live.js` memutarnya di layar, dan `npm run bench` memotretnya ke `public/bench/*.webp` untuk kotak bagian, rak, dan browser tanpa WebGL. Mesin baru: tambah di `specs` dan `engines` dengan urutan yang sama, lalu `npm run bench`. Coba satu bentuk dengan `node scripts/bench/render.mjs look v8 crank,pistons -28 24 /tmp/coba.jpg`. Layar 3D baru yang berjalan langsung harus ikut didaftarkan di `scripts/preview/three.ts` dan `car-3d.ts` |
| `src/game/season.ts`, `party.ts`, `season-tab.tsx`, `party.tsx`, `fireworks-scene.ts` | Acara musiman (S35) dan pesta Tahun Baru di atasnya (S127 dan S128). Kembang api baru harus masuk lewat `gain`, supaya `tokens` dan `sum` (untuk jalur hadiah) sama-sama bertambah. Hadiah jalur ada di `road`; angka `at` tersimpan di progres, jadi jangan mengubahnya saat acara berlangsung. Tahun depan jalan sendiri tanpa diubah. Hadiah yang belum diambil pindah ke `season.late`. Acara lain bisa diberi pesta dengan pola yang sama |
| `city-map.tsx` | Peta kunjungan (S54). Gedung baru: titik di `at`, gambarnya di `Ground`, tombolnya di bawah, dan prop `onX` di `garage.tsx` dan `visit.tsx`. Titik di tepi atas gampang terpotong di HP, jadi beri ruang lewat `VIEW` (ubah juga angka `aspect-[...]` dan pengali lebarnya). `e2e/people.mjs` menghitung jumlah titik dan memeriksa semuanya utuh di komputer dan HP, jadi naikkan angkanya hanya setelah melihat gambarnya. |
| `src/game/school.ts`, `school-window.tsx`, `scripts/school/live.js` | Sekolah mengemudi (titik Sekolah di Peta kunjungan, S135 sampai S137). 12 pelajaran untuk 3 SIM. Simulasinya 60 langkah per detik, dan yang dikirim ke `finishLesson` hanya pasangan langkah dan tombol (`moves`), jadi mesin game menyetir ulang seluruh pelajaran. Pelajaran baru: satu baris di `lessons` berisi titik awal, jalan instruktur (`way`: jarak dan derajat belok, minus berarti mundur), langkah (`steps`), kerucut, dan benda padat. Tesnya menyuruh `instructor` menyetir setiap pelajaran dan harus dapat 100 poin, jadi pelajaran yang mustahil langsung ketahuan. Jangan mengubah id pelajaran, dan setiap SIM harus tetap 4 pelajaran. Ukuran mobil untuk tabrakan sama untuk semua mobil supaya adil. Nama SIM sengaja karangan (Perunggu, Perak, Emas), karena SIM A dan C yang asli punya arti sendiri. Setiap tombol dilepas hanya oleh jari yang menekannya (`held`). Pelajaran yang gagal tidak dikirim dan tidak mengurangi apa pun. |
| `src/game/dyno.ts`, `dyno-window.tsx`, `ui/dyno-chart.tsx`, `scripts/dyno/live.js` | Uji tenaga atau dyno (tab Uji tenaga di Acara dan tombol di jendela Mesin, S132 sampai S134). Puncak grafiknya harus selalu sama dengan `carPower`; bentuknya diatur di `pull` menurut jenis mesin di `motors.ts`. Yang dikirim ke `finishDyno` hanya lamanya gas ditahan. Anak tangga baru ditambahkan di akhir `marks`, karena simpanan menghitung urutannya. Tenaga dan torsi punya panel sendiri; jangan digabung dengan dua skala. Roda yang berdiri di rol mengikuti `driveOf`. |
| `src/game/strip.ts`, `strip-window.tsx`, `scripts/strip/live.js` | Drag jarak (tab Drag jarak di Balapan, S129 sampai S131). Jarak baru: satu baris di akhir `strips`; jangan mengubah `id` atau urutannya, karena simpanan dan urutan lawan memakainya. Lawan dipilih lewat `foeOf` supaya mobil apa pun bisa menang; kalau mengubah fisika di `step`, jalankan tesnya, karena di sana diuji berapa sering pengemudi baik dan buruk menang. Warna cat dipakai bersama oleh semua model mobil, jadi dua mobil dalam satu gambar harus didandani dan digambar bergantian dengan `makeStand` dan `wearLook` dari `scripts/cars/live.js`. Modul 3D baru harus didaftarkan di `scripts/preview/three.ts`, `car-3d.ts`, dan saringan di `build.mjs`. |
| `scripts/cars/roll.js`, `ui/wheels.tsx`, `ui/wheel-art.ts`, `ui/car-wheels.json` | Roda yang berputar di balapan. Balapan baru dengan gambar samping: buat `roll = useRef<Roll>({ v: 0, slip: 0 })`, isi setiap gambar dengan laju dalam meter per detik (`slip` untuk roda belakang yang selip), lalu berikan ke `CarSprite` lewat `roll`. Balapan dari atas memakai `rollOn` dan `drawShot` di `drift-cars.ts`. Setelah menambah mobil atau mengubah letak rodanya, jalankan `node scripts/cars/render.mjs wheels` (sudah termasuk di render penuh dan `base`); tesnya memeriksa semua mobil ada di sana. |
| `src/game/rent.ts`, `rent-window.tsx` | Sewa mobil (tab Sewakan di Pasar mobil, S123). Mobil yang disewa disimpan sebagai `Trip` dengan tambahan `rent`, jadi semua aturan "mobil sedang keluar" berlaku sendiri. Penyewanya anggota kopdar dan dihitung dari jam (`asksAt`). Keinginan baru: tambah di akhir `wishes`, dan pastikan ada mobil di toko yang memenuhinya. Ambil bayaran selalu lewat `useCollect`. Mobil tidak boleh hilang atau rusak karena disewa |
| `src/game/daytime.ts`, `climate-looks.ts`, `art.tsx` | Siang dan malam: pagi 05, siang 07, senja 17, malam 19, menurut jam perangkat, atau pilihan pemain di jendela Musim dan waktu (disimpan di `garage-sky`, bukan di simpanan game). Hanya tampilan, jangan diberi hadiah, karena jam perangkat bisa diubah. Tanah ditutup satu lapis warna (`veils`); toko dan pohon berdiri di atas lapisan itu dan mencampur warnanya sendiri lewat `veiled`, supaya jendela menyala tidak tertutup dan browser tidak perlu mencampur layar. Bangunan atau benda baru di `Town` yang berdiri di jalan harus menerima `sky` juga. Uji browser selalu memakai siang (`open.mjs`), kecuali uji S122. |
| `src/game/tasks.ts`, `quest.ts`, `missions.tsx` | Misi harian dan mingguan: 15 per hari dan sampai 15 per minggu. Lima yang pertama berasal dari `missionsOn` (katalog) dan `questsOn`, sisanya diisi `fill` dari `kinds` di `tasks.ts`. Fitur baru sebaiknya dapat satu baris di `kinds`: kejadian, kalimatnya, lalu ukuran `[jumlah, koin, level]` untuk hari dan minggu, plus ikon di `icons` pada `missions.tsx`. Hanya pakai kegiatan yang bisa diulang terus, muat dalam jatah harian kegiatannya, dan sudah terbuka di level itu; beri level lebih tinggi kalau butuh barang yang harus dibeli dulu. Levelnya dikunci saat hari dimulai (`today.level`). Id hadiah `all` berarti 5 misi, bukan semuanya, karena simpanan lama memakainya. |
| `src/game/bays.ts`, tab Lapak di `jobs-window.tsx` | Lapak khusus: ban, cat, mesin, interior. Setiap pekerjaan ada di tepat satu lapak (`specials`, diuji), jadi pekerjaan baru di `jobs` harus dimasukkan ke salah satunya. Lapak khusus adalah barang jenis `bay` di katalog; periksa lapak lewat `isBay` atau `kind === "bay"`, jangan lewat `item === "bay"`. Gambarnya di `art.tsx` hanya boleh berdiri di dua sisi belakang supaya mobil tidak tertutup, dan warna lantainya di `pads`. Mengubah lapak memakai aksi `refitBay`. Tidak ada simpanan baru. Layarnya S121. |
| `src/game/oval.ts`, `oval-window.tsx`, `oval-scene.ts` | Balapan oval (tab Oval di Balapan): 8 mobil, 4 sampai 5 putaran, satu pit stop. Cara kerjanya seperti drift: simulasi 60 langkah per detik, dan yang dikirim ke `finishOval` hanya pasangan langkah dan tombol (`moves`), jadi mesin game menghitung ulang seluruh balapan. Lawannya `pickFoes`: teman dari `duel.ts` dulu, sisanya pembalap kota. Setiap pengemudi komputer punya undian sendiri (`Mind.rnd`); jangan dipakai bersama, karena putar ulangnya jadi melenceng. Sirkuit baru: satu baris di `ovals`; `(laps - 1) / laps` harus lebih kecil dari `OVAL.tank`. Setelah mengubah angka, ukur lagi dengan `botMoves` untuk beberapa tingkat kepandaian. `oval-scene.ts` memakai benda dan tema dari `drift-scene.ts`, dan `turntables` di `drift-cars.ts` memotret semua mobil. Gas hanya lepas oleh jari yang menekannya, supaya tombol lajur bisa ditekan jari lain. Layarnya S117 sampai S120. |
| `src/game/gifts.ts`, `gift-window.tsx`, `gift-art.tsx` | Kado untuk tetangga (tombol Kado di peta kunjungan dan di panel tetangga). Selera, hari bahagia, pita, dan surat balasan ada di `gifts.ts`; satu-satunya aksinya `sendGift`. Kado baru: tambah satu baris di akhir `gifts` (surat memakai urutannya, jadi jangan disisipkan) dan gambarnya di `art` pada `gift-art.tsx`. Tetangga baru di `hood.ts` juga butuh baris di `tastes` dan satu barang `gift: "neighbor"` di katalog. Balasannya surat jenis `thanks` di `mail.ts`. Layarnya S107 dan S108. |
| `src/game/stats.ts`, `stats-window.tsx` | Halaman statistik dan rekor (Profil, tab Statistik). `tally` dipanggil sekali di akhir `run()` dan membandingkan simpanan sebelum dan sesudah aksi, jadi fitur baru yang memakai `happened(s, "race_run")` dan `earn` ikut tercatat sendiri. Uang dicatat di `pay()`; koin yang hanya dititipkan (tawaran lelang) harus lewat `move()`. Jenis kejadian baru: tambahkan ke satu kelompok di `habits` dan ke `Everything` di `stats-window.tsx`. Rekor baru: tambah id di `bestIds`, `records`, dan `useRecord`. Tidak ada hadiah di sini. Layarnya S109 sampai S113. |
| `src/game/share.ts`, `friends-window.tsx` | File garasi untuk teman, hanya untuk dikunjungi. Setiap isi file diperiksa dan disalin satu per satu di `cleanPal`. Data baru harus boleh kosong, supaya file lama tetap terbuka, dan harus disebut di teks "Isinya ..." pada jendela Teman serta di panduan, karena pemain perlu tahu apa yang dikirim |
| `src/game/duel.ts`, `duel.tsx` | Balapan lawan teman (tab Lawan teman di Balapan). Temannya hanya yang ada di dalam game: tetangga (`hood.ts`) dan kenalan kopdar (`kopdar.ts`); keduanya ikut sendiri lewat `buddies()`, jadi tetangga atau orang baru langsung bisa ditantang. Id balapan (`pal:teman:mobil:cara:tenaga`) berisi semuanya, jadi mesin game bisa menghitung ulang. Mode `even` menyamakan tenaga lewat `power` pada `Rival`; selalu baca tenaga lawan lewat `cat.rivalPower`, jangan `powerAt`. Teman yang kalah berlatih (`skillNow`), dan `duel.form` adalah nilai cara menyetir pemain. Setiap teman memberi koin sekali sehari, dicatat di `wins.by`. Layarnya S116 |
| `src/game/tires.ts` | Main ganti ban: langkah, urutan baut, waktu medali, dan hadiahnya. Semua tekanan lewat `press` |
| `src/game/trail.ts`, `trail-window.tsx`, `trail-map.tsx`, `trail-stops.tsx` | Petualangan peta: peta, hadiah, rintangan, dan isi toko dihitung dari jam, tanpa server. Setiap bagian punya satu toko, lalu satu rintangan; bagian 2 dan 3 punya satu rintangan lagi di persimpangan. `layOut` menaruhnya di atas peta yang sudah jadi dengan undian sendiri, jadi jangan mengubah urutan undian di `trailOf` atau `layOut`: peta yang sedang dimainkan pemain ikut berubah. Rintangan baru: satu baris di `blocks`, masukkan ke `onMap`, dan gambarnya di `Obstacle` (tiga potong yang hilang satu per satu). Barang toko baru: `goodsAt`, `trailBuy`, dan `about` di `TrailShop`. Rintangan dilewati lewat `clearBlock` (mesin menilai tiga tekanan jarum), toko lewat `trailBuy`, dan bawaan pemain disimpan di `pack`. Layarnya S21, S114, dan S115. |
| `src/game/story.ts` | Mode cerita: bab, tokoh, lawan, dan hadiah. Tambah bab hanya di akhir, sepuluh sekaligus (`journeys`). Urutan undiannya jangan diubah, karena perjalanan pemain ikut berubah |
| `src/game/synth.ts`, `sound.ts` | Efek suara dan musik, dibuat dari nada tanpa file audio |
| `src/game/api.ts` | Simpan dan baca progres di browser |
| `src/game/save.ts` | File cadangan: membuat, membaca, dan memeriksa isinya |
| `src/game/store.tsx` | Penghubung aturan ke tampilan, plus pesan kesalahan |
| `src/components/game/` | Layar dan jendela game |
| `src/components/ui/` | Komponen dasar. `car-layers.ts` adalah daftar lapisan gambar mobil |
| `src/game/car-facts.ts` | Cerita dan data mobil asli untuk jendela My Own Cars |
| `scripts/cars/` | Model 3D. `build.js` membuat mobilnya, `scene.js` memotretnya untuk `public/cars`, `live.js` memutarnya di jendela My Own Cars |
| `scripts/towns/` | Miniatur 3D kota untuk mode cerita dan latar balapan (`towns.js` bab 1 sampai 10, `nusantara.js` bab 11 sampai 20). `npm run towns` memotretnya ke `public/story` |
| `e2e/play.mjs` | Uji yang memainkan game di ukuran desktop dan HP. Fitur yang berdiri sendiri diuji di `e2e/more.mjs` |

## Pilih panduannya

- **Menambah atau memperbaiki mobil:** baca `references/mobil.md`. Prosesnya paling panjang dan paling sering dikoreksi pemilik.
- **Membuat APK Android:** pakai skill `garasi-gembul-apk`. Harus native, tanpa WebView.
- **Membuat versi Windows:** baca `README-WINDOWS.md`. Ditulis dengan Rust, tanpa browser, dan gambar mobil tidak boleh dikecilkan.
- **Menambah barang, lantai, dinding, misi, part, aturan, atau jendela baru:** baca `references/konten.md`.

## Aturan yang menjaga game tetap utuh

- **Progres lama harus tetap terbuka.** Pemain menyimpan game di browser dengan kunci `garage-save-v1`. Jangan menghapus atau mengganti `id` yang sudah ada di katalog, karena simpanan yang memakainya akan dianggap rusak. Kalau menambah kolom di `State`, beri nilai awal di `newGame` dan juga di `upgradeSave`, lalu periksa isinya di `check` dalam `save.ts` supaya file cadangan lama tetap bisa dipulihkan.
- **Uang dan hadiah hanya berubah di `engine.ts`.** Tampilan tidak menghitung sendiri. Dengan begitu aturan yang sama bisa dipindah ke server, dan klik ganda tidak membayar dua kali.
- **Beri `tag` berbeda pada `act(action, input, tag)`** untuk tombol yang berbeda. Aksi dengan tag sama dalam 0,6 detik dianggap klik ganda dan diabaikan.
- **Permainan yang ditahan dan ditekan bersamaan harus tahan dua jari.** Catat `pointerId` yang menekan pedal, dan lepaskan pedalnya hanya kalau jari itu yang terangkat (contoh: `gas` di `oval-window.tsx`). Tanpa itu, menekan tombol lain ikut melepas gas.
- **Jangan menaruh `-translate-1/2` langsung di `Button`.** Tombol bergeser sendiri saat ditekan, jadi posisinya melompat dan tekanan yang agak lama tidak berfungsi. Taruh posisinya di `span` pembungkus.
- **Balapan yang dihitung ulang tidak boleh memakai `Math.random` atau jam.** Semua undian berasal dari `seed`, dan setiap tokoh punya undiannya sendiri. Kalau hasil di layar dan di mesin game berbeda, periksa ini dulu.
- **Warna lewat token.** Komponen memakai kelas seperti `bg-surface` dan `text-muted`. Warna baru ditambahkan di `replica/design/tokens.json`, lalu `npm run tokens`. File gambar seperti `art.tsx`, `room-styles.tsx`, dan `photo.ts` boleh punya warna sendiri.

## Sebelum bilang selesai

Dari folder `app`, dengan game sedang berjalan untuk `e2e`:

```bash
npm test            # aturan game
npm run typecheck
npm run build
npm run e2e -- http://localhost:3000   # perlu Playwright. Di sesi cloud bisa lebih dari 15 menit, jadi jalankan di latar
PART=people npm run e2e -- http://localhost:3000   # satu bagian saja: more, people, tune, start, keepUp, atau music
```

Paling banyak dua uji browser sekaligus, dan jangan jalankan uji atau skrip gambar lain selama itu. Komputer yang penuh membuat klik melewati batas waktu, dan kata "satu" di hitungan start terlewat (game memang melewatinya kalau gambarnya telat 0,15 detik). Kalau ada yang gagal, ulangi seluruh bagian itu sendirian sebelum mengubah kode, dan jangan anggap lulus sebelum diulang.

Setelah `npm run build`, hentikan dulu `next-server` yang lama, baru jalankan `npm start`. Server lama menyajikan file yang sudah tidak ada, dan semua uji gagal dengan pesan "Ada yang macet".

Kegagalan baru dicetak di akhir, setelah semua bagian selesai. Untuk langkah uji yang baru ditulis, jalankan bagiannya saja dulu, baru uji penuh.

Lalu:

1. Lihat sendiri hasilnya lewat tangkapan layar di lebar 1440 dan 390 piksel. Uji otomatis tidak tahu apakah gambarnya jelek.
2. Kalau mengubah warna, jalankan `npm run contrast`.
3. Kalau menambah file gambar, jalankan `npm run preview` dan lihat jumlah filenya (angka yang tercetak termasuk 2 folder). Halaman artifact Claude menampung paling banyak 512 file, dan setiap mobil menambah 9. Dengan 43 mobil ada 503 file, jadi hanya muat satu mobil lagi. Sebelum mobil ke-45, gabungkan dulu beberapa lembar gambar.
4. Tulis yang baru untuk pemain di `app/src/game/versions.ts` (halaman Riwayat versi). Tulis fitur barunya juga di `README.md`, di "Urutan pengerjaan" pada `README-APK.md` dan `README-WINDOWS.md`, dan di `references/tahapan.md` skill APK, karena pemilik ingin keempatnya selalu ikut diperbarui. Perbarui baris terkait di `replica/features.csv` dan tambahkan catatan singkat di `replica/build-log.md`, sebelum bagian "Known limits".
5. Segarkan peta kode untuk APK: `node .claude/skills/garasi-gembul-apk/scripts/peta.mjs` dari folder utama.
6. Commit dan push ke `main`, karena pemilik bekerja langsung di sana dan sesi cloud bisa terhapus. Kalau sesi ini tidak boleh push ke `main`, push ke branch lain dan sebutkan nama branch-nya.

Setelah GitHub Pages dinyalakan pemilik, setiap push ke `main` juga memperbarui situs publik lewat `.github/workflows/situs.yml`. Jadi jangan push kode yang ujinya gagal.
