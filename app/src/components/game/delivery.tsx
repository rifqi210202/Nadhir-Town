"use client";
import clsx from "clsx";
import { Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatTime } from "@/components/ui/format";
import { FuelIcon, ParcelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { CarCare, useStopText } from "./car-care";
import { seasonPay } from "@/game/climate";
import { SeasonBonus } from "./climate-window";
import { useEnergy } from "./energy";

/** Pick an errand for one of your cars. */
export function DeliveryWindow({ car, onClose, onGone, onCar }: { car: string; onCar: (id: string) => void; onClose: () => void; onGone: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), own = state.cars.find((c) => c.id === car);
  if (!own) return null;
  const Power = energy(own).Icon, stage = cat.tuned(own), quick = Math.round(Math.min(5, stage) * 5);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Antar barang", "Deliveries")}>
      <CarCare car={own} units={cat.deliveries[0].fuel} onUse={onCar} placed />
      <ul>{cat.deliveries.map((d) => { const locked = state.level < d.level, stop = carStop(state, own, now, d.fuel), short = stop && say(stop, own), name = t(...d.name); return (
        <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
          <ParcelIcon className={clsx("size-9 shrink-0", locked && "opacity-40 grayscale")} />
          <div className="min-w-0 grow">
            <p className="font-semibold">{name}</p>
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
              <span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4" />{formatTime(cat.deliveryMs(d, stage) / 1000, lang)}</span>
              <span className="inline-flex items-center gap-1"><Power className="size-4" /><span className="sr-only">{energy(own).Word}</span>{d.fuel}</span><span>+{d.xp} XP</span><SeasonBonus now={now} kind="delivery" id={d.id} /></p>
          </div>
          <Price amount={seasonPay(now, "delivery", d.id, d.coins)} currency="coins" />
          {locked ? <p className="inline-flex w-24 shrink-0 items-center justify-end whitespace-nowrap gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {d.level}</p>
            : <Button size="sm" className="w-24" disabled={!!short} loading={pending === d.id} aria-label={short ? `${name}, ${short.toLowerCase()}` : t(`Berangkat ${name}`, `Send on ${name}`)} onClick={async () => { if (await act("startDelivery", { id: uid(), delivery: d.id, car }, d.id)) onGone(); }}>{t("Berangkat", "Go")}</Button>}
        </li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Mobil tidak bisa dipakai sampai kembali. Bayarannya menunggu dan tidak akan hangus. Setiap bagian mesin yang sampai MAX memotong waktu 5%, paling banyak 25%${quick ? `. Mobil ini sudah ${quick}% lebih cepat` : ""}.`, `The car is busy until it is back. The pay waits for you and never spoils. Every engine part at MAX takes 5% off the time, up to 25%${quick ? `. This car is already ${quick}% quicker` : ""}.`)}</p>
    </GameWindow>
  );
}
