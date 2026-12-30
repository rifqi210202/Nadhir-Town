"use client";
import { BookOpen, Lock, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BackpackIcon, BookIcon } from "@/components/ui/game-icons";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import { brochures, isLocked, lineNow } from "@/game/bag";
import { boardOf, boothOf, couponFor } from "@/game/fair";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { PrizePicture, usePrizeText } from "./booth-quiz";
import { Brochure, monthsLeft, PriceStep } from "./brochure";

/** S173. The bag: the price lists you took home from the motor show and the showrooms, and the coupons that still count. */
export function BagWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(60_000), say = usePrizeText(), [open, setOpen] = useState<string | null>(null), list = [...brochures(state)].sort((a, b) => b.at - a.at), key = (x: (typeof list)[number]) => `${x.place}-${x.brand}`, seen = list.find((x) => key(x) === open);
  const coupons = state.fair.coupons.filter((c) => couponFor(state, c.booth, c.kind, now)), date = (n: number) => new Date(n).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  /** How the first car that this dealer sells itself moved. The others moved by the same percents. */
  const moved = (x: (typeof list)[number]) => boardOf(x.brand, x.place).models.map((m) => lineNow(x, m, now).change).find((n) => n !== 0) ?? 0;
  const group = (place: "fair" | "room", name: string) => { const mine = list.filter((x) => x.place === place); return mine.length > 0 && (
    <section data-shelf={place} className="mt-3 first:mt-0"><h3 className="wide mb-1.5 text-lg leading-6 text-accent">{name} ({mine.length})</h3><ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">{mine.map((x) => { const b = boardOf(x.brand, x.place); return (
      <li key={key(x)}><button type="button" data-brochure={key(x)} aria-label={t(`Buka brosur ${b.name}, ${name}`, `Open the price list of ${b.name}, ${name}`)} onClick={() => setOpen(key(x))} className="flex min-h-14 w-full items-center gap-2.5 overflow-hidden rounded-md border-2 border-line bg-surface py-1.5 pr-3 pl-0 text-left shadow-card hover:border-accent"><i aria-hidden className="-my-1.5 w-2.5 shrink-0 self-stretch" style={{ background: b.color }} /><BookIcon className="size-9 shrink-0" /><span className="min-w-0 grow leading-4.5"><b className="block truncate">{b.name}</b><span className="block text-xs text-muted">{t(`Diambil ${date(x.at)}`, `Taken on ${date(x.at)}`)}</span>{x.place === "room" && (isLocked(x, now) ? <span data-lock className="flex items-center gap-1 text-xs font-bold text-success"><Lock aria-hidden className="size-3" strokeWidth={3.5} />{t(`Terkunci ${monthsLeft(x.at, now)} bulan lagi`, `Held ${monthsLeft(x.at, now)} more ${monthsLeft(x.at, now) === 1 ? "month" : "months"}`)}</span> : <span data-updated className="flex items-center gap-1 text-xs font-bold"><RefreshCw aria-hidden className="size-3" strokeWidth={3.5} />{t("Harga diperbarui", "Prices updated")}<PriceStep by={moved(x)} /></span>)}</span></button></li>); })}</ul></section>); };
  return (
    <GameWindow open onOpenChange={(x) => !x && onClose()} title={t("Tas", "Bag")} size="xl">
      {seen ? <Brochure id={seen.brand} place={seen.place} now={seen.at} saved onBack={() => setOpen(null)} action={<Button size="sm" variant="secondary" loading={pending === "drop-brochure"} onClick={async () => { if (await act("dropBrochure", { brand: seen.brand, place: seen.place }, "drop-brochure")) setOpen(null); }}><Trash2 aria-hidden className="size-4" />{t("Buang", "Throw away")}</Button>} />
        : <div data-testid="bag" data-items={list.length} className="min-h-40">
          <p className="mb-3 flex items-center gap-2 rounded-md bg-accent-soft px-2.5 py-1.5 text-sm"><BackpackIcon className="size-9 shrink-0" />{t("Yang kamu bawa pulang tersimpan di sini dan bisa dibuka kapan saja di garasi.", "What you take home is kept here. Open it in your garage whenever you like.")}</p>
          {!list.length && !coupons.length && <EmptyState icon={BookOpen} title={t("Tasmu masih kosong", "Your bag is empty")}>{t("Buka Brosur Harga Mobil di booth pameran atau di dealer mana pun di Peta kunjungan, lalu tekan Bawa pulang.", "Open a Car Price List at a booth of the motor show or at any dealer on the map, and press Take home.")}</EmptyState>}
          {group("fair", t("Brosur pameran", "From the motor show"))}{group("room", t("Brosur showroom", "From the showrooms"))}
          {coupons.length > 0 && <section data-shelf="coupons" className="mt-3 first:mt-0"><h3 className="wide mb-1.5 text-lg leading-6 text-accent">{t("Kupon dan voucher", "Coupons and vouchers")} ({coupons.length})</h3><ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">{coupons.map((c) => { const p = c.kind === "drive" ? { kind: "drive" as const } : { kind: c.kind, off: c.off }, x = say(p, boothOf(c.booth).name); return <li key={`${c.kind}-${c.booth}`} className="flex items-center gap-2.5 rounded-md border-2 border-dashed border-line-input bg-surface px-2 py-1.5"><PrizePicture prize={p} className="size-9 shrink-0" /><span className="min-w-0 leading-4.5"><b className="block">{boothOf(c.booth).name}, {x.name}</b><span className="block text-xs text-muted">{x.note}</span></span></li>; })}</ul></section>}
        </div>}
    </GameWindow>
  );
}
