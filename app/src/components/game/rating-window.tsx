"use client";
// What people write about your businesses on the town's own map app. The numbers come from rating.ts; nothing can be bought or changed here.
import clsx from "clsx";
import { ChevronRight, MapPin, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { Stars } from "@/components/ui/stars";
import { levelOf, at as plotAt } from "@/game/biz";
import { personOf } from "@/game/hrd";
import { useLang } from "@/game/i18n";
import type { LandId } from "@/game/land";
import { bizOf, nameOf, type ShopId } from "@/game/names";
import { placesNow, type Place } from "@/game/rating";
import { useGame, useNow } from "@/game/store";
import { BizPicture } from "./biz-art";
import { LandPicture } from "./plot-art";

/** 4,3 in Indonesian, 4.3 in English. */
export const useScore = () => { const { t } = useLang(); return (n: number) => t(n.toFixed(1).replace(".", ","), n.toFixed(1)); };
function Front({ id, className }: { id: ShopId; className: string }) {
  const { state } = useGame(), { lang, t } = useLang(), b = bizOf(id), p = b && plotAt(state, b), name = t(...nameOf(state, id));
  return b ? <BizPicture id={b} level={p ? Math.max(1, levelOf(state.business.plots[p], Infinity)) : 1} lang={lang} name={name} className={className} /> : <LandPicture id={id as LandId} name={name} className={className} />;
}

function Detail({ p, now }: { p: Place; now: number }) {
  const { state } = useGame(), { t, lang } = useLang(), score = useScore(), name = nameOf(state, p.id);
  return <div data-place={p.id} data-stars={p.stars} data-n={p.n}>
    <div className="overflow-hidden rounded-lg border-2 border-line"><div className="grid place-items-center bg-linear-to-b from-sky to-[#8fce55] py-1"><Front id={p.id} className="h-36 max-w-full short:h-24" /></div>
      <div className="p-3"><h3 className="text-lg leading-6 font-bold">{t(...name)}</h3><p className="flex flex-wrap items-center gap-x-1.5"><b>{score(p.stars)}</b><Stars n={Math.round(p.stars)} /><span className="text-sm text-muted">({p.n ? t(`${formatAmount(p.n, "id")} ulasan`, `${formatAmount(p.n, "en")} ${p.n === 1 ? "review" : "reviews"}`) : t("perkiraan, belum ada ulasan", "a guess, no reviews yet")})</span></p></div></div>
    <div className="mt-3 flex items-center gap-4"><div className="text-center"><p className="wide text-2xl leading-9 tabular-nums">{score(p.stars)}</p><Stars n={Math.round(p.stars)} /></div>
      <ul className="min-w-0 grow">{p.bars.map((b, i) => <li key={i} className="flex items-center gap-2 text-sm"><span className="w-3 tabular-nums">{5 - i}</span><span className="h-2.5 grow overflow-hidden rounded-pill bg-surface-sunken"><span className="block h-full rounded-pill bg-coins" style={{ width: `${b}%` }} /></span></li>)}</ul></div>
    <h4 className="mt-3 font-bold">{t("Yang memengaruhi bintangnya", "What moves the stars")}</h4><ul className="mt-1 grid gap-1">{p.why.map((w, i) => <li key={i} data-good={w.good} className="flex items-start gap-2 text-sm">{w.good ? <ThumbsUp aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> : <ThumbsDown aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />}{t(...w.says)}</li>)}</ul>
    <h4 className="mt-3 font-bold">{t("Ulasan terbaru", "Latest reviews")}</h4>{p.voices.length ? <ul className="mt-1">{p.voices.map((v, i) => { const who = personOf(v.who); return <li key={i} className="flex items-start gap-2.5 border-b border-line py-2 last:border-0"><Avatar look={who.look} crop="face" className="size-10 shrink-0 rounded-pill bg-sky" /><div className="min-w-0 leading-5"><p className="flex flex-wrap items-center gap-x-1.5"><b>{who.name}</b><Stars n={v.stars} /><span className="text-xs text-muted">{t(`${formatTime(Math.max(60, (now - v.at) / 1000), "id")} lalu`, `${formatTime(Math.max(60, (now - v.at) / 1000), lang)} ago`)}</span></p><p>{t(...v.says)}</p>{v.work && <p className="text-sm text-muted">{t(...v.work)}</p>}</div></li>; })}</ul> : <p className="mt-1 text-sm text-muted">{t("Belum ada ulasan. Layani pelanggan pertamamu dulu.", "No reviews yet. Serve your first customers.")}</p>}
  </div>;
}

/** S213. The stars of every business that is yours, and what people write about one of them. */
export function RatingWindow({ id, onClose }: { /** Opens at this one. */ id?: ShopId; onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(30_000), score = useScore(), all = useMemo(() => placesNow(state, now), [state, now]), [pick, setPick] = useState<ShopId | undefined>(id), here = all.find((p) => p.id === pick), sorted = [...all].sort((a, b) => b.stars - a.stars || b.n - a.n), mean = all.length ? all.reduce((n, p) => n + p.stars, 0) / all.length : 0;
  return <GameWindow above open onOpenChange={(o) => !o && onClose()} size="md" title={t("Rating di Peta Gembul", "Ratings on Peta Gembul")} footer={here ? <Button size="sm" variant="secondary" onClick={() => setPick(undefined)}>{t(`Semua usaha (${all.length})`, `All businesses (${all.length})`)}</Button> : undefined}>
    <div key={here?.id ?? "all"} data-testid="rating">{here ? <Detail p={here} now={now} /> : all.length ? <><p className="flex flex-wrap items-center gap-x-2 rounded-lg bg-accent-soft p-3"><MapPin aria-hidden className="size-6 shrink-0 fill-danger text-surface" /><b>{t(`Rata-rata ${all.length} usahamu: ${score(mean)}`, `Your ${all.length} ${all.length === 1 ? "business averages" : "businesses average"} ${score(mean)}`)}</b><Stars n={Math.round(mean)} /></p>
      <ul className="mt-2 grid gap-2">{sorted.map((p) => <li key={p.id}><button type="button" data-rated={p.id} data-stars={p.stars} onClick={() => setPick(p.id)} className="flex min-h-16 w-full items-center gap-3 rounded-lg border-2 border-line bg-surface p-2 text-left hover:border-line-input"><span className="grid h-14 w-18 shrink-0 place-items-center overflow-hidden rounded-md bg-linear-to-b from-sky to-[#8fce55]"><Front id={p.id} className="h-14 max-w-full" /></span><span className="min-w-0 grow leading-5"><b className="block">{t(...nameOf(state, p.id))}</b><span className="flex flex-wrap items-center gap-x-1.5 text-sm"><b>{score(p.stars)}</b><Stars n={Math.round(p.stars)} /><span className="text-muted">({p.n || t("baru", "new")})</span></span></span><ChevronRight aria-hidden className={clsx("size-5 shrink-0 text-muted")} /></button></li>)}</ul></> : <p className="flex flex-col items-center gap-2 rounded-lg bg-surface-sunken p-6 text-center"><Star aria-hidden className="size-10 fill-coins text-coins" />{t("Belum ada usaha yang berdiri. Beli lahannya di Toko, tab Lahan usaha.", "No business stands yet. Buy land in the Shop, tab Business land.")}</p>}
    </div></GameWindow>;
}
