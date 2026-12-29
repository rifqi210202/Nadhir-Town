"use client";
import clsx from "clsx";
import { Check, Lock, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { CoinIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { BAY_FASTER, specialOf } from "@/game/bays";
import { job, type Item } from "@/game/catalog";
import { freeSpot } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { earnerIn, earners, full, tillSum, tillWait, type Earner } from "@/game/till";
import { ItemPicture } from "./art";
import { isCharger } from "@/game/charge";

/** "60 coins every 2 h" for a thing that earns. */
export function useEarns() {
  const { lang, t } = useLang();
  return (e: Pick<Earner, "earns">) => { const n = formatAmount(e.earns.coins, lang), every = formatTime(e.earns.ms / 1000, lang); return t(`${n} koin tiap ${every}`, `${n} coins every ${every}`); };
}
/** The line under a thing in a shop. A second one of a kind earns nothing, so it says that instead. */
/** The jobs a special bay is made for, in one line. */
export const jobNames = (id: string, k: 0 | 1) => (specialOf(id)?.jobs ?? []).map((j) => job(j).name[k]).join(", ");
export function useItemDetail() {
  const { t } = useLang(), { state } = useGame(), earns = useEarns(), size = (m: Item) => `${m.w} x ${m.d} ${t("petak", "tiles")}`;
  return (m: Item) => (specialOf(m.id) ? `${size(m)}. ${t(`${jobNames(m.id, 0)}: ${BAY_FASTER * 100}% lebih cepat`, `${jobNames(m.id, 1)}: ${BAY_FASTER * 100}% faster`)}` : !m.earns ? (isCharger(m.id) ? `${size(m)}. ${t("Mengecas 1 mobil listrik", "Charges 1 electric car")}` : size(m)) : state.items.some((i) => i.item === m.id) ? t(`${size(m)}. Sudah punya, yang kedua hanya pajangan`, `${size(m)}. You have one, a second is just for show`) : `${size(m)}. ${t("Menghasilkan", "Earns")} ${earns(m as Earner)}${isCharger(m.id) ? t(". Juga mengecas 1 mobil listrik", ". Charges 1 electric car too") : ""}`);
}

/** S56. Everything that earns coins by itself: what is full, how long the rest takes, and what you could add. */
export function TillWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(), toast = useToast(), earns = useEarns(), ripe = full(state, now), sum = tillSum(ripe), working = earners.filter((e) => earnerIn(state, e.id)).length;
  const buy = async (e: Earner) => { if (await act("buyItem", { id: uid(), item: e.id }, e.id)) toast({ tone: "reward", title: t(`${e.name[0]} dibeli`, `${e.name[1]} bought`), detail: t("Pindahkan lewat Tata. Kalau garasi penuh, barangnya ada di gudang.", "Move it under Edit. If the garage is full it is in storage.") }); };
  const put = async (e: Earner) => {
    const it = state.items.find((i) => i.item === e.id)!, spot = freeSpot(state, e); if (!spot) return toast({ tone: "error", title: t("Garasi penuh", "The garage is full"), detail: t("Pindahkan sesuatu atau beli lahan di sebelahnya.", "Move something or buy the land next door.") });
    if (await act("saveLayout", { places: { [it.id]: spot } }, e.id)) toast({ tone: "reward", title: t(`${e.name[0]} ditaruh di garasi`, `${e.name[1]} is in the garage`) });
  };
  const from = (e: Earner) => (e.gift === "box" ? t("Dari kotak kejutan di Mystery Box", "From the surprise box in Mystery Box") : t("Hadiah akhir petualangan", "Waits at the end of an adventure"));
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Penghasil koin", "Coin makers")}
      footer={<Button disabled={!sum} loading={pending === "till"} onClick={() => act("emptyTill", {}, "till")}>{sum ? <>{t("Ambil semua", "Collect all")} <Price amount={sum} currency="coins" className="text-on-cta" /></> : t("Belum ada yang penuh", "Nothing is full yet")}</Button>}>
      <p className="mb-3 text-sm">{t(`Barang ini menghasilkan koin sendiri selama berdiri di garasi, juga saat game ditutup. Kalau sudah penuh, pengisian berhenti sampai kamu ambil. Hanya satu dari setiap jenis yang menghasilkan. Sekarang ${working} dari ${earners.length} jenis bekerja untukmu.`, `These things earn coins by themselves while they stand in the garage, also while the game is closed. Once full, they stop until you collect. Only one of each kind earns. Right now ${working} of ${earners.length} kinds work for you.`)}</p>
      <ul className="grid gap-3 md:grid-cols-2">{earners.map((e) => {
        const own = state.items.some((i) => i.item === e.id), on = !!earnerIn(state, e.id), wait = tillWait(state, e, now), done = on && !wait, name = t(...e.name), locked = state.level < e.level, cost = e.gems ?? e.price, short = (e.gems ? state.credits : state.coins) < cost;
        return (
          <li key={e.id} data-earner={e.id} className={clsx("flex items-center gap-3 overflow-hidden rounded-md border-2 pr-3 shadow-card", done ? "border-cta-edge bg-warning-soft" : on ? "border-accent bg-accent-soft" : "border-line")}>
            <div className={clsx("w-28 shrink-0 self-stretch [&>svg]:h-full [&>svg]:object-cover", !own && "opacity-70")}><ItemPicture item={e.id} /></div>
            <div className="min-w-0 grow py-2.5">
              <p className="leading-5 font-bold">{name}</p>
              <p className="mt-0.5 text-sm text-muted">{earns(e)}</p>
              {done ? <p className="mt-1.5 inline-flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Penuh, siap diambil", "Full, ready to collect")}</p>
                : on ? <><div role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((1 - wait / e.earns.ms) * 100)} className="mt-1.5 h-3 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${(1 - wait / e.earns.ms) * 100}%` }} /></div>
                  <p className="mt-1 text-sm text-muted">{t(`Penuh dalam ${formatTime(wait / 1000, lang)}`, `Full in ${formatTime(wait / 1000, lang)}`)}</p></>
                : own ? <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-1 text-sm text-muted"><Warehouse aria-hidden className="size-4" />{t("Di gudang", "In storage")}</span><Button size="sm" variant="secondary" loading={pending === e.id} aria-label={t(`Taruh ${name}`, `Place ${name}`)} onClick={() => put(e)}>{t("Taruh", "Place")}</Button></div>
                : e.gift ? <p className="mt-1.5 text-sm font-semibold">{from(e)}</p>
                : <div className="mt-1.5 flex min-h-9 flex-wrap items-center justify-between gap-2"><Price amount={cost} currency={e.gems ? "credits" : "coins"} />
                  {locked ? <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {e.level}</span>
                    : <Button size="sm" disabled={short} loading={pending === e.id} aria-label={short ? t(`${name}, ${e.gems ? "gems" : "koin"} kurang`, `${name}, not enough ${e.gems ? "gems" : "coins"}`) : t(`Beli ${name}`, `Buy ${name}`)} onClick={() => buy(e)}>{short ? t("Kurang", "Too pricey") : t("Beli", "Buy")}</Button>}</div>}
            </div>
          </li>); })}</ul>
    </GameWindow>
  );
}

/** The coin over a thing that is full. One press empties everything, so neighbors that overlap on a phone do not matter. */
export function TillButton({ name, coins, total, small, onFocus, onPress }: { name: string; coins: number; total: number; /** Only the coin, when the garage is far away. */ small: boolean; onFocus: () => void; onPress: () => void }) {
  const { lang, t } = useLang();
  return <button type="button" aria-label={t(`${name} penuh, ambil ${formatAmount(total, lang)} koin`, `${name} is full, collect ${formatAmount(total, lang)} coins`)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && onFocus()} onClick={(e) => { e.stopPropagation(); onPress(); }}
    className="anim-bob grid h-11 min-w-11 place-items-center rounded-pill font-bold text-on-cta hover:brightness-105"><span aria-hidden className={clsx("gloss-cta flex items-center rounded-pill border-surface shadow-pop", small ? "border-2 p-0.5" : "gap-1 border-3 py-1 pr-2.5 pl-1")}><CoinIcon className={small ? "size-5" : "size-7"} />{!small && formatAmount(coins, lang)}</span></button>;
}
