// Menulis daftar semua fitur ke README-APK.md, README-WINDOWS.md, dan references/fitur.md. Jalankan dari mana saja:
//   node .claude/skills/garasi-gembul-apk/scripts/fitur.mjs          tulis ulang
//   node .claude/skills/garasi-gembul-apk/scripts/fitur.mjs --cek    hanya memeriksa apakah daftarnya masih cocok
// Fitur baru: satu baris di `groups`. Skrip ini gagal kalau ada file aturan di app/src/game yang belum masuk, atau layar yang tidak ada.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../../../", import.meta.url), at = (p) => new URL(p, root), read = (p) => readFileSync(at(p), "utf8");
/** [sejak versi, fitur, file aturan, layar, yang harus tetap sama saat dipindahkan] */
const groups = [
  ["Inti permainan", [
    ["1.0", "Garasi: bengkel, toko, tingkat, dan simpanan", "catalog engine save iso", "garage scene jobs-window windows", "Uang dan hadiah hanya berubah di `engine.ts`. Semua `id` katalog tersimpan di progres pemain"],
    ["1.3", "Modifikasi, cat, part, dan gaya garasi", "catalog", "parts room-window avatar-window", "Setiap part mengubah gambar mobil lewat lapisan yang sama"],
    ["1.4", "Cadangkan dan Pulihkan", "save api", "backup", "File cadangan harus bisa dibuka di web, Android, dan Windows"],
    ["1.6", "Perluasan garasi sampai 32 x 32 petak", "catalog", "land-window", "Jangan tertukar dengan lahan usaha"],
    ["1.7", "Gems, mata uang kedua", "catalog", "gems-window", "Namanya `credits` di simpanan. Tidak ada uang sungguhan"],
    ["1.8", "Karyawan garasi", "people", "windows jobs-window", "Semua orangnya karangan"],
    ["1.42", "Keahlian kerja, 5 tingkat per pekerjaan", "mastery", "jobs-window", "Dihitung dari pekerjaan yang sudah diambil bayarannya"],
    ["1.43", "Barang penghasil koin", "till", "till-window", "Terisi sekali, lalu menunggu dikosongkan"],
    ["1.46", "Garasi dua lantai", "loft", "loft-window loft-room", "Mobil di lantai dua tidak punya tempat di bawah"],
    ["1.48", "Level sampai 200 (100 sejak v1.48, 200 sejak v2.25)", "levels", "level-window", "Isinya dibaca dari daftar lain, tidak ditulis dua kali"],
    ["1.79", "Lapak khusus ban, cat, mesin, interior", "bays", "jobs-window", "Setiap pekerjaan ada di tepat satu lapak"],
    ["1.80", "Misi harian, mingguan, dan berantai", "tasks quest", "missions", "Levelnya dikunci saat hari dimulai"],
    ["2.22", "Keuangan, biaya operasional, dan pajak", "tax", "money-window", "Pajak paling banyak 15% dari pemasukan"],
    ["1.0", "Dua bahasa, penghubung layar, dan riwayat versi", "i18n store versions", "landing", "Semua teks ada versi Indonesia dan Inggris. Ketuk ganda dalam 0,6 detik diabaikan"],
  ]],
  ["Mobil dan koleksi", [
    ["1.18", "My Own Cars, mobil 3D yang bisa diputar, dan cerita mobilnya", "car-facts", "my-cars", "Mobil selalu model 3D asli yang tajam dan gembul"],
    ["1.24", "Bensin dan servis setiap mobil", "catalog", "car-care energy", "Bagian servis diambil lewat `careFor(mobil)`"],
    ["1.29", "Livery bawaan dan livery dari galeri", "livery pictures", "livery", "Gambar pemain disimpan di luar simpanan game"],
    ["1.38", "Galeri mobil, kelangkaan, dan hadiah koleksi", "sets", "gallery-window sets-tab", "Yang belum dimiliki abu-abu. Hadiah koleksi sekali saja"],
    ["1.39", "Upgrade bagian mesin", "motors", "engine-parts", "Suara dan grafik tenaga ikut jenis mesinnya"],
    ["1.40", "Dealer Ferrari", "dealer", "dealer", "Mobil yang dipajang berganti setiap minggu"],
    ["1.50", "Pelat nomor dan bonus cepat", "plates", "plate-window", "Tampilan pelat dibeli sekali untuk semua mobil"],
    ["1.51", "Cuci mobil sendiri", "wash", "wash-window", "Berbeda dari usaha Cuci Mobil Kinclong"],
    ["1.60", "Main ganti ban", "tires", "tires", "Semua tekanan lewat `press`"],
    ["1.69", "Sponsor", "sponsor", "sponsor-window", "Merek karangan. Stikernya bagian dari tampilan mobil"],
    ["1.85", "Rakit mesin 3D", "bench", "bench-window", "Yang dikirim hanya daftar pilihan dan dua waktu tekan"],
    ["1.89", "Uji tenaga (dyno)", "dyno", "dyno-window", "Puncak grafik selalu sama dengan `carPower`"],
    ["2.03", "Distrik EV, 107 mobil listrik dari 36 merek", "ev", "ev-dealer", "Tidak masuk `allCars`, supaya undian lama tidak berubah"],
    ["2.04", "Baterai, SPKLU, dan token listrik garasi", "charge", "charge spklu-window", "Baterai disimpan di `car.fuel`"],
    ["2.14", "Layanan dealer: servis, promo, tukar tambah, test drive", "dealership testdrive", "dealer-hub dealer-stage", "Test drive memakai mobil 3D aslinya, ketajamannya tidak boleh turun"],
    ["2.16", "HRD di semua dealer", "hrd", "hrd-room", "Satu bulan = satu minggu sungguhan"],
    ["2.17", "Tas dan harga brosur terkunci", "bag", "bag-window brochure", "Harga beli di dealer selalu lewat `askOf`"],
    ["2.20", "Distrik Bensin, 115 mobil dari 34 merek", "ice", "ev-dealer", "Setiap merek punya gedungnya sendiri"],
    ["2.27", "13 dealer mobil sport dan 40 mobilnya", "sport", "ev-dealer", "Dealer kelompok bisa menjual bensin dan listrik sekaligus"],
  ]],
  ["Balapan", [
    ["1.1", "Drag race, kota lawan, tantangan, dan speedometer", "race dare", "race dare race-street race-kind", "Kelas bensin dan listrik terpisah di semua balapan (v2.06)"],
    ["1.11", "Liga mingguan", "league", "league", "Poin lawan dihitung dari minggu dan jam"],
    ["1.12", "Taruhan mobil", "bet", "bet-tab", "Pemenang membawa pulang dua mobil"],
    ["1.20", "Mode cerita, 20 bab", "story", "story-page", "Urutan undian tidak boleh berubah"],
    ["1.52", "Kru balap", "pit", "pit-crew", "Setiap kru punya satu tugas di balapan"],
    ["1.56", "Grand Prix tim", "prix", "prix prix-race", "2 sampai 6 mobil, tiga balapan satu piala"],
    ["1.57", "Kejuaraan balap", "champ", "champ", "Lima balapan, tujuh lawan yang sama"],
    ["1.58", "Balapan taruhan koin", "pot", "pot", "Empat pembalap, pemenang mengambil semuanya"],
    ["1.72", "Balapan drift", "drift", "drift-window", "Seluruh balapan dihitung ulang dari `moves`"],
    ["1.77", "Balapan lawan teman di dalam game", "duel", "duel", "Temannya tetangga dan kenalan kopdar, bukan pemain lain"],
    ["1.78", "Balapan oval dan pit stop", "oval", "oval-window", "Gas hanya lepas oleh jari yang menekannya"],
    ["1.87", "Drag jarak 500 m sampai 2 km", "strip", "strip-window", "Simulasi 60 langkah per detik"],
    ["2.18", "Karier NASCAR", "nascar nascar-sim", "nascar-window nascar-race nascar-hall", "Tidak boleh memakai jam atau angka acak dari sistem"],
    ["2.19", "Karier Formula 1", "f1", "f1-window f1-cars", "Champion Special F1 tidak pernah dijual"],
  ]],
  ["Usaha milik pemain", [
    ["1.63", "Kota usaha, 10 jenis di 12 petak", "biz", "biz-window", "Satu dari setiap jenis"],
    ["1.83", "Mobil derek", "tow", "tow-window", "Peta jalannya dihitung dari `seed`"],
    ["1.91", "Taxi online", "taxi", "taxi-window", "Tanpa batas harian. Menyetirnya selalu 3D"],
    ["1.97", "Usaha travel Jakarta-Bandung", "travel", "travel-window", "Mobil tidak pernah berangkat rugi"],
    ["1.98", "Beli lahan di Toko, 13 usaha", "land", "plot-window", "Nomor lahan tersimpan, jadi tambah hanya di belakang"],
    ["1.99", "Sewa ambulans", "ambulance", "ambulance-window", "Urutan enam ambulans tetap"],
    ["2.00", "Nadh Truck", "trucks", "truck-window", "Livery truk ikut penyewanya, bukan nama usahanya"],
    ["2.02", "Garasi usaha dan 127 kendaraannya", "works", "works-window work-exhibit", "Dihitung, tidak disimpan"],
    ["2.08", "Garasi Angkot", "angkot", "angkot-window", "19 model, 27 rute"],
    ["2.09", "Terminal Bus, termasuk bus listrik (v2.10)", "bus", "bus-window", "Dua armada terpisah. Bus yang jalan keluar dari garasinya"],
    ["2.13", "Cuci Mobil Kinclong", "carwash", "carwash-window", "Tidak ada cucian yang rugi"],
    ["2.22", "Spesialis Audio Mobil", "audio", "audio-window", "Dasar aturan semua toko sesudahnya"],
    ["2.23", "Spesialis Desain Interior Mobil", "interior", "interior-window", "Bahan dan warna disimpan di `car.interior`"],
    ["2.24", "Ramai dan sepi di semua usaha", "crowd", "garage", "Sepi tidak pernah berarti kosong"],
    ["2.25", "Spesialis AC, 20 kendaraan sekaligus", "ac", "ac-window", "Mode otomatis harus memberi hasil sama, sering atau jarang dilihat"],
    ["2.26", "Nama usaha sendiri, toko, dan kegiatan", "names kiosk", "shop-corner", "Nama baru juga tampil di papan 3D"],
    ["2.28", "Spesialis Kelistrikan Mobil", "volt", "volt-window", "Lampu disimpan di `car.lamps`"],
    ["2.28", "Karyawan di semua usaha: lowongan, wawancara, nego, resign, gajian", "staff", "staff-room money-window", "Jawaban nego tetap, memuat ulang tidak mengundi lagi"],
    ["2.29", "Bengkel Mobil, 102 layanan dan 10 tempat", "repair", "repair-window", "Token listrik dibayar di muka. Kalau habis, pekerjaan baru ditolak"],
    ["2.29", "Rating semua usaha di Peta Gembul", "rating", "rating-window", "Dihitung, tidak disimpan, dan tidak bisa dibeli"],
  ]],
  ["Kota, teman, dan acara", [
    ["1.5", "Petualangan peta, rintangan, dan toko", "trail", "trail-window trail-map trail-stops", "Peta berganti tiap 14 hari, dihitung dari jam"],
    ["1.9", "Jalan-jalan dan antar barang", "catalog", "tour-window delivery", "Mobil yang pergi tidak bisa dipakai"],
    ["1.10", "Kontes mobil", "show", "events-window", "Juri memakai satu aturan untuk semua mobil"],
    ["1.13", "Peta kunjungan dan tetangga", "hood", "visit city-map", "Kotanya gambar 3D yang sudah jadi (`public/city`)"],
    ["1.14", "Kirim garasi ke teman", "share", "friends-window", "Setiap isi file diperiksa dulu"],
    ["1.15", "Acara musiman dan pesta Tahun Baru (v1.86)", "season party", "season-tab party", "Berjalan sendiri setiap tahun"],
    ["1.26", "Pameran mobil berkala", "expo", "expo", "Jadwalnya dari kalender"],
    ["1.27", "Pasar mobil", "market", "market-window", "Harga naik turun menurut peminat"],
    ["1.49", "Tempat rongsokan", "junkyard", "junkyard", "Rongsokan dirakit sampai jadi mobil lagi"],
    ["1.53", "Balai lelang", "auction", "auction-hall", "Empat mobil setiap empat jam"],
    ["1.55", "Kopdar, Sunmori, dan kotak surat", "kopdar mail", "kopdar mail-window", "Surat disimpan sebagai jenis dan angka, bukan teks"],
    ["1.64", "Tamu istimewa", "celeb", "celeb-window celeb-ride", "Semua tamunya karangan"],
    ["1.65", "Garasi impian tetangga", "dream", "dream-window", "Pilihan yang tidak terlihat bedanya tidak ikut"],
    ["1.70", "Bioskop drive-in", "cinema", "cinema-window cinema-lot", "Film karangan"],
    ["1.71", "Kuis berhadiah", "quiz", "quiz-window", "Soal dan jawaban teman dihitung dari `seed`"],
    ["1.73", "Kado untuk tetangga", "gifts", "gift-window", "Kado baru hanya di akhir daftar"],
    ["1.82", "Sewakan mobil", "rent", "rent-window", "Mobil tidak pernah hilang atau rusak"],
    ["1.90", "Sekolah mengemudi", "school", "school-window", "12 pelajaran, selalu 3D"],
    ["2.01", "Asuransi mobil", "insure", "insure-window hit-panel", "Selalu ada jalan gratis"],
    ["2.15", "Pameran Mobil Gembul tahunan", "fair", "fair-window fair-stage", "Semua cara menjual mobil memotong `promo`"],
    ["2.16", "Kuis booth", "boothquiz", "booth-quiz", "49 daftar hadiah yang berbeda"],
    ["2.17", "Teman Secret dan kontak", "secret secret-friends", "secret", "Orang sungguhan: ucapannya netral, perlu izin sebelum rilis"],
    ["2.25", "Side job dan nego gaji", "sidejob", "side-jobs", "Peluang selalu tertulis di tombolnya"],
    ["2.26", "Arisan", "arisan", "arisan-window", "Setiap orang pasti dapat satu kali"],
    ["2.26", "Touring antar kota", "touring", "touring-window", "Hanya di libur panjang"],
  ]],
  ["Hadiah, profil, dan kenangan", [
    ["1.16", "Hadiah masuk tiap hari", "login", "login-window", "Papan 7 hari dan 30 hari, keduanya berakhir dengan mobil"],
    ["1.28", "Mystery Box", "spin", "mystery-window box-window", "Semua peluang tertulis. Mobilnya diundi saat roda mulai"],
    ["1.37", "Gacha", "gacha", "gacha-window", "Setiap tarikan diundi sendiri"],
    ["1.54", "Halaman profil dan VIP", "profile vip", "profile-page profile-stage", "VIP hanya dari koin dan gems yang dipakai"],
    ["1.61", "Album foto", "album album-shelf", "album photo-window", "Foto disimpan di luar simpanan game"],
    ["1.62", "Paspor petualangan", "passport", "passport-window stamps", "Satu cap per tempat"],
    ["1.66", "Toko oleh-oleh dan stiker", "stickers", "sticker-window", "Id stiker tersimpan dan dipakai file teman"],
    ["1.74", "Statistik dan rekor", "stats", "stats-window", "Dicatat sekali di akhir setiap aksi"],
  ]],
  ["Suasana, suara, dan layar", [
    ["1.32", "Musik, efek suara, dan lagu sendiri", "sound synth songs", "music-window", "Paling banyak 20 lagu pemain"],
    ["1.35", "Lima musim dan cuaca", "climate", "climate-window weather", "Berbeda dari `season.ts` (acara kalender)"],
    ["1.81", "Siang dan malam", "daytime", "climate-window", "Hanya tampilan, tanpa hadiah"],
    ["2.21", "Pas di HP, tegak dan miring", "screen", "screen-tools", "Diperiksa di 360 x 786 dan 786 x 360"],
  ]],
];

const modules = readdirSync(at("app/src/game/")).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test.")).map((f) => f.replace(/\.tsx?$/, "")), rows = groups.flatMap(([, r]) => r);
const versions = [...read("app/src/game/versions.ts").matchAll(/^  \{ id: "([\d.]+)", date: "([\d-]+)", name: (\["(?:[^"\\]|\\.)*", "(?:[^"\\]|\\.)*"\]), changes: \[([\s\S]*?)\] \},?$/gm)].map((m) => ({ id: m[1], date: m[2], name: JSON.parse(m[3])[0], changes: [...m[4].matchAll(/^\s*(\["(?:[^"\\]|\\.)*", "(?:[^"\\]|\\.)*"\])/gm)].map((x) => JSON.parse(x[1])[0]) }));
const wrong = [
  ...modules.filter((m) => !rows.some((r) => r[2].split(" ").includes(m))).map((m) => `Belum masuk daftar: app/src/game/${m}`),
  ...rows.flatMap((r) => r[2].split(" ").filter((m) => !modules.includes(m)).map((m) => `Aturan tidak ada: ${m} (${r[1]})`)),
  ...rows.flatMap((r) => r[3].split(" ").filter((w) => !existsSync(at(`app/src/components/game/${w}.tsx`))).map((w) => `Layar tidak ada: ${w} (${r[1]})`)),
  ...rows.filter((r) => !versions.some((v) => v.id === r[0])).map((r) => `Versi tidak ada: ${r[0]} (${r[1]})`),
  ...(versions.length === (read("app/src/game/versions.ts").match(/^  \{ id: "/gm) ?? []).length ? [] : ["Ada versi yang tidak terbaca di versions.ts"]), ...versions.filter((v) => !v.changes.length).map((v) => `Versi tanpa isi: ${v.id}`),
];
if (wrong.length) { console.log(wrong.join("\n")); process.exit(1); }

const code = (list, tail = "") => list.split(" ").map((x) => `\`${x}${tail}\``).join(", "), note = "<!-- Dibuat oleh .claude/skills/garasi-gembul-apk/scripts/fitur.mjs. Jangan diedit, ubah skripnya lalu jalankan lagi. -->";
const tables = (h) => groups.map(([name, list]) => `${h} ${name}\n\n| Sejak | Fitur | Aturan | Layar | Yang harus tetap sama |\n|---|---|---|---|---|\n${list.map((r) => `| v${r[0]} | ${r[1]} | ${code(r[2])} | ${code(r[3])} | ${r[4]} |`).join("\n")}`).join("\n\n");
const intro = `Semua ${rows.length} fitur sampai v${versions[0].id}. **Aturan** ada di \`app/src/game\`, **Layar** di \`app/src/components/game\`.`;
const inside = (what) => `<!-- fitur:awal -->\n${note}\n\n## Daftar lengkap semua fitur\n\n${intro} ${what} Rincian setiap versi dari v1.0 ada di \`.claude/skills/garasi-gembul-apk/references/fitur.md\`.\n\n${tables("###")}\n\n<!-- fitur:akhir -->`;
const put = (file, text, before) => { const s = read(file), old = /<!-- fitur:awal -->[\s\S]*?<!-- fitur:akhir -->/; if (old.test(s)) return s.replace(old, () => text); if (!s.includes(before)) throw new Error(`${file}: tidak ada "${before.trim()}"`); return s.replace(before, () => `\n${text}\n${before}`); };
const files = {
  "README-APK.md": put("README-APK.md", inside("Di APK, semuanya sudah ikut karena aturan dan layarnya dipakai langsung dari `app`. Yang sudah dilihat di HP sungguhan hanya sebagian, lihat `apk/CATATAN.md`.\n\n**Yang hanya ada di APK:** layar pembuka dengan progres, masuk dan daftar akun lokal, ekspor dan impor akun ke file (`apk/src/platform/akun.ts`), lima menu bernama di garasi (`tool-menu.tsx`: Hadiah, Main, Mobil, Kota, Garasi), dan gerak balapan yang disambung di layar (`apk/src/web/mulus.tsx`).\n\n"), "\n## Membangun APK\n"),
  "README-WINDOWS.md": put("README-WINDOWS.md", inside("Versi Windows belum dibuat, jadi daftar ini adalah semua yang harus dipindahkan ke Rust. Centang satu per satu dan cocokkan hasilnya dengan versi web."), "\n## Membangun\n"),
  ".claude/skills/garasi-gembul-apk/references/fitur.md": `# Semua fitur Garasi Gembul\n\n${note}\n\n${intro} Aksi dan isi simpanannya ada di \`peta-kode.md\`, semua file layar di \`layar.md\`.\n\n${tables("##")}\n\n## Riwayat ${versions.length} versi\n\nYang baru di atas. Diambil dari \`app/src/game/versions.ts\`. Keterangan di versi lama bisa sudah diganti versi sesudahnya.\n\n${versions.map((v) => `### v${v.id} ${v.name} (${v.date})\n\n${v.changes.map((c) => `- ${c}`).join("\n")}`).join("\n\n")}\n`,
};
let stale = false; for (const [file, text] of Object.entries(files)) { if (process.argv.includes("--cek")) { if (!existsSync(at(file)) || read(file) !== text) { stale = true; console.log(`${file} sudah lama, jalankan fitur.mjs`); } continue; } writeFileSync(at(file), text); console.log(`${file}: ${Math.round(Buffer.byteLength(text) / 1024)} KB`); }
if (stale) process.exit(1); console.log(`${rows.length} fitur, ${modules.length} file aturan, ${versions.length} versi`);
