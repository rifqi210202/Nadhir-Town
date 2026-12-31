"use client";
import { Check, Clock, Lock, MapPin, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { newSeed } from "@/game/api";
import { useLang } from "@/game/i18n";
import { built, landOf, landRush, lands, plotOf, type LandId, type Plot } from "@/game/land";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { LandPicture } from "./plot-art";
import { ShopTools } from "./shop-corner";

/** What the builders show: three steps of work, and 3 for the finished building. */
export const stepOf = (p: Plot, now: number) => Math.floor(built(p, now) * 3);
const Progress = ({ plot, now }: { plot: Plot; now: number }) => { const { lang, t } = useLang(); return (
  <div><div className="h-3 overflow-hidden rounded-pill bg-surface-sunken" aria-hidden><div className="h-full rounded-pill bg-cta" style={{ width: `${built(plot, now) * 100}%` }} /></div>
    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums"><Clock aria-hidden className="size-4" />{t(`Selesai dalam ${formatTime((plot.ready - now) / 1000, lang)}`, `Done in ${formatTime((plot.ready - now) / 1000, lang)}`)}</p></div>); };

/** Pays the builders with gems to be done right away. */
function Rush({ plot, now, off, onRush, className }: { plot: Plot; now: number; off?: boolean; /** Right when it is pressed. */ onRush: () => void; className?: string }) {
  const { state, act, pending } = useGame(), { t } = useLang(), gems = landRush(plot, now), short = gems - state.credits;
  return <Button size="sm" className={className} disabled={off || short > 0} loading={pending === `rush-${plot.id}`} onClick={() => { onRush(); act("rushLand", { id: plot.id }, `rush-${plot.id}`); }}><Zap aria-hidden className="size-4 fill-current" />{short > 0 ? t(`Percepat, kurang ${short} gems`, `Finish now, ${short} gems short`) : t("Percepat", "Finish now")}<Price amount={gems} currency="credits" className="text-on-cta!" /></Button>;
}

/** S143. The land for your own businesses, in the shop. You do not pick the spot; the town gives you one. */
export function LandShelf({ onMap }: { onMap: (id: LandId) => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), toast = useToast();
  /** The second half of a double click must not land on the button that takes the place of Buy. */
  const [fresh, setFresh] = useState<LandId>();
  useEffect(() => { if (!fresh) return; const id = setTimeout(() => setFresh(undefined), 900); return () => clearTimeout(id); }, [fresh]);
  const buy = async (id: LandId, gems = false) => { if (!(await act("buyLand", { id, seed: newSeed(), ...(gems && { gems }) }, `land-${id}`))) return; setFresh(id); play("prize"); const l = landOf(id); toast({ tone: "reward", title: t("Lahannya milikmu", "The land is yours"), detail: t(`${l.name[0]} mulai dibangun. Selesai dalam ${formatTime(l.ms / 1000, "id")}.`, `The builders have started. Done in ${formatTime(l.ms / 1000, "en")}.`) }); };
  return (
    <div data-testid="land-shelf" className="select-none"><p className="mb-3 flex items-start gap-2 rounded-md bg-accent-soft p-2.5 text-sm"><MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />{t("Beli lahan untuk usahamu, cukup sekali. Letaknya di kota acak, dan gedungnya butuh waktu untuk dibangun, juga saat gamenya ditutup. Mau langsung jadi? Pakai gems.", "Buy the land for your business, just once. It gets a random spot in town, and the building takes time, also while the game is closed. Want it at once? Use gems.")}</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{lands.map((l) => { const plot = plotOf(state, l.id), done = plot && now >= plot.ready, short = l.price - state.coins; return (
        <li key={l.id} data-land={l.id} className="flex flex-col overflow-hidden rounded-md border-2 border-line bg-surface shadow-card">
          <div className="bg-linear-to-b from-sky to-[#8fce55] p-2"><LandPicture id={l.id} name={state.names[l.id]} step={plot ? stepOf(plot, now) : 3} className="mx-auto h-36 max-w-full short:h-24" /></div>
          <div className="flex grow flex-col gap-3 p-3"><div className="grow"><h3 className="wide text-lg leading-6">{state.names[l.id] ?? t(...l.name)}</h3><p className="mt-0.5 text-sm">{t(...l.says)}</p>{!plot && <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted"><Clock aria-hidden className="size-4" />{t(`Dibangun ${formatTime(l.ms / 1000, "id")}`, `Takes ${formatTime(l.ms / 1000, "en")} to build`)}</p>}</div>
            {plot && !done && <><Progress plot={plot} now={now} /><Rush plot={plot} now={now} off={fresh === l.id} onRush={() => setFresh(l.id)} className="w-full" /></>}
            <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">{plot ? <>{done ? <p className="inline-flex items-center gap-1 text-sm font-semibold"><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Sudah berdiri", "It stands")}<span className="ml-1"><ShopTools plain id={l.id} /></span></p> : <p className="text-sm text-muted">{t("Sedang dibangun", "Being built")}</p>}<Button size="sm" variant="secondary" disabled={fresh === l.id} onClick={() => onMap(l.id)}><MapPin aria-hidden className="size-4" />{t("Lihat di peta", "See on the map")}</Button></>
              : <><Price amount={l.price} currency="coins" />{state.level < l.level ? <p className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {l.level}</p> : short > 0 ? <p className="text-sm font-semibold text-muted">{t(`Kurang ${formatAmount(short, "id")}`, `${formatAmount(short, "en")} short`)}</p> : <Button size="sm" loading={pending === `land-${l.id}`} onClick={() => buy(l.id)} aria-label={t(`Beli lahan ${l.name[0].toLowerCase()}`, `Buy the land: ${l.name[1].toLowerCase()}`)}>{t("Beli lahan", "Buy the land")}</Button>}</>}</div>
            {!plot && l.gems && state.level >= l.level && <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 border-t-2 border-line pt-3"><Price amount={l.gems} currency="credits" />{state.credits < l.gems ? <p className="text-sm font-semibold text-muted">{t(`Kurang ${l.gems - state.credits} gems`, `${l.gems - state.credits} gems short`)}</p> : <Button size="sm" variant="secondary" loading={pending === `land-${l.id}`} onClick={() => buy(l.id, true)} aria-label={t(`Beli ${l.name[0]} dengan gems`, `Buy the ${l.name[1].toLowerCase()} with gems`)}>{t("Beli pakai gems", "Buy with gems")}</Button>}</div>}</div>
        </li>); })}</ul></div>
  );
}

/** From the map: a business that is still being built. */
export function SiteWindow({ plot, onClose, onRush }: { plot: Plot; onRush: () => void; onClose: () => void }) {
  const { lang, t } = useLang(), now = useNow(1000), l = landOf(plot.id);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Sedang dibangun", "Being built")} footer={<><Button variant="secondary" size="sm" className="mr-auto" onClick={onClose}>{t("Ke peta", "To the map")}</Button><Rush plot={plot} now={now} onRush={onRush} /></>}>
      <div data-building-site={plot.id} lang={lang}><div className="rounded-lg bg-linear-to-b from-sky to-[#8fce55] p-2"><LandPicture id={plot.id} step={stepOf(plot, now)} className="mx-auto h-44 max-w-full short:h-28" /></div>
        <h3 className="wide mt-3 text-xl leading-7">{t(...l.name)}</h3><p className="mt-1 mb-3">{t("Tukangnya tetap bekerja walau gamenya kamu tutup.", "The builders go on, also while the game is closed.")}</p><Progress plot={plot} now={now} /></div>
    </GameWindow>
  );
}

/** Says so when a building is finished while you play. */
export function useBuilt(now: number) {
  const { state } = useGame(), { t } = useLang(), toast = useToast(), waiting = useRef<LandId[]>([]);
  useEffect(() => { for (const id of waiting.current) { const p = plotOf(state, id); if (p && now >= p.ready) { const l = landOf(id); play("prize"); toast({ tone: "reward", title: t(`${l.name[0]} sudah jadi`, `Your ${l.name[1].toLowerCase()} is ready`), detail: t("Buka Peta kunjungan dan tekan gedungnya.", "Open the map of Places to visit and press it.") }); } } waiting.current = state.land.filter((p) => now < p.ready).map((p) => p.id); }, [now, state, t, toast]);
}
