"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Hand, Lock } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Car3D, grey, pale } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import { RarityBadge, rarityCard, RarityStars } from "@/components/ui/rarity-badge";
import { carFacts, drives, seats } from "@/game/car-facts";
import * as cat from "@/game/catalog";
import { dealerNow, isDealers } from "@/game/dealer";
import { gacha } from "@/game/gacha";
import { useLang } from "@/game/i18n";
import { JUNK, wreckLevel, yardNow } from "@/game/junkyard";
import { carSet, setCount, setsOf, setsReady } from "@/game/sets";
import { spinBoxes } from "@/game/spin";
import { useGame, useNow } from "@/game/store";
import { knownWorks, works, workTypes, type WorkType } from "@/game/works";
import { WorkPicture, workLook } from "@/components/ui/work-art";
import { FuelBadge } from "@/components/ui/angkot-art";
import type { Fuel } from "@/game/angkot";
import { busClasses, fleets, type BusClass } from "@/game/bus";
import { WorkExhibit } from "./work-exhibit";
import { SetBadge } from "./set-badge";
import { SetsTab } from "./sets-tab";
import { classNames } from "./windows";

import { brandOf, brands, evCars, evModel, evToday, shapeNames } from "@/game/ev";
import { dayOf } from "@/game/engine";
import { gasBrand, gasBrands, gasCars, gasModel, gasSeller, gasShapes, gasToday } from "@/game/ice";
import { EvBadge, GasBadge } from "./ev-dealer";
import { CHAMP, f1Gallery, ownsF1 } from "@/game/f1";
import { gallery as stocks, isGold, ownsStock } from "@/game/nascar";
import { F1Badge, F1Exhibit, f1Name } from "./f1-cars";
import { StockBadge, StockExhibit, stockName } from "./nascar-cars";
import { paintFor } from "./nascar-hall";
import { CarStage } from "@/components/ui/car-stage";
/** By category, the cheapest first: the order on the wall, and the order of the arrows. */
const wall = cat.rarities.map((r) => ({ ...r, cars: cat.allCars.filter((c) => c.rarity === r.id).sort((a, b) => a.price - b.price) })), order = wall.flatMap((r) => r.cars);
const most = { power: Math.max(...order.map((c) => c.power)), top: Math.max(...order.map((c) => c.top)), tank: Math.max(...order.map((c) => c.tank)) };
type Show = "all" | "open" | "locked";
type Sort = "all" | "car" | "gas" | "ev" | "nascar" | "f1" | WorkType;

/** S53. Every car of the game on one wall, and on the second tab the sets they belong to. A car that was never yours is locked and pale, but it can be looked at from all sides, and its card says where to get it. */
export function GalleryWindow({ onArena, onFormula, onClose, onBrand, onBusiness, onLand, onMine, onShop, onGacha, onDealer }: { /** To the NASCAR arena, at this car. */ onArena: (model: string) => void; /** To the F1 arena, at this car. */ onFormula: (model: string) => void; onBrand: (brand: string) => void; onBusiness: (type: WorkType) => void; onLand: () => void; onClose: () => void; onMine: (car: string) => void; onShop: () => void; onGacha: () => void; onDealer: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(5000), [sort, setSort] = useState<Sort>("all"), [group, setGroup] = useState<BusClass | "all">("all"), [fuel, setFuel] = useState<Fuel | "all">("all"), [work, setWork] = useState<string | null>(null), [stock, setStock] = useState<string | null>(null), [formula, setFormula] = useState<string | null>(null), [show, setShow] = useState<Show>("all"), [kind, setKind] = useState<cat.Rarity | "all">("all"), [pick, setPick] = useState<string | null>(null), last = useRef<string | null>(null), list = useRef<HTMLDivElement>(null);
  const waits = setsReady(state), [tab, setTab] = useState(waits ? "sets" : "cars"), [from, setFrom] = useState<string | null>(null);
  const known = knownWorks(state, now), isOpen = (id: string) => state.known.includes(id) || known.has(id) || ownsStock(state.nascar, id) || ownsF1(state.f1, id), raced = stocks.filter(isOpen).length, flown = f1Gallery.filter(isOpen).length, open = order.filter((c) => isOpen(c.id)).length, opened = evCars.filter((c) => state.known.includes(c.id)).length, fueled = gasCars.filter((c) => state.known.includes(c.id)).length, total = order.length + works.length + evCars.length + gasCars.length + stocks.length + f1Gallery.length, have = open + known.size + opened + fueled + raced + flown;
  const bus = (w: (typeof works)[number]) => (group === "all" || w.group === group) && (fuel === "all" || w.fuel === fuel);
  // The stars are for cars only; the vehicles of the businesses are sorted by what they do.
  const cars1 = sort === "all" || sort === "car", gas1 = (sort === "all" && kind === "all") || sort === "gas" ? gasCars : [], evs1 = (sort === "all" && kind === "all") || sort === "ev" ? evCars : [], stocks1 = (sort === "all" && kind === "all") || sort === "nascar" ? stocks.map((id) => ({ id })) : [], formulas1 = (sort === "all" && kind === "all") || sort === "f1" ? f1Gallery.map((id) => ({ id })) : [], works1 = works.filter((w) => (sort === "all" && kind === "all") || (sort === w.type && (sort !== "bus" || bus(w)))), here = [...(cars1 ? order.filter((c) => kind === "all" || c.rarity === kind) : []), ...gas1, ...evs1, ...formulas1, ...stocks1, ...works1], openHere = here.filter((c) => isOpen(c.id)).length, shown = (c: { id: string }) => show === "all" || isOpen(c.id) === (show === "open");
  // Back on the wall, the car you looked at is where you left it.
  useEffect(() => { if (pick) { last.current = pick; return; } if (last.current && !from) list.current?.querySelector<HTMLElement>(`[data-car="${last.current}"], [data-ev-car="${last.current}"], [data-gas-car="${last.current}"]`)?.focus(); }, [pick, from]);
  if (pick) return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Galeri mobil", "Car gallery")} size="xl"><Exhibit id={pick} set={from} onPick={setPick} onBack={() => setPick(null)} onSet={(id) => { last.current = null; setFrom(id); setTab("sets"); setPick(null); }} onMine={onMine} onShop={onShop} onGacha={onGacha} onDealer={onDealer} onBrand={onBrand} /></GameWindow>;
  if (stock) return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Galeri mobil", "Car gallery")} size="xl"><StockExhibit model={stock} onPick={setStock} onBack={() => setStock(null)} onArena={onArena} /></GameWindow>;
  if (formula) return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Galeri mobil", "Car gallery")} size="xl"><F1Exhibit model={formula} onPick={setFormula} onBack={() => setFormula(null)} onArena={onFormula} /></GameWindow>;
  if (work) { const row = works.filter((w) => sort === "all" || sort === "car" || (w.type === sort && (sort !== "bus" || bus(w)))), at = Math.max(0, row.findIndex((w) => w.id === work)); return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Galeri mobil", "Car gallery")} size="xl"><WorkExhibit id={work} place={[at, row.length]} onStep={(d) => setWork(row[(at + d + row.length) % row.length].id)} onBack={() => setWork(null)} back={t("Semua mobil", "All cars")} onBusiness={onBusiness} onLand={onLand} /></GameWindow>; }
  const choices: [Show, string, number][] = [["all", t("Semua", "All"), here.length], ["open", t("Terbuka", "Unlocked"), openHere], ["locked", t("Terkunci", "Locked"), here.length - openHere]];
  const cars = (
      <div ref={list}>
        <p className="mb-2">{t(`${have} dari ${total} mobil terbuka. Mobil terbuka begitu pernah jadi milikmu. Ketuk mobil untuk melihatnya dari segala arah.`, `${have} of ${total} cars unlocked. A car unlocks once it has been yours. Tap a car to see it from all sides.`)}</p>
        <fieldset className="mb-2 flex flex-wrap gap-2 max-md:flex-nowrap max-md:overflow-x-auto max-md:pb-1 max-md:[scrollbar-width:none] short:flex-nowrap short:overflow-x-auto short:pb-1 short:[scrollbar-width:none]"><legend className="mb-1 text-sm font-bold">{t("Jenis kendaraan", "Type of vehicle")}</legend>{[{ id: "all" as Sort, name: ["Semua jenis", "All types"] as const, have, of: total }, { id: "car" as Sort, name: ["Mobil pribadi", "Your own cars"] as const, have: open, of: order.length }, { id: "gas" as Sort, name: ["Mobil bensin", "Petrol cars"] as const, have: fueled, of: gasCars.length }, { id: "ev" as Sort, name: ["Mobil listrik", "Electric cars"] as const, have: opened, of: evCars.length }, { id: "f1" as Sort, name: ["Formula 1", "Formula 1"] as const, have: flown, of: f1Gallery.length }, { id: "nascar" as Sort, name: ["NASCAR", "NASCAR"] as const, have: raced, of: stocks.length }, ...workTypes.map((x) => { const l = works.filter((w) => w.type === x.id); return { id: x.id as Sort, name: x.name, have: l.filter((w) => known.has(w.id)).length, of: l.length }; })].map((x) => (
          <label key={x.id} className="relative flex min-h-11 shrink-0 whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-pill border-2 border-line-input bg-surface px-3 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="gallery-sort" className="sr-only" checked={sort === x.id} onChange={() => { setSort(x.id); setKind("all"); }} />{t(...x.name)} <span className="text-xs tabular-nums">{x.have}/{x.of}</span></label>))}</fieldset>
        {sort === "bus" && <fieldset className="mb-2 flex flex-wrap gap-2 max-md:flex-nowrap max-md:overflow-x-auto max-md:pb-1 max-md:[scrollbar-width:none] short:flex-nowrap short:overflow-x-auto short:pb-1 short:[scrollbar-width:none]"><legend className="mb-1 text-sm font-bold">{t("Armada", "Fleet")}</legend>{[{ id: "all" as Fuel | "all", name: ["Bensin dan listrik", "Gasoline and electric"] as readonly [string, string] }, ...fleets.map((f) => ({ id: f.id as Fuel | "all", name: f.name }))].map((x) => { const l = works.filter((w) => w.type === "bus" && (x.id === "all" || w.fuel === x.id)); return (
          <label key={x.id} className="relative flex min-h-11 shrink-0 whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-md border-2 border-line-input bg-surface px-3 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="gallery-fleet" className="sr-only" checked={fuel === x.id} onChange={() => setFuel(x.id)} />{t(...x.name)} <span className="text-xs tabular-nums">{l.filter((w) => known.has(w.id)).length}/{l.length}</span></label>); })}</fieldset>}
        {sort === "bus" && <fieldset className="mb-2 flex flex-wrap gap-2 max-md:flex-nowrap max-md:overflow-x-auto max-md:pb-1 max-md:[scrollbar-width:none] short:flex-nowrap short:overflow-x-auto short:pb-1 short:[scrollbar-width:none]"><legend className="mb-1 text-sm font-bold">{t("Kelas bus", "Class of coach")}</legend>{[{ id: "all" as BusClass | "all", name: t("Semua bus", "All coaches") }, ...busClasses].map((x) => { const l = works.filter((w) => w.type === "bus" && (x.id === "all" || w.group === x.id) && (fuel === "all" || w.fuel === fuel)); return (
          <label key={x.id} className="relative flex min-h-11 shrink-0 whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-md border-2 border-line-input bg-surface px-3 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="gallery-bus" className="sr-only" checked={group === x.id} onChange={() => setGroup(x.id)} />{x.name} <span className="text-xs tabular-nums">{l.filter((w) => known.has(w.id)).length}/{l.length}</span></label>); })}</fieldset>}
        {cars1 && <fieldset className="mb-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6"><legend className="sr-only">{t("Kategori", "Category")}</legend>{[null, ...wall].map((r) => (
          <label key={r?.id ?? "all"} className={clsx("flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-md border-2 bg-surface px-1 text-center text-sm leading-4 font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent", r ? [rarityCard[r.id].edge, rarityCard[r.id].chip] : "border-hud has-checked:bg-hud has-checked:text-on-hud")}>
            <input type="radio" name="gallery-kind" className="sr-only" checked={kind === (r?.id ?? "all")} onChange={() => setKind(r?.id ?? "all")} />{r ? <RarityStars rarity={r.id} className={clsx("mb-0.5", kind !== r.id && rarityCard[r.id].ink)} /> : null}<span>{r ? t(...r.name) : t("Semua kategori", "All categories")}</span>{r && <span className="text-xs tabular-nums"><span className="sr-only">, </span>{r.cars.filter((c) => isOpen(c.id)).length}/{r.cars.length}<span className="sr-only"> {t("terbuka", "unlocked")}</span></span>}</label>))}</fieldset>}
        <fieldset className="mb-3 flex flex-wrap gap-2"><legend className="sr-only">{t("Tampilkan", "Show")}</legend>{choices.map(([id, name, n]) => (
          <label key={id} className="flex h-11 cursor-pointer items-center rounded-pill border-2 border-line-input bg-surface px-3 text-sm sm:px-4 font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="gallery-show" className="sr-only" checked={show === id} onChange={() => setShow(id)} />{name} ({n})</label>))}</fieldset>
        {wall.map((r) => { const cars = cars1 && (kind === "all" || kind === r.id) ? r.cars.filter(shown) : [], look = rarityCard[r.id]; if (!cars.length) return null; return (
          <section key={r.id} aria-label={t(...r.name)} className={clsx("mb-3 rounded-md border-3 bg-surface-sunken p-2", look.edge)}>
            <p className="mb-2 flex items-center justify-between"><RarityBadge rarity={r.id} className="px-3! text-base! leading-7!" /><b className="text-sm tabular-nums">{r.cars.filter((c) => isOpen(c.id)).length}/{r.cars.length}</b></p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,45%),1fr))] gap-2">{cars.map((c) => { const has = isOpen(c.id); return (
              <li key={c.id}><button type="button" data-car={c.id} onClick={() => { setFrom(null); setPick(c.id); }} className={clsx("relative flex h-full w-full flex-col items-center overflow-hidden rounded-md border-3 bg-surface pb-2 text-center hover:brightness-105", look.edge, has ? "shadow-card" : "border-dashed")}>
                <span aria-hidden className={clsx("mb-1.5 flex w-full justify-center bg-linear-to-b", look.glow)}><CarSprite model={c.id} paint={c.paint} className={clsx("w-full max-w-40", !has && grey)} /></span>
                {!has && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-pill bg-hud text-on-hud"><Lock className="size-4" strokeWidth={3} /></span>}
                <RarityStars rarity={r.id} className={clsx("mb-1", look.ink)} /><span className={clsx("px-1.5 text-sm leading-4 font-bold", !has && "text-muted")}>{c.name}</span><span className="text-xs text-muted">{c.year}{!has && <span className="sr-only">, {t("terkunci", "locked")}</span>}</span></button></li>); })}</ul>
          </section>); })}
        {gas1.length > 0 && gasBrands.map((b) => { const all = gasCars.filter((c) => gasSeller(c.id) === b.id), list = all.filter(shown); return list.length > 0 && (
          <section key={b.id} data-brand={b.id} aria-label={t(`Bensin ${b.name}`, `Petrol ${b.name}`)} className="mb-3 rounded-md border-3 bg-surface-sunken p-2" style={{ borderColor: b.color }}>
            <p className="mb-2 flex items-center justify-between"><span className="flex items-center gap-1.5"><b className="text-base">{b.name}</b><GasBadge /></span><b className="text-sm tabular-nums">{all.filter((c) => isOpen(c.id)).length}/{all.length}</b></p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,45%),1fr))] gap-2">{list.map((c) => { const has = isOpen(c.id); return (
              <li key={c.id}><button type="button" data-gas-car={c.id} onClick={() => { setFrom(null); setPick(c.id); }} className={clsx("relative flex h-full w-full flex-col items-center overflow-hidden rounded-md border-3 bg-surface pb-2 text-center hover:brightness-105", has ? "border-accent shadow-card" : "border-dashed border-line-input")}>
                <CarStage model={c.id} paint={c.paint} className={clsx("mb-1.5 w-full", !has && grey)} />
                {!has && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-pill bg-hud text-on-hud"><Lock className="size-4" strokeWidth={3} /></span>}
                <span className={clsx("px-1.5 text-sm leading-4 font-bold", !has && "text-muted")}>{c.name}</span><span className="text-xs text-muted">{t(...gasShapes[c.shape])}{!has && <span className="sr-only">, {t("terkunci", "locked")}</span>}</span></button></li>); })}</ul>
          </section>); })}
        {evs1.length > 0 && brands.map((b) => { const all = evCars.filter((c) => c.brand === b.id), list = all.filter(shown); return list.length > 0 && (
          <section key={b.id} data-brand={b.id} aria-label={`EV ${b.name}`} className="mb-3 rounded-md border-3 bg-surface-sunken p-2" style={{ borderColor: b.color }}>
            <p className="mb-2 flex items-center justify-between"><span className="flex items-center gap-1.5"><b className="text-base">{b.name}</b><EvBadge /></span><b className="text-sm tabular-nums">{all.filter((c) => isOpen(c.id)).length}/{all.length}</b></p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,45%),1fr))] gap-2">{list.map((c) => { const has = isOpen(c.id); return (
              <li key={c.id}><button type="button" data-ev-car={c.id} onClick={() => { setFrom(null); setPick(c.id); }} className={clsx("relative flex h-full w-full flex-col items-center overflow-hidden rounded-md border-3 bg-surface pb-2 text-center hover:brightness-105", has ? "border-accent shadow-card" : "border-dashed border-line-input")}>
                <CarStage model={c.id} paint={c.paint} className={clsx("mb-1.5 w-full", !has && grey)} />
                {!has && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-pill bg-hud text-on-hud"><Lock className="size-4" strokeWidth={3} /></span>}
                <span className={clsx("px-1.5 text-sm leading-4 font-bold", !has && "text-muted")}>{c.name}</span><span className="text-xs text-muted">{t(...shapeNames[c.shape])}{!has && <span className="sr-only">, {t("terkunci", "locked")}</span>}</span></button></li>); })}</ul>
          </section>); })}
        {formulas1.some(shown) && <section data-type="f1" aria-label="Formula 1" className="mb-3 rounded-md border-3 border-danger bg-surface-sunken p-2"><p className="mb-2 flex items-center justify-between"><F1Badge /><b className="text-sm tabular-nums">{flown}/{f1Gallery.length}</b></p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,45%),1fr))] gap-2">{formulas1.filter(shown).map(({ id }) => { const has = isOpen(id); return (
            <li key={id}><button type="button" data-f1-car={id} onClick={() => setFormula(id)} className={clsx("relative flex h-full w-full flex-col items-center overflow-hidden rounded-md border-3 bg-surface pb-2 text-center hover:brightness-105", id === CHAMP ? "border-coins" : "border-danger", has ? "shadow-card" : "border-dashed")}>
              <span aria-hidden className="mb-1.5 flex w-full justify-center bg-linear-to-b from-accent-soft to-surface"><CarSprite model={id} paint={paintFor(id)} className={clsx("w-full max-w-40", !has && grey)} /></span>
              {!has && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-pill bg-hud text-on-hud"><Lock className="size-4" strokeWidth={3} /></span>}
              <span className={clsx("px-1.5 text-sm leading-4 font-bold", !has && "text-muted")}>{f1Name(id)}</span><span className="text-xs text-muted">{id === CHAMP ? t("Eksklusif juara dunia", "World champion only") : "Formula 1"}{!has && <span className="sr-only">, {t("terkunci", "locked")}</span>}</span></button></li>); })}</ul></section>}
        {stocks1.some(shown) && <section data-type="nascar" aria-label="NASCAR" className="mb-3 rounded-md border-3 border-danger bg-surface-sunken p-2"><p className="mb-2 flex items-center justify-between"><StockBadge /><b className="text-sm tabular-nums">{raced}/{stocks.length}</b></p>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,45%),1fr))] gap-2">{stocks1.filter(shown).map(({ id }) => { const has = isOpen(id); return (
            <li key={id}><button type="button" data-stock-car={id} onClick={() => setStock(id)} className={clsx("relative flex h-full w-full flex-col items-center overflow-hidden rounded-md border-3 bg-surface pb-2 text-center hover:brightness-105", isGold(id) ? "border-coins" : "border-danger", has ? "shadow-card" : "border-dashed")}>
              <span aria-hidden className="mb-1.5 flex w-full justify-center bg-linear-to-b from-accent-soft to-surface"><CarSprite model={id} paint={paintFor(id)} className={clsx("w-full max-w-40", !has && grey)} /></span>
              {!has && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-pill bg-hud text-on-hud"><Lock className="size-4" strokeWidth={3} /></span>}
              <span className={clsx("px-1.5 text-sm leading-4 font-bold", !has && "text-muted")}>{stockName(id)}</span><span className="text-xs text-muted">{isGold(id) ? t("Livery juara dunia", "World champion livery") : "NASCAR"}{!has && <span className="sr-only">, {t("terkunci", "locked")}</span>}</span></button></li>); })}</ul></section>}
        {workTypes.flatMap((x) => (x.id === "bus" ? busClasses.map((c) => ({ ...x, key: `bus-${c.id}`, group: c.id as BusClass | undefined, name: [`Bus: ${c.name}`, `Coaches: ${c.name}`] as const })) : [{ ...x, key: x.id as string, group: undefined as BusClass | undefined }])).map((x) => { const mine = (w: (typeof works)[number]) => w.type === x.id && w.group === x.group && (w.type !== "bus" || fuel === "all" || w.fuel === fuel), all = works.filter(mine), list = works1.filter((w) => mine(w) && shown(w)); return list.length > 0 && (
          <section key={x.key} data-type={x.id} data-group={x.group} aria-label={t(...x.name)} className="mb-3 rounded-md border-3 border-accent bg-surface-sunken p-2">
            <p className="mb-2 flex items-center justify-between"><span className="rounded-pill bg-accent px-3 text-base leading-7 font-bold text-on-accent">{t(...x.name)}</span><b className="text-sm tabular-nums">{all.filter((w) => known.has(w.id)).length}/{all.length}</b></p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,45%),1fr))] gap-2">{list.map((w) => { const has = known.has(w.id); return (
              <li key={w.id}><button type="button" data-work={w.id} onClick={() => setWork(w.id)} className={clsx("relative flex h-full w-full flex-col items-center overflow-hidden rounded-md border-3 border-accent bg-surface pb-2 text-center hover:brightness-105", has ? "shadow-card" : "border-dashed")}>
                <span aria-hidden className="mb-1.5 flex w-full grow items-end justify-center bg-linear-to-b from-accent-soft to-surface"><WorkPicture {...workLook(w, w.type === "truck" ? "goods" : undefined)} className={clsx("w-full max-w-40", !has && grey)} /></span>
                {!has && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-pill bg-hud text-on-hud"><Lock className="size-4" strokeWidth={3} /></span>}
                {w.fuel && <FuelBadge fuel={w.fuel} className="absolute top-1.5 left-1.5" />}
                <span className={clsx("px-1.5 text-sm leading-4 font-bold", !has && "text-muted")}>{t(...w.name)}</span><span className="text-xs text-muted">{t(...x.business)}{!has && <span className="sr-only">, {t("terkunci", "locked")}</span>}</span></button></li>); })}</ul>
          </section>); })}
        {!here.some(shown) && <p className="py-8 text-center text-muted">{show === "open" ? t("Belum ada mobil yang terbuka di sini.", "No car is unlocked here yet.") : t("Semua mobil di sini sudah terbuka. Hebat!", "Every car here is unlocked. Well done!")}</p>}
      </div>
  );
  return <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Galeri mobil", "Car gallery")} size="xl" defaultTab={tab} onTab={(x) => { setTab(x); setFrom(null); last.current = null; }} tabs={[{ value: "cars", label: t("Semua mobil", "All cars"), content: cars }, { value: "sets", label: waits ? t(`Hadiah koleksi (${waits} siap)`, `Set rewards (${waits} ready)`) : t("Hadiah koleksi", "Set rewards"), content: <SetsTab last={from ? { set: from, car: last.current } : null} onLook={(set, car) => { setFrom(set); setPick(car); }} /> }]} />;
}

/** One car: the stage to turn it on, and everything there is to know. */
function Exhibit({ onBrand, id, set, onPick, onBack, onSet, onMine, onShop, onGacha, onDealer }: { onBrand: (brand: string) => void; id: string; /** Opened from this set: the arrows stay inside it. */ set: string | null; onSet: (id: string) => void; onPick: (id: string) => void; onBack: () => void; onMine: (car: string) => void; onShop: () => void; onGacha: () => void; onDealer: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), m = cat.carModel(id), facts = carFacts[id], electric = evModel(id), petrol = gasModel(id), seller = gasSeller(id), row: cat.CarModel[] = electric ? evCars : petrol ? gasCars : set ? carSet(set).cars : order, at = row.findIndex((c) => c.id === id), own = state.cars.filter((c) => c.model === id), open = state.known.includes(id);
  const go = (d: number) => onPick(row[(at + d + row.length) % row.length].id), sold = cat.cars.some((c) => c.id === id), chance = gacha.cars[id], boxes = spinBoxes.filter((b) => id in b.cars);
  // The window keeps its scroll, so a new car starts at the top.
  const top = useRef<HTMLDivElement>(null); useEffect(() => { const room = top.current?.closest("[role=group]"); if (room) room.scrollTop = 0; }, [id]);
  const status = own.length ? t(`Punya ${own.length}`, `${own.length} owned`) : open ? t("Pernah jadi milikmu", "Once yours") : t("Terkunci", "Locked");
  const bar = (name: string, value: number, max: number, unit = "") => <div><dt className="flex justify-between text-sm"><span>{name}</span><b className="tabular-nums" aria-hidden>{value}{unit}</b></dt><dd className="h-3 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><span className="sr-only">{value}{unit}</span><span aria-hidden className="block h-full rounded-pill bg-linear-to-b from-sky to-accent" style={{ width: `${(value / max) * 100}%` }} /></dd></div>;
  const cell = (name: string, value: ReactNode) => <div className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{name}</dt><dd className="text-sm leading-4.5 font-bold">{value}</dd></div>;
  const arrow = "gloss-blue on-hud absolute top-[38%] grid size-11 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110";
  return (
    <>
      <div ref={top} className="mb-2 flex items-center justify-between gap-2"><button type="button" onClick={onBack} className="gloss-plain flex h-11 items-center gap-1 rounded-md pr-3 pl-1.5 font-bold text-accent"><ChevronLeft aria-hidden className="size-6" strokeWidth={3} />{set ? t("Hadiah koleksi", "Set rewards") : t("Semua mobil", "All cars")}</button><p className="text-sm font-bold tabular-nums">{at + 1} <span aria-hidden>/</span><span className="sr-only">{t("dari", "of")}</span> {row.length}</p></div>
      <div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 md:sticky md:top-0 md:self-start short:sticky short:top-0 short:self-start">
          <div data-testid="exhibit" data-locked={!open || undefined} className={clsx("showroom-floor [container-type:size] relative h-[min(46dvh,22rem)] overflow-hidden rounded-lg border-4 md:h-[min(50dvh,27rem)] short:h-[calc(100dvh-8.75rem)]", rarityCard[m.rarity].edge)}>
            <Car3D inspect faded={!open} look={{ model: id, paint: m.paint }} name={m.name} />
            <p className={clsx("pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-pill px-2.5 text-sm leading-7 font-bold", open ? "bg-success text-on-success" : "bg-hud text-on-hud")}>{open ? <Check aria-hidden className="size-4" strokeWidth={3.5} /> : <Lock aria-hidden className="size-4" strokeWidth={3} />}{status}</p>
            <button type="button" aria-label={t("Mobil sebelumnya", "Previous car")} onClick={() => go(-1)} className={clsx(arrow, "left-2")}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button>
            <button type="button" aria-label={t("Mobil berikutnya", "Next car")} onClick={() => go(1)} className={clsx(arrow, "right-2 short:right-13")}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button>
          </div>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:hidden"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p>
        </div>
        <div className="min-w-0">
          <h3 className="wide text-xl leading-6 text-accent">{m.name}</h3>
          <p className="mt-2 mb-2 flex flex-wrap items-center gap-x-2 gap-y-1"><RarityBadge rarity={m.rarity} />{electric ? <EvBadge /> : petrol && <GasBadge />}<span className="text-sm">{m.year} · {t(...classNames[m.class])} · {t(`Kelas ${cat.gradeOf(m.power)}`, `Class ${cat.gradeOf(m.power)}`)}</span></p>
          <dl className="grid gap-1.5">{bar(t("Tenaga", "Power"), m.power, most.power, " HP")}{bar(t("Kecepatan tertinggi", "Top speed"), m.top, most.top, " km/h")}{bar(electric ? t("Baterai", "Battery") : t("Isi tangki", "Tank"), m.tank, most.tank)}</dl>
          <section className="mt-3 rounded-md border-2 border-line p-2"><h4 className="font-bold">{t("Cara mendapatkan", "How to get it")}</h4>
            <ul className="mt-1 list-disc pl-5 text-sm">
              {sold && <li>{t("Toko mobil", "Car shop")}: <Price amount={m.price} currency="coins" className="inline-flex! align-bottom text-sm" />{state.level < m.level && `, ${t(`mulai level ${m.level}`, `from level ${m.level}`)}`}</li>}
              {sold && <li>{t("Tempat rongsokan", "Junkyard")}: {t(`sekitar ${JUNK.share * 100}% dari harga toko, lalu diperbaiki sendiri, mulai level ${wreckLevel(id)}`, `about ${JUNK.share * 100}% of the shop price, and you restore it yourself, from level ${wreckLevel(id)}`)}{yardNow(state, Date.now()).wrecks.some((w) => w.model === id && !w.sold) && <b> {t("(sekarang ada)", "(it is there now)")}</b>}</li>}
              {isDealers(id) && <li>{t("Dealer Ferrari", "Ferrari dealer")}: <Price amount={m.price} currency="coins" className="inline-flex! align-bottom text-sm" />, {t(`mulai level ${m.level}, pada minggu mobil ini dipajang`, `from level ${m.level}, in a week when it is on show`)}{dealerNow(Date.now()).offers.some((o) => o.model === id) && <b> {t("(minggu ini ada)", "(it is this week)")}</b>}</li>}
              {electric && <li>Dealer {brandOf(electric.brand).name}, {t("Distrik EV di peta", "EV District on the map")}: <Price amount={m.price} currency="coins" className="inline-flex! align-bottom text-sm" />, {t(`mulai level ${m.level}, pada hari mobil ini dipajang`, `from level ${m.level}, on a day when it is on show`)}{evToday(electric.brand, dayOf(Date.now())).includes(id) && <b> {t("(hari ini ada)", "(it is there today)")}</b>}</li>}
              {seller && <li>Dealer {gasBrand(seller).name}, {t("Distrik Bensin di peta", "Petrol District on the map")}: <Price amount={m.price} currency="coins" className="inline-flex! align-bottom text-sm" />, {t(`mulai level ${m.level}, pada hari mobil ini dipajang`, `from level ${m.level}, on a day when it is on show`)}{gasToday(seller, dayOf(Date.now())).includes(id) && <b> {t("(hari ini ada)", "(it is there today)")}</b>}</li>}
              {petrol && <li>{t("Pasar mobil, tab Mobil Bensin, dengan harga pasar", "Car market, tab Petrol cars, at the market price")}</li>}
              {electric && <li>{t("Pasar mobil, tab Mobil Listrik, dengan harga pasar", "Car market, tab Electric cars, at the market price")}</li>}
              {chance !== undefined && <li>Gacha {t(...gacha.name)}: {t(`peluang ${formatPercent(chance, lang)}`, `${formatPercent(chance, lang)} chance`)}</li>}
              {boxes.map((b) => <li key={b.id}>Mystery Box {t(...b.name)}: {t(`peluang ${formatPercent(b.cars[id], lang)}`, `${formatPercent(b.cars[id], lang)} chance`)}</li>)}
            </ul>
            {own.length ? <Button size="sm" variant="secondary" className="mt-2 w-full" onClick={() => onMine(own[0].id)}>{t("Lihat mobilku", "See my car")}</Button> : electric ? <Button size="sm" className="mt-2 w-full" onClick={() => onBrand(electric.brand)}>{t(`Ke dealer ${brandOf(electric.brand).name}`, `To the ${brandOf(electric.brand).name} dealer`)}</Button> : sold ? <Button size="sm" className="mt-2 w-full" onClick={onShop}>{t("Ke toko mobil", "To the car shop")}</Button> : isDealers(id) ? <Button size="sm" className="mt-2 w-full" onClick={onDealer}>{t("Ke dealer Ferrari", "To the Ferrari dealer")}</Button> : <Button size="sm" className="mt-2 w-full" onClick={onGacha}>{t("Ke gacha", "To the gacha")}</Button>}
          </section>
          {setsOf(id).length > 0 && <section className="mt-3"><h4 className="font-bold">{t("Termasuk koleksi", "Part of these sets")}</h4><ul className="mt-1 flex flex-wrap gap-1.5">{setsOf(id).map((x) => <li key={x.id}><button type="button" onClick={() => onSet(x.id)} className="gloss-plain flex h-11 items-center gap-1.5 rounded-pill pr-3 pl-1 text-sm font-bold text-accent hover:brightness-97"><SetBadge id={x.id} className="size-8" />{t(...x.name)} <span className="tabular-nums">{setCount(state, x)}/{x.cars.length}</span></button></li>)}</ul></section>}
          <section className="mt-3"><h4 className="font-bold">{t("Mobil aslinya", "The real car")}</h4><p className="mt-0.5 leading-5">{t(...facts.story)}</p>
            <dl className="mt-2 grid gap-1.5">{cell(t("Asal merek", "Brand from"), t(...facts.from))}{cell(t("Mesin", "Engine"), `${t(...facts.engine)}, ${t(...seats[facts.sits])}`)}{cell(t("Penggerak", "Driven by"), t(...drives[facts.drive]))}</dl>
            <p className="mt-2 text-xs text-muted">{t("Tenaga, kelas, dan isi tangki atau baterai hanya angka permainan, bukan milik mobil aslinya.", "Power, class and tank or battery are numbers of the game, not of the real car.")}</p></section>
        </div>
      </div>
    </>
  );
}
const formatPercent = (v: number, lang: "id" | "en") => `${v.toLocaleString(lang === "id" ? "id-ID" : "en-US")}%`;
