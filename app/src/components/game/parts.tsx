"use client";
import clsx from "clsx";
import { Check, Lock, RotateCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { CarSprite, RimPicture } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { isEv } from "@/game/ev";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";
import { ExclusiveBadge, firstGroup, TireBadge, WheelFilter, wheelShelf } from "./wheel-tags";

type Props = { car: string; onClose: () => void };

export type Kind = "rims" | cat.Slot;
export const words: Record<Kind, readonly [id: string, en: string]> = { rims: ["Pelek", "Rims"], body: ["Bodi", "Body"], lights: ["Lampu", "Lights"], tires: ["Ban", "Tires"], suspension: ["Suspensi", "Suspension"], glass: ["Kaca", "Windows"] };

/** S09, everything that changes the look except paint. Trying a part on is free; the button pays for it or puts it on. */
export function PartWindow({ kind, car, onClose }: Props & { kind: Kind }) {
  const { state, act, pending } = useGame(), { t } = useLang(), own = state.cars.find((c) => c.id === car), none = cat.STANDARD_RIM;
  const worn = (kind === "rims" ? own?.rim : own?.fit?.[kind]) ?? none, [pick, setPick] = useState(worn), [behind, setBehind] = useState(false), [group, setGroup] = useState(() => firstGroup(kind, own?.model ?? ""));
  if (!own) return null;
  const name = cat.carModel(own.model).name, word = t(...words[kind]), wheel = kind === "rims" || kind === "tires", has = (id: string) => id === none || !!(kind === "rims" ? own.rims : own.parts)?.includes(id);
  const options = [{ id: none, name: ["Bawaan", "Standard"] as const, price: 0, level: 1 }, ...wheelShelf(kind, group)], chosen = [...options, ...wheelShelf(kind, "all"), ...cat.shelf("tires")].find((o) => o.id === pick)!, gems = "gems" in chosen ? chosen.gems : undefined;
  const mine = has(pick), locked = !mine && state.level < chosen.level, short = !mine && (gems ? state.credits < gems : state.coins < chosen.price), tag = `${kind}-${pick}`;
  const wearing = (id: string) => (kind === "rims" ? { rim: id, fit: own.fit } : { rim: own.rim, fit: { ...own.fit, [kind]: id } });
  const fit = () => (kind === "rims" ? act("fitRim", { car, rim: pick }, tag) : act("fitPart", { car, slot: kind, part: pick }, tag));
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`${word} ${name}`, `${word} for ${name}`)}
      footer={<>
        <p role="status" className="mr-auto flex items-center gap-2 font-semibold select-none">{pick === worn ? <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{t(`${chosen.name[0]} terpasang`, `${chosen.name[1]} fitted`)}</> : mine ? t("Sudah milikmu", "Already yours") : <Price amount={gems ?? chosen.price} currency={gems ? "credits" : "coins"} />}</p>
        <Button confirm disabled={pick === worn || locked || short} loading={pending === tag} onClick={fit}>
          {pick === worn ? t("Sedang dipakai", "On the car") : locked ? t(`Terbuka di level ${chosen.level}`, `Opens at level ${chosen.level}`) : short ? (gems ? t("Gems kurang", "Not enough gems") : t("Koin kurang", "Not enough coins")) : mine ? t("Pasang", "Fit") : t("Beli dan pasang", "Buy and fit")}</Button>
      </>}>
      <div className="gap-4 upright:space-y-4 md:grid md:grid-cols-2 md:items-start md:[&>*:first-child]:sticky md:[&>*:first-child]:top-0 short:grid short:grid-cols-[1fr_1.15fr] short:items-start short:[&>*:first-child]:sticky short:[&>*:first-child]:top-0">
        <div className="z-10 max-md:sticky max-md:-top-4 max-md:-mt-4 max-md:bg-surface max-md:pt-4 md:relative">
          <CarStage tall model={own.model} paint={own.paint} {...wearing(pick)} view={behind ? "rear" : "show"} label={behind ? t(`Pratinjau ${name} dari belakang, ${word.toLowerCase()} ${chosen.name[0]}`, `Preview of ${name} from behind with ${chosen.name[1]}`) : t(`Pratinjau ${name}, ${word.toLowerCase()} ${chosen.name[0]}`, `Preview of ${name} with ${chosen.name[1]}`)} className="rounded-md" carClass="max-w-44 md:max-w-none" />
          {!wheel && <Button size="sm" variant="secondary" className="absolute right-2 bottom-2 max-md:w-11 max-md:px-0" aria-label={behind ? t("Lihat dari depan", "See the front") : t("Lihat dari belakang", "See the back")} onClick={() => setBehind(!behind)}><RotateCw aria-hidden className="size-4" /><span className="max-md:hidden">{behind ? t("Lihat depan", "Front") : t("Lihat belakang", "Back")}</span></Button>}
        </div>
        <div>{(kind === "rims" || kind === "tires") && <WheelFilter kind={kind} model={own.model} group={group} onPick={setGroup} tire={kind === "tires" ? pick : undefined} />}
        <fieldset className={clsx("grid gap-1.5 md:grid-cols-3 md:gap-2", wheel ? "grid-cols-4" : "grid-cols-3")}>
          <legend className="sr-only">{t(`Pilih ${word.toLowerCase()}`, `Pick ${word.toLowerCase()}`)}</legend>
          {options.map((o) => { const mineToo = has(o.id), lock = !mineToo && state.level < o.level, ev = "ev" in o && !!o.ev, wrong = kind === "tires" && o.id !== none && ev !== isEv(own.model), only = "gems" in o ? o.gems : undefined; return (
            <label key={o.id} className="relative flex cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-60 select-none flex-col items-center gap-1 rounded-md border-2 border-line bg-surface px-1 py-2 text-center shadow-card hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
              <input type="radio" name="part" className="sr-only max-md:scroll-mt-48 short:scroll-mt-16" disabled={wrong} checked={pick === o.id} onChange={() => setPick(o.id)} />
              {kind === "tires" && o.id !== none && <TireBadge ev={ev} />}{only && <ExclusiveBadge />}
              {wheel ? <RimPicture rim={(kind === "rims" ? o.id : own.rim) ?? none} tires={kind === "tires" ? o.id : own.fit?.tires} model={own.model} className={clsx("size-11 md:size-14", lock && "opacity-60")} />
                : <span className={clsx("block w-full max-w-28 overflow-hidden rounded-sm", lock && "opacity-60")}><CarSprite model={own.model} paint={own.paint} {...wearing(o.id)} view={kind === "suspension" ? "side" : "show"} className={kind === "lights" ? "origin-[88%_72%] scale-160" : kind === "glass" ? "origin-[55%_30%] scale-140" : kind === "suspension" ? "-mb-[8%]" : "-mt-[8%] -mb-[10%]"} /></span>}
              <span className="text-sm leading-4 font-bold">{t(...o.name)}</span>
              <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">
                {o.id === worn ? <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Dipakai", "On")}</> : mineToo ? t("Punya", "Owned") : lock ? <><Lock aria-hidden className="size-4" />Level {o.level}</> : wrong ? t("Tidak cocok", "Does not fit") : <Price amount={only ?? o.price} currency={only ? "credits" : "coins"} className="text-sm" />}
              </span>
            </label>); })}
        </fieldset></div>
      </div>
    </GameWindow>
  );
}
