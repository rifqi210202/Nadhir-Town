"use client";
import clsx from "clsx";
import { Armchair, Check, Clock, Heart, Lock } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { FuelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop, waitingGuests } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { fareOf, type Guest } from "@/game/people";
import { useGame, useNow } from "@/game/store";
import { CarCare, useStopText } from "./car-care";
import { seasonPay } from "@/game/climate";
import { SeasonBonus } from "./climate-window";
import { useEnergy } from "./energy";

/** S29. Where to go, and who comes along. */
export function TourWindow({ car, onClose, onGone, onCar }: { car: string; onCar: (id: string) => void; onClose: () => void; onGone: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), own = state.cars.find((c) => c.id === car);
  const [to, setTo] = useState(cat.tours[0].id), [chosen, setChosen] = useState<string[]>([]);
  if (!own) return null;
  const Power = energy(own).Icon, tour = cat.tour(to), seats = cat.seatsIn(own.model), list = waitingGuests(state, now), fare = (g: Guest) => seasonPay(now, "tour", tour.id, fareOf(tour, g, own)), going = list.filter((g) => chosen.includes(g.id)), pay = going.reduce((sum, g) => sum + fare(g), 0), name = cat.carModel(own.model).name, stage = cat.tuned(own);
  const stop = carStop(state, own, now, tour.fuel), why = state.level < tour.level ? t(`Butuh level ${tour.level}`, `Needs level ${tour.level}`) : !going.length ? t("Pilih penumpang", "Pick passengers") : stop ? say(stop, own) : state.coins < tour.cost ? t("Koin kurang", "Not enough coins") : null;
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const card = "relative flex cursor-pointer rounded-md border-2 border-line select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-disabled:cursor-default has-disabled:border-line has-disabled:opacity-60 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Jalan-jalan", "Long trip")} footer={<>
      <p className="mr-auto flex flex-wrap items-center gap-x-2 text-sm"><span>{t("Bayaran", "Pay")}</span><span data-testid="pay"><Price amount={pay} currency="coins" className="text-base" /></span><span className="text-muted">+{tour.xp} XP</span></p>
      <Button disabled={!!why} loading={pending === "tour"} onClick={async () => { if (await act("startTour", { id: uid(), tour: tour.id, car, guests: going.map((g) => g.id) }, "tour")) onGone(); }}>{why ?? t("Berangkat", "Go")}</Button></>}>
      <div className="mb-3 flex items-center gap-3"><CarStage model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={name} className="w-28 shrink-0 rounded-md sm:w-36" />
        <div><p className="font-bold">{name}</p><p role="status" className="flex items-center gap-1.5 text-sm"><Armchair aria-hidden className="size-5 text-accent" />{t(`${going.length} dari ${seats} kursi terisi`, `${going.length} of ${seats} seats taken`)}</p></div></div>
      <CarCare car={own} units={tour.fuel} onUse={onCar} placed />
      <fieldset className="mt-3"><legend className="wide mb-1.5 text-lg">{t("Ke mana?", "Where to?")}</legend>
        <div className="grid gap-2 md:grid-cols-3">{cat.tours.map((x) => { const locked = state.level < x.level; return (
          <label key={x.id} className={clsx(card, "flex-col p-3")}><input type="radio" name="tour" className="sr-only" checked={to === x.id} disabled={locked} onChange={() => setTo(x.id)} />
            <span className="flex items-center justify-between gap-2 font-bold">{t(...x.name)}{locked && <span className="inline-flex shrink-0 items-center gap-1 text-sm"><Lock aria-hidden className="size-4" />Level {x.level}</span>}</span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted"><span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4" />{formatTime(cat.deliveryMs(x, stage) / 1000, lang)}</span><span className="inline-flex items-center gap-1"><Power className="size-4" /><span className="sr-only">{energy(own).Word}</span>{x.fuel}</span><span>{t("Bekal", "Snacks")} {formatAmount(x.cost, lang)}</span></span>
            <span className="mt-1 flex items-center gap-1 text-sm"><Price amount={seasonPay(now, "tour", x.id, x.fare)} currency="coins" className="text-sm" />{t("per orang", "each")}<SeasonBonus now={now} kind="tour" id={x.id} /></span></label>); })}</div></fieldset>
      <fieldset className="mt-4"><legend className="wide mb-1.5 text-lg">{t("Siapa yang ikut?", "Who comes along?")}</legend>
        {list.length === 0 && <p className="rounded-md bg-accent-soft p-3">{t("Semua orang hari ini sudah berangkat. Besok ada enam orang lagi.", "Everybody has left for today. Six more people come tomorrow.")}</p>}
        <div className="grid gap-2 md:grid-cols-2">{list.map((g) => { const on = chosen.includes(g.id), happy = g.likes(own); return (
          <label key={g.id} className={clsx(card, "items-center gap-3 p-2 pr-3")}><input type="checkbox" className="sr-only" checked={on} disabled={!on && going.length >= seats} onChange={() => toggle(g.id)} />
            <Avatar look={g.look} crop="face" className="size-13 shrink-0 rounded-pill bg-sky" />
            <span className="min-w-0 grow"><span className="block leading-5 font-bold">{g.name}</span><span className={clsx("flex items-start gap-1 text-sm leading-5", happy ? "font-semibold text-success" : "text-muted")}>{happy && <Heart aria-hidden className="mt-0.5 size-4 shrink-0 fill-current" />}{t(...g.wish)}</span></span>
            <span className="flex shrink-0 flex-col items-end"><Price amount={fare(g)} currency="coins" className="text-sm" />{happy && <span className="text-xs font-bold text-success">{t("plus tip", "with tip")}</span>}</span>
            <span aria-hidden className={clsx("grid size-6 shrink-0 place-items-center rounded-sm border-2", on ? "border-accent bg-accent text-on-accent" : "border-line-input bg-surface")}>{on && <Check className="size-4" strokeWidth={4} />}</span></label>); })}</div></fieldset>
      <p className="mt-3 text-sm text-muted">{t(`Semua orang mau ikut, tetapi mereka menambah ${cat.TIP * 100}% kalau mobilnya sesuai keinginan. Mobil tidak bisa dipakai sampai kembali, dan bayarannya tidak akan hangus.`, `Everybody will come, but they add ${cat.TIP * 100}% when the car is what they wished for. The car is busy until it is back, and the pay never spoils.`)}</p>
    </GameWindow>
  );
}
