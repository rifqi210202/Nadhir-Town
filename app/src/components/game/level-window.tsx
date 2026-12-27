"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { opensAt, rankOf, ranks, type Shown } from "@/game/levels";
import { useGame } from "@/game/store";
import { ItemPicture, RoomPicture } from "./art";

const Star = ({ level, className, dim }: { level: number; className: string; dim?: boolean }) => (
  <span className={clsx("relative grid shrink-0 place-items-center", className)}><svg aria-hidden viewBox="0 0 48 48" className={clsx("absolute inset-0", dim && "opacity-45 grayscale")}><path d="m24 2 6.6 13.6 15 2.1-10.9 10.5 2.6 14.8L24 36 10.7 43l2.6-14.8L2.400 17.7l15-2.1Z" className="fill-coins stroke-cta-edge" strokeWidth="2.5" strokeLinejoin="round" /></svg>
    <span className="wide relative pt-[8%] text-on-cta"><span className="sr-only">Level </span>{level}</span></span>);
function Picture({ x }: { x: Shown }) {
  if (x.kind === "car") return <CarStage model={x.id} paint={cat.carModel(x.id).paint} />;
  if (x.kind === "item") return <ItemPicture item={x.id} />;
  return <span className="stage block px-2 pt-1.5"><RoomPicture floor={x.kind === "floor" ? (x.id as cat.RoomStyleId<"floor">) : "concrete"} wall={x.kind === "wall" ? (x.id as cat.RoomStyleId<"wall">) : "whitebrick"} className="block w-full" /></span>;
}
/** What reaching this level pays. */
function Prize({ level }: { level: number }) {
  const { t } = useLang(), { coins, credits } = cat.levelReward(level);
  return <span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="sr-only">{t("Hadiah", "Prize")}: </span><Price amount={coins} currency="coins" />{credits && <Price amount={credits} currency="credits" />}</span>;
}

/** S58. Every level with its prize and what opens there, ten at a time. */
export function LevelWindow({ onClose }: { onClose: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), { level } = state, top = level >= cat.MAX_LEVEL, from = cat.xpFor(level), span = cat.xpFor(level + 1) - from, have = Math.max(0, Math.min(span, state.xp - from)), left = span - have, rank = rankOf(level), [at, setAt] = useState(ranks.indexOf(rank)), shown = ranks[at];
  const head = (
    <section aria-label={t("Levelmu", "Your level")} className="flex items-center gap-3 rounded-md border-2 border-line bg-accent-soft p-3 sm:gap-4">
      <Star level={level} className={clsx("size-18 sm:size-22", level > 99 ? "text-lg sm:text-2xl" : "text-2xl sm:text-3xl")} />
      <div className="min-w-0 grow"><p className="wide text-xl leading-6">{t(...rank.name)}</p>
        {top ? <p className="mt-1">{t(`Kamu sudah di level tertinggi, dengan ${formatAmount(state.xp, lang)} XP.`, `You are at the highest level, with ${formatAmount(state.xp, lang)} XP.`)}</p> : <>
          <div role="progressbar" aria-label={t(`XP ke level ${level + 1}`, `XP to level ${level + 1}`)} aria-valuemin={0} aria-valuemax={span} aria-valuenow={have} className="mt-1.5 h-4 overflow-hidden rounded-pill border-2 border-hud bg-hud"><div className="h-full rounded-pill bg-xp" style={{ width: `${(100 * have) / span}%` }} /></div>
          <p className="mt-1 text-sm">{left ? t(`${formatAmount(left, lang)} XP lagi ke level ${level + 1}`, `${formatAmount(left, lang)} XP to level ${level + 1}`) : t("XP sudah cukup. Kamu naik saat mendapat XP berikutnya.", "Enough XP. You go up the next time you earn some.")}</p><div className="mt-1 text-sm"><Prize level={level + 1} /></div></>}</div>
    </section>
  );
  const row = (n: number) => {
    const { shown, other } = opensAt(n), done = n <= level, next = n === level + 1, car = cat.levelCars[n] && (state.cars.find((c) => c.id === `level-${n}`)?.model ?? cat.levelCar(n, state.cars));
    return (
      <li key={n} aria-current={n === level ? "step" : undefined} className={clsx("flex gap-3 rounded-md border-2 p-2.5 sm:p-3", next ? "border-cta-edge bg-warning-soft" : done ? "border-line bg-accent-soft" : "border-line")}>
        <Star level={n} dim={!done && !next} className={clsx("size-12 self-start", n > 99 ? "text-sm" : "text-base")} />
        <div className="min-w-0 grow">
          <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1">{n > 1 ? <Prize level={n} /> : <span className="font-semibold">{t("Kamu mulai di sini", "You start here")}</span>}
            <span className={clsx("ml-auto flex items-center gap-1 text-sm font-bold", done ? "text-success" : next ? "text-warning" : "text-muted")}>{done ? <><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Terbuka", "Open")}</> : next ? t("Berikutnya", "Next") : <><Lock aria-hidden className="size-4" />{t("Terkunci", "Locked")}</>}</span></div>
          {car && <div className="mt-2 flex items-center gap-3 overflow-hidden rounded-md border-2 border-accent bg-surface pr-3"><div className="w-28 shrink-0"><CarStage model={car} paint={cat.levelPaint(n, car)} /></div><p className="leading-5"><span className="block text-sm text-muted">{t("Hadiah mobil", "A car as a prize")}</span><b>{cat.carModel(car).name}</b></p></div>}
          {shown.length > 0 && <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2">{shown.map((x) => <li key={x.kind + x.id} className="overflow-hidden rounded-md border-2 border-line bg-surface pb-1 text-center"><Picture x={x} /><span className="mt-1 block px-1 text-xs leading-4 font-bold">{t(...x.name)}</span></li>)}</ul>}
          {other.length > 0 && <ul className="mt-2 space-y-0.5 text-sm leading-5">{other.map((x) => <li key={x.what[1]}><b>{t(...x.what)}:</b> {x.names.map((y) => t(...y)).join(", ")}</li>)}</ul>}
        </div>
      </li>);
  };
  const step = (by: number, label: string, Icon: typeof ChevronLeft) => <Button variant="secondary" className="w-11 px-0!" disabled={!ranks[at + by]} aria-label={label} title={label} onClick={() => setAt(at + by)}><Icon aria-hidden className="size-6" strokeWidth={3} /></Button>;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Perjalanan level", "Your levels")}>
      {head}
      <div className="mt-4 mb-2 flex items-center justify-between gap-2">{step(-1, t("Sepuluh level sebelumnya", "Ten levels before"), ChevronLeft)}<h3 aria-live="polite" className="wide text-center text-lg leading-6"><span className="block">{t(`Level ${shown.from} sampai ${shown.to}`, `Levels ${shown.from} to ${shown.to}`)}</span><span className="block text-accent">{t(...shown.name)}</span></h3>{step(1, t("Sepuluh level berikutnya", "Ten levels after"), ChevronRight)}</div>
      <ol className="space-y-2">{Array.from({ length: shown.to - shown.from + 1 }, (_, i) => row(shown.from + i))}</ol>
      <p className="mt-3 text-sm text-muted">{t("XP didapat dari pekerjaan, balapan, antar barang, jalan-jalan, dan peti emas. Mobil Ferrari dari dealer hanya dijual di dealer.", "XP comes from jobs, races, deliveries, long trips and the gold chest. Ferraris from the dealer are only sold there.")}</p>
    </GameWindow>
  );
}
