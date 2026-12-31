"use client";
import clsx from "clsx";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { BatteryIcon, FuelIcon } from "@/components/ui/game-icons";
import { isElectric } from "@/game/charge";
import { isEvRace } from "@/game/catalog";
import { tripOf, type OwnedCar, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";

/** Electric cars and the others race apart from each other. Everything inside a race window looks here which of the two is on. */
type Kind = { ev: boolean; /** Something that is still open belongs to one kind, so there is no choice. */ fixed: boolean; pick: (ev: boolean) => void; /** Where the cars of this kind are sold. */ onBuy?: (ev: boolean) => void };
const Context = createContext<Kind | null>(null);
/** Null outside of the race windows, where every car counts. */
export const useKind = () => useContext(Context);
export const RaceKind = Context.Provider;

let last: boolean | null = null;   // what was picked, until the page is loaded again
/** Which kind a race window opens with: that of the given car, else the last one, else the one you have a car for. */
export function useRaceKind(state: State, car: string | undefined, fixed: boolean | null, onBuy?: (ev: boolean) => void): Kind {
  const has = (ev: boolean) => state.cars.some((c) => isElectric(c) === ev), given = state.cars.find((c) => c.id === car);
  const [own, setOwn] = useState(() => (given ? isElectric(given) : last !== null && has(last) ? last : !has(false))), ev = fixed ?? own;
  return useMemo(() => ({ ev, fixed: fixed !== null, pick: (x) => { last = x; setOwn(x); }, onBuy }), [ev, fixed, onBuy]);
}
/** Your cars of the kind that is on. */
export function useRaceCars(): OwnedCar[] { const { state } = useGame(), kind = useKind(); return kind ? state.cars.filter((c) => isElectric(c) === kind.ev) : state.cars; }
/** The ones that are not away or at stake. */
export function useFreeCars(): OwnedCar[] { const { state } = useGame(), cars = useRaceCars(); return cars.filter((c) => !tripOf(state, c.id) && state.bet.open?.car !== c.id); }

/** What is still open in one of the tabs decides the kind there. */
export function openKind(state: State, tab: string): boolean | null {
  const id = tab === "prix" ? state.prix.open?.cup : tab === "pot" ? state.pot.open?.table : tab === "bet" ? state.bet.open?.rival : undefined; return id ? isEvRace(id) : null;
}

/** S152. The switch on top of every race window. */
export function KindSwitch() {
  const { state } = useGame(), { t } = useLang(), kind = useKind(); if (!kind) return null;
  const choices = [{ ev: false, Icon: FuelIcon, name: t("Mobil bensin", "Gasoline cars") }, { ev: true, Icon: BatteryIcon, name: t("Mobil listrik", "Electric cars") }];
  return (
    <div role="group" aria-label={t("Kelas balapan", "Kind of race")} className="mb-3 grid grid-cols-2 gap-1 rounded-md bg-hud p-1 short:mb-2">{choices.map(({ ev, Icon, name }) => { const on = kind.ev === ev, n = state.cars.filter((c) => isElectric(c) === ev).length; return (
      <button key={name} type="button" data-kind={ev ? "ev" : "gas"} aria-pressed={on} disabled={kind.fixed && !on} onClick={() => kind.pick(ev)}
        className={clsx("flex min-h-12 items-center justify-center gap-2 rounded-sm px-2 leading-5 select-none disabled:opacity-45 short:min-h-10", on ? "bg-linear-to-b from-cta-top to-cta text-on-cta" : "text-on-hud hover:bg-surface/15")}>
        <Icon className="size-7 shrink-0" /><span className="min-w-0 text-left"><b className="block">{name}</b><span className="block text-xs leading-4">{t(`${n} mobilmu`, `${n} of yours`)}</span></span></button>); })}</div>
  );
}

/** The races under the switch, or where to get a car for them. */
export function KindRoom({ children }: { children: ReactNode }) {
  const { t } = useLang(), kind = useKind(), cars = useRaceCars();
  if (!kind || cars.length || kind.fixed) return <><KindSwitch />{children}</>;
  const { ev, onBuy } = kind;
  return (
    <>
      <KindSwitch />
      <section aria-labelledby="no-kind" className="mx-auto flex max-w-110 flex-col items-center gap-2 py-6 text-center">{ev ? <BatteryIcon className="size-18" /> : <FuelIcon className="size-18" />}
        <h3 id="no-kind" className="wide text-xl">{ev ? t("Belum punya mobil listrik", "No electric car yet") : t("Belum punya mobil bensin", "No gasoline car yet")}</h3>
        <p>{ev ? t("Mobil listrik hanya balapan lawan mobil listrik. Beli satu di dealer Distrik EV, lalu semua balapan listrik terbuka untukmu.", "Electric cars only race other electric cars. Buy one from a dealer in the EV District, and all the electric races are open to you.") : t("Mobil bensin hanya balapan lawan mobil bensin. Beli satu di Toko, atau di dealer Distrik Bensin pada peta.", "Gasoline cars only race other gasoline cars. Buy one in the Shop, or from a dealer in the Petrol District on the map.")}</p>
        {onBuy && <Button className="mt-1" onClick={() => onBuy(ev)}>{ev ? t("Lihat dealer mobil listrik", "See the electric dealers") : t("Buka Toko", "Open the Shop")}</Button>}</section>
    </>
  );
}
