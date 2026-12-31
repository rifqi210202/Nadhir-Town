"use client";
import clsx from "clsx";
import { Check, ChevronLeft, ChevronRight, Flag, Hand, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Car3D, grey } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { useToast } from "@/components/ui/toast";
import { uid, useLang } from "@/game/i18n";
import { gallery, isGold, kindOf, MAX_UP, ownsStock, rating, started, stockModel, upgrades, upPrice, type UpId } from "@/game/nascar";
import { useGame } from "@/game/store";
import { NumberChip } from "./nascar-race";
import { paintFor } from "./nascar-hall";

const arrow = "gloss-blue on-hud absolute top-[38%] grid size-11 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110";
/** The mark of a stock car. */
export const StockBadge = ({ gold, className }: { gold?: boolean; className?: string }) => { const { t } = useLang(); return <span className={clsx("inline-flex items-center gap-1 rounded-pill border-2 border-surface px-2 text-xs leading-5 font-bold", gold ? "bg-coins text-hud" : "bg-danger text-on-danger", className)}><Flag aria-hidden className="size-3.5 fill-current" />{gold ? t("Livery juara dunia", "World champion livery") : "NASCAR"}</span>; };
export const stockName = (model: string) => stockModel(model).name;

/** Turns one stock car around. One you never had is grey, with a lock. */
export function StockStage({ model, onStep, className }: { model: string; onStep?: (d: number) => void; className?: string }) { const { state } = useGame(); return <RaceStage id="stock-stage" model={model} name={stockName(model)} has={ownsStock(state.nascar, model)} gold={isGold(model)} onStep={onStep} className={className} />; }
/** The stage under a racing car, for both careers. */
export function RaceStage({ id, model, name, has, gold, onStep, className }: { id: string; model: string; name: string; has: boolean; gold: boolean; onStep?: (d: number) => void; className?: string }) {
  const { t } = useLang();
  return <div className="min-w-0"><div data-testid={id} data-model={model} data-locked={!has || undefined} className={clsx("showroom-floor [container-type:size] relative overflow-hidden rounded-lg border-4", gold ? "border-coins" : "border-hud", className ?? "h-[min(38dvh,21rem)] md:h-[min(46dvh,25rem)] short:h-[calc(100dvh-8rem)]")}>
    <Car3D inspect faded={!has} look={{ model, paint: paintFor(model) }} name={name} />
    <p className={clsx("pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-pill px-2.5 text-sm leading-7 font-bold", has ? "bg-success text-on-success" : "bg-hud text-on-hud")}>{has ? <Check aria-hidden className="size-4" strokeWidth={3.5} /> : <Lock aria-hidden className="size-4" strokeWidth={3} />}{has ? t("Milikmu", "Yours") : t("Terkunci", "Locked")}</p>
    {onStep && <><button type="button" aria-label={t("Mobil sebelumnya", "Previous car")} onClick={() => onStep(-1)} className={clsx(arrow, "left-2")}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button><button type="button" aria-label={t("Mobil berikutnya", "Next car")} onClick={() => onStep(1)} className={clsx(arrow, "right-2 short:right-13")}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button></>}</div>
    <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:hidden"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p></div>;
}
/** How a car came to be yours, or how it can. */
export function StockFacts({ model }: { model: string }) {
  const { t } = useLang(), x = stockModel(model), k = kindOf(x.kind), gold = isGold(model);
  return <><h3 className="wide text-xl leading-6 text-accent">{x.name}</h3><p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm"><StockBadge gold={gold} />{t(...k.series)} · #{x.livery.no}</p>
    <p className="mt-2 text-sm">{gold ? t("Livery Special Juara Dunia: hitam emas, hanya untuk juara dunia. Tidak pernah dijual.", "The special World Champion livery: black and gold, only for world champions. It is never sold.") : t(...k.about)}</p>
    <p className="mt-1 text-sm font-bold">{t(...k.good)}</p></>;
}

/** The cars tab: buying them, and eight upgrades of five levels each. */
export function StockCars({ start }: { start?: string }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), n = state.nascar, [model, setModel] = useState(start ?? n.cars[n.cars.length - 1]?.model ?? gallery[0]), car = n.cars.find((c) => c.model === model), k = kindOf(stockModel(model).kind), gold = isGold(model), first = !started(n) && k.id !== "camaro", short = Math.max(0, k.price - state.coins);
  const step = (d: number) => setModel(gallery[(gallery.indexOf(model) + d + gallery.length) % gallery.length]);
  const buy = async () => { const out = await act("nascarBuy", { id: uid(), model }, `nc-${model}`); if (out) toast({ tone: "reward", title: t(`${k.name} jadi milikmu`, `${k.name} is yours`), detail: out.stored ? t("Garasimu penuh, jadi mobilnya masuk gudang.", "Your garage is full, so it went to storage.") : t("Mobilnya sudah berdiri di garasimu.", "It is standing in your garage.") }); };
  const up = (part: UpId, to: number) => act("nascarUp", { car: car!.id, part, to }, `up-${part}`);
  return (
    <div>
      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr] short:grid-cols-[1.1fr_1fr]"><StockStage model={model} onStep={step} />
        <div className="min-w-0">
          <fieldset><legend className="mb-1 text-sm font-bold">{t("Mobil NASCAR", "NASCAR cars")}</legend><div className="grid grid-cols-4 gap-1.5">{gallery.map((m) => { const has = ownsStock(n, m); return (
            <label key={m} data-stock={m} className="relative cursor-pointer overflow-hidden rounded-md border-3 border-line bg-surface p-0.5 has-checked:border-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="stock-car" aria-label={`${stockName(m)}${has ? "" : t(", terkunci", ", locked")}`} className="sr-only" checked={m === model} onChange={() => setModel(m)} /><CarSprite small model={m} paint={paintFor(m)} className={clsx("w-full", !has && grey)} />{!has && <Lock aria-hidden className="absolute top-1 right-1 size-3.5 text-muted" strokeWidth={3} />}</label>); })}</div></fieldset>
          <div className="mt-3"><StockFacts model={model} /></div>
          {!car && !gold && <div className="mt-3">{first && <p className="mb-1.5 text-sm font-semibold text-warning">{t("Beli Chevrolet Camaro ZL1 dulu. Itu mobil pertama setiap pembalap.", "Buy the Chevrolet Camaro ZL1 first. It is the first car of every driver.")}</p>}<Button confirm className="w-full" disabled={first || short > 0} loading={pending === `nc-${model}`} onClick={buy}>{short && !first ? t(`Kurang ${formatAmount(short, lang)} koin`, `${formatAmount(short, lang)} coins short`) : <>{t("Beli", "Buy")} <Price amount={k.price} currency="coins" className="text-inherit!" /></>}</Button></div>}
          {!car && gold && <p className="mt-3 rounded-md bg-warning-soft p-2 text-sm text-warning">{t("Jadi juara dunia dengan mobil ini, di tingkat apa saja, dan mobilnya langsung masuk ke garasimu.", "Win the championship in this car, at any difficulty, and it goes straight to your garage.")}</p>}
          {car && <p className="mt-3 flex items-center gap-2 rounded-md bg-accent-soft p-2 text-sm font-bold">{t("Performa mobil", "Car rating")}<span data-rating className="wide ml-auto text-2xl leading-6 text-accent tabular-nums">{rating(car)}</span><span className="text-muted">/100</span></p>}
        </div></div>
      {car && <section className="mt-4"><h3 className="wide text-lg text-accent">{t("Bengkel: 8 upgrade, masing-masing 5 tingkat", "Workshop: 8 upgrades, 5 levels each")}</h3>
        <ul className="mt-2 grid gap-2 md:grid-cols-2 short:grid-cols-2">{upgrades.map((u) => { const at = car.up[u.id] ?? 0, price = upPrice(k.id, u.id, at), miss = Math.max(0, (price ?? 0) - state.coins); return (
          <li key={u.id} data-up={u.id} data-level={at} className="flex items-center gap-2 rounded-md border-2 border-line p-2"><div className="min-w-0 grow"><p className="leading-5 font-bold">{t(...u.name)}</p><p className="text-sm leading-4.5 text-muted">{t(...u.does)}</p>
            <p className="mt-1.5 flex gap-1" role="img" aria-label={t(`Tingkat ${at} dari ${MAX_UP}`, `Level ${at} of ${MAX_UP}`)}>{Array.from({ length: MAX_UP }, (_, i) => <span key={i} className={clsx("h-2.5 w-7 rounded-pill border", i < at ? "border-success bg-success" : "border-line-input bg-surface-sunken")} />)}</p></div>
            {price === null ? <span className="shrink-0 rounded-pill bg-success px-3 text-sm leading-7 font-bold text-on-success">{t("Maksimal", "Maxed")}</span> : <Button size="sm" className="min-w-26" variant={miss ? "secondary" : "primary"} disabled={miss > 0} loading={pending === `up-${u.id}`} aria-label={t(`Upgrade ${u.name[0]} ke tingkat ${at + 1}, ${formatAmount(price, lang)} koin`, `Upgrade ${u.name[1]} to level ${at + 1}, ${formatAmount(price, lang)} coins`)} onClick={() => up(u.id, at + 1)}><Price amount={price} currency="coins" className="text-inherit!" /></Button>}</li>); })}</ul></section>}
    </div>
  );
}

/** One stock car in the car gallery. */
export function StockExhibit({ model, onPick, onBack, onArena }: { model: string; onPick: (m: string) => void; onBack: () => void; onArena: (model: string) => void }) {
  const { state } = useGame(), { t } = useLang(), at = gallery.indexOf(model), car = state.nascar.cars.find((c) => c.model === model), k = kindOf(stockModel(model).kind), gold = isGold(model);
  return <><div className="mb-2 flex items-center justify-between gap-2"><button type="button" onClick={onBack} className="gloss-plain flex h-11 items-center gap-1 rounded-md pr-3 pl-1.5 font-bold text-accent"><ChevronLeft aria-hidden className="size-6" strokeWidth={3} />{t("Semua mobil", "All cars")}</button><p className="text-sm font-bold tabular-nums">{at + 1} <span aria-hidden>/</span><span className="sr-only">{t("dari", "of")}</span> {gallery.length}</p></div>
    <div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]"><StockStage model={model} onStep={(d) => onPick(gallery[(at + d + gallery.length) % gallery.length])} className="h-[min(46dvh,22rem)] md:h-[min(50dvh,27rem)] short:h-[calc(100dvh-8.75rem)]" />
      <div className="min-w-0"><StockFacts model={model} />{car && <p className="mt-2 text-sm">{t("Performa mobil", "Car rating")}: <b>{rating(car)}/100</b></p>}
        <section className="mt-3 rounded-md border-2 border-line p-2"><h4 className="font-bold">{t("Cara mendapatkan", "How to get it")}</h4><p className="mt-1 text-sm">{gold ? t(`Juara dunia di Career Mode dengan ${k.name}, tingkat Easy, Medium, atau Hard.`, `Become world champion in Career Mode with the ${k.name}, on Easy, Medium or Hard.`) : <>{t("Arena NASCAR di Peta kunjungan", "The NASCAR arena on the map")}: <Price amount={k.price} currency="coins" className="inline-flex! align-bottom text-sm" /></>}</p>
          <Button size="sm" variant={car ? "secondary" : "primary"} className="mt-2 w-full" onClick={() => onArena(model)}>{car ? t("Lihat di garasi NASCAR", "See it in the NASCAR garage") : t("Ke Arena NASCAR", "To the NASCAR arena")}</Button></section></div></div></>;
}
/** The number of the car on its colors, with the name of the model. */
export const StockLine = ({ model }: { model: string }) => <span className="flex min-w-0 items-center gap-1.5"><NumberChip model={model} /><span className="truncate">{stockName(model)}</span></span>;
