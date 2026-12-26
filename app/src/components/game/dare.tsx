"use client";
import clsx from "clsx";
import { Star, X } from "lucide-react";
import { useEffect } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import * as cat from "@/game/catalog";
import { DARE, dareId, dareModes, dareNow, darePrize, dareRace, type Challenger, type DareId } from "@/game/dare";
import { carPower, dayOf, type OwnedCar } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame } from "@/game/store";

/** Every challenger rings once, not each time a window closes in front of them. */
let rung = -1;
/** S40. A challenger rings: a message that drops in at the top of the garage and waits for an answer. */
export function DareCard({ dare, onTake, onHide }: { dare: NonNullable<ReturnType<typeof dareNow>>; onTake: () => void; /** Out of the way for now. The challenger keeps waiting. */ onHide: () => void }) {
  const { act, pending } = useGame(), { t } = useLang(), { who, n } = dare;
  useEffect(() => { if (rung !== n) { rung = n; play("perfect"); } }, [n]);
  return (
    <section role="alert" aria-label={t(`Tantangan dari ${who.name}`, `A challenge from ${who.name}`)} className="anim-rise fixed inset-x-3 top-[calc(0.75rem+var(--st))] z-30 mx-auto flex max-w-100 gap-3 rounded-lg border-4 border-accent bg-surface p-3 shadow-pop md:top-20 short:top-2 short:max-w-105 short:border-3 short:p-2">
      <Avatar look={who.look} crop="face" className="size-16 shrink-0 self-start rounded-pill border-3 border-accent bg-sky short:size-14" />
      <div className="min-w-0 grow">
        <p className="wide pr-8 leading-5">{t(`${who.name} menantangmu!`, `${who.name} challenges you!`)}</p>
        <p className="mt-0.5 pr-6 text-sm leading-4.5 short:leading-4">{t(`“${who.hello[0]}”`, `“${who.hello[1]}”`)}</p>
        <div className="mt-2 flex gap-2 short:mt-1.5"><Button size="sm" className="grow" onClick={onTake}>{t("Terima", "Accept")}</Button><Button size="sm" variant="secondary" loading={pending === "refuse"} onClick={() => act("refuseDare", { n }, "refuse")}>{t("Tolak", "Decline")}</Button></div>
      </div>
      <button type="button" aria-label={t("Nanti saja", "Later")} onClick={onHide} className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-md hover:bg-surface-sunken"><X aria-hidden className="size-5" /></button>
    </section>
  );
}

/** The same challenge inside the race window, for whoever hid the message. */
export function DareRow({ who, onOpen }: { who: Challenger; onOpen: () => void }) {
  const { t } = useLang();
  return <div className="mb-3 flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft px-3 py-2"><Avatar look={who.look} crop="face" className="size-11 shrink-0 rounded-pill bg-sky" /><p className="min-w-0 grow leading-5 font-bold">{t(`${who.name} menunggu jawabanmu`, `${who.name} is waiting for your answer`)}</p><Button size="sm" onClick={onOpen}>{t("Lihat", "View")}</Button></div>;
}

export function Says({ who, line }: { who: Challenger; line: Text }) {
  const { t } = useLang();
  return <div className="flex items-center gap-3"><Avatar look={who.look} crop="face" className="size-18 shrink-0 rounded-pill border-3 border-accent bg-sky short:size-11" /><p className="relative rounded-md bg-accent-soft px-3 py-2 font-semibold short:py-1">{t(`“${line[0]}”`, `“${line[1]}”`)}</p></div>;
}

/** Who it is, and the three ways to race them. The rival is matched to the car that is picked below. */
export function DarePick({ dare, own, value, now, onChange }: { now: number; dare: NonNullable<ReturnType<typeof dareNow>>; own?: OwnedCar; value: DareId; onChange: (id: DareId) => void }) {
  const { state } = useGame(), { t } = useLang(), left = DARE.perDay - (state.dare.day === dayOf(now) ? state.dare.done : 0), power = own ? carPower(own) : 0;
  return (
    <>
      <Says who={dare.who} line={dare.who.hello} />
      <fieldset className="my-3 short:my-2"><legend className="mb-1.5 text-sm font-semibold">{t("Pilih tingkat kesulitan", "Pick a difficulty")}</legend>
        <div className="grid gap-2 sm:grid-cols-3 short:grid-cols-3">{dareModes.map((m, i) => { const race = own && dareRace(state, dareId(dare.n, m.id, power)); return (
          <label key={m.id} className="relative flex cursor-pointer items-center gap-2 rounded-md border-3 border-line bg-surface p-2 select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent sm:flex-col sm:text-center short:flex-row! short:p-1.5 short:text-left!">
            <input type="radio" name="dare" className="sr-only top-6 left-6" checked={value === m.id} onChange={() => onChange(m.id)} />
            {race && <CarSprite model={race.rival.car} paint={race.rival.paint} rim={race.rival.rim} fit={race.rival.fit} view="side" className="w-24! shrink-0 sm:w-32! short:w-16!" />}
            <span className="min-w-0 grow leading-5">
              <span className="flex items-center gap-1.5 text-lg font-bold sm:justify-center short:justify-start! short:text-base">{t(...m.name)}<span aria-hidden className="flex">{dareModes.map((_, k) => <Star key={k} className={clsx("size-4", k <= i ? "fill-coins text-coins-ink" : "text-line-input")} />)}</span></span>
              {race && <span className="block text-sm text-muted">{cat.carModel(race.rival.car).name}, {t(`tenaga ${cat.powerAt(race.rival.car, race.rival.engine)}`, `${cat.powerAt(race.rival.car, race.rival.engine)} power`)}</span>}
              <span className="block text-sm text-muted max-sm:hidden short:hidden">{t(...m.note)}</span>
              {race && <span className="flex flex-wrap items-center gap-x-2 sm:mt-1 sm:justify-center short:mt-0 short:justify-start!"><span className="sr-only">{t("Hadiah", "Prize")} </span><Price amount={darePrize(race, state.level).coins} currency="coins" />{race.gem && <Price amount={1} currency="credits" />}<span className="text-sm">+{m.xp} XP</span></span>}
            </span></label>); })}</div></fieldset>
      <p className="mb-3 text-sm text-muted">{t(`Satu balapan untuk satu tantangan, memakai ${cat.FUEL.perRace} bensin. Hari ini masih ada ${left} tantangan.`, `One race per challenge, for ${cat.FUEL.perRace} fuel. There are ${left} challenges left today.`)}</p>
    </>
  );
}
