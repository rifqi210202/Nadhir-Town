"use client";
import clsx from "clsx";
import { CalendarDays, Clock, Eye, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/components/ui/format";
import { CoinIcon, FlowerIcon, LeafIcon, RainIcon, SnowIcon, SunIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { CLIMATE, climateNow, climateOf, climates, climatesAhead, inSeason, type ClimateId } from "@/game/climate";
import { chooseSky, dayParts, useDayPart, useSky, type DayPart, type SkyChoice } from "@/game/daytime";
import { useLang } from "@/game/i18n";
import { iso } from "@/game/iso";
import { useNow } from "@/game/store";
import { Area, Shop, Tree } from "./art";
import { lookOf } from "./climate-looks";
import { StillWeather } from "./weather";

export const climateIcon = { rain: RainIcon, dry: SunIcon, autumn: LeafIcon, snow: SnowIcon, spring: FlowerIcon } satisfies Record<ClimateId, unknown>;
const MORE = CLIMATE.more * 100, box = { x: -240, y: -122, w: 480, h: 200 };

/** A corner of the town in that season. */
function Picture({ climate, className }: { climate: ClimateId; className?: string }) {
  const look = lookOf(climate), snow = climate === "snow", sun = iso(1.6, -4.4);
  return (
    <svg aria-hidden viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} preserveAspectRatio="xMidYMid slice" className={className} style={{ background: look.ground }}>
      <Area x={-14} y={2.4} w={28} d={2.4} c={look.road} /><Area x={-14} y={1.8} w={28} d={0.6} c={look.walk} />
      {[-6, -4, -2, 0, 2, 4, 6].map((x) => <Area key={x} x={x} y={3.5} w={1.1} d={0.14} c="#ffd23f" />)}
      <Tree x={-4.6} y={-1.2} k={0.8} climate={climate} i={1} /><Shop x={-1.5} y={-1.7} w={2.2} d={2.2} h={1.3} c="#ffb45e" roof="#c9482f" snow={snow} /><Tree x={-2.9} y={0.9} k={0.95} climate={climate} /><Tree x={2} y={-1.8} k={0.95} climate={climate} /><Tree x={3.900} y={-3} k={0.8} climate={climate} i={2} /><Tree x={2.6} y={0.7} k={0.7} climate={climate} i={2} />
      {climate === "dry" && <g transform={`translate(${sun.x - 40} ${sun.y - 24})`}><circle r={34} fill="#ffe27a" opacity={0.55} /><circle r={20} fill="#ffc823" stroke="#fff3b8" strokeWidth={4} /></g>}
      {climate === "rain" && <rect {...{ x: box.x, y: box.y, width: box.w, height: box.h }} fill="#26507f" opacity={0.2} />}
      <StillWeather climate={climate} box={box} scale={0.8} />
    </svg>
  );
}

const dayIcon = { dawn: Sunrise, day: Sun, dusk: Sunset, night: Moon } satisfies Record<DayPart, unknown>;
/** Which light the garage is in. By itself it follows the clock of this device. */
export function SkyChoices() {
  const { t } = useLang(), now = useNow(1000), choice = useSky(), part = useDayPart(now), name = t(...dayParts.find((p) => p.id === part)!.name), at = (h: number) => `${String(h).padStart(2, "0")}.00`;
  const all: { id: SkyChoice; label: string; Icon: typeof Moon }[] = [{ id: "auto", label: t("Ikut jam", "Automatic"), Icon: Clock }, ...dayParts.map((p) => ({ id: p.id, label: t(...p.name), Icon: dayIcon[p.id] }))];
  return (
    <fieldset className="mt-4"><legend className="wide mb-1.5 text-lg">{t("Siang dan malam", "Day and night")}</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{all.map(({ id, label, Icon }) => (
        <label key={id} className={clsx("flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 p-1.5 text-center text-sm font-bold has-focus-visible:outline-3 has-focus-visible:outline-accent", choice === id ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent")}>
          <input type="radio" name="sky" className="sr-only" checked={choice === id} onChange={() => chooseSky(id)} /><Icon aria-hidden className="size-6 text-accent" strokeWidth={2.5} />{label}</label>))}</div>
      <p className="mt-2 text-sm text-muted">{choice === "auto" ? t(`Sekarang ${name.toLowerCase()} di garasimu, mengikuti jam perangkat ini. Senja mulai pukul ${at(dayParts[2].from)} dan malam pukul ${at(dayParts[3].from)}.`, `It is ${name.toLowerCase()} in your garage now, by the clock of this device. Dusk begins at ${dayParts[2].from}:00 and night at ${dayParts[3].from}:00.`) : t(`Garasimu selalu ${name.toLowerCase()} sampai kamu memilih Ikut jam.`, `It stays ${name.toLowerCase()} in your garage until you choose Automatic.`)} {t("Ini hanya mengubah tampilan, bukan hadiah.", "This only changes the look, never the rewards.")}</p>
    </fieldset>
  );
}

/** S47. The five seasons, what each one does, and a look at the garage in any of them. */
export function ClimateWindow({ onClose, onLook }: { onClose: () => void; onLook: (id: ClimateId) => void }) {
  const { lang, t } = useLang(), now = useNow(1000), [first, ...rest] = climatesAhead(now), left = first.end - now, days = Math.floor(left / 86_400_000);
  const date = (at: number) => new Date(at).toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { day: "numeric", month: "long" });
  const Pays = ({ id }: { id: ClimateId }) => { const p = climateOf(id).pays; return <p className="flex items-start gap-1.5 text-sm leading-5"><CoinIcon className="mt-px size-4.5 shrink-0" /><span><b>{t(...p.what)} +{MORE}%.</b> {t(...p.why)}</span></p>; };
  const look = (id: ClimateId) => <Button size="sm" variant="secondary" aria-label={t(`Lihat garasi di ${climateOf(id).name[0].toLowerCase()}`, `See the garage in ${climateOf(id).name[1].toLowerCase()}`)} onClick={() => onLook(id)}><Eye aria-hidden className="size-4" />{t("Lihat", "Look")}</Button>;
  const Icon = climateIcon[first.climate.id];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Musim dan waktu", "Season and time")}>
      <section aria-label={t("Musim sekarang", "The season now")} className="overflow-hidden rounded-lg border-3 border-accent shadow-card sm:flex">
        <Picture climate={first.climate.id} className="block h-36 w-full sm:h-auto sm:min-h-44 sm:w-1/2" />
        <div className="grow basis-0 space-y-1.5 bg-accent-soft p-3 sm:p-4"><p className="text-sm font-bold text-muted">{t("Sekarang", "Now")}</p><h3 className="wide flex items-center gap-2 text-2xl text-accent"><Icon className="size-9 shrink-0" />{t(...first.climate.name)}</h3><p>{t(...first.climate.hello)}</p><Pays id={first.climate.id} />
          <p className="flex items-center gap-1.5 text-sm text-muted"><CalendarDays aria-hidden className="size-4 shrink-0" />{t(`Berganti dalam ${days ? `${days} hari ` : ""}${formatTime(Math.ceil((left % 86_400_000) / 60_000) * 60, lang)}`, `Changes in ${days ? `${days} ${days === 1 ? "day" : "days"} ` : ""}${formatTime(Math.ceil((left % 86_400_000) / 60_000) * 60, lang)}`)}</p></div>
      </section>
      <SkyChoices />
      <h3 className="wide mt-4 mb-2 text-lg">{t("Musim berikutnya", "Coming up")}</h3>
      <ul className="grid gap-3 sm:grid-cols-2">{rest.map(({ climate, start }) => { const Icon = climateIcon[climate.id]; return (
        <li key={climate.id} className="flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card"><Picture climate={climate.id} className="block h-28 w-full" />
          <div className="flex grow flex-col gap-1 p-2.5"><div className="flex items-center gap-2"><Icon className="size-7 shrink-0" /><div className="min-w-0 grow"><h4 className="leading-5 font-bold">{t(...climate.name)}</h4><p className="text-sm leading-5 text-muted">{t(`Mulai ${date(start)}`, `From ${date(start)}`)}</p></div>{look(climate.id)}</div><Pays id={climate.id} /></div></li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Musim berganti setiap ${CLIMATE.days} hari dan sama untuk semua orang. Cuaca juga terlihat di balapan, tapi tidak mengubah hasilnya.`, `The season changes every ${CLIMATE.days} days and is the same for everybody. You see the weather in races too, but it does not change the result.`)}</p>
    </GameWindow>
  );
}

/** The season on the garage screen. */
export function ClimatePill({ onPress }: { onPress: () => void }) {
  const { t } = useLang(), now = useNow(1000), { climate } = climateNow(now), Icon = climateIcon[climate.id], part = useDayPart(now), Sky = dayIcon[part], time = t(...dayParts.find((p) => p.id === part)!.name).toLowerCase();
  return <button type="button" onClick={onPress} aria-label={t(`Musim: ${climate.name[0]}, ${time}`, `Season: ${climate.name[1]}, ${time}`)} title={`${t(...climate.name)}, ${time}`} className="gloss-blue on-hud pointer-events-auto flex h-11 short:h-9 items-center gap-1.5 rounded-pill border-2 border-surface px-1.5 font-bold text-on-hud shadow-pop hover:brightness-110 lg:pr-3.5"><span className="relative"><Icon className="size-8 short:size-7" />{part !== "day" && <span aria-hidden className="absolute -right-1.5 -bottom-1 grid size-5 place-items-center rounded-pill border-2 border-surface bg-hud"><Sky className="size-3" strokeWidth={3.5} /></span>}</span><span className="hidden lg:inline">{t(...climate.name)}</span></button>;
}
/** While you look at the garage in another season: pick one, or go back to today. */
export function ClimatePeek({ id, onPick, onDone }: { id: ClimateId; onPick: (id: ClimateId) => void; onDone: () => void }) {
  const { t } = useLang();
  return (
    <section aria-label={t("Melihat musim lain", "Looking at another season")} className="mb-9 flex max-w-[calc(100vw-1rem)] flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-lg border-4 border-accent bg-surface px-3 py-2 shadow-pop short:mb-7 short:border-3 short:py-1">
      <p role="status" className="wide text-lg max-sm:w-full max-sm:text-center">{t(...climateOf(id).name)}</p>
      <div className="flex gap-1">{climates.map((c) => { const Icon = climateIcon[c.id]; return <button key={c.id} type="button" aria-pressed={c.id === id} aria-label={t(...c.name)} title={t(...c.name)} onClick={() => onPick(c.id)} className={clsx("grid size-11 place-items-center rounded-pill border-2", c.id === id ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent")}><Icon className="size-7" /></button>; })}</div>
      <Button size="sm" onClick={onDone}>{t("Selesai", "Done")}</Button>
    </section>
  );
}
/** Next to a price that is higher because of the season. */
export function SeasonBonus({ now, kind, id }: { now: number; kind: "job" | "delivery" | "tour"; id: string }) {
  const { t } = useLang(); if (!inSeason(now, kind, id)) return null; const { climate } = climateNow(now), Icon = climateIcon[climate.id];
  return <span className="inline-flex items-center gap-1 font-bold whitespace-nowrap text-success"><Icon className="size-4.5" />+{MORE}%<span className="sr-only"> {t(`karena ${climate.name[0].toLowerCase()}`, `because of ${climate.name[1].toLowerCase()}`)}</span></span>;
}
