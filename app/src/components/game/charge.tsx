"use client";
import clsx from "clsx";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { BatteryIcon, SpkluIcon } from "@/components/ui/game-icons";
import { useToast } from "@/components/ui/toast";
import { carModel, FUEL, item, RUSH_CREDITS } from "@/game/catalog";
import { DEALER_CHARGE, freePlugs, HOME, homeDealer, isCharger, plugsIn, speedOf, speeds, stationGems, tokenDigits, tokens, WALLBOX, type SpeedId } from "@/game/charge";
import { carStop, inShop, tank, type OwnedCar } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { ItemPicture } from "./art";
import { useStopText } from "./car-care";

/** Where this car charges, and for how long. */
export function ChargeTimes({ car }: { car: OwnedCar }) {
  const { state } = useGame(), { lang, t } = useLang(), { missing } = tank(car), time = (ms: number) => formatTime((missing * ms) / 1000, lang), b = homeDealer(car.model);
  return <>{plugsIn(state) > 0 && t(`Di garasi ${time(HOME.ms)}. `, `At home ${time(HOME.ms)}. `)}{b && t(`Gratis di Dealer ${b.name}, ${time(DEALER_CHARGE.ms)}.`, `Free at the ${b.name} dealer, ${time(DEALER_CHARGE.ms)}.`)}</>;
}

/** The three speeds of the station. */
export function SpeedPick({ value, onChange }: { value: SpeedId; onChange: (id: SpeedId) => void }) {
  const { lang, t } = useLang(), name = useId();
  return (
    <fieldset><legend className="mb-1 text-sm font-bold">{t("Kecepatan cas, per baterai", "Charging speed, for each unit")}</legend>
      <div className="grid grid-cols-3 gap-1.5">{speeds.map((x) => (
        <label key={x.id} className="cursor-pointer rounded-md border-2 border-line bg-surface px-1 py-1.5 text-center leading-5 select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-accent">
          <input type="radio" name={name} className="sr-only" checked={value === x.id} onChange={() => onChange(x.id)} /><b className="block">{t(x.name[0], x.name[1])}</b><span className="block text-sm text-muted">{formatTime(x.ms / 1000, lang)}</span><Price amount={x.price} currency="coins" className="text-sm" /></label>))}</div></fieldset>
  );
}
/** Charge at the station at this speed, for either money. With few coins it takes what it can get. */
export function StationPay({ car, speed }: { car: OwnedCar; speed: SpeedId }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), { missing } = tank(car), { price, ms } = speedOf(speed), poor = state.coins < price, n = Math.min(missing, Math.max(1, Math.floor(state.coins / price))), gems = stationGems(missing, speed);
  const go = (pay: "coins" | "gems") => act("refuel", { car: car.id, from: "spklu", speed, ...(pay === "gems" && { gems: true }) }, `spklu-${pay}-${car.id}`);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" disabled={poor} loading={pending === `spklu-coins-${car.id}`} onClick={() => go("coins")}>{poor ? t("Koin kurang", "Not enough coins") : n < missing ? t(`Cas ${n}`, `Charge ${n}`) : t("Cas penuh", "Charge fully")} <Price amount={n * price} currency="coins" className={poor ? undefined : "text-on-cta"} /></Button>
      <Button size="sm" variant="secondary" disabled={state.credits < gems} loading={pending === `spklu-gems-${car.id}`} onClick={() => go("gems")}>{t("Pakai gems", "Use gems")} <Price amount={gems} currency="credits" /></Button>
      <span className="text-sm text-muted">{formatTime((n * ms) / 1000, lang)}</span></div>
  );
}
/** At home, with the electricity that is on the meter. */
function HomeCharge({ car, main }: { car: OwnedCar; main?: boolean }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), free = freePlugs(state, now), n = Math.min(tank(car).missing, state.power.kwh);
  return <Button size="sm" variant={main && free && n ? "primary" : "secondary"} disabled={!free || !n} loading={pending === `home-${car.id}`} onClick={() => act("refuel", { car: car.id, from: "home" }, `home-${car.id}`)}>{!free ? t("Alat cas sedang dipakai", "Charger in use") : n ? t(`Cas di garasi, ${n} kWh`, `Charge at home, ${n} kWh`) : t("Token listrik habis", "Out of electricity")}</Button>;
}

/** The ways to charge one car from wherever you are. Without a charger at home it offers to buy one. */
export function ChargeButtons({ car, low }: { car: OwnedCar; /** It cannot leave before it is charged. */ low?: boolean }) {
  const { state } = useGame(), { t } = useLang(), [open, setOpen] = useState<"spklu" | "buy" | null>(null), [speed, setSpeed] = useState<SpeedId>("normal"), plugs = plugsIn(state), dry = plugs > 0 && state.power.kwh < tank(car).missing, [meter, setMeter] = useState(dry), flip = (x: "spklu" | "buy") => setOpen((y) => (x === y ? null : x));
  // What was opened stays, also after buying: nothing may slide under the second half of a double click.
  if (dry && !meter) setMeter(true);
  return <>
    <div className="flex flex-wrap gap-2">
      {plugs > 0 ? <HomeCharge car={car} main={low} /> : <Button size="sm" variant="secondary" aria-expanded={open === "buy"} onClick={() => flip("buy")}>{t("Beli alat cas", "Buy a charger")}</Button>}
      <Button size="sm" variant={low && !plugs ? "primary" : "secondary"} aria-expanded={open === "spklu"} onClick={() => flip("spklu")}><SpkluIcon className="size-6" />{t("Cas di SPKLU", "Charge at the station")}</Button></div>
    {open === "spklu" && <div className="w-full space-y-2 rounded-md border-2 border-line bg-surface p-2"><SpeedPick value={speed} onChange={setSpeed} /><StationPay car={car} speed={speed} /></div>}
    {open === "buy" && <div className="w-full"><ChargerOffer /></div>}
    {meter && <div className="w-full"><PowerMeter /></div>}
  </>;
}

/** The meter on the wall of the garage. */
function Meter({ kwh }: { kwh: number }) {
  const low = kwh < 10;
  return (
    <svg aria-hidden viewBox="0 0 120 132" className="w-24 shrink-0">
      <defs><linearGradient id="meter-case" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#c3d0db" /></linearGradient><linearGradient id="meter-lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9c79a" /><stop offset="1" stopColor="#d3e8c2" /></linearGradient></defs>
      <path d="M100 12l12 7v98l-12 9Z" fill="#8fa1b0" /><path d="M12 126h88l12-9H24Z" fill="#7c8d9b" /><rect x="8" y="8" width="94" height="118" rx="9" fill="url(#meter-case)" stroke="#26333f" strokeWidth="3" /><path d="M16 14h70" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <rect x="17" y="20" width="76" height="34" rx="4" fill="#26333f" /><rect x="20" y="23" width="70" height="28" rx="2" fill="url(#meter-lcd)" /><text x="86" y="43" textAnchor="end" fontSize="19" fontWeight="700" fontFamily="ui-monospace, monospace" fill="#1d2b1a">{kwh}</text><text x="24" y="33" fontSize="8" fontWeight="700" fill="#1d2b1a">kWh</text>
      <circle cx="26" cy="64" r="4.500" fill={low ? "#e8402c" : "#3fc552"} stroke="#26333f" strokeWidth="1.500" /><path d="m84 57-7 9h5l-2 7 9-10h-6Z" fill="#ffc823" stroke="#26333f" strokeWidth="1.500" strokeLinejoin="round" />
      {Array.from({ length: 12 }, (_, i) => <g key={i}><rect x={26 + (i % 3) * 21} y={76.500 + Math.floor(i / 3) * 11.500} width="17" height="9" rx="2.500" fill="#1d3f66" /><rect x={26 + (i % 3) * 21} y={75 + Math.floor(i / 3) * 11.500} width="17" height="8.500" rx="2.500" fill={i === 9 ? "#e8402c" : i === 11 ? "#2fb85a" : "#4d9be0"} /></g>)}
    </svg>
  );
}
/** The prepaid electricity of the garage: the meter, and tokens to top it up. */
export function PowerMeter() {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), { kwh, last } = state.power, [hold, setHold] = useState(false);
  useEffect(() => { if (!hold) return; const id = setTimeout(() => setHold(false), 1200); return () => clearTimeout(id); }, [hold]);
  const buy = async (k: (typeof tokens)[number]) => { const id = uid(); if (await act("buyToken", { id, kwh: k.kwh }, `token-${k.kwh}`)) { setHold(true); toast({ tone: "reward", title: t(`Token ${k.kwh} kWh masuk ke meteran`, `Token of ${k.kwh} kWh is on the meter`), detail: t(`Nomor token ${tokenDigits(id)}`, `Token number ${tokenDigits(id)}`) }); } };
  return (
    <section aria-label={t("Meteran listrik garasi", "Electricity meter of the garage")} data-testid="power-meter" data-kwh={kwh} className={clsx("flex items-center gap-3 rounded-md border-2 p-2", kwh ? "border-line bg-surface" : "border-danger bg-danger-soft")}>
      <Meter kwh={kwh} />
      <div className="min-w-0 grow text-sm leading-5"><h3 className="text-base font-bold">{t("Token listrik garasi", "Electricity of the garage")}</h3><p className={clsx(!kwh && "font-semibold text-danger")}>{kwh ? t(`Sisa ${kwh} kWh. Satu baterai memakai 1 kWh.`, `${kwh} kWh left. One unit of battery takes 1 kWh.`) : t("Tokennya habis. Isi dulu, baru bisa mengecas di garasi.", "Nothing left. Top it up before you charge at home.")}</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">{tokens.map((k) => <Button key={k.kwh} size="sm" variant="secondary" disabled={hold || state.coins < k.price} loading={pending === `token-${k.kwh}`} aria-label={t(`Beli token ${k.kwh} kWh, ${k.price} koin`, `Buy a token of ${k.kwh} kWh, ${k.price} coins`)} onClick={() => buy(k)}>{k.kwh} kWh <Price amount={k.price} currency="coins" /></Button>)}</div>
        {last && <p className="mt-1 text-xs text-muted">{t("Token terakhir", "Last token")}: <span className="font-mono whitespace-nowrap" data-testid="token-number">{tokenDigits(last)}</span></p>}</div>
    </section>
  );
}

/** The charger for your own garage, for coins or for gems */
export function ChargerOffer() {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), m = item(WALLBOX), plugs = plugsIn(state), stored = state.items.filter((i) => !i.place && isCharger(i.item)).length;
  const buy = async (gems: boolean) => {
    const out = await act("buyItem", { id: uid(), item: m.id, ...(gems && { gems }) }, gems ? "wallbox-gems" : "wallbox-coins");
    if (out) toast({ tone: "reward", title: t("Alat cas dibeli", "Charger bought"), detail: out.stored ? t("Garasimu penuh, jadi alatnya masuk gudang. Beri tempat lewat Tata dulu.", "Your garage is full, so it went to storage. Make room for it under Edit.") : t("Sudah terpasang di garasimu. Pindahkan lewat Tata.", "It stands in your garage. Move it under Edit.") });
  };
  return (
    <section aria-label={t(...m.name)} data-testid="charger-offer" className="flex flex-wrap items-center gap-3 rounded-md border-2 border-line bg-surface p-2">
      <div className="w-24 shrink-0 overflow-hidden rounded-md"><ItemPicture item={m.id} /></div>
      <div className="min-w-44 grow basis-0 text-sm leading-5"><h3 className="text-base font-bold">{t(...m.name)}</h3><p>{t("Cas di garasi memakai token listrik, 1 kWh per baterai. Satu alat untuk satu mobil sekali cas.", "Charge at home on your electricity, 1 kWh for each unit. One charger takes one car at a time.")}</p>
        <p className="font-semibold text-accent">{stored > 0 && !plugs ? t("Alat casmu ada di gudang. Taruh dulu lewat Tata.", "Your charger is in storage. Place it under Edit first.") : plugs ? t(`Terpasang: ${plugs}`, `In your garage: ${plugs}`) : t("Kamu belum punya", "You have none yet")}</p></div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={plugs ? "secondary" : "primary"} disabled={state.coins < m.price} loading={pending === "wallbox-coins"} onClick={() => buy(false)} aria-label={t(`Beli alat cas, ${m.price} koin`, `Buy the charger, ${m.price} coins`)}>{t("Beli", "Buy")} <Price amount={m.price} currency="coins" className={!plugs && state.coins >= m.price ? "text-on-cta" : undefined} /></Button>
        <Button size="sm" variant="secondary" disabled={state.credits < m.either!} loading={pending === "wallbox-gems"} onClick={() => buy(true)} aria-label={t(`Beli alat cas, ${m.either} gems`, `Buy the charger, ${m.either} gems`)}>{t("Beli", "Buy")} <Price amount={m.either!} currency="credits" /></Button></div>
    </section>
  );
}

/** One electric car with its battery, at the station (with the speed you picked) or at its dealer, where it charges for free. */
export function BatteryRow({ car, now, speed }: { car: OwnedCar; now: number; /** Without one you are at the dealer. */ speed?: SpeedId }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), say = useStopText(), f = tank(car), shop = inShop(car, now), stop = carStop(state, car, now), low = f.amount < FUEL.perRace, charging = shop?.what === "fuel", stuck = stop === "trip" || stop === "bet" || stop === "hit" || (!!shop && !charging), left = shop ? formatTime((shop.endsAt - now) / 1000, lang) : "";
  return (
    <li data-battery={car.id} className={clsx("rounded-md border-2 p-2", charging ? "border-accent bg-accent-soft" : low ? "border-danger bg-danger-soft" : "border-line bg-surface")}>
      <div className="flex items-center gap-3"><CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} className="w-24! shrink-0" />
        <div className="min-w-0 grow leading-5"><h4 className="truncate font-bold">{carModel(car.model).name}</h4><p className="flex items-center gap-1 text-sm font-semibold"><BatteryIcon className="size-5" />{charging ? t(`Mengisi sampai ${f.amount} dari ${f.cap}`, `Filling to ${f.amount} of ${f.cap}`) : t(`Baterai ${f.amount} dari ${f.cap}`, `Battery ${f.amount} of ${f.cap}`)}</p>
          <div aria-hidden className="mt-1 h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface"><div className={clsx("h-full rounded-pill", charging ? "bg-accent" : low ? "bg-danger" : "bg-tile-valid")} style={{ width: `${charging ? ((now - shop.startedAt) / (shop.endsAt - shop.startedAt)) * 100 : Math.min(100, (f.amount / f.cap) * 100)}%` }} /></div>
          <p role={charging ? "status" : undefined} className="mt-0.5 text-sm text-muted">{charging ? `${shop.at === "home" ? t("Mengecas di garasi", "Charging at home") : shop.at === "dealer" ? t("Mengecas di dealer", "Charging at the dealer") : t("Mengecas di SPKLU", "Charging at the station")}, ${t(`selesai dalam ${left}`, `ready in ${left}`)}` : stuck ? say(stop!, car) : f.missing ? <ChargeTimes car={car} /> : t("Baterai penuh", "The battery is full")}</p></div></div>
      {shop?.at === "home" && <Button size="sm" variant="secondary" className="mt-2" disabled={state.credits < RUSH_CREDITS || now - shop.startedAt < 1200} loading={pending === `rush-${car.id}`} onClick={() => act("rushCar", { car: car.id }, `rush-${car.id}`)}>{t("Selesaikan sekarang", "Finish now")} <Price amount={RUSH_CREDITS} currency="credits" /></Button>}
      {!charging && !stuck && f.missing > 0 && <div className="mt-2">{speed ? <StationPay car={car} speed={speed} /> : <Button size="sm" loading={pending === `dealer-${car.id}`} onClick={() => act("refuel", { car: car.id, from: "dealer" }, `dealer-${car.id}`)}>{t(`Cas gratis, ${formatTime((f.missing * DEALER_CHARGE.ms) / 1000, lang)}`, `Charge for free, ${formatTime((f.missing * DEALER_CHARGE.ms) / 1000, lang)}`)}</Button>}</div>}
    </li>
  );
}
