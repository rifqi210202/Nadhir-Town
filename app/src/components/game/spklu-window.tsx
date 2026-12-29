"use client";
import { Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { GameWindow } from "@/components/ui/game-window";
import { chargingAt, isElectric, type SpeedId } from "@/game/charge";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { BatteryRow, ChargerOffer, PowerMeter, SpeedPick } from "./charge";
import { SpkluScene } from "./spklu-art";

/** S151. The public charging station: every electric car you own with its battery, and the charger for at home. */
export function SpkluWindow({ onClose, onDealers }: { onClose: () => void; /** To the dealers of electric cars. */ onDealers: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), cars = state.cars.filter(isElectric), here = chargingAt(state, "spklu", now), [speed, setSpeed] = useState<SpeedId>("normal");
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("SPKLU", "Charging station")}>
      <div className="items-start gap-4 max-md:space-y-3 md:grid md:grid-cols-2 short:grid short:grid-cols-2 short:space-y-0">
        <div className="space-y-3"><SpkluScene cars={here} label={here.length ? t(`${here.length} mobilmu sedang mengecas di SPKLU`, `${here.length} of your cars charging at the station`) : t("SPKLU, tempat casnya kosong", "The charging station, all places are free")} />
          <p className="text-sm">{t("Makin cepat casnya, makin mahal. Bayar dengan koin atau gems. Mau gratis dan cepat? Bawa mobilnya ke dealer mereknya sendiri.", "The quicker, the more it costs, in coins or in gems. Free and quick? Take the car to the dealer of its own brand.")}</p></div>
        {cars.length ? <><section aria-labelledby="spklu-cars" className="md:row-span-2 short:row-span-2"><h3 id="spklu-cars" className="wide mb-2 text-lg text-accent">{t(`Mobil listrikmu (${cars.length})`, `Your electric cars (${cars.length})`)}</h3><SpeedPick value={speed} onChange={setSpeed} /><ul className="mt-2 space-y-2">{cars.map((c) => <BatteryRow key={c.id} car={c} now={now} speed={speed} />)}</ul></section>
          <section aria-labelledby="spklu-home" className="space-y-2"><h3 id="spklu-home" className="wide text-lg text-accent">{t("Cas di garasimu", "Charging at home")}</h3><PowerMeter /><ChargerOffer /></section></>
          : <EmptyState icon={Zap} title={t("Belum punya mobil listrik", "No electric car yet")} action={<Button onClick={onDealers}>{t("Lihat Distrik EV", "See the EV District")}</Button>}>{t("SPKLU hanya untuk mobil listrik. Belinya di 36 dealer di sekitar sini.", "The station is only for electric cars. The 36 dealers around it sell them.")}</EmptyState>}
      </div>
    </GameWindow>
  );
}
