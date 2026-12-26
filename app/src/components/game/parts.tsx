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
import { carPower } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";

type Props = { car: string; onClose: () => void };

export type Kind = "rims" | cat.Slot;
export const words: Record<Kind, readonly [id: string, en: string]> = { rims: ["Pelek", "Rims"], body: ["Bodi", "Body"], lights: ["Lampu", "Lights"], tires: ["Ban", "Tires"], suspension: ["Suspensi", "Suspension"], glass: ["Kaca", "Windows"] };

/** S09, everything that changes the look except paint. Trying a part on is free; the button pays for it or puts it on. */
export function PartWindow({ kind, car, onClose }: Props & { kind: Kind }) {
  const { state, act, pending } = useGame(), { t } = useLang(), own = state.cars.find((c) => c.id === car), none = cat.STANDARD_RIM;
  const worn = (kind === "rims" ? own?.rim : own?.fit?.[kind]) ?? none, [pick, setPick] = useState(worn), [behind, setBehind] = useState(false);
  if (!own) return null;
  const name = cat.carModel(own.model).name, word = t(...words[kind]), wheel = kind === "rims" || kind === "tires", has = (id: string) => id === none || !!(kind === "rims" ? own.rims : own.parts)?.includes(id);
  const options = [{ id: none, name: ["Bawaan", "Standard"] as const, price: 0, level: 1 }, ...(kind === "rims" ? cat.rims : cat.parts.filter((p) => p.slot === kind))], chosen = options.find((o) => o.id === pick)!;
  const mine = has(pick), locked = !mine && state.level < chosen.level, short = !mine && state.coins < chosen.price, tag = `${kind}-${pick}`;
  const wearing = (id: string) => (kind === "rims" ? { rim: id, fit: own.fit } : { rim: own.rim, fit: { ...own.fit, [kind]: id } });
  const fit = () => (kind === "rims" ? act("fitRim", { car, rim: pick }, tag) : act("fitPart", { car, slot: kind, part: pick }, tag));
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`${word} ${name}`, `${word} for ${name}`)}
      footer={<>
        <p role="status" className="mr-auto flex items-center gap-2 font-semibold select-none">{pick === worn ? <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{t(`${chosen.name[0]} terpasang`, `${chosen.name[1]} fitted`)}</> : mine ? t("Sudah milikmu", "Already yours") : <Price amount={chosen.price} currency="coins" />}</p>
        <Button confirm disabled={pick === worn || locked || short} loading={pending === tag} onClick={fit}>
          {pick === worn ? t("Sedang dipakai", "On the car") : locked ? t(`Terbuka di level ${chosen.level}`, `Opens at level ${chosen.level}`) : short ? t("Koin kurang", "Not enough coins") : mine ? t("Pasang", "Fit") : t("Beli dan pasang", "Buy and fit")}</Button>
      </>}>
      <div className="items-center gap-4 max-md:space-y-4 md:grid md:grid-cols-2">
        <div className="z-10 max-md:sticky max-md:-top-4 max-md:-mt-4 max-md:bg-surface max-md:pt-4 md:relative">
          <CarStage tall model={own.model} paint={own.paint} {...wearing(pick)} view={behind ? "rear" : "show"} label={behind ? t(`Pratinjau ${name} dari belakang, ${word.toLowerCase()} ${chosen.name[0]}`, `Preview of ${name} from behind with ${chosen.name[1]}`) : t(`Pratinjau ${name}, ${word.toLowerCase()} ${chosen.name[0]}`, `Preview of ${name} with ${chosen.name[1]}`)} className="rounded-md" carClass="max-w-44 md:max-w-none" />
          {!wheel && <Button size="sm" variant="secondary" className="absolute right-2 bottom-2 max-md:w-11 max-md:px-0" aria-label={behind ? t("Lihat dari depan", "See the front") : t("Lihat dari belakang", "See the back")} onClick={() => setBehind(!behind)}><RotateCw aria-hidden className="size-4" /><span className="max-md:hidden">{behind ? t("Lihat depan", "Front") : t("Lihat belakang", "Back")}</span></Button>}
        </div>
        <fieldset className={clsx("grid gap-1.5 md:grid-cols-3 md:gap-2", wheel ? "grid-cols-4" : "grid-cols-3")}>
          <legend className="sr-only">{t(`Pilih ${word.toLowerCase()}`, `Pick ${word.toLowerCase()}`)}</legend>
          {options.map((o) => { const mineToo = has(o.id), lock = !mineToo && state.level < o.level; return (
            <label key={o.id} className="relative flex cursor-pointer select-none flex-col items-center gap-1 rounded-md border-2 border-line bg-surface px-1 py-2 text-center shadow-card hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
              <input type="radio" name="part" className="sr-only max-md:scroll-mt-48" checked={pick === o.id} onChange={() => setPick(o.id)} />
              {wheel ? <RimPicture rim={(kind === "rims" ? o.id : own.rim) ?? none} tires={kind === "tires" ? o.id : own.fit?.tires} model={own.model} className={clsx("size-11 md:size-14", lock && "opacity-60")} />
                : <span className={clsx("block w-full max-w-28 overflow-hidden rounded-sm", lock && "opacity-60")}><CarSprite model={own.model} paint={own.paint} {...wearing(o.id)} view={kind === "suspension" ? "side" : "show"} className={kind === "lights" ? "origin-[88%_72%] scale-160" : kind === "glass" ? "origin-[55%_30%] scale-140" : kind === "suspension" ? "-mb-[8%]" : "-mt-[8%] -mb-[10%]"} /></span>}
              <span className="text-sm leading-4 font-bold">{t(...o.name)}</span>
              <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">
                {o.id === worn ? <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Dipakai", "On")}</> : mineToo ? t("Punya", "Owned") : lock ? <><Lock aria-hidden className="size-4" />Level {o.level}</> : <Price amount={o.price} currency="coins" className="text-sm" />}
              </span>
            </label>); })}
        </fieldset>
      </div>
    </GameWindow>
  );
}

/** S09, performance. Five stages in a fixed order, each a little stronger. */
export function EngineWindow({ car, onClose }: Props) {
  const { state, act, pending } = useGame(), { t } = useLang(), own = state.cars.find((c) => c.id === car);
  if (!own) return null;
  const name = cat.carModel(own.model).name, stage = own.engine ?? 0, next = cat.engine[stage], now = carPower(own), most = cat.powerAt(own.model, cat.engine.length);
  const price = next ? cat.enginePrice(own.model, stage + 1) : 0, locked = !!next && state.level < next.level, short = state.coins < price, after = cat.powerAt(own.model, stage + 1);
  const buy = async () => { await act("upgradeEngine", { car, to: stage + 1 }, "engine"); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Mesin ${name}`, `${name} engine`)}
      footer={next ? <>
        <p className="mr-auto"><span className="sr-only">{t("Harga", "Price")} </span><Price amount={price} currency="coins" /></p>
        <Button confirm disabled={locked || short} loading={pending === "engine"} onClick={buy}>{locked ? t(`Terbuka di level ${next.level}`, `Opens at level ${next.level}`) : short ? t("Koin kurang", "Not enough coins") : t(`Pasang ${next.name[0]}`, `Fit ${next.name[1]}`)}</Button>
      </> : <p className="mr-auto font-semibold text-success">{t("Mesin ini sudah paling kuat", "This engine is at its best")}</p>}>
      <div className="grid items-center gap-4 md:grid-cols-2">
        <CarStage tall model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={name} className="rounded-md" carClass="max-w-70 md:max-w-none" />
        <div>
          <p role="status" className="flex items-baseline gap-2"><span className="text-muted">{t("Tenaga", "Power")}</span><span className="wide text-xl">{now}</span>{next && <span className="font-bold text-success">{t(`jadi ${after}`, `to ${after}`)}</span>}</p>
          <div aria-hidden className="relative mt-1 h-4 overflow-hidden rounded-pill border-2 border-line-input bg-surface-sunken">
            {next && <div className="absolute inset-y-0 left-0 bg-tile-valid" style={{ width: `${(after / most) * 100}%` }} />}<div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${(now / most) * 100}%` }} />
          </div>
          <ol className="mt-3">{cat.engine.map((e, i) => (
            <li key={e.name[1]} className={clsx("flex items-center gap-3 border-b border-line py-2 last:border-0", i === stage && "font-bold")}>
              <span aria-hidden className={clsx("grid size-7 shrink-0 place-items-center rounded-pill text-sm font-bold", i < stage ? "bg-success text-on-accent" : i === stage ? "bg-accent text-on-accent" : "bg-surface-sunken text-muted")}>{i < stage ? <Check className="size-4" strokeWidth={4} /> : i + 1}</span>
              <span className="grow">{t(...e.name)}</span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted">{i < stage ? t("Terpasang", "Fitted") : state.level < e.level ? <><Lock aria-hidden className="size-4" />Level {e.level}</> : <Price amount={cat.enginePrice(own.model, i + 1)} currency="coins" className="text-sm" />}</span>
            </li>))}</ol>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">{t("Tenaga lebih besar membantu di balapan, tetapi jarumnya naik lebih cepat. Oper gigi tepat waktu tetap paling menentukan.", "More power helps in races, but the needle climbs faster. Shifting on time still matters most.")}</p>
    </GameWindow>
  );
}
