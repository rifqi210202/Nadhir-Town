"use client";
import { ArrowRight, Lock, Warehouse } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";
import { useToast } from "@/components/ui/toast";
import { LandPicture } from "./art";

/** The plot next to the garage: what it is, what it costs, and the button that buys it. Shown from the sign on the land and from Edit. */
export function LandOffer({ onBought }: { onBought: () => void }) {
  const { state, act } = useGame(), [busy, setBusy] = useState(false), { t } = useLang(), toast = useToast(), own = cat.lots[state.lot], next = cat.lots[state.lot + 1];
  if (!next) return <EmptyState icon={Warehouse} title={t("Semua lahan sudah milikmu", "All the land is yours")}>{t(`Garasimu sudah ${own.size} x ${own.size} petak, paling luas yang ada.`, `Your garage is ${own.size} x ${own.size} tiles, as big as it gets.`)}</EmptyState>;
  const low = state.level < next.level, short = next.price - state.coins, extra = next.size ** 2 - own.size ** 2;
  // The window closes after buying. The short wait keeps the second tap of a double tap out of the garage behind it.
  const buy = async () => { setBusy(true); await new Promise((done) => setTimeout(done, 400)); const ok = await act("expand", { to: state.lot + 1 }, "expand"); setBusy(false); if (ok) { onBought(); toast({ tone: "reward", title: t("Lahan ini milikmu", "This land is yours"), detail: t(`Garasimu sekarang ${next.size} x ${next.size} petak.`, `Your garage is now ${next.size} x ${next.size} tiles.`) }); } };
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-md border-2 border-line bg-scene-ground"><LandPicture n={own.size} next={next.size} floor={state.room.floor} wall={state.room.wall} className="mx-auto block h-52 w-full" /></div>
      <p className="wide flex flex-wrap items-center gap-2 text-lg"><span>{own.size} x {own.size}</span><ArrowRight aria-hidden className="size-5 text-accent" /><span className="sr-only">{t("menjadi", "to")}</span><span className="text-accent">{next.size} x {next.size}</span><span className="rounded-pill bg-success-soft px-3 font-sans text-sm font-bold text-success">+{extra} {t("petak", "tiles")}</span></p>
      <p className="text-muted">{t("Barang dan mobilmu tetap di tempatnya. Tembok dan jalan ikut bergeser.", "Your things and cars stay where they are. The walls and the road move along.")}</p>
      <div><p className="mb-1 text-sm font-semibold">{t(`Lahan ke-${state.lot + 1} dari ${cat.lots.length} sudah milikmu`, `You own ${state.lot + 1} of ${cat.lots.length} plots`)}</p>
        <div aria-hidden className="flex gap-1">{cat.lots.map((l, i) => <span key={l.size} className={`h-3 grow rounded-pill border border-line-input ${i <= state.lot ? "bg-tile-valid" : "bg-surface-sunken"}`} />)}</div></div>
      <div className="flex flex-wrap items-center gap-3 rounded-md bg-accent-soft p-3"><Price amount={next.price} currency="coins" className="text-lg" />
        <Button className="ml-auto" confirm={!low && short <= 0} disabled={low || short > 0} loading={busy} onClick={buy}>{low ? <><Lock aria-hidden className="size-4" />{t(`Butuh level ${next.level}`, `Needs level ${next.level}`)}</> : short > 0 ? t("Koin kurang", "Not enough coins") : t("Beli lahan ini", "Buy this land")}</Button></div>
    </div>
  );
}
export function LandWindow({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  return <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Lahan dijual", "Land for sale")}><LandOffer onBought={onClose} /></GameWindow>;
}
