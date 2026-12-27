"use client";
import clsx from "clsx";
import { Check, Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { pale } from "@/components/ui/car-3d";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { useToast } from "@/components/ui/toast";
import { useLang } from "@/game/i18n";
import { carSets, setCount, setState, type CarSet } from "@/game/sets";
import { useGame } from "@/game/store";
import { SetBadge, setLook } from "./set-badge";

const rank = { ready: 0, open: 1, claimed: 2 };

/** S74. The car sets: which cars belong together, which of them you have had, and the reward for all of them. */
export function SetsTab({ last, onLook }: { /** The car that was looked at from here. */ last: { set: string; car: string | null } | null; onLook: (set: string, car: string) => void }) {
  const { state } = useGame(), { t } = useLang(), list = useRef<HTMLUListElement>(null), back = useRef(last);
  // What waits comes first, then the ones that are nearly complete. The order stays while the window is open, so nothing jumps away under a finger.
  const [order] = useState(() => [...carSets].sort((a, b) => rank[setState(state, a)] - rank[setState(state, b)] || setCount(state, b) / b.cars.length - setCount(state, a) / a.cars.length)), done = carSets.filter((x) => setState(state, x) !== "open").length;
  useEffect(() => { const x = back.current, card = x && list.current?.querySelector<HTMLElement>(`[data-set="${x.set}"]`); if (!card) return; (x.car && card.querySelector<HTMLElement>(`[data-set-car="${x.car}"]`) || card).focus({ preventScroll: true }); card.scrollIntoView({ block: "nearest" }); }, []);
  return (
    <>
      <p className="mb-3">{t(`${done} dari ${carSets.length} koleksi lengkap. Kumpulkan semua mobil dalam satu koleksi untuk mendapat hadiahnya. Mobil dihitung begitu pernah jadi milikmu, jadi boleh dijual lagi.`, `${done} of ${carSets.length} sets complete. Collect every car of a set to get its reward. A car counts once it has been yours, so you may sell it again.`)}</p>
      <ul ref={list} aria-label={t("Koleksi mobil", "Car sets")} className="grid gap-3 md:grid-cols-2 short:grid-cols-2">{order.map((x) => <SetCard key={x.id} x={x} onLook={(car) => onLook(x.id, car)} />)}</ul>
    </>
  );
}

function SetCard({ x, onLook }: { x: CarSet; onLook: (car: string) => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), at = setState(state, x), n = setCount(state, x), name = t(...x.name), [light, deep] = setLook[x.id].color, next = x.cars.find((c) => !state.known.includes(c.id)), amount = (v: number) => formatAmount(v, lang), tag = `set-${x.id}`;
  const claim = async () => { if (await act("claimSet", { set: x.id }, tag)) toast({ tone: "reward", title: t(`Koleksi ${name} lengkap!`, `${name}: set complete!`), detail: t(`Kamu dapat ${amount(x.coins)} koin, ${x.credits} gems, dan ${amount(x.xp)} XP.`, `You got ${amount(x.coins)} coins, ${x.credits} gems and ${amount(x.xp)} XP.`) }); };
  return (
    <li data-set={x.id} data-state={at} tabIndex={-1} aria-label={name} className={clsx("flex flex-col overflow-hidden rounded-md border-3 bg-surface shadow-card", at === "ready" ? "border-cta" : at === "claimed" ? "border-success" : "border-line")}>
      <div className="relative flex items-center gap-2.5 px-2.5 py-1.5 text-surface" style={{ background: `linear-gradient(rgb(255 255 255 / .28), rgb(255 255 255 / .06) 46%, transparent 47%), linear-gradient(100deg, ${deep} 45%, ${light})` }}>
        <SetBadge id={x.id} className={clsx("size-13 shrink-0 drop-shadow-[0_2px_0_rgb(0_0_0/.3)] short:size-11", at === "ready" && "anim-hop")} />
        <div className="min-w-0 grow"><h3 className="wide lettering text-lg leading-5">{name}</h3><p className="text-sm leading-4 text-shadow-[0_1px_2px_rgb(0_0_0/.5)]" style={{ maxWidth: "85%" }}>{t(...x.note)}</p></div>
        {at === "claimed" && <span className="anim-pop absolute top-2 right-2 grid size-8 place-items-center rounded-pill border-2 border-surface bg-success text-on-success"><Check aria-hidden className="size-5" strokeWidth={4} /></span>}
      </div>
      <ul className="flex grow flex-wrap content-center justify-center gap-1 bg-surface-sunken p-1.5">{x.cars.map((c) => { const has = state.known.includes(c.id); return (
        <li key={c.id} className={x.cars.length > 4 ? "w-[calc((100%-1rem)/5)]" : "w-[calc((100%-0.75rem)/4)]"}><button type="button" data-set-car={c.id} title={c.name} aria-label={`${c.name}, ${has ? t("sudah", "collected") : t("belum", "missing")}`} onClick={() => onLook(c.id)} className={clsx("relative block w-full overflow-hidden rounded-sm border-2 bg-linear-to-b hover:brightness-105", has ? "border-success from-sky to-surface" : "border-dashed border-line-input bg-surface")}>
          <CarSprite small model={c.id} paint={c.paint} className={clsx("-my-[6%]", !has && pale)} /><span aria-hidden className={clsx("absolute right-0.5 bottom-0.5 grid size-4.5 place-items-center rounded-pill", has ? "bg-success text-on-success" : "bg-hud text-on-hud")}>{has ? <Check className="size-3" strokeWidth={4} /> : <Lock className="size-2.5" strokeWidth={3.500} />}</span></button></li>); })}</ul>
      <div className="flex flex-col gap-1.5 p-2.5">
        <div className="flex items-center gap-2"><div role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={x.cars.length} aria-valuenow={n} className="h-3.5 grow overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-linear-to-b from-light-go to-tile-valid" style={{ width: `${(n / x.cars.length) * 100}%` }} /></div><b className="text-sm tabular-nums">{n} {t("dari", "of")} {x.cars.length}</b></div>
        {next && <p className="truncate text-sm text-muted">{t("Berikutnya", "Next")}: <button type="button" onClick={() => onLook(next.id)} className="font-bold text-accent underline">{next.name}</button></p>}
        <div className="flex min-h-11 items-center justify-between gap-2"><p className="flex flex-wrap items-center gap-x-2.5"><span className="sr-only">{t("Hadiah", "Reward")}: </span><Price amount={x.coins} currency="coins" /><Price amount={x.credits} currency="credits" /><span className="text-sm font-bold">{amount(x.xp)} XP</span></p>
          {at === "ready" ? <Button size="sm" className="h-11!" loading={pending === tag} aria-label={t(`Ambil hadiah ${name}`, `Collect the reward for ${name}`)} onClick={claim}>{t("Ambil", "Collect")}</Button> : at === "claimed" ? <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3.500} />{t("Sudah diambil", "Collected")}</span> : null}</div>
      </div>
    </li>
  );
}
