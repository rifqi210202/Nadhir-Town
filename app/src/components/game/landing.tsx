"use client";
import Link from "next/link";
import { CarSprite } from "@/components/ui/car-sprite";
import * as cat from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { LanguageChoice } from "./windows";

export const linkButton = "inline-flex h-13 items-center rounded-md bg-accent px-6 font-semibold text-on-accent shadow-[inset_0_-3px_0_var(--c-accent-hover)] hover:bg-accent-hover";
/** S01. */
export function Landing() {
  const { t } = useLang(), hero = cat.carModel(cat.STARTER_CAR);
  return (
    <main>
      <section className="bg-surface">
        <div className="mx-auto grid max-w-[var(--l-page)] items-center gap-6 px-4 py-8 md:grid-cols-2 md:px-6 md:py-12">
          <div>
            <h1 className="wide text-xl md:text-display">{t("Garasi kecil, mobil gembul, banyak kerjaan.", "Small garage, chubby cars, plenty to do.")}</h1>
            <p className="mt-3 max-w-110 text-muted">{t("Terima servis, tinggalkan sebentar, lalu ambil bayarannya. Pakai koinmu untuk mobil, cat, dan garasi yang lebih luas.", "Take a job, leave for a while, then collect the pay. Spend it on cars, paint and a bigger garage.")}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4"><Link href="/play" className={linkButton}>{t("Buka garasi", "Open the garage")}</Link><Link href="/how-to-play" className="inline-flex h-11 items-center font-semibold text-accent underline">{t("Cara bermain", "How to play")}</Link></div>
          </div>
          <CarSprite model={hero.id} paint={hero.paint} label={hero.name} />
        </div>
      </section>
      <section className="mx-auto max-w-[var(--l-page)] px-4 py-8 md:px-6">
        <h2 className="wide text-lg">{t("Mobil yang bisa kamu koleksi", "Cars you can collect")}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">{cat.cars.map((m) => <li key={m.id}><CarSprite model={m.id} paint={m.paint} /><p className="font-semibold">{m.name}</p><p className="text-sm text-muted">{m.year}</p></li>)}</ul>
      </section>
      <footer className="mx-auto max-w-[var(--l-page)] space-y-4 border-t border-line-input px-4 py-6 md:px-6"><LanguageChoice /><p className="text-sm text-muted">{t("Nama mobil adalah merek milik pembuatnya. Game ini tidak berafiliasi dengan mereka.", "Car names are trademarks of their makers. This game is not affiliated with them.")}</p></footer>
    </main>
  );
}
/** S24, the guide half. Numbers come from the catalog, so they cannot go stale. */
export function Guide() {
  const { t } = useLang();
  const parts: [string, string][] = [
    [t("Servis", "Jobs"), t(`Klik lapak servis dan pilih pekerjaan. Waktu tetap berjalan saat game ditutup. Ambil bayaran sebelum hangus: batasnya sama dengan lama pekerjaan, paling cepat 10 menit. Kamu mulai dengan ${cat.workersAt(1)} pekerja dan mendapat satu lagi setiap 4 level.`, `Click a work bay and pick a job. Time keeps running while the game is closed. Collect before the pay is lost: you have as long as the job took, and never less than 10 minutes. You start with ${cat.workersAt(1)} workers and get one more every 4 levels.`)],
    [t("Mobil dan cat", "Cars and paint"), t(`Beli mobil di menu Mobil. Mengecat butuh ${cat.PAINT.coins} koin atau ${cat.PAINT.credits} kredit, dan pratinjaunya gratis. Mobil terjual setengah harga.`, `Buy cars from the Cars menu. Paint costs ${cat.PAINT.coins} coins or ${cat.PAINT.credits} credits, and the preview is free. Cars sell for half their price.`)],
    [t("Balapan", "Races"), t(`Tekan begitu lampu hijau, lalu oper gigi tiga kali tepat di garis. Mobil bertenaga lebih cepat, tapi jarumnya juga bergerak lebih cepat. Kemenangan memberi ${cat.RACE.coins} koin, sampai ${cat.RACE.perDay} kali sehari untuk tiap lawan.`, `Press when the light turns green, then shift three times right on the line. Strong cars are quicker, but their needle moves faster too. A win pays ${cat.RACE.coins} coins, up to ${cat.RACE.perDay} times a day per rival.`)],
    [t("Menata garasi", "Editing the garage"), t("Buka Tata, geser barang, lalu simpan. Lapak tambahan berarti lebih banyak pekerjaan sekaligus. Garasi bisa diperluas sampai 16 x 16 petak.", "Open Edit, drag things around, then save. Extra bays mean more jobs at once. The garage grows to 16 x 16 tiles.")],
    [t("Kredit", "Credits"), t("Kamu mendapat satu kredit tiap naik level, dan beberapa dari misi. Kredit tidak dijual.", "You get one credit per level and a few from missions. Credits are not for sale.")],
  ];
  return (
    <main className="mx-auto max-w-160 px-4 py-8"><h1 className="wide text-xl">{t("Cara bermain", "How to play")}</h1>
      {parts.map(([h, p]) => <section key={h} className="mt-6"><h2 className="text-lg">{h}</h2><p className="mt-1">{p}</p></section>)}
      <Link href="/play" className={`${linkButton} mt-8`}>{t("Buka garasi", "Open the garage")}</Link></main>
  );
}
