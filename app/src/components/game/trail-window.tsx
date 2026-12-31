"use client";
import { BatteryIcon } from "@/components/ui/game-icons";
import clsx from "clsx";
import { Check, Clock, Flag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatTime } from "@/components/ui/format";
import { FuelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop, tripOf, type Drawn, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { block, trailNow, type Stop } from "@/game/trail";
import { ItemPicture } from "./art";
import { StopIcon, TrailPicture } from "./trail-map";
import { BlockWindow, PackLine, TrailShop, type Spot } from "./trail-stops";
import { useEnergy } from "./energy";

/** Shown after the last boss. */
export function Souvenir({ prize }: { prize: Drawn }) {
  const { t } = useLang(), it = cat.item(prize.item!);
  return (
    <div className="mt-3 flex items-center gap-3 rounded-md bg-accent-soft p-3"><div className="w-24 shrink-0 overflow-hidden rounded-md border-2 border-line"><ItemPicture item={it.id} /></div>
      <p className="text-sm font-bold">{prize.again ? t(`Petualangan tamat! ${it.name[0]} sudah kamu punya, jadi kamu mendapat ${cat.TRAIL.again} koin tambahan.`, `Adventure finished! You already have the ${it.name[1]}, so you get ${cat.TRAIL.again} extra coins.`) : t(`Petualangan tamat! ${it.name[0]} sekarang milikmu.`, `Adventure finished! The ${it.name[1]} ${it.name[1].endsWith("s") ? "are" : "is"} yours.`)}</p></div>
  );
}

/** S21. A new map every two weeks. The prizes are always shown before you choose a road. */
export function TrailWindow({ onClose, onBoss }: { onClose: () => void; onBoss: (id: string) => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), trail = trailNow(state, now), { map, steps, at, here, picks, season } = trail, active = Math.min(2, Math.floor(at / 10));
  const [look, setLook] = useState<number | null>(null), part = look ?? active, say = useStopText(), closed = state.level < cat.TRAIL.level;
  const need = here?.[0].fuel ?? 0, out = (c: OwnedCar) => !!tripOf(state, c.id) || state.bet.open?.car === c.id, [driver, setDriver] = useState(() => (nextCar(state.cars, (c) => !!c.place && !carStop(state, c, now, need)) ?? nextCar(state.cars, (c) => !carStop(state, c, now, need)) ?? state.cars.find((c) => !out(c)) ?? state.cars[0]).id), car = state.cars.find((c) => c.id === driver) ?? state.cars[0], mine = state.items.some((i) => i.item === map.souvenir), souvenir = cat.item(map.souvenir);
  const [spot, setSpot] = useState<Spot | null>(null);
  const name = (s: Stop) => (s.kind === "block" ? t(...block(s.block!).name) : s.kind === "shop" ? t("Toko di pinggir jalan", "Shop by the road") : s.kind === "boss" ? cat.racer(s.boss!).name : s.kind === "fuel" ? t("Pom bensin", "Fuel stop") : s.kind === "chest" ? (s.credits ? t("Peti gems", "Gem chest") : t("Peti harta", "Treasure chest")) : t("Rehat di warung", "Roadside stop"));
  const gains = (s: Stop) => [s.coins && t(`${s.coins} koin`, `${s.coins} coins`), s.credits && t(`${s.credits} gems`, `${s.credits} ${s.credits === 1 ? "gem" : "gems"}`), s.tank && `${s.tank} ${energy(car).word}`].filter(Boolean).join(", ");
  const tell = (s: Stop) => `${name(s)}, ${gains(s) || t("jeriken, tali derek, dan bekal", "fuel, tow ropes and lunch")}, ${t(`biaya ${s.fuel} ${energy(car).word}`, `costs ${s.fuel} ${energy(car).word}`)}`;
  const go = async (pick: number) => { const s = here?.[pick]; if (!s || closed) return; setLook(null); if (s.kind === "boss") onBoss(s.boss!); else if (s.kind === "block" || s.kind === "shop") setSpot({ season, step: at, pick, stop: s }); else if (!carStop(state, car, now, s.fuel)) await act("travel", { season, step: at, pick, car: car.id }, "trail"); };
  if (spot) { const Next = spot.stop.kind === "shop" ? TrailShop : BlockWindow; return <Next key={spot.step} spot={spot} map={map} driver={car.id} onDriver={setDriver} onClose={() => setSpot(null)} />; }
  const verb = (s: Stop) => (s.kind === "boss" ? t("Tantang", "Race") : s.kind === "block" ? t("Hadapi", "Face it") : s.kind === "shop" ? t("Mampir", "Visit") : t("Jalan", "Drive"));
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(`Petualangan: ${map.name[0]}`, `Adventure: ${map.name[1]}`)}>
      <div className="items-start gap-4 max-lg:space-y-3 lg:grid lg:grid-cols-[17fr_10fr] short:grid short:grid-cols-[1.1fr_1fr] short:gap-3 short:space-y-0">
        <div>
          <div role="group" aria-label={t("Bagian peta", "Parts of the map")} className="mb-2 grid grid-cols-3 gap-2">{map.parts.map((p, i) => <button key={p[1]} type="button" aria-pressed={part === i} onClick={() => setLook(i)} className={clsx("flex min-h-11 short:min-h-9 items-center justify-center gap-1 rounded-md border-2 px-1 text-sm short:text-xs leading-4 font-bold", part === i ? "border-accent bg-accent text-on-accent" : "border-line bg-surface hover:border-accent")}>{at >= (i + 1) * 10 && <Check aria-hidden className="size-4 shrink-0" strokeWidth={4} />}{t(...p)}</button>)}</div>
          <TrailPicture key={`${season}-${part}`} map={map} part={part} steps={steps} picks={picks} at={closed ? -1 : at} car={car} label={tell} onPick={go} />
        </div>
        <section aria-labelledby="next">
          <p className="mb-2 flex flex-wrap items-center gap-x-3 text-sm text-muted"><span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4" />{t(`Peta berganti dalam ${days(trail.endsAt - now, lang)}`, `The map changes in ${days(trail.endsAt - now, lang)}`)}</span></p>
          <div className="mb-3 flex items-center gap-2"><Flag aria-hidden className="size-5 text-accent" /><div role="progressbar" aria-label={t("Perjalanan", "Journey")} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={at} className="h-3 grow overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full bg-tile-valid" style={{ width: `${(at / steps.length) * 100}%` }} /></div><span className="text-sm">{at} {t("dari", "of")} {steps.length}</span></div>
          {closed ? <EmptyState icon={Flag} title={t(`Terbuka di level ${cat.TRAIL.level}`, `Opens at level ${cat.TRAIL.level}`)}>{t("Selesaikan beberapa pekerjaan dulu, lalu kembali ke sini.", "Finish a few jobs first, then come back.")}</EmptyState>
            : !here ? <EmptyState icon={Check} title={t("Petualangan tamat", "Adventure finished")}>{t("Peta baru datang setelah waktunya habis.", "A new map comes when the time is up.")}</EmptyState>
            : <><h3 id="next" className="wide text-lg">{here.length > 1 ? t("Persimpangan: pilih jalanmu", "A fork: pick your road") : here[0].kind === "boss" ? t("Jalan dihadang!", "The road is blocked!") : here[0].kind === "block" ? t("Ada rintangan!", "Something is in the way!") : here[0].kind === "shop" ? t("Ada toko di depan", "A shop ahead") : t("Titik berikutnya", "Next stop")}</h3>
              <ul>{here.map((s, i) => { const stop = s.kind === "boss" || s.kind === "block" || s.kind === "shop" ? null : carStop(state, car, now, s.fuel), short = stop && (stop === "fuel" ? energy(car).short : say(stop, car)); return (
                <li key={`${at}-${i}`} className="flex items-center gap-3 border-b border-line py-2 last:border-0"><StopIcon stop={s} className="size-10 shrink-0" />
                  <div className="min-w-0 grow"><p className="font-semibold">{name(s)}</p><p className="flex flex-wrap items-center gap-x-2 text-sm">{s.coins && <Price amount={s.coins} currency="coins" className="text-sm" />}{s.credits && <Price amount={s.credits} currency="credits" className="text-sm" />}{s.tank && <span className="inline-flex items-center gap-1 font-bold">{energy(car).electric ? <BatteryIcon className="size-5" /> : <FuelIcon className="size-5" />}+{s.tank}<span className="sr-only"> {energy(car).word}</span></span>}</p>
                    <p className="text-sm text-muted">{s.fuel ? t(`Biaya ${s.fuel} ${energy(car).word}`, `Costs ${s.fuel} ${energy(car).word}`) : t("Tanpa biaya", "Free")}</p></div>
                  <Button size="sm" disabled={!!short} loading={pending === "trail"} aria-label={`${short || verb(s)}: ${tell(s)}`} onClick={() => go(i)}>{short || verb(s)}</Button></li>); })}</ul><div className="mt-3 mb-2 flex"><CarSelect value={car.id} onChange={setDriver} units={need} /></div><CarCare car={car} units={Math.max(1, need)} onUse={setDriver} /></>}
          <PackLine className="mt-3 rounded-md border-2 border-line bg-surface p-2" />
          <div className="mt-3 flex items-center gap-3 rounded-md bg-accent-soft p-2"><div className="w-24 shrink-0 overflow-hidden rounded-md border-2 border-line"><ItemPicture item={souvenir.id} /></div>
            <p className="text-sm"><span className="block font-bold">{t(`Hadiah akhir: ${souvenir.name[0]}`, `Final prize: ${souvenir.name[1]}`)}</span>{mine ? t(`Sudah kamu punya, jadi berikutnya diganti ${cat.TRAIL.again} koin.`, `You have it already, so next time it is ${cat.TRAIL.again} coins.`) : t("Tidak dijual di toko.", "Not sold in the shop.")}</p></div>
        </section>
      </div>
    </GameWindow>
  );
}
const days = (ms: number, lang: "id" | "en") => { const d = Math.floor(ms / 86_400_000); return d ? (lang === "id" ? `${d} hari` : `${d} ${d === 1 ? "day" : "days"}`) : formatTime(ms / 1000, lang); };
