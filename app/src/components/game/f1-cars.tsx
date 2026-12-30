"use client";
import clsx from "clsx";
import { ChevronLeft, Crown, Lock, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { grey } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { useToast } from "@/components/ui/toast";
import { CHAMP, F1_MAX, f1Cars, f1Gallery, f1Kind, f1Model, f1Rating, f1Spec, f1Upgrades, f1UpPrice, ownsF1, type F1Kind, type F1UpId, type OwnF1 } from "@/game/f1";
import { uid, useLang, type Text } from "@/game/i18n";
import { useGame } from "@/game/store";
import { RaceStage } from "./nascar-cars";
import { paintFor } from "./nascar-hall";
import { NumberChip } from "./nascar-race";

export const f1Name = (model: string) => f1Model(model).name;
/** The mark of a formula car. */
export const F1Badge = ({ champ, className }: { champ?: boolean; className?: string }) => { const { t } = useLang(); return <span className={clsx("inline-flex items-center gap-1 rounded-pill border-2 border-surface px-2 text-xs leading-5 font-bold", champ ? "bg-coins text-hud" : "bg-danger text-on-danger", className)}>{champ ? <Crown aria-hidden className="size-3.5 fill-current" /> : <Zap aria-hidden className="size-3.5 fill-current" />}{champ ? t("Eksklusif juara dunia", "World champion only") : "Formula 1"}</span>; };
/** Turns one formula car around. One you never had is grey, with a lock. */
export function F1Stage({ model, onStep, className }: { model: string; onStep?: (d: number) => void; className?: string }) { const { state } = useGame(); return <RaceStage id="f1-stage" model={model} name={f1Name(model)} has={ownsF1(state.f1, model)} gold={model === CHAMP} onStep={onStep} className={className} />; }

const parts: { name: Text; of: (k: F1Kind, up: OwnF1["up"]) => number; low: number; high: number }[] = [
  { name: ["Kecepatan", "Speed"], of: (k, up) => f1Spec(k, up).top, low: 1.12, high: 1.27 },
  { name: ["Akselerasi", "Acceleration"], of: (k, up) => f1Spec(k, up).pull, low: 1.3, high: 2.06 },
  { name: ["Tikungan", "Cornering"], of: (k, up) => f1Spec(k, up).grip, low: 0.97, high: 1.152 },
  { name: ["Pengereman", "Braking"], of: (k, up) => f1Spec(k, up).brake, low: 1.35, high: 2.1 },
];
const full = Object.fromEntries(f1Upgrades.map((u) => [u.id, F1_MAX]));
/** Four bars: what the car can do now, and behind it what it could with every upgrade. */
export function F1Bars({ kind, up }: { kind: F1Kind; up: OwnF1["up"] }) {
  const { t } = useLang();
  return <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5">{parts.map((p) => { const share = (v: number) => Math.max(4, Math.min(100, ((v - p.low) / (p.high - p.low)) * 100)), now = share(p.of(kind, up)); return <div key={p.name[1]}><dt className="flex justify-between text-xs leading-4 font-bold"><span>{t(...p.name)}</span><span className="tabular-nums">{Math.round(now)}</span></dt><dd aria-hidden className="relative h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><i className="absolute inset-y-0 left-0 bg-accent-soft" style={{ width: `${share(p.of(kind, full))}%` }} /><i className="absolute inset-y-0 left-0 rounded-pill bg-linear-to-b from-sky to-accent" style={{ width: `${now}%` }} /></dd></div>; })}</dl>;
}
export function F1Facts({ model, up = {} }: { model: string; up?: OwnF1["up"] }) {
  const { t } = useLang(), x = f1Model(model), k = f1Kind(x.kind), champ = model === CHAMP;
  return <><h3 className="wide text-xl leading-6 text-accent">{x.name}</h3><p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm"><F1Badge champ={champ} />{t(`Tim ${k.team}`, `Team ${k.team}`)} · {t(`mesin ${k.engine}`, `${k.engine} engine`)} · #{x.livery.no}</p>
    <p className="mt-2 text-sm">{t(...k.about)}</p><p className="mt-1 mb-2 text-sm font-bold">{t(...k.good)}</p><F1Bars kind={x.kind} up={up} /></>;
}
/** The five upgrades of a car as rows of lights. With `onUp` they can be bought. */
export function F1Parts({ up, kind, onUp }: { up: OwnF1["up"]; kind: F1Kind; onUp?: (id: F1UpId, to: number) => void }) {
  const { state, pending } = useGame(), { lang, t } = useLang();
  return <ul className="mt-2 grid gap-2 md:grid-cols-2 short:grid-cols-2">{f1Upgrades.map((u) => { const at = up[u.id] ?? 0, price = f1UpPrice(kind, u.id, at), miss = Math.max(0, (price ?? 0) - state.coins); return (
    <li key={u.id} data-up={u.id} data-level={at} className="flex items-center gap-2 rounded-md border-2 border-line p-2"><div className="min-w-0 grow"><p className="leading-5 font-bold">{t(...u.name)}</p>{onUp && <p className="text-sm leading-4.5 text-muted">{t(...u.does)}</p>}
      <p className="mt-1.5 flex gap-1" role="img" aria-label={t(`Tingkat ${at} dari ${F1_MAX}`, `Level ${at} of ${F1_MAX}`)}>{Array.from({ length: F1_MAX }, (_, i) => <span key={i} className={clsx("h-2.5 w-7 rounded-pill border", i < at ? "border-success bg-success" : "border-line-input bg-surface-sunken")} />)}</p></div>
      {!onUp ? <b className="shrink-0 text-sm tabular-nums">{at}/{F1_MAX}</b> : price === null ? <span className="shrink-0 rounded-pill bg-success px-3 text-sm leading-7 font-bold text-on-success">{t("Maksimal", "Maxed")}</span> : <Button size="sm" className="min-w-26" variant={miss ? "secondary" : "primary"} disabled={miss > 0} loading={pending === `f1-up-${u.id}`} aria-label={t(`Upgrade ${u.name[0]} ke tingkat ${at + 1}, ${formatAmount(price, lang)} koin`, `Upgrade ${u.name[1]} to level ${at + 1}, ${formatAmount(price, lang)} coins`)} onClick={() => onUp(u.id, at + 1)}><Price amount={price} currency="coins" className="text-inherit!" /></Button>}</li>); })}</ul>;
}

/** The cars tab: buying them, and five upgrades of five levels each. */
export function F1Garage({ start }: { start?: string }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), n = state.f1, [model, setModel] = useState(start ?? n.cars[n.cars.length - 1]?.model ?? f1Gallery[0]), car = n.cars.find((c) => c.model === model), kind = f1Model(model).kind, k = f1Kind(kind), champ = model === CHAMP, short = Math.max(0, k.price - state.coins);
  const step = (d: number) => setModel(f1Gallery[(f1Gallery.indexOf(model) + d + f1Gallery.length) % f1Gallery.length]);
  const buy = async () => { const out = await act("f1Buy", { id: uid(), model }, `f1-${model}`); if (out) toast({ tone: "reward", title: t(`${k.name} jadi milikmu`, `${k.name} is yours`), detail: out.stored ? t("Garasimu penuh, jadi mobilnya masuk gudang. Di garasi F1 mobilnya tetap terlihat.", "Your garage is full, so it went to storage. You still see it in the F1 garage.") : t("Mobilnya berdiri di garasimu dan di garasi F1 di peta.", "It stands in your garage, and in the F1 garage on the map.") }); };
  return (
    <div>
      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr] short:grid-cols-[1.1fr_1fr]"><F1Stage model={model} onStep={step} />
        <div className="min-w-0">
          <fieldset><legend className="mb-1 text-sm font-bold">{t("Mobil F1, dari termurah sampai flagship", "F1 cars, from the cheapest to the flagship")}</legend><div className="grid grid-cols-4 gap-1.5">{f1Gallery.map((m) => { const has = ownsF1(n, m); return (
            <label key={m} data-f1={m} className="relative cursor-pointer overflow-hidden rounded-md border-3 border-line bg-surface p-0.5 has-checked:border-accent has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="f1-car" aria-label={`${f1Name(m)}${has ? "" : t(", terkunci", ", locked")}`} className="sr-only" checked={m === model} onChange={() => setModel(m)} /><CarSprite small model={m} paint={paintFor(m)} className={clsx("w-full", !has && grey)} />{!has && <Lock aria-hidden className="absolute top-1 right-1 size-3.5 text-muted" strokeWidth={3} />}</label>); })}</div></fieldset>
          <div className="mt-3"><F1Facts model={model} up={car?.up} /></div>
          {!car && !champ && <Button confirm className="mt-3 w-full" disabled={short > 0} loading={pending === `f1-${model}`} onClick={buy}>{short ? t(`Kurang ${formatAmount(short, lang)} koin`, `${formatAmount(short, lang)} coins short`) : <>{t("Beli", "Buy")} <Price amount={k.price} currency="coins" className="text-inherit!" /></>}</Button>}
          {!car && champ && <p className="mt-3 rounded-md bg-warning-soft p-2 text-sm text-warning">{t("Jadi juara dunia satu musim, di tingkat apa saja, dan mobil ini langsung masuk ke garasimu. Tidak pernah dijual.", "Win the world championship of one season, at any difficulty, and this car goes straight to your garage. It is never sold.")}</p>}
          {car && <p className="mt-3 flex items-center gap-2 rounded-md bg-accent-soft p-2 text-sm font-bold">{t("Performa mobil", "Car rating")}<span data-rating className="wide ml-auto text-2xl leading-6 text-accent tabular-nums">{f1Rating(kind, car.up)}</span><span className="text-muted">/100</span></p>}
        </div></div>
      {car && <section className="mt-4"><h3 className="wide text-lg text-accent">{t("Bengkel: 5 upgrade, masing-masing 5 tingkat", "Workshop: 5 upgrades, 5 levels each")}</h3><p className="text-sm text-muted">{t("Hanya untuk mobil ini, berlaku selamanya, dan langsung terasa di balapan berikutnya.", "Only for this car, for good, and you feel it in the very next race.")}</p><F1Parts up={car.up} kind={kind} onUp={(part, to) => act("f1Up", { car: car.id, part, to }, `f1-up-${part}`)} /></section>}
    </div>
  );
}

/** One formula car in the car gallery. */
export function F1Exhibit({ model, onPick, onBack, onArena }: { model: string; onPick: (m: string) => void; onBack: () => void; onArena: (model: string) => void }) {
  const { state } = useGame(), { t } = useLang(), at = f1Gallery.indexOf(model), car = state.f1.cars.find((c) => c.model === model), k = f1Cars[at], champ = model === CHAMP;
  return <><div className="mb-2 flex items-center justify-between gap-2"><button type="button" onClick={onBack} className="gloss-plain flex h-11 items-center gap-1 rounded-md pr-3 pl-1.5 font-bold text-accent"><ChevronLeft aria-hidden className="size-6" strokeWidth={3} />{t("Semua mobil", "All cars")}</button><p className="text-sm font-bold tabular-nums">{at + 1} <span aria-hidden>/</span><span className="sr-only">{t("dari", "of")}</span> {f1Gallery.length}</p></div>
    <div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]"><F1Stage model={model} onStep={(d) => onPick(f1Gallery[(at + d + f1Gallery.length) % f1Gallery.length])} className="h-[min(46dvh,22rem)] md:h-[min(50dvh,27rem)] short:h-[calc(100dvh-8.75rem)]" />
      <div className="min-w-0"><F1Facts model={model} up={car?.up} />{car && <p className="mt-2 text-sm">{t("Performa mobil", "Car rating")}: <b>{f1Rating(k.id, car.up)}/100</b></p>}
        <section className="mt-3 rounded-md border-2 border-line p-2"><h4 className="font-bold">{t("Cara mendapatkan", "How to get it")}</h4><p className="mt-1 text-sm">{champ ? t("Jadi juara dunia F1 satu musim, tingkat Easy, Medium, atau Hard.", "Become F1 world champion of one season, on Easy, Medium or Hard.") : <>{t("Arena F1 di Peta kunjungan", "The F1 arena on the map")}: <Price amount={k.price} currency="coins" className="inline-flex! align-bottom text-sm" /></>}</p>
          <Button size="sm" variant={car ? "secondary" : "primary"} className="mt-2 w-full" onClick={() => onArena(model)}>{car ? t("Lihat di bengkel F1", "See it in the F1 workshop") : t("Ke Arena F1", "To the F1 arena")}</Button></section></div></div></>;
}
export const F1Line = ({ model }: { model: string }) => <span className="flex min-w-0 items-center gap-1.5"><NumberChip model={model} /><span className="truncate">{f1Name(model)}</span></span>;
