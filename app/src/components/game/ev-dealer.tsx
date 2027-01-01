"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Fuel, Gauge, Hand, Lock, Zap } from "lucide-react";
import { useState } from "react";
import { BatteryRow } from "./charge";
import { AskPrice } from "./brochure";
import { DealerHub, type Room } from "./dealer-hub";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { CarStage } from "@/components/ui/car-stage";
import { formatAmount, formatTime } from "@/components/ui/format";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { useToast } from "@/components/ui/toast";
import { askOf } from "@/game/bag";
import * as cat from "@/game/catalog";
import { dayOf } from "@/game/engine";
import { isElectric } from "@/game/charge";
import { brandOf, brands, evModel, evToday, shapeNames } from "@/game/ev";
import { engineOf, gasBrand, gasBrands, gasModel, gasShapes, gasToday, isGasDealer, type GasEngine } from "@/game/ice";
import { isSportDealer, sportDealer, sportDealers, sportToday } from "@/game/sport";
import { uid, useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";

/** The mark of an electric car. */
export function EvBadge({ className }: { className?: string }) {
  const { t } = useLang();
  return <span className={clsx("inline-flex items-center gap-0.5 rounded-pill border-2 border-surface bg-success px-1.5 text-xs leading-5 font-bold text-on-success", className)}><Zap aria-hidden className="size-3.5 fill-current" />EV<span className="sr-only">, {t("mobil listrik", "electric car")}</span></span>;
}

/** The mark of a car that burns petrol. */
export function GasBadge({ className }: { className?: string }) {
  const { t } = useLang();
  return <span className={clsx("inline-flex items-center gap-0.5 rounded-pill border-2 border-surface bg-hud px-1.5 text-xs leading-5 font-bold text-on-hud", className)}><Fuel aria-hidden className="size-3.5" />{t("Bensin", "Petrol")}</span>;
}
/** The mark of a sports car dealer. */
export function SportBadge({ className }: { className?: string }) {
  return <span className={clsx("inline-flex items-center gap-0.5 rounded-pill border-2 border-surface bg-danger px-1.5 text-xs leading-5 font-bold text-on-danger", className)}><Gauge aria-hidden className="size-3.5" />Sport</span>;
}
/** The engine of a petrol car in a few words: "1.5 L 4 silinder turbo". */
export function useMotorText() {
  const { t } = useLang();
  return (x: GasEngine) => `${x.liters.toFixed(1)} L ${x.kind === "V" ? `V${x.cylinders}` : x.kind === "B" ? t(`boxer ${x.cylinders} silinder`, `flat ${x.cylinders}`) : t(`${x.cylinders} silinder`, `${x.cylinders} cylinders`)}${x.turbo ? " turbo" : ""}${x.hybrid ? " hybrid" : ""}`;
}

/** S150, S187 and S201. The dealer of one brand: the 36 electric ones, the 34 for petrol cars and the 13 for sports cars, which may sell both, share this window. One to three cars a day, others tomorrow. */
export function EvDealer({ brand, onBrand, onClose }: { brand: string; onBrand: (id: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), now = useNow(1000), day = dayOf(now), sport = isSportDealer(brand), all: readonly { id: string; name: string; luxury: boolean }[] = sport ? sportDealers : isGasDealer(brand) ? gasBrands : brands, b = sport ? sportDealer(brand) : isGasDealer(brand) ? gasBrand(brand) : brandOf(brand), today = (sport ? sportToday : isGasDealer(brand) ? gasToday : evToday)(brand, day), [pick, setPick] = useState<string | null>(null), [room, setRoom] = useState<Room>("cars"), id = pick && today.includes(pick) ? pick : today[0], m = cat.carModel(id), petrol = gasModel(id), gas = !isElectric({ model: id }), motor = gas && engineOf(id), motorText = useMotorText(), shape = petrol ? t(...gasShapes[petrol.shape]) : evModel(id) ? t(...shapeNames[evModel(id)!.shape]) : null;
  const own = state.cars.filter((c) => c.model === id).length, low = state.level < m.level, ask = askOf(state, brand, id, now), short = Math.max(0, ask.price - state.coins), left = Date.parse(`${day}T00:00:00Z`) + 86_400_000 - now, at = all.findIndex((x) => x.id === brand), go = (d: number) => { setPick(null); onBrand(all[(at + d + all.length) % all.length].id); };
  const mine = isGasDealer(brand) ? [] : state.cars.filter((c) => b.models.includes(c.model) && isElectric(c));
  const brandName = "maker" in b ? b.maker : b.name;
  const buy = async () => {
    const out = gas || sport ? await act("gasBuy", { id: uid(), dealer: brand, model: id, price: ask.price }, `ev-${id}`) : await act("evBuy", { id: uid(), model: id, price: ask.price }, `ev-${id}`); if (!out) return;
    toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: out.stored ? t("Garasimu penuh, jadi mobilnya masuk gudang.", "Your garage is full, so it went to storage.") : t("Mobilnya sudah menunggu di garasimu.", "It is waiting in your garage.") });
  };
  const cell = (name: string, value: string) => <div className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{name}</dt><dd className="text-sm leading-4.5 font-bold">{value}</dd></div>, arrow = "gloss-blue on-hud grid size-11 shrink-0 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110";
  return (
    <DealerHub id={brand} title={sport ? b.name : `Dealer ${b.name}`} room={room} onRoom={setRoom} pick={id} onPick={setPick} onClose={onClose} carsFooter={<>
      <div className="mr-auto min-w-0 leading-5"><AskPrice ask={ask} base={m.price} />{(low || short > 0) && <p className="text-sm font-semibold text-danger">{low ? t(`Terbuka di level ${m.level}`, `Opens at level ${m.level}`) : t(`Kurang ${formatAmount(short, lang)} koin`, `${formatAmount(short, lang)} coins short`)}</p>}</div>
      <Button disabled={low || short > 0} loading={pending === `ev-${id}`} onClick={buy}>{low && <Lock aria-hidden className="size-4" strokeWidth={3} />}{t("Beli mobil", "Buy this car")}</Button></>}
      top={<div className="mb-2 flex short:min-w-0 short:flex-1 items-center gap-2"><button type="button" aria-label={t("Dealer sebelumnya", "Previous dealer")} onClick={() => go(-1)} className={arrow}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button>
        <label className="min-w-0 flex-1"><span className="sr-only">{t("Pilih dealer", "Choose a dealer")}</span><select value={brand} onChange={(e) => { setPick(null); onBrand(e.target.value); }} className="h-11 w-full rounded-md border-2 border-line-input bg-surface px-2 text-center font-bold text-accent">{all.map((x) => <option key={x.id} value={x.id}>{x.name}{x.luxury ? t(" (mewah)", " (luxury)") : ""}</option>)}</select></label>
        <button type="button" aria-label={t("Dealer berikutnya", "Next dealer")} onClick={() => go(1)} className={arrow}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button></div>}
      cars={<><div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0"><div data-testid={sport ? "sport-stage" : gas ? "gas-stage" : "ev-stage"} className="showroom-floor [container-type:size] relative h-[min(34dvh,20rem)] overflow-hidden rounded-lg border-4 md:h-[min(44dvh,25rem)] short:h-[max(9rem,calc(100dvh-10.75rem))]" style={{ borderColor: b.color }}>
          <Car3D inspect look={{ model: id, paint: m.paint }} name={m.name} />{gas ? <GasBadge className="absolute top-2 right-2" /> : <EvBadge className="absolute top-2 right-2" />}
          {own > 0 && <p className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-pill bg-success px-2.5 text-sm leading-7 font-bold text-on-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t(`Punya ${own}`, `${own} owned`)}</p>}</div>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:hidden"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p></div>
        <div className="min-w-0">
          <fieldset><legend className="mb-1 text-sm font-bold">{t(`Dipajang hari ini (${today.length})`, `On show today (${today.length})`)}</legend><div className="grid grid-cols-3 gap-1.5">{today.map((x) => { const c = cat.carModel(x); return (
            <label key={x} data-today={x} className="relative cursor-pointer overflow-hidden rounded-md border-3 border-line bg-surface pb-1 text-center has-checked:border-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="ev-today" className="sr-only" checked={x === id} onChange={() => setPick(x)} /><CarStage model={x} paint={c.paint} /><span className="mt-1 block px-1 text-xs leading-3.5 font-bold">{c.name}</span></label>); })}</div></fieldset>
          <p className="mt-1 text-sm text-muted">{t(`Berganti dalam ${formatTime(left / 1000, lang)}.`, `Others in ${formatTime(left / 1000, lang)}.`)}</p>
          <h3 className="wide mt-2 text-xl leading-7 text-accent">{m.name}</h3>
          <p className="mt-1 mb-2 flex flex-wrap items-center gap-x-2 gap-y-1"><RarityBadge rarity={m.rarity} /><span className="text-sm">{shape && `${shape} · `}{t(`Kelas ${cat.gradeOf(m.power)}`, `Class ${cat.gradeOf(m.power)}`)}{b.luxury && ` · ${t("Mewah", "Luxury")}`}</span></p>
          <dl className="grid grid-cols-3 gap-1.5">{cell(t("Tenaga", "Power"), `${m.power} HP`)}{cell(t("Puncak", "Top speed"), `${m.top} km/h`)}{"from" in b ? cell(t("Asal merek", "Brand from"), t(...b.from)) : cell(t("Dealer di", "Dealer in"), t(...b.city))}</dl>{motor && <p data-testid="motor" className="mt-1.5 rounded-md bg-surface-sunken px-2 py-1 text-sm"><span className="text-muted">{t("Mesin bensin", "Petrol engine")}:</span> <b>{motorText(motor)}</b></p>}</div>
      </div>
      {mine.length > 0 && <section aria-labelledby="ev-charge" className="mt-3 border-t-2 border-line pt-3"><h3 id="ev-charge" className="wide text-lg text-accent">{t(`Cas gratis untuk ${brandName}-mu`, `Free charging for your ${brandName}`)}</h3><p className="mb-2 text-sm text-muted">{t(`Setiap mobil listrik ${brandName} mengecas cepat di sini tanpa bayar.`, `Every electric ${brandName} charges quickly here and pays nothing.`)}</p><ul className="grid gap-2 md:grid-cols-2">{mine.map((c) => <BatteryRow key={c.id} car={c} now={now} />)}</ul></section>}</>} />
  );
}
