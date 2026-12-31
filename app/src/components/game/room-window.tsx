"use client";
import clsx from "clsx";
import { Check, Lock, ScrollText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { newStyles, ownsStyle } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";
import { RoomPicture } from "./art";

const kinds = [["floor", "Lantai", "Floor"], ["wall", "Dinding", "Walls"]] as const;

/** S10, the room itself. Trying is free; one button pays for what is new and puts it in. `loft` does the same for the second floor. */
export function RoomWindow({ loft, onClose }: { loft?: boolean; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = loft ? state.loft.room : state.room, [room, setRoom] = useState(now), car = state.cars.find((c) => c.place) ?? state.cars[0];
  const fresh = newStyles(state, room), price = fresh.reduce((sum, x) => sum + x.price, 0), level = Math.max(1, ...fresh.map((x) => x.level)), story = fresh.find((x) => x.chain), locked = state.level < level, short = state.coins < price;
  const done = room.floor === now.floor && room.wall === now.wall, tag = `room-${room.floor}-${room.wall}`, floor = cat.roomStyle(room.floor), wall = cat.roomStyle(room.wall);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={loft ? t("Ruangan lantai 2", "Room on the second floor") : t("Ruangan", "Room")}
      footer={<>
        <p role="status" className="mr-auto flex flex-wrap items-center gap-x-2 font-semibold select-none">{done ? <><Check aria-hidden className="size-5 text-success" strokeWidth={3} />{t("Sedang terpasang", "This is in place")}</> : story ? t(`Hadiah cerita ${cat.chain(story.chain!).name[0]}`, `Reward of the story ${cat.chain(story.chain!).name[1]}`) : price ? <Price amount={price} currency="coins" /> : t("Sudah milikmu", "Already yours")}</p>
        <Button confirm disabled={done || !!story || locked || short} loading={pending === tag} onClick={() => act(loft ? "decorateLoft" : "decorate", { room }, tag)}>{done ? t("Terpasang", "In place") : story ? t("Tamatkan ceritanya", "Finish the story") : locked ? t(`Terbuka di level ${level}`, `Opens at level ${level}`) : short ? t("Koin kurang", "Not enough coins") : price ? t("Beli dan pasang", "Buy and fit") : t("Pasang", "Fit")}</Button>
      </>}>
      <div className="gap-4 max-md:space-y-3 md:grid md:grid-cols-2">
        <div className="z-10 max-md:sticky max-md:-top-4 max-md:-mt-4 max-md:bg-surface max-md:pt-4 max-md:pb-1 md:sticky md:top-0 md:self-start">
          <div role="img" aria-label={t(`Pratinjau garasi: lantai ${floor.name[0]}, dinding ${wall.name[0]}`, `Preview: ${floor.name[1]} floor, ${wall.name[1]} walls`)} className="grid place-items-center overflow-hidden rounded-md bg-scene-ground py-2">
            <div className="relative w-56 md:w-full"><RoomPicture n={6} floor={room.floor} wall={room.wall} className="block w-full" /><div className="absolute top-[42%] left-[33%] w-[36%]"><CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="front" /></div></div>
          </div>
        </div>
        <div className="space-y-4">{kinds.map(([kind, id, en]) => (
          <fieldset key={kind}><legend className="wide mb-1.5 text-base">{t(id, en)}</legend>
            <div className="grid grid-cols-3 gap-2">{cat.roomStyles.filter((x) => x.kind === kind).map((x) => {
              const mine = ownsStyle(state, x), chain = "chain" in x, lock = !mine && !chain && state.level < x.level;
              return (
                <label key={x.id} className="relative flex cursor-pointer flex-col items-center gap-1 rounded-md border-2 border-line bg-surface px-1 py-1.5 text-center shadow-card select-none hover:border-accent has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                  <input type="radio" name={kind} className="sr-only max-md:scroll-mt-60 short:scroll-mt-16" checked={room[kind] === x.id} onChange={() => setRoom((r) => ({ ...r, [kind]: x.id }))} />
                  <RoomPicture floor={kind === "floor" ? (x.id as cat.RoomStyleId<"floor">) : room.floor} wall={kind === "wall" ? (x.id as cat.RoomStyleId<"wall">) : room.wall} className={clsx("w-full max-w-24", !mine && (lock || chain) && "opacity-60")} />
                  <span className="text-sm leading-4 font-bold">{t(x.name[0], x.name[1])}</span>
                  <span className="mt-auto flex min-h-5 items-center gap-1 text-sm font-semibold text-muted">
                    {now[kind] === x.id ? <><Check aria-hidden className="size-4 text-success" strokeWidth={3} />{t("Terpasang", "In place")}</> : mine ? t("Punya", "Owned") : chain ? <><ScrollText aria-hidden className="size-4" />{t("Hadiah", "Reward")}</> : lock ? <><Lock aria-hidden className="size-4" />Level {x.level}</> : <Price amount={x.price} currency="coins" className="text-sm" />}
                  </span>
                </label>);
            })}</div></fieldset>))}</div>
      </div>
    </GameWindow>
  );
}
