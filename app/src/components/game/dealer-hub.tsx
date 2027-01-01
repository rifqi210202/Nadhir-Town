"use client";
import clsx from "clsx";
import { Check, Fuel, Gift, Lock, Tag } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays } from "@/components/ui/format";
import { BookIcon, CarIcon, FlagIcon, NeighborIcon, RentIcon, TireIcon, WheelIcon, WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { askOf } from "@/game/bag";
import * as cat from "@/game/catalog";
import { isElectric } from "@/game/charge";
import { dealerOf, drivesLeft, FERRARI, ownBrand, promoOf, serviceBill, serviceName, servesHere, stockOf, tradeIn, TRIAL, type Dealer, type Promo } from "@/game/dealership";
import { careOf, carStop, carWorth, tank, type OwnedCar } from "@/game/engine";
import { serviceCut, shopAt } from "@/game/hrd";
import { uid, useLang } from "@/game/i18n";
import { useShort } from "@/game/screen";
import { useGame, useNow } from "@/game/store";
import type { Test } from "@/game/testdrive";
import { careIcon, useStopText } from "./car-care";
import { Brochure } from "./brochure";
import { DealerStage, type StageHandle } from "./dealer-stage";
import { HrdRoom } from "./hrd-room";
import { PartWindow } from "./parts";

export type Room = "cars" | "service" | "trade" | "drive" | "hrd";

/** What is cheaper this week, in one line. A dealer of electric cars has other names for the work than a dealer of petrol cars. */
export function usePromoText() {
  const { t } = useLang();
  return (d: Dealer, p: Promo): { title: string; note: string; short: string; room: Room } => {
    const name = (id: cat.CareId) => { const [a, b] = serviceName(d.electric ? "ev-" : cat.allCars[0].id, id); const low = (x: string) => x[0].toLowerCase() + x.slice(1); return [low(a), low(b)] as const; };
    if (p.kind === "part") { const [a, b] = name(p.part); return { room: "service", short: `−${p.off}%`, title: t(`Diskon ${p.off}% untuk ${a}`, `${p.off}% off the ${b}`), note: t("Potongannya sudah masuk di tab Servis.", "Already taken off in the Service tab.") }; }
    if (p.kind === "all") return { room: "service", short: `−${p.off}%`, title: t(`Semua servis diskon ${p.off}%`, `${p.off}% off all service`), note: t("Berlaku untuk setiap bagian.", "It counts for every part.") };
    if (p.kind === "bonus") { const [a, b] = name(p.part), [c, e] = name(p.gift); return { room: "service", short: t("Bonus", "Bonus"), title: t(`Pilih ${a}, gratis ${c}`, `Take the ${b}, get the ${e} free`), note: t("Bonusnya ikut sendiri kalau bagian itu juga perlu.", "It is added by itself when that part needs it.") }; }
    if (p.kind === "trade") return { room: "trade", short: `+${p.plus}%`, title: t(`Nilai tukar tambah naik ${p.plus}%`, `Trade-in value up by ${p.plus}%`), note: t("Mobil lamamu dihargai lebih tinggi.", "Your old car is worth more here.") };
    return { room: "trade", short: `−${p.off}%`, title: t(`Cashback ${p.off}% saat tukar tambah`, `${p.off}% cashback on a trade-in`), note: t("Dipotong dari harga mobil barunya.", "Taken off the price of the new car.") };
  };
}
/** The promotion of this week and how long it lasts. A press goes to where it counts. */
export function PromoBanner({ d, now, onRoom, className }: { d: Dealer; now: number; onRoom: (r: Room) => void; className?: string }) {
  const { lang, t } = useLang(), p = promoOf(d.id, now), x = usePromoText()(d, p);
  return (
    <button type="button" data-promo={p.kind} onClick={() => onRoom(x.room)} className={clsx("flex w-full items-center gap-2.5 rounded-md border-2 border-coins bg-coins/20 px-2.5 py-1.5 short:py-0.5 text-left hover:brightness-97", className)}>
      <span className="wide grid h-9 shrink-0 place-items-center rounded-md bg-danger px-2 text-base text-on-danger">{x.short}</span>
      <span className="min-w-0 grow leading-4.5"><span className="block text-sm font-bold short:line-clamp-2 short:text-xs">{x.title}</span><span className="block text-xs short:hidden">{t(`Promo minggu ini, ${formatDays((p.ends - now) / 1000, lang)} lagi`, `This week's offer, ${formatDays((p.ends - now) / 1000, lang)} left`)}<span className="max-sm:hidden short:hidden">. {x.note}</span></span></span><Tag aria-hidden className="size-5 shrink-0" />
    </button>
  );
}

/** Service, trade-in and test drive for every dealer. The cars that are for sale come from the dealer's own window. */
export function DealerHub({ id, title, room, onRoom, top, cars, carsFooter, pick, onPick, onClose }: { id: string; title: string; room: Room; onRoom: (r: Room) => void; top?: ReactNode; cars: ReactNode; carsFooter: ReactNode; /** The car of the dealer that is looked at. */ pick: string; onPick: (model: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), flat = useShort(), toast = useToast(), now = useNow(1000), say = useStopText(), d = dealerOf(id), promo = promoOf(id, now), stock = stockOf(id, now), next = stock.find((o) => o.model === pick) ?? stock[0], stage = useRef<StageHandle>(null);
  const [mine, setMine] = useState<string | null>(null), [skip, setSkip] = useState<cat.CareId[]>([]), [drive, setDrive] = useState<string | null>(null), [test, setTest] = useState<{ model: string; r: Test } | null>(null), row = useRef<HTMLDivElement>(null), [paper, setPaper] = useState(false), [part, setPart] = useState<"rims" | "tires" | null>(null), left = drivesLeft(state, id, now), call = shopAt(state, id, now).jobs.some((j) => j.left > 0);
  const cost = (n: number) => formatAmount(n, lang), nameOf = (c: OwnedCar) => cat.carModel(c.model).name;
  /** Why a car cannot be worked on or handed over now. A car that needs service or has no fuel can. */
  const held = (c: OwnedCar, whole = false) => { const s = carStop(state, c, now, 0); return s && s !== "care" && s !== "fuel" && (whole || s !== "hit") ? say(s, c) : null; };

  /* Service */
  const cut = serviceCut(state, id, now), garage = state.cars.filter((c) => servesHere(d, c.model)), needs = (c: OwnedCar) => careOf(c, now).filter((x) => x.due).length, car = garage.find((c) => c.id === mine) ?? [...garage].sort((a, b) => Number(!!held(a)) - Number(!!held(b)) || needs(b) - needs(a) || Number(!!b.place) - Number(!!a.place))[0] as OwnedCar | undefined;
  const all = car ? serviceBill(d, car, cat.care.map((k) => k.id), now, cut.off) : null, chosen = all ? all.lines.map((l) => l.id).filter((k) => !skip.includes(k)) : [], bill = car ? serviceBill(d, car, chosen, now, cut.off) : null, stuck = car ? held(car) : null;
  const serve = async () => {
    if (!car || !bill) return; const out = await act("dealerService", { dealer: id, car: car.id, parts: chosen, total: bill.total }, `dealer-serve-${car.id}`); if (!out?.served) return; stage.current?.work();
    toast({ tone: "reward", title: t(`${nameOf(car)} selesai diservis`, `Service on the ${nameOf(car)} is done`), detail: t(`${out.served.lines.length} bagian kembali seperti baru. Langsung bisa jalan.`, `${out.served.lines.length} ${out.served.lines.length === 1 ? "part is" : "parts are"} like new. It can go right away.`) });
  };
  /* Trade-in */
  const extras = (c: OwnedCar) => carWorth(c) - cat.carModel(c.model).price, [oldId, setOld] = useState<string | null>(null), old = state.cars.find((c) => c.id === oldId) ?? [...state.cars].sort((a, b) => Number(!!held(a, true)) - Number(!!held(b, true)) || Number(!!a.place) - Number(!!b.place))[0], ask = askOf(state, id, next.model, now), deal = tradeIn(d, old, extras(old), next.model, state.market, now, ask.price), fresh = cat.carModel(next.model), low = state.level < fresh.level, short = Math.max(0, deal.pay - state.coins), away = held(old, true), over = deal.pay <= 0;
  const swap = async () => {
    const out = await act("dealerTrade", { id: uid(), dealer: id, car: old.id, model: next.model, paint: next.paint, pay: deal.pay }, `dealer-trade-${next.model}`); if (!out?.swap) return; setOld(null);
    toast({ tone: "reward", title: t(`${fresh.name} jadi milikmu`, `${fresh.name} is yours`), detail: t(`${nameOf(old)} ditukar, dan kamu membayar ${cost(out.swap.pay)} koin.`, `You traded in the ${nameOf(old)} and paid ${cost(out.swap.pay)} coins.`) + (out.stored ? t(" Garasimu penuh, jadi mobilnya masuk gudang.", " Your garage is full, so it went to storage.") : "") });
  };

  const rooms: [Room, string, string, typeof CarIcon][] = [["cars", "Mobil", "Cars", CarIcon], ["service", "Servis", "Service", WrenchIcon], ["trade", "Tukar tambah", "Trade-in", RentIcon], ["drive", "Test drive", "Test drive", FlagIcon], ["hrd", "HRD", "Staff", NeighborIcon]], hot = usePromoText()(d, promo).room;
  const keys = (e: KeyboardEvent) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return; e.preventDefault(); const at = (rooms.findIndex(([r]) => r === room) + by + rooms.length) % rooms.length; onRoom(rooms[at][0]); (row.current?.children[at] as HTMLElement | undefined)?.focus(); };
  const go = (r: Room) => { setTest(null); onRoom(r); }, line = (a: ReactNode, b: ReactNode, look?: string) => <div className={clsx("flex items-baseline justify-between gap-3 py-1", look)}><dt className="min-w-0 text-sm">{a}</dt><dd className="shrink-0 font-bold tabular-nums">{b}</dd></div>;
  const list = (name: string, legend: string) => (
    <fieldset className="mb-2"><legend className="mb-1 text-sm font-bold">{legend}</legend><div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 md:grid-cols-3">{stock.map((o) => { const c = cat.carModel(o.model); return (
      <label key={o.model} data-stock={o.model} className="relative cursor-pointer overflow-hidden rounded-md border-3 border-line bg-surface pb-1 text-center has-checked:border-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name={name} className="sr-only" checked={o.model === next.model} onChange={() => { onPick(o.model); setTest(null); }} /><CarStage model={o.model} paint={o.paint} rim={o.rim} /><span className="mt-1 block px-1 text-xs leading-3.5 font-bold">{id === FERRARI ? c.name.replace("Ferrari ", "") : c.name}</span></label>); })}</div></fieldset>);

  const body = room === "hrd" ? null : {
    cars: null,
    service: <>
      {!car ? <p className="rounded-md bg-surface-sunken p-3 text-sm">{d.both ? t(`Dealer ${d.name} menyervis mobil bensin dan listrik. Kamu belum punya mobil yang bisa diservis di sini.`, `The ${d.name} dealer services petrol and electric cars. You do not own one that fits yet.`) : d.electric ? t(`Dealer ${d.name} menyervis mobil listrik dan semua mobil ${d.name}. Kamu belum punya. Mobil bensin diservis di dealer Distrik Bensin.`, `The ${d.name} dealer services electric cars and every ${d.name}. You do not own one yet. Petrol cars go to a dealer in the Petrol District.`) : t(`Dealer ${d.name} menyervis mobil bensin. Mobil listrik diservis di dealer Distrik EV.`, `The ${d.name} dealer services petrol cars. Electric cars go to a dealer in the EV District.`)}</p> : <>
        <label className="block"><span className="mb-1 block text-sm font-semibold">{t("Mobil yang diservis", "Car to service")}</span><select value={car.id} onChange={(e) => { setMine(e.target.value); setSkip([]); }} className="h-11 w-full rounded-md border-2 border-line-input bg-surface px-3">{garage.map((c, i) => { const n = needs(c), h = held(c); return <option key={c.id} value={c.id}>{i + 1}. {nameOf(c)}{h ? `, ${h.toLowerCase()}` : n ? t(`, ${n} bagian perlu servis`, `, ${n} ${n === 1 ? "part needs" : "parts need"} service`) : ""}</option>; })}</select></label>
        {stuck && <p className="mt-2 rounded-md bg-danger/10 px-2.5 py-1.5 text-sm font-semibold text-danger">{t(`Belum bisa: ${stuck.toLowerCase()}.`, `Not now: ${stuck.toLowerCase()}.`)}</p>}
        {cut.off > 0 && <p data-testid="service-cut" data-off={cut.off} className="mt-2 flex items-center gap-2 rounded-md bg-success/10 px-2.5 py-1.5 text-sm font-semibold text-success"><Tag aria-hidden className="size-4 shrink-0" strokeWidth={3} />{[cut.voucher ? t(`Voucher kuis −${cut.voucher}%, dipakai sekali`, `Quiz voucher −${cut.voucher}%, for one service`) : "", cut.perk ? t(`Teman HRD −${cut.perk}%`, `Friend of the house −${cut.perk}%`) : ""].filter(Boolean).join(" · ")}</p>}
        <ul className="mt-2 grid gap-1.5">{careOf(car, now).map(({ k, worn, due }) => { const l = bill!.lines.find((x) => x.id === k.id), base = all!.lines.find((x) => x.id === k.id), Icon = careIcon(isElectric(car), k.id), on = !!l, well = Math.round((1 - worn) * 100), alone = serviceBill(d, car, [k.id], now, cut.off).lines.find((x) => x.id === k.id); return (
          <li key={k.id} data-part={k.id}><label className={clsx("flex items-center gap-2 rounded-md border-2 px-2 py-1 has-focus-visible:outline-3 has-focus-visible:outline-accent", !base ? "border-line opacity-75" : on ? "cursor-pointer border-accent bg-accent-soft" : "cursor-pointer border-line")}>
            <input type="checkbox" className="size-5 shrink-0 accent-accent" disabled={!base || !!l?.gift} checked={on} onChange={() => setSkip((s) => (s.includes(k.id) ? s.filter((q) => q !== k.id) : [...s, k.id]))} /><Icon className="size-7 shrink-0" />
            <span className="min-w-0 grow leading-4.5"><span className="block text-sm font-bold">{t(...serviceName(car.model, k.id))}</span><span className={clsx("block text-xs", due ? "font-bold text-danger" : "text-muted")}>{due ? t("Waktunya servis", "Time for service") : t(`Kondisi ${well}%`, `Condition ${well}%`)}</span></span>
            {!base ? <span className="flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Baru", "New")}</span> : l?.gift ? <span className="flex items-center gap-1 rounded-pill bg-success px-2 text-sm leading-6 font-bold text-on-success"><Gift aria-hidden className="size-4" />{t("Gratis", "Free")}</span> : <span className="shrink-0 text-right leading-4">{alone!.price < alone!.full && <s className="block text-xs text-muted">{cost(alone!.full)}</s>}<Price amount={alone!.price} currency="coins" /></span>}</label></li>); })}</ul>
        <p className="mt-2 text-xs text-muted">{t(`Tarif ${d.name} ${d.rate.toLocaleString("id-ID")} kali harga bengkel biasa, tapi langsung jadi tanpa menunggu.`, `${d.name} asks ${d.rate} times the price of the workshop, but it is done at once.`)}</p>
        {!isElectric(car) && (() => { const f = tank(car), n = Math.min(f.missing, Math.max(1, Math.floor(state.coins / cat.FUEL.price))), poor = state.coins < cat.FUEL.price; return (
          <section data-testid="pump" data-fuel={f.amount} aria-labelledby="pump-head" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-md border-2 border-line p-2"><Fuel aria-hidden className="size-8 shrink-0 text-accent" /><div className="min-w-32 grow basis-0 leading-4.5"><h3 id="pump-head" className="font-bold">{t("Bahan bakar", "Fuel")}</h3><p className="text-sm">{t(`Bensin ${f.amount} dari ${f.cap}`, `Petrol ${f.amount} of ${f.cap}`)}</p><span aria-hidden className="mt-1 block h-2.5 overflow-hidden rounded-pill bg-surface-sunken"><i className="block h-full rounded-pill bg-fuel" style={{ width: `${Math.min(100, (100 * f.amount) / f.cap)}%` }} /></span></div>
            {f.missing > 0 ? <Button size="sm" variant="secondary" disabled={poor || !!stuck} loading={pending === "desk"} onClick={() => act("refuel", { car: car.id, from: "desk" }, "desk")}>{poor ? t("Koin kurang", "Not enough coins") : n < f.missing ? t(`Isi ${n}`, `Add ${n}`) : t("Isi penuh", "Fill up")} <Price amount={n * cat.FUEL.price} currency="coins" /></Button> : <span className="flex min-h-10 items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Tangki penuh", "Tank full")}</span>}</section>); })()}
        {!d.electric && <section aria-labelledby="wheel-head" className="mt-2 rounded-md border-2 border-line p-2"><h3 id="wheel-head" className="font-bold">{isElectric(car) ? t("Ban dan velg", "Tires and rims") : t("Ban dan velg bensin", "Tires and rims for petrol cars")}</h3><div className="mt-1.5 grid grid-cols-2 gap-2"><Button size="sm" variant="secondary" className="px-2!" disabled={!!stuck} onClick={() => setPart("tires")}><TireIcon className="size-6" />{t("Ganti ban", "Change tires")}</Button><Button size="sm" variant="secondary" className="px-2!" disabled={!!stuck} onClick={() => setPart("rims")}><WheelIcon className="size-6" />{t("Ganti velg", "Change rims")}</Button></div></section>}</>}
    </>,
    trade: <>
      {list("trade-new", t("Mobil barumu", "Your new car"))}
      <label className="block"><span className="mb-1 block text-sm font-semibold">{t("Mobil yang ditukar", "Car you trade in")}</span><select value={old.id} onChange={(e) => setOld(e.target.value)} className="h-11 w-full rounded-md border-2 border-line-input bg-surface px-3">{state.cars.map((c, i) => { const h = held(c, true); return <option key={c.id} value={c.id}>{i + 1}. {nameOf(c)}, {h ? h.toLowerCase() : t(`nilai ${cost(tradeIn(d, c, extras(c), next.model, state.market, now).value)}`, `worth ${cost(tradeIn(d, c, extras(c), next.model, state.market, now).value)}`)}{!c.place && !h ? t(", di gudang", ", in storage") : ""}</option>; })}</select></label>
      <dl data-testid="trade-sum" className="mt-2 divide-y divide-line rounded-md border-2 border-line px-3 py-1">
        {line(<>{t(`Harga ${fresh.name}`, `Price of the ${fresh.name}`)}{ask.paper && <span className="block text-xs font-bold text-success">{t("Harga brosurmu", "Your price list")}</span>}</>, cost(deal.price))}
        {deal.off > 0 && line(t("Cashback minggu ini", "Cashback this week"), `−${cost(deal.off)}`, "text-success")}
        {line(<>{t(`${nameOf(old)}: ${deal.share}% dari harga pasar ${cost(deal.market)}`, `${nameOf(old)}: ${deal.share}% of the market price, ${cost(deal.market)}`)}<span className="block text-xs text-muted">{ownBrand(d, old.model) ? t(`Merek sendiri dihargai lebih tinggi (${d.own}%, merek lain ${d.other}%)`, `Its own brand counts for more (${d.own}%, others ${d.other}%)`) : t(`Merek lain ${d.other}%, mobil ${d.name} ${d.own}%`, `Other brands ${d.other}%, a ${d.name} ${d.own}%`)}{deal.plus > 0 && t(`, promo +${deal.plus}%`, `, offer +${deal.plus}%`)}</span></>, `−${cost(deal.value - deal.extras)}`, "text-success")}
        {deal.extras > 0 && line(t("Part yang terpasang, setengah harga", "Parts on it, at half price"), `−${cost(deal.extras)}`, "text-success")}
        {line(<b>{t("Selisih yang kamu bayar", "What you still pay")}</b>, <span data-pay className="wide text-lg text-accent">{over ? "0" : cost(deal.pay)}</span>)}</dl>
      {away && <p className="mt-2 rounded-md bg-danger/10 px-2.5 py-1.5 text-sm font-semibold text-danger">{t(`Mobil ini belum bisa ditukar: ${away.toLowerCase()}.`, `This car cannot go now: ${away.toLowerCase()}.`)}</p>}
      <p className="mt-2 text-xs text-muted">{t("Mobil baru menempati tempat mobil lamamu. Catnya cat dealer, dan part di mobil lama ikut pergi.", "The new car takes the place of the old one, in the paint of the dealer. The parts on the old car go with it.")}</p>
    </>,
    drive: <>
      {list("drive-new", t("Mobil yang tersedia untuk dicoba", "Cars you can try"))}
      <h3 className="wide mt-2 text-xl leading-7 text-accent">{fresh.name}</h3><p className="text-sm">{fresh.power} HP · {fresh.top} km/h</p>
      <p className="mt-2 text-sm text-muted">{left === null ? t("Gratis dan boleh diulang sesukamu, juga untuk mobil yang belum terbuka di levelmu. Mobil dealer tidak bisa rusak.", "Free, as often as you like, also for cars above your level. The dealer's car cannot be damaged.") : t(`Gratis, ${TRIAL.perDay} kali sehari di setiap dealer bensin, juga untuk mobil yang belum terbuka di levelmu. Mobil dealer tidak bisa rusak.`, `Free, ${TRIAL.perDay} times a day at each petrol dealer, also for cars above your level. The dealer's car cannot be damaged.`)}</p>
    </>,
  }[room];
  const footer = drive || paper || room === "hrd" ? undefined : {
    cars: carsFooter,
    service: car && <><div className="mr-auto leading-5"><Price amount={bill!.total} currency="coins" className="text-xl" /><p className={clsx("text-sm font-semibold", bill!.total > state.coins ? "text-danger" : "text-muted")}>{bill!.total > state.coins ? t(`Kurang ${cost(bill!.total - state.coins)} koin`, `${cost(bill!.total - state.coins)} coins short`) : !all!.lines.length ? t("Semua bagian masih baru", "Every part is still new") : t(`${bill!.lines.length} bagian dipilih`, `${bill!.lines.length} ${bill!.lines.length === 1 ? "part" : "parts"} chosen`)}</p></div><Button disabled={!bill!.lines.length || !!stuck || bill!.total > state.coins} loading={pending === `dealer-serve-${car.id}`} onClick={serve}>{t("Servis sekarang", "Service now")}</Button></>,
    trade: <><div className="mr-auto min-w-0 leading-5"><Price amount={Math.max(0, deal.pay)} currency="coins" className="text-xl" />{(low || over || short > 0) && <p className="text-sm font-semibold text-danger">{low ? t(`Terbuka di level ${fresh.level}`, `Opens at level ${fresh.level}`) : over ? t("Nilai mobilmu sudah setara atau lebih. Pilih mobil yang lebih mahal.", "Your car is worth as much or more. Choose a dearer one.") : t(`Kurang ${cost(short)} koin`, `${cost(short)} coins short`)}</p>}</div><Button disabled={low || over || short > 0 || !!away} loading={pending === `dealer-trade-${next.model}`} onClick={swap}>{low && <Lock aria-hidden className="size-4" strokeWidth={3} />}{t("Tukar mobil", "Trade cars")}</Button></>,
    drive: <><div className="mr-auto leading-5"><p className="wide text-xl text-success">{t("Gratis", "Free")}</p>{left !== null && <p data-testid="trials" data-left={left} className={clsx("text-sm font-semibold", left ? "text-muted" : "text-danger")}>{left ? t(`Sisa ${left} kali hari ini`, `${left} left today`) : t("Jatah hari ini habis, besok bisa lagi", "None left today, come back tomorrow")}</p>}</div><Button disabled={left === 0} loading={pending === "test-drive"} onClick={async () => { if (left !== null && !(await act("testDrive", { dealer: id, model: next.model, left }, "test-drive"))) return; setTest(null); setDrive(next.model); }}>{t("Mulai test drive", "Start the test drive")}</Button></>,
  }[room];
  const driven = stock.find((o) => o.model === drive) ?? null;
  if (part && car) return <PartWindow kind={part} car={car.id} onClose={() => setPart(null)} />;
  const nav = <div ref={row} role="tablist" aria-label={title} onKeyDown={keys} className={clsx("grid grid-cols-5 gap-1 rounded-md bg-accent-soft p-1", flat ? "p-0.5" : "mb-3")}>{rooms.map(([r, a, b, Icon]) => <button key={r} type="button" role="tab" aria-selected={r === room} tabIndex={r === room ? 0 : -1} onClick={() => go(r)} className={clsx("relative flex min-h-11 short:min-h-9 items-center justify-center gap-1.5 rounded-md px-0.5 text-sm leading-4 sm:px-1 font-bold", r === room ? "bg-accent text-on-accent" : "text-accent hover:bg-surface")}><Icon className="size-5 shrink-0 max-sm:hidden short:hidden lg:short:block" />{t(a, b)}{(r === hot || (r === "hrd" && call)) && <span aria-hidden className="absolute -top-0.5 right-1 short:top-0 size-3 rounded-pill border-2 border-surface bg-danger" />}</button>)}</div>;
  return (
    <GameWindow open onOpenChange={(x) => !x && onClose()} size="xl" title={title} footer={footer} bar={flat && !driven && !paper ? nav : undefined}>
      {!driven && <><div className="short:flex short:gap-2">{top}{!paper && <div className="mb-2 flex gap-2 short:min-w-0 short:flex-[1.3]"><PromoBanner d={d} now={now} onRoom={go} className="min-w-0 flex-1" /><Button size="sm" variant="secondary" aria-label={t("Brosur harga", "Price list")} className="h-auto! shrink-0 px-2.5! max-sm:flex-col max-sm:gap-0 max-sm:text-xs" onClick={() => { setTest(null); setPaper(true); }}><BookIcon className="size-6" />{t("Brosur", "Prices")}<span className="max-sm:hidden short:hidden">{t(" harga", "")}</span></Button></div>}</div>
        {!paper && !flat && nav}</>}
      {test && room === "drive" && !driven && <section role="status" data-testid="test-result" className="anim-pop mb-3 rounded-md border-2 border-success bg-success/10 p-3"><h3 className="wide text-lg text-success">{t("Test drive selesai", "Test drive finished")}</h3><p className="text-sm">{t(`${cat.carModel(test.model).name} mencapai ${test.r.best} km/jam dan ${test.r.laps} putaran.`, `The ${cat.carModel(test.model).name} reached ${test.r.best} km/h and did ${test.r.laps} ${test.r.laps === 1 ? "lap" : "laps"}.`)}</p><div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => go("cars")}>{t("Lihat harganya", "See the price")}</Button><Button size="sm" variant="secondary" onClick={() => go("trade")}>{t("Tukar tambah", "Trade in")}</Button></div></section>}
      {paper && !driven ? <Brochure id={id} place="room" now={now} onBack={() => setPaper(false)} onPick={(m) => { onPick(m); setPaper(false); go("cars"); }} /> : room === "hrd" ? <HrdRoom key={id} brand={id} now={now} /> : room === "cars" ? cars : <div className={clsx(driven ? "short:h-full" : "grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]")}>
        <div className={clsx("min-w-0", driven && "short:h-full")}><DealerStage key={id} ref={stage} d={d} view={room === "service" ? "bay" : "lane"} bay={room === "service" ? car ?? null : null} lane={next} drive={driven} onDone={(r) => { setDrive(null); if (drive) setTest({ model: drive, r }); }} /></div>
        {!driven && <div className="min-w-0">{body}</div>}</div>}
    </GameWindow>
  );
}
