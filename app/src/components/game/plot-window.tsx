"use client";
import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import { TUTORIAL_DONE } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { hasLand, landOf, type LandId } from "@/game/land";
import { play } from "@/game/sound";
import { useGame } from "@/game/store";
import { LandPicture } from "./plot-art";

/** S143. A plot for sale: what will stand there, and what it costs. */
export function PlotWindow({ id, onClose, onBuy }: { id: LandId; onClose: () => void; /** Right when the button is pressed. */ onBuy?: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), l = landOf(id);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Lahan dijual", "Land for sale")} footer={<><p className="flex min-w-0 grow items-center gap-1.5 text-sm">{t("Koinmu", "You have")} <Price amount={state.coins} currency="coins" /></p><Button loading={pending === `land-${id}`} onClick={async () => { onBuy?.(); if (await act("buyLand", { id }, `land-${id}`)) play("prize"); }}>{t("Beli lahan", "Buy the land")}<Price amount={l.price} currency="coins" className="text-on-cta!" /></Button></>}>
      <div data-land={id}><div className="rounded-lg bg-linear-to-b from-sky to-[#8fce55] p-2"><LandPicture id={id} className="mx-auto h-44 max-w-full short:h-28" /></div>
        <h3 className="wide mt-3 text-xl leading-7">{t(...l.name)}</h3><p className="mt-1">{t(...l.says)}</p>
        <p className="mt-3 flex items-start gap-2 rounded-md bg-accent-soft p-2.5 text-sm"><MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />{t("Setelah lahannya kamu beli, gedungnya langsung berdiri di Peta kunjungan. Bayarnya cukup sekali.", "Once you buy the land, the building stands on the map of Places to visit right away. You pay only once.")}</p></div>
    </GameWindow>
  );
}

/** Shows a business only to somebody who owns its land. Below its level the window itself says when it opens. */
export function LandGate({ id, onClose, children }: { id: LandId; onClose: () => void; children: ReactNode }) {
  const { state } = useGame(), closed = state.tutorial < TUTORIAL_DONE || state.level < landOf(id).level;
  return closed || hasLand(state, id) ? children : <PlotWindow id={id} onClose={onClose} />;
}
