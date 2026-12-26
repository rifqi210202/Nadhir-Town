"use client";
import clsx from "clsx";
import * as cat from "@/game/catalog";
import { tank } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";
import { Button } from "./button";
import { Price } from "./currency";
import { formatTime } from "./format";
import { FuelIcon } from "./game-icons";

/** How much is in the tank, when the next unit comes, and a way to fill it. */
export function FuelPanel({ now }: { now: number }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), fuel = tank(state, now), dry = fuel.amount < cat.FUEL.perRace;
  return (
    <div className="mb-3 flex items-center gap-3 rounded-md border-2 border-line bg-surface-sunken px-3 py-2">
      <FuelIcon className="size-8 shrink-0" />
      <div className="min-w-0 grow leading-5">
        <p className="font-bold">{t(`Bensin ${fuel.amount} dari ${fuel.cap}`, `Fuel ${fuel.amount} of ${fuel.cap}`)}</p>
        <p className={clsx("text-sm", dry ? "text-danger" : "text-muted")}>{fuel.next ? t(`Tambah 1 dalam ${formatTime((fuel.next - now) / 1000, lang)}`, `One more in ${formatTime((fuel.next - now) / 1000, lang)}`) : t("Tangki penuh", "The tank is full")}</p>
      </div>
      {fuel.next && <Button size="sm" variant="secondary" disabled={state.credits < cat.FUEL.refillCredits} loading={pending === "refuel"} onClick={() => act("refuel", {})}>{t("Isi penuh", "Fill up")} <Price amount={cat.FUEL.refillCredits} currency="credits" /></Button>}
    </div>
  );
}
