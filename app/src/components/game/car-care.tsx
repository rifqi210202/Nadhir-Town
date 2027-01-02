"use client";
import clsx from "clsx";
import { Check } from "lucide-react";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { AkiIcon, BatteryCheckIcon, BrakeIcon, CanIcon, ChipIcon, FilterIcon, GearIcon, OilIcon, PlugIcon, RadiatorIcon, TireIcon, WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { upstairs } from "@/game/loft";
import * as cat from "@/game/catalog";
import { careDue, careOf, carPower, carStop, inShop, tank, type OwnedCar, type Stop } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { DEALER_CHARGE, HOME, speeds } from "@/game/charge";
import { ChargeButtons, ChargerOffer, ChargeTimes, PowerMeter } from "./charge";
import { useRaceCars } from "./race-kind";
import { useEnergy } from "./energy";
import { HitPanel } from "./hit-panel";

const icons: Record<cat.CareId, ComponentType<{ className?: string }>> = { oil: OilIcon, plugs: PlugIcon, brakes: BrakeIcon, filter: FilterIcon, align: TireIcon, aki: AkiIcon, gear: GearIcon }, evIcons: typeof icons = { ...icons, oil: BatteryCheckIcon, plugs: RadiatorIcon, aki: ChipIcon, gear: PlugIcon };
/** The picture of a part that is looked after, for this car. */
export const careIcon = (electric: boolean, id: cat.CareId) => (electric ? evIcons : icons)[id];
const nameOf = (c: OwnedCar) => cat.carModel(c.model).name;

/** Why a car has to stay, in two or three words. */
export function useStopText() {
  const { t } = useLang(), { state } = useGame(), energy = useEnergy();
  return (stop: Stop, c?: OwnedCar) => ({ trip: t("Sedang mengantar", "On a delivery"), bet: t("Sedang dipertaruhkan", "At stake"), pump: energy(c).filling, workshop: t("Sedang diservis", "In service"), hit: t("Rusak", "Damaged"), care: t("Perlu servis", "Needs service"),
    fuel: c && tank(c).amount >= cat.FUEL.perRace ? energy(c).short : energy(c).empty })[stop];
}
/** The strongest car that can go right now. `placed` leaves out the ones in storage. */
export const nextCar = (cars: OwnedCar[], ready: (c: OwnedCar) => boolean) => cars.filter(ready).sort((a, b) => carPower(b) - carPower(a))[0] as OwnedCar | undefined;

/** One of your cars from a list that tells how each of them is doing. */
export function CarSelect({ value, onChange, units, placed, max }: { value?: string; onChange: (id: string) => void; units?: number; placed?: boolean; /** The most power a car may have. */ max?: number }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), say = useStopText(), energy = useEnergy(), cars = useRaceCars();
  return (
    <label className="min-w-0 grow"><span className="mb-1 block text-sm font-semibold">{t("Mobilmu", "Your car")}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-11 w-full rounded-md border-2 border-line-input bg-surface px-3">{!value && <option>{t("Semua mobil sedang keluar", "Every car is out")}</option>}
        {cars.map((c, i) => { const stop = carStop(state, c, now, units), away = stop === "trip" || stop === "bet" || (placed && !c.place) || (!!max && carPower(c) > max), f = tank(c); return (
          <option key={c.id} value={c.id} disabled={away}>{i + 1}. {nameOf(c)}, {placed && !c.place ? (upstairs(state, c.id) ? t("di lantai 2", "on the second floor") : t("di gudang", "in storage")) : max && carPower(c) > max ? t(`tenaga ${carPower(c)} HP, terlalu kuat`, `${carPower(c)} HP, too strong`) : away ? say(stop!, c).toLowerCase() : `${t(`tenaga ${carPower(c)} HP`, `${carPower(c)} HP`)}${inShop(c, now) ? "" : t(`, ${energy(c).word} ${f.amount} dari ${f.cap}`, `, ${energy(c).word} ${f.amount} of ${f.cap}`)}${stop ? `, ${say(stop, c).toLowerCase()}` : ""}`}</option>); })}</select></label>
  );
}

const Meter = ({ share, look, label, now, max }: { share: number; look: string; label: string; now: number; max: number }) => <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={now} className="mt-1 h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface"><div className={clsx("h-full rounded-pill", look)} style={{ width: `${Math.min(100, Math.max(0, share * 100))}%` }} /></div>;

/** Fuel and service of one car, wherever that car is about to be used. */
/* The race windows only offer a car of the kind that is racing. */
export function CarCare({ car, units = cat.FUEL.perRace, onUse, placed, full }: { car: OwnedCar; /** What the plan costs. */ units?: number; /** Offers another car that is ready. */ onUse?: (id: string) => void; placed?: boolean; /** Lists every part, not only what needs service. */ full?: boolean }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), say = useStopText(), e = useEnergy()(car), Power = e.Icon, cars = useRaceCars();
  const f = tank(car), shop = inShop(car, now), stop = carStop(state, car, now, units), out = stop === "trip" || stop === "bet", parts = careOf(car, now), due = careDue(car, now), low = f.amount < units, name = nameOf(car);
  const left = shop ? formatTime((shop.endsAt - now) / 1000, lang) : "", can = Math.min(f.missing, state.can), buy = Math.min(f.missing, Math.max(1, Math.floor(state.coins / cat.FUEL.price)));
  const other = stop && onUse ? nextCar(cars, (c) => c.id !== car.id && (!placed || !!c.place) && !carStop(state, c, now, units)) : undefined;
  const cost = (list: { k: cat.Care }[]) => list.reduce((sum, x) => sum + x.k.price, 0), wait = (list: { k: cat.Care }[]) => formatTime(list.reduce((sum, x) => sum + x.k.ms, 0) / 1000, lang);
  const serve = (list: { k: cat.Care }[], tag: string) => act("service", { car: car.id, parts: list.map((x) => x.k.id) }, tag), worn = parts.filter((x) => x.worn > 0.02);
  if (shop) return (
    <section aria-label={t(`${e.Word} dan servis ${name}`, `${e.Word} and service of the ${name}`)} className="mb-3 rounded-md border-2 border-accent bg-accent-soft px-3 py-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">{shop.what === "fuel" ? <Power className="size-8 shrink-0" /> : <WrenchIcon className="size-8 shrink-0" />}
        <div className="min-w-40 grow basis-0 leading-5"><p role="status" className="font-bold">{shop.what === "fuel" ? (!e.electric ? e.filling : shop.at === "home" ? t("Sedang mengecas di garasi", "Charging at home") : shop.at === "dealer" ? t("Sedang mengecas di dealer", "Charging at the dealer") : t("Sedang mengecas di SPKLU", "Charging at the station")) : shop.what === "fix" ? t("Sedang diperbaiki", "Being repaired") : shop.what === "audio" ? t("Audio sedang dipasang", "New audio is being fitted") : shop.what === "interior" ? t("Interior sedang dikerjakan", "The interior is being done") : shop.what === "volt" ? t("Lampunya sedang dipasang", "New lamps are being fitted") : t("Sedang diservis di bengkel", "In service at the workshop")}</p><p className="text-sm">{t(`Selesai dalam ${left}`, `Ready in ${left}`)}</p></div>
        {/* It appears right where the pump was pressed, so a double click must not spend gems. */}
        {shop.at !== "spklu" && shop.at !== "dealer" && <Button size="sm" variant="secondary" disabled={state.credits < cat.RUSH_CREDITS || now - shop.startedAt < 1200} loading={pending === "rush-car"} onClick={() => act("rushCar", { car: car.id }, "rush-car")}>{t("Selesaikan sekarang", "Finish now")} <Price amount={cat.RUSH_CREDITS} currency="credits" /></Button>}</div>
      <Meter share={(now - shop.startedAt) / (shop.endsAt - shop.startedAt)} look="bg-accent" label={t("Pengerjaan", "Progress")} now={Math.round(((now - shop.startedAt) / (shop.endsAt - shop.startedAt)) * 100)} max={100} />
      {other && <Other car={other} onUse={onUse!} />}
    </section>
  );
  if (car.hit && !out) return <><HitPanel car={car} />{other && <div className="-mt-1 mb-3"><Other car={other} onUse={onUse!} /></div>}</>;
  return (
    <section aria-label={t(`${e.Word} dan servis ${name}`, `${e.Word} and service of the ${name}`)} className={clsx("mb-3 rounded-md border-2 px-3 py-2", stop && !out ? "border-danger bg-danger-soft" : "border-line bg-surface-sunken")}>
      {!full && due.length > 0 && <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-danger/30 pb-2"><WrenchIcon className="size-8 shrink-0" />
        <div className="min-w-40 grow basis-0 leading-5"><p className="font-bold">{t("Perlu servis", "Needs service")}</p><p className="text-sm">{due.map((x) => t(...x.k.name)).join(", ")}. {t(`Lama servis ${wait(due)}.`, `Takes ${wait(due)}.`)}</p></div>
        {!out && <Button size="sm" disabled={state.coins < cost(due)} loading={pending === "serve"} onClick={() => serve(due, "serve")}>{state.coins < cost(due) ? t("Koin kurang", "Not enough coins") : t("Servis", "Service")} <Price amount={cost(due)} currency="coins" className={state.coins >= cost(due) ? "text-on-cta" : undefined} /></Button>}</div>}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><Power className="size-8 shrink-0" />
        <div className="min-w-40 grow basis-0 leading-5"><p className="font-bold">{t(`${e.Word} ${f.amount} dari ${f.cap}`, `${e.Word} ${f.amount} of ${f.cap}`)}</p>
          <p className={clsx("text-sm", low ? "font-semibold text-danger" : "text-muted")}>{low ? e.electric ? t(`Butuh ${units}. Cas dulu, atau pakai mobil lain.`, `This takes ${units}. Charge first, or use another car.`) : t(`Butuh ${units}. Isi dulu, atau pakai mobil lain.`, `This takes ${units}. Fill up first, or use another car.`) : !f.missing ? e.full : e.electric ? <ChargeTimes car={car} /> : t(`Mengisi sampai penuh ${formatTime((f.missing * cat.FUEL.ms) / 1000, lang)}`, `Filling it takes ${formatTime((f.missing * cat.FUEL.ms) / 1000, lang)}`)}</p>
          <Meter share={f.amount / f.cap} look={low ? "bg-danger" : "bg-fuel"} label={e.tank} now={Math.min(f.amount, f.cap)} max={f.cap} /></div>
        {!out && f.missing > 0 && (e.electric ? <ChargeButtons car={car} low={low} /> : <div className="flex flex-wrap gap-2">
          {can > 0 && <Button size="sm" variant="secondary" loading={pending === "can"} onClick={() => act("refuel", { car: car.id, from: "can" }, "can")}><CanIcon className="size-6" />{t(`Jeriken +${can}`, `Jerrycan +${can}`)}</Button>}
          <Button size="sm" variant={low ? "primary" : "secondary"} disabled={state.coins < cat.FUEL.price} loading={pending === "pump"} onClick={() => act("refuel", { car: car.id, from: "pump" }, "pump")}>{state.coins < cat.FUEL.price ? t("Koin kurang", "Not enough coins") : buy < f.missing ? t(`Isi ${buy}`, `Add ${buy}`) : t("Isi penuh", "Fill up")} <Price amount={buy * cat.FUEL.price} currency="coins" className={low && state.coins >= cat.FUEL.price ? "text-on-cta" : undefined} /></Button></div>)}
      </div>
      {full && <div className="mt-3 border-t border-line pt-3"><ul className="grid gap-2 sm:grid-cols-2">{parts.map((x) => { const Icon = (e.electric ? evIcons : icons)[x.k.id], label = t(...x.k.name); return (
        <li key={x.k.id} className={clsx("flex items-center gap-2 rounded-md border-2 bg-surface p-2", x.due ? "border-danger" : "border-line")}><Icon className="size-9 shrink-0" />
          <div className="min-w-0 grow leading-5"><p className="font-bold">{label}</p><p className={clsx("text-sm leading-4", x.due ? "font-semibold text-danger" : "text-muted")}>{x.due ? t("Waktunya servis", "Time for service") : t(`${x.races} balapan berat atau ${x.days} hari lagi`, `${x.races} hard races or ${x.days} days to go`)}</p>
            <Meter share={1 - x.worn} look={x.due ? "bg-danger" : x.worn > 0.7 ? "bg-fuel" : "bg-tile-valid"} label={t(`Kondisi: ${label}`, `Condition: ${label}`)} now={Math.round((1 - x.worn) * 100)} max={100} /></div>
          {!out && (x.worn > 0.02 ? <Button size="sm" variant={x.due ? "primary" : "secondary"} className="shrink-0 px-2!" disabled={state.coins < x.k.price} loading={pending === `serve-${x.k.id}`} aria-label={e.electric ? t(`${label}, ${x.k.price} koin`, `${label}, ${x.k.price} coins`) : t(`Servis ${label}, ${x.k.price} koin`, `Service ${label}, ${x.k.price} coins`)} onClick={() => serve([x], `serve-${x.k.id}`)}><Price amount={x.k.price} currency="coins" className={x.due && state.coins >= x.k.price ? "text-on-cta" : undefined} /></Button> : <Check aria-label={t("Bagus", "Good")} className="size-6 shrink-0 text-success" strokeWidth={3.5} />)}</li>); })}</ul>
        {!out && worn.length > 1 && <Button size="sm" className="mt-2 w-full" disabled={state.coins < cost(worn)} loading={pending === "serve"} onClick={() => serve(worn, "serve")}>{t(`Servis semuanya, ${wait(worn)}`, `Service it all, ${wait(worn)}`)} <Price amount={cost(worn)} currency="coins" className={state.coins >= cost(worn) ? "text-on-cta" : undefined} /></Button>}</div>}
      {other && <Other car={other} onUse={onUse!} />}
    </section>
  );
}
function Other({ car, onUse }: { car: OwnedCar; onUse: (id: string) => void }) {
  const { t } = useLang();
  return <div className="mt-2 flex items-center gap-2 border-t border-line-input/40 pt-2"><CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} className="w-16! shrink-0" /><p className="min-w-0 grow text-sm leading-4">{t("Mobil lain yang siap:", "Another car that is ready:")} <b>{nameOf(car)}</b></p><Button size="sm" className="shrink-0" onClick={() => onUse(car.id)}>{t("Pakai ini", "Use it")}</Button></div>;
}

/** S39. Every car with its tank and its service, and the jerrycan. */
export function CareWindow({ car, onClose }: { car?: string; onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), say = useStopText(), energy = useEnergy(), [pick, setPick] = useState(car ?? state.cars.find((c) => { const x = carStop(state, c, now); return x === "care" || x === "fuel" || x === "hit"; })?.id ?? state.cars[0].id), own = state.cars.find((c) => c.id === pick) ?? state.cars[0];
  const stop = carStop(state, own, now), e = energy(own);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`${e.Word} dan servis`, `${e.Word} and service`)}>
      <fieldset><legend className="sr-only">{t("Pilih mobil", "Pick a car")}</legend>
        <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">{state.cars.map((c) => { const why = carStop(state, c, now), f = tank(c), Power = energy(c).Icon; return (
          <label key={c.id} className="relative w-30 shrink-0 cursor-pointer rounded-md border-2 border-line bg-surface px-1.5 pb-1.5 text-center select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
            <input type="radio" name="care" className="sr-only top-6 left-6" checked={own.id === c.id} onChange={() => setPick(c.id)} /><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} className="w-full" />
            <span className="block truncate text-sm leading-5 font-bold">{nameOf(c)}</span>
            <span className={clsx("flex min-h-5 items-center justify-center gap-1 text-xs leading-4 font-semibold", !why ? "text-success" : why === "care" || why === "fuel" || why === "hit" ? "text-danger" : "text-muted")}>{why ? say(why, c) : <><Power className="size-4" />{f.amount}/{f.cap} · {t("Siap", "Ready")}</>}</span></label>); })}</div></fieldset>
      <div className="items-start gap-4 md:grid md:grid-cols-[210px_1fr]">
        <CarStage model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={nameOf(own)} className="rounded-md max-md:hidden" />
        <div><h3 className="wide mb-1.5 text-lg">{nameOf(own)} {stop && <span className="text-base text-muted">· {say(stop, own)}</span>}</h3><CarCare car={own} full /></div></div>
      {e.electric ? <><div className="space-y-2"><PowerMeter /><ChargerOffer /></div><p className="mt-2 text-sm text-muted">{t(`Satu baterai di SPKLU ${speeds.map((x) => x.price).join(", ")} koin, makin cepat makin mahal. Di garasi 1 kWh dari token listrik, dan ${HOME.ms / 60_000} menit. Di dealer mereknya sendiri gratis, ${DEALER_CHARGE.ms / 1000} detik. Jeriken hanya untuk mobil bensin. Servis perlu setelah 3 bulan, atau setelah beberapa balapan berat: lawan yang jauh lebih kuat, atau selisih finis paling banyak 0,2 detik.`, `One unit of battery is ${speeds.map((x) => x.price).join(", ")} coins at the station, the quicker the more. At home it takes 1 kWh of your electricity and ${HOME.ms / 60_000} minutes. The dealer of its own brand charges it for free, in ${DEALER_CHARGE.ms / 1000} seconds. The jerrycan is only for cars with a tank. A car needs service after 3 months, or after a few hard races: a much stronger rival, or a finish within 0.2 seconds.`)}</p></> : <>
      <p className="flex items-center gap-2 rounded-md bg-accent-soft p-2 text-sm"><CanIcon className="size-8 shrink-0" /><span><b>{t(`Jeriken: ${state.can} bensin.`, `Jerrycan: ${state.can} fuel.`)}</b> {t("Terisi dari hadiah, dan bisa dituang ke mobil bensin mana saja, langsung dan gratis.", "Prizes fill it, and it pours into any car with a tank at once and for free.")}</span></p>
      <p className="mt-2 text-sm text-muted">{t(`Satu bensin ${cat.FUEL.price} koin dan ${cat.FUEL.ms / 60_000} menit di pom. Servis perlu setelah 3 bulan, atau setelah beberapa balapan berat: lawan yang jauh lebih kuat, atau selisih finis paling banyak 0,2 detik.`, `One fuel is ${cat.FUEL.price} coins and ${cat.FUEL.ms / 60_000} minutes at the pump. A car needs service after 3 months, or after a few hard races: a much stronger rival, or a finish within 0.2 seconds.`)}</p>
      </>}
    </GameWindow>
  );
}
