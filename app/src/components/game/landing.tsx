"use client";
import Link from "next/link";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import * as cat from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { GOALS } from "@/game/league";
import { crew, STARS } from "@/game/people";
import { versions } from "@/game/versions";
import { TownView } from "./town-view";
import { LanguageChoice } from "./windows";

export const linkButton = "gloss-cta inline-flex h-15 items-center rounded-md px-8 text-lg font-bold text-on-cta hover:brightness-108 active:translate-y-0.5";
const row = ["porsche-911-1973", "vw-kombi-1965", "toyota-veloz-2022", "suzuki-jimny-2018", "nissan-skyline-r34"];
/** S01. */
export function Landing() {
  const { t } = useLang();
  return (
    <main>
      <section className="relative overflow-hidden">
        <TownView road={74} />
        <div className="relative mx-auto max-w-[var(--l-page)] px-4 pt-8 text-center md:pt-12">
          <h1 className="wide text-[clamp(3rem,11vw,6.5rem)] leading-none text-coins [-webkit-text-stroke:0.14em_var(--c-hud)] [paint-order:stroke_fill] drop-shadow-[0_6px_0_var(--c-hud)]">Garasi Gembul</h1>
          <div className="mx-auto mt-5 max-w-130 rounded-lg border-4 border-accent bg-surface p-4 shadow-pop">
            <p>{t("Terima servis, tinggalkan sebentar, lalu ambil bayarannya. Pakai koinmu untuk mobil, cat, dan garasi yang lebih luas.", "Take a job, leave for a while, then collect the pay. Spend it on cars, paint and a bigger garage.")}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2"><Link href="/play" className={linkButton}>{t("Buka garasi", "Open the garage")}</Link><Link href="/how-to-play" className="inline-flex h-11 items-center font-bold text-accent underline">{t("Cara bermain", "How to play")}</Link></div>
          </div>
          <div aria-hidden className="mt-2 flex justify-center">{row.map((id, i) => <div key={id} className={`relative w-[46%] shrink-0 sm:w-[34%] md:w-[27%] ${i ? "-ml-[9%] sm:-ml-[7%]" : ""} ${i === 2 ? "z-10 scale-115" : "mt-3"}`}><CarSprite model={id} paint={cat.carModel(id).paint} className="relative" /></div>)}</div>
        </div>
      </section>
      <section className="mx-auto max-w-[var(--l-page)] px-4 py-8 md:px-6">
        <h2 className="wide text-xl text-accent">{t("Mobil yang bisa kamu koleksi", "Cars you can collect")}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{cat.cars.map((m) => <li key={m.id} className="overflow-hidden rounded-md border-2 border-line bg-surface shadow-card"><CarStage model={m.id} paint={m.paint} /><p className="px-3 pt-2 leading-5 font-bold">{m.name}</p><p className="px-3 pb-2 text-sm text-muted">{m.year}</p></li>)}</ul>
      </section>
      <footer className="border-t-4 border-line bg-surface"><div className="mx-auto max-w-[var(--l-page)] space-y-4 px-4 py-6 md:px-6"><LanguageChoice /><p><Link href="/versions" className="inline-flex h-11 items-center font-bold text-accent underline">{t("Riwayat versi", "Version history")}</Link></p><p className="text-sm text-muted">{t("Nama mobil adalah merek milik pembuatnya. Game ini tidak berafiliasi dengan mereka.", "Car names are trademarks of their makers. This game is not affiliated with them.")}</p></div></footer>
    </main>
  );
}
/** S24, the guide half. Numbers come from the catalog, so they cannot go stale. */
export function Guide() {
  const { t } = useLang();
  const parts: [string, string][] = [
    [t("Servis", "Jobs"), t(`Klik lapak servis dan pilih pekerjaan. Waktu tetap berjalan saat game ditutup. Ambil bayaran sebelum hangus: batasnya sama dengan lama pekerjaan, paling cepat 10 menit. Kamu mulai dengan ${cat.workersAt(1)} pekerja dan mendapat satu lagi setiap 4 level.`, `Click a work bay and pick a job. Time keeps running while the game is closed. Collect before the pay is lost: you have as long as the job took, and never less than 10 minutes. You start with ${cat.workersAt(1)} workers and get one more every 4 levels.`)],
    [t("Karyawan", "Employees"), t(`Di jendela lapak servis ada tab Karyawan. Ada ${crew.length} orang dengan keahlian berbeda: lebih cepat, bayaran lebih besar, XP lebih banyak, atau pekerjaan yang tidak pernah hangus. Cukup dibayar sekali, dan mereka tidak memakai jatah pekerja biasa. Bintangnya bertambah setelah ${STARS.join(", ")} pekerjaan.`, `The bay window has an Employees tab. There are ${crew.length} people with different skills: faster work, better pay, more XP, or jobs that never spoil. You pay them once and they come on top of your regular workers. They earn a star after ${STARS.join(", ")} jobs.`)],
    [t("Mobil dan cat", "Cars and paint"), t(`Beli mobil di menu Mobil. Mengecat butuh ${cat.PAINT.coins} koin atau ${cat.PAINT.credits} gems, dan pratinjaunya gratis. Pelek, ban, suspensi, lampu, kaca film, dan bodi cukup dibeli sekali per mobil, lalu bebas diganti. Semuanya hanya mengubah tampilan. Mesin punya ${cat.engine.length} tahap upgrade yang menambah tenaga. Mobil terjual setengah dari harga beli ditambah part dan mesinnya.`, `Buy cars from the Cars menu. Paint costs ${cat.PAINT.coins} coins or ${cat.PAINT.credits} gems, and the preview is free. Rims, tires, suspension, lights, window film and body kits are bought once per car and swap for free after that. They only change the look. The engine has ${cat.engine.length} stages that add power. Cars sell for half of what you paid for them, parts and engine included.`)],
    [t("Foto garasi", "Garage photo"), t("Tombol kamera di kanan layar memotret garasimu. Pilih bentuk dan suasananya, lalu simpan atau bagikan. Fotonya dibuat di perangkatmu dan tidak dikirim ke mana pun.", "The camera button on the right takes a picture of your garage. Pick a shape and a mood, then save or share it. The photo is made on your device and is not sent anywhere.")],
    [t("Antar barang", "Deliveries"), t(`Klik mobil yang ada di garasi, lalu pilih Antar barang. Mobilnya pergi dan tidak bisa dipakai sampai kembali, tetapi bayarannya tidak pernah hangus. Tiap tahap mesin memotong waktunya 5%.`, `Click a car in the garage and choose Deliveries. The car is away and busy until it is back, but the pay never spoils. Each engine stage takes 5% off the time.`)],
    [t("Jalan-jalan", "Long trips"), t(`Klik mobil, lalu Jalan-jalan. Pilih tujuan dan penumpangnya, sebanyak kursi di mobil itu. Setiap penumpang membayar sendiri, dan menambah ${cat.TIP * 100}% kalau mobilnya sesuai keinginan mereka. Setiap hari ada enam orang yang menunggu.`, `Click a car, then Long trip. Pick where to go and who comes along, as many as the car has seats. Each passenger pays a fare, plus ${cat.TIP * 100}% when the car is what they wished for. Six people are waiting every day.`)],
    [t("Peta kota", "Town map"), t(`Di peta ada ${cat.spots.length} tempat, masing-masing dengan 3 lawan yang makin kuat. Kemenangan pertama memberi hadiah penuh, dan mengalahkan ketiganya memberi bonus gems.`, `The map has ${cat.spots.length} places with 3 racers each, every one stronger than the last. A first win pays the full prize, and beating all three adds bonus gems.`)],
    [t("Kontes mobil", "Car shows"), t(`Tombol piala di kanan layar membuka Acara. Mulai level ${cat.SHOW.level} kamu boleh ikut satu kontes setiap hari. Tiga juri memberi 0 sampai 10 poin untuk tema, warna, dan modifikasi, dan nilai mobilmu sudah terlihat sebelum mendaftar. Lima lawannya dibuat komputer.`, `The trophy button on the right opens Events. From level ${cat.SHOW.level} you can enter one car show a day. Three judges give 0 to 10 points for theme, color and changes, and you see your own points before you enter. The five rivals are made by the computer.`)],
    [t("Liga mingguan", "Weekly league"), t(`Di Acara ada juga liga mingguan. Pekerjaan, antaran, balapan, dan kegiatan lain memberi poin, dan kamu bersaing dengan 11 tokoh komputer. Ada ${GOALS.length} target setiap minggu, dan peringkat akhir memberi hadiah. Minggu baru mulai hari Senin pukul 07.00 WIB (00.00 UTC), dan hadiahmu menunggu sampai diambil.`, `Events also has a weekly league. Jobs, deliveries, races and more earn points, and you compete with 11 computer characters. There are ${GOALS.length} goals a week, and your final place wins a prize. A new week starts on Monday at 00:00 UTC, and your prize waits until you collect it.`)],
    [t("Misi hari ini", "Today's missions"), t("Setiap hari ada tiga misi baru. Selesaikan ketiganya untuk 1 gems. Misi berganti pukul 07.00 WIB (00.00 UTC).", "Three new missions come up every day. Finish all three for one gem. They change at 00:00 UTC.")],
    [t("Avatar", "Avatar"), t("Pilih wajah, rambut, dan pakaian di menu Avatar. Mencoba semuanya gratis. Pakaian cukup dibeli sekali dan hanya mengubah tampilan.", "Pick a face, hair and clothes under Avatar. Trying things on is free. Clothes are bought once and only change the look.")],
    [t("Misi berantai", "Stories"), t("Mang Ujang punya beberapa cerita dengan langkah berurutan. Hanya langkah yang sedang terbuka yang dihitung. Menamatkannya memberi gems, dan sebagian memberi lantai atau dinding yang tidak dijual.", "Mang Ujang tells stories that go step by step. Only the open step counts. Finishing one pays gems, and some hand you a floor or wall that is not for sale.")],
    [t("Balapan", "Races"), t(`Tekan begitu lampu hijau, lalu oper gigi tiga kali tepat di garis. Mobil bertenaga lebih cepat, tapi jarumnya juga bergerak lebih cepat. Menang dari lawan harian memberi ${cat.RACE.coins} koin, sampai ${cat.RACE.perDay} kali sehari untuk tiap lawan.`, `Press when the light turns green, then shift three times right on the line. Strong cars are quicker, but their needle moves faster too. Beating a daily rival pays ${cat.RACE.coins} coins, up to ${cat.RACE.perDay} times a day per rival.`)],
    [t("Bensin", "Fuel"), t(`Tiap balapan memakai ${cat.FUEL.perRace} bensin, latihan tidak. Antar barang memakai 1 sampai 4. Tangki terisi 1 setiap ${cat.FUEL.every / 60000} menit, juga saat game ditutup, dan langsung penuh saat naik level. Mengisi penuh butuh ${cat.FUEL.refillCredits} gems.`, `Each race uses ${cat.FUEL.perRace} fuel, practice uses none. Deliveries use 1 to 4. The tank gains 1 every ${cat.FUEL.every / 60000} minutes, even while the game is closed, and fills up when you level up. Filling it yourself costs ${cat.FUEL.refillCredits} gems.`)],
    [t("Menata garasi", "Editing the garage"), t(`Buka Tata, geser barang, lalu simpan. Lapak tambahan berarti lebih banyak pekerjaan sekaligus. Lantai dan dinding diganti lewat tombol Ruangan.`, `Open Edit, drag things around, then save. Extra bays mean more jobs at once. The Room button changes the floor and walls.`)],
    [t("Suara", "Sound"), t("Musik dan efek suara mulai setelah klik pertama. Tombol pengeras suara di kanan layar mematikan semuanya, dan di Atur keduanya bisa dipilih sendiri-sendiri.", "Music and sound effects start after your first click. The speaker button on the right turns everything off, and Settings lets you choose each on its own.")],
    [t("Cadangan", "Backup"), t("Progres tersimpan di browser ini saja. Buka Atur, lalu Cadangkan untuk menyimpannya sebagai file. Dengan Pulihkan, file itu bisa dibuka di browser atau perangkat lain, juga dari layar awal. Cadangan mengganti garasi yang sedang ada di sana.", "Progress is saved in this browser only. Open Settings, then Back up to save it as a file. Restore opens that file in another browser or on another device, also from the start screen. A backup replaces the garage that is there.")],
    [t("Lahan", "Land"), t(`Garasimu mulai dari sepetak lahan ${cat.lots[0].size} x ${cat.lots[0].size}. Lahan kosong di sebelahnya dijual: klik papan DIJUAL, lalu beli dengan koin. Setelah itu muncul lahan berikutnya, sampai ${cat.lots.at(-1)!.size} x ${cat.lots.at(-1)!.size} petak. Barangmu tetap di tempatnya.`, `Your garage starts on one plot of ${cat.lots[0].size} x ${cat.lots[0].size} tiles. The empty land next to it is for sale: click the FOR SALE sign and buy it with coins. Then the next plot comes up, until you have ${cat.lots.at(-1)!.size} x ${cat.lots.at(-1)!.size} tiles. Your things stay where they are.`)],
    [t("Petualangan", "Adventure"), t(`Tombol peta di kanan layar membuka petualangan mulai level ${cat.TRAIL.level}. Setiap titik memakai sedikit bensin dan memberi hadiah. Di persimpangan kamu memilih sendiri: jalan pendek atau jalan memutar yang lebih kaya. Setiap bagian dijaga satu lawan balap, dan akhir peta memberi barang kenang-kenangan yang tidak dijual. Peta berganti setiap ${cat.TRAIL.ms / 86_400_000} hari dan dimulai dari awal lagi, tetapi semua hadiahmu tetap milikmu.`, `The map button on the right opens the adventure from level ${cat.TRAIL.level}. Every stop uses a little fuel and pays something. At a fork you choose: the short road, or the long one that pays more. A racer guards the end of each part, and the end of the map gives a souvenir that is not for sale. The map changes every ${cat.TRAIL.ms / 86_400_000} days and starts over, but you keep everything you won.`)],
    [t("Kotak kejutan", "Mystery box"), t(`Tombol kado di kanan layar membuka kotak kejutan. Satu kotak gratis setiap hari, berikutnya ${cat.BOX.credits} gems. Isinya koin, gems, bensin, atau barang yang tidak dijual di toko, dan peluang setiap hadiah tertulis di jendelanya. Barang yang sudah kamu punya diganti ${cat.BOX.again} koin.`, `The gift button on the right opens the mystery box. One box a day is free, more cost ${cat.BOX.credits} gems. It holds coins, gems, fuel or items the shop does not sell, and the chance of every prize is written in the window. An item you already have pays ${cat.BOX.again} coins instead.`)],
    [t("Gems", "Gems"), t(`Gems lebih langka daripada koin. Kamu mendapat ${cat.GEMS.perLevels} setiap kelipatan ${cat.GEMS.everyLevels} level, satu untuk ketiga misi hari ini, dan sisanya dari tantangan besar seperti bos terakhir petualangan. Klik angka gems di atas layar untuk membeli barang khusus gems atau menukar 1 gems dengan ${cat.GEMS.coins} koin. Gems tidak dijual dengan uang.`, `Gems are rarer than coins. You get ${cat.GEMS.perLevels} at every level that is a multiple of ${cat.GEMS.everyLevels}, one for all three of today's missions, and the rest from big challenges like the last boss of an adventure. Click the gem count at the top to buy things only gems can buy, or to swap 1 gem for ${cat.GEMS.coins} coins. Gems are never sold for money.`)],
  ];
  return (
    <main className="mx-auto max-w-170 p-4 sm:py-8"><div className="rounded-lg border-4 border-accent bg-surface p-5 shadow-pop"><h1 className="wide text-xl text-accent">{t("Cara bermain", "How to play")}</h1>
      {parts.map(([h, p]) => <section key={h} className="mt-6"><h2 className="wide text-lg">{h}</h2><p className="mt-1">{p}</p></section>)}
      <Link href="/play" className={`${linkButton} mt-8`}>{t("Buka garasi", "Open the garage")}</Link></div></main>
  );
}
/** S24, the other half: what is new, newest first. */
export function Versions() {
  const { lang, t } = useLang(), day = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <main className="mx-auto max-w-170 p-4 sm:py-8"><div className="rounded-lg border-4 border-accent bg-surface p-5 shadow-pop"><h1 className="wide text-xl text-accent">{t("Riwayat versi", "Version history")}</h1>
      <ol className="mt-5 space-y-4">{versions.map((v, i) => (
        <li key={v.id} className={`rounded-md border-2 p-4 shadow-card ${i ? "border-line" : "border-accent bg-accent-soft"}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="rounded-pill bg-accent px-3 py-0.5 text-sm font-bold text-on-accent">{v.id}</span><h2 className="wide text-lg">{t(...v.name)}</h2><p className="ml-auto text-sm text-muted"><time dateTime={v.date}>{day.format(new Date(v.date))}</time></p></div>
          <ul className="mt-2 list-disc space-y-1 pl-5">{v.changes.map((c) => <li key={c[1]}>{t(...c)}</li>)}</ul></li>))}</ol>
      <Link href="/play" className={`${linkButton} mt-8`}>{t("Buka garasi", "Open the garage")}</Link></div></main>
  );
}
