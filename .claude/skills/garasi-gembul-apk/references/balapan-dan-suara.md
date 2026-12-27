# Balapan dan suara

## Balapan drag

Semua balapan drag memakai satu layar: `Track` di `game/race.tsx`. Layar hanya mencatat empat waktu, `engine.ts` yang menilai.

```ts
type RaceInputs = { launch: number; lift?: number; shifts: number[] }   // milidetik sejak layar balapan tampil
```

1. `act("openRace", …)` (atau `openBet`, `openPot`, dan lainnya) mengembalikan `race` dengan `seed`.
2. `course(seed)` memberi waktu lampu hijau (`green`), titik oper gigi (`shiftAt`), dan titik gigit ban (`biteAt`).
3. Tekan pedal: `launch`. Tahan, lalu lepas di kotak hijau: `lift`. Tekan tiga kali untuk oper gigi: `shifts`.
4. Setelah gigi ketiga, layar memutar akhir balapan memakai `judge()` untuk tampilan, lalu `act("finishRace", { id, inputs })`. Mesin menghitung ulang dari waktu yang sama.

Yang wajib sama dengan versi web:

- **Satu jam.** Lampu, jarum, dan jari memakai `performance.now()` yang sama. Jangan memakai jam `reanimated` untuk satu dan jam JavaScript untuk yang lain.
- Pedal bereaksi saat jari **menyentuh** (`onPressIn`), dan `lift` saat jari diangkat, juga kalau jarinya sudah bergeser keluar tombol atau app ke latar belakang. Pakai `Gesture.Manual()` atau `onTouchEnd`/`onTouchCancel` di seluruh layar.
- Tekanan dalam 500 ms pertama diabaikan, dan dua tekanan dalam 200 ms dihitung satu.
- Menekan sebelum hijau adalah start curi, kalah langsung.
- Kru balap melebarkan zona hijau: `helpOf()` dan `biteHalf()`.
- Jarum memakai `rpmAt()`, speedometer memakai `speedAt()` dan `topAt()`. Angka maksimal speedometer berbeda setiap mobil. Pemilik meminta itu.
- Setiap balapan memberi XP, menang atau kalah.
- Posisi mobil digambar dari `useSharedValue`, supaya layar tidak dirender ulang React 60 kali per detik. Simpan waktunya tetap di JavaScript.
- Balapan yang sedang jalan tersimpan di `state.race`. Kalau app ditutup di tengah, ikuti `resumeBet`, `resumePot`, dan aturan di `race.tsx`.

Grand Prix tim (`prix-race.tsx`) berbeda: putaran sirkuit dengan `startPrix` dan `finishPrix({ id, pushes })`.

## Suara

`motors.ts` dan `synth.ts` menerima konteks audio dari luar, jadi langsung dipakai dengan `AudioContext` dari `react-native-audio-api`. Isi yang ditulis ulang hanya `sound.ts` dan `songs.ts`.

- **Tidak ada `createDynamicsCompressor`** di `react-native-audio-api` 1.0.3. Lewati, sambungkan ke satu `Gain` induk sekitar 0,6, lalu dengarkan apakah pecah saat kerumunan dan dua mesin berbunyi bersama. Belum dicoba di HP. Simpul lain yang dipakai game ini tersedia.
- Tipe konteksnya sedikit berbeda dari browser. Beri `as unknown as BaseAudioContext` di satu tempat saja, saat konteks dibuat.
- Jalur: `music` 0,7 (0 saat balapan), `effects` 1,3, `track` 0,6 (balapan).
- `count.mp3` berisi empat kata. Mulai dan lamanya dalam detik: one 0 dan 0,55; two 0,6 dan 0,55; three 1,2 dan 0,55; go 1,8 dan 1,5. Kata diucapkan pada waktu `countAt(green)`.
- `crowd.mp3` diputar berulang selama balapan, `cheer.mp3` saat start dan finis.
- Musik **berhenti seketika** saat layar balapan terbuka dan kembali setelahnya. Berlaku untuk semua balapan.
- `startMotor(ctx, bus, motors[idMobil], volume, tingkatMesin)`: volume 1,25 untuk pemain, 0,8 untuk lawan. Setiap gambar panggil `set(putaran, beban, posisi)`, dan `bang()` saat oper gigi.
- Musik dijadwalkan per birama dengan `playBar()`, setengah detik di depan.
- Berhenti saat app ke latar belakang (`AppState`).
- Pilihan suara disimpan di kunci `garage-sound`.
- Lagu milik pemain: salin file ke folder app dengan `expo-file-system`, paling banyak `SONGS` lagu dan `SONG_SIZE` byte. Jangan simpan alamat aslinya, karena izinnya hilang.
