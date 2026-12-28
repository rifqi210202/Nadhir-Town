"use client";
import clsx from "clsx";
import { Clock, Lock } from "lucide-react";
import { useEffect, useRef, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { CarStage } from "@/components/ui/car-stage";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { CamIcon, ChipIcon, DynoIcon, ExhaustIcon, FilterIcon, InjectorIcon, PistonIcon, RadiatorIcon, TurboIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import * as cat from "@/game/catalog";
import { DYNO } from "@/game/dyno";
import { carPower, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";

export const tuneIcons: Record<cat.TuneId, ComponentType<{ className?: string }>> = { intake: FilterIcon, exhaust: ExhaustIcon, cooling: RadiatorIcon, ecu: ChipIcon, injector: InjectorIcon, turbo: TurboIcon, cam: CamIcon, block: PistonIcon };

/** The level of a part as five lamps. The one that is being worked on blinks. */
export const Pips = ({ level, busy }: { level: number; busy?: boolean }) => <span aria-hidden className="flex gap-0.5">{cat.TUNE.ms.map((_, i) => <span key={i} className={clsx("h-1.5 w-2.5 rounded-pill border border-line-input", i < level ? "bg-tile-valid" : busy && i === level ? "bg-fuel motion-safe:animate-pulse" : "bg-surface")} />)}</span>;

/** The part this car has in the workshop, with the time that is left and the way to skip it. Nothing when there is none. */
export function EngineWork({ car }: { car: OwnedCar }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), w = car.work;
  if (!w) return null;
  const p = cat.tune(w.part), Icon = tuneIcons[w.part], left = Math.max(0, w.endsAt - now), gems = cat.tuneRush(left), done = Math.min(100, Math.max(0, Math.round(((now - w.startedAt) / (w.endsAt - w.startedAt)) * 100))), poor = state.credits < gems;
  return (
    <section aria-label={t(`Upgrade mesin ${cat.carModel(car.model).name}`, `Engine upgrade of the ${cat.carModel(car.model).name}`)} className="mb-2 rounded-md border-2 border-accent bg-accent-soft px-2.5 py-1.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><Icon className="size-8 shrink-0" />
        <div className="min-w-40 grow basis-0 text-sm leading-4.5"><p className="font-bold">{t(`${p.name[0]} ke level ${w.to}`, `${p.name[1]} to level ${w.to}`)}</p><p role="timer">{t("Selesai dalam", "Done in")} <b className="whitespace-nowrap tabular-nums">{formatTime(left / 1000, lang)}</b></p></div>
        {/* It appears near where the upgrade was paid, so a double click must not spend gems. */}
        <Button size="sm" variant="secondary" disabled={poor || !left || now - w.startedAt < 1200} loading={pending === "tune-rush"} onClick={() => act("tuneRush", { car: car.id }, "tune-rush")}>{poor ? t("Gems kurang", "Too few gems") : t("Selesaikan sekarang", "Finish now")} <Price amount={gems} currency="credits" /></Button></div>
      <div role="progressbar" aria-label={t("Pengerjaan", "Progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={done} className="mt-1.5 h-2 overflow-hidden rounded-pill border border-line-input bg-surface"><div className="h-full rounded-pill bg-accent" style={{ width: `${done}%` }} /></div>
    </section>
  );
}

/** Fits parts as soon as their time is up and says so, also for what got done while the game was closed. `wait` holds it back. */
export function useTuneDone(wait: boolean) {
  const { state, act } = useGame(), { t } = useLang(), now = useNow(1000), toast = useToast(), seen = useRef(state.cars), due = state.cars.some((c) => c.work && now >= c.work.endsAt);
  useEffect(() => { if (due && !wait) void act("tuneDone", {}, "tune-done"); }, [due, wait, now, act]);
  useEffect(() => {
    for (const c of state.cars) {
      const before = seen.current.find((x) => x.id === c.id), w = before?.work; if (!w || c.work || (c.tune?.[w.part] ?? 0) < w.to) continue;
      const p = cat.tune(w.part), name = cat.carModel(c.model).name;
      toast({ tone: "reward", title: t(`${p.name[0]} level ${w.to} terpasang`, `${p.name[1]} level ${w.to} fitted`), detail: t(`${name} sekarang ${carPower(c)} HP, naik ${carPower(c) - carPower(before)} HP.`, `The ${name} now has ${carPower(c)} HP, ${carPower(c) - carPower(before)} more.`) });
    }
    seen.current = state.cars;
  }, [state.cars, t, toast]);
}

/** S09, performance. Eight parts with five levels each. Every level costs coins and takes hours. */
export function EngineWindow({ car, onClose, onDyno }: { car: string; onClose: () => void; /** To the dyno, to see what an upgrade brought. */ onDyno: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), own = state.cars.find((c) => c.id === car);
  if (!own) return null;
  const name = cat.carModel(own.model).name, stage = cat.tuned(own), now = carPower(own), most = cat.powerAt(own.model, cat.tunes.length), gain = cat.powerAt(own.model, stage + 1 / cat.TUNE.max) - now;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Mesin ${name}`, `${name} engine`)}>
      <div className="grid items-start gap-4 md:grid-cols-[1fr_2fr]">
        <div>
          <CarStage model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} label={name} className="rounded-md" carClass="max-w-52 md:max-w-none" />
          <p role="status" className="mt-3 flex flex-wrap items-baseline gap-x-2"><span className="text-muted">{t("Tenaga", "Power")}</span><span className="wide text-xl whitespace-nowrap">{now} HP</span><span className="ml-auto text-sm text-muted">{stage < cat.tunes.length ? t(`maksimal ${most} HP`, `up to ${most} HP`) : "MAX"}</span></p>
          <div aria-hidden className="mt-1 h-4 overflow-hidden rounded-pill border-2 border-line-input bg-surface-sunken"><div className="h-full bg-accent" style={{ width: `${(now / most) * 100}%` }} /></div>
          {state.level >= DYNO.level && <Button variant="secondary" className="mt-3 w-full" onClick={onDyno}><DynoIcon className="size-7" />{t("Uji tenaga", "Power test")}</Button>}
          <p className="mt-2 text-sm text-muted">{t(`Satu bagian dikerjakan dalam satu waktu per mobil, dan mobilnya tetap bisa dipakai. Tidak mau menunggu? ${cat.TUNE.gems} gems untuk setiap jam yang tersisa.`, `One part at a time per car, and you can keep driving it. No time to wait? ${cat.TUNE.gems} gems for every hour that is left.`)}</p>
        </div>
        <div>
          <EngineWork car={own} />
          <ul>{cat.tunes.map((p) => {
            const at = own.tune?.[p.id] ?? 0, Icon = tuneIcons[p.id], to = at + 1, busy = own.work?.part === p.id, max = at === cat.TUNE.max, locked = state.level < p.level, price = max ? 0 : cat.tunePrice(own.model, p.id, to), poor = state.coins < price;
            return (
              <li key={p.id} className="flex items-center gap-3 border-b border-line py-2 last:border-0">
                <Icon className={clsx("size-10 shrink-0", locked && "opacity-60")} />
                <div className="min-w-0 grow leading-5"><p className="flex flex-wrap items-center gap-x-2"><b>{t(...p.name)}</b><Pips level={at} busy={busy} /><span className="sr-only">Level {at} {t("dari", "of")} {cat.TUNE.max}</span></p>
                  <p className="text-sm text-muted">{max ? t(...p.note) : <span className="inline-flex flex-wrap items-center gap-x-2"><b className="text-success">+{gain} HP</b><span className="inline-flex items-center gap-1"><Clock aria-hidden className="size-4" />{formatTime(cat.TUNE.ms[at] / 1000, lang)}</span>{!locked && poor && <span className="text-danger">{t("Koin kurang", "Not enough coins")}</span>}</span>}</p></div>
                {max ? <span className="shrink-0 font-bold text-success">MAX</span> : busy ? <span className="shrink-0 text-sm font-bold text-accent">{t("Dikerjakan", "In progress")}</span> : locked ? <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {p.level}</span>
                  : <Button size="sm" className="shrink-0" disabled={poor || !!own.work} loading={pending === `tune-${p.id}`} aria-label={t(`Upgrade ${p.name[0]} ke level ${to}, ${formatAmount(price, lang)} koin`, `Upgrade ${p.name[1]} to level ${to}, ${formatAmount(price, lang)} coins`)} onClick={() => act("tuneUp", { car, part: p.id, to }, `tune-${p.id}`)}><Price amount={price} currency="coins" className={poor || own.work ? undefined : "text-on-cta"} /></Button>}
              </li>);
          })}</ul>
        </div>
      </div>
    </GameWindow>
  );
}
