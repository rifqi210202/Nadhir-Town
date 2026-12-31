"use client";
import clsx from "clsx";
import { ArrowLeftRight, Check, Clock, Crown, Flame, Hammer, Lock, Plus, Star, Users, X } from "lucide-react";
import { memo, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatTime } from "@/components/ui/format";
import { CoinIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import * as biz from "@/game/biz";
import { celebNow } from "@/game/celeb";
import { climateNow, type ClimateId } from "@/game/climate";
import type { OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { iso, points, SPRITE } from "@/game/iso";
import { nameOf } from "@/game/names";
import { useGame, useNow } from "@/game/store";
import { Area, Tree } from "./art";
import { BizArt, BizPicture } from "./biz-art";
import { lookOf } from "./climate-looks";
import { ShopTools } from "./shop-corner";

/** Plots of 4 tiles, a street of 2.2 under every row. */
const DX = 4.3, DY = 6.2, WIDE = DX * biz.COLS - 0.3, VIEW = { x: -610, y: -160, w: 1200, h: 770 };
const corner = (p: { col: number; row: number }) => ({ x: p.col * DX, y: p.row * DY });
const spot = (x: number, y: number, z = 0) => { const p = iso(x, y, z); return { left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%` }; };
const box = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`, layer = "pointer-events-none absolute inset-0 size-full overflow-visible";

const Ground = memo(function Ground({ climate, rows }: { climate: ClimateId; rows: number }) {
  const c = lookOf(climate), R = 40, dashes = Array.from({ length: 52 }, (_, i) => -R / 2 + i * 1.5);
  return <svg aria-hidden viewBox={box} className={layer}>
    <Area x={-R} y={-R} w={100} d={100} c={c.ground} /><Area x={-0.5} y={-0.5} w={WIDE + 1} d={DY * biz.ROWS - 1.7} c={c.walk} />
    {[0, 1, 2].map((r) => <g key={r}><Area x={-R} y={r * DY + 4.35} w={100} d={1.5} c={c.road} />{dashes.map((d) => <Area key={d} x={d} y={r * DY + 5.05} w={0.7} d={0.1} c="#ffd23f" />)}</g>)}
    {biz.plots.map((p) => { const { x, y } = corner(p), shut = p.row >= rows; return <g key={p.id}><Area x={x} y={y} w={4} d={4} c={shut ? c.mown : c.slab} />{shut && <polygon points={points([x + 0.3, y + 0.3], [x + 3.7, y + 0.3], [x + 3.7, y + 3.7], [x + 0.3, y + 3.7])} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="9 8" opacity={0.75} />}</g>; })}
    {[[-2.4, 1], [-2.8, 7.4], [-2.2, 9.4], [WIDE + 1.6, 0.4], [WIDE + 2.4, 2.8], [WIDE + 1.8, 7], [2, -2.4], [9, -2], [14.500, -2.6], [-3, 13.400]].map(([x, y], i) => <Tree key={i} x={x} y={y} k={0.9} climate={climate} i={i} />)}</svg>;
});
/** Your own cars pass by, one in every street. */
function Traffic({ car, row }: { car?: OwnedCar; row: number }) {
  if (!car) return null; const w = (SPRITE.w / VIEW.w) * 82, from = -8, to = WIDE + 9, a = iso(from, 0), b = iso(to, 0);
  return <div aria-hidden className="anim-drive-by pointer-events-none absolute inset-0 motion-reduce:hidden" style={{ "--dx": `${((b.x - a.x) / VIEW.w) * 100}%`, "--dy": `${((b.y - a.y) / VIEW.h) * 100}%`, "--t": `${15 + row * 4}s`, "--wait": `${-3 - row * 6}s` } as CSSProperties}>
    <div className="absolute" style={{ ...spot(from, row * DY + 5.1), width: `${w}%`, transform: `translate(-50%, -${(SPRITE.ground * 100) / 0.875}%)` }}><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="front" flip /></div></div>;
}
/** On a low screen the words about moving would stay above the edge. */
const show = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });
const Stars = ({ n, className }: { n: number; className?: string }) => <span aria-hidden className={clsx("inline-flex", className)}>{Array.from({ length: biz.BIZ.max }, (_, i) => <Star key={i} className={clsx("size-4.5", i < n ? "fill-coins text-cta-edge" : "text-line-input")} />)}</span>;
/** "130 coins every 2 h", and what else comes with it. */
function useEarn() { const { lang, t } = useLang(); return (k: biz.Kind, coins: number) => { const n = formatAmount(coins, lang), every = formatTime(k.ms / 1000, lang), more = k.fuel ? t(` dan ${k.fuel} bensin`, ` and ${k.fuel} fuel`) : k.gems ? t(` dan ${k.gems} gems`, ` and ${k.gems} gem`) : ""; return t(`${n} koin${more} tiap ${every}`, `${n} coins${more} every ${every}`); }; }

/** S81. The business town: twelve plots seen from the air. One press on a full business collects them all; the panel shows the plot you picked. */
export function BizWindow({ onClose, onGuest }: { onClose: () => void; /** To the special guests. Left out while you are visiting somebody. */ onGuest?: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), toast = useToast(), s = state.business, full = biz.fullOnes(state, now), sum = biz.harvest(state, now), n = biz.stars(state, now), rank = biz.rankOf(n), next = biz.ranks[biz.ranks.indexOf(rank) + 1], gift = biz.giftOf(state, now), busy = biz.busyToday(state, now), climate = climateNow(now).climate.id, visit = onGuest ? celebNow(state, now) : null;
  const [pick, setPick] = useState<string>(() => full[0] ?? biz.plots.find((p) => p.row < s.rows && !s.plots[p.id])?.id ?? "p0"), [moving, setFrom] = useState<string | null>(null), /* The plot is empty for a moment, right after the move. */ from = moving && s.plots[moving] ? moving : null, cars = state.cars.filter((c) => c.place).slice(0, Math.min(3, Object.keys(s.plots).length)), scroll = useRef<HTMLDivElement>(null);
  // On a phone the map is wider than the window. It starts at the plot that is picked.
  useEffect(() => { const el = scroll.current; if (!el || el.scrollWidth <= el.clientWidth) return; const { x, y } = corner(biz.plotOf(pick)!); el.scrollTo({ left: el.scrollWidth * ((iso(x + 2, y + 2).x - VIEW.x) / VIEW.w) - el.clientWidth / 2, behavior: "smooth" }); }, [pick]);
  const collect = () => act("collectBiz", {}, "biz-collect");
  const press = async (id: string) => {
    if (from) { if (from !== id) { if (!(await act("moveBiz", { from, to: id }, `move-${id}`))) return; } setFrom(null); return setPick(id); }
    setPick(id); if (full.includes(id)) await collect();
  };
  const claim = async () => { if (gift && (await act("claimRank", { at: gift.at }, "biz-rank"))?.reward) toast({ tone: "reward", title: t(`Kotamu sekarang ${gift.name[0]}!`, `Your town is now a ${gift.name[1]}!`), detail: t(`Kamu dapat ${formatAmount(gift.coins, lang)} koin dan ${gift.credits} gems.`, `You got ${formatAmount(gift.coins, lang)} coins and ${gift.credits} ${gift.credits > 1 ? "gems" : "gem"}.`) }); };
  const pin = "absolute flex -translate-x-1/2 -translate-y-full items-center gap-0.5 rounded-pill border-2 px-1.5 text-xs leading-5 font-bold whitespace-nowrap shadow-pop md:text-sm md:leading-6";
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("Kota usaha", "Business town")}
      footer={<><p className="min-w-0 grow text-sm max-sm:hidden short:hidden">{busy ? <><Flame aria-hidden className="mr-1 inline size-4.5 fill-coins text-cta-edge" />{t(`Hari ini ramai: ${biz.kindOf(busy).name[0]}, hasilnya +${biz.BIZ.busy * 100}%.`, `Busy today: ${biz.kindOf(busy).name[1]}, it earns ${biz.BIZ.busy * 100}% more.`)}</> : t("Ketuk petak kosong untuk membangun usaha.", "Tap an empty plot to build a business.")}</p>
        <Button disabled={!full.length} loading={pending === "biz-collect"} onClick={collect}>{full.length ? <>{t("Ambil semua", "Collect all")} <Price amount={sum.coins} currency="coins" className="text-on-cta" /></> : t("Belum ada yang penuh", "Nothing is full yet")}</Button></>}>
      <div className="items-start gap-4 max-lg:space-y-3 lg:grid lg:grid-cols-[minmax(0,17fr)_minmax(0,10fr)] short:grid short:grid-cols-[minmax(0,11fr)_minmax(0,10fr)] short:gap-3 short:space-y-0">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-3 short:order-2 rounded-md border-2 border-line bg-accent-soft px-3 py-1.5"><div className="min-w-0 grow"><p className="flex flex-wrap items-baseline justify-between gap-x-2"><b data-testid="rank" className="wide text-base">{t(...rank.name)}</b><span className="inline-flex items-center gap-1 text-sm font-bold"><Star aria-hidden className="size-4 fill-coins text-cta-edge" />{n}{next && `/${next.at}`}</span></p>
            <div role="progressbar" aria-label={t("Bintang kota", "Stars of the town")} aria-valuemin={0} aria-valuemax={next?.at ?? n} aria-valuenow={n} className="mt-0.5 h-3 overflow-hidden rounded-pill border border-line-input bg-surface"><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${next ? ((n - rank.at) / (next.at - rank.at)) * 100 : 100}%` }} /></div></div>
            {gift ? <Button size="sm" loading={pending === "biz-rank"} aria-label={t(`Ambil hadiah ${gift.name[0]}`, `Collect the gift for ${gift.name[1]}`)} onClick={claim}>{t("Hadiah", "Gift")}</Button> : next && <span className="flex flex-col items-end text-xs leading-4"><span className="sr-only">{t(`Hadiah ${next.name[0]}:`, `Gift for ${next.name[1]}:`)}</span><Price amount={next.coins} currency="coins" className="text-xs [&_svg]:size-4" /><Price amount={next.credits} currency="credits" className="text-xs [&_svg]:size-4" /></span>}
            {onGuest && <Button size="sm" variant="secondary" aria-label={visit ? t(`Tamu istimewa, ${visit.who.name} menunggu`, `Special guests, ${visit.who.name} is waiting`) : t("Tamu istimewa", "Special guests")} className="relative px-2!" onClick={onGuest}>{visit ? <Avatar look={visit.who.look} crop="face" className="-my-1 size-8 rounded-pill bg-sky" /> : <Crown aria-hidden className="size-5" />}{t("Tamu", "Guests")}{visit && <span aria-hidden className="absolute -top-1.5 -right-1.5 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button>}</div>
          <div ref={scroll} className="overflow-x-auto overflow-y-hidden rounded-md border-3 border-hud"><div data-testid="biz-map" className="relative aspect-[1200/770] w-full overflow-hidden max-sm:w-136">
            <Ground climate={climate} rows={s.rows} />
            {[0, 1, 2].map((r) => <div key={r}>
              <svg aria-hidden viewBox={box} className={layer}>{biz.plots.filter((p) => p.row === r).map((p) => { const { x, y } = corner(p), at = iso(x, y), b = s.plots[p.id]; return <g key={p.id}>
                {(from ? from === p.id : pick === p.id) && <polygon points={points([x, y], [x + 4, y], [x + 4, y + 4], [x, y + 4])} fill="#ffc823" fillOpacity={0.45} stroke="#ffc823" strokeWidth={6} strokeLinejoin="round" />}{b && <g transform={`translate(${at.x} ${at.y})`}><BizArt name={state.names[`biz:${b.id}`]} id={b.id} level={biz.levelOf(b, now)} busy={!!biz.working(b, now)} lang={lang} /></g>}</g>; })}</svg><Traffic car={cars[r]} row={r} /></div>)}
            {biz.plots.map((p) => { const { x, y } = corner(p), b = s.plots[p.id], k = b && { ...biz.kindOf(b.id), name: nameOf(state, `biz:${b.id}`) }, shut = p.row >= s.rows, no = biz.plots.indexOf(p) + 1, job = b && biz.working(b, now), ripe = full.includes(p.id), c = spot(x + 2, y + 2); let tag: ReactNode = null, label = "";
              if (from) { if (shut) return null; label = from === p.id ? t("Tetap di sini", "Stay here") : b ? t(`Tukar dengan ${k!.name[0]}`, `Trade places with ${k!.name[1]}`) : t(`Pindah ke petak ${no}`, `Move to plot ${no}`); if (from !== p.id) tag = <span className={clsx(pin, "border-surface bg-accent text-on-accent")} style={spot(x + 2, y + 2, 0.6)}><ArrowLeftRight className="size-4" strokeWidth={3} /></span>; }
              else if (shut) { const row = biz.rows[p.row]; label = t(`Petak ${no}, belum dibeli`, `Plot ${no}, not bought yet`); if (p.row === s.rows) tag = <span className={clsx(pin, "border-surface bg-hud text-on-hud")} style={spot(x + 2, y + 2, 0.4)}>{state.level < row.level ? <><Lock className="size-3.5" strokeWidth={3} />Lv {row.level}</> : <Plus className="size-4" strokeWidth={3.5} />}</span>; }
              else if (!b) { label = t(`Petak ${no}, kosong`, `Plot ${no}, empty`); tag = <span className={clsx(pin, "size-8 justify-center border-surface bg-linear-to-b from-sky to-accent p-0! text-on-accent md:size-10")} style={spot(x + 2, y + 2, 0.1)}><Plus className="size-5 md:size-6" strokeWidth={3.5} /></span>; }
              else { const ms = job ? job.endsAt - now : biz.wait(b, now), time = formatTime((ms > 60_000 ? Math.ceil(ms / 60_000) * 60_000 : ms) / 1000, lang), pay = formatAmount(sum.coins, lang), z = biz.levelOf(b, now) ? 3 : 2.4; label = job ? t(`${k!.name[0]}, dikerjakan tukang, selesai dalam ${time}`, `${k!.name[1]}, builders at work, ready in ${time}`) : ripe ? t(`${k!.name[0]} penuh, ambil ${pay} koin`, `${k!.name[1]} is full, collect ${pay} coins`) : t(`${k!.name[0]}, tingkat ${b.level}, penuh dalam ${time}`, `${k!.name[1]}, level ${b.level}, full in ${time}`);
                tag = job ? <span className={clsx(pin, "border-surface bg-hud text-on-hud")} style={spot(x + 2, y + 2, z)}><Hammer className="size-3.5" strokeWidth={3} />{time}</span> : ripe ? <span className={clsx(pin, "gloss-cta anim-bob border-surface! text-on-cta")} style={spot(x + 2, y + 2, z)}><CoinIcon className="size-5" />{formatAmount(biz.payOf(state, p.id, now), lang)}</span> : busy === b.id ? <span className={clsx(pin, "border-surface bg-hud text-on-hud")} style={spot(x + 2, y + 2, z)}><Flame className="size-4 fill-coins text-coins" />+{biz.BIZ.busy * 100}%</span> : null; if (busy === b.id) label += t(", ramai hari ini", ", busy today"); }
              return <div key={p.id}>{/* The button is the plot and the house on it. */}<button type="button" data-plot={p.id} data-biz={b?.id} aria-label={label} aria-pressed={!from && pick === p.id} onClick={() => press(p.id)} className="absolute h-[23%] w-[16.500%] -translate-x-1/2 -translate-y-[62%] rounded-md -outline-offset-2 hover:bg-surface/15" style={c} />{tag && <span aria-hidden className="pointer-events-none">{tag}</span>}</div>; })}
            {visit && !from && (() => { const { x, y } = corner(biz.plotOf(visit.plot)!); return <button type="button" aria-label={t(`${visit.who.name} menunggu di ${biz.kindOf(visit.biz).name[0]}`, `${visit.who.name} is waiting at the ${biz.kindOf(visit.biz).name[1]}`)} onClick={onGuest} className="absolute z-10 size-11 -translate-x-1/2 -translate-y-full rounded-pill border-3 border-coins bg-sky shadow-pop hover:brightness-110 md:size-13" style={spot(x + 3.1, y + 4.1, 0.2)}><Avatar look={visit.who.look} crop="face" className="anim-bob size-full rounded-pill motion-reduce:animate-none" /></button>; })()}
          </div></div>
        </div>
        {from ? <section ref={show} aria-label={t("Pindahkan", "Move")} className="rounded-md border-2 border-accent bg-accent-soft p-3"><p role="status" className="font-bold">{t(`Pindahkan ${biz.kindOf(s.plots[from].id).name[0]}: ketuk petak tujuannya.`, `Move the ${biz.kindOf(s.plots[from].id).name[1]}: tap the plot it goes to.`)}</p><p className="mt-1 text-sm">{t(`Paling cocok di sebelah ${biz.friendsOf(s.plots[from].id).map((x) => biz.kindOf(x).name[0]).join(" dan ")}. Pindah tidak dipungut biaya.`, `It goes best next to the ${biz.friendsOf(s.plots[from].id).map((x) => biz.kindOf(x).name[1]).join(" and the ")}. Moving is free.`)}</p>
          <Button size="sm" variant="secondary" className="mt-2.5" onClick={() => setFrom(null)}><X aria-hidden className="size-4.5" strokeWidth={3} />{t("Batal", "Cancel")}</Button></section>
          : <Panel key={pick} plot={pick} now={now} busy={busy} onMove={() => setFrom(pick)} />}
      </div>
    </GameWindow>
  );
}

/** S82. The plot you picked: what stands there and what its next level costs, what can be built, or the land for sale. */
function Panel({ plot, now, busy, onMove }: { plot: string; now: number; busy: biz.BizId | null; onMove: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), earn = useEarn(), s = state.business, p = biz.plotOf(plot)!, b = s.plots[plot], card = "min-w-0 rounded-md border-2 border-line bg-surface p-3 shadow-card short:p-2", time = (ms: number) => formatTime(ms / 1000, lang);
  const friends = (id: biz.BizId) => { const near = biz.nextDoor(state, plot, now, id); return <ul aria-label={t("Teman yang cocok", "Good neighbors")} className="flex flex-wrap gap-1">{biz.friendsOf(id).map((f) => <li key={f} className={clsx("inline-flex items-center gap-1 rounded-pill border-2 px-2 text-xs leading-5 font-bold", near.includes(f) ? "border-success bg-success-soft text-success" : "border-line text-muted")}>{near.includes(f) && <Check aria-hidden className="size-3.5" strokeWidth={4} />}{t(...biz.kindOf(f).name)}{near.includes(f) && ` +${biz.BIZ.friend * 100}%`}</li>)}</ul>; };
  const small = (short: boolean, id: string, label: string, name: string, onClick: () => void) => <Button size="sm" className="shrink-0" disabled={short} loading={pending === id} aria-label={short ? t(`${name}, koin kurang`, `${name}, not enough coins`) : name} onClick={onClick}>{short ? t("Kurang", "Too pricey") : label}</Button>;
  if (p.row >= s.rows) { const row = biz.rows[s.rows], low = state.level < row.level; return (
    <section aria-label={t("Lahan baru", "New land")} className={card}><h3 className="wide text-lg leading-6">{t("Lahan baru", "New land")}</h3><p className="mt-1 text-sm">{t(`Beli satu deret lagi dengan ${biz.COLS} petak untuk usahamu.`, `Buy one more row with ${biz.COLS} plots for your businesses.`)}</p>
      <div className="mt-3 flex items-center justify-between gap-2"><Price amount={row.price} currency="coins" />{low ? <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {row.level}</span> : small(state.coins < row.price, "biz-land", t("Beli lahan", "Buy the land"), t("Beli lahan", "Buy the land"), () => act("openPlots", { to: s.rows + 1 }, "biz-land"))}</div></section>); }
  if (!b) { const left = biz.kinds.filter((k) => !biz.at(state, k.id)); return (
    <section aria-label={t("Bangun usaha", "Build a business")} className="min-w-0"><h3 className="wide text-lg leading-6">{t("Bangun usaha di sini", "Build a business here")}</h3>{left.length ? <p className="mb-2 text-sm">{t(`Usaha di sebelah temannya menghasilkan ${biz.BIZ.friend * 100}% lebih banyak.`, `Next to a friend a business earns ${biz.BIZ.friend * 100}% more.`)}</p> : <p className="mt-1 text-sm">{t("Semua usaha sudah kamu punya. Petak ini bisa dipakai untuk memindahkan usaha.", "You own every business. Use this plot to move one of them.")}</p>}
      <ul className="grid gap-2 sm:grid-cols-2 lg:max-h-[52dvh] lg:grid-cols-1 lg:overflow-y-auto lg:pr-1 short:max-h-none short:grid-cols-1">{left.map((k) => { const low = state.level < k.level, name = t(...k.name); return (
        <li key={k.id} data-kind={k.id} className="flex gap-2.5 rounded-md border-2 border-line bg-surface p-2 shadow-card"><BizPicture id={k.id} lang={lang} className={clsx("h-20 w-22 shrink-0 self-center rounded-md bg-sky", low && "opacity-55 grayscale")} />
          <div className="min-w-0 grow"><p className="leading-5 font-bold">{name}</p><p className="mb-1 text-sm leading-4.5 text-muted">{earn(k, biz.basePay(k, 1))}</p>{friends(k.id)}
            <div className="mt-1.5 flex min-h-9 flex-wrap items-center justify-between gap-x-2"><Price amount={k.price} currency="coins" />{low ? <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {k.level}</span> : small(state.coins < k.price, `build-${k.id}`, t("Bangun", "Build"), t(`Bangun ${name}`, `Build ${name}`), () => act("buildBiz", { plot, id: k.id }, `build-${k.id}`))}</div></div></li>); })}</ul></section>); }
  const k = biz.kindOf(b.id), tide = biz.tideOf(b.id, now), level = biz.levelOf(b, now), job = biz.working(b, now), left = biz.wait(b, now), to = level + 1, low = state.level < biz.stepLevel(k, to), price = biz.stepPrice(k, to), name = t(...nameOf(state, `biz:${k.id}`));
  return (
    <section aria-label={name} className={card}>
      <div className="flex items-start gap-3"><BizPicture name={state.names[`biz:${k.id}`]} id={k.id} level={Math.max(1, level)} lang={lang} className="h-28 w-28 shrink-0 rounded-md bg-sky short:h-20 short:w-20" />
        <div className="min-w-0 grow"><h3 className="wide text-lg leading-6">{name}</h3>{level > 0 && <p><Stars n={level} /><span className="sr-only">{t(`Tingkat ${level} dari ${biz.BIZ.max}`, `Level ${level} of ${biz.BIZ.max}`)}</span></p>}<p className="mt-0.5 text-sm leading-4.5 text-muted">{t(...k.note)}</p></div></div>
      {level > 0 && <><p data-testid="biz-pay" className="mt-2 text-sm font-bold">{earn(k, biz.payOf(state, plot, now))}</p>{busy === b.id && <p className="mt-0.5 flex items-center gap-1 text-sm"><Flame aria-hidden className="size-4 fill-coins text-cta-edge" />{t(`Ramai hari ini, +${biz.BIZ.busy * 100}%`, `Busy today, +${biz.BIZ.busy * 100}%`)}</p>}{busy !== b.id && tide !== 0 && <p data-tide={tide} className="mt-0.5 flex items-center gap-1 text-sm"><Users aria-hidden className="size-4 text-accent" />{tide > 0 ? t(`Cukup ramai hari ini, +${biz.BIZ.tide * 100}%`, `A good day, +${biz.BIZ.tide * 100}%`) : t(`Sepi hari ini, −${biz.BIZ.tide * 100}%`, `A quiet day, −${biz.BIZ.tide * 100}%`)}</p>}</>}
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1"><span className="text-sm">{t("Cocok di sebelah:", "Goes well next to:")}</span>{friends(b.id)}</div>
      {job ? <p role="status" className="mt-2.5 flex items-center gap-1.5 rounded-md bg-warning-soft px-2.5 py-1.5 text-sm font-bold"><Hammer aria-hidden className="size-4.5" />{t(`${job.to > 1 ? `Naik ke tingkat ${job.to}` : "Sedang dibangun"}, selesai dalam ${time(job.endsAt - now)}`, `${job.to > 1 ? `Going up to level ${job.to}` : "Being built"}, ready in ${time(job.endsAt - now)}`)}</p>
        : left ? <div className="mt-2.5"><div role="progressbar" aria-label={t("Terisi", "Filled")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((1 - left / k.ms) * 100)} className="h-3 overflow-hidden rounded-pill border border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-tile-valid" style={{ width: `${(1 - left / k.ms) * 100}%` }} /></div><p className="mt-0.5 text-sm text-muted">{t(`Penuh dalam ${time(left)}`, `Full in ${time(left)}`)}</p></div>
        : <p className="mt-2.5 inline-flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={3} />{t("Penuh, siap diambil", "Full, ready to collect")}</p>}
      {!job && (level < biz.BIZ.max ? <div className="mt-2.5 rounded-md border-2 border-line bg-surface-sunken p-2.5"><p className="text-sm font-bold">{t(`Tingkat ${to}`, `Level ${to}`)}: {earn(k, biz.payOf(state, plot, now, to))}</p><div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><span className="flex flex-wrap items-center gap-x-3"><Price amount={price} currency="coins" /><span className="inline-flex items-center gap-1 text-sm"><Clock aria-hidden className="size-4" />{time(biz.stepTime(k, to))}</span></span>
        {low ? <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {biz.stepLevel(k, to)}</span> : small(state.coins < price, "biz-grow", t("Tingkatkan", "Upgrade"), t(`Tingkatkan ${name}`, `Upgrade ${name}`), () => act("growBiz", { plot, to }, "biz-grow"))}</div></div>
        : <p className="mt-2.5 flex items-center gap-1 text-sm font-bold text-success"><Star aria-hidden className="size-4.5 fill-coins text-cta-edge" />{t("Sudah tingkat tertinggi", "This is the highest level")}</p>)}
      <div className="mt-2.5 flex flex-wrap items-center gap-2"><Button size="sm" variant="secondary" onClick={onMove}><ArrowLeftRight aria-hidden className="size-4.5" />{t("Pindahkan", "Move")}</Button><ShopTools plain id={`biz:${k.id}`} /></div>
    </section>
  );
}
