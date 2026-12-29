"use client";
import clsx from "clsx";
import { Check, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { betNow, bettorsIn, carOf } from "@/game/bet";
import * as cat from "@/game/catalog";
import { carPower, carStop, carWorth, inShop, tripOf, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { weekEnd } from "@/game/league";
import { useGame, useNow } from "@/game/store";
import { CarCare, useStopText } from "./car-care";
import { useKind, useRaceCars } from "./race-kind";
import { useEnergy } from "./energy";

type Props = { onPractice: (rival: string, car: string) => void; onBet: (rival: string, car: string) => void; onResume: () => void };

/** S32. The three owners of the week, then the choice of what you put up against one of them. */
export function BetTab({ onPractice, onBet, onResume }: Props) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), ev = !!useKind()?.ev, mineAll = useRaceCars(), now = useNow(1000), bet = betNow(state, now), left = formatTime(Math.ceil((weekEnd(bet.week) - now) / 60000) * 60, lang);
  const [against, setAgainst] = useState<string | null>(null), [pick, setPick] = useState(""), [sure, setSure] = useState(false), [giving, setGiving] = useState(false);
  const worth = (c: Pick<OwnedCar, "model" | "rims" | "parts" | "engine">) => carWorth(c as OwnedCar), name = (model: string) => cat.carModel(model).name;
  const facts = (c: Pick<OwnedCar, "model" | "rims" | "parts" | "engine">) => <span className="flex flex-wrap items-center gap-x-2 text-sm"><span>{t(`Tenaga ${carPower(c)} HP`, `${carPower(c)} HP`)}</span><span className="inline-flex items-center gap-1">{t("Nilai", "Worth")} <Price amount={worth(c)} currency="coins" className="text-sm" /></span></span>;
  const low = state.level < cat.BET.level, few = state.cars.length < 2, say = useStopText();

  if (bet.open) {
    const { rival, car, again } = bet.open, who = cat.racer(rival), own = state.cars.find((c) => c.id === car); if (!own) return null;
    return (
      <section aria-labelledby="open-bet" className="mx-auto max-w-130 rounded-md border-2 border-cta bg-warning-soft p-4 text-center">
        <h3 id="open-bet" className="wide text-lg">{t("Taruhan belum selesai", "Your bet is not settled")}</h3>
        <CarStage model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={name(own.model)} className="mx-auto my-3 max-w-60 rounded-md" />
        <p>{again ? t(`Balapan melawan ${who.name} terputus dua kali, jadi dihitung kalah. ${name(own.model)} jadi miliknya.`, `The race against ${who.name} was cut off twice, so it counts as lost. The ${name(own.model)} is now theirs.`) : t(`Balapan melawan ${who.name} terputus. Kamu boleh mengulangnya satu kali. Kalau terputus lagi, kamu dihitung kalah.`, `The race against ${who.name} was cut off. You may run it once more. If it is cut off again, it counts as lost.`)}</p>
        {giving ? (
          <div className="mt-3"><p className="font-semibold text-danger">{t(`Serahkan ${name(own.model)}? Ini tidak bisa dibatalkan.`, `Hand over the ${name(own.model)}? This cannot be undone.`)}</p>
            <div className="mt-2 flex justify-center gap-2"><Button variant="secondary" onClick={() => setGiving(false)}>{t("Batal", "Cancel")}</Button><Button variant="danger" loading={pending === "forfeit"} onClick={() => act("forfeitBet", { id: bet.open!.id }, "forfeit")}>{t("Serahkan", "Hand over")}</Button></div></div>
        ) : <div className="mt-4 flex flex-wrap justify-center gap-2">{again ? <Button variant="danger" loading={pending === "forfeit"} onClick={() => act("forfeitBet", { id: bet.open!.id }, "forfeit")}>{t("Serahkan mobil", "Hand over the car")}</Button>
          : <><Button variant="secondary" onClick={() => setGiving(true)}>{t("Menyerah", "Give up")}</Button><Button loading={pending === "resume"} onClick={onResume}>{t("Ulangi balapan", "Run it again")}</Button></>}</div>}
      </section>
    );
  }

  const foe = against && cat.isEvRace(against) === ev ? cat.bettor(against) : null;
  if (foe) {
    const theirs = carOf(foe), min = worth(theirs), cars = mineAll.map((c) => ({ c, off: tripOf(state, c.id) ? t("Sedang keluar", "Out right now") : worth(c) < min ? t("Kurang berharga", "Not worth enough") : null })).sort((a, b) => Number(!!a.off) - Number(!!b.off) || worth(a.c) - worth(b.c)), mine = cars.find((x) => x.c.id === pick && !x.off)?.c, stop = mine ? carStop(state, mine, now) : null;
    return (
      <>
        <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div className={clsx("overflow-hidden rounded-md border-2", mine ? "border-danger" : "border-dashed border-line-input")}>{mine ? <><CarStage model={mine.model} paint={mine.paint} rim={mine.rim} fit={mine.fit} carClass="max-w-56" /><p className="px-3 pt-1 font-bold">{name(mine.model)}</p><div className="px-3 pb-2">{facts(mine)}</div></> : <p className="grid min-h-24 place-items-center p-3 text-center text-muted sm:min-h-52">{t("Pilih mobil taruhanmu di bawah", "Pick the car you put up below")}</p>}</div>
          <p className="wide text-center text-xl text-danger">VS</p>
          <div className="overflow-hidden rounded-md border-2 border-success"><CarStage model={foe.car} paint={foe.paint} rim={foe.rim} fit={foe.fit} carClass="max-w-56" /><p className="px-3 pt-1 font-bold">{name(foe.car)} <span className="font-normal text-muted">({foe.name})</span></p><div className="px-3 pb-2">{facts(theirs)}</div></div>
        </div>
        <fieldset className="mt-4"><legend className="wide mb-1.5 text-lg">{t("Mobil taruhanmu", "The car you put up")}</legend>
          <div className="flex gap-2 overflow-x-auto pb-1">{cars.map(({ c, off }) => (
            <label key={c.id} className="relative w-36 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-line select-none hover:border-accent has-checked:border-danger has-checked:bg-danger-soft has-disabled:cursor-default has-disabled:border-line has-disabled:opacity-55 has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
              <input type="radio" name="stake" className="sr-only top-6 left-6" checked={mine === c} disabled={!!off} onChange={() => { setPick(c.id); setSure(false); }} /><CarStage model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block px-2 pt-1 text-sm leading-4 font-bold">{name(c.model)}</span><span className="block px-2 pb-1.5">{off ? <span className="text-sm">{off}</span> : <Price amount={worth(c)} currency="coins" className="text-sm" />}</span></label>))}</div>
          {cars.every((x) => x.off) && <p className="mt-1 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Belum ada mobilmu yang nilainya cukup. Part, pelek, dan mesin ikut menambah nilainya.", "None of your cars is worth enough yet. Parts, rims and the engine all add to it.")}</p>}</fieldset>
        {mine && <div className="mt-3"><CarCare car={mine} /></div>}
        {mine && (
          <div className="mt-3 rounded-md border-2 border-danger bg-danger-soft p-3">
            <p className="flex gap-2"><TriangleAlert aria-hidden className="size-6 shrink-0 text-danger" /><span>{t(`Kalau kalah, ${name(mine.model)} beserta semua part dan mesinnya hilang selamanya. Start terlalu cepat juga dihitung kalah.`, `If you lose, the ${name(mine.model)} is gone for good, with all its parts and its engine. Jumping the start also counts as losing.`)}</span></p>
            <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" className="size-5 shrink-0 accent-danger" checked={sure} onChange={(e) => setSure(e.target.checked)} />{t("Saya paham, mobil ini bisa hilang selamanya", "I understand that I can lose this car for good")}</label></div>)}
        <div className="mt-4 flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={() => { setAgainst(null); setPick(""); setSure(false); }}>{t("Batal", "Cancel")}</Button>
          <Button variant="secondary" disabled={!mine || !!inShop(mine, now)} loading={pending === "practice"} onClick={() => onPractice(foe.id, mine!.id)}>{t("Latihan dulu, gratis", "Practice first, free")}</Button>
          <Button variant="danger" disabled={!mine || !sure || !!stop} loading={pending === "bet"} onClick={() => onBet(foe.id, mine!.id)}>{stop ? say(stop, mine) : t("Pertaruhkan mobil ini", "Put this car up")}</Button></div>
      </>
    );
  }

  return (
    <>
      <div className="mb-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide text-lg text-accent">{t("Pemenang membawa pulang mobil lawannya", "The winner takes the other car home")}</h3>
        <p className="text-sm">{t(`Menang, mobilnya jadi milikmu beserta semua partnya. Kalah, mobilmu hilang selamanya. Mobil taruhanmu harus paling sedikit seharga mobil lawan. Setiap penantang hanya mau sekali, dan penantang baru datang dalam ${left}.`, `Win, and the car is yours with all its parts. Lose, and yours is gone for good. The car you put up has to be worth at least as much as theirs. Each owner races once, and new ones arrive in ${left}.`)}</p></div>
      {low ? <p className="mb-3 flex items-center gap-2 rounded-md bg-warning-soft p-3 text-warning"><Lock aria-hidden className="size-5" />{t(`Terbuka di level ${cat.BET.level}.`, `Opens at level ${cat.BET.level}.`)}</p>
        : few && <p className="mb-3 rounded-md bg-warning-soft p-3 text-warning">{t("Kamu butuh paling sedikit dua mobil. Mobil terakhir tidak bisa dipertaruhkan.", "You need at least two cars. Your last car cannot be put up.")}</p>}
      <ul className="mt-3 grid gap-3 sm:grid-cols-3">{bettorsIn(bet.week, ev).map((b) => { const how = bet.done[b.id]; return (
        <li key={b.id} className={clsx("flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card", how && "opacity-75")}><CarStage model={b.car} paint={b.paint} rim={b.rim} fit={b.fit} label={name(b.car)} carClass="max-w-60" />
          <div className="flex grow flex-col gap-2 p-3"><div className="grow"><p className="leading-5 font-bold">{b.name}</p><p className="text-sm text-muted">{name(b.car)}</p>{facts(carOf(b))}</div>
            {how ? <p className={clsx("flex h-9 items-center gap-1 font-semibold", how === "won" ? "text-success" : "text-danger")}>{how === "won" ? <><Check aria-hidden className="size-5" strokeWidth={3} />{t("Kamu menang", "You won")}</> : t("Kamu kalah", "You lost")}</p>
              : <Button size="sm" disabled={low || few} aria-label={t(`Bertaruh dengan ${b.name}`, `Bet against ${b.name}`)} onClick={() => setAgainst(b.id)}>{t("Bertaruh", "Bet")}</Button>}</div></li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} ${energy().word}. Penantangnya tokoh buatan, dan taruhannya hanya mobil di game, bukan uang sungguhan.`, `A race uses ${cat.FUEL.perRace} ${energy().word}. The owners are made-up characters, and all that is at stake are cars in the game, never real money.`)}</p>
    </>
  );
}
