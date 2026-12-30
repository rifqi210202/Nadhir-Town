"use client";
import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FuelBadge } from "@/components/ui/angkot-art";
import { GameWindow } from "@/components/ui/game-window";
import { WorkHall, WorkPicture, workLook } from "@/components/ui/work-art";
import type { Fuel } from "@/game/angkot";
import { fleets, hullNo } from "@/game/bus";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { fleetOf, inHall, whereIs, workTypes, type WorkType } from "@/game/works";
import { useWhere, WorkExhibit } from "./work-exhibit";

const ROW = 3;
/** What can be picked on its own: every type, and the coaches as two fleets. */
type Pick = "all" | WorkType | `bus-${Fuel}`;
const rows = workTypes.flatMap((x) => (x.id === "bus" ? fleets.map((f) => ({ ...x, key: `bus-${f.id}` as Pick, name: f.name, has: (o: ReturnType<typeof fleetOf>[number]) => o.work.type === "bus" && o.work.fuel === f.id })) : [{ ...x, key: x.id as Pick, has: (o: ReturnType<typeof fleetOf>[number]) => o.work.type === x.id }]));
/** S149. The business garage: every truck, van and ambulance of your businesses, by type, also while somebody rents it. */
export function WorksWindow({ start, onClose, onBusiness, onLand }: { /** The key of the one to look at first. */ start?: string; onClose: () => void; onBusiness: (type: WorkType) => void; onLand: () => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), say = useWhere(), all = fleetOf(state, now), [type, setType] = useState<Pick>("all"), [page, setPage] = useState(0), [pick, setPick] = useState(start ?? null), title = t("Garasi usaha", "Business garage");
  const list = all.filter((o) => type === "all" || rows.find((x) => x.key === type)!.has(o)), stands = list.filter((o) => inHall(o, now)), pages = Math.max(1, Math.ceil(stands.length / ROW)), at = Math.min(page, pages - 1), shown = stands.slice(at * ROW, at * ROW + ROW), one = all.find((o) => o.key === pick), row = one && list.includes(one) ? list : all;
  if (one) return <GameWindow open onOpenChange={(o) => !o && onClose()} title={title} size="xl"><WorkExhibit id={one.work.id} own={one} place={[row.indexOf(one), row.length]} onStep={(d) => setPick(row[(row.indexOf(one) + d + row.length) % row.length].key)} onBack={() => { const i = stands.indexOf(one); if (i >= 0) setPage(Math.floor(i / ROW)); setPick(null); }} back={title} onBusiness={onBusiness} onLand={onLand} /></GameWindow>;
  const out = all.filter((o) => whereIs(o, now) === "out").length, arrow = "gloss-blue on-hud grid size-11 shrink-0 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110 disabled:opacity-45";
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={title} size="xl">
      <p className="mb-2">{all.length ? t(`${all.length} kendaraan dari usahamu, ${out} sedang disewa atau di jalan. Ketuk untuk melihatnya dalam 3D.`, `${all.length} ${all.length === 1 ? "vehicle" : "vehicles"} of your businesses, ${out} rented out or on the road. Tap one to see it in 3D.`) : t("Belum ada kendaraan usaha. Beli lahan untuk Travel, Rumah sakit, Nadh Truck, Garasi Angkot, Terminal Bus, atau Derek, lalu kendaraannya muncul di sini.", "No business vehicles yet. Buy land for the Travel office, the Hospital, Nadh Truck, the Angkot Garage, the Bus Terminal or the Tow service, and its vehicles appear here.")}</p>
      {!all.length ? <><WorkHall list={[]} onPick={setPick} /><Button className="mt-3 w-full" onClick={onLand}>{t("Ke lahan usaha", "To the land for businesses")}</Button></> : <>
        <fieldset className="mb-2 flex flex-wrap gap-2"><legend className="sr-only">{t("Jenis kendaraan", "Type of vehicle")}</legend>{[{ id: "all" as Pick, name: ["Semua", "All"] as readonly [string, string], n: all.length }, ...rows.map((x) => ({ id: x.key, name: x.name, n: all.filter(x.has).length })).filter((x) => x.n)].map((x) => (
          <label key={x.id} className="relative flex h-11 cursor-pointer items-center rounded-pill border-2 border-line-input bg-surface px-3 text-sm font-bold text-accent has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="work-type" className="sr-only" checked={type === x.id} onChange={() => { setType(x.id); setPage(0); }} />{t(...x.name)} ({x.n})</label>))}</fieldset>
        <WorkHall list={shown.map((o) => ({ key: o.key, look: workLook(o.work, o.body, o.skin, o.n), label: `${t(...o.work.name)}${o.work.type === "tow" ? "" : ` ${o.n}`}, ${say(o, now)}`, tag: whereIs(o, now) === "out" ? (o.work.type === "travel" ? t("Di jalan", "On the road") : t("Disewa", "Rented")) : undefined }))} onPick={setPick} />
        {stands.length < list.length && <p data-testid="hall-away" className="mt-2 text-center text-sm font-semibold">{t(`${list.length - stands.length} bus sedang di jalan, jadi tempatnya kosong sampai busnya sampai.`, `${list.length - stands.length} ${list.length - stands.length === 1 ? "coach is" : "coaches are"} on the road, and not in the hall until ${list.length - stands.length === 1 ? "it arrives" : "they arrive"}.`)}</p>}
        {pages > 1 && <div className="mt-2 flex items-center justify-center gap-3"><button type="button" aria-label={t("Halaman sebelumnya", "Previous page")} disabled={!at} onClick={() => setPage(at - 1)} className={arrow}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button><p role="status" className="min-w-16 text-center font-bold tabular-nums">{at + 1} / {pages}</p><button type="button" aria-label={t("Halaman berikutnya", "Next page")} disabled={at === pages - 1} onClick={() => setPage(at + 1)} className={arrow}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button></div>}
        {rows.map((x) => { const mine = list.filter(x.has); return mine.length > 0 && (
          <section key={x.key} data-type={x.id} data-row={x.key} aria-label={t(...x.name)} className="mt-3 rounded-md border-2 border-line bg-surface-sunken p-2"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-bold">{t(...x.name)} ({mine.length})</h3><Button size="sm" variant="secondary" onClick={() => onBusiness(x.id)}>{t(`Buka ${x.business[0]}`, `Open ${x.business[1]}`)}</Button></div>
            <WorkTiles list={mine} onPick={setPick} /></section>); })}
        <p className="mt-3 text-sm text-muted">{t("Taxi online memakai mobil pribadimu, jadi mobilnya ada di Koleksi.", "The online taxi uses your own cars, so those are in your collection.")}</p></>}
    </GameWindow>
  );
}
/** The vehicles of one type as tiles with what each is doing. */
export function WorkTiles({ list, onPick }: { list: ReturnType<typeof fleetOf>; onPick: (key: string) => void }) {
  const { t } = useLang(), now = useNow(1000), say = useWhere();
  return <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(7.5rem,46%),1fr))] gap-2">{list.map((o) => { const w = whereIs(o, now); return (
    <li key={o.key}><button type="button" data-owned={o.key} data-where={w} onClick={() => onPick(o.key)} className="flex h-full w-full flex-col items-center rounded-md border-2 border-line bg-surface px-1.5 pb-1.5 text-center shadow-card hover:border-accent"><WorkPicture {...workLook(o.work, o.body, o.skin, o.n)} className="w-full max-w-36" />{o.work.type === "bus" && <FuelBadge fuel={o.work.fuel!} />}<span className="mt-auto text-sm leading-4 font-bold">{o.work.type === "bus" ? `Bus ${hullNo(o.n)}: ${o.work.name[0]}` : <>{t(...o.work.name)}{o.work.type !== "tow" && ` ${o.n}`}</>}</span><span className={clsx("text-xs leading-4 font-semibold", w === "out" ? "text-danger" : w === "back" ? "text-success" : "text-muted")}>{say(o, now)}</span></button></li>); })}</ul>;
}
