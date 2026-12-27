"use client";
import clsx from "clsx";
import { Check, Hand, Lock, PartyPopper, Plus, Repeat, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import type { CarLook } from "@/components/ui/car-layers";
import { CarSprite } from "@/components/ui/car-sprite";
import { ColorPicker } from "@/components/ui/color-picker";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays } from "@/components/ui/format";
import { CoinIcon, DoorIcon, EngineIcon, FuelIcon, GemIcon, GiftIcon, GlassIcon, LampIcon, SeatIcon, WheelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { useToast } from "@/components/ui/toast";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { uid, useLang } from "@/game/i18n";
import { finds, JUNK, KEEPER, keeper, kinds, lacks, progress, searches, spareCount, spares, wreckLook, type Dug, type PartKind, type Project, type yardNow } from "@/game/junkyard";
import { useGame, useNow } from "@/game/store";
import { ItemPicture } from "./art";
import { Rays } from "./box-window";
import { classNames } from "./windows";

type Yard = ReturnType<typeof yardNow>;
export const partIcons: Record<PartKind, typeof DoorIcon> = { engine: EngineIcon, wheel: WheelIcon, door: DoorIcon, glass: GlassIcon, seat: SeatIcon, light: LampIcon };
const kindName = (id: PartKind) => kinds.find((k) => k.id === id)!.name;
const Bar = ({ share, className }: { share: number; className?: string }) => <span aria-hidden className={clsx("block h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface", className)}><span className="block h-full rounded-pill bg-success transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${share * 100}%` }} /></span>;

/** One search, from a heap in the yard or from a button. */
export function useDig(onFound: (d: Dug) => void) {
  const { state, act, pending } = useGame(), left = searches(state, useNow(1000)), short = !left.free && state.coins < JUNK.coins;
  const dig = async () => { const out = await act("junkDig", { id: uid(), seed: newSeed(), free: left.free > 0 }, "junk-dig"); if (out?.dug) onFound(out.dug); };
  return { dig, left, short, over: !left.free && left.more <= 0, busy: pending === "junk-dig" };
}
export type Dig = ReturnType<typeof useDig>;
function DigButton({ d, again, className }: { d: Dig; again?: boolean; className?: string }) {
  const { t } = useLang();
  return <Button size="sm" className={className} disabled={d.over || d.short} loading={d.busy} onClick={d.dig}>{!d.over && <Search aria-hidden className="size-4" strokeWidth={3} />}{d.over ? t("Besok lagi", "More tomorrow") : d.left.free ? (again ? t("Cari lagi", "Search again") : t("Cari gratis", "Search for free")) : <>{again ? t("Cari lagi", "Search again") : t("Cari", "Search")} <Price amount={JUNK.coins} currency="coins" className="text-sm" /></>}</Button>;
}

/** The owner, the rack with parts, the wrecks for sale and the two you work on, under the yard. */
export function YardPanel({ yard, now, dig, className, onCar, onRack }: { yard: Yard; now: number; dig: Dig; className: string; onCar: (id: string) => void; onRack: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), { left } = dig, card = "relative flex h-full w-full flex-col items-center rounded-md border-2 border-line bg-surface-sunken px-0.5 pb-1 hover:border-accent", label = "max-w-full truncate px-0.5 text-[0.7rem] leading-4 font-bold tracking-tight md:text-xs md:tracking-normal short:text-[0.65rem]! short:tracking-tighter!";
  const brief = (model: string) => cat.carModel(model).name.split(" ").slice(1).join(" ").replace("Corolla ", "").replace("Skyline ", "") || cat.carModel(model).name;
  return (
    <section aria-label={t("Tempat rongsokan", "Junkyard")} className={className}>
      <div className="flex items-center gap-2.5"><Avatar look={keeper} crop="face" className="size-13 shrink-0 rounded-pill bg-sky short:size-10" />
        <div className="min-w-0 grow leading-5"><p className="font-bold">{KEEPER}</p><p className="text-sm leading-4.5" role="status">{left.free ? t(`Gali saja tumpukannya. Hari ini masih ${left.free} kali gratis.`, `Go on, dig in. ${left.free} free ${left.free > 1 ? "searches" : "search"} left today.`) : left.more > 0 ? t(`Yang gratis sudah habis. Masih bisa ${left.more} kali lagi dengan koin.`, `No free ones left. You can pay for ${left.more} more today.`) : t("Tumpukannya sudah habis digali. Besok ada kiriman baru.", "The heaps are picked clean. New scrap comes tomorrow.")}</p></div>
        <DigButton d={dig} className="shrink-0" /></div>
      <button type="button" onClick={onRack} aria-label={`${t("Rak suku cadang", "Parts rack")}: ${kinds.map((k) => `${t(...k.name)} ${state.junk.parts[k.id] ?? 0}`).join(", ")}`} className="mt-2 grid w-full grid-cols-6 gap-1 rounded-md border-2 border-line bg-accent-soft p-1 hover:border-accent short:mt-1 short:p-0.5">
        {kinds.map((k) => { const I = partIcons[k.id], n = state.junk.parts[k.id] ?? 0; return <span key={k.id} className={clsx("flex items-center justify-center gap-1 text-sm font-bold tabular-nums", !n && "opacity-45")}><I className="size-6 short:size-5" />{n}</span>; })}</button>
      <ul className="mt-2 grid grid-cols-5 gap-1 short:mt-1">
        {yard.wrecks.map((w) => { const m = cat.carModel(w.model), low = state.level < w.level; return (
          <li key={w.id}>{w.sold ? <p className={clsx(card, "justify-center text-center text-xs text-muted hover:border-line!")}>{t("Sudah kamu beli", "You bought it")}</p> : <button type="button" onClick={() => onCar(w.id)} className={card} aria-label={`${m.name}, ${t("rongsokan", "wreck")}, ${low ? t(`mulai level ${w.level}`, `from level ${w.level}`) : t(`${formatAmount(w.price, lang)} koin`, `${formatAmount(w.price, lang)} coins`)}`}>
            <CarSprite small {...wreckLook({ ...w, got: {} })} className="w-full max-w-24 short:max-w-13" /><span className={label}>{brief(w.model)}</span>
            {low ? <span className="flex items-center gap-0.5 text-xs leading-4 text-muted"><Lock aria-hidden className="size-3" strokeWidth={3} />Lv {w.level}</span> : <Price amount={w.price} currency="coins" className="text-xs [&_svg]:size-3.5" />}</button>}</li>); })}
        {Array.from({ length: JUNK.cars }, (_, i) => { const c = state.junk.cars[i], p = c && progress(c); return (
          <li key={i}>{!c ? <p className="flex h-full flex-col items-center justify-center rounded-md border-2 border-dashed border-line-input px-0.5 text-center text-xs leading-4 text-muted"><Plus aria-hidden className="size-5" strokeWidth={3} />{t("Tempat kosong", "Free place")}</p>
            : <button type="button" onClick={() => onCar(c.id)} className={clsx(card, "border-accent! bg-accent-soft!")} aria-label={`${cat.carModel(c.model).name}, ${p.done ? t("siap dicat", "ready for paint") : t(`${p.on} dari ${p.all} suku cadang`, `${p.on} of ${p.all} parts`)}`}>
              <CarSprite small {...wreckLook(c)} className="w-full max-w-24 short:max-w-13" /><span className={label}>{brief(c.model)}</span><span className="flex w-full items-center gap-1 px-1 text-xs leading-4 font-bold tabular-nums"><Bar share={p.share} className="grow short:hidden" />{p.on}/{p.all}</span></button>}</li>); })}</ul>
      <p className="mt-1 text-center text-xs text-muted short:hidden">{t(`Rongsokan baru datang dalam ${formatDays((yard.ends - now) / 1000, lang)}.`, `New wrecks come in ${formatDays((yard.ends - now) / 1000, lang)}.`)}</p>
    </section>
  );
}

/** What came out of the heap. */
export function FoundWindow({ dug, d, onRack, onClose }: { dug: Dug; d: Dig; onRack: () => void; onClose: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), f = finds.find((x) => x.id === dug.id)!, item = dug.item ? cat.item(dug.item) : null, Icon = dug.kind ? partIcons[dug.kind] : f.coins ? CoinIcon : f.credits ? GemIcon : FuelIcon, kind = dug.kind && kindName(dug.kind);
  const wanted = dug.kind ? state.junk.cars.find((c) => lacks(c, dug.kind!) > 0) : undefined, coins = formatAmount(f.coins ?? 0, lang);
  const title = item ? t(...item.name) : kind ? (f.parts! > 1 ? t(`${f.parts} ${kind[0].toLowerCase()}`, `${f.parts} × ${kind[1].toLowerCase()}`) : t(...kind)) : f.coins ? t(`${coins} koin`, `${coins} coins`) : f.credits ? t(`${f.credits} gems`, `${f.credits} gem`) : t(`${f.fuel} bensin`, `${f.fuel} fuel`);
  const detail = item ? t("Barang langka. Sudah masuk ke garasimu, atau ke gudang kalau penuh.", "A rare find. It is in your garage now, or in storage if that is full.") : wanted ? t(`Cocok untuk ${cat.carModel(wanted.model).name}-mu.`, `Just what your ${cat.carModel(wanted.model).name} needs.`) : kind ? t("Sudah ditaruh di rak suku cadang.", "It is on your parts rack now.") : f.fuel ? t("Masuk ke jeriken.", "It went into the jerrycan.") : t("Terselip di bawah jok tua.", "It was stuck under an old seat.");
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="sm" title={t("Kamu menemukan", "You found")} footer={<><p className="mr-auto text-sm">{d.left.free ? t(`${d.left.free} kali gratis lagi`, `${d.left.free} free left`) : d.over ? "" : t(`${d.left.more} kali lagi`, `${d.left.more} more today`)}</p><Button size="sm" variant="secondary" onClick={onClose}>{t("Selesai", "Done")}</Button><DigButton d={d} again /></>}>
      <div key={state.junk.last} role="status" className="text-center">
        <div className="relative grid h-44 place-items-center overflow-hidden rounded-md border-3 border-hud bg-linear-to-b from-sky to-accent short:h-32"><div className="anim-pop relative flex flex-col items-center"><Rays />
          {item ? <div className="relative w-36 overflow-hidden rounded-md border-4 border-surface shadow-pop short:w-28"><ItemPicture item={item.id} /></div> : <div className="relative grid size-26 place-items-center rounded-pill border-4 border-surface bg-linear-to-b from-cta-top to-cta shadow-pop short:size-20"><Icon className="size-16 short:size-12" />{f.parts! > 1 && <span className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-pill border-3 border-surface bg-danger font-bold text-on-hud">×{f.parts}</span>}</div>}</div></div>
        <h3 className="wide mt-3 text-xl text-accent">{title}</h3><p>{detail}</p></div>
      <button type="button" onClick={onRack} className="mx-auto mt-2 block min-h-10 rounded-md px-3 text-sm font-semibold text-accent underline">{t("Lihat rak dan peluangnya", "See the rack and the chances")}</button>
    </GameWindow>
  );
}

/** The rack: what lies on it, what of that nobody needs, and the chances of a search. */
export function RackWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), spare = spares(state), n = spareCount(state), pct = (x: number) => `${x}%`;
  const nameOf = (id: string) => { const f = finds.find((x) => x.id === id)!; return f.parts ? t(`${f.parts} suku cadang`, `${f.parts} ${f.parts > 1 ? "parts" : "part"}`) : f.coins ? t(`${f.coins} koin`, `${f.coins} coins`) : f.credits ? t(`${f.credits} gems`, `${f.credits} gem`) : f.fuel ? t(`${f.fuel} bensin`, `${f.fuel} fuel`) : t("Barang langka", "Rare item"); };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Rak suku cadang", "Parts rack")} footer={<><p className="mr-auto text-sm">{n ? t(`${n} cadangan tidak dibutuhkan mobilmu`, `${n} spare, not needed by your cars`) : t("Tidak ada cadangan yang berlebih", "Nothing to spare")}</p>
      <Button size="sm" variant="secondary" disabled={!n} loading={pending === "junk-sell"} onClick={() => act("junkSell", {}, "junk-sell")}>{t("Jual cadangan", "Sell spares")}{n > 0 && <Price amount={n * JUNK.sell} currency="coins" className="text-sm" />}</Button></>}>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">{kinds.map((k) => { const I = partIcons[k.id], have = state.junk.parts[k.id] ?? 0; return <li key={k.id} className={clsx("rounded-md border-2 px-1 py-2 text-center", have ? "border-accent bg-accent-soft" : "border-line bg-surface-sunken")}><I className={clsx("mx-auto size-10", !have && "opacity-40 grayscale")} /><p className="font-bold">{t(...k.name)}</p><p className="wide text-lg leading-6 tabular-nums">{have}</p><p className="text-xs text-muted">{spare[k.id] ? t(`${spare[k.id]} berlebih`, `${spare[k.id]} spare`) : " "}</p></li>; })}</ul>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section aria-labelledby="junk-odds"><h3 id="junk-odds" className="wide text-base">{t("Isi tumpukan dan peluangnya", "What is in the heaps, and the chances")}</h3>
          <ul className="mt-1">{finds.map((f) => { const I = f.parts ? WheelIcon : f.coins ? CoinIcon : f.credits ? GemIcon : f.fuel ? FuelIcon : GiftIcon; return <li key={f.id} className="flex items-center gap-2 border-b border-line py-1 last:border-0"><I className="size-6 shrink-0" /><span className="grow">{nameOf(f.id)}</span><span className="font-semibold tabular-nums">{pct(f.chance)}</span></li>; })}</ul>
          <p className="mt-1 text-sm text-muted">{t("Keenam jenis suku cadang sama besar peluangnya, dan ketiga tumpukan sama saja.", "All six kinds of parts are just as likely, and so are the three heaps.")}</p></section>
        <section aria-labelledby="junk-rare"><h3 id="junk-rare" className="wide text-base">{t("Barang langka", "Rare items")}</h3><p className="text-sm text-muted">{t("Hanya ada di tumpukan ini, peluangnya sama besar.", "Only found in these heaps, each as likely as the others.")}</p>
          <ul className="mt-2 grid grid-cols-3 gap-2">{cat.items.filter((i) => i.gift === "yard").map((i) => { const mine = state.items.some((x) => x.item === i.id); return <li key={i.id} className={clsx("overflow-hidden rounded-md border-2 pb-1 text-center text-sm shadow-card", mine ? "border-success bg-success-soft" : "border-line")}><ItemPicture item={i.id} /><p className="mt-1 px-1 leading-4 font-bold">{t(...i.name)}</p><p className="text-muted">{mine ? t("Punya", "Owned") : t("Belum punya", "Not yet")}</p></li>; })}</ul>
          <p className="mt-3 text-sm">{t(`Setiap hari ada ${JUNK.free} pencarian gratis dan ${JUNK.more} lagi seharga ${JUNK.coins} koin. Hitungannya mulai lagi pukul 07.00 WIB.`, `Every day has ${JUNK.free} free searches and ${JUNK.more} more for ${formatAmount(JUNK.coins, lang)} coins each. The count starts again at 00:00 UTC.`)}</p></section></div>
    </GameWindow>
  );
}

/** One wreck in 3D: buy it, put the parts on, and paint it at the end. */
export function WreckWindow({ yard, id, onPick, onClose, onHome }: { yard: Yard; id: string; onPick: (id: string) => void; onClose: () => void; onHome: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), mine = state.junk.cars.find((c) => c.id === id), sale = yard.wrecks.find((w) => w.id === id && !w.sold), owned = state.cars.find((c) => c.id === id), [paint, setPaint] = useState<string | null>(null);
  // The finished car is worth a look, and on a phone the page may be scrolled down to the paints.
  const stage = useRef<HTMLDivElement>(null), done = !!owned, [calm, setCalm] = useState(done);
  // "Go home" comes in the place of "Paint and finish", so for a moment it does not listen: the second half of a double click must not send anybody home.
  useEffect(() => { if (!done) return; stage.current?.scrollIntoView({ block: "nearest" }); const wait = setTimeout(() => setCalm(true), 700); return () => clearTimeout(wait); }, [done]);
  const model = (mine ?? sale ?? owned)?.model; if (!model) return null;
  const m = cat.carModel(model), car: Project = mine ?? { id, model, need: sale?.need ?? {}, got: {} }, p = progress(car), look: CarLook = owned ? { model, paint: owned.paint } : mine && p.done && paint ? { model, paint } : wreckLook(car);
  const buy = async () => { const next = uid(), out = await act("junkBuy", { id: next, wreck: id }, `junk-${id}`); if (!out) return; toast({ tone: "reward", title: t(`${m.name} masuk bengkel rongsokan`, `${m.name} is in the workshop corner`), detail: t("Sekarang pasang suku cadangnya.", "Now put the parts on.") }); onPick(next); };
  const finish = async () => { const out = await act("junkDone", { car: id, paint: paint ?? m.paint }, `junk-done-${id}`); if (out?.stored) toast({ tone: "info", title: t("Garasimu penuh, jadi mobilnya masuk gudang.", "Your garage is full, so the car went to storage.") }); };
  const low = !!sale && state.level < sale.level, short = sale ? Math.max(0, sale.price - state.coins) : 0, full = state.junk.cars.length >= JUNK.cars, any = !!mine && kinds.some((k) => lacks(mine, k.id) > 0 && (state.junk.parts[k.id] ?? 0) > 0), spare = spareCount(state);
  return (
    <GameWindow open onOpenChange={(x) => !x && onClose()} size="xl" title={owned ? t("Mobilmu sudah jadi!", "Your car is done!") : mine ? t("Bengkel rongsokan", "Workshop corner") : t("Mobil rongsokan", "A wreck")} footer={owned ? <><Button variant="secondary" disabled={!calm} onClick={onClose}>{t("Tetap di sini", "Stay here")}</Button><Button disabled={!calm} onClick={onHome}>{t("Pulang ke garasi", "Go home")}</Button></>
      : mine ? (p.done ? <><p className="mr-auto text-sm">{t("Catnya gratis.", "The paint is free.")}</p><Button loading={pending === `junk-done-${id}`} onClick={finish}>{t("Cat dan selesaikan", "Paint and finish")}</Button></> : <><p className="mr-auto text-sm">{t(`${p.on} dari ${p.all} suku cadang terpasang`, `${p.on} of ${p.all} parts are on`)}</p><Button disabled={!any} loading={pending === `junk-fit-${id}`} onClick={() => act("junkFit", { car: id }, `junk-fit-${id}`)}>{t("Pasang semua yang ada", "Fit all I have")}</Button></>)
        : <><div className="mr-auto min-w-0 leading-5"><Price amount={sale!.price} currency="coins" className="text-xl" />{(low || short > 0 || full) && <p className="text-sm font-semibold text-danger">{low ? t(`Terbuka di level ${sale!.level}`, `Opens at level ${sale!.level}`) : full ? t("Selesaikan satu mobil dulu", "Finish a car first") : t(`Kurang ${formatAmount(short, lang)} koin`, `${formatAmount(short, lang)} coins short`)}</p>}</div>
          <Button disabled={low || short > 0 || full} loading={pending === `junk-${id}`} onClick={buy}>{low && <Lock aria-hidden className="size-4" strokeWidth={3} />}{t("Beli rongsokan", "Buy this wreck")}</Button></>}>
      <div className="grid gap-3 md:grid-cols-[1.25fr_1fr] short:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0"><div ref={stage} data-testid="wreck-stage" data-stage={owned ? "done" : look.fit?.livery ?? "paint"} className="showroom-floor [container-type:size] relative h-[min(31dvh,20rem)] overflow-hidden rounded-lg border-4 border-hud md:h-[min(46dvh,25rem)] short:h-[calc(100dvh-10.5rem)]">
          <Car3D inspect look={look} name={m.name} />
          {owned && <p className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-pill bg-success px-2.5 text-sm leading-7 font-bold text-on-success"><Check aria-hidden className="size-4" strokeWidth={3.5} />{t("Milikmu", "Yours")}</p>}</div>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:text-xs"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p></div>
        <div className="min-w-0 select-none">
          <h3 className="wide text-xl leading-7 text-accent">{m.name}</h3>
          <p className="mt-1 mb-2 flex flex-wrap items-center gap-x-2 gap-y-1"><RarityBadge rarity={m.rarity} /><span className="text-sm">{m.year} · {t(...classNames[m.class])} · {m.power} HP</span></p>
          {owned ? <div className="rounded-md bg-success-soft p-3"><p className="flex items-center gap-2 font-bold text-success"><PartyPopper aria-hidden className="size-5" />{t("Dari karatan jadi mengilap", "From rust to shine")}</p><p className="mt-1">{t("Kerja bagus! Mobil ini sekarang sama seperti mobilmu yang lain: bisa dibalap, dimodifikasi, dan dipajang.", "Good work! It is like every other car of yours now: race it, tune it, show it.")}</p></div> : <>
            {mine && p.done ? <><p className="mb-2 rounded-md bg-success-soft px-2 py-1.5 font-semibold text-success">{t("Semua suku cadang terpasang. Pilih warna catnya.", "All parts are on. Now pick a paint.")}</p><ColorPicker value={paint ?? m.paint} onChange={setPaint} /></> : <>
              {mine ? <Bar share={p.share} className="mb-2 h-3.5" /> : <p className="mb-2 leading-5">{t(`Butuh ${p.all} suku cadang untuk jadi mobil lagi. Harganya hanya ${Math.round(JUNK.share * 100)}% dari mobil barunya, ${formatAmount(m.price, lang)} koin.`, `It takes ${p.all} parts to be a car again. It costs only ${Math.round(JUNK.share * 100)}% of a new one, ${formatAmount(m.price, lang)} coins.`)}</p>}
              <ul className="grid gap-1">{kinds.filter((k) => car.need[k.id]).map((k) => { const I = partIcons[k.id], miss = lacks(car, k.id), have = state.junk.parts[k.id] ?? 0, ok = miss <= 0, need = state.junk.cars.reduce((n, c) => n + lacks(c, k.id), 0); return (
                <li key={k.id} className={clsx("flex min-h-10 items-center gap-2 rounded-md px-2", ok ? "bg-success-soft" : "bg-surface-sunken")}><I className="size-7 shrink-0" /><span className="min-w-0 grow leading-4"><b>{t(...k.name)}</b><span className="block text-xs text-muted">{t(`di rak ${have}`, `${have} on the rack`)}</span></span>
                  <span className="font-bold tabular-nums">{car.got[k.id] ?? 0}/{car.need[k.id]}</span>
                  {mine && (ok ? <Check aria-label={t("Lengkap", "Complete")} className="size-6 text-success" strokeWidth={3.5} /> : have ? <Button size="sm" loading={pending === `junk-${k.id}`} aria-label={t(`Pasang ${k.name[0]}`, `Fit ${k.name[1]}`)} onClick={() => act("junkFit", { car: id, kind: k.id }, `junk-${k.id}`)}>{t("Pasang", "Fit")}</Button>
                    : <Button size="sm" variant="secondary" disabled={spare < JUNK.swap || need <= have} loading={pending === `junk-swap-${k.id}`} aria-label={t(`Tukar ${JUNK.swap} cadangan jadi ${k.name[0]}`, `Swap ${JUNK.swap} spares for ${k.name[1]}`)} onClick={() => act("junkSwap", { kind: k.id, have }, `junk-swap-${k.id}`)}><Repeat aria-hidden className="size-4" strokeWidth={3} />{t("Tukar", "Swap")}</Button>)}</li>); })}</ul>
              {mine && <p className="mt-2 text-sm text-muted">{t(`Tukar: ${JUNK.swap} cadangan berlebih jadi 1 yang kamu butuhkan. Kamu punya ${spare} yang berlebih.`, `Swap: ${JUNK.swap} spare parts for 1 that you need. You have ${spare} to spare.`)}</p>}</>}</>}
        </div></div>
    </GameWindow>
  );
}
