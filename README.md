# Garasi Gembul

Game garasi di browser: beli mobil, layani pelanggan, modifikasi, balapan, belajar menyetir di sekolah mengemudi 3D sampai dapat SIM, menarik penumpang taxi online di kota 3D kapan saja, punya usaha travel Jakarta-Bandung, menyewakan ambulans dari rumah sakitmu sendiri, menyewakan truk lewat Nadh Truck, menjalankan Garasi Angkot dengan rute Jakarta dan Tangerang, memimpin PO bus AKAP dari Terminal Bus dengan 50 bus bensin, 40 bus listrik, dan telolet, membuka tempat cuci mobil 3D untuk 10 mobil sekaligus, menjadi spesialis audio mobil dengan 8 merek, mengatur biaya operasional dan pajak, mengasuransikan mobilmu di salah satu dari enam perusahaan, antar barang, jalankan misi, foto garasi dan mobilmu untuk album dengan 8 halaman hadiah, jelajahi peta petualangan yang berganti setiap 14 hari, singkirkan pohon tumbang, batu longsor, dan rintangan lain di jalannya, mampir ke toko di pinggir jalan, kumpulkan 48 cap tempat di paspor petualangan, bangun kota usahamu sendiri dengan 10 tempat usaha yang menghasilkan koin, antar 10 tamu istimewa dengan mobil yang mereka minta, wujudkan 24 mobil impian tetangga dengan mencocokkan gambarnya, lalu kumpulkan 40 stiker dari 10 toko oleh-oleh dan tempel di pintu garasimu. Semua kendaraan usahamu ikut parkir di garasi usaha. Ada 277 kendaraan gembul: 107 mobil listrik, 127 kendaraan usaha, dan 43 mobil pribadi, dari mobil kecil, MPV rendah, dan SUV sampai supercar (10 di antaranya hanya dari gacha, 9 hanya dari dealer Ferrari), galeri semua mobil dalam 3D, 13 koleksi mobil yang memberi hadiah kalau lengkap, tempat rongsokan untuk memperbaiki mobil karatan, pelat nomor yang bisa kamu tulis sendiri, cuci mobil dengan tanganmu sendiri, main ganti ban melawan waktu, tanda tangani kontrak sponsor dan pasang stikernya di mobil balapmu, putar film di bioskop drive-in dan antar jajanan ke mobil penonton, jawab kuis mobil dari bayangan dan suara mesinnya, balapan melawan tetangga dan kenalanmu dari kopdar, balapan 8 mobil di sirkuit oval dengan pit stop yang kamu kerjakan sendiri, balapan drift di lima lintasan dengan satu pedal, kirim kado ke tetangga dan terima balasannya, lihat statistik dan rekor pribadi, ajak karyawanmu jadi kru balap, bentuk tim dari 2 sampai 6 mobil untuk merebut piala Grand Prix, ikut kejuaraan lima seri sampai naik podium, balapan taruhan koin, ikut lelang mobil atau lelang mobilmu sendiri, datang ke kopdar dan Sunmori di kedai kopi untuk mencari teman dan ketenaran, kotak surat, Career Mode NASCAR dan Formula 1 dalam 3D, dan halaman profil dengan foto, bingkai, gelar, mobil utama, dan VIP tanpa uang sungguhan, dengan bahasa Indonesia dan Inggris.

Terinspirasi dari game tycoon garasi tahun 2010-an. Semua kode, gambar, dan teks dibuat baru untuk proyek ini.

## Menjalankan di komputer

Pasang [Node.js](https://nodejs.org) 22 atau lebih baru dan [Git](https://git-scm.com), lalu jalankan di terminal:

```bash
git clone https://github.com/rifqi210202/Nadhir-Town
cd Nadhir-Town/app
npm install
npm run dev
```

Buka http://localhost:3000. Tidak perlu login: progres tersimpan otomatis di browser masing-masing. Menghapus data browser ikut menghapus progresnya, dan progres tidak pindah sendiri ke perangkat lain. Di menu **Atur**, tombol **Cadangkan** menyimpan progres sebagai file dan **Pulihkan** membukanya lagi, juga di perangkat lain.

Untuk mencoba dari HP di Wi-Fi yang sama, jalankan `npm run build` lalu `npm start`, dan buka alamat "Network" yang muncul di terminal. Mode `npm run dev` hanya bisa dibuka dari komputer itu sendiri.

Sejak v2.21 semua layar disusun untuk HP Android zaman sekarang, tegak maupun miring, dari yang kecil (360 × 640) sampai yang panjang seperti iQOO 15R (360 × 786 dan 786 × 360). Panah kecil di bawah jendela berarti isinya masih ada, jadi geser ke atas.

## Menjadikannya situs online (GitHub Pages)

1. Di GitHub, buka **Settings → Pages**. Pada **Source**, pilih **GitHub Actions**.
2. Buka tab **Actions → Situs → Run workflow**.
3. Setelah selesai, game ada di https://rifqi210202.github.io/Nadhir-Town/

Sesudah itu situs ikut diperbarui setiap ada perubahan di `main`. Situsnya terbuka untuk umum, jadi baca dulu bagian "Merek mobil" di bawah.

## Menjadikannya APK Android

Daftar lengkap semua fitur, aturannya, dan layarnya ada di `README-APK.md` bagian "Daftar lengkap semua fitur", juga di `README-WINDOWS.md`.

APK-nya belum dibuat. Panduan lengkap untuk menyuruh AI membuatnya sebagai aplikasi native, bukan pembungkus browser, ada di [README-APK.md](README-APK.md). Untuk Claude Code ada skill `garasi-gembul-apk`, cukup minta "Buatkan APK tahap 1".

Setelah proyek di folder `apk` ada, cara membangunnya (perlu Node.js 22.13 atau lebih baru, JDK 17, dan Android SDK):

```bash
cd apk
npm install
npx expo prebuild --platform android --clean
cd android
./gradlew :app:assembleRelease
```

Kunci tanda tangan dijelaskan di [README-APK.md](README-APK.md#membangun-apk). **Memasangnya:** ambil file `.apk` dari `apk/android/app/build/outputs/apk/release/`, kirim ke HP, ketuk filenya, lalu izinkan "Pasang aplikasi tidak dikenal" kalau diminta. Fitur F1 masuk di tahap yang tertulis di README-APK.

## Menjadikannya game Windows

Versi Windows juga belum dibuat. Panduan untuk menyuruh AI membuatnya dengan bahasa Rust, tanpa browser di dalamnya supaya ukurannya kecil, ada di [README-WINDOWS.md](README-WINDOWS.md).

Setelah proyek di folder `windows` ada, cara membangunnya di Windows (perlu [Rust](https://rustup.rs) dan Visual Studio Build Tools dengan "Desktop development with C++"):

```powershell
cd windows
$env:RUSTFLAGS = "-C target-feature=+crt-static"
cargo build --release
```

**Memasangnya:** klik dua kali `GarasiGembul-Setup.exe` dan ikuti langkahnya, atau jalankan langsung `windows\target\release\garasi-gembul.exe` tanpa dipasang. Kalau muncul "Windows protected your PC", pilih **More info**, lalu **Run anyway**, asal filenya memang dari repo kamu sendiri.

## Perintah lain (di folder `app`)

| Perintah | Gunanya |
|---|---|
| `npm run build` lalu `npm start` | versi siap pakai |
| `npm test` | uji aturan game |
| `npm run preview` | versi satu halaman di `app/preview`, bisa ditaruh di hosting statis mana pun |
| `npm run typecheck` | periksa tipe TypeScript |
| `npm run e2e` | uji klik otomatis, game harus sedang berjalan dan Playwright terpasang |
| `npm run cars` | gambar ulang semua mobil, perlu Playwright |

## Mengerjakan game dengan Claude Code

Buka repo ini di Claude Code, lalu tulis permintaanmu dengan bahasa biasa, misalnya "tambah mobil Avanza" atau "ada bug di balapan". Claude memilih panduannya sendiri. Bisa juga dipanggil langsung:

| Ketik | Gunanya |
|---|---|
| `/garasi-gembul` lalu permintaanmu | mengerjakan game web: mobil, misi, balapan, harga, tampilan, bug |
| `/garasi-gembul-apk` lalu permintaanmu | membuat APK Android |

Fitur yang sudah dan belum ada tercatat di `replica/features.csv`.

## Mobilnya gembul

Semua mobil dibuat gembul dan 3D, tapi tetap dikenali dari mobil aslinya. Gembulnya mengikuti jenisnya:

- **Van** seperti Alphard dan Kombi: tinggi gembul
- **SUV dan pikap** seperti Fortuner, CR-V, dan Hilux: besar gembul, dengan roda besar
- **Mobil sport** seperti Ferrari dan Countach: rendah dan lebar
- **Mobil kecil** seperti Mini, Fiat 500, dan Brio: bulat seperti bola

Sejak versi 2.11 semua mobil digambar lebih tajam dan lebih realistis: cat yang memantulkan langit dan jalan, kaca gelap dengan karet dan wiper, lampu yang punya kedalaman, pelek dalam dengan cakram rem, dan bodi yang lebih panjang dan rendah. Semuanya tetap model 3D buatan sendiri, tanpa foto dan tanpa logo.

## Pelek dan ban

Buka **Koleksi**, pilih mobilnya, lalu tab Pelek atau Ban.

- **21 pelek**, semuanya cocok untuk mobil bensin dan mobil listrik. 16 dibeli dengan koin (600 sampai 8.500).
- **5 pelek eksklusif** hanya bisa dibeli dengan gems: Emas Sultan 30, Kelopak Mawar 35, Titan Bara 45, Kristal Ungu 60, dan Galaksi 80. Tandanya gems dan tulisan Eksklusif.
- **Ban bensin** (6 macam) hanya untuk mobil bensin dan hanya mengubah tampilan.
- **Ban EV** (6 macam) hanya untuk mobil listrik. Hambatan gulirnya rendah, jadi baterainya lebih awet: Kabin Senyap 10%, Hemat Daya 20%, Jarak Jauh 30%, Cincin Aero 40%. Segala Medan EV melewati lumpur dan pasir di petualangan peta, dan Cengkeram Torsi membuat kampas rem 50% lebih awet.
- Mobil listrik lama yang memakai ban bensin mendapat koinnya kembali penuh saat game dibuka.

## Balapan lawan teman

Temannya ada di dalam game, jadi tidak perlu akun atau kirim file:

1. Pilih **Balapan**, lalu tab **Lawan teman**. Di sana ada tetangga yang sudah terbuka dan semua orang yang kamu kenal dari kopdar.
2. Pilih mobil mereka dan cara tandingnya: Apa adanya, atau Setara supaya tenaganya sama dengan mobilmu.
3. Mau lawan lebih banyak? Naik level untuk membuka tetangga baru, dan ajak orang mengobrol di kopdar.

## Garasi usaha dan daftar kendaraan

Mobil travel, ambulans, truk, dan mobil derek dari usahamu juga milikmu. Begitu satu usaha jadi, tombol truk muncul di kiri bawah garasi. Isinya:

- **Garasi usaha**: semua kendaraan usahamu berdiri menurut jenisnya. Yang sedang disewa tetap terlihat, dengan tanda **Disewa** (travel: **Di jalan**) dan sisa waktunya. Ketuk satu untuk memutarnya dalam 3D atau membuka usahanya.
- **Koleksi**, tab Koleksi mobil: daftar yang sama, di bawah mobil pribadimu.
- **Galeri mobil**: 438 kendaraan, bisa dipilih menurut jenis. Yang belum pernah jadi milikmu terkunci. Kendaraan usaha dan mobil listrik yang terkunci berwarna abu-abu.

| Jenis | Jumlah | Kendaraan |
|---|---|---|
| Mobil pribadi | 43 | daftar lengkapnya di Galeri mobil |
| Mobil bensin dealer | 115 | 34 merek, lihat Distrik Bensin di bawah |
| Mobil listrik | 107 | 36 merek, lihat Distrik EV di bawah |
| Mobil sport | 40 | 13 dealer, lihat Dealer mobil sport di bawah. 26 baru, 14 juga ada di jenis lain dan hanya dihitung sekali |
| Mobil travel | 2 | Isuzu Elf, Toyota Hiace |
| Ambulans | 6 | Mitsubishi Colt L300, Suzuki APV, Daihatsu Gran Max, Hyundai Starex Mover, Toyota Hiace, Toyota Alphard 2026 |
| Truk sewa | 7 | Mitsubishi Colt L300, Toyota Hilux Rangga, Toyota Dyna, Isuzu Elf Giga, Hino Dutro, Mitsubishi Fuso, UD Trucks |
| Angkot | 19 | 15 bensin dan 4 listrik, lihat Garasi Angkot di bawah |
| Bus | 90 | 50 bensin dan 40 listrik dalam lima kelas, lihat Terminal Bus di bawah |
| Mobil derek | 3 | Derek Si Tua, Derek Si Kekar, Derek Raja Jalan |

Taxi online memakai mobil pribadimu, jadi tidak punya kendaraan sendiri.

## Pameran mobil tahunan

Setiap 26 Desember sampai 25 Januari gedung **Pameran** di Peta kunjungan dibuka: aula 3D dengan 59 booth, yaitu semua merek bensin dan listrik (merek yang menjual keduanya punya satu booth).

- **Tiket masuk:** 150 koin di hari biasa, 500 koin di hari Sabtu dan Minggu. Satu tiket berlaku satu hari, dan boleh keluar masuk.
- **Perang harga:** setiap merek memotong harga, dan merek yang kalah murah dari saingannya membalas. Harga lama dicoret, harga promo dan persennya terlihat. Berganti tiap hari, paling murah di 3 hari terakhir.
- **Test drive gratis dan tukar tambah** di setiap booth, dengan bonus kecil kalau mobil lamamu bermerek sama.
- **Merchandise:** setiap mobil datang dengan satu stiker pameran yang tidak dijual. Ada 12, sesudah itu hadiahnya jeriken 20 liter.
- **Kuis dan hadiah gratis (v2.16):** tombol "Ikut Quiz & Klaim Hadiah" di setiap booth. Tiga soal ringan tentang merek dan mobilnya, selalu dapat hadiah, tanpa harus beli mobil. Setiap merek punya daftar hadiahnya sendiri: koin, 1 gems, bensin, token listrik, 6 stiker baru, voucher servis, kupon mobil, atau test drive VIP 3 menit. Sekali per booth di setiap pameran, 5 kuis sehari.
- **Brosur Harga Mobil (v2.16):** semua mobil sebuah merek dengan Harga Pameran dan Harga Showroom berdampingan. Bisa dibuka dari booth dan dari setiap showroom di peta. Tekan "Bawa pulang" untuk menyimpannya di tas.
- **Kru pameran:** tunjukkan booth yang tepat kepada 6 pengunjung, 3 shift sehari, digaji koin.
- Mobil dari pameran dijual lagi menurut harga promonya. Di luar tanggal itu kamu tetap boleh melihat-lihat dan test drive.

## Tas

Tombol **Tas** di garasi, di sebelah peti (v2.16). Isinya brosur yang dibawa pulang dari pameran dan dari semua dealer di peta, serta kupon dan voucher kuis yang masih berlaku. Satu brosur per merek dan tempat; brosur baru menggantikan yang lama. Tas dibuat supaya barang lain bisa ikut disimpan nanti.

**Harga brosur terkunci 6 bulan (v2.17).** Dealer Ferrari, 36 dealer mobil listrik, dan 34 dealer mobil bensin mengubah harganya setiap 6 bulan game (1 bulan game = 1 minggu sungguhan), masing-masing dengan jadwal sendiri, naik 3 sampai 10% atau turun 3 sampai 9% dari harga dasar. Brosur showroom yang dibawa pulang mengunci harganya selama 6 bulan game. Yang dibayar harga brosur, atau harga dealer kalau lebih murah. Sesudah itu brosur berstatus "Harga diperbarui" dengan panah dan persen naik atau turunnya. Brosur pameran tetap hanya berlaku di harinya.

### Teman Secret dan Kontak Teman (v2.17)

- **Tamu langka:** Fitra Eri, Ridwan Hanif, Motomobi, dan Arief Muhammad, dengan peluang 4%, 4%, 5%, dan 3% setiap datang ke Kopdar, Sunmori, atau Pameran Mobil. Tandanya bintang emas dan cahaya. Undiannya sekali per acara (atau per hari pameran), jadi membuka ulang game tidak mengubahnya.
- **Simpan Kontak:** sesudah kenalan, nomornya bisa disimpan. Nomornya karangan (contoh `GG-1234-5678`) dan tidak bisa ditelepon. Teman kopdar biasa juga bisa disimpan.
- **Kontak Teman:** tab di jendela Teman (Peta kunjungan) dan di jendela Koneksi. Isinya nama, wajah, jenis, tempat pertama bertemu, dan nomor. Yang belum ditemukan tampil sebagai `???` dengan petunjuk.
- **Kunjungi Garasi:** empat mobil koleksi yang bisa diputar dalam 3D, cap kenangan (750 koin dan 1 gems, sekali per garasi), dan balapan persahabatan.

Keempat nama itu milik orang sungguhan. Ucapan, nomor, dan koleksinya karangan, tanpa foto dan logo. Minta izin mereka sebelum game dirilis ke publik.

## Karier NASCAR

Buka **Peta kunjungan**, tekan **Arena NASCAR**, lalu ketuk stadionnya (v2.18). Arena ini selalu buka.

- **Mobil:** Chevrolet Camaro ZL1 (5.000 koin, wajib dibeli dulu), Ford Mustang Dark Horse, Toyota Camry XSE, dan Ram Truck. Semuanya 3D dan gembul, berdiri di garasi pribadi, dan tampil di Galeri mobil (abu-abu dan terkunci sebelum dimiliki). Mobil NASCAR tidak bisa dijual.
- **Upgrade:** 8 bagian, masing-masing 5 tingkat. Ada juga 4 posisi kru pit dan 4 pelatih balap.
- **Career Mode:** Easy, Medium, dan Hard adalah tiga kejuaraan yang terpisah penuh. Satu musim 8 balapan di 8 sirkuit yang berbeda bentuk, permukaan, dan jumlah putarannya.
- **Balapan:** 15 mobil dalam 3D. Tahan gas, rem sebelum tikungan, pindah lajur, menempel di belakang mobil lain (drafting), dan masuk pit sekali. Posisi terlihat langsung di layar. Peluang overtime 25%.
- **Biaya:** bensin, ban, transportasi, gaji kru, dan gaji pelatih, tertulis sebelum membayar. Balapan yang ditinggal di tengah jalan bisa diulang dari garis start tanpa bayar lagi.
- **Piala:** juara 1 sampai 3 mendapat piala emas, perak, atau perunggu di **Galeri Piala** 3D. Juara dunia mendapat piala besar bertuliskan tingkatnya, gelar profil, bonus koin dan gems, dan mobil berlivery emas yang tidak pernah dijual.
- **Pembalap lain:** 14 pembalap karangan punya garasi sendiri di sekitar arena. Kunjungi untuk melihat mobil, statistik, dan Galeri Piala mereka.

Nama pembalap, sponsor, dan sirkuitnya karangan, dan tidak ada logo. "NASCAR" dan nama mobilnya merek milik orang lain, jadi minta izin sebelum game dirilis ke publik.

## Karier Formula 1

Buka **Peta kunjungan**, tekan **Arena F1**, lalu ketuk sirkuitnya (v2.19). Arena ini selalu buka, dan kariernya tidak punya batas waktu: selesai satu musim, musim berikutnya langsung dibuka.

| Urutan | Mobil | Harga (koin) | Performa awal |
|---|---|---|---|
| 1 | Haas VF-26 | 15.000 | 40 |
| 2 | Audi R26 | 20.000 | 42 |
| 3 | Cadillac MAC-26 | 26.000 | 44 |
| 4 | Williams FW48 | 33.000 | 45 |
| 5 | Racing Bulls VCARB 03 | 42.000 | 47 |
| 6 | Alpine A526 | 54.000 | 49 |
| 7 | Aston Martin AMR26 | 68.000 | 51 |
| 8 | McLaren MCL40 | 85.000 | 53 |
| 9 | Red Bull RB22 | 105.000 | 55 |
| 10 | Mercedes F1 W17 | 125.000 | 56 |
| 11 | Ferrari SF-26 | 150.000 | 58 |
| 12 | **[Eksklusif] Champion Special F1** | tidak dijual | 60 |

- **Mobil:** semuanya 3D dan gembul, dengan bentuk hidung, sayap, sirip mesin, dan livery yang berbeda. Mobil yang dibeli langsung berdiri di garasi pribadi, di garasi F1 pada peta, dan terbuka di **Galeri mobil**.
- **Syarat ikut:** punya minimal satu mobil F1 dan membayar biaya operasional setiap balapan: kru tim, pit crew, logistik, dan perawatan mobil. Rinciannya tertulis sebelum membayar. Balapan yang ditinggal di tengah jalan bisa diulang dari garis start tanpa bayar lagi.
- **Upgrade per mobil:** Mesin (Power Unit), Ban, Aero & sayap, Sasis & rem, dan Kru & pit stop, masing-masing 5 tingkat. Berlaku selamanya dan langsung terasa di balapan berikutnya.
- **Balapan:** 12 mobil dalam 3D di 8 sirkuit karangan yang berbeda. Tahan gas, rem sebelum tikungan, pindah lajur, tekan **Boost** di lintasan lurus (baterainya terisi lagi saat mengerem), dan masuk pit sekali. Tidak ganti ban berarti dihukum mundur jauh di finis. Ada kamera dari belakang, tinggi, dan dari helm.
- **Easy, Medium, dan Hard** adalah tiga kejuaraan yang terpisah penuh, masing-masing 8 balapan per musim. Semua yang finis dibayar. Juara 1, 2, dan 3 mendapat bonus yang makin besar menurut posisi dan tingkatnya.
- **Juara dunia** (satu musim) mendapat 40.000, 100.000, atau 250.000 koin, gems, Piala Dunia, piala juara tingkat itu, gelar profil, dan Champion Special F1. Kalau mobilnya sudah dimiliki, gantinya 30.000 koin.
- **Lemari piala:** semua piala podium, piala juara Easy, Medium, dan Hard, serta Piala Dunia terpajang di garasi F1 3D.
- **Garasi di peta:** garasi F1-mu memajang sendiri semua mobil F1 milikmu. Sebelas garasi lawan di sekitar arena bisa diintip: mobil, livery, tingkat upgrade, statistik, dan pialanya.

Pembalap, sponsor, dan sirkuitnya karangan, dan tidak ada logo. "F1", nama tim, dan nama mobilnya merek milik orang lain, jadi minta izin sebelum game dirilis ke publik. Bentuk dan livery mobilnya buatan sendiri yang mengikuti ciri tiap tim, bukan salinan persis.

## HRD dealer

Setiap dealer, yaitu Ferrari, Distrik EV, Distrik Bensin, dan Dealer Sport, punya tab **HRD** (v2.16, dealer bensin sejak v2.20). Satu bulan di game sama dengan satu minggu sungguhan, mulai hari Senin.

- Setiap bulan ada karyawan yang resign (dua orang kalau moral timnya rendah) dan ada pelamar baru. Kabarnya muncul di atas peta Distrik EV dan Distrik Bensin.
- **Nego gaji:** 3 tawaran untuk setiap pelamar, dengan peluang yang terlihat. Peluangnya mengikuti harapan gaji pelamar dan reputasi dealer. Karyawan lama bisa dimintakan kenaikan gaji sekali sebulan.
- Gaji memengaruhi moral, siapa yang resign, dan biaya gaji dealer. Dealer yang membayar gajinya, bukan pemain, dan ada batas anggaran.
- Pemain dapat honor koin untuk setiap orang yang diterima, dan diskon servis 5% atau 10% di dealer yang reputasinya bagus.

Tanggalnya diatur di `FAIR` pada `app/src/game/fair.ts`.

## Layanan di dealer

Dealer Ferrari, 36 dealer di Distrik EV, 34 dealer di Distrik Bensin, dan 13 dealer mobil sport punya tab **Servis**, **Tukar tambah**, dan **Test drive**, dengan bay servis dan jalur test drive 3D yang menyatu dengan gedung tiap merek.

- **Test drive:** gratis, 90 detik, dengan mobil yang sedang dipajang. Mobilnya model 3D aslinya. Di dealer listrik boleh diulang sesukamu, di dealer bensin 3 kali sehari. Tombol **Selesai, kembali ke dealer** mengakhirinya kapan saja.
- **Servis:** pilih bagian yang mau dikerjakan, dan kondisinya langsung kembali baru. Ferrari dan dealer bensin menerima semua mobil bensin, dealer listrik semua mobil listrik, dan setiap merek juga menerima mobil mereknya sendiri. Tarifnya 1,1 sampai 2,4 kali harga bengkel, tergantung merek.
- **Tukar tambah:** mobil lamamu dihargai 64 sampai 80% dari harga pasar, lebih tinggi kalau mereknya sama, ditambah setengah harga part-nya. Kamu membayar selisihnya, jadi mobil barunya harus lebih mahal.
- **Promo mingguan:** setiap dealer punya satu, berganti setiap Senin pukul 07.00 WIB, dan sisa waktunya tertulis di layar.

Bagian yang diservis sekarang tujuh. Bensin: oli mesin, tune-up, kampas rem, filter udara, spooring, aki, dan oli transmisi. Listrik: baterai, pendingin baterai, kampas rem regeneratif, filter kabin, rotasi ban, software BMS, serta motor dan port cas.

## Dealer mobil sport

Sejak v2.27 ada 13 dealer mobil sport di peta, menurut daftar pemilik. Buka **Peta kunjungan**, lalu ketuk **Dealer Sport**. Aturannya sama dengan dealer lain: 1 sampai 3 mobil dipajang per hari, harga berganti setiap 6 bulan game, ada servis, tukar tambah, test drive, brosur, dan HRD. Satu dealer bisa menjual mobil bensin dan listrik; tandanya ada di setiap mobil.

Sejak v2.28 ada **Spesialis Kelistrikan Mobil** (level 9). Beli lahannya di Toko, percepat dengan gems kalau mau, lalu buka dari peta. Sampai 10 mobil sekaligus, 31 layanan, 9 macam lampu dari 17 merek, lampu eksklusif khusus gems, promo di tanggal acak, dan tagihan bulanan. Semua usaha juga punya karyawan sungguhan: lowongan, surat lamaran, wawancara, nego gaji, minta naik gaji, resign, dan gajian setiap bulan (satu minggu sungguhan).

Sejak v2.29 ada **Bengkel Mobil** milik sendiri (level 10). Beli lahannya di Toko, tunggu 24 jam atau percepat dengan gems, lalu buka dari peta. 102 layanan untuk mobil, truk, dan bus, 1 sampai 10 kendaraan sekaligus mengikuti keramaian, listrik token yang bisa habis, komplain dengan rekaman kamera, tip, dan bonus akhir bulan. Di semua usaha kamu bisa menaikkan gaji dan memberi bonus, dan semua usaha punya rating di Peta Gembul.

| Dealer | Mobil |
|---|---|
| Ferrari Showroom & Service | 12Cilindri, Purosangue, Roma, 296 GTB, SF90 Stradale |
| Porsche Centre Jakarta, Porsche Centre Surabaya | 911 Carrera, 911 Carrera GTS T-Hybrid, 911 GT3, 718 Cayman, Panamera, Cayenne, Macan, Taycan, Taycan 4S, Taycan GTS, Taycan Turbo, Taycan Cross Turismo, Macan Electric |
| Lamborghini Jakarta | Revuelto, Huracan, Urus, Urus SE |
| McLaren Jakarta | 750S, GTS, Artura |
| Toyota PIK GR Garage | GR Yaris, GR Supra, GR86, GR Corolla |
| BMW M Eurokars Kebon Jeruk | M2, M3 Competition, M4 Competition, i4 M50, i5 M60 |
| MG Pondok Indah | Cyberster |
| Maserati Indonesia | GranTurismo Folgore |
| Denza Haka Pluit, Denza Arista BSD City | Z9 GT |
| Hyundai N BSD City | Ioniq 5 N |
| Indomobil Audi MT Haryono | e-tron GT, RS e-tron GT |

Harganya 12.500 sampai 72.000 koin, dan kelangkaannya Rare, Epic, atau Legendary mengikuti harganya. Angkanya tebakan pertama.

## Distrik Bensin

Sejak v2.20 ada dealer untuk mobil bensin (ICE), terpisah dari mobil listrik.

1. Buka **Peta kunjungan**, lalu ketuk **Distrik Bensin**. Ada 34 dealer, satu per merek, dengan bentuk gedung yang berbeda-beda, ditambah pom bensin dan pasar ban. Ferrari tetap di gedungnya sendiri, jadi semuanya 35 merek bensin.
2. Setiap dealer memajang 1 sampai 3 mobil dan berganti tiap hari. Harganya berganti setiap 6 bulan game, dan brosur yang dibawa pulang mengunci harganya.
3. Setiap mobil dari daftar ini bertanda **Bensin**. Mobil listrik bertanda **EV**.

| Merek | Mobil |
|---|---|
| Toyota | Agya, Calya, Avanza, Veloz, Rush, Raize, Innova Zenix, Camry, Corolla Altis, Land Cruiser FJ |
| Daihatsu | Ayla, Sigra, Xenia, Terios, Sirion, Rocky |
| Honda | Brio, Mobilio RS, BR-V, Civic |
| Suzuki | S-Presso, Ignis, Ertiga, XL7 |
| Mitsubishi | Xpander, Destinator |
| Nissan | Magnite |
| Mazda | CX-30, All New CX-5 |
| Subaru | Forester |
| Hyundai | Stargazer, Stargazer X, Cartenz, Creta, Venue, Tucson, Santa Fe, Palisade, Staria |
| Kia | Sonet, Carens, Seltos, Carnival |
| Wuling | New Alvez, New Confero, New Confero S, New Cortez, New Cortez S, Formo S |
| MG | ZS, 5 GT, HS |
| Chery | Tiggo Cross, Tiggo 7 Pro, Tiggo 8, Tiggo 8 Pro, Tiggo 8 Pro Max, C5, Omoda 5 GT |
| Jaecoo | J8 Ardis |
| Jetour | Dashing, X70 Plus, T1, T2 |
| Geely | Coolray, Okavango |
| BAIC | BJ40 Plus, X55 II |
| DFSK | Supercab, Gelora |
| BMW | Seri 3, Seri 5, 218i Gran Coupe, M2, M2 CS, M3 Competition Touring |
| Mercedes-Benz | A-Class Sedan, C-Class, E-Class, GLC 200 |
| MINI | Cooper 3-Door, Cooper 5-Door, Cooper Cabrio, Countryman |
| Audi | Q5, Q5 Sportback |
| Volkswagen | T-Cross, Tiguan |
| Citroen | C3, C3 Aircross, C5 Aircross, Basalt |
| Renault | KWID, Triber, Kiger |
| Land Rover | Defender |
| Porsche | 911 Carrera S, Cayenne, Panamera |
| Maserati | Grecale, GranTurismo, MCPura |
| Bentley | Bentayga, Continental GT, Flying Spur |
| Lamborghini | Urus, Huracan, Revuelto |
| McLaren | GTS, Artura, 750S |
| Aston Martin | Vantage, DBX707, DB12 |
| Ford | Mustang 2.3 EcoBoost Fastback |
| Jeep | Compass, Wrangler, Gladiator |

115 mobil di antaranya baru. Toyota Veloz, Honda Brio, dan Honda Mobilio RS sudah ada di Toko, jadi dealernya menjual mobil yang sama dan tidak dibuat dua kali.

**Yang bisa dilakukan di setiap dealer bensin:**

- **Beli dan jual** dengan brosur harga: Harga Showroom, Harga Pameran, dan promo mingguan. Mobilmu dijual lagi di Pasar mobil.
- **Tukar tambah** mobil lama dengan mobil yang sedang dipajang.
- **Servis** untuk mobil bensin: oli mesin, tune-up, kampas rem, filter udara, spooring, aki, dan oli transmisi. Di tempat yang sama bisa **isi bensin** (20 koin per bensin, langsung penuh) dan ganti **ban dan velg bensin**.
- **Test drive** gratis 90 detik, 3 kali sehari di setiap dealer bensin, termasuk Ferrari. Dealer listrik tetap tanpa batas.
- **HRD:** karyawan dan pelamar berganti setiap bulan game, dengan nego gaji dan resign seperti dealer listrik.

**Di tempat lain:** Galeri mobil (abu-abu dan terkunci sebelum dimiliki), Pasar mobil tab **Mobil Bensin**, dan Pameran mobil. Merek yang menjual bensin dan listrik punya satu booth untuk keduanya.

Semua mobilnya 3D dan gembul, dibuat dari ciri tiap mobil dengan kode, jadi tidak ada file gambar per mobil. Tidak ada logo. Nama merek dan mobil milik pabrikannya. Harga, level, dan tenaganya tebakan pertama untuk game ini, bukan harga asli. Mobil dari dealer bensin belum bisa memakai livery atau stiker sponsor.

## Distrik EV

1. Buka **Peta kunjungan**, lalu ketuk **Distrik EV**. Ada 36 dealer mobil listrik, satu per merek, masing-masing dengan bentuk gedung sendiri.
2. Setiap dealer memajang 1 sampai 3 mobil dan berganti tiap hari. Susunannya sama untuk semua pemain. Harganya tetap.
3. Di **Pasar mobil** ada tab **Mobil Listrik** berisi semua 107 mobil dengan harga pasar yang naik turun.
4. Mobil listrik bisa dicat, dimodifikasi, dan balapan seperti mobil lain, tapi belum bisa memakai livery atau stiker sponsor.

### Baterai dan SPKLU

Mobil listrik memakai **baterai**, bukan bensin. Satu balapan memakai 2 baterai. Jeriken hanya untuk mobil bensin. Ada tiga cara mengecas:

| Tempat | Biaya | Waktu per baterai |
|---|---|---|
| **SPKLU** di Distrik EV | Biasa 20, Cepat 40, atau Kilat 80 koin per baterai, atau bayar dengan gems | 1 menit, 20 detik, atau 5 detik |
| **Di garasi**, dengan alat cas | 1 kWh per baterai dari meteran garasi | 4 menit |
| **Dealer merek mobilnya sendiri** | Gratis | 20 detik |

- **Alat cas mobil listrik** dibeli di Tata, di SPKLU, atau di jendela mobilnya: 3.000 koin atau 6 gems. Satu alat untuk satu mobil sekali cas, dan alatnya harus berdiri di garasi.
- Listrik garasi memakai **token prabayar**: 20 kWh 200 koin, 50 kWh 475 koin, atau 100 kWh 900 koin. Setiap token punya nomor 20 angka dan langsung masuk ke meteran. Setiap garasi mulai dengan 20 kWh gratis.
- **Balapan** mobil listrik terpisah dari mobil bensin, di semua jenis balapan. Kelasnya dipilih di bagian atas jendela Balapan, dan setiap kelas punya lawan, kejuaraan, piala, rekor, dan hadiah sendiri. Di mode cerita, tantangan, lawan teman, dan petualangan peta, kemajuannya satu, tetapi lawannya selalu memakai jenis mobil yang sama dengan mobilmu.
- **Servis** mobil listrik berbeda: cek baterai, cek pendingin, kampas rem, saringan kabin, rotasi ban, software BMS, serta motor dan port cas. Tidak ada oli dan busi. Harga dan lamanya sama dengan mobil bensin.

## Asuransi mobil

**Menara Asuransi** ada di **Peta kunjungan**, terbuka di level 5. Ini usaha orang lain: kamu nasabahnya, jadi tidak perlu lahan.

Kira-kira sekali setiap 8 sampai 15 kali antar barang, jalan-jalan, atau balapan, satu mobilmu kena musibah: lecet, kaca retak, spion dicuri, bumper penyok, tertimpa dahan, kebanjiran, atau tabrakan beruntun. Mobil itu harus diperbaiki sebelum bisa jalan, dijual, atau diasuransikan lagi. Musibah hanya terjadi mulai level 5 kalau kamu punya 2 mobil atau lebih, dan tidak pernah pada mobil yang disewakan, latihan, atau mobil taruhan.

Cara memperbaikinya:

1. **Ajukan klaim**, kalau asuransinya menanggung musibah itu.
2. **Bengkel**: bayar penuh, 1,5% sampai 10% dari nilai mobil, selesai 5 sampai 40 menit.
3. **Perbaiki sendiri**: selalu gratis, tapi 1 sampai 4 jam.

| Perusahaan | Yang ditanggung | Harga seminggu (dari nilai mobil) | Kamu bayar saat klaim | Lama | Batas klaim | Level |
|---|---|---|---|---|---|---|
| Hemat Aman | banjir, tabrakan | 0,6% | 10% | 40 menit | 1 | 5 |
| Payung Teduh | kaca, dahan, banjir | 0,9% | tidak ada | 25 menit | 2 | 5 |
| Tameng Gajah | lecet, spion, bumper, tabrakan | 1,2% | 10% | 20 menit | 2 | 5 |
| Gembul Proteksi | semuanya | 1,8% | 10% | 15 menit | 3 | 6 |
| Kilat Klaim | semuanya | 2,4% | 10% | 2 menit | 3 | 8 |
| Sultan Proteksi | semuanya, ditambah uang jajan 20% | 3,4% | tidak ada | 5 menit | 5 | 10 |

Satu asuransi untuk satu mobil, 7 atau 30 hari (30 hari lebih murah per harinya). Nilai mobil dihitung antara 2.000 dan 60.000 koin. Setiap masa asuransi tanpa klaim memotong harga berikutnya 10%, paling banyak 30%. Perpanjang atau ganti perusahaan bisa mulai 2 hari sebelum habis. Semua nama perusahaannya karangan.

## Beli lahan untuk usahamu

Usaha milikmu, yaitu taxi online, travel, derek, rumah sakit, Nadh Truck, Garasi Angkot, Terminal Bus, Cuci Mobil Kinclong, Spesialis Audio Mobil, Spesialis Desain Interior Mobil, dan Spesialis AC, butuh lahan. Belinya di **Toko**, tab **Lahan usaha**.

| Usaha | Terbuka di level | Harga lahan | Lama dibangun |
|---|---|---|---|
| Taxi online | 3 | 1.000 koin | 3 jam |
| Travel | 4 | 2.500 koin | 12 jam |
| Cuci Mobil Kinclong (cuci mobil pelanggan) | 4 | 4.500 koin | 12 jam |
| Derek | 5 | 1.200 koin | 6 jam |
| Garasi Angkot (sewa angkot bensin dan listrik) | 5 | 1.800 koin | 7 jam |
| Spesialis Audio Mobil | 6 | 5.000 koin atau 10 gems | 10 jam |
| Rumah sakit (sewa ambulans) | 6 | 2.000 koin | 8 jam |
| Nadh Truck (sewa truk dan food truck) | 7 | 3.000 koin | 14 jam |
| Spesialis Desain Interior Mobil | 7 | 5.500 koin atau 11 gems | 11 jam |
| Spesialis AC | 8 | 7.500 koin atau 15 gems | 18 jam |
| Terminal Bus (PO bus AKAP) | 7 | 6.000 koin | 16 jam |

Bayarnya cukup sekali. Letaknya di **Peta kunjungan** acak, di salah satu dari 10 tempat kosong. Di sana terlihat proyeknya lengkap dengan derek bangunan dan sisa waktunya. Pembangunan tetap berjalan walau gamenya ditutup, dan usahanya bisa dipakai setelah gedungnya jadi. Tidak mau menunggu? Tekan **Percepat** di Toko atau di proyeknya: 1 gems untuk setiap jam yang tersisa.

Usaha yang sudah kamu jalankan sebelum versi 1.98 tidak perlu dibeli lagi dan tetap di tempatnya. Tempat lain, seperti bioskop dan sekolah mengemudi, selalu ada di peta.

## Ramai dan sepi di semua usahamu

Sejak v2.24 pembeli di semua usahamu datang acak: kadang **Sepi**, **Biasa**, **Ramai**, atau **Ramai sekali**. Papan dengan wajah pelanggan di jendela setiap usaha menunjukkan ramainya sekarang, sebabnya, dan berapa lama lagi berubah.

Ada dua penyebab: **peruntungan**, yang diundi tiap 40 menit untuk setiap usaha sendiri-sendiri, dan **keadaan**:

| Usaha | Lebih ramai | Lebih sepi | Yang berubah |
|---|---|---|---|
| Taxi online | jam 6–9 dan 16–19, hujan | lewat tengah malam | 2 sampai 5 order |
| Travel | akhir pekan dan libur | lewat tengah malam | penumpang datang lebih cepat atau lebih pelan |
| Mobil derek | jam 6–9 dan 16–19, hujan | | panggilan berikutnya datang 7 sampai 40 menit lagi |
| Sewa ambulans | akhir pekan dan libur | | 2 sampai 5 penyewa |
| Nadh Truck | jam 7–16 di hari kerja | akhir pekan, libur, malam | 2 sampai 6 penyewa |
| Garasi Angkot | jam 6–9 dan 16–19 | lewat tengah malam | 2 sampai 6 penyewa |
| Terminal Bus | akhir pekan dan libur | lewat tengah malam | kursi yang terisi |
| Cuci Mobil Kinclong | siang, akhir pekan | hujan, malam | panjang antrean |
| Spesialis Audio dan Interior | sore, akhir pekan, promo | malam | panjang antrean |

Waktu ramai, penyewa ambulans, truk, dan angkot membayar 5% lebih mahal, dan 10% waktu ramai sekali. Waktu sepi tetap selalu ada pembeli, dan bus maupun travel tidak pernah berangkat rugi. Sepuluh toko di **Kota usaha** punya hari cukup ramai (+20%) dan hari sepi (−20%), di samping satu toko yang paling ramai setiap hari.

## Garasi Angkot

Usaha sewa angkot di **Peta kunjungan**, terbuka di level 5 setelah lahannya dibeli di Toko dan garasinya jadi.

1. Tekan **Angkot** di peta. Satu **Morris Minor Traveler (Oplet)** sudah menunggu, gratis.
2. Ada 2 sampai 6 pesanan, tergantung ramainya, dengan rute di **Jakarta** dan **Tangerang**, misalnya Blok M – Ciledug atau Poris Plawad – Bandara Soetta. Satu angkot untuk satu penyewa, keluar 15 menit sampai 8 jam, juga waktu gamenya ditutup.
3. Setelah kembali, **ambil hasilnya**. Biaya jalannya sudah dipotong.
4. **Tambah angkot** satu per satu sampai **20**, model apa saja, dengan **koin atau gems**. Angkot yang sedang berdiri bisa **ditukar tambah**: kamu hanya membayar selisihnya.

| Tingkat | Model |
|---|---|
| 1 | Morris Minor Traveler (Oplet), Daihatsu Midget (Bemo), Honda TN360 |
| 2 | Daihatsu Hijet 1000, Mitsubishi Jetstar, Mitsubishi Colt T120, Daihatsu Zebra (Espass) |
| 3 | Suzuki Carry, Mitsubishi Colt T120SS, Toyota Kijang |
| 4 | Daihatsu Gran Max, Wuling Formo, Isuzu Panther, Mitsubishi Colt L300 |
| 5 bensin | Toyota HiAce |
| 5 listrik | Foton eTruckMate, Wuling Mitra EV, DFSK Gelora E, MAB Niaga EV |

| | Bensin | Listrik |
|---|---|---|
| Biaya jalan | 3 koin per km | 1 kWh (9 koin) per 8 km |
| Bonus hijau | tidak ada | bayaran +10% |
| Pesanan khusus | film jadul dan wisata kota tua untuk angkot tua | Mikrotrans EV, Feeder Kota, dan tiga lainnya |

Semua angkot ada di **Galeri mobil**, abu-abu dan terkunci sampai kamu punya. Angkot milikmu berdiri di **Garasi usaha** dan **Koleksi**, juga selagi disewa, dengan tanda Disewa dan sisa waktunya.

## Spesialis Audio Mobil

Usaha audio mobil di **Peta kunjungan** (v2.22), terbuka di level 6. Lahannya 5.000 koin **atau 10 gems**, dibangun 10 jam, dan bisa dipercepat dengan gems. Bengkelnya 3D: ada 4 tempat, rak alat, dan pekerja. Mobilnya mengikuti bentuk aslinya dan tetap gembul, dan semua alatnya model 3D yang bisa diputar.

1. Tekan **Audio Mobil** di peta, lalu pilih pelanggan di antrean.
2. Pilih **merek** dan **siapa yang mengerjakan**. Perkiraan bintang dan untungnya sudah tertulis.
3. Tekan **Pasang**, tunggu selesai, lalu **ambil bayaran**.

| Layanan | Harga dasar | Lama dasar |
|---|---|---|
| Ganti Head Unit | 260 koin | 12 menit |
| Speaker Coaxial | 180 koin | 10 menit |
| Speaker Split | 340 koin | 18 menit |
| Pasang Subwoofer | 300 koin | 18 menit |
| Power Amplifier | 320 koin | 16 menit |
| DSP Tuning | 380 koin | 22 menit |
| Peredam Pintu & Kabin | 240 koin | 20 menit |
| Paket Full Audio | 1.560 koin | 75 menit |

Harga dan lamanya berubah menurut merek, nama usahamu, ukuran mobil, dan pekerjanya.

| Kelas | Merek |
|---|---|
| Entry | Sony, Kenwood, Venom |
| Mid | Pioneer, JBL, Rockford Fosgate |
| High | Alpine, Focal |

- **Mobilku:** mobilmu sendiri cukup membayar alatnya. Nilai suaranya 0 sampai 100, dan **Tes suara** memutar musik sesuai audio yang terpasang.
- **Karyawan:** buka lowongan untuk 3 teknisi, 1 tuner, dan 1 kasir. Pelamar punya skill 1 sampai 5 dan gaji sendiri. Karyawan bisa dipecat dan lowongannya dibuka lagi.
- **Promo acak:** misalnya Diskon Paket Subwoofer, Gratis Pasang Peredam, Cashback Head Unit, atau Promo Weekend satu merek. Kabarnya muncul sekali sehari waktu garasi dibuka.

Mereknya nama sungguhan, tanpa logo dan tanpa tulisan di alatnya. Kalau game mau dirilis ke publik, periksa dulu izin memakai namanya.

## Nama usaha, toko, dan kegiatan

Sejak v2.26 setiap usahamu punya dua tombol di judul jendelanya. Untuk usaha di Kota usaha, tombolnya ada di kartu usahanya.

- **Pensil, ganti nama:** 3 gems. Panjangnya 3 sampai 20 karakter. Nama barunya langsung tampil di papan bangunan (juga yang 3D), di peta, dan di judul jendela. Kembali ke nama awal gratis. Nama bengkelmu sendiri diganti dari **Mulai kerja** atau dari Profil, tab nama; tulisannya ada di dinding garasi.
- **Tas belanja, toko dan kegiatan:** ada di 22 usaha: 11 usaha di peta, bioskop drive-in, dan 10 usaha di Kota usaha.

Di tokonya:

1. Beli barang 10 sekaligus, atau tekan **Isi semua rak**. Satu rak muat 30.
2. Barangnya laku sendiri, juga waktu game ditutup. Uangnya masuk laci kasir.
3. Tekan **Ambil** di laci kasir.

Seluruhnya ada 112 barang dan paket, masing-masing gambar 3D. Paket terbuka setelah cukup banyak barang laku. Barang favorit berganti setiap hari dan laku 50% lebih mahal.

**Kegiatan:** setiap usaha punya 3 tugas kecil sehari, misalnya *Gosok bebek raksasa* atau *Setel klakson telolet*. Setiap yang selesai memberi koin, XP, dan harga jual +25% selama 2 jam.

Layanan utamanya juga bertambah: 3 paket cuci, 4 layanan AC, 6 jenis mobil mogok, 5 panggilan ambulans, 6 sewa truk, 5 sewa angkot, 4 trayek bus, 2 barang audio (layar headrest dan kamera), dan 3 bahan interior (denim, batik, songket).

## Arisan dan touring

Dua acara dari teman (v2.26), mulai level 3. Undangannya muncul di garasi dan di **Kotak surat**, dan kamu selalu bisa memilih **Setuju** atau **Tolak**. Keduanya juga ada di **Acara**.

**Arisan** datang di hari acak. Enam orang membayar iuran yang sama. Sehari sekali satu nama dikocok, dan yang keluar membawa pulang seluruh isi toples. Semua pasti dapat satu kali. Tuan rumah menambah 20%, jadi sampai selesai kamu pasti untung. Kalau kamu tidak membuka game, arisannya menunggu.

**Touring** datang setiap libur panjang, yaitu libur 3 hari berturut-turut atau lebih. Teman mengajak ke satu kota acak. Pilih mobil dan gayanya:

| Gaya | Lama | Biaya | Hadiah |
|---|---|---|---|
| Jalan santai | 2 jam | 120 koin | 420 koin, 40 XP |
| Wisata kuliner | 4 jam | 260 koin | 820 koin, 1 gems, 70 XP |
| Petualangan penuh | 8 jam | 450 koin | 1.450 koin, 2 gems, 120 XP |

Itu angka di level 1; biaya dan koinnya naik bersama levelmu. Kota yang baru pertama didatangi memberi cap paspor.

## Spesialis AC

Bengkel AC untuk mobil dan bus di **Peta kunjungan** (v2.25), terbuka di level 8. Lahannya 7.500 koin **atau 15 gems**, dibangun 18 jam, dan bisa dipercepat dengan gems. Ada **20 tempat servis** dalam 3D, lengkap dengan mesin freon, manifold gauge, selang, pompa vakum, evaporator, dan kompresor.

1. Tekan **Spesialis AC** di peta.
2. **Manual:** pilih kendaraan dari antrean, tentukan **1–1**, **1–2**, atau **1–3** teknisi per kendaraan, lalu tekan **Kerjakan**. **Pas** memilih sendiri menurut ramainya.
3. **Otomatis:** teknisinya mengambil antrean sendiri, juga waktu game ditutup, paling lama 4 jam.
4. Tekan **Ambil bayaran**.

| Layanan | Harga dasar | Untuk |
|---|---|---|
| Cek Tekanan Freon | 45 koin | semua |
| Isi Freon | 130 koin | semua |
| Ganti Filter Kabin | 85 koin | semua |
| Cuci Evaporator | 190 koin | semua |
| Flush Sistem AC | 290 koin | semua |
| Perbaikan Kondensor | 460 koin | semua |
| Ganti Kompresor | 780 koin | semua |
| Service Double Blower | 330 koin | van, SUV, travel, ambulans, angkot |
| Service AC Bus/AKAP | 430 koin | bus |
| Overhaul AC Transportasi | 980 koin | truk, angkot, travel, ambulans, bus |
| Lacak Kebocoran UV | 150 koin | semua |
| Fogging Kabin | 105 koin | semua |
| Ganti Katup Ekspansi | 320 koin | semua |
| Ganti Belt & Kipas | 240 koin | semua |

- **Kru:** 4 tempat langsung aktif, dan setiap teknisi yang direkrut membuka 2 tempat lagi, sampai 8 orang dan 20 tempat. Ada teknisi AC mobil, bus, dan transportasi; di bidangnya mereka lebih cepat dan bintangnya lebih banyak.
- **Promo acak:** hari, jam, dan potongannya (10 sampai 25%) tidak tentu, misalnya Diskon Freon atau Promo Armada Bus.
- **Tagihan bulanan:** listrik tegangan tinggi, stok freon, perawatan alat, sewa dan pajak lahan, dan gaji. Semuanya juga ada di jendela **Keuangan**.

## Side job dan nego gaji

Mulai level 3, buka **Misi**, tab **Side job** (v2.25). Ada 16 macam pekerjaan, dari menyebar brosur sampai audit pendingin transportasi kota. Papannya berisi 6 lowongan dan ganti tiap 6 jam.

| Minta bayaran | Dari tarif normal | Peluang awal |
|---|---|---|
| Rendah | 90% | 95% |
| Normal | 100% | 80% |
| Tinggi | 135% | 40% |
| Nekat | 180% | 10% |

Peluangnya naik bersama levelmu, namamu, dan skill kru AC. Kalau ditolak, terima tawaran mereka yang lebih rendah atau coba sekali lagi. Terlalu nekat membuat mereka tidak mau bicara dulu selama 2 jam.

## Spesialis Desain Interior Mobil

Usaha interior mobil di **Peta kunjungan** (v2.23), terbuka di level 7. Lahannya 5.500 koin **atau 11 gems**, dibangun 11 jam, dan bisa dipercepat dengan gems. Cara mainnya sama dengan Spesialis Audio Mobil: 4 tempat, antrean pelanggan, karyawan, promo, dan tagihan bulanan.

1. Tekan **Interior Mobil** di peta, lalu pilih pelanggan di antrean.
2. Pilih **bahan** dan **siapa yang mengerjakan**. Atap mobilnya terbuka, jadi kabinnya terlihat dalam 3D. Geser untuk memutar.
3. Tekan **Pasang**, tunggu selesai, lalu **ambil bayaran**.

| Pekerjaan | Harga dasar | Lama dasar |
|---|---|---|
| Jok & Sarung Jok | 420 koin | 24 menit |
| Setir | 190 koin | 10 menit |
| Dasbor & Trim | 320 koin | 18 menit |
| Panel Pintu | 260 koin | 16 menit |
| Karpet | 170 koin | 10 menit |
| Plafon | 240 koin | 16 menit |
| Lampu Ambient | 220 koin | 14 menit |
| Paket Full Interior | 1.640 koin | 80 menit |

| Kelas | Bahan |
|---|---|
| Entry | Kain Jacquard, Kulit Sintetis, Karet TPE, LED Satu Warna |
| Mid | Kulit Asli, Suede, Beludru, Kayu Asli, LED Neon |
| High | Kulit Nappa, Alcantara, Serat Karbon, Karpet Wol, Lampu Bintang |

Setiap bahan punya beberapa warna, dan teksturnya terlihat di model 3D-nya.

- **Mobilku:** ganti bagian kabin mobilmu sendiri satu per satu, atau sekaligus lewat paket lengkap. Bayarnya bahan saja, dengan **koin atau gems**. Pilihanmu langsung tampak di kabin 3D, lalu tersimpan di mobil itu. Nilai nyamannya 0 sampai 100.
- **Karyawan:** 3 tukang interior, 1 penjahit jok, dan 1 kasir.
- **Semua mobil di game** bisa dibuka kabinnya, termasuk mobil listrik dan mobil bensin. Mobil bermesin tengah punya dua kursi.

Alcantara adalah merek dagang. Kalau game mau dirilis ke publik, periksa dulu izin memakai namanya.

## Keuangan, biaya operasional, dan pajak

Tombol **Keuangan** ada di garasi mulai level 5. Satu bulan di game sama dengan satu minggu sungguhan, mulai hari Senin.

| Tab | Isi |
|---|---|
| Ringkasan | koin sekarang, tagihan, yang perlu disiapkan, dan peringatan kalau koin hampir habis |
| Operasional | pemasukan dan pengeluaran toko audio dan toko interior, masing-masing sendiri: Listrik & Utilitas, air dan perawatan alat, Gaji Karyawan |
| Pajak | tagihan pajak, perkiraan bulan ini, dan pajak setiap mobil |
| Riwayat | tagihan yang lalu beserta dendanya |

| Pajak | Besarnya sebulan |
|---|---|
| Pajak Mobil (PKB) | 0,3% dari harga mobil, naik bertahap mulai mobil kedua, jauh lebih murah untuk mobil listrik |
| Pajak Bangunan (PBB) | 1% dari harga lahan usaha, ditambah garasi dan lantai atasnya |
| Pajak Usaha (PPh UMKM) | 0,5% dari koin yang masuk, kalau punya usaha |
| Pajak Reklame | 25 koin untuk setiap usaha yang berdiri |
| Pajak Barang Mewah | mobil mulai 60.000 koin, pelek eksklusif, serta audio dan interior kelas High |

- Tagihannya datang setiap Senin. Biaya operasional dibayar paling lambat Rabu, pajak paling lambat Kamis. Kalau kamu baru membuka game sesudahnya, kamu tetap punya dua hari.
- Tekan **Bayar**, atau nyalakan **Bayar otomatis**.
- Telat membayar operasional kena denda 10%, dan toko itu tidak bisa menerima mobil baru sampai dibayar. Telat membayar pajak kena denda 10% setiap minggu, paling banyak 50%.
- Pajak sebulan paling banyak 15% dari koin yang masuk. Mobil dan usahamu tidak pernah disita.
- Bulan tanpa pemasangan berarti tokonya libur, jadi tidak ada tagihan operasional.

## Cuci Mobil Kinclong

Usaha cuci mobil di **Peta kunjungan**, terbuka di level 4 setelah lahannya dibeli di Toko dan gedungnya jadi. Tempatnya 3D: geser untuk memutar, dan perbesar untuk melihat busa, sikat, dan pekerjanya.

1. Tekan **Cuci mobil** di peta. Ada **10 tempat cuci** dan **10 pekerja**.
2. Pilih mobil dari antrean satu per satu, atau tekan **1, 2, 3, sampai 10** untuk mengambil beberapa sekaligus.
3. Tentukan pekerjanya: **1–1, 1–2, atau 1–3** (satu mobil dengan satu, dua, atau tiga pekerja). Lebih banyak pekerja berarti lebih cepat, dengan upah sedikit lebih banyak.
4. Tekan **Cuci**. Untung bersihnya sudah tertulis sebelum kamu menekan. Mobil tetap dicuci waktu gamenya ditutup.
5. Setelah selesai, **ambil bayaran**.

| Paket (koin, 1 pekerja) | Kecil | Sedang | Besar | Jumbo |
|---|---|---|---|---|
| Cuci Kilat, mulai 5 menit | 60 | 75 | 95 | 120 |
| Salju Tebal, mulai 10 menit | 110 | 140 | 175 | 220 |
| Cuci + Wax, mulai 20 menit | 210 | 265 | 335 | 420 |
| Detailing Komplit, mulai 45 menit | 500 | 625 | 800 | 1.000 |

| Biaya | Cara membayarnya |
|---|---|
| Sabun dan air | dipotong waktu mengambil bayaran |
| Upah, 2 koin per pekerja per menit | dipotong waktu mengambil bayaran |
| Listrik, 9 koin per kWh | tagihan, bayar kapan saja. Di 120 kWh listriknya padam sampai dibayar, dan boleh dibayar sebagian |

Pengunjung mengikuti jam: paling ramai sore hari dan akhir pekan, sepi malam hari dan waktu hujan. Semakin banyak mobil yang dicuci, semakin terkenal tempatmu, dan harganya naik sampai 30%.

## Terminal Bus

PO bus antar kota milikmu di **Peta kunjungan**, terbuka di level 7 setelah **Lahan Terminal Bus** dibeli di Toko dan terminalnya jadi.

Ada dua armada di dua tab, **Bus Bensin** dan **Bus Listrik**. Keduanya punya bus, keberangkatan, dan hasil sendiri, tapi trayeknya sama.

1. Tekan **Terminal** di peta, lalu pilih tabnya. Di setiap armada satu **Laksana Legacy SR3 HD** sudah menunggu di Jakarta, gratis.
2. Pilih trayek. **Jakarta – Bandung** bolak-balik terbuka dari awal, yang lain setelah cukup banyak perjalanan.
3. Pilih bus satu per satu, atau tekan **1–1, 2–2, 3–3, 5–5, 10–10**, atau **Semua**. Tombol itu mengambil bus dari kedua kota sekaligus. Paling banyak **20 bus bensin dan 20 bus listrik** di jalan.
4. Tekan **Berangkatkan**. Teloletnya berbunyi. Untung yang tertulis di tombol adalah untung yang kamu terima, belum termasuk tip dan pengisian energi.
5. Setelah sampai, **ambil hasilnya**. Bus berdiri di kota tujuan, jadi berangkatkan lagi pulang.
6. Kalau bensin atau baterainya tidak cukup untuk trayeknya, bus tidak bisa berangkat. Tekan **Isi bensin** atau **Cas baterai** di kartunya, atau **Isi semua** dan **Cas semua**.

| | Bus Bensin | Bus Listrik |
|---|---|---|
| Model | 50 | 40 |
| Paling banyak | 20 bus | 20 bus |
| Sekali isi penuh | 1.200 km | 900 km |
| Biaya isi per 100 km | 55 koin (tiga as 72) | 20 koin (tiga as 26) |
| Biaya sewa jalan (peron, tol, kru) | penuh | 30% lebih murah |
| Harga bus kedua | mulai 9.500 koin | mulai 12.750 koin |

| Trayek dari Jakarta | Terbuka setelah |
|---|---|
| Bandung | langsung |
| Cirebon | 10 perjalanan |
| Semarang | 40 perjalanan |
| Yogyakarta | 80 perjalanan |
| Solo | 130 perjalanan |
| Surabaya | 200 perjalanan |
| Malang | 300 perjalanan |

| Kelas | Bensin | Listrik | Bentuknya |
|---|---|---|---|
| SDD (Double Decker) | 16 | 8 | dua lantai, tiga as |
| UHD (Ultra High Decker) | 2 | 4 | lantai sangat tinggi, tiga as |
| SHD / XHD | 18 | 12 | lantai tinggi, kaca tunggal atau ganda |
| MHD / HD | 9 | 6 | lantai sedang, dua as |
| Sleeper / Suites | 5 | 10 | kabin tidur dua tingkat |

- **Beli dan tukar tambah** dengan koin atau gems, sampai 20 bus per armada. Kalau menukar, kamu hanya membayar selisihnya. Bus bensin hanya bisa ditukar dengan bus bensin, dan bus listrik dengan bus listrik.
- **Enam livery** gratis: Kilat Parahyangan, Senja Cipularang, Mega Mendung, Elang Emas, Kawung Mataram, dan Ombak Pantura.
- **Bunyikan telolet** ada di terminal dan di tampilan 3D bus di Garasi usaha. Ada enam nada, bergantian setiap ditekan.
- **Bus yang sedang di jalan** mengosongkan tempatnya di ruang Garasi usaha sampai kembali. Di daftarnya tetap terlihat, dengan tanda Di jalan dan sisa waktunya.
- **Bus listrik** mudah dikenali: ada baterai di atap, garis lampu hijau di depan, dan colokan di samping.
- **Progres dari versi 2.09** tetap terbuka. Bus dengan mesin yang tidak dijual lagi mendapat mesin yang harganya sama atau lebih mahal, gratis, dan bus listrik pertamamu langsung datang.
- **Galeri mobil** punya pilihan armada dan kelas bus. Bus yang belum pernah kamu punya berwarna abu-abu dan terkunci.

## Nadh Truck

Usaha sewa truk di **Peta kunjungan**, terbuka di level 7 setelah lahannya dibeli di Toko dan gudangnya jadi. Lama dibangunnya 14 jam, atau langsung jadi dengan gems.

1. Tekan **Nadh Truck** di peta. Awalnya kamu punya satu truk, **Mitsubishi Colt L300**, dan itu gratis.
2. Ada 2 sampai 6 pesanan, tergantung ramainya. Satu di antaranya selalu untuk **food truck**: kopi atau jajanan. Tekan **Sewakan**, dan truknya keluar 15 menit sampai 8 jam, juga waktu gamenya ditutup. Tidak ada yang cocok? Tekan **Cari yang lain**.
3. Bak dan livery truknya otomatis mengikuti penyewanya. "Nadh Truck" hanya nama usahanya, jadi hanya tertulis di gudang.
4. Setelah kembali, **ambil hasilnya**. Solar, kru, dan bahan sudah dipotong.
5. Tambah truk atau ganti ke truk yang lebih besar dengan **koin atau gems**, pilih salah satu. Tidak ada syarat lain.

| Yang menyewa | Bentuk truk |
|---|---|
| Sayuran, bahan bangunan, ternak (ayam, kambing, domba, sapi) | Pickup, atau pickup besar mulai Toyota Dyna |
| Paket, minimarket, supermarket, pindahan, ikan segar, panggung konser | Truk box kecil, atau truk box besar mulai Toyota Dyna |
| Kopi susu, jajanan | Food truck |

| Truk | Harga ganti | Bayaran |
|---|---|---|
| Mitsubishi Colt L300 | gratis dari awal | x1 |
| Toyota Hilux Rangga | 6.000 koin atau 12 gems | x1,25 |
| Toyota Dyna | 10.000 koin atau 20 gems | x1,55 |
| Isuzu Elf Giga | 17.000 koin atau 34 gems | x1,95 |
| Hino Dutro | 27.000 koin atau 54 gems | x2,4 |
| Mitsubishi Fuso | 40.000 koin atau 80 gems | x2,95 |
| UD Trucks | 60.000 koin atau 120 gems | x3,7 |

Kamu bisa punya sampai **20 truk**. Truk ke-2 harganya 7.000 koin, ke-3 11.000, ke-4 16.000, lalu naik 1.000 koin setiap truk sampai 32.000 untuk truk ke-20. Dengan gems: 14 untuk truk ke-2 sampai 64 untuk truk ke-20. Satu penyewa memakai satu truk, dan truk tanpa penyewa tetap di gudang. Setelah satu truk berangkat, penyewa baru datang, jadi ke-20 truk bisa jalan bersamaan. Lima pangkat menaikkan bayaran sampai 30%.

## Sewa ambulans

Rumah sakit di **Peta kunjungan**, terbuka di level 6 setelah lahannya dibeli di Toko dan gedungnya jadi. Kamu menyewakan ambulans dari halamannya.

1. Tekan **Rumah sakit** di peta, lalu beli ambulans pertamamu, **Mitsubishi Colt L300**, seharga 4.500 koin. Itu modalnya.
2. Ada 2 sampai 5 orang yang mau menyewa, tergantung ramainya: antar pasien, siaga lomba, siaga konser, sampai jaga malam di klinik. Tekan **Sewakan**, dan ambulansnya keluar 10 menit sampai 8 jam, juga waktu gamenya ditutup. Tidak ada yang cocok? Tekan **Cari yang lain**.
3. Setelah kembali, **ambil hasilnya**. Bensin dan kru sudah dipotong.
4. Ganti mobilnya selangkah demi selangkah:

| Ambulans | Harga ganti | Terbuka setelah | Bayaran |
|---|---|---|---|
| Mitsubishi Colt L300 | 4.500 koin (beli pertama) | langsung | x1 |
| Suzuki APV | 5.000 koin | 4 kali sewa | x1,25 |
| Daihatsu Gran Max | 8.000 koin | 10 kali sewa | x1,55 |
| Hyundai Starex Mover | 15.000 koin | 22 kali sewa | x1,95 |
| Toyota Hiace | 26.000 koin | 40 kali sewa | x2,5 |
| Toyota Alphard 2026 | 45.000 koin | 70 kali sewa | x3,2 |

Mobil yang lebih bagus juga boleh mengambil pesanan yang lebih besar. Ambulans ke-2 terbuka setelah 8 kali sewa (6.000 koin) dan ke-3 setelah 30 kali (9.000 koin). Lima pangkat menaikkan bayaran sampai 30%.

## Usaha travel

Kantor berwarna hijau toska di **Peta kunjungan**, terbuka di level 4 setelah lahannya dibeli di Toko dan gedungnya jadi. Usahanya milikmu, rutenya Jakarta ke Bandung dan Bandung ke Jakarta.

1. Buka **Peta kunjungan**, geser petanya ke atas, lalu tekan **Travel**. Kamu mulai dengan satu **Isuzu Elf**.
2. Penumpang berkumpul sendiri di dua kota, juga waktu gamenya ditutup. Tekan **Berangkat**, tunggu sampai mobilnya tiba, lalu **ambil hasilnya**.
3. Bensin, tol, dan sopir dipotong dari ongkos. Mobil hanya berangkat kalau penumpangnya cukup, jadi kamu tidak pernah rugi.
4. Kalau total untungnya cukup, **tambah mobil** (paling banyak lima) atau **ganti jadi Toyota Hiace**, yang lebih cepat dan ongkosnya lebih tinggi.

Ongkos satu kursi Elf: 18 koin di hari biasa, 28 di akhir pekan, 36 di hari libur. **Promo** muncul di tanggal acak dengan potongan acak 10% sampai 50%, dan hari itu penumpangnya lebih ramai. Kalender di kantornya menunjukkan ongkos dan promo 14 hari ke depan.

Hari libur 2027 mengikuti SKB pemerintah, termasuk Nyepi dan Waisak. Tahun 2028 sampai 2036 masih perkiraan dan bisa berbeda sehari dari pengumuman resmi.

## Peta kota

Sejak versi 2.07 seluruh kota di **Peta kunjungan** adalah model 3D: gedung dengan jendela dan etalase, jalan dua lajur dengan zebra cross, pohon, lampu, mobil, dan orang. Setiap tempat punya blok sendiri, dan Distrik EV menyambung langsung ke kota. Gambarnya dibuat dengan `npm run city` di folder `app`.

Seret **Peta kunjungan** dengan jari atau mouse. Tombol di pojok kanan bawah memperbesar, memperkecil sampai seluruh kota terlihat, dan kembali ke garasimu.

## Taxi online

Gedung hijau di **Peta kunjungan**, terbuka di level 3 setelah lahannya dibeli di Toko dan gedungnya jadi. Kamu bisa menarik penumpang kapan saja, tanpa batas dan tanpa bensin.

1. Buka **Peta kunjungan**, tekan **Taxi**, lalu pilih satu dari 2 sampai 5 order, tergantung ramainya. Tidak ada yang cocok? Tekan **Cari order lain**.
2. Ikuti **panah biru** di jalur kiri. Berhenti di **kotak hijau** untuk menjemput, lalu antar sampai tujuan. Peta kecil di bawah rating menunjukkan jalannya.
3. Rating mulai dari **5,0**. Menabrak, menerobos lampu merah, naik trotoar, dan terlambat menurunkannya. Di bawah 2,5 penumpangnya turun.
4. Rating 4,5 ke atas mendapat **tip**. Penumpang yang **buru-buru** atau **minta santai** memberi dua kali lipat.

Kotanya selalu 3D, juga di HP yang kartu grafisnya tidak bisa dipakai. Mobilmu tetap gembul di sana, dengan livery, pelek, dan body kitnya. Hanya warna kaca film dan lampunya yang tidak ikut.

Papan ketik: tombol panah atau WASD, dan V untuk ganti kamera. Tarif naik di jam sibuk (6 sampai 9 dan 16 sampai 19) dan malam hari. Penumpang ke-3, ke-6, dan ke-10 setiap hari memberi bonus, dan lima pangkat mitra menaikkan tarifmu sampai 50%.

## Sekolah mengemudi

Gedung kuning di **Peta kunjungan**, terbuka di level 2. Kamu menyetir mobilmu sendiri di lapangan latihan 3D.

1. Buka **Peta kunjungan**, tekan **Sekolah**, lalu pilih pelajaran. Ada dua belas, dari jalan lurus sampai ujian akhir.
2. Tekan **Contoh** kalau ingin melihat Pak Sabar menyetir dulu.
3. Pegang **setir, gas, dan rem** sendiri. Untuk **mundur**: berhenti, lepas rem, lalu tekan lagi. Papan ketik: tombol panah atau WASD, V untuk ganti kamera, R untuk mengulang.
4. Nilai mulai dari 100. Kerucut, tabrakan, lampu merah, dan terlambat mengurangi nilai. Lulus mulai 60, tiga bintang mulai 95.
5. Empat pelajaran lulus berarti satu SIM: **Perunggu** (level 2), **Perak** (level 6), dan **Emas** (level 12).

Lapangannya selalu 3D, juga di HP yang kartu grafisnya tidak bisa dipakai. Mobilmu tetap gembul di sana, dengan livery, pelek, dan body kitnya. Hanya warna kaca film dan lampunya yang tidak ikut.

Belajar tidak memakai bensin dan mobilmu tidak rusak. Setiap bintang baru dibayar koin sekali, dan tiga latihan ulang sehari dibayar koin.

## Uji tenaga

Mobilmu naik ke atas rol di bengkel uji 3D, lalu grafik tenaganya muncul. Terbuka di level 5.

1. Buka **Acara**, tab **Uji tenaga**, atau tekan **Uji tenaga** di jendela Mesin. Pilih mobil dan tekan **Naik ke rol**.
2. **Tahan gas**, lalu **lepas di kotak hijau** untuk tiga bintang. Papan ketik: spasi. Geser gambarnya untuk melihat mobil dari sisi lain.
3. Lihat grafik tenaga (HP) dan torsi (Nm). Sentuh grafiknya untuk membaca angkanya.
4. Upgrade mesinnya, lalu **uji lagi**. Garis putus-putus adalah tenaga sebelum upgrade.

Menguji gratis dan tidak memakai bensin. Tiga uji yang bagus setiap hari dibayar koin, dan tangga tenaga dari 200 sampai 950 HP membayar hadiah sekali.

## Roda berputar

Di semua balapan, roda mobil berputar mengikuti lajunya. Jari-jari peleknya kabur saat kencang, dan roda belakang selip lebih dulu saat gas ditahan di garis start atau saat mobil meluncur di balapan drift. Pelek dan ban dari toko ikut berputar.

## Drag jarak

Balapan lurus dengan jarak sungguhan, di lintasan 3D: 500 m, 750 m, 1 km, 1,25 km, 1,5 km, 1,75 km, dan 2 km.

1. Buka **Balapan**, tab **Drag jarak**, pilih mobil dan jaraknya. Jarak yang lebih jauh terbuka di level yang lebih tinggi (level 3 sampai 16).
2. Tekan gas saat lampu hijau, **tahan**, lalu **lepas di kotak hijau** supaya bannya menggigit.
3. **Oper gigi** setiap jarumnya masuk kotak hijau. Ada enam gigi.
4. Pakai **nitro** mulai gigi 3. Jumlah tabungnya 1 sampai 4, tergantung jaraknya.

Setiap jarak punya tiga lawan yang makin jago, dengan mobil yang secepat mobilmu. Kalahkan semua 21 lawan untuk **Trofi Raja Drag**. Papan ketik: spasi dan N.

## Pesta Tahun Baru

Berlangsung setiap tahun dari 22 Desember sampai 4 Januari:

1. Tekan tombol kembang api di atas garasi, atau buka **Acara**, tab **Tahun Baru**.
2. Main seperti biasa untuk mengumpulkan kembang api, sampai 40 sehari. Hadiah harian, tiga tugas, dan pertunjukan memberi tambahan.
3. Ambil hadiah di **Jalur hadiah**: koin, gems, dan Menara Jam Tahun Baru. Setelah 300 kembang api, pilih satu **mobil emas**: Toyota Supra, Nissan Skyline, atau Lamborghini Countach.
4. **Nyalakan kembang api** setiap hari: tekan tepat saat roket melewati cincin emas, sampai 1.800 koin dan 20 kembang api.
5. Saat tahun berganti, buka **kado tengah malam**: 20.270 koin dan 10 gems.

Hadiah yang sudah dicapai masih bisa diambil setelah pestanya selesai.

## Rakit mesin

Orang membawa mesin yang terbongkar, dan kamu yang merakitnya, mulai level 6:

1. Buka **Acara**, tab **Rakit mesin**, lalu tekan **Rakit**. Mesinnya 3D: geser dengan jari atau mouse untuk memutarnya.
2. Pilih bagian dari kotak. Urutannya bebas, asal bagian yang dibutuhkannya sudah terpasang. Kalau belum bisa, game menjelaskan alasannya. Bebek karet, donat, dan gelas kopi jangan dipasang.
3. Setelah kepala silinder dan sabuk timing terpasang, tekan tombol saat tandanya di hijau.
4. Tekan **Hidupkan mesin** dan dengarkan suaranya.

Ada lima mesin: 4 silinder segaris, Boxer 4 (level 9), V6 (level 13), V8 (level 18), dan V12 (level 26). Rakitan yang rapi dan tekanan yang pas memberi sampai 3 bintang. Pesanan baru datang setiap 25 menit, paling banyak 5 sehari, dan latihan boleh kapan saja.

## Mobil derek

Jemput mobil orang yang mogok, mulai level 5:

1. Buka **Peta kunjungan**, beli lahannya di Toko, tunggu garasinya jadi, tekan **Derek**, lalu beli truknya (1.500 koin).
2. Kalau ada yang menelepon, tekan **Jemput**. Tekan titik kuning satu per satu untuk membuat jalan ke mobilnya. Angka di jalan adalah lamanya dalam menit, dan jalan bergaris merah putih ditutup.
3. Kaitkan dua rantai: tekan saat jarumnya di bagian hijau.
4. Cari jalan pulang. Gang sempit tidak muat lagi, karena ada mobil di belakangmu.

Jalan yang cepat dan rantai yang pas memberi sampai 3 bintang. Panggilan baru datang sekitar 20 menit sekali, 7 menit waktu ramai sekali dan 40 menit waktu sepi, paling banyak 6 sehari.

## Sewakan mobil

Mobil yang menganggur bisa menghasilkan koin, mulai level 4:

1. Buka **Pasar mobil** (tombol kios di kanan layar), tab **Sewakan**. Bisa juga klik satu mobil lalu **Sewakan**.
2. Pilih orang yang mau menyewa, lalu mobilnya. Mobil dari gudang dan lantai 2 juga boleh. Yang sesuai keinginan mereka dibayar 40% lebih banyak, dan mobil bersih 10% lebih banyak.
3. Selama 2, 6, 12, atau 24 jam mobil itu tidak bisa dipakai. Setelah kembali, tombol kios mendapat titik merah dan bayarannya bisa diambil kapan saja.

Mobilnya selalu pulang, hanya sedikit kotor dan bensinnya berkurang. Makin banyak bintang dari penyewa, makin besar semua bayarannya. Level 8, 13, 20, dan 28 menambah satu mobil yang bisa disewa bersamaan.

## Siang dan malam

Garasi mengikuti jam perangkatmu: pagi mulai pukul 05.00, siang 07.00, senja 17.00, dan malam 19.00. Saat gelap, lampu jalan dan jendela kota menyala. Kalau lebih suka selalu siang atau selalu malam, tekan gambar musim di atas garasi lalu pilih di bagian **Siang dan malam**. Ini hanya mengubah tampilan, bukan hadiah.

## Misi harian dan mingguan

Sejak v2.25 setiap misi juga memberi XP, dan misi mingguan yang besar memberi gems. Jenis barunya antara lain servis di bengkel AC, bus, side job, sewa truk, dan angkot.

1. Pilih **Misi**. Tab **Harian** berisi 15 misi baru setiap hari, dan tab **Mingguan** sampai 15 misi yang lebih besar.
2. Misinya diambil dari lebih dari 200 jenis dan disesuaikan dengan level kamu.
3. Ada hadiah tambahan setelah 3, 5, 8, dan 12 misi, jadi tiga misi boleh dilewati. Tombol **Ambil semua hadiah** mengambil semuanya sekaligus.

## Lapak khusus

1. Klik lapak yang kosong, lalu buka tab **Lapak**.
2. Pilih lapak ban (level 4), cat (level 7), mesin (level 9), atau interior (level 12). Lapaknya berubah di tempat, jadi tidak perlu tanah baru.
3. Pekerjaan bertanda petir selesai 25% lebih cepat di sana dengan bayaran yang sama. Pekerjaan lain tetap bisa.

## Balapan oval dan pit stop

1. Mulai level 6, pilih **Balapan**, lalu tab **Oval**. Ada 4 sirkuit dan 8 mobil di setiap balapan.
2. Tahan gas di lurusan dan lepas sebelum tikungan. Pindah lajur untuk menyalip, dan ikuti mobil lain dari dekat untuk mendapat slipstream.
3. Bensinnya tidak cukup sampai finis, jadi tekan **Masuk pit** satu kali. Tekan tombol besar empat kali saat garis putih ada di zona hijau, satu kali untuk setiap ban.
4. Di komputer: spasi untuk gas, panah kiri dan kanan untuk lajur, dan P untuk pit.

## Isi folder

- `app/src/game`: aturan game dan katalog mobil, part, serta misi
- `app/src/components`: tampilan
- `app/scripts/cars`: model 3D yang menghasilkan gambar mobil
- `app/public/cars`: gambar mobil yang sudah jadi
- `app/scripts/tow` dan `app/public/tow`: model 3D truk derek dan gambarnya
- `app/scripts/bench` dan `app/public/bench`: model 3D mesin di meja rakit dan gambarnya
- `.claude/skills/garasi-gembul`: panduan untuk Claude Code, terbaca otomatis saat repo ini dibuka
- `.claude/skills/garasi-gembul-apk`: panduan dan proyek awal untuk membuat APK Android
- `replica`: riset, rancangan, daftar fitur, dan catatan pengerjaan

## Merek mobil

Nama dan desain mobil adalah milik pabrikan masing-masing. Proyek ini tidak berafiliasi dengan mereka. Perlu izin sebelum game dirilis ke publik.
