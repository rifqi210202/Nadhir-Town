"use client";
import clsx from "clsx";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { formatAmount, formatTime } from "@/components/ui/format";
import { CoinIcon, GemIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { carModel } from "@/game/catalog";
import { dayOf, type Outcome, type State } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { dayGift, giftCar, MONTH, monthGift, monthGifts, WEEK, type Gift } from "@/game/login";
import { useGame, useNow } from "@/game/store";

const DAY = 86_400_000;
export const dailyReady = (s: State, now: number) => s.daily.day !== dayOf(now);
type Props = { onCar: (id: string) => void; onDone?: () => void };

/** S22. The gift of today on top, then the week and the month it belongs to. */
export function LoginBoard({ onCar, onDone }: Props) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), wait = dailyReady(state, now);
  // After claiming, the board stays on the day you just had until the date changes.
  const n = Math.max(1, state.daily.days + (wait ? 1 : 0)), had = state.daily.days, first = Math.floor((n - 1) / WEEK) * WEEK, round = Math.floor((n - 1) / MONTH) * MONTH, inMonth = had - round, today = dayGift(n), extra = monthGift(n);
  const [won, setWon] = useState<NonNullable<Outcome["cars"]> | null>(null), prize = useRef<HTMLHeadingElement>(null); useEffect(() => { if (won) prize.current?.focus(); }, [won]);
  // The car of a finished board is the one you got, not the next in turn.
  const carOn = (board: "week" | "month", end: number) => { const mine = had >= end && state.cars.find((c) => c.id === `gift-${board}-${end}`); return mine ? carModel(mine.model) : giftCar(state.cars, board, n); };
  const weekCar = carOn("week", first + WEEK), monthCar = carOn("month", round + MONTH);
  const words = (g: Gift, car = weekCar) => (g.coins ? t(`${formatAmount(g.coins, lang)} koin`, `${formatAmount(g.coins, lang)} coins`) : g.credits ? t(`${g.credits} gems`, `${g.credits} ${g.credits > 1 ? "gems" : "gem"}`) : car.name);
  const claim = async () => { const out = await act("claimDaily", {}, "daily"); if (out?.cars) setWon(out.cars); else if (out) onDone?.(); };

  if (won) return (
    <div className="text-center select-none">
      <h3 ref={prize} tabIndex={-1} className="wide anim-pop text-xl text-accent outline-none select-none">{t("Mobil baru untukmu!", "A new car for you!")}</h3>
      <ul className={clsx("mx-auto mt-3 grid gap-3", won.length > 1 ? "sm:grid-cols-2" : "max-w-90")}>{won.map((c) => { const m = carModel(c.model); return (
        <li key={c.id} className="overflow-hidden rounded-md border-2 border-accent pb-3 shadow-card"><CarStage model={m.id} paint={m.paint} label={m.name} /><p className="wide mt-2 text-lg">{m.name}</p>
          <p className="mb-2 px-3 text-sm text-muted">{c.stored ? t("Garasi penuh, jadi mobilnya ada di gudang.", "The garage is full, so it is in storage.") : t("Sudah terparkir di garasimu.", "It is parked in your garage.")}</p><Button size="sm" onClick={() => onCar(c.id)}>{t("Lihat mobilnya", "See the car")}</Button></li>); })}</ul>
      {today.coins || today.credits || extra?.coins || extra?.credits ? <p className="mt-3">{t("Kamu juga mendapat", "You also got")} <b>{words(today.car ? extra! : today)}</b>.</p> : null}
    </div>
  );

  const Face = ({ g, big }: { g: Gift; big?: boolean }) => { const Icon = g.coins ? CoinIcon : GemIcon; return <><Icon className={big ? "size-12" : "size-9"} /><span className={clsx("wide tabular-nums", big ? "text-xl" : "text-lg")}>{formatAmount(g.coins ?? g.credits ?? 0, lang)}</span></>; };
  const Done = () => <span className="absolute top-1 right-1 grid size-6 place-items-center rounded-pill border-2 border-surface bg-success text-on-accent"><Check aria-hidden className="size-4" strokeWidth={4} /><span className="sr-only">{t("sudah diambil", "claimed")}</span></span>;
  return (
    <>
      <div className="flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3 max-sm:flex-wrap">
        <div className="min-w-0 grow basis-40"><h3 className="wide text-xl text-accent">{t(`Hari ke-${n}`, `Day ${n}`)}</h3>
          <p>{wait ? <>{t("Hadiah hari ini:", "Today's gift:")} <b>{words(today)}</b>{extra && <> {t("dan bonus bulanan", "and the monthly bonus")} <b>{words(extra, monthCar)}</b></>}</> : t(`Sudah diambil. Hadiah berikutnya dalam ${formatTime(Math.ceil(((Math.floor(now / DAY) + 1) * DAY - now) / 60000) * 60, lang)}.`, `Claimed. The next gift is in ${formatTime(Math.ceil(((Math.floor(now / DAY) + 1) * DAY - now) / 60000) * 60, lang)}.`)}</p></div>
        {wait && <Button className="max-sm:w-full" loading={pending === "daily"} onClick={claim}>{extra ? t("Ambil kedua hadiah", "Claim both gifts") : today.car ? t("Ambil mobilmu", "Claim your car") : t(`Ambil ${words(today)}`, `Claim ${words(today)}`)}</Button>}
      </div>

      <h3 className="wide mt-4 mb-1.5 text-lg">{t("Hadiah minggu ini", "This week's gifts")}</h3>
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-5">{Array.from({ length: WEEK }, (_, i) => { const d = first + i + 1, g = dayGift(d), on = d === n, done = d <= had, last = !!g.car; return (
        <li key={d} aria-current={on || undefined} className={clsx("relative flex flex-col items-center overflow-hidden rounded-md border-2", last ? "col-span-3 sm:col-span-2 sm:col-start-4 sm:row-span-2 sm:row-start-1" : "pb-2", on ? "border-accent bg-accent-soft" : "border-line", on && wait && "ring-3 ring-cta", done && !on && "bg-success-soft")}>
          <span className={clsx("w-full px-2 py-0.5 text-center text-sm font-bold", on ? "bg-accent text-on-accent" : "text-muted")}>{t(`Hari ${i + 1}`, `Day ${i + 1}`)}</span>
          {last ? <><CarStage model={weekCar.id} paint={weekCar.paint} className="flex w-full grow items-center" carClass="w-full max-w-46 max-sm:max-w-40" /><span className="py-1 text-center font-bold">{weekCar.name}</span></> : <span className="my-auto flex flex-col items-center"><Face g={g} /><span className="sr-only">{g.coins ? t("koin", "coins") : "gems"}</span></span>}{done && <Done />}</li>); })}</ol>

      <h3 className="wide mt-4 text-lg">{t("Hadiah bulanan", "Monthly gifts")}</h3>
      <div className="mt-1 flex items-center gap-3"><div role="progressbar" aria-label={t("Hadiah bulanan", "Monthly gifts")} aria-valuemin={0} aria-valuemax={MONTH} aria-valuenow={inMonth} className="h-4 grow overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${(inMonth / MONTH) * 100}%` }} /></div><b className="text-sm whitespace-nowrap">{t(`${inMonth} dari ${MONTH} hari`, `${inMonth} of ${MONTH} days`)}</b></div>
      <ol className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{monthGifts.map(({ day, gift }) => { const on = round + day === n, done = round + day <= had; return (
        <li key={day} className={clsx("relative flex flex-col items-center overflow-hidden rounded-md border-2", gift.car ? "col-span-2" : "pb-2", on ? "border-accent bg-accent-soft" : done ? "border-line bg-success-soft" : "border-line")}>
          <span className={clsx("w-full px-2 py-0.5 text-center text-sm font-bold", on ? "bg-accent text-on-accent" : "text-muted")}>{t(`Hari ke-${day}`, `Day ${day}`)}</span>
          {gift.car ? <><CarStage model={monthCar.id} paint={monthCar.paint} className="w-full" carClass="max-w-40" /><span className="py-1 text-center font-bold">{monthCar.name}</span></> : <span className="my-auto flex flex-col items-center"><Face g={gift} big /><span className="sr-only">{gift.coins ? t("koin", "coins") : "gems"}</span></span>}{done && <Done />}</li>); })}</ol>
      <p className="mt-3 text-sm text-muted">{t("Terlewat sehari tidak apa-apa, hitungannya lanjut dari hari terakhir. Mobil yang sudah kamu punya diganti dengan yang lain. Hari berganti pukul 07.00 WIB.", "Missing a day is fine, the count goes on from where you were. A car you already own is swapped for another. The day changes at 00:00 UTC.")}</p>
    </>
  );
}
export function LoginWindow({ onClose, onCar }: { onClose: () => void; onCar: (id: string) => void }) {
  const { t } = useLang();
  return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Bonus harian", "Daily bonus")}><LoginBoard onCar={onCar} onDone={onClose} /></GameWindow>;
}
