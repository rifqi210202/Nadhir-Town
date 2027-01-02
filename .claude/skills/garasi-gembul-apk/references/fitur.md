# Semua fitur Garasi Gembul

<!-- Dibuat oleh .claude/skills/garasi-gembul-apk/scripts/fitur.mjs. Jangan diedit, ubah skripnya lalu jalankan lagi. -->

Semua 104 fitur sampai v2.29. **Aturan** ada di `app/src/game`, **Layar** di `app/src/components/game`. Aksi dan isi simpanannya ada di `peta-kode.md`, semua file layar di `layar.md`.

## Inti permainan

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

## Mobil dan koleksi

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

## Balapan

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

## Usaha milik pemain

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

## Kota, teman, dan acara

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

## Hadiah, profil, dan kenangan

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

## Suasana, suara, dan layar

| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |
|---|---|---|---|---|
| v1.32 | Musik, efek suara, dan lagu sendiri | `sound`, `synth`, `songs` | `music-window` | Paling banyak 20 lagu pemain |
| v1.35 | Lima musim dan cuaca | `climate` | `climate-window`, `weather` | Berbeda dari `season.ts` (acara kalender) |
| v1.81 | Siang dan malam | `daytime` | `climate-window` | Hanya tampilan, tanpa hadiah |
| v2.21 | Pas di HP, tegak dan miring | `screen` | `screen-tools` | Diperiksa di 360 x 786 dan 786 x 360 |

## Riwayat 130 versi

Yang baru di atas. Diambil dari `app/src/game/versions.ts`. Keterangan di versi lama bisa sudah diganti versi sesudahnya.

### v2.29 Bengkel mobil milikmu sendiri (2027-01-02)

- Usaha baru: Bengkel Mobil. Beli lahannya di Toko, tunggu 24 jam atau percepat dengan gems, lalu gedungnya berdiri di peta. 1 sampai 10 kendaraan dikerjakan sekaligus dalam 3D, mengikuti ramainya.
- 102 layanan dalam 14 jenis: servis berkala, mesin, transmisi, rem, kaki-kaki, ban, kelistrikan, AC, bodi, kabin, mobil listrik, dan khusus truk serta bus. Truk dan bus membayar lebih mahal.
- Listriknya memakai token. Kalau habis, bengkelnya mati listrik dan tidak bisa menerima kendaraan baru sampai kamu mengisi token.
- Komplain pelanggan: lihat rekaman kameranya dulu, lalu minta maaf, beri surat peringatan, bela karyawanmu, atau pecat. Yang kelakuannya tidak wajar dipecat tanpa pesangon.
- Pelanggan yang puas memberi tip ke mekanik, dan akhir bulan karyawan yang kerjanya baik dapat bonus. Di semua usaha kamu bisa menaikkan gaji dan memberi bonus kapan saja.
- Semua usahamu punya rating dan ulasan di Peta Gembul. Bintangnya tampil di peta dan di judul jendela setiap usaha.

### v2.28 Spesialis kelistrikan mobil dan karyawan sungguhan (2027-01-02)

- Usaha baru: Spesialis Kelistrikan Mobil. Beli lahannya di Toko, tunggu dibangun atau percepat dengan gems, lalu gedungnya berdiri di peta. 10 mobil dikerjakan sekaligus dalam 3D, 1 sampai 3 teknisi per mobil mengikuti ramainya.
- 31 layanan kelistrikan, dari ganti aki sampai baterai mobil listrik, dan 9 macam upgrade lampu dari 17 merek. Makin bagus mereknya makin terang dan makin mahal.
- Pasang lampu di mobilmu sendiri dan lihat nyalanya di malam hari dalam 3D. Lampu eksklusif dan enam barang eksklusif bengkel hanya bisa dibeli dengan gems.
- Promo di hari, jam, dan potongan yang acak, dan biaya sungguhan: listrik, alat, lahan, pajak, lisensi scanner, limbah aki, dan gaji.
- Karyawan di semua usahamu sekarang seperti dunia nyata: pasang lowongan, tunggu surat lamaran, wawancara, lalu nego gaji. Mereka punya sifat dan semangat kerja, bisa minta naik gaji, dan bisa resign. Yang resign bisa dibujuk sekali.
- Setiap bulan ada gajian di semua usaha. Lihat dan bayar di Keuangan, tab Gajian, atau nyalakan Bayar otomatis.

### v2.27 Dealer mobil sport (2027-01-01)

- 13 dealer mobil sport di peta: Ferrari, Porsche (Jakarta dan Surabaya), Lamborghini, McLaren, Toyota GR, BMW M, MG, Maserati, Denza (Pluit dan BSD), Hyundai N, dan Audi. Gedungnya berbeda-beda. Ketuk tombol Dealer Sport di Peta kunjungan.
- 26 mobil baru dalam 3D, dari Toyota GR86 sampai Lamborghini Revuelto. Mobil listrik dan bensin dijual di dealer yang sama, dengan tanda masing-masing.
- Servis, tukar tambah, test drive, brosur, promo mingguan, dan HRD juga ada di setiap dealer sport. Mobil listrik mereknya mengecas gratis di sana.
- Galeri mobil punya pilihan Mobil sport berisi 40 mobil menurut merek, dan pasar punya tab Mobil Sport.
- Diperbaiki: di HP, seluruh isi Galeri mobil tidak bisa lagi tergeser ke samping sampai kosong.

### v2.26 Nama usahamu sendiri, arisan, dan touring (2026-12-31)

- Ganti nama bengkel dan semua usahamu dengan 3 gems. Tekan tombol pensil di jendela usahanya. Nama barunya langsung tampil di papan bangunan, di peta, dan di judul jendela.
- Setiap usaha sekarang punya toko sendiri: 112 barang dan paket dalam 3D yang laku sendiri, juga saat gamenya ditutup.
- Tiga kegiatan baru sehari di setiap usaha, dari menggosok bebek raksasa sampai menyetel klakson telolet.
- Layanan baru di cuci mobil, AC, derek, ambulans, truk, angkot, bus, audio, dan interior. Batik dan songket juga ada!
- Arisan: teman bisa mengajakmu kapan saja. Bayar iuran, kocok toplesnya, dan setiap orang pasti dapat satu kali.
- Touring antar kota di setiap libur panjang. Konvoi bareng teman ke kota acak, lalu pulang membawa koin, gems, XP, dan cap paspor.

### v2.25 Spesialis AC, side job, dan level 200 (2026-12-31)

- Usaha baru: Spesialis AC Mobil & Bus. Sampai 20 kendaraan diservis sekaligus dalam 3D: mobil, truk, angkot, travel, ambulans, dan bus, lengkap dengan alat AC 3D di setiap tempat.
- Sepuluh layanan, dari Isi Freon sampai Service AC Bus. Kerjakan sendiri, atau nyalakan mode Otomatis: bengkelnya tetap jalan sampai 4 jam waktu gamenya ditutup.
- Rekrut teknisi AC mobil, bus, dan transportasi. Promonya acak, dan tagihannya listrik tegangan tinggi, freon, perawatan alat, lahan, dan gaji.
- Side job: tab baru di Misi. Lamar pekerjaan sampingan dan nego gajinya: rendah, normal, tinggi, atau nekat.
- Level sekarang sampai 200, dengan hadiah di setiap level dan sepuluh mobil hadiah baru.
- Misi harian dan mingguan lebih banyak jenisnya, dan semuanya juga memberi XP. Misi mingguan yang besar memberi gems.

### v2.24 Kadang ramai, kadang sepi (2026-12-31)

- Pembeli di sepuluh usahamu sekarang datang acak: kadang sepi, kadang ramai sekali. Setiap usaha punya peruntungannya sendiri.
- Ramainya menyesuaikan keadaan: jam berangkat dan pulang kerja, malam, akhir pekan, hari libur, dan hujan.
- Papan dengan wajah pelanggan di setiap usaha menunjukkan ramainya sekarang, sebabnya, dan kapan berubah.
- Waktu ramai antrean dan pesanannya lebih banyak, bus lebih penuh, mobil mogok lebih sering, dan penyewa ambulans, truk, serta angkot membayar lebih.
- Toko di Kota usaha juga punya hari ramai dan hari sepi.

### v2.23 Spesialis Interior Mobil (2026-12-31)

- Usaha baru: Spesialis Desain Interior Mobil. Beli lahannya di Toko dengan koin atau gems, tunggu gedungnya jadi atau percepat dengan gems, lalu layani pelanggan.
- Delapan pekerjaan: jok, setir, dasbor, panel pintu, karpet, plafon, lampu ambient, dan paket lengkap.
- Empat belas bahan 3D dalam banyak warna, dari kain, kulit, suede, dan kayu sampai Alcantara, serat karbon, dan lampu bintang.
- Atap mobil terbuka, jadi kabinnya terlihat dalam 3D. Bahan dan warna yang kamu pilih langsung tampak. Berlaku untuk semua mobil.
- Kabin mobilmu sendiri juga bisa diganti dengan koin atau gems, dan ada nilai nyamannya dari 0 sampai 100.
- Toko interior punya karyawan, promo, dan tagihannya sendiri di jendela Keuangan.

### v2.22 Spesialis Audio Mobil (2026-12-31)

- Usaha baru: Spesialis Audio Mobil. Beli lahannya di Toko dengan koin atau gems, lalu pasang audio di mobil pelanggan. Mobil dan alatnya 3D.
- Delapan layanan, dari head unit sampai Paket Full Audio, dengan delapan merek: Sony, Kenwood, Venom, Pioneer, JBL, Rockford Fosgate, Alpine, dan Focal.
- Mobilmu sendiri juga bisa dipasangi audio. Tekan Tes suara untuk mendengar bedanya.
- Buka lowongan teknisi, tuner, dan kasir. Pada hari yang acak ada promo yang membuat pelanggan lebih ramai.
- Tombol baru di garasi: Keuangan. Isinya listrik, air, dan gaji toko audio, pajak, riwayat, dan peringatan kalau koinmu hampir habis.
- Mulai level 5 ada pajak mobil, bangunan, usaha, reklame, dan barang mewah. Tagihannya datang tiap Senin, bisa dibayar otomatis, dan paling banyak 15% dari koin yang masuk.

### v2.21 Pas di HP (2026-12-31)

- Semua layar disusun ulang untuk HP Android zaman sekarang yang panjang, baik ditegakkan maupun dimiringkan.
- Garasi lebih lega: tombol bulat berdiri di tepi layar dan tidak menutupi mobil.
- Saat HP dimiringkan, tab pindah ke bilah judul, jadi toko, dealer, dan jendela lain mendapat lebih banyak tempat.
- Peta kunjungan dan test drive memenuhi layar. Panah kecil di bawah jendela memberi tahu kalau isinya masih ada.
- Kartu tetangga tidak lagi menutupi tombol Pulang saat HP dimiringkan.
- Di sekolah mengemudi, HP yang dimiringkan sekarang punya tombol Ulang dari awal, Lihat contoh, dan Coba sendiri.
- Ketukan ganda di Mystery Box dan Pasar mobil tidak lagi mengenai tombol di bawahnya, jadi koin tidak terpakai tanpa sengaja.

### v2.20 Distrik Bensin (2026-12-30)

- Distrik Bensin di Peta kunjungan: 34 dealer merek mobil bensin, masing-masing dengan gedung yang berbeda, ditambah pom bensin dan pasar ban.
- 115 mobil bensin baru yang gembul dalam 3D, dari Daihatsu Ayla sampai Lamborghini Revuelto. Setiap mobil bertanda Bensin.
- Setiap dealer bensin punya brosur harga, promo mingguan, tukar tambah, dan servis: oli, tune-up, aki, isi bensin, ban, dan velg.
- Test drive gratis 3 kali sehari di setiap dealer bensin, juga di Ferrari. Dealer listrik tetap tanpa batas.
- HRD sekarang ada di semua dealer: pelamar baru setiap bulan game, nego gaji, dan karyawan yang resign.
- Mobil bensin punya tab sendiri di Pasar mobil, bagian sendiri di Galeri mobil, dan booth di Pameran Mobil, yang sekarang punya 59 booth.

### v2.19 Karier Formula 1 (2026-12-30)

- Arena F1 di Peta kunjungan: Career Mode tanpa batas waktu dengan tiga kejuaraan terpisah, Easy, Medium, dan Hard. Setiap musim 8 balapan di 8 sirkuit yang berbeda.
- Sebelas mobil F1 gembul dalam 3D, dari Haas VF-26 yang termurah sampai Ferrari SF-26. Semuanya ada di Galeri mobil.
- Balapan 3D dengan 12 mobil: slipstream, tombol Boost dengan baterai, pit stop wajib, dan kamera helm.
- Lima upgrade di setiap mobil: mesin, ban, aero, sasis dan rem, serta kru dan pit stop. Biaya operasional tertulis sebelum kamu membayar, dan semua yang finis dibayar.
- Juara dunia mendapat Piala Dunia, piala juara, gelar profil, bonus besar, dan Champion Special F1 berlivery emas yang tidak pernah dijual.
- Garasi F1-mu di peta memajang semua mobil F1 milikmu, lengkap dengan lemari piala 3D. Garasi 11 lawan di sekitarnya bisa diintip.

### v2.18 Karier NASCAR (2026-12-30)

- Arena NASCAR di Peta kunjungan: Career Mode dengan tiga kejuaraan terpisah, Easy, Medium, dan Hard. Setiap musim 8 balapan di 8 sirkuit yang berbeda.
- Balapan 3D dengan 15 mobil: drafting, pit stop empat ban, posisi langsung di layar, dan peluang overtime 25%.
- Empat mobil NASCAR gembul: Chevrolet Camaro ZL1, Ford Mustang Dark Horse, Toyota Camry XSE, dan Ram Truck. Mobilnya berdiri di garasimu, dan semuanya terlihat di Galeri mobil.
- Delapan upgrade masing-masing 5 tingkat, kru pit, dan empat pelatih balap. Biaya setiap balapan tertulis sebelum kamu membayar.
- Tiga besar mendapat piala emas, perak, atau perunggu untuk Galeri Piala 3D. Juara dunia mendapat piala besar, gelar profil, bonus koin dan gems, dan mobil berlivery emas yang tidak pernah dijual.
- Garasi 14 pembalap lain di sekitar arena bisa dikunjungi: lihat mobil, statistik, dan pialanya.

### v2.17 Harga Terkunci dan Teman Secret (2026-12-30)

- Dealer Ferrari dan 36 dealer mobil listrik mengubah harganya setiap 6 bulan game, yaitu 6 minggu sungguhan. Setiap dealer punya jadwal sendiri, dan harganya bisa naik atau turun.
- Brosur yang dibawa pulang dari showroom mengunci harganya selama 6 bulan game. Belinya memakai harga di brosur, atau harga dealer kalau sedang lebih murah.
- Setiap brosur di tas menunjukkan sisa waktunya. Sesudah habis, tertulis Harga diperbarui, dengan panah dan persen naik atau turunnya.
- Teman Secret: Fitra Eri, Ridwan Hanif, Motomobi, dan Arief Muhammad kadang muncul di Kopdar, Sunmori, atau Pameran Mobil. Peluangnya 3 sampai 5% per orang setiap datang.
- Kontak Teman: simpan nomor teman kopdar dan teman Secret, lengkap dengan tempat pertama bertemu. Yang belum ditemukan tampil sebagai ??? dengan petunjuk.
- Kunjungi garasi teman Secret: lihat empat mobil koleksinya dalam 3D, minta cap kenangan, dan ajak balapan.

### v2.16 Kuis Booth, Brosur, dan HRD (2026-12-30)

- Setiap booth pameran punya kuis singkat dengan hadiah gratis, tanpa harus beli mobil. 49 merek, 49 daftar hadiah: koin, gems, bensin, token listrik, stiker baru, voucher servis, kupon mobil, dan test drive VIP.
- Kuis bisa diikuti sekali per booth di setiap pameran, lima kuis sehari. Selalu ada hadiah, dan makin banyak jawaban benar makin bagus.
- Brosur Harga Mobil di setiap booth dan di setiap showroom: semua mobil merek itu, dengan Harga Pameran dan Harga Showroom berdampingan.
- Fitur baru: Tas, di sebelah peti di garasi. Tekan Bawa pulang di brosur mana pun, lalu baca lagi di rumah, lengkap dengan harga di hari kamu mengambilnya. Kupon dan voucher dari kuis juga terlihat di sana.
- Tab HRD di 36 dealer Distrik EV. Setiap bulan, yaitu satu minggu sungguhan, ada karyawan yang resign dan ada pelamar baru.
- Nego gaji dengan pelamar dan karyawan. Peluang diterima terlihat sebelum kamu menawar. Kamu dapat honor untuk setiap orang yang diterima, dan dealer dengan reputasi bagus memberi diskon servis.

### v2.15 Pameran Mobil Gembul (2026-12-30)

- Gedung pameran baru di Peta kunjungan. Sekali setahun, 26 Desember sampai 25 Januari, 49 merek membuka booth 3D di dalamnya: semua merek bensin, Ferrari, dan 36 merek mobil listrik, lengkap dengan kru yang menyambutmu.
- Tiket masuknya dibeli di loket dan berlaku satu hari: 150 koin di hari biasa, 500 koin di hari Sabtu dan Minggu.
- Perang harga: merek saling membalas promo setiap hari. Harga lama dicoret, potongannya terlihat, satu mobil di tiap booth lebih murah lagi, dan tiga hari terakhir paling murah. Mobil pameran dijual lagi menurut harga promonya.
- Test drive gratis untuk semua mobil di booth, dan tukar tambah dengan bonus kecil kalau mereknya sama.
- Setiap mobil dari pameran datang dengan merchandise: 12 stiker yang tidak dijual di toko mana pun.
- Jadi kru pameran: tunjukkan booth yang tepat kepada 6 pengunjung, sampai 3 shift sehari, digaji koin oleh penyelenggara.

### v2.14 Layanan Dealer (2026-12-30)

- Semua 37 dealer, Ferrari dan 36 merek listrik, sekarang punya bay servis dan jalur test drive 3D yang menyatu dengan gedungnya. Putar, perbesar, atau lihat seluruh dealernya.
- Test drive gratis: bawa mobil yang sedang dipajang keluar gerbang dan putari dealernya. Boleh diulang sesukamu, juga untuk mobil di atas levelmu.
- Servis di dealer langsung jadi tanpa menunggu. Pilih sendiri bagiannya. Setiap merek punya tarif sendiri, dan merek mewah lebih mahal.
- Mobil punya tiga bagian servis baru: spooring, aki, dan oli transmisi. Di mobil listrik itu rotasi ban, software BMS, serta motor dan port cas. Di mobil lamamu ketiganya mulai dari baru.
- Promo yang berganti setiap minggu di setiap dealer: diskon servis, servis bonus, nilai tukar tambah lebih tinggi, atau cashback.
- Tukar tambah: tukar mobilmu dengan mobil di dealer dan bayar selisihnya saja. Mobil merek sendiri dihargai lebih tinggi, dan semua hitungannya terlihat.

### v2.13 Cuci Mobil Kinclong (2026-12-30)

- Usaha baru di Toko, tab Lahan usaha: Cuci Mobil Kinclong, terbuka di level 4. Dibangun 12 jam, atau langsung jadi dengan gems, lalu muncul di Peta kunjungan.
- Tempatnya 3D dan bisa diputar: sepuluh tempat cuci dengan busa, air, sikat, pekerja, dan mobil pelanggan yang asli.
- Cuci satu mobil atau sampai sepuluh sekaligus, dengan satu, dua, atau tiga pekerja per mobil. Pelanggan lebih ramai sore hari dan akhir pekan, dan sepi waktu hujan.
- Harganya mengikuti ukuran mobil dan paketnya: Cuci Kilat, Salju Tebal, Cuci + Wax, atau Detailing Komplit.
- Ada biayanya juga: sabun, upah pekerja, dan tagihan listrik. Kalau tagihannya penuh, listriknya padam sampai kamu bayar.

### v2.12 Ban EV dan Pelek Baru (2026-12-30)

- Mobil listrik sekarang punya ban sendiri: enam ban EV dengan hambatan gulir rendah, sisi yang licin, dan lis bercahaya. Baterainya 5 sampai 40% lebih awet, dan Cengkeram Torsi membuat kampas rem lebih awet juga.
- Ban bensin hanya untuk mobil bensin, dan ban EV hanya untuk mobil listrik. Ban bensin yang sudah terpasang di mobil listrik dilepas, dan koinnya kembali penuh.
- Sepuluh pelek baru dengan koin, dari Palang Enam sampai Permen Biru, untuk semua mobil bensin dan listrik.
- Lima pelek eksklusif yang hanya bisa dibeli dengan gems: Emas Sultan, Kelopak Mawar, Titan Bara, Kristal Ungu, dan Galaksi.
- Rak pelek dan ban punya penyaring dan tanda, jadi langsung terlihat mana yang cocok. Ban EV juga dipakai di permainan Ganti ban.

### v2.11 Mobil Lebih Tajam (2026-12-30)

- Semua mobil digambar ulang. Catnya memantulkan langit dan jalan, kacanya gelap, dan garis pintu serta kapnya terlihat jelas.
- Peleknya sekarang punya kedalaman, dengan cakram rem di belakang jari-jarinya dan ban yang bertekstur.
- Bentuknya tetap gembul, tapi lebih panjang dan rendah, seperti proporsi mobil aslinya.
- Mini Cooper, VW Beetle, AE86, Mustang, Skyline R34, dan Hilux punya muka dan ekor baru yang lebih mirip aslinya.
- Mobil listrik, travel, ambulans, truk, dan angkot ikut memakai cat, kaca, dan pelek yang baru.

### v2.10 Bus Listrik (2026-12-30)

- 40 dari 90 bus sekarang bus listrik, dengan baterai di atap dan lampu hijau. Sisanya 50 bus bensin.
- Terminal Bus punya dua tab: Bus Bensin dan Bus Listrik. Setiap armada bisa sampai 20 bus dan berangkat sendiri-sendiri, di trayek yang sama.
- Satu bus listrik biasa gratis untuk semua yang punya Terminal Bus.
- Bensin dan baterai bus bisa habis, jadi isi dulu sebelum berangkat lagi. Mengecas lebih murah, dan biaya sewa jalan bus listrik juga lebih murah.
- Bus dengan mesin yang tidak dijual lagi diganti gratis dengan mesin yang harganya sama atau lebih mahal. Bodi dan liverynya tetap.

### v2.09 Terminal Bus (2026-12-29)

- Usaha baru di Toko, tab Lahan usaha: Terminal Bus, terbuka di level 7. Satu bus biasa gratis, dan PO-mu bisa punya sampai 20 bus.
- Trayek AKAP Jakarta – Bandung bolak-balik, lalu Cirebon, Semarang, Yogyakarta, Solo, Surabaya, dan Malang. Berangkatkan 1–1, 2–2, 3–3, atau semuanya sekaligus.
- 90 bus 3D dalam lima kelas: SDD, UHD, SHD / XHD, MHD / HD, dan Sleeper. Beli atau tukar tambah dengan koin atau gems.
- Enam livery yang bisa diganti gratis, dari Mega Mendung sampai Elang Emas, dan telolet dengan enam nada.
- Semua bus ada di Galeri mobil menurut kelasnya, abu-abu sampai kamu punya. Bus yang sedang di jalan mengosongkan tempatnya di Garasi usaha sampai kembali.

### v2.08 Garasi Angkot (2026-12-29)

- Usaha baru di Toko, tab Lahan usaha: Garasi Angkot, terbuka di level 5. Satu Oplet Morris gratis, dan kamu bisa punya sampai 20 angkot.
- 19 model angkot 3D, dari Oplet dan Bemo sampai HiAce dan MAB Niaga EV. Beli atau tukar tambah dengan koin atau gems.
- Rutenya di Jakarta dan Tangerang: Kampung Melayu, Blok M, Kalideres, Ciledug, Cikokol, BSD, sampai Bandara Soetta.
- Angkot listrik lebih hemat, dibayar lebih mahal, dan punya pesanan sendiri seperti Mikrotrans EV dan Feeder Kota.
- Semua angkot ada di Galeri mobil, abu-abu sampai kamu punya. Yang kamu punya berdiri di Garasi usaha dan Koleksi, juga selagi disewa.

### v2.07 Kota baru (2026-12-29)

- Seluruh kota di Peta kunjungan dibangun ulang dalam 3D: jendela, pintu, etalase, AC di atap, pohon, lampu jalan, mobil, dan orang yang lewat. Tetap kartun dan gembul.
- Tata letaknya rapi: setiap tempat punya bloknya sendiri di antara jalan dua lajur, dan Distrik EV menyambung langsung ke kota.
- Ke-36 dealer mobil listrik tetap berbeda bentuknya, sekarang jauh lebih detail. Ada juga taman, danau, dan taman bermain.
- Peta bisa diperbesar lebih dekat lagi. Usahamu tetap di tempatnya, dan progresmu tidak berubah.

### v2.06 Balapan mobil listrik (2026-12-29)

- Mobil listrik dan mobil bensin sekarang balapan terpisah, di semua balapan. Pilih kelasnya di bagian atas jendela Balapan.
- Kelas listrik punya lawan, kejuaraan, piala, patungan, rekor, dan hadiah sendiri. Kemajuanmu di kelas bensin tetap ada.
- Di mode cerita, tantangan, lawan teman, dan petualangan peta, lawanmu datang dengan jenis mobil yang sama dengan mobilmu.
- Di taruhan mobil kelas listrik, yang dipertaruhkan dan yang dimenangkan sama-sama mobil listrik.

### v2.05 Servis mobil listrik (2026-12-29)

- Mobil listrik tidak lagi ganti oli dan busi. Yang diservis sekarang: cek baterai, cek pendingin, kampas rem, dan saringan kabin. Harga dan lamanya tetap.

### v2.04 Baterai dan SPKLU (2026-12-29)

- Mobil listrik sekarang memakai baterai, bukan bensin. Isinya sama seperti sebelumnya, dan jeriken hanya untuk mobil bensin.
- SPKLU berdiri di Distrik EV pada Peta kunjungan, dengan tiga kecepatan: Biasa, Cepat, dan Kilat. Makin cepat makin mahal, dan bisa dibayar dengan koin atau gems.
- Alat cas mobil listrik untuk garasimu, 3.000 koin atau 6 gems. Listriknya prabayar: beli token 20, 50, atau 100 kWh, dan isinya masuk ke meteran garasi. Kamu mulai dengan 20 kWh gratis.
- Mau gratis dan cepat? Bawa mobil listrikmu ke dealer mereknya sendiri, misalnya BYD ke Dealer BYD.

### v2.03 Distrik EV (2026-12-29)

- Distrik EV di peta: 36 dealer mobil listrik, tiap merek dengan gedungnya sendiri. Setiap dealer memajang 1 sampai 3 mobil, dan berganti tiap hari.
- 107 mobil listrik gembul dalam 3D. Pasar mobil punya tab Mobil Listrik, dan di galeri mobil yang belum kamu punya berwarna abu-abu.

### v2.02 Garasi usaha (2026-12-29)

- Mobil travel, ambulans, truk Nadh Truck, dan mobil derekmu sekarang punya tempat di garasimu: tekan tombol truk di kiri bawah. Yang sedang disewa tetap terlihat, lengkap dengan sisa waktunya.
- Kendaraan usahamu juga masuk ke Koleksi, tab Koleksi mobil, dipisah menurut jenisnya.
- Galeri mobil bertambah 18 kendaraan usaha, jadi semuanya 61. Pilih jenisnya di atas: mobil pribadi, mobil travel, ambulans, truk sewa, atau mobil derek. Kendaraan usaha yang belum pernah kamu punya masih abu-abu.
- Semuanya bisa diputar dan diperbesar dalam 3D.

### v2.01 Asuransi mobil (2026-12-29)

- Menara Asuransi berdiri di Peta kunjungan mulai level 5. Ada enam perusahaan dengan maskot 3D: Hemat Aman, Payung Teduh, Tameng Gajah, Gembul Proteksi, Kilat Klaim, dan Sultan Proteksi.
- Sesekali mobilmu kena musibah di jalan: lecet, kaca retak, spion dicuri, bumper penyok, tertimpa dahan, kebanjiran, atau tabrakan. Kira-kira sekali setiap 8 sampai 15 kali jalan.
- Ajukan klaim ke asuransimu, bayar bengkel, atau perbaiki sendiri. Memperbaiki sendiri selalu gratis, hanya lebih lama.
- Asuransinya 7 atau 30 hari untuk satu mobil. Tanpa klaim, perpanjangannya lebih murah sampai 30%.

### v2.00 Nadh Truck (2026-12-29)

- Usaha baru: Nadh Truck, truk untuk disewakan. Lahannya dijual di Toko mulai level 7. Gudangnya dibangun 14 jam di tempat acak di Peta kunjungan, atau langsung jadi dengan gems.
- Awalnya kamu dapat satu Mitsubishi Colt L300 gratis. Sisanya ditambah atau diganti dengan koin atau gems: Toyota Hilux Rangga, Toyota Dyna, Isuzu Elf Giga, Hino Dutro, Mitsubishi Fuso, sampai UD Trucks. Semuanya 3D dan gembul.
- Bak dan livery truknya berganti sesuai penyewanya: sayuran, bahan bangunan, ayam, kambing, domba, sapi, paket, minimarket, supermarket, pindahan, ikan, sampai panggung konser.
- Buka food truck: jual kopi di kampus dan konser, atau jajanan di sekolah dan pasar malam. Punya sampai 20 truk, satu truk untuk setiap penyewa, dan semuanya bisa jalan bersamaan.

### v1.99 Sewa ambulans (2026-12-29)

- Usaha baru: rumah sakit dengan ambulans untuk disewakan. Lahannya dijual di Toko mulai level 6, lalu rumah sakitnya dibangun di Peta kunjungan.
- Beli ambulans pertamamu, Mitsubishi Colt L300, lalu sewakan: antar pasien, siaga konser, sampai jaga malam di klinik.
- Ganti ke Suzuki APV, Daihatsu Gran Max, Hyundai Starex Mover, Toyota Hiace, sampai Toyota Alphard 2026. Semakin bagus mobilnya, semakin mahal sewanya.

### v1.98 Beli lahan dulu (2026-12-29)

- Usahamu sendiri, taxi online, travel, dan derek, sekarang butuh lahan. Belinya di Toko, tab Lahan usaha. Menu Mobil sekarang bernama Toko.
- Setelah dibeli, gedungnya dibangun di tempat acak di Peta kunjungan. Tunggu 3 sampai 12 jam dan lihat dindingnya naik, atau percepat dengan gems.
- Usaha yang sudah kamu jalankan sebelumnya tidak perlu dibeli lagi.

### v1.97 Usaha travel (2026-12-29)

- Kamu punya usaha travel! Kantornya ada di Peta kunjungan, terbuka di level 4. Berangkatkan mobil dari Jakarta ke Bandung atau sebaliknya, lalu ambil untungnya.
- Mulai dengan satu Isuzu Elf gembul. Dari untungnya kamu bisa menambah sampai lima mobil dan menggantinya dengan Toyota Hiace.
- Ongkosnya murah di hari biasa, lebih mahal di akhir pekan dan hari libur, dan ada promo dengan tanggal dan potongan acak.
- Peta kunjungan sekarang bisa digeser, diperbesar, dan diperkecil, jadi gedungnya tidak berdesakan lagi.

### v1.96 Makin gembul (2026-12-29)

- Semua mobil sekarang lebih gembul: badannya lebih pendek dan menggembung, atapnya melengkung, ban dan peleknya lebih besar.
- Gembulnya mengikuti jenis mobilnya: Alphard dan Kombi tinggi, Fortuner dan SUV lain besar, Ferrari dan mobil sport rendah dan lebar, mobil kecil bulat seperti bola.
- Bentuk barunya tampil di mana-mana: garasi, toko, balapan, drift, sekolah mengemudi, taxi online, dan foto 3D.

### v1.95 Peta lebih lega (2026-12-29)

- Peta kecil di taxi online tidak lagi menempel pada kotak rating.
- Kotak ratingnya lebih kecil, jadi jalannya lebih terlihat.

### v1.94 Gembul di mana-mana (2026-12-29)

- Di HP dan browser yang kartu grafisnya tidak bisa dipakai, mobil di sekolah mengemudi dan taxi online sekarang gembul seperti di garasi, dengan bentuk, livery, pelek, ban, body kit, dan pelatnya sendiri.
- Sekolah mengemudi dan taxi online berjalan lagi di versi satu halaman.

### v1.93 Sekolah selalu 3D (2026-12-29)

- Lapangan sekolah mengemudi sekarang tampil 3D juga di HP dan browser yang kartu grafisnya tidak bisa dipakai, dengan kerucut, rambu, lampu merah, dan garasinya.
- Kalau gambar 3D berhenti di tengah pelajaran, pelajaranmu tetap lanjut.

### v1.92 Taxi selalu 3D (2026-12-29)

- Kota taxi online sekarang tampil 3D juga di HP dan browser yang kartu grafisnya tidak bisa dipakai. Denah datar dari atas sudah tidak ada.
- Kalau gambar 3D berhenti di tengah jalan, perjalananmu tetap lanjut.

### v1.91 Taxi online (2026-12-29)

- Kantor taxi online berdiri di Peta kunjungan, mulai level 3. Kamu bisa menarik penumpang kapan saja, sebanyak yang kamu mau.
- Kamu menyetir mobilmu sendiri di kota 3D, dengan lampu merah, mobil lain, dan peta mini yang menunjukkan jalan.
- Pilih satu dari tiga order. Ada penumpang yang buru-buru dan ada yang minta santai, dan tip mereka dua kali lipat.
- Penumpang memberi rating sampai 5,0. Menabrak, menerobos lampu merah, naik trotoar, dan terlambat menurunkannya.
- Tarif naik di jam sibuk dan malam hari. Ada bonus untuk 3, 6, dan 10 penumpang sehari, dan lima pangkat mitra dengan tarif yang makin tinggi.
- Ada juga 3 misi, 2 gelar, dan tugas harian baru.

### v1.90 Sekolah mengemudi (2026-12-29)

- Ada gedung baru di Peta kunjungan: Sekolah mengemudi, mulai level 2. Kamu menyetir mobilmu sendiri di lapangan latihan 3D.
- Dua belas pelajaran: zig-zag, rem mendadak, parkir maju, mundur, dan paralel, rambu dan lampu merah, putar balik, angka delapan, sampai ujian akhir.
- Setir, gas, rem, dan mundur kamu pegang sendiri, dengan jari atau papan ketik. Kameranya bisa dari belakang mobil atau dari atas.
- Bingung? Tekan Contoh, dan Pak Sabar menyetir dulu di depanmu.
- Nilai mulai dari 100 dan berkurang kalau menyenggol kerucut atau menerobos lampu. Setiap bintang baru dibayar koin.
- Kumpulkan SIM Perunggu, Perak, dan Emas dengan fotomu sendiri. Ada juga 3 misi, 3 gelar, dan tugas harian baru.

### v1.89 Uji tenaga (2026-12-29)

- Mobilmu naik ke atas rol di bengkel uji 3D. Tahan gasnya, dan roda penggeraknya berputar di atas rol sementara grafik tenaganya digambar di layar besar. Buka Acara, tab Uji tenaga, mulai level 5.
- Lepas gasnya di kotak hijau untuk tiga bintang. Kalau terlalu lama, mesinnya kena pembatas putaran dan knalpotnya meletup.
- Hasilnya grafik tenaga dan torsi. Uji lagi setelah upgrade mesin, dan garis putus-putus menunjukkan tenaga sebelumnya.
- Tangga tenaga dari 200 sampai 950 HP. Setiap anak tangga membayar koin sekali, dan yang tinggi juga gems.
- Menguji gratis dan tidak memakai bensin. Tiga uji yang bagus setiap hari dibayar koin.
- Dua misi baru, tugas harian dan mingguan baru, dan gelar Penjinak Badai.

### v1.88 Roda berputar (2026-12-28)

- Roda semua mobil berputar di semua balapan: balapan kota, cerita, teman, kejuaraan, taruhan, Grand Prix tim, drift, oval, dan drag jarak.
- Putarannya mengikuti laju mobil. Pelan saat berangkat, dan jari-jari peleknya kabur saat kencang.
- Roda belakang selip lebih dulu saat gas ditahan di garis start dan saat mobil meluncur di balapan drift.
- Pelek dan ban dari toko ikut berputar, juga di perjalanan Sunmori.
- Velg bawaan VW Beetle, VW Kombi, Mini Cooper, dan Fiat 500 punya lubang angin seperti mobil lama yang asli.

### v1.87 Drag jarak (2026-12-28)

- Balapan lurus dengan jarak sungguhan: 500 m, 750 m, 1 km, 1,25 km, 1,5 km, 1,75 km, dan 2 km. Buka Balapan, tab Drag jarak.
- Lintasannya 3D. Kamu melihat mobilmu dari belakang, dengan tribun penonton, papan jarak, dan gerbang finis. Setiap jarak ada di tempat yang berbeda.
- Mobilmu punya enam gigi dan tabung nitro. Jarak yang lebih jauh memberi lebih banyak tabung.
- Setiap jarak punya tiga lawan. Kalahkan semua 21 lawan untuk Trofi Raja Drag dan gelar baru.
- Waktu terbaikmu tercatat di setiap jarak, dan ada misi harian dan mingguan baru.

### v1.86 Pesta Tahun Baru (2026-12-28)

- Pesta Tahun Baru berlangsung sampai 4 Januari. Tekan tombol kembang api di atas garasi, atau buka Acara, tab Tahun Baru.
- Jalur hadiah memberi koin, gems, dan Menara Jam Tahun Baru. Di ujungnya kamu memilih satu mobil emas: Toyota Supra, Nissan Skyline, atau Lamborghini Countach.
- Tepat tengah malam 1 Januari terbuka kado 20.270 koin dan 10 gems. Hitung mundurnya ada di layar acara.
- Setiap hari kamu bisa menyalakan sepuluh roket di atas kota. Tekan tepat saat roket melewati cincin emas untuk ledakan yang paling besar.
- Hadiah yang sudah kamu capai tidak hangus. Masih bisa diambil setelah pestanya selesai.

### v1.85 Rakit mesin 3D (2026-12-28)

- Orang membawa mesin yang terbongkar, dan kamu yang merakitnya. Buka Acara, tab Rakit mesin, mulai level 6.
- Mesinnya 3D dan bisa kamu putar dengan jari. Pasang kruk as, piston, sabuk timing, busi, dan yang lain dalam urutan yang masuk akal. Awas, ada bebek karet di dalam kotaknya.
- Kencangkan baut dan setel timing pada saat yang tepat, lalu hidupkan. Pistonnya bergerak, sabuknya berputar, dan suaranya sesuai jenis mesinnya.
- Ada lima mesin, dari 4 silinder sampai V12, dengan rak bintang, lima sebutan, misi baru, dan latihan tanpa batas.

### v1.84 Mobil derek 3D (2026-12-28)

- Ketiga truk derek sekarang model 3D dengan wajahnya masing-masing, difoto dari sudut yang sama dengan mobil yang mogok.
- Di jalan, mobilnya mundur ke pengait lalu moncongnya terangkat. Jalan, rumah, dan pohonnya juga 3D.

### v1.83 Mobil derek (2026-12-28)

- Mobil orang mogok di kota, dan sekarang kamu bisa menjemputnya. Pangkalan derek ada di Peta kunjungan, mulai level 5.
- Cari jalan tercepat lewat macet, jalan yang ditutup, dan gang sempit. Pulangnya harus lewat jalan lain, karena gang tidak muat kalau ada mobil di belakang.
- Kaitkan dua rantai saat jarumnya di hijau. Jalan yang cepat dan rantai yang pas memberi sampai 3 bintang.
- Ada tiga truk derek, lima sebutan dengan hadiah gems, dan misi menderek yang baru.

### v1.82 Sewakan mobilmu (2026-12-28)

- Mobil yang menganggur bisa disewakan. Buka Pasar mobil, tab Sewakan, mulai level 4. Mobil dari gudang dan lantai 2 juga boleh.
- Ada empat orang di loket, dan setiap 4 jam datang orang baru. Mereka menyewa 2, 6, 12, atau 24 jam.
- Mobil yang sesuai keinginan penyewa dibayar 40% lebih banyak, dan mobil bersih 10% lebih banyak. Penyewa yang puas memberi sampai 3 bintang.
- Makin banyak bintang, makin terkenal rentalmu, dan semua penyewa membayar lebih. Mobilnya selalu kembali, dan bayarannya menunggu.

### v1.81 Siang dan malam (2026-12-28)

- Garasimu sekarang punya pagi, siang, senja, dan malam, mengikuti jam perangkatmu.
- Saat gelap, lampu jalan dan jendela kota menyala, bintang terlihat dari jendela garasi, dan kunang-kunang keluar kalau tidak hujan atau bersalju.
- Lebih suka selalu siang atau selalu malam? Tekan gambar musim di atas garasi dan pilih sendiri.
- Lantai atas, garasi tetangga, dan balapan di kotamu ikut suasana yang sama. Kamera juga langsung memilih suasana yang cocok.

### v1.80 Misi jauh lebih banyak (2026-12-28)

- Sekarang ada 15 misi setiap hari dan sampai 15 misi setiap minggu, dulu 5. Isinya diambil dari lebih dari 200 jenis dan disesuaikan dengan level kamu.
- Misinya juga tentang drift, oval, kuis, bioskop, garasi impian, kado, rongsokan, peti emas, lapak khusus, dan masih banyak lagi.
- Hadiah tambahan baru setelah 8 dan 12 misi, dengan gems. Tiga misi yang tidak kamu suka boleh dilewati.
- Tombol Ambil semua hadiah mengambil semuanya sekali tekan.
- Misi membantu tetangga sekarang menghitung setiap tugas. Dulu harus membereskan satu rumah penuh, dan di level awal misinya tidak bisa selesai.

### v1.79 Lapak khusus (2026-12-28)

- Empat lapak khusus: ban, cat, mesin, dan interior. Pekerjaan yang cocok selesai 25% lebih cepat dengan bayaran yang sama.
- Ubah lapak yang sudah ada lewat tab Lapak di jendela pekerjaan, tanpa perlu tempat baru. Atau beli yang baru lewat Tata.
- Setiap lapak punya warna lantai dan peralatannya sendiri, dan pekerjaan yang cocok ditandai petir.
- Dua misi baru dan satu gelar baru: Bos Empat Lapak.

### v1.78 Balapan oval dan pit stop (2026-12-28)

- Balapan baru: 8 mobil, 4 sampai 5 putaran, di 4 sirkuit oval. Buka Balapan lalu Oval, mulai level 6.
- Lawannya teman-temanmu di dalam game, dengan mobil mereka sendiri. Pindah lajur dan pakai slipstream untuk menyalip.
- Pit stop kamu kerjakan sendiri: ganti empat ban tepat waktu sambil bensin diisi. Kru balapmu ikut membantu.
- Misi, gelar, dan rekor putaran tercepat yang baru.
- Jarum drift sekarang bergerak benar untuk pemain yang menyalakan kurangi gerakan di perangkatnya.
- Tombol putar mobil di Garasi impian tidak lagi lepas dari jari saat ditekan agak lama.

### v1.77 Teman di dalam game (2026-12-28)

- Tab Lawan teman sekarang berisi teman yang ada di dalam game: tetanggamu dan semua kenalan dari kopdar. Tidak perlu file lagi.
- Setiap teman punya mobil dan cara menyetir sendiri. Setiap kali kalah mereka berlatih, jadi makin lama makin sulit.
- Sedang berkunjung? Klik mobil tetangga atau kenalanmu, lalu Balapan lawan mobil ini.
- File garasi tetap bisa dikirim dan dikunjungi, dan tidak lagi berisi nilai cara menyetirmu.

### v1.76 Balapan lawan teman (2026-12-28)

- Balapan melawan mobil teman dari file garasi yang mereka kirim. Buka Balapan lalu Lawan teman, atau tekan Balapan saat berkunjung ke garasinya.
- Mobilnya tampil persis seperti di garasi mereka, dengan tenaga mesinnya. Cara menyetir temanmu juga ikut di file yang dibuat mulai versi ini.
- Mobil temanmu jauh lebih kuat? Pilih Setara, dan tenaganya disamakan dengan mobilmu.
- Setiap teman memberi koin sekali sehari, dan skor kalian berdua dicatat.
- Satu misi baru dan satu gelar baru: Sahabat Aspal.

### v1.75 Rintangan dan toko di petualangan (2026-12-28)

- Peta petualangan sekarang punya rintangan: jalan tergenang, pasir, pohon tumbang, batu longsor, lumpur, dan kabut tebal. Setiap peta punya tiga jenis.
- Bereskan sendiri dengan menekan tiga kali saat jarum di hijau. Makin pas tekananmu, makin besar hadiahnya, dan jalannya selalu terbuka di akhir.
- Mobil yang cocok bisa langsung menerobos: ban lumpur, suspensi tinggi, Rak Petualang, Lampu Reli, atau mobil 4x4 seperti Jimny. Bisa juga pakai tali derek, atau jalan memutar.
- Setiap bagian peta punya toko dengan tiga barang: jeriken, tali derek, bekal makan yang menambah 50% koin, dan satu barang yang sedang diskon 30%.
- Tiga pajangan garasi baru, satu untuk setiap peta: perahu layar, api unggun, dan orang-orangan sawah. Hanya dijual di toko petualangan.
- Dua misi baru dan satu gelar baru: Pembuka Jalan.

### v1.74 Halaman statistik (2026-12-28)

- Buka Profil, lalu Statistik, lalu Buka halaman statistik. Di sana ada tipe pemainmu, angka-angka utama, dan apa yang paling sering kamu lakukan.
- Grafik harian untuk balapan, pekerjaan, koin, dan XP, selama 7 atau 30 hari terakhir. Sentuh satu hari untuk membaca angkanya, atau lihat sebagai tabel.
- Rekor pribadi: waktu tercepat, kecepatan tertinggi, reaksi tercepat, menang beruntun, dan lainnya. Rekor balapan yang pecah langsung disebut di layar hasil.
- Mobil andalan dengan podium tiga besar, koin dan gems yang masuk dan keluar, dan semua angka lain per bagian.
- Garasi lama tetap membawa jumlah balapan dan pekerjaannya. Koin, rekor, dan grafik baru dicatat mulai versi ini.
- Dua gelar baru: Tak Terkalahkan dan Penghuni Garasi.

### v1.73 Kado untuk tetangga (2026-12-28)

- Mulai level 3 kamu bisa mengirim kado ke tetangga. Buka peta kunjungan lalu Kado, atau ketuk tombol kado saat berkunjung. Setiap hari ada 3 kado, satu untuk setiap tetangga.
- Ada 12 pilihan isi, 6 kertas kado, dan 4 warna pita. Setiap tetangga punya selera sendiri: baca petunjuknya, lalu lihat wajahnya saat kado dibuka.
- Besoknya mereka membalas lewat kotak surat. Makin suka mereka, makin besar balasannya.
- Kado mengumpulkan pita persahabatan, sampai 5 untuk setiap tetangga. Pita ketiga memberi pajangan garasi yang tidak dijual, berbeda untuk setiap tetangga.
- Sesekali ada tetangga yang sedang bahagia. Hari itu poin kadonya dua kali lipat, dan kado kesukaannya dibalas dengan gems.
- Tiga misi baru dan dua gelar baru: Si Murah Hati dan Kesayangan Warga.

### v1.72 Balapan drift (2026-12-28)

- Mulai level 4 ada balapan drift. Buka Balapan, lalu Drift: mobilmu sendiri meluncur menyamping di lintasan penuh tikungan, lengkap dengan asap dan bekas ban.
- Satu pedal saja: tahan untuk menambah miring, lepas untuk mengurangi. Jaga jarumnya di zona hijau, dan jangan sampai melintir.
- Lima lintasan: Parkiran Mal, Kelok Kebun Teh, Dermaga Malam, Kelok Hutan Pinus, dan Stadion Drift. Tiga lawan menjalani lintasan yang sama denganmu.
- Lima balapan drift setiap hari berhadiah koin, dan 3 bintang pertama di setiap lintasan memberi gems.
- Tiga misi baru dan dua gelar baru: Jagoan Miring dan Raja Drift.

### v1.71 Kuis berhadiah (2026-12-28)

- Mulai level 3 ada Kuis Gembul. Buka Acara, lalu Kuis: 10 soal tentang mobil di game ini, dan tiga kuis setiap hari berhadiah koin.
- Tebak mobil dari bayangan, ekor, potongan gambar, suara mesin, atau ceritanya. Ada juga soal negara asal, mesin, mobil tertua, dan mobil terkencang.
- Dua bantuan di setiap kuis: Buang 2 jawaban salah, atau Telepon teman yang tidak selalu benar.
- Semua benar memberi 1 gem setiap hari. Mobil yang pernah kamu jawab benar tercatat, dan mengenal 10, 20, 30, dan 40 mobil juga memberi gems.
- Tiga misi baru dan dua gelar baru: Kutu Buku Mobil dan Profesor Mobil.

### v1.70 Bioskop drive-in (2026-12-28)

- Mulai level 7 ada bioskop drive-in di peta kunjungan. Pilih film, dan tetangga serta teman kopdar datang menonton dengan mobilnya.
- Parkirkan mobil mereka. Mobil yang tinggi menutupi layar untuk mobil di belakangnya, dan sebagian penonton punya keinginan khusus. Tukang parkir siap membantu.
- Selama film berjalan, antar jajanan ke mobil yang memesan. Uangnya dari tiket, tip, dan jajanan. Tiga bintang pertama di setiap film memberi gems.
- Ada 8 film karangan dengan adegan bergerak. Tempat parkir, layar, dan warung jajannya bisa ditingkatkan. Empat pertunjukan setiap hari.
- Tiga misi baru dan dua gelar baru: Juru Putar Film dan Raja Layar Lebar.

### v1.69 Sponsor (2026-12-28)

- Mulai level 5, merek menawarkan kontrak. Setiap minggu ada 3 tawaran: kecil, sedang, dan besar. Buka Balapan, lalu Sponsor.
- Stiker mereknya menempel di pintu dan kap mobil pilihanmu. Kelihatan di garasi, di balapan, di foto, dan di mobil 3D, juga di atas livery.
- Penuhi target balapan dengan mobil itu, lalu ambil bayarannya setiap minggu. Kontrak tanpa minggu yang terlewat memberi bonus gems.
- Ada 10 merek karangan dengan bintang kepercayaan. Makin dipercaya, makin besar bayarannya. Mulai level 25 kamu bisa punya 2 kontrak, dan mulai level 60 ada 3.
- Tiga misi baru dan dua gelar baru: Bintang Iklan dan Duta Merek.

### v1.68 Mobilio RS lebih rendah (2026-12-28)

- Bentuk Honda Mobilio RS diperbaiki. Sekarang bodinya panjang, atapnya rendah, dan jaraknya dekat ke jalan, seperti MPV aslinya.
- Bemper dan sisi bawahnya sekarang sewarna bodi, dan ikut berubah kalau mobilnya dicat.
- Mobil, modifikasi, dan livery yang sudah kamu punya tetap aman.

### v1.67 Empat mobil keluarga baru (2026-12-28)

- Ada 4 mobil baru di toko: Honda Mobilio RS, Honda CR-V 2026, Toyota Fortuner GR 2026, dan Toyota Alphard 2026. Sekarang semuanya ada 43 mobil.
- Mobilnya bisa dimodifikasi penuh: pelek, ban, bodi, lampu, cat, pelat, dan livery buatanmu sendiri. Setiap mobil punya suara mesin dan isi tangki sendiri.
- Koleksi baru: Keluarga Masa Kini. Kumpulkan keempatnya untuk mendapat koin, gems, dan XP.
- Koleksi Keluarga Toyota dan Empat Roda Bertenaga ikut bertambah. Hadiah yang sudah kamu ambil tetap milikmu.

### v1.66 Toko oleh-oleh dan stiker (2026-12-28)

- Setiap tempat di peta sekarang punya toko oleh-oleh dengan 4 stiker sendiri. Ada 10 toko dan 40 stiker. Tekan tombol tas saat berkunjung.
- Tempel stikernya di pintu garasi atau kotak perkakas. Geser, besarkan, dan putar sesukamu. Ketuk pintu garasimu untuk mulai.
- Pintu garasimu ikut terlihat di foto garasi, dan teman yang membuka file garasimu juga melihatnya.
- Setiap hari ada satu stiker setengah harga. Stiker kilau dibayar dengan gems dan terbuka setelah 3 stiker lain dari toko itu kamu punya.
- Toko yang lengkap memberi hadiah koin dan gems. Ada juga 3 misi dan 2 gelar baru.

### v1.65 Garasi impian tetangga (2026-12-28)

- Tetangga sekarang menitipkan mobil bersama gambar mobil impiannya. Ubah mobilnya sampai sama dengan gambar. Ada 24 impian dari 6 tetangga.
- Kamu mengatur 7 bagian: cat, pelek, ban, tinggi, bodi, lampu, dan kaca. Semuanya gratis, karena part-nya milik tetangga.
- Persis sama memberi 3 bintang. Kalau bingung, minta petunjuk. Dengan petunjuk, paling banyak 2 bintang.
- Mau lebih sulit? Main dari ingatan: gambarnya tertutup setelah 12 detik, dan bayarannya 50% lebih banyak.
- Mobil yang jadi dipajang di dinding impian. Empat impian dari satu tetangga memberi hadiah koin dan gems. Buka lewat peta kunjungan atau saat berkunjung. Ada juga 3 misi dan 2 gelar baru.

### v1.64 Tamu istimewa (2026-12-28)

- Orang terkenal sekarang mampir ke kota usahamu dan minta diantar. Ada 10 tamu, dari penyanyi rok sampai astronaut. Semuanya tokoh buatan kami.
- Setiap tamu minta mobil tertentu, misalnya mobil merah, mobil dari Jepang, atau mobil langka. Mobil yang cocok memberi 1 bintang. Permintaan tambahan dan mobil yang bersih masing-masing menambah 1 bintang lagi.
- Makin banyak bintang, makin besar bayarannya. Di usaha kesukaannya, tamu membayar 25% lebih banyak. Tamu sabar menunggu, dan menolak itu gratis.
- Dari daftar permintaan kamu bisa langsung ke cat, part, livery, pelat, atau cuci mobil, lalu kembali ke tamunya.
- Bintang dari setiap perjalanan menjadi persahabatan dengan 3 hadiah untuk setiap tamu. Buku tamu menyimpan foto perjalanan terbaik. Ada juga 3 misi dan 2 gelar baru.

### v1.63 Kota usaha (2026-12-28)

- Bangun kotamu sendiri lewat tombol toko di kiri bawah layar atau dari peta kunjungan. Ada 10 usaha: dari cuci mobil dan warung bakso sampai hotel dan museum mobil.
- Setiap usaha mengumpulkan koin sampai penuh, lalu menunggu kamu ambil. Sekali tekan mengambil semua yang penuh. Pom bensin juga memberi bensin dan museum memberi gems.
- Setiap usaha punya dua teman. Kalau bersebelahan, hasilnya naik 15% untuk setiap teman, jadi susunannya seperti teka-teki kecil. Memindahkan usaha gratis.
- Tingkatkan usaha sampai tingkat 5 dan lihat bangunannya ikut tumbuh. Setiap hari ada satu usaha yang ramai dan memberi 50% lebih banyak.
- Mobil yang kamu pajang di garasi ikut lewat di jalan kotamu. Ada juga 5 hadiah kota, 4 misi, dan 2 gelar baru.

### v1.62 Paspor petualangan (2026-12-27)

- Tombol buku merah di kanan layar membuka paspormu. Setiap tempat yang pernah kamu datangi mendapat cap dengan gambar dan tanggalnya sendiri.
- Ada 48 tempat di 6 halaman: 20 kota cerita, 3 jalan-jalan jauh, 11 tempat di kotamu, 9 bagian peta petualangan, dan 5 jalanan balap.
- Kamu sendiri yang menekan capnya. Setiap cap memberi koin dan XP, dan halaman yang penuh juga memberi gems.
- Kota yang sudah kamu menangkan di mode cerita langsung bisa dicap. Kalahkan juaranya di setiap tingkat kesulitan untuk 3 bintang.
- Sampul paspor berganti warna kalau capnya bertambah: hijau, biru, merah, ungu, lalu emas. Ada juga 3 misi dan 2 gelar baru.

### v1.61 Album foto (2026-12-27)

- Tombol kamera sekarang membuka kamera dan album. Setiap foto yang kamu jepret otomatis masuk ke album, sampai 60 foto.
- Mobilmu juga bisa difoto sendirian: pilih mobilnya, pilih satu dari 20 kota, lalu putar mobilnya sampai sudutnya pas.
- Di album, foto bisa diberi tulisan dan bintang, disimpan ke perangkat, dijadikan foto profil, atau dihapus.
- Ada 8 halaman hadiah, misalnya Keliling barat dan Lima musim. Isi semua tempatnya dengan foto, lalu ambil koin, gems, dan XP.
- Ada juga 3 misi dan 2 gelar baru.

### v1.60 Main ganti ban (2026-12-27)

- Ada permainan baru di Acara: Ganti ban. Buka baut, lepas roda lama, ambil ban yang diminta papan, lalu kencangkan bautnya menyilang, secepat mungkin.
- Ada tiga kelas: Bengkel, Balapan, dan Juara. Waktumu menentukan medali emas, perak, atau perunggu, dan rekormu disimpan.
- Lima permainan pertama setiap hari memberi koin dan XP. Emas pertama di setiap kelas memberi gems.
- Ada juga 3 misi dan 2 gelar baru.

### v1.59 Hadiah koleksi mobil (2026-12-27)

- Galeri mobil punya tab baru: Hadiah koleksi. Semua 39 mobil dikelompokkan ke dalam 12 koleksi, misalnya Legenda Jepang, Bintang 80-an, dan Keluarga Ferrari.
- Punya semua mobil dalam satu koleksi? Ambil hadiahnya: koin, gems, dan XP. Makin sulit koleksinya, makin besar hadiahnya.
- Mobil yang dulu pernah kamu punya ikut dihitung, walau sudah dijual. Titik di tombol galeri memberi tahu kalau ada hadiah yang siap diambil.
- Ada juga 2 misi dan 2 gelar baru.

### v1.58 Balapan taruhan koin (2026-12-27)

- Balapan punya tab baru: Taruhan koin. Empat pembalap patungan koin yang sama banyak, lalu adu gugur di semifinal dan final. Pemenangnya membawa pulang semua koin.
- Ada lima patungan, dari 100 sampai 4.000 koin. Makin besar patungannya, makin jago lawannya. Tenaga mobil lawan mengikuti mobilmu.
- Kamu boleh ikut paling banyak 3 kali sehari. Finalnya menunggu, jadi kamu bisa isi bensin atau servis dulu.
- Ada juga 3 misi dan 2 gelar baru.

### v1.57 Kejuaraan balap (2026-12-27)

- Balapan punya tab baru: Kejuaraan. Satu musim berisi lima seri di lima kota, melawan tujuh pembalap yang sama. Setiap seri memberi poin, dan poin terbanyak jadi juara umum.
- Ada empat kelas dengan batas tenaga: 250, 400, 600, dan 900 HP. Jadi mobil kecilmu juga bisa juara, asal tidak melebihi batas kelasnya.
- Tiga besar naik podium dan membawa pulang medali emas, perak, atau perunggu. Musim baru dengan lawan dan kota baru dibuka setiap Senin. Musim yang sudah berjalan boleh diselesaikan kapan saja.
- Ada juga 3 misi dan 2 gelar baru.

### v1.56 Grand Prix tim (2026-12-27)

- Balapan punya tab baru: Grand Prix tim. Bentuk tim dari 2 sampai 6 mobilmu, lalu adu total tenaganya dengan tim lawan. Mobil yang selama ini menganggur jadi berguna.
- Ada enam piala dari level 3 sampai 25. Kalahkan tiga tim untuk merebut satu piala. Setiap Senin semua piala, tim lawan, dan lintasannya berganti.
- Setiap lintasan cocok untuk satu jenis mobil, yang dapat tenaga tambahan 10%. Di setiap putaran kamu boleh mendorong timmu satu kali: tekan saat jarumnya di bagian hijau.
- Balapan yang terputus bisa dilanjutkan tanpa bensin lagi. Ada juga 3 misi dan 2 gelar baru.

### v1.55 Kopdar, Sunmori, dan kotak surat (2026-12-27)

- Bangunan baru di peta kunjungan mulai level 3: kedai Kopi Gembul. Setiap Sabtu ada kopdar bertema, setiap Minggu ada Sunmori, dan satu hari kerja acak setiap minggu juga ada kopdar.
- Undangannya muncul di garasi. Ikut atau tidak, terserah kamu. Di hari Sunmori kamu konvoi dulu bersama rombongan, lengkap dengan klakson.
- Ajak orang-orang di kopdar mengobrol. Tebak topik kesukaannya, lalu jadikan mereka kenalan, teman, sampai sahabat. Ada 20 orang.
- Setiap kopdar menambah ketenaran. Ada 7 gelar ketenaran dengan hadiah, dan sponsor mengirim koin setiap minggu.
- Kotak surat di kiri bawah garasi: undangan, surat dari teman, uang sponsor, dan hadiah yang bisa diambil sekaligus.

### v1.54 Halaman profil dan VIP (2026-12-27)

- Halaman profil baru: tekan fotomu di kiri atas garasi. Di sana ada nama, ID, medali, mobil terkuat, tetangga paling akrab, dan statistikmu.
- Mobil utama: pilih satu mobil untuk berdiri di panggung profilmu, dan putar sesukamu dalam 3D.
- Ganti foto profil dengan avatar, 10 gambar, mobil yang pernah kamu punya, atau foto dari perangkatmu. Hiasi dengan 17 bingkai.
- Kumpulkan 33 gelar dari yang kamu lakukan di garasi, lalu pakai yang paling kamu suka. Namamu juga bisa diganti; yang pertama gratis.
- VIP sampai level 10. Naiknya dari koin dan gems yang kamu belanjakan di dalam game, tanpa uang sungguhan. Ada hadiah harian, hadiah sekali, bayaran kerja lebih besar, dan bingkai khusus.

### v1.53 Balai lelang mobil (2026-12-27)

- Gedung baru di peta kunjungan mulai level 5: Balai Lelang. Setiap 4 jam ada 4 mobil, banyak yang sudah dimodifikasi. Tawar bersaing dengan warga kota, sampai Pak Sutan mengetuk palunya.
- Koin tawaranmu ditahan dulu, dan kembali semuanya kalau kamu kalah. Setiap mobil bisa kamu coba satu kali.
- Daftarkan mobilmu sendiri, sampai 3 mobil sehari. Pilih harga buka dan lamanya, lihat peluang lakunya, lalu tonton harganya naik.
- Tombol palu di garasi membawamu langsung ke sana, tanpa lewat peta. Ada tiga misi baru.

### v1.52 Kru balap (2026-12-27)

- Karyawanmu sekarang bisa ikut balapan. Pilih lewat tombol Pilih kru di jendela Balapan: 1 orang mulai level 2, 2 orang mulai level 12, dan 3 orang mulai level 40.
- Setiap orang punya tugas sendiri: start lebih mudah, oper gigi lebih longgar, koin atau XP lebih banyak, balapan tanpa bensin, atau mobil yang tidak ikut aus.
- Kru punya bintang sendiri untuk balapan, dan ada tiga misi baru.
- Foto garasi yang berisi banyak mobil jadi lebih cepat.

### v1.51 Cuci mobil sendiri (2026-12-27)

- Mobil sekarang jadi kotor karena dipakai: balapan, antar barang, dan jalan-jalan. Saat musim hujan dan salju lebih cepat kotor. Mobil kotor tetap sekuat biasanya.
- Cuci sendiri: klik mobil yang kotor, tekan Cuci, gosok dengan spons, lalu semprot busanya. Makin kotor mobilnya, makin besar koin dan XP-nya.
- Tiga misi baru untuk mencuci mobil.

### v1.50 Pelat nomor dan bonus cepat (2026-12-27)

- Pasang pelat nomormu sendiri di semua mobil: tulis sampai 10 huruf dan angka, atau biarkan game memilih. Tulisannya gratis. Ada 12 model pelat, dari putih biasa sampai batik kawung, neon, dan emas.
- Bonus cepat: ambil bayaran begitu pekerjaan selesai untuk tambahan 10% koin. Tombol di lapak menunjukkan bonusnya dan berapa lama lagi.
- Tiga misi baru: satu untuk pelat nomor pertamamu, dua untuk bayaran yang diambil cepat.
- Diperbaiki: mobil teman yang memakai livery sekarang bisa dibuka partnya saat berkunjung.

### v1.49 Tempat rongsokan (2026-12-27)

- Tempat baru di peta kunjungan mulai level 6: tempat rongsokan Bang Jupri. Gali tumpukannya untuk mencari suku cadang, lima kali gratis setiap hari.
- Setiap tiga hari ada tiga mobil rongsokan yang bisa dibeli murah. Pasang suku cadangnya, lihat karatnya hilang sedikit demi sedikit, lalu cat dengan warna pilihanmu.
- Tiga barang garasi yang hanya ada di tumpukan rongsokan: Dino Rongsokan, Meja Mobil Pres, dan Menara Dop Antik.
- Dua misi baru untuk mobil rongsokan yang selesai diperbaiki.

### v1.48 Seratus level (2026-12-27)

- Level tertinggi naik dari 50 menjadi 100, dengan lima gelar baru sampai Legenda Abadi. Di atas level 50 hadiah koinnya tiga kali lipat, dan setiap kelipatan 5 level memberi 10 gems.
- Level 60, 70, 80, 90, dan 100 masing-masing memberi mobil. Mobil level 100 berwarna emas.
- Sembilan barang garasi baru, dari podium juara sampai monumen legenda. Bilik foto dan bioskop mini menghasilkan koin.
- Empat lantai, tiga dinding, empat livery, dan dua baju baru.
- Lantai 2 bisa diperluas sampai 49 mobil, pekerja sampai 12 orang, dan ada dua karyawan baru: Bu Marni dan Togar.
- Gambar barang garasi dirapikan: bantalan sofa, kain meja biliar, isi rak, dan gerobak tidak lagi hilang saat diputar.

### v1.47 Lima puluh level (2026-12-27)

- Level tertinggi naik dari 30 menjadi 50. Di atas level 30 hadiah koinnya dua kali lipat, dan level 40 serta 50 memberi mobil.
- Tekan bintang levelmu untuk melihat hadiah dan apa saja yang terbuka di setiap level.
- Sembilan barang garasi, tiga lantai, dan tiga dinding baru, dari level 19 sampai 50. Dua barang menghasilkan koin.
- Lantai 2 bisa diperluas lagi sampai 25 mobil, dan pekerja bertambah sampai 10 orang.

### v1.46 Garasi dua lantai (2026-12-27)

- Bangun lantai 2 di atas garasimu: ruang pamer untuk mobil koleksi dan barang pajangan.
- Mulai dari 4 mobil, dan bisa diperluas dua kali sampai 16 mobil.
- Lantai dan dindingnya dipilih sendiri, terpisah dari lantai 1.

### v1.45 Ban selip saat start (2026-12-27)

- Tahan tombol gas saat lampu hijau, lalu lepas di kotak hijau: ban menggigit dan mobilmu lebih cepat.
- Terlalu lama menahan membuat ban selip dan berasap, dan kamu rugi waktu. Tekan sebentar tetap aman seperti dulu.
- Asap ban, bunyi decit, dan hasil start tampil di semua balapan drag.

### v1.44 Pilihan kerja lebih banyak (2026-12-27)

- Enam pekerjaan baru: servis rem, servis AC, jahit jok, cat ulang bodi, rakit mobil kemping, dan turun mesin yang butuh 24 jam.
- Setiap pekerjaan punya gambar sendiri, dan daftarnya bisa disaring menurut lamanya.
- Pekerjaan baru juga punya keahlian dan musim yang membayar lebih.
- Menyelesaikan pekerjaan seketika butuh 2 gems, lebih banyak kalau sisa waktunya di atas 8 jam.

### v1.43 Barang penghasil koin (2026-12-27)

- Sepuluh barang garasi sekarang menghasilkan koin sendiri, juga saat game ditutup. Kalau sudah penuh, muncul koin di atasnya: tekan satu, semua terambil.
- Kulkas minuman, pompa bensin lawas, mesin permen, mesin dingdong, gerobak bakso, dan jukebox yang sudah kamu punya langsung ikut bekerja.
- Empat barang baru: kedai kopi mini, mesin camilan, rak aksesoris mobil, dan gerbang cuci mobil.
- Tekan angka koin di atas layar untuk melihat semuanya. Hanya satu dari setiap jenis yang menghasilkan.

### v1.42 Keahlian kerja (2026-12-27)

- Setiap pekerjaan di lapak servis punya 5 tingkat keahlian. Makin sering diselesaikan, makin tinggi tingkatnya.
- Naik tingkat memberi bonus 200 sampai 5.000 koin, dan tingkat tertinggi menambah 1 gems.
- Setiap tingkat menaikkan bayaran pekerjaan itu 3% dan XP-nya 10%, untuk seterusnya.
- Tab Keahlian di jendela lapak menampilkan kemajuanmu. Hitungannya mulai dari versi ini.

### v1.41 Kelangkaan mobil di galeri (2026-12-27)

- Setiap kategori di galeri punya warna dan bintang sendiri: Common abu-abu 1 bintang, Uncommon hijau 2, Rare biru 3, Epic ungu 4, dan Legendary emas 5.
- Tombol baru di atas galeri menampilkan satu kategori saja, lengkap dengan jumlah mobil yang sudah terbuka.

### v1.40 Dealer Ferrari (2026-12-27)

- Tombol rumah di kanan layar sekarang membuka peta kunjungan: tetangga, teman, dan dealer Ferrari ada di sana.
- Dealer memajang 5 Ferrari. Setiap Senin susunan dan warnanya berganti, dan dua di antaranya datang dengan pelek bonus.
- Sembilan mobil baru yang hanya dijual di dealer: 308 GTB, F355, Daytona, Testarossa, Purosangue, 458 Italia, 250 GTO, Enzo, dan LaFerrari.
- Semua orang boleh berkunjung dan melihat mobilnya dalam 3D. Untuk membeli, kamu butuh koin dan level yang cukup.

### v1.39 Upgrade bagian mesin (2026-12-27)

- Mesin setiap mobil sekarang punya 8 bagian: filter udara, knalpot, radiator, ECU, injektor, turbo, noken as, dan piston. Masing-masing bisa naik sampai level 5.
- Setiap level dibayar dengan koin, menambah HP, dan butuh waktu: 1, 2, 4, 8, lalu 12 jam. Mobilnya tetap bisa dipakai selama dikerjakan.
- Tidak mau menunggu? Selesaikan dengan gems, 3 gems untuk setiap jam yang tersisa.
- Bagian mesin yang sudah kamu beli sebelumnya langsung MAX, jadi tenaga mobilmu tidak berkurang.

### v1.38 Galeri mobil (2026-12-27)

- Galeri berisi semua 30 mobil di game, lewat tombol bingkai di kanan layar.
- Setiap mobil bisa diputar 360 derajat dalam 3D. Cubit layar dengan dua jari untuk zoom, atau pakai tombol + dan -.
- Mobil yang belum pernah kamu punya terkunci dan berwarna pudar. Ada petunjuk cara mendapatkannya.
- Mobil yang sudah dijual tetap terbuka di galeri. Mobil yang dijual sebelum versi ini tidak tercatat.

### v1.37 Gacha Fast & Furious (2026-12-26)

- Acara gacha bertema film Fast & Furious (2009) di tombol bola ungu. Bayar dengan koin atau gems, isi dan peluangnya sama.
- Banyak bayangan mobil melaju di jalan malam, lalu satu mobil maju ke depan dan jadi milikmu.
- Sepuluh mobil baru yang tidak dijual di toko: Focus, 240SX, 540i, Grand National, WRX STI, Road Runner, Gran Torino, Chevelle, NSX, dan Charger R/T 1970.
- Peluangnya tertulis per kategori, dari Common 55% sampai Legendary 1%. Mobil yang sama bisa keluar lagi.

### v1.36 Sepuluh bab cerita baru (2026-12-26)

- Mode cerita sekarang 20 bab. Setelah Piala Khatulistiwa ada Jalur Nusantara: Singkawang, Banjarmasin, Toraja, Ternate, Jayawijaya, Labuan Bajo, Ende, Belitung, Bukittinggi, dan Sabang.
- Sepuluh juara baru, sepuluh kota 3D baru yang juga menjadi latar balapannya, dan kelanjutan kisah Pak Darma dan Juragan Krom.
- Juara bab 15 dan bab 20 memberi mobil. Bab 20 juga memberi gems dan Kompas Nusantara untuk dipajang, beda warna di tiap tingkat kesulitan.
- Yang sudah menamatkan bab 10 langsung lanjut ke bab 11. Perjalanan lamamu tidak berubah.

### v1.35 Lima musim (2026-12-26)

- Sekarang ada lima musim: hujan, kemarau, gugur, salju, dan semi. Musim berganti setiap 3 hari, dan kota di sekitar garasimu ikut berubah.
- Hujan, salju, daun, dan kelopak bunga turun di luar garasi, di semua balapan, dan di foto garasimu. Hasil balapan tidak terpengaruh.
- Setiap musim punya pekerjaan yang bayarannya naik 25%. Tekan gambar musim di atas garasi untuk melihat jadwalnya, dan untuk melihat garasimu di musim lain.
- Ketukan ganda pada tombol beli tidak lagi membuka menu di belakang jendela pada HP yang lambat.

### v1.34 Peti emas, XP balapan, dan kategori mobil (2026-12-26)

- Peti emas di pojok kiri garasi bisa dibuka gratis setiap 2 jam. Isinya selalu koin dan XP, ditambah satu bonus. Peluang setiap bonus tertulis di jendelanya.
- Semua balapan sekarang memberi XP, menang ataupun kalah. Menang memberi sekitar empat kali lipat. Hasil balapan menunjukkan berapa lagi sampai level berikutnya.
- Setiap mobil punya kategori: Common, Uncommon, Rare, Epic, atau Legendary. Tandanya ada di toko, pasar, Mystery Box, dan koleksimu.

### v1.33 Suara balapan (2026-12-26)

- Di semua balapan ada penyiar yang menghitung "one, two, three, go!". Kata go tepat bersamaan dengan lampu hijau.
- Penonton bergemuruh sebelum start, bersorak saat mobil melaju, dan bersorak lagi di garis finis.
- Mesin dan knalpot kedua mobil terdengar. Setiap mobil punya suara mesin sendiri, dari dua silinder Fiat 500 sampai V12 Lamborghini.
- Musik langsung berhenti saat balapan dimulai dan kembali setelah hasilnya keluar.

### v1.32 Lagu sendiri (2026-12-26)

- Lagu game bisa diganti dengan lagumu sendiri. Buka Atur, tekan Ganti lagu, lalu pilih MP3 dari perangkatmu.
- Muat sampai 20 lagu, masing-masing paling besar 30 MB. Lagunya diputar bergantian di garasi dan saat balapan, dan kerasnya bisa diatur.
- Lagunya hanya disimpan di browser ini dan tidak dikirim ke mana pun. Lagu bawaan game bisa dipilih lagi kapan saja.

### v1.31 Speedometer balapan (2026-12-26)

- Semua balapan sekarang punya speedometer. Jarum dan angkanya mengikuti kecepatan mobilmu saat itu juga.
- Setiap mobil punya kecepatan puncak sendiri, dari Fiat 500 yang 95 km/h sampai Ferrari F40 yang 320 km/h. Skala speedometernya ikut menyesuaikan.
- Setiap tahap mesin menambah 5% kecepatan puncak. Dengan mesin balap, yang tercepat sampai 400 km/h.

### v1.30 Pola livery universal (2026-12-26)

- Pola untuk menggambar livery sekarang berbentuk bodi mobil yang dibuka: atap di tengah, kedua sisi di kiri dan kanan, depan dan belakang di ujung.
- Satu gambar pas di semua mobil. Yang kamu gambar di pintu tetap di pintu, dan yang di kap tetap di kap.
- Unduh pola mobil yang sedang dibuka, atau pola universal dengan area hijau yang aman untuk tulisan.

### v1.29 Livery mobil (2026-12-26)

- 18 livery siap pakai, dari garis balap sampai Mega Mendung dan sisik naga. Yang sederhana dibeli dengan koin, yang langka dengan gems, dan sekali beli bisa dipasang di semua mobilmu.
- Unggah gambar PNG atau JPG buatanmu, dan gambarnya langsung menempel di mobil. Ukuran dan letaknya bisa diatur.
- Livery terlihat di garasi, di tampilan 3D, di balapan, dan di foto.

### v1.28 Mystery Box berisi mobil (2026-12-26)

- Mesin Mystery Box di tombol kado: tekan Mulai, lalu Stop, dan mobilnya keluar. Ada kotak perunggu, perak, dan emas.
- Mobil yang kamu dapat tampil di panggung sewarna catnya. Ambil, atau putar lagi dengan gems.
- Kotak kejutan harian sekarang ada di tab sebelahnya.

### v1.27 Pasar mobil (2026-12-26)

- Jual dan beli mobil di pasar mobil. Harganya naik dan turun setiap 3 jam mengikuti peminatnya.
- Enam mobil incaran kolektor dibeli dengan gems, mobil lainnya dengan koin.
- Lihat grafik harga tujuh hari terakhir sebelum membeli atau menjual.

### v1.26 Pameran mobil (2026-12-26)

- Aula Pameran dibuka kira-kira seminggu sekali selama 2 atau 3 hari. Panitia mengundangmu lewat pesan di garasi, dan kamu boleh menerima atau menolak.
- Pajang mobil terbaikmu. Juri menilai desain dan modifikasinya, dan kamu boleh memperbaikinya sampai hari terakhir.
- Hadiahnya gems: 8 untuk juara 1, 5 untuk juara 2, dan 3 untuk juara 3.

### v1.25 Ditantang pembalap lewat (2026-12-26)

- Pembalap acak kini datang menantangmu lewat pesan di atas garasi. Terima, tolak, atau jawab nanti.
- Pilih Mudah, Sedang, atau Sulit. Makin sulit makin besar hadiahnya, dan ada penantang yang memberi gem.
- Klik ganda pada tombol mulai tidak lagi dihitung sebagai start terlalu cepat.

### v1.24 Bensin dan servis tiap mobil (2026-12-26)

- Setiap mobil punya tangki sendiri dengan takaran yang berbeda-beda. Mobil yang bensinnya habis tidak bisa dipakai sampai diisi, jadi pakai mobilmu yang lain dulu.
- Oli, busi, kampas rem, dan saringan udara perlu servis setelah 3 bulan, atau setelah beberapa balapan yang berat atau ketat.
- Klik angka mobil siap di atas layar untuk melihat bensin dan kondisi semua mobil. Bensin dari hadiah kini masuk ke jeriken.

### v1.23 Tegak atau miring (2026-12-26)

- Game bisa dimainkan dengan HP tegak atau miring. Semua layar menata diri ulang, juga di tengah balapan.
- Tombol Layar penuh dan Putar layar ada di garasi dan di Pengaturan.
- Game bisa ditambahkan ke Layar Utama HP, lengkap dengan ikonnya sendiri.

### v1.22 Balapan 3D (2026-12-26)

- Latar semua balapan kini 3D: panorama kota yang bergeser saat mobil melaju, penonton di pinggir jalan, dan papan finis.
- Di mode cerita, setiap kota punya jalannya sendiri, dari pasir Bromo sampai dermaga kayu Makassar.
- Tombol gas tetap terlihat di layar laptop yang pendek.

### v1.21 Sepuluh kota mini (2026-12-26)

- Gambar setiap bab cerita kini berupa miniatur 3D bergaya kartun, dengan mobil juaranya di depan.
- Di HP, kartu bab bisa digeser ke samping.

### v1.20 Mode cerita (2026-12-26)

- Rebut Piala Khatulistiwa: 10 bab di 10 kota, masing-masing dengan juara dan ceritanya sendiri.
- Jumlah balapan di setiap bab diacak khusus untukmu, dan setiap kemenangan memberi hadiah yang berbeda.
- Tiga tingkat: Mudah, Sedang, dan Sulit. Makin sulit, makin besar hadiahnya, sampai Ferrari F40.

### v1.19 Ruang pamer baru (2026-12-26)

- My Own Cars kini berupa ruang pamer satu layar, dengan nama, kelas, dan tenaga di samping mobil.
- Cat, pelek, ban, bodi, mesin, suspensi, kaca, dan lampu bisa dicoba dalam 3D dan dibeli di tempat yang sama.
- Mobil punya kelas dari D sampai S menurut tenaganya.

### v1.18 My Own Cars (2026-12-26)

- Koleksi mobilmu kini bisa dilihat dalam 3D dan diputar 360 derajat, lengkap dengan part yang terpasang.
- Setiap mobil punya data lengkap dan cerita singkat tentang mobil aslinya.

### v1.17 Misi mingguan (2026-12-26)

- Lima misi mingguan baru setiap Senin, dengan hadiah sampai 3 gems kalau semuanya selesai.
- Misi harian bertambah dari tiga menjadi lima, dengan hadiah tambahan di misi ketiga dan kelima.

### v1.16 Hadiah masuk tiap hari (2026-12-26)

- Bonus harian kini berbeda setiap hari: koin dan gems bergantian, lalu mobil di hari ketujuh.
- Ada juga hadiah bulanan, dengan mobil yang lebih mahal di hari ke-30.

### v1.15 Acara musiman (2026-12-26)

- Tahun Baru, Lebaran, dan 17 Agustus dirayakan dua minggu. Kota dan garasimu ikut dihias.
- Kumpulkan tukaran acara dan dapatkan sembilan barang yang tidak dijual di toko.

### v1.14 Kirim garasi ke teman (2026-12-26)

- Buat file kecil berisi garasimu dan kirim lewat chat. Temanmu bisa berkunjung tanpa mengubah apa pun.
- Garasi teman yang kamu buka tersimpan di baris tetangga, paling banyak 12.

### v1.13 Kunjungi tetangga (2026-12-26)

- Enam tetangga komputer punya garasi sendiri. Lihat isinya, dan klik mobilnya untuk tahu part yang dipakai.
- Setiap hari ada tiga bantuan kecil di setiap garasi. Sering membantu memberi hati dan hadiah.

### v1.12 Taruhan mobil (2026-12-26)

- Tiga penantang setiap minggu mempertaruhkan mobilnya. Menang, mobilnya jadi milikmu. Kalah, mobilmu hilang selamanya.
- Latihannya gratis, dan mobil terakhirmu tidak bisa dipertaruhkan.

### v1.11 Liga mingguan (2026-12-26)

- Bersaing setiap minggu melawan 11 tokoh komputer. Hampir semua yang kamu lakukan memberi poin.
- Empat target setiap minggu, dan hadiah koin serta gems untuk peringkat akhir.

### v1.10 Kontes mobil (2026-12-26)

- Setiap hari ada kontes mobil dengan tema dan warna baru. Tiga juri menilai semua mobil dengan aturan yang sama.
- Tombol piala di kanan layar membuka halaman Acara.

### v1.9 Jalan-jalan (2026-12-26)

- Ajak penumpang ke Bandung, Jogja, atau Bali. Setiap hari ada enam orang yang menunggu.
- Penumpang memberi tip kalau mobilnya sesuai keinginan mereka. Jumlah kursi tergantung mobilnya.

### v1.8 Karyawan (2026-12-26)

- Enam karyawan bisa diajak bekerja. Ada yang cepat, ada yang menaikkan bayaran, dan ada yang membuat pekerjaan tidak pernah hangus.
- Makin sering mereka bekerja, makin banyak bintangnya.

### v1.7 Gems (2026-12-26)

- Kredit sekarang bernama gems. Jumlah yang sudah kamu kumpulkan tetap.
- Gems lebih langka: didapat dari level kelipatan 5, misi harian lengkap, dan tantangan besar.
- Toko gems: jukebox, robot montir, air mancur, dan patung mobil emas.

### v1.6 Lahan dijual (2026-12-26)

- Garasi mulai dari sepetak lahan. Lahan di sebelahnya terlihat di samping garasi dan dibeli lewat papan DIJUAL.

### v1.5 Petualangan dan kejutan (2026-12-26)

- Petualangan: tiga peta bergantian setiap 14 hari, dengan persimpangan, bos, dan barang kenang-kenangan.
- Kotak kejutan: satu gratis setiap hari, dan semua peluangnya tertulis.
- Garasi bisa diperluas sampai 32 x 32 petak.
- Musik dan efek suara, dengan tombol untuk mematikannya.

### v1.4 Cadangan (2026-12-26)

- Garasi bisa dicadangkan ke file dan dipulihkan di browser lain.
- Tetap tanpa akun: progres hanya tersimpan di browsermu.

### v1.3 Gayamu sendiri (2026-12-26)

- Avatar dengan wajah, rambut, dan pakaian.
- Misi berantai dari Mang Ujang.
- Pilihan lantai dan dinding garasi.
- Foto garasi yang bisa disimpan dan dibagikan.

### v1.2 Modifikasi lengkap (2026-12-26)

- Body kit, lampu, ban, suspensi, dan kaca film.
- Koleksi mobil bertambah menjadi 20.

### v1.1 Keliling kota (2026-12-26)

- Peta kota dengan lima tempat balapan.
- Antar barang, misi harian, dan bensin.
- Pelek dan upgrade mesin.
- Tampilan baru yang cerah dan mengilap.

### v1.0 Garasi pertama (2026-12-25)

- Servis mobil pelanggan, beli dan cat mobil, tata garasi, dan balapan.
- Misi, bonus harian, serta bahasa Indonesia dan Inggris.
