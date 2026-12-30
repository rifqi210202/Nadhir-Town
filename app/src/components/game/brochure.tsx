"use client";
import clsx from "clsx";
import { ArrowLeft, Check, Lock, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { BackpackIcon, GiftIcon, WrenchIcon } from "@/components/ui/game-icons";
import type { ReactNode } from "react";
import { useToast } from "@/components/ui/toast";
import { given, hasToday } from "@/game/bag";
import * as cat from "@/game/catalog";
import { FERRARI, isDealer } from "@/game/dealership";
import { evModel } from "@/game/ev";
import { boothOf, priceList } from "@/game/fair";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";

/** S169 at a booth of the motor show, S170 in the showroom of a brand: the price list of all its cars. The big price is that of the place where you read it, and the other one stands beside it. */
export function Brochure({ id, place, now, saved, action, onPick, onBack }: { id: string; place: "fair" | "room"; now: number; /** From the bag: `now` is the day it was taken then. */ saved?: boolean; action?: ReactNode; /** A car that stands here today. */ onPick?: (model: string) => void; onBack: () => void }) {
  const { state, act, pending } = useGame(), toast = useToast(), { lang, t } = useLang(), b = boothOf(id), list = priceList(id, now), fair = place === "fair", own = isDealer(id), cost = (n: number) => formatAmount(n, lang), date = (n: number) => new Date(n).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  const show = t("Harga Pameran", "Show Price"), room = own ? t("Harga Showroom", "Showroom Price") : t("Harga Toko", "Shop Price"), big = fair && list.open, label = big ? show : room, last = date(list.ends - 1), low = Math.max(...list.lines.map((l) => l.full - l.price));
  const packed = hasToday(state, id, place, now), take = async () => { if (await act("takeBrochure", { brand: id, place }, `take-${place}-${id}`)) toast({ tone: "reward", title: t(`Brosur ${b.name} masuk ke tas`, `The ${b.name} price list is in your bag`), detail: t("Buka lagi lewat tombol Tas di garasimu.", "Open it again with the Bag button in your garage.") }); }, day = new Date(now).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <section data-testid="brochure" data-place={place} data-price={big ? "fair" : "room"} aria-label={t(`Brosur harga ${b.name}`, `${b.name} price list`)}>
      <div className="flex flex-wrap items-center justify-between gap-2"><Button size="sm" variant="secondary" onClick={onBack}><ArrowLeft aria-hidden className="size-4" strokeWidth={3} />{saved ? t("Kembali ke tas", "Back to the bag") : fair ? t("Kembali ke booth", "Back to the booth") : t("Kembali ke showroom", "Back to the showroom")}</Button>{action}{!saved && given(id, place, now) && (packed ? <p data-testid="in-bag" className="flex min-h-10 items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={4} />{t("Sudah di tas", "In your bag")}</p> : <Button size="sm" loading={pending === `take-${place}-${id}`} onClick={take}><BackpackIcon className="size-6" />{t("Bawa pulang", "Take home")}</Button>)}</div>
      <div className="mt-2 overflow-hidden rounded-lg border-3 bg-surface shadow-card" style={{ borderColor: b.color }}>
        <header className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2" style={{ background: `color-mix(in srgb, ${b.color} 22%, white)` }}>
          <div className="min-w-0 grow leading-5"><p className="text-sm font-semibold">{t("Brosur harga", "Price list")}</p><h3 className="wide text-2xl leading-7">{b.name}</h3></div>
          <p data-testid="price-label" className={clsx("wide flex items-center gap-1.5 rounded-pill border-2 border-surface px-3 leading-8", big ? "bg-danger text-on-danger" : "bg-accent text-on-accent")}><Tag aria-hidden className="size-4" strokeWidth={3} />{label}</p></header>
        <p className="border-b-2 border-line px-3 py-1.5 text-sm">{saved ? (fair ? t(`Diambil di pameran, ${day}. Harga pameran ini hanya berlaku hari itu.`, `Taken at the show on ${day}. These prices were for that day only.`) : t(`Diambil di showroom, ${day}. Harga showroom sama sepanjang tahun.`, `Taken in the showroom on ${day}. The showroom price is the same all year.`)) : big ? t(`Berlaku hari ini, hanya di pameran. Pameran tutup sesudah ${last}.`, `For today, and only at the show. It closes after ${last}.`) : fair ? t(`Pameran sedang tutup. Harga pameran muncul lagi ${date(list.starts)}.`, `The show is closed. Its prices are back on ${date(list.starts)}.`) : list.open ? t(`Pameran sedang buka sampai ${last}. Di sana mobil ${b.name} lebih murah sampai ${cost(low)} koin.`, `The motor show is on until ${last}. There a ${b.name} costs up to ${cost(low)} coins less.`) : t(`Harga tetap sepanjang tahun. Harga pameran muncul mulai ${date(list.starts)}.`, `The same price all year. The show has other prices from ${date(list.starts)}.`)}</p>
        <ul className="divide-y-2 divide-line">{list.lines.map((l) => { const m = cat.carModel(l.model), here = fair ? l.booth : l.room, locked = state.level < m.level; return (
          <li key={l.model} data-line={l.model} className="flex items-center gap-2 px-2 py-1.5"><span className="w-20 shrink-0 overflow-hidden rounded-md sm:w-24"><CarStage model={l.model} paint={evModel(l.model)?.paint ?? m.paint} /></span>
            <div className="min-w-0 grow leading-4.5"><h4 className="font-bold">{m.name}</h4><p className="flex flex-wrap items-center gap-x-2 text-xs text-muted"><span>{m.power} HP</span><span>{m.top} km/h</span>{locked && <span className="flex items-center gap-0.5"><Lock aria-hidden className="size-3" strokeWidth={3} />Lv {m.level}</span>}</p>
              {saved ? null : here ? <button type="button" onClick={() => onPick?.(l.model)} className="mt-1 min-h-8 rounded-pill bg-accent-soft px-2.5 text-xs font-bold text-accent hover:bg-accent hover:text-on-accent">{fair ? t("Ada di booth, lihat", "On the booth, look") : t("Dipajang hari ini, lihat", "On show today, look")}</button> : (list.open || !fair) && (own || fair) && <p className="mt-0.5 text-xs">{t("Hari ini belum dipajang", "Not on show today")}</p>}</div>
            <dl className="shrink-0 text-right leading-4.5">{big ? <><div><dt className="sr-only">{show}</dt><dd data-now><Price amount={l.price} currency="coins" className="text-lg" /></dd></div><div className="text-xs"><dt className="inline text-muted">{own ? t("Showroom", "Showroom") : t("Toko", "Shop")} </dt><dd className="inline"><s data-other>{cost(l.full)}</s></dd></div><p className="text-xs font-bold text-danger">−{l.off}%</p></>
              : <><div><dt className="sr-only">{room}</dt><dd data-now><Price amount={l.full} currency="coins" className="text-lg" /></dd></div>{list.open && <div className="text-xs"><dt className="inline text-muted">{t("Pameran", "Show")} </dt><dd className="inline font-bold text-danger" data-other>{cost(l.price)}</dd></div>}</>}</dl></li>); })}</ul>
        <footer className="grid gap-1 bg-surface-sunken px-3 py-2 text-sm"><p className="flex items-center gap-2">{big ? <GiftIcon className="size-6 shrink-0" /> : <WrenchIcon className="size-6 shrink-0" />}{big ? t("Bonus pameran: setiap mobil dapat merchandise, dan test drive gratis.", "With it at the show: a souvenir for every car, and free test drives.") : own ? t(`Di showroom: servis, tukar tambah, dan test drive${id === FERRARI ? "" : ", juga cas gratis untuk mobil merek ini"}.`, `In the showroom: service, trade-ins and test drives${id === FERRARI ? "" : ", and free charging for this brand"}.`) : t(`Mobil ${b.name} dijual di toko mobil.`, `A ${b.name} is for sale in the car shop.`)}</p>
          {big && <p className="text-xs text-muted">{t("Harga pameran berubah setiap hari, dan mobilnya dijual lagi menurut harga itu.", "The show prices change every day, and a car sells again by the price you paid.")}</p>}</footer>
      </div>
    </section>
  );
}
