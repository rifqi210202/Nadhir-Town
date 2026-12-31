"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Hand, Lock } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays } from "@/components/ui/format";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { useToast } from "@/components/ui/toast";
import { carFacts, drives, seats } from "@/game/car-facts";
import { askOf } from "@/game/bag";
import * as cat from "@/game/catalog";
import { dealerOf, FERRARI } from "@/game/dealership";
import { host, type dealerNow, type Offer } from "@/game/dealer";
import { uid, useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { AskPrice } from "./brochure";
import { DealerHub, PromoBanner, type Room } from "./dealer-hub";
import { classNames } from "./windows";

type Week = ReturnType<typeof dealerNow>;
/** Without the brand, for under a small picture. Every car here has the same one. */
export const shortName = (model: string) => cat.carModel(model).name.replace("Ferrari ", "").replace("365 GTB/4 ", "");

/** The salesman and the five cars of this week, under the showroom. */
export function DealerPanel({ week, now, className, onCar, onRoom }: { week: Week; now: number; className: string; onRoom: (r: Room) => void; onCar: (model: string) => void }) {
  const { state } = useGame(), { lang, t } = useLang();
  return (
    <section aria-label={t("Dealer Ferrari", "Ferrari dealer")} className={className}>
      <div className="flex items-center gap-3"><Avatar look={host} crop="face" className="size-13 shrink-0 rounded-pill bg-sky short:size-10" />
        <div className="min-w-0 grow leading-5"><p className="font-bold">{t("Mobil minggu ini", "The cars of this week")}</p><p className="text-sm max-md:hidden short:hidden">{t("Silakan lihat-lihat. Ketuk mobil yang kamu suka.", "Have a look around. Tap a car you like.")}</p>
          <p className="text-sm text-muted">{t(`Susunan baru dalam ${formatDays((week.ends - now) / 1000, lang)}.`, `New cars in ${formatDays((week.ends - now) / 1000, lang)}.`)}</p></div></div>
      <ul className="mt-2 grid grid-cols-5 gap-1 short:mt-1">{week.offers.map((o) => { const m = cat.carModel(o.model), low = state.level < m.level, own = state.cars.some((c) => c.model === o.model); return (
        <li key={o.model}><button type="button" onClick={() => onCar(o.model)} aria-label={`${m.name}, ${t(...o.coat)}, ${low ? t(`mulai level ${m.level}`, `from level ${m.level}`) : t(`${formatAmount(askOf(state, FERRARI, o.model, now).price, lang)} koin`, `${formatAmount(askOf(state, FERRARI, o.model, now).price, lang)} coins`)}${own ? t(", sudah punya", ", you own one") : ""}`}
          className="relative flex h-full w-full flex-col items-center rounded-md border-2 border-line bg-surface-sunken px-0.5 pb-1 hover:border-accent">
          <CarSprite small model={o.model} paint={o.paint} rim={o.rim} className="w-full max-w-24 short:max-w-13" />
          {own && <span aria-hidden className="absolute top-0.5 right-0.5 grid size-5 place-items-center rounded-pill bg-success text-on-success"><Check className="size-3.5" strokeWidth={4} /></span>}
          <span className="text-[0.7rem] leading-4 font-bold tracking-tight whitespace-nowrap md:text-xs md:tracking-normal">{shortName(o.model)}</span>
          {low ? <span className="flex items-center gap-0.5 text-xs leading-4 text-muted"><Lock aria-hidden className="size-3" strokeWidth={3} />Lv {m.level}</span> : <Price amount={askOf(state, FERRARI, o.model, now).price} currency="coins" className="text-xs max-md:[&_svg]:hidden short:[&_svg]:hidden [&_svg]:size-3.5" />}</button></li>); })}</ul>
      <div className="mt-2 grid grid-cols-3 gap-1.5 short:mt-1">{([["service", "Servis", "Service"], ["trade", "Tukar tambah", "Trade-in"], ["drive", "Test drive", "Test drive"]] as const).map(([r, a, b]) => <Button key={r} size="sm" variant="secondary" className="px-1!" onClick={() => onRoom(r)}>{t(a, b)}</Button>)}</div>
      <PromoBanner d={dealerOf(FERRARI)} now={now} onRoom={onRoom} className="mt-2 short:hidden" />
    </section>
  );
}

/** One car of the dealer: turn it round, read about it, buy it as it stands there. */
export function DealerCar({ week, offer: o, room, onRoom, onPick, onClose }: { week: Week; offer: Offer; room: Room; onRoom: (r: Room) => void; onPick: (model: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), m = cat.carModel(o.model), facts = carFacts[o.model], own = state.cars.filter((c) => c.model === o.model).length, low = state.level < m.level, ask = askOf(state, FERRARI, o.model, useNow(60_000)), short = Math.max(0, ask.price - state.coins);
  const go = (d: number) => { const all = week.offers, at = all.findIndex((x) => x.model === o.model); onPick(all[(at + d + all.length) % all.length].model); };
  const buy = async () => {
    const out = await act("dealerBuy", { id: uid(), model: o.model, paint: o.paint, price: ask.price }, `dealer-${o.model}`); if (!out) return;
    toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: out.stored ? t("Garasimu penuh, jadi mobilnya masuk gudang.", "Your garage is full, so it went to storage.") : t("Mobilnya sudah menunggu di garasimu.", "It is waiting in your garage.") });
  };
  const cell = (name: string, value: string) => <div className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{name}</dt><dd className="text-sm leading-4.5 font-bold">{value}</dd></div>, arrow = "gloss-blue on-hud absolute top-[38%] grid size-11 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110";
  return (
    <DealerHub id={FERRARI} title={t("Dealer Ferrari", "Ferrari dealer")} room={room} onRoom={onRoom} pick={o.model} onPick={onPick} onClose={onClose} carsFooter={<>
      <div className="mr-auto min-w-0 leading-5"><AskPrice ask={ask} base={m.price} />{(low || short > 0) && <p className="text-sm font-semibold text-danger">{low ? t(`Terbuka di level ${m.level}`, `Opens at level ${m.level}`) : t(`Kurang ${formatAmount(short, lang)} koin`, `${formatAmount(short, lang)} coins short`)}</p>}</div>
      <Button disabled={low || short > 0} loading={pending === `dealer-${o.model}`} onClick={buy}>{low && <Lock aria-hidden className="size-4" strokeWidth={3} />}{t("Beli mobil", "Buy this car")}</Button></>}
      cars={<div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0"><div data-testid="dealer-stage" className="showroom-floor [container-type:size] relative h-[min(38dvh,20rem)] overflow-hidden rounded-lg border-4 border-hud md:h-[min(46dvh,25rem)] short:h-[calc(100dvh-10.5rem)]">
          <Car3D inspect look={{ model: o.model, paint: o.paint, rim: o.rim }} name={m.name} />
          {own > 0 && <p className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-pill bg-success px-2.5 text-sm leading-7 font-bold text-on-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t(`Punya ${own}`, `${own} owned`)}</p>}
          <button type="button" aria-label={t("Mobil sebelumnya", "Previous car")} onClick={() => go(-1)} className={clsx(arrow, "left-2")}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button>
          <button type="button" aria-label={t("Mobil berikutnya", "Next car")} onClick={() => go(1)} className={clsx(arrow, "right-2 short:right-13")}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button></div>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:hidden"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p></div>
        <div className="min-w-0">
          <h3 className="wide text-xl leading-7 text-accent">{m.name}</h3>
          <p className="mt-2 mb-2 flex flex-wrap items-center gap-x-2 gap-y-1"><RarityBadge rarity={m.rarity} /><span className="text-sm">{m.year} · {t(...classNames[m.class])} · {t(`Kelas ${cat.gradeOf(m.power)}`, `Class ${cat.gradeOf(m.power)}`)}</span></p>
          <p className="mb-2 flex items-center gap-2 rounded-md border-2 border-line px-2 py-1.5 leading-5"><span aria-hidden className="size-7 shrink-0 rounded-pill border-2 border-line-input" style={{ background: `linear-gradient(145deg, color-mix(in srgb, ${o.paint} 65%, white), ${o.paint} 55%)` }} /><span><span className="block text-sm text-muted">{t("Varian minggu ini", "The variant of this week")}</span><b>{t(...o.coat)}{o.rim && t(`, bonus pelek ${cat.rim(o.rim).name[0]}`, `, with ${cat.rim(o.rim).name[1]} rims for free`)}</b></span></p>
          <dl className="grid grid-cols-3 gap-1.5">{cell(t("Tenaga", "Power"), `${m.power} HP`)}{cell(t("Puncak", "Top speed"), `${m.top} km/h`)}{cell(t("Isi tangki", "Tank"), String(m.tank))}</dl>
          <p className="mt-2 leading-5">{t(...facts.story)}</p>
          <dl className="mt-2 grid gap-1.5">{cell(t("Mesin aslinya", "The real engine"), `${t(...facts.engine)}, ${t(...seats[facts.sits])}`)}{cell(t("Penggerak", "Driven by"), t(...drives[facts.drive]))}</dl></div>
      </div>} />
  );
}
