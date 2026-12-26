"use client";
import clsx from "clsx";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { carFacts, drives, seats } from "@/game/car-facts";
import * as cat from "@/game/catalog";
import { carPower, carWorth, salePrice, tripOf, type OwnedCar, type State } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { useGame } from "@/game/store";
import { classNames } from "./windows";

const slots: [cat.Slot, Text][] = [["body", ["Bodi", "Body"]], ["lights", ["Lampu", "Lights"]], ["tires", ["Ban", "Tires"]], ["suspension", ["Suspensi", "Ride"]], ["glass", ["Kaca", "Windows"]]];
/** The most any car can reach, for the length of the bar. */
const TOP = Math.max(...cat.cars.map((c) => cat.powerAt(c.id, cat.engine.length)));
const where = (s: State, c: OwnedCar): Text => (s.bet.open?.car === c.id ? ["Sedang dipertaruhkan", "At stake in a race"] : tripOf(s, c.id) ? ["Sedang di jalan", "On the road"] : c.place ? ["Di garasi", "In the garage"] : ["Di gudang", "In storage"]);

/** S36. Every car you own, in 3D, with all there is to know about it. */
export function MyCars({ car, onClose, onOpen }: { car?: string; onClose: () => void; onOpen: (id: string) => void }) {
  const { state } = useGame(), { lang, t } = useLang(), [pick, setPick] = useState(car ?? state.cars[0].id), own = state.cars.find((c) => c.id === pick) ?? state.cars[0], m = cat.carModel(own.model), facts = carFacts[m.id], power = carPower(own), stage = own.engine ?? 0;
  const models = new Set(state.cars.map((c) => c.model)).size, worth = state.cars.reduce((a, c) => a + carWorth(c), 0), stock = t("Bawaan", "Standard");
  const Row = ({ name, children }: { name: string; children: ReactNode }) => <div className="flex items-center justify-between gap-3 border-b border-line py-1.5"><dt className="text-sm text-muted">{name}</dt><dd className="flex items-center gap-2 text-right leading-5 font-bold">{children}</dd></div>;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title="My Own Cars">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 text-sm"><p><b>{t(`${state.cars.length} mobil`, `${state.cars.length} ${state.cars.length > 1 ? "cars" : "car"}`)}</b> · {t(`${models} dari ${cat.cars.length} model`, `${models} of ${cat.cars.length} models`)}</p><p className="flex items-center gap-1.5">{t("Nilai koleksi", "Collection worth")} <Price amount={worth} currency="coins" /></p></div>
      <div className="grid gap-x-5 gap-y-3 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Car3D look={{ model: own.model, paint: own.paint, rim: own.rim, fit: own.fit }} name={m.name} className="h-72 md:h-96" />
          <fieldset className="mt-2 min-w-0"><legend className="sr-only">{t("Pilih mobil", "Pick a car")}</legend>
            <div className="flex gap-2 overflow-x-auto p-1 pb-2">{state.cars.map((c) => { const x = cat.carModel(c.model); return (
              <label key={c.id} className="relative w-26 shrink-0 cursor-pointer overflow-hidden rounded-md border-2 border-line bg-surface text-center select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-accent">
                <input type="radio" name="mine" className="sr-only top-4 left-4" checked={c.id === own.id} onChange={() => setPick(c.id)} /><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} /><span className="block truncate px-1 pb-1 text-sm font-bold">{x.name}</span></label>); })}</div></fieldset>
        </div>
        <div className="min-w-0">
          <h3 className="wide text-xl text-accent">{m.name}</h3>
          <p className="flex flex-wrap items-center gap-x-2 text-sm"><span>{m.year} · {t(...classNames[m.class])}</span><span className={clsx("rounded-pill px-2.5 py-0.5 font-bold", own.place ? "bg-success-soft text-success" : "bg-accent-soft text-accent")}>{t(...where(state, own))}</span></p>
          <div className="mt-2 flex items-center gap-3"><span className="text-sm text-muted">{t("Tenaga", "Power")}</span><div className="h-3.5 grow overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${(power / TOP) * 100}%` }} /></div><b className="wide text-lg">{power}</b></div>
          <dl className="mt-1">
            <Row name={t("Mesin", "Engine")}>{stage ? t(`Tahap ${stage} dari ${cat.engine.length}: ${cat.engine[stage - 1].name[0]}`, `Stage ${stage} of ${cat.engine.length}: ${cat.engine[stage - 1].name[1]}`) : stock}</Row>
            <Row name={t("Cat", "Paint")}><span aria-hidden className="size-6 rounded-pill border-2 border-surface shadow-card" style={{ background: own.paint }} />{own.paint.toLowerCase() === m.paint ? stock : t("Warna pilihanmu", "Your own color")}</Row>
            <Row name={t("Pelek", "Rims")}>{own.rim && own.rim !== "standard" ? t(...cat.rim(own.rim).name) : stock}</Row>
            {slots.map(([slot, name]) => { const id = own.fit?.[slot]; return <Row key={slot} name={t(...name)}>{id && id !== "standard" ? t(...cat.part(id).name) : stock}</Row>; })}
            <Row name={t("Nilai mobil", "What it is worth")}><Price amount={carWorth(own)} currency="coins" /></Row>
            <Row name={t("Harga jual", "Sells for")}><Price amount={salePrice(carWorth(own))} currency="coins" /></Row>
          </dl>
          <section aria-labelledby="real" className="mt-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h4 id="real" className="wide text-lg text-accent">{t("Mobil aslinya", "The real car")}</h4>
            <p className="mt-0.5 leading-5">{t(...facts.story)}</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm"><dt className="font-bold">{t("Asal merek", "Brand from")}</dt><dd>{t(...facts.from)}</dd><dt className="font-bold">{t("Mesin", "Engine")}</dt><dd>{t(...facts.engine)}, {t(...seats[facts.sits])}</dd><dt className="font-bold">{t("Penggerak", "Driven by")}</dt><dd>{t(...drives[facts.drive])}</dd></dl></section>
          <Button className="mt-3 w-full" onClick={() => onOpen(own.id)}>{t("Ubah atau pakai mobil ini", "Change or use this car")}</Button>
          <p className="mt-2 text-sm text-muted">{t(`Harga beli mobil ini ${formatAmount(m.price, lang)} koin. Tenaga di game hanya angka permainan, bukan tenaga mobil aslinya.`, `This car costs ${formatAmount(m.price, lang)} coins in the shop. Power is a number of the game, not of the real car.`)}</p>
        </div>
      </div>
    </GameWindow>
  );
}
