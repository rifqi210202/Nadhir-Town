"use client";
import clsx from "clsx";
import { ArrowRight, Check, Heart, House, Lock } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { HudCounter } from "@/components/ui/hud-counter";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { carPower, dayOf, type OwnedCar } from "@/game/engine";
import { CHORES, choresOn, garageOf, HEARTS, heartsFor, helpedAt, needHelp, neighbor, neighbors, openTo } from "@/game/hood";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { Scene } from "./scene";

/** S33. A look around somebody else's garage, with three small jobs a day. */
export function VisitGarage({ onHome }: { onHome: () => void }) {
  const { state, act, gain } = useGame(), { lang, t } = useLang(), now = useNow(1000), toast = useToast(), day = dayOf(now), waiting = needHelp(state, day);
  const [at, setAt] = useState(() => (waiting[0] ?? openTo(state)[0]).id), [last, setLast] = useState<string>(), [seen, setSeen] = useState<OwnedCar | null>(null);
  const host = neighbor(at), chores = choresOn(host, day), helped = helpedAt(state, at, day), done = helped.length >= CHORES, days = state.hood.friends[at] ?? 0, hearts = heartsFor(days), gift = HEARTS[hearts], next = waiting.find((n) => n.id !== at);
  const go = (id: string) => { setAt(id); setLast(undefined); };
  const help = async (chore: string) => {
    const out = await act("help", { neighbor: at, chore }, `help-${chore}`); if (!out) return; setLast(chore);
    if (out.heart) { const got = HEARTS[out.heart - 1]; toast({ tone: "reward", title: t(`${out.heart} hati dari ${host.name}`, `${out.heart} ${out.heart > 1 ? "hearts" : "heart"} from ${host.name}`), detail: t(`Hadiah persahabatan ${got.coins} koin${got.credits ? ` dan ${got.credits} gems` : ""}.`, `A gift of ${got.coins} coins${got.credits ? ` and ${got.credits} gem` : ""}.`) }); }
  };
  const left = formatTime(Math.ceil(((Math.floor(now / 86_400_000) + 1) * 86_400_000 - now) / 60000) * 60, lang), garage = garageOf(host);
  return (
    <main className="relative h-dvh overflow-hidden">
      <Scene key={at} state={{ ...state, ...garage, runs: [], trips: [] }} now={now} onBay={() => {}} onCar={(id) => setSeen(garage.cars.find((c) => c.id === id)!)} visit={{ guest: state.avatar, last, chores: chores.filter((c) => !helped.includes(c.id) || c.id === last).map((c) => ({ ...c, done: helped.includes(c.id) })), tip: host.tip, onChore: help }} />
      <header className="on-hud gloss-blue absolute inset-x-0 top-0 z-20 flex h-14 items-center gap-2 border-b-4 border-surface px-3 text-on-hud">
        <Button size="sm" variant="secondary" onClick={onHome}><House aria-hidden className="size-4" />{t("Pulang", "Go home")}</Button>
        <h1 className="wide lettering grow truncate text-lg">{t(`Garasi ${host.name}`, `${host.name}'s garage`)}</h1>
        <HudCounter key={gain?.coins ? gain.key : 0} kind="coins" value={state.coins} gain={gain?.coins} />
      </header>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center">
        <section aria-label={host.name} className="pointer-events-auto mx-2 mb-2 w-[calc(100%-16px)] max-w-150 rounded-lg border-4 border-accent bg-surface p-2.5 shadow-pop">
          <div className="flex items-center gap-3">
            <Avatar look={host.look} crop="face" className="size-14 shrink-0 rounded-pill bg-sky" />
            <div className="min-w-0 grow"><p className="flex flex-wrap items-center gap-x-2"><b>{host.name}</b><span role="img" aria-label={t(`${hearts} dari ${HEARTS.length} hati`, `${hearts} of ${HEARTS.length} hearts`)} className="flex">{HEARTS.map((h, i) => <Heart key={h.days} aria-hidden className={clsx("size-5", i < hearts ? "fill-danger text-danger" : "text-line-input")} strokeWidth={2.5} />)}</span></p>
              <p role="status" className="text-sm leading-5">{t(...(done ? host.thanks : host.hello))}</p></div>
            {done && next && <Button size="sm" onClick={() => go(next.id)}>{t("Lanjut", "Next")}<ArrowRight aria-hidden className="size-4" strokeWidth={3} /></Button>}
          </div>
          <ul aria-label={t("Bantuan hari ini", "Chores for today")} className="mt-2 grid grid-cols-3 gap-1.5">{chores.map((c) => { const ok = helped.includes(c.id); return (
            <li key={c.id} className={clsx("flex flex-col items-center justify-center rounded-md px-1 py-1 text-center text-sm leading-4 font-semibold", ok ? "bg-success-soft text-success" : "bg-accent-soft")}>{t(...c.name)}
              {ok ? <span className="flex h-6 items-center gap-1"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Beres", "Done")}</span> : <Price amount={host.tip} currency="coins" className="h-6 text-sm" />}</li>); })}</ul>
          <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-1.5 text-center text-sm text-muted">{done && <span>{t(`Bantuan baru dalam ${left}.`, `New chores in ${left}.`)}</span>}
            {gift ? <><span>{t(`Bantu ${gift.days - days} hari lagi untuk hati berikutnya:`, `Help ${gift.days - days} more ${gift.days - days > 1 ? "days" : "day"} for the next heart:`)}</span><Price amount={gift.coins} currency="coins" className="text-sm" />{gift.credits && <Price amount={gift.credits} currency="credits" className="text-sm" />}</> : <span>{t("Kalian sahabat sejati.", "You are the best of friends.")}</span>}</p>
        </section>
        <nav aria-label={t("Tetangga", "Neighbors")} className="on-hud gloss-blue pointer-events-auto grid w-full grid-cols-6 justify-center border-t-4 border-surface pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] text-on-hud md:grid-cols-[repeat(6,104px)]">{neighbors.map((n) => { const locked = state.level < n.level, wants = waiting.includes(n); return (
          <button key={n.id} type="button" disabled={locked} aria-current={n.id === at ? "page" : undefined} aria-label={locked ? t(`${n.name}, terbuka di level ${n.level}`, `${n.name}, opens at level ${n.level}`) : wants ? t(`${n.name}, butuh bantuan`, `${n.name}, needs a hand`) : n.name} onClick={() => go(n.id)} className="flex flex-col items-center gap-0.5 text-sm font-bold -outline-offset-2">
            <span className="relative"><Avatar look={n.look} crop="face" className={clsx("size-11 rounded-pill border-3 bg-sky", n.id === at ? "border-coins" : "border-surface", locked && "opacity-45 grayscale")} />
              {wants && <span aria-hidden className="absolute -top-0.5 -right-0.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
            <span className="lettering inline-flex max-w-full items-center gap-0.5 truncate">{locked ? <><Lock aria-hidden className="size-3.5" strokeWidth={3} />Lv {n.level}</> : n.name}</span></button>); })}</nav>
      </div>
      {seen && <CarCard car={seen} owner={host.name} onClose={() => setSeen(null)} />}
    </main>
  );
}

/** What a neighbor has done to a car, so you can do the same. */
function CarCard({ car, owner, onClose }: { car: OwnedCar; owner: string; onClose: () => void }) {
  const { t } = useLang(), m = cat.carModel(car.model), on = [...(car.rim ? [{ ...cat.rim(car.rim), kind: t("Pelek", "Rims") }] : []), ...Object.values(car.fit ?? {}).map((p) => ({ ...cat.part(p), kind: t("Part", "Part") }))];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t(`Mobil ${owner}`, `${owner}'s car`)}>
      <CarStage tall model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} label={m.name} className="rounded-md" carClass="max-w-72" />
      <h3 className="wide mt-3 text-lg">{m.name}</h3><p className="text-sm text-muted">{m.year}, {t(`tenaga ${carPower(car)}`, `${carPower(car)} power`)}</p>
      <ul className="mt-2 divide-y divide-line">{on.map((x) => <li key={x.id} className="flex items-center justify-between gap-3 py-1.5"><span><b>{t(...x.name)}</b> <span className="text-sm text-muted">{x.kind}, level {x.level}</span></span><Price amount={x.price} currency="coins" className="text-sm" /></li>)}</ul>
      <p className="mt-2 text-sm text-muted">{t("Suka gayanya? Semua ini bisa dipasang di mobilmu juga.", "Like the look? All of this fits your own cars too.")}</p>
    </GameWindow>
  );
}
