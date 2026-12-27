"use client";
import clsx from "clsx";
import { Check, Dices, Lock, MapPin, RotateCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { Field } from "@/components/ui/field";
import { GameWindow } from "@/components/ui/game-window";
import { PlatePicture } from "@/components/ui/plate-picture";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { anyPlate, FREE_PLATE, isPlateText, PLATE_LONG, plates, plateStyle, plateWord, readPlate, regionOf, tidyPlate } from "@/game/plates";
import { useGame } from "@/game/store";

const card = "relative flex cursor-pointer select-none flex-col items-center gap-1 rounded-md border-2 border-line bg-surface p-1.5 text-center shadow-card hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** S60. What the plate says and how it looks. The letters are free, a look is bought once for the whole garage. */
export function PlateWindow({ car, onClose }: { car: string; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), c = state.cars.find((x) => x.id === car), worn = c?.fit?.plate, on = worn ? readPlate(worn) : null;
  const [typed, setTyped] = useState(() => on?.text ?? anyPlate(Math.random)), [style, setStyle] = useState(on?.style.id ?? FREE_PLATE), [behind, setBehind] = useState(false);
  if (!c) return null;
  const name = cat.carModel(c.model).name, text = typed.trim(), good = isPlateText(text), shown = good ? text : "GG", word = plateWord(style, shown), l = plateStyle(style), has = (id: string) => id === FREE_PLATE || state.plates.includes(id);
  const bought = has(style), locked = !bought && state.level < l.level, money = l.credits ? "credits" : "coins", price = l.credits ?? l.coins ?? 0, short = !bought && state[money] < price, same = good && worn === word, town = regionOf(text);
  const fit = async () => { if (await act("fitPlate", { car, plate: word }, `plate-${word}`)) toast({ tone: "reward", title: t(`Pelat ${text} terpasang`, `Plate ${text} is on`), detail: t(`Di depan dan belakang ${name}.`, `On the front and the back of your ${name}.`) }); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Pelat nomor ${name}`, `Number plate for ${name}`)}
      footer={<>{same ? <Button variant="secondary" className="mr-auto" loading={pending === "plate-off"} onClick={() => act("fitPlate", { car, plate: cat.STANDARD_RIM }, "plate-off")}>{t("Lepas pelat", "Take it off")}</Button>
          : <p className="mr-auto flex items-center gap-2 font-semibold">{bought ? t("Gratis", "Free") : <Price amount={price} currency={money} />}</p>}
        <Button confirm disabled={!good || same || locked || short} loading={pending === `plate-${word}`} onClick={fit}>{same ? t("Sedang dipakai", "On the car") : locked ? t(`Terbuka di level ${l.level}`, `Opens at level ${l.level}`) : short ? (money === "coins" ? t("Koin kurang", "Not enough coins") : t("Gems kurang", "Not enough gems")) : bought ? t("Pasang", "Put it on") : t("Beli dan pasang", "Buy and put on")}</Button></>}>
      <div className="items-start gap-4 max-md:space-y-3 md:grid md:grid-cols-2 short:grid short:grid-cols-2 short:space-y-0">
        <div className="space-y-3 short:space-y-2">
          <div className="relative"><CarStage tall model={c.model} paint={c.paint} rim={c.rim} fit={{ ...c.fit, plate: word }} view={behind ? "rear" : "show"} label={t(`${name} dengan pelat ${shown}`, `${name} with plate ${shown}`)} className="rounded-md" carClass="max-w-52 md:max-w-none short:max-w-44!" />
            <Button size="sm" variant="secondary" className="absolute right-2 bottom-2 max-md:w-11 max-md:px-0" aria-label={behind ? t("Lihat dari depan", "See the front") : t("Lihat dari belakang", "See the back")} onClick={() => setBehind(!behind)}><RotateCw aria-hidden className="size-4" /><span className="max-md:hidden">{behind ? t("Lihat depan", "Front") : t("Lihat belakang", "Back")}</span></Button></div>
          <PlatePicture word={word} label={t(`Pelat ${shown}, ${l.name[0]}`, `Plate ${shown}, ${l.name[1]}`)} className="mx-auto max-w-64 drop-shadow-md md:max-w-80 short:max-w-52" />
        </div>
        <div className="space-y-3">
          <div><div className="flex items-start gap-2"><Field className="min-w-0 grow" label={t("Tulisan di pelat", "What it says")} value={typed} maxLength={PLATE_LONG + 4} autoComplete="off" autoCapitalize="characters" spellCheck={false} enterKeyHint="done" onChange={(e) => setTyped(tidyPlate(e.target.value))} error={good ? undefined : t("Tulis paling sedikit satu huruf atau angka.", "Type at least one letter or digit.")} hint={t(`Huruf dan angka, paling banyak ${PLATE_LONG}.`, `Letters and digits, up to ${PLATE_LONG}.`)} />
            <Button variant="secondary" className="mt-6 shrink-0" onClick={() => setTyped(anyPlate(Math.random))}><Dices aria-hidden className="size-5" />{t("Acak", "Random")}</Button></div>
            <p role="status" className="flex min-h-5 items-center gap-1 text-sm font-semibold">{town && <><MapPin aria-hidden className="size-4 text-accent" />{t(`Mobil dari ${town}`, `A car from ${town}`)}</>}</p></div>
          <fieldset className="grid grid-cols-3 gap-1.5 md:gap-2"><legend className="mb-1 text-sm font-semibold">{t("Model pelat, sekali beli untuk semua mobil", "Look, bought once for all your cars")}</legend>
            {plates.map((p) => { const lock = !has(p.id) && state.level < p.level; return (
              <label key={p.id} className={card}><input type="radio" name="plate" className="sr-only" checked={style === p.id} onChange={() => setStyle(p.id)} /><PlatePicture word={plateWord(p.id, "GG 88")} className={clsx(lock && "opacity-60")} /><span className="text-sm leading-4 font-bold">{t(...p.name)}</span>
                <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">{on?.style.id === p.id ? <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Dipakai", "On")}</> : p.id === FREE_PLATE ? t("Gratis", "Free") : has(p.id) ? t("Punya", "Owned") : lock ? <><Lock aria-hidden className="size-4" />Level {p.level}</> : <Price amount={p.credits ?? p.coins ?? 0} currency={p.credits ? "credits" : "coins"} className="text-sm" />}</span></label>); })}
          </fieldset>
        </div>
      </div>
    </GameWindow>
  );
}
