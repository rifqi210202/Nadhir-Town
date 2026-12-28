"use client";
import clsx from "clsx";
import { ArrowLeft, Check, Clock, Hand, Lock, Plus, Users } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Car3D } from "@/components/ui/car-3d";
import type { CarLook } from "@/components/ui/car-layers";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatAmount, formatDays, formatTime } from "@/components/ui/format";
import { GavelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { useToast } from "@/components/ui/toast";
import { newSeed } from "@/game/api";
import { AUCTION, bidders, caller, CALLER, comers, feeOf, forecast, liveNow, mineNow, openingBid, slotsLeft, spans, starts, YOU, yours, type hallNow, type Lot, type Rival, type SpanId, type Standing, type StartId } from "@/game/auction";
import * as cat from "@/game/catalog";
import { auctionValue, carPower, inShop, marketPays, tripOf, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { classNames } from "./windows";

type Hall = ReturnType<typeof hallNow>;
/** What is open in the hall: a lot by its id, or your own car. */
export type HallPick = string;
export const OWN = "own";
const SOON = 700;
const brief = (model: string) => cat.carModel(model).name.split(" ").slice(1).join(" ").replace("Corolla ", "").replace("Skyline ", "") || cat.carModel(model).name;

/** The auctioneer, the four cars and the place for one of yours, under the hall. */
export function HallPanel({ hall, now, className, onPick }: { hall: Hall; now: number; className: string; onPick: (id: HallPick) => void }) {
  const { state } = useGame(), { lang, t } = useLang(), { live, mine } = state.auction, cell = "relative flex h-full w-full flex-col items-center rounded-md border-2 bg-surface-sunken px-0.5 pb-1 hover:border-accent", label = "max-w-full truncate px-0.5 text-[0.7rem] leading-4 font-bold tracking-tight md:text-xs md:tracking-normal short:text-[0.65rem]! short:tracking-tighter!";
  const sale = mine ? mineNow(mine, now) : null, at = live ? liveNow(live, now) : null, waits = at && (live!.held || at.stage !== "over") ? at : null;
  return (
    <section aria-label={t("Balai lelang", "Auction hall")} className={className}>
      <div className="flex items-center gap-3"><Avatar look={caller} crop="face" className="size-13 shrink-0 rounded-pill bg-sky short:size-10" />
        <div className="min-w-0 grow leading-5"><p className="font-bold">{CALLER}</p><p className="text-sm short:hidden">{t("Pilih mobil yang mau kamu tawar, atau titipkan mobilmu sendiri.", "Pick a car to bid on, or bring one of your own.")}</p>
          <p className="text-sm text-muted">{t(`Mobil baru dalam ${formatDays((hall.ends - now) / 1000, lang)}.`, `New cars in ${formatDays((hall.ends - now) / 1000, lang)}.`)}</p></div>
        {waits && <Button size="sm" className="shrink-0" onClick={() => onPick(waits.lot.id)}><GavelIcon className="size-5" />{waits.stage === "over" ? t("Lihat hasil", "See the result") : t("Kembali menawar", "Back to bidding")}</Button>}</div>
      <ul className="mt-2 grid grid-cols-5 gap-1 short:mt-1">
        {hall.lots.map((l) => { const m = cat.carModel(l.model), low = state.level < l.level, on = waits?.lot.id === l.id, over = l.over && !on; return (
          <li key={l.id}><button type="button" onClick={() => onPick(l.id)} className={clsx(cell, on ? "border-cta-edge" : "border-line", over && "opacity-60")} aria-label={`${t("Lelang", "Auction")} ${m.name}, ${low ? t(`mulai level ${l.level}`, `from level ${l.level}`) : over ? t("sudah selesai", "over") : on ? t("sedang berjalan", "going on now") : t(`buka ${formatAmount(l.start, lang)} koin`, `opens at ${formatAmount(l.start, lang)} coins`)}`}>
            <CarSprite small model={l.model} paint={l.paint} rim={l.rim} fit={l.fit} className="w-full max-w-24 short:max-w-13" /><span className={label}>{brief(l.model)}</span>
            {low ? <span className="flex items-center gap-0.5 text-xs leading-4 text-muted"><Lock aria-hidden className="size-3" strokeWidth={3} />Lv {l.level}</span> : over ? <span className="text-xs leading-4 text-muted">{t("Selesai", "Over")}</span> : <Price amount={l.start} currency="coins" className="text-xs max-md:[&_svg]:hidden short:[&_svg]:hidden [&_svg]:size-3.5" />}</button></li>); })}
        <li>{mine && sale ? <button type="button" onClick={() => onPick(OWN)} className={clsx(cell, "border-accent! bg-accent-soft!")} aria-label={`${t("Mobilmu", "Your car")} ${cat.carModel(mine.car.model).name}, ${sale.stage === "over" ? (sale.top ? t("terjual", "sold") : t("tidak laku", "not sold")) : t("sedang dilelang", "being auctioned")}`}>
          <CarSprite small model={mine.car.model} paint={mine.car.paint} rim={mine.car.rim} fit={mine.car.fit} className="w-full max-w-24 short:max-w-13" /><span className={label}>{t("Mobilmu", "Your car")}</span>
          <span className={clsx("text-xs leading-4 font-bold", sale.stage === "over" && "text-success")}>{sale.stage === "over" ? (sale.top ? t("Terjual!", "Sold!") : t("Ambil", "Take back")) : formatTime(Math.ceil(sale.left / 60_000) * 60, lang)}</span>{sale.stage === "over" && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</button>
          : <button type="button" onClick={() => onPick(OWN)} className="flex h-full w-full flex-col items-center justify-center rounded-md border-2 border-dashed border-accent bg-accent-soft px-0.5 text-center text-xs leading-4 font-bold hover:border-solid"><Plus aria-hidden className="size-6 text-accent" strokeWidth={3.5} />{t("Lelang mobilku", "Sell my car")}</button>}</li></ul>
    </section>
  );
}

const Lamp = ({ x, turn }: { x: number; turn: number }) => <g transform={`translate(${x} 0) rotate(${turn})`}><path d="M-9 8 -52 190H52L9 8Z" fill="#fff" opacity=".13" /><path d="M-8-4H8L12 12H-12Z" fill="#12283c" /><path d="M-10 12H10" stroke="#fff3b8" strokeWidth="4" strokeLinecap="round" /></g>;
/** The stage of the hall: drapes, spotlights, a round platform, and the desk on the left. */
const Backdrop = () => (
  <svg aria-hidden viewBox="0 0 400 210" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
    <path d="M-200-200H600V160H-200Z" fill="#1b55a8" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-196 + i * 20}-200h7V160h-7Z`} fill={i % 2 ? "#2d74d0" : "#123f84"} />)}
    <path d="M-200 156H600V420H-200Z" fill="#b56a35" /><path d="M-200 156H600v7H-200Z" fill="#ffc823" />{Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${200 + (i - 10) * 26} 163 ${200 + (i - 10) * 62} 260`} stroke="#8f5128" strokeWidth="1.500" />)}
    {[[110, 14], [240, 4], [360, -14]].map(([x, a]) => <Lamp key={x} x={x} turn={a} />)}
    <ellipse cx="246" cy="186" rx="136" ry="23" fill="#0c2c58" /><ellipse cx="246" cy="180" rx="136" ry="23" fill="#ffc823" /><ellipse cx="246" cy="178" rx="128" ry="20" fill="#f4f8fb" /><ellipse cx="246" cy="178" rx="100" ry="14" fill="#fff" />
  </svg>
);

/** The sale itself: the car on the platform, the auctioneer, the price of now, and everybody who bids. */
function SaleStage({ look, st, rivals, slow, sale }: { look: CarLook; st: Standing; rivals: Rival[]; /** Lasts for hours, so nobody is called out. */ slow?: boolean; /** It is your car that is sold. */ sale?: boolean }) {
  const { state } = useGame(), { lang, t } = useLang(), { top, stage, bids } = st, n = (x: number) => formatAmount(x, lang), nameOf = (who: number) => (who === YOU ? t("Kamu", "You") : bidders[who].name), won = top?.who === YOU;
  // Sounds for what happens while you watch, not for what is already over.
  const heard = useRef({ bids: bids.length, stage });
  useEffect(() => { const was = heard.current; heard.current = { bids: bids.length, stage }; if (stage === "over" && was.stage !== "over") { play("gavel"); if (won || (sale && top)) setTimeout(() => play("win"), 450); } else if (bids.length > was.bids && top?.who !== YOU) play("bid"); else if (stage !== was.stage && stage !== "open") play("tap"); }, [bids.length, stage, won, sale, top]);
  const line = stage === "over" ? (top ? t(`TERJUAL! ${n(top.amount)} koin untuk ${top.who === YOU ? "kamu" : nameOf(top.who)}.`, `SOLD! ${n(top.amount)} coins, to ${top.who === YOU ? "you" : nameOf(top.who)}.`) : t("Tidak ada yang menawar. Mobilnya pulang.", "Nobody made a bid. The car goes home."))
    : stage === "twice" ? t(`${n(top!.amount)}, dua kali…`, `${n(top!.amount)}, going twice…`) : stage === "once" ? t(`${n(top!.amount)}, satu kali…`, `${n(top!.amount)}, going once…`)
    : top ? t(`${n(top.amount)}! Ada yang lebih tinggi?`, `${n(top.amount)}! Do I hear more?`) : t(`Kita buka di ${n(st.next)}. Siapa berani?`, `We open at ${n(st.next)}. Who will start?`);
  const people = [...rivals.map((r) => ({ who: r.who, look: bidders[r.who].look, out: r.limit < st.next && r.who !== top?.who })), ...(sale ? [] : [{ who: YOU, look: state.avatar, out: false }])];
  return (
    <div className="min-w-0">
      <div data-testid="sale" data-stage={stage} data-top={top?.who ?? ""} className="relative h-[min(34dvh,17rem)] overflow-hidden rounded-lg border-4 border-hud md:h-[min(42dvh,22rem)] short:h-[calc(100dvh-11.5rem)] short:min-h-36"><Backdrop />
        <div aria-hidden className="absolute bottom-0 left-[2%] w-[24%] max-w-36 md:left-[5%]"><Avatar look={caller} className="-mb-[62%] block w-full" />
          <svg viewBox="0 0 120 84" className="relative block w-full overflow-visible"><path d="M12 18H108L102 84H18Z" fill="#a5602f" stroke="#3d1f0e" strokeWidth="3" strokeLinejoin="round" /><path d="M4 8H116V20H4Z" fill="#d98a4a" stroke="#3d1f0e" strokeWidth="3" strokeLinejoin="round" /><circle cx="60" cy="52" r="19" fill="#ffc823" stroke="#3d1f0e" strokeWidth="3" /></svg>
          <GavelIcon key={stage} className={clsx("absolute bottom-[14%] left-1/2 w-[30%] -translate-x-1/2", stage === "over" && "anim-pop")} /></div>
        <div className="absolute right-[1%] bottom-[2%] w-[72%] max-w-92 md:right-[7%] short:max-w-[calc((100dvh-11.5rem)*1.08)] short:right-[6%]"><CarSprite {...look} label={cat.carModel(look.model).name} /></div>
        <p role="status" key={`${stage}${bids.length}`} className={clsx("anim-pop absolute top-2 left-2 max-w-[calc(100%-1rem)] rounded-md border-3 px-3 py-1 text-sm leading-5 font-bold shadow-pop md:text-base short:text-sm!", stage === "over" && top ? "border-cta-edge bg-cta text-on-cta" : stage === "once" || stage === "twice" ? "border-danger bg-surface text-danger" : "border-hud bg-surface")}>{line}</p>
      </div>
      <ul aria-label={t("Peserta lelang", "Bidders")} className="mt-2 flex justify-center gap-1 short:mt-1">{people.map(({ who, look, out }) => { const lead = top?.who === who; return (
        <li key={who} data-bidder={who} className="flex min-w-0 max-w-22 flex-1 flex-col items-center text-center"><span className="relative"><Avatar look={look} crop="face" className={clsx("size-11 rounded-pill border-3 md:size-14 short:size-9!", lead ? "border-coins bg-cta-top" : "border-line bg-sky", out && "opacity-45 grayscale")} />
          {lead && <span aria-hidden key={bids.length} className="anim-pop absolute -top-1.5 -right-2 grid size-6 place-items-center rounded-pill border-2 border-surface bg-cta text-on-cta md:size-7"><Hand className="size-4" strokeWidth={3} /></span>}</span>
          <span className={clsx("w-full truncate text-[0.7rem] leading-4 font-bold md:text-xs", who === YOU && "text-accent")}>{who === YOU ? nameOf(who) : nameOf(who).split(" ").at(-1)}</span>{out && !slow && <span className="text-[0.7rem] leading-3 text-muted">{t("mundur", "out")}</span>}</li>); })}</ul>
    </div>
  );
}

/** The price of now, who holds it, and the seconds until the hammer. */
function PriceBoard({ st, slow, children }: { st: Standing; slow?: boolean; children?: ReactNode }) {
  const { lang, t } = useLang(), { top, stage } = st, who = top && (top.who === YOU ? t("Kamu", "You") : bidders[top.who].name);
  return (
    <div className={clsx("rounded-lg border-3 p-3 text-center short:p-2", top?.who === YOU ? "border-success bg-success-soft" : "border-line bg-surface-sunken")}>
      <p className="text-sm text-muted">{stage === "over" ? t("Harga akhir", "Final price") : top ? t("Tawaran tertinggi", "Highest bid") : t("Harga buka", "Opening price")}</p>
      <p key={top?.amount ?? 0} data-testid="price" className="anim-pop flex justify-center"><Price amount={top?.amount ?? st.next} currency="coins" className="text-3xl [&_svg]:size-8" /></p>
      <p className={clsx("font-bold", top?.who === YOU && "text-success")}>{who ?? t("Belum ada penawar", "No bids yet")}</p>
      {stage !== "over" && (slow ? <p className="mt-1 flex items-center justify-center gap-1 text-sm"><Clock aria-hidden className="size-4" strokeWidth={2.5} />{t(`Palu diketuk dalam ${formatTime(st.left / 1000, lang)}`, `The hammer falls in ${formatTime(st.left / 1000, lang)}`)}</p>
        : <div aria-hidden className="mt-2 h-3 overflow-hidden rounded-pill border border-line-input bg-surface"><div className={clsx("h-full rounded-pill transition-[width] duration-200 ease-linear", stage === "open" ? "bg-success" : "bg-danger")} style={{ width: `${Math.min(100, (st.left / (top ? AUCTION.sold : AUCTION.quiet)) * 100)}%` }} /></div>)}
      {children}
    </div>
  );
}
const split = "grid gap-3 md:grid-cols-[1.45fr_1fr] short:grid-cols-[1.35fr_1fr]", cell = (name: string, value: ReactNode) => <div className="min-w-0 rounded-md bg-surface-sunken px-2 py-1"><dt className="text-xs text-muted">{name}</dt><dd className="text-sm leading-4.5 font-bold">{value}</dd></div>;
/** What is on a car, in words. */
function useExtras() { const { t } = useLang(); return (c: Pick<OwnedCar, "rim" | "fit">) => [...(c.rim ? [t(`pelek ${cat.rim(c.rim).name[0]}`, `${cat.rim(c.rim).name[1]} rims`)] : []), ...Object.entries(c.fit ?? {}).flatMap(([slot, p]) => (slot === "livery" || slot === "plate" || slot === "sponsor" ? [] : [t(...cat.part(p).name)]))]; }

/** S63. One car of the hall: have a look at it, and take a seat. */
export function LotWindow({ lot, over, onClose }: { lot: Lot; over: boolean; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), extras = useExtras()(lot), m = cat.carModel(lot.model), low = state.level < lot.level, short = lot.start - state.coins, live = state.auction.live, now = useNow(1000), busy = !!live && (live.held > 0 || liveNow(live, now).stage !== "over");
  const no = low ? t(`Terbuka di level ${lot.level}`, `Opens at level ${lot.level}`) : over ? t("Lelang ini sudah selesai", "This sale is over") : busy ? t("Selesaikan dulu lelang yang sedang berjalan", "Finish the sale that is going on first") : short > 0 ? t(`Kurang ${formatAmount(short, lang)} koin`, `${formatAmount(short, lang)} coins short`) : null;
  return (
    <GameWindow open onOpenChange={(x) => !x && onClose()} size="xl" title={t(`Lelang ${m.name}`, `Auction: ${m.name}`)} footer={<>
      <div className="mr-auto min-w-0 leading-5"><p className="text-sm text-muted">{t("Harga buka", "Opening price")}</p><Price amount={lot.start} currency="coins" className="text-xl" /></div>{no && <p className="text-sm font-semibold text-danger">{no}</p>}
      {!over && <Button disabled={!!no} loading={pending === "auction-join"} onClick={() => act("auctionJoin", { lot: lot.id }, "auction-join")}>{low && <Lock aria-hidden className="size-4" strokeWidth={3} />}{t("Ikut lelang", "Take a seat")}</Button>}</>}>
      <div className={split}>
        <div className="min-w-0"><div className="showroom-floor [container-type:size] relative h-[min(36dvh,19rem)] overflow-hidden rounded-lg border-4 border-hud md:h-[min(46dvh,25rem)] short:h-[calc(100dvh-10.5rem)]"><Car3D inspect look={{ model: lot.model, paint: lot.paint, rim: lot.rim, fit: lot.fit }} name={m.name} /></div>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-center text-sm text-muted short:text-xs"><Hand aria-hidden className="size-4 shrink-0" />{t("Geser untuk memutar, cubit untuk zoom.", "Drag to turn, pinch to zoom.")}</p></div>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1"><RarityBadge rarity={m.rarity} /><span className="text-sm">{m.year} · {t(...classNames[m.class])} · {t(...lot.coat)}</span></p>
          <p className="mt-2 leading-5">“{t(...lot.story)}”</p>
          <p className="mt-2 rounded-md border-2 border-line px-2 py-1.5 text-sm">{extras.length ? <><b>{t("Sudah terpasang:", "Comes with:")}</b> {extras.join(", ")}.</> : t("Masih standar, belum ada part tambahan.", "Still stock, without extra parts.")}</p>
          <dl className="mt-2 grid grid-cols-2 gap-1.5">{cell(t("Kalau beli baru", "When bought new"), <Price amount={lot.fresh} currency="coins" className="text-sm" />)}{cell(t("Peserta lain", "Other bidders"), <span className="flex items-center gap-1"><Users aria-hidden className="size-4" />{t(`${lot.rivals.length} orang`, `${lot.rivals.length} people`)}</span>)}{cell(t("Tenaga", "Power"), `${m.power} HP`)}{cell(t("Naik setiap tawaran", "Each bid adds"), <Price amount={lot.step} currency="coins" className="text-sm" />)}</dl>
          <p className="mt-2 text-sm text-muted">{t("Lelangnya langsung mulai dan selesai sekitar satu menit. Setiap mobil hanya bisa kamu ikuti satu kali. Tentukan batas hargamu dulu.", "The sale starts at once and takes about a minute. You can try for each car only once. Decide on your limit first.")}</p></div>
      </div>
    </GameWindow>
  );
}

/** S63. The sale you are at. It goes on by itself, also when this window is closed. */
export function BidWindow({ onClose, onHome, onSeat }: { onClose: () => void; onHome: () => void; /** The car was taken, but the window stays. */ onSeat: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), now = useNow(200), [end, setEnd] = useState<{ live: NonNullable<typeof state.auction.live>; won: boolean; stored?: boolean; at: number } | null>(null), live = state.auction.live ?? end?.live; if (!live) return null;
  const { lot, ...st } = liveNow(live, now), m = cat.carModel(lot.model), over = st.stage === "over", won = over && st.top?.who === YOU, lead = st.top?.who === YOU, saved = lot.fresh - (st.top?.amount ?? 0), purse = state.coins + (end ? 0 : live.held), more = st.next + AUCTION.jump * lot.step;
  const bid = (amount: number) => act("auctionBid", { lot: lot.id, amount }, `bid-${amount}`);
  // Whoever closes the window after the hammer gets the car or the coins too.
  const settle = async () => { if (end) return true; if (won) onSeat(); const out = await act("auctionEnd", { lot: lot.id }, "auction-end"); if (out?.sale?.won) setEnd({ live, won: true, stored: out.sale.stored, at: now }); return !!out; };
  const leave = async () => { if (over && !end) { const out = await settle(); if (out && won) toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: t("Mobilnya sudah diantar ke garasimu.", "It was taken to your garage.") }); } onClose(); };
  // Buttons that take the place of the one just pressed wait a moment, so a double click does not press them too.
  const off = (amount: number) => over || lead || amount > purse || now < live.at + SOON, soon = !!end && now < end.at + SOON;
  return (
    <GameWindow open onOpenChange={(x) => !x && leave()} size="xl" title={t(`Lelang ${m.name}`, `Auction: ${m.name}`)} footer={end ? <><Button variant="secondary" className="mr-auto" disabled={soon} onClick={onHome}>{t("Lihat di garasi", "See it in the garage")}</Button><Button disabled={soon} onClick={onClose}>{t("Selesai", "Done")}</Button></>
      : over ? (won ? <Button loading={pending === "auction-end"} onClick={settle}>{t("Ambil mobilnya", "Take the car")}</Button> : <Button loading={pending === "auction-end"} onClick={leave}>{live.held ? t("Ambil koinku kembali", "Get my coins back") : t("Selesai", "Done")}</Button>)
      : <><p className="flex w-full min-w-0 flex-wrap items-center gap-x-3 text-sm leading-4.5 md:mr-auto md:block md:w-auto short:mr-auto short:block short:w-auto"><span className="flex items-center gap-1">{t("Koinmu", "Your coins")} <Price amount={purse} currency="coins" className="text-sm" /></span>{lead ? <b className="text-success">{t("Kamu yang tertinggi!", "You are on top!")}</b> : st.next > purse ? <b className="text-danger">{t("Koinmu tidak cukup lagi", "You cannot go any higher")}</b> : live.held > 0 && <b className="text-danger">{t("Tawaranmu dilewati!", "You were outbid!")}</b>}</p>
        <Button variant="secondary" className="max-md:grow short:grow-0" disabled={off(more)} onClick={() => bid(more)} aria-label={t(`Lompat ke ${formatAmount(more, lang)}`, `Jump to ${formatAmount(more, lang)}`)}>{formatAmount(more, lang)}</Button>
        <Button className="max-md:grow short:grow-0" disabled={off(st.next)} onClick={() => bid(st.next)}>{t("Tawar", "Bid")} {formatAmount(st.next, lang)}</Button></>}>
      <div className={split}><SaleStage look={lot} st={st} rivals={lot.rivals} />
        <div className="min-w-0 space-y-2"><PriceBoard st={st} />
          {over ? <p className={clsx("rounded-md p-3 font-semibold short:p-2 short:text-sm", won ? "bg-success-soft" : "bg-accent-soft")}>{end ? (end.stored ? t("Mobilnya sudah di gudang, karena garasimu penuh.", "The car is in storage, because your garage is full.") : t("Mobilnya sudah parkir di garasimu.", "The car is parked in your garage.")) : won ? t(`Selamat! ${m.name} jadi milikmu${saved > 0 ? `, ${formatAmount(saved, lang)} koin lebih murah daripada beli baru` : ""}.`, `Congratulations! The ${m.name} is yours${saved > 0 ? `, for ${formatAmount(saved, lang)} coins less than a new one` : ""}.`) : live.held ? t("Kali ini orang lain yang dapat. Koinmu kembali semuanya.", "Somebody else got it this time. All your coins come back.") : t("Mobilnya dibeli orang lain.", "Somebody else bought the car.")}</p>
            : <><dl className="grid grid-cols-2 gap-1.5">{cell(t("Kalau beli baru", "When bought new"), <Price amount={lot.fresh} currency="coins" className="text-sm" />)}{cell(t("Naik setiap tawaran", "Each bid adds"), <Price amount={lot.step} currency="coins" className="text-sm" />)}</dl>
              <p className="text-sm text-muted short:text-xs">{t("Koin tawaranmu ditahan dulu. Kalau kamu kalah, semuanya kembali.", "The coins of your bid are held. If you lose, you get all of them back.")}</p></>}
          <ol aria-label={t("Tawaran terakhir", "Last bids")} className="text-sm short:hidden">{st.bids.slice(-4).reverse().map((b, i) => <li key={b.at} className={clsx("flex justify-between border-b border-line py-0.5 last:border-0", i && "text-muted")}><span>{b.who === YOU ? t("Kamu", "You") : bidders[b.who].name}</span><b className="tabular-nums">{formatAmount(b.amount, lang)}</b></li>)}</ol></div></div>
    </GameWindow>
  );
}

/** S64. A car of your own: pick it, choose how low it opens and how long it stays, and see how the bidding goes. */
export function OwnSaleWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), now = useNow(200), mine = state.auction.mine, [car, setCar] = useState<string | null>(null), [start, setStart] = useState<StartId>("mid"), [span, setSpan] = useState<SpanId>("flash"), extras = useExtras();
  const c = state.cars.find((x) => x.id === car), value = c ? auctionValue(state, c, now) : 0, hope = useMemo(() => (c ? forecast(c.model, value, start, span) : null), [c, value, start, span]), left = slotsLeft(state, now), n = (x: number) => formatAmount(x, lang);
  if (mine) {
    const st = mineNow(mine, now), m = cat.carModel(mine.car.model), over = st.stage === "over", slow = mine.span !== "flash", pays = st.top ? yours(st.top.amount) : 0;
    const collect = async () => { const out = await act("auctionCollect", { car: mine.car.id }, "auction-collect"); if (!out) return; onClose(); toast(out.sale?.won ? { tone: "reward", title: t(`${m.name} terjual`, `${m.name} sold`), detail: t(`${n(pays)} koin masuk ke dompetmu.`, `${n(pays)} coins are yours.`) } : { tone: "reward", title: t(`${m.name} pulang`, `${m.name} is back`), detail: out.sale?.stored ? t("Garasimu penuh, jadi mobilnya masuk gudang.", "Your garage is full, so it went to storage.") : t("Mobilnya parkir lagi di garasimu.", "It is parked in your garage again.") }); };
    return (
      <GameWindow key="sale" open onOpenChange={(x) => !x && onClose()} size="xl" title={t(`Lelang mobilmu: ${m.name}`, `Your sale: ${m.name}`)} footer={over ? <Button loading={pending === "auction-collect"} onClick={collect}>{st.top ? <>{t("Ambil", "Collect")} <Price amount={pays} currency="coins" className="text-on-cta" /></> : t("Bawa pulang mobilnya", "Take the car home")}</Button>
        : <><p className="mr-auto text-sm">{slow ? t("Boleh ditinggal. Lelangnya tetap berjalan.", "You can leave. The sale goes on.") : t("Lelang kilat, sebentar lagi selesai.", "A quick sale. It is over soon.")}</p><Button variant="secondary" disabled={now < mine.at + SOON} onClick={onClose}>{t("Tutup", "Close")}</Button></>}>
        <div className={split}><SaleStage look={mine.car} st={st} rivals={st.rivals} slow={slow} sale />
          <div className="min-w-0 space-y-2"><PriceBoard st={st} slow={slow} />
            {st.top ? <dl className="rounded-md bg-surface-sunken px-3 py-1 text-sm">{[[t(`Bagian balai lelang, ${AUCTION.fee * 100}%`, `Share of the hall, ${AUCTION.fee * 100}%`), feeOf(st.top.amount)], [over ? t("Untukmu", "For you") : t("Untukmu saat ini", "For you right now"), pays]].map(([name, x]) => <div key={name} className="flex items-center justify-between gap-3 border-b border-line py-1.5 last:border-0"><dt>{name}</dt><dd><Price amount={x as number} currency="coins" className="text-sm" /></dd></div>)}</dl>
              : <p className="rounded-md bg-accent-soft p-3 text-sm font-semibold">{over ? t("Harga bukanya terlalu tinggi kali ini. Tidak ada biaya, dan mobilnya bisa kamu bawa pulang.", "The opening price was too high this time. It costs nothing, and you can take the car home.") : t("Menunggu penawar pertama…", "Waiting for the first bid…")}</p>}
            <ol aria-label={t("Tawaran terakhir", "Last bids")} className="text-sm short:hidden">{st.bids.slice(-5).reverse().map((b, i) => <li key={b.at} className={clsx("flex justify-between border-b border-line py-0.5 last:border-0", i && "text-muted")}><span>{bidders[b.who].name}</span><b className="tabular-nums">{n(b.amount)}</b></li>)}</ol></div></div>
      </GameWindow>
    );
  }
  if (c && hope) {
    const m = cat.carModel(c.model), sell = () => act("auctionSell", { car: c.id, start, span, seed: newSeed() }, "auction-sell"), market = marketPays(state, c, now), on = extras(c);
    const choice = <K extends string>(name: string, list: readonly { id: K; name: readonly [string, string] }[], now: K, set: (x: K) => void, note: (x: K) => string) => <fieldset><legend className="mb-1 font-bold">{name}</legend><div className="grid grid-cols-3 gap-1.5">{list.map((x) => <button key={x.id} type="button" aria-pressed={x.id === now} onClick={() => set(x.id)} className={clsx("relative rounded-md border-3 px-1 py-1.5 text-center leading-4.5", x.id === now ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-accent")}><b className="block">{t(...x.name)}</b><span className="text-xs text-muted">{note(x.id)}</span>{x.id === now && <span aria-hidden className="absolute -top-2 -right-1.5 grid size-5 place-items-center rounded-pill bg-accent text-on-accent"><Check className="size-3.5" strokeWidth={4} /></span>}</button>)}</div></fieldset>;
    return (
      <GameWindow key="terms" open onOpenChange={(x) => !x && onClose()} size="xl" title={t(`Lelang ${m.name}`, `Auction your ${m.name}`)} footer={<><Button variant="secondary" className="mr-auto" onClick={() => setCar(null)}><ArrowLeft aria-hidden className="size-5" />{t("Mobil lain", "Other car")}</Button>
        {left <= 0 && <p className="text-sm font-semibold text-danger">{t("Jatah hari ini sudah habis", "That was all for today")}</p>}<Button disabled={left <= 0} loading={pending === "auction-sell"} onClick={sell}>{t("Mulai lelang", "Start the sale")}</Button></>}>
        <div className={split}>
          <div><div className="showroom-floor relative overflow-hidden rounded-lg border-4 border-hud"><CarSprite model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} label={m.name} className="mx-auto w-full max-w-90 max-md:max-w-56 short:max-w-58" /></div>
            <p className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-sm"><RarityBadge rarity={m.rarity} />{t(`Tenaga ${carPower(c)} HP`, `${carPower(c)} HP`)}</p>{on.length > 0 && <p className="mt-1 text-center text-sm text-muted">{on.join(", ")}</p>}</div>
          <div className="space-y-3">
            {choice(t("Harga buka", "Opening price"), starts, start, setStart, (id) => n(openingBid(value, id)))}
            {choice(t("Lamanya", "How long"), spans, span, setSpan, (id) => t(`${comers(start, id)} penawar`, `${comers(start, id)} bidders`))}
            <dl aria-label={t("Perkiraan", "Forecast")} className="rounded-md bg-surface-sunken px-3 py-1 text-sm">{([[t("Peluang laku", "Chance to sell"), `${hope.chance}%`], [t("Perkiraan untukmu", "Likely for you"), <span key="p" className="flex items-center gap-1"><Price amount={hope.low} currency="coins" className="text-sm" />{hope.high > hope.low && `– ${n(hope.high)}`}</span>], [t("Pasar mobil membayar", "The car market pays"), market.credits ? `${market.credits} gems${market.coins ? ` + ${n(market.coins)}` : ""}` : <Price key="m" amount={market.coins} currency="coins" className="text-sm" />]] as [string, ReactNode][]).map(([name, x]) => <div key={name} className="flex items-center justify-between gap-3 border-b border-line py-1.5 last:border-0"><dt>{name}</dt><dd className="font-bold">{x}</dd></div>)}</dl>
            <p className="text-sm text-muted">{t(`Harga buka rendah menarik satu penawar lagi. Harga buka tinggi lebih aman, tapi bisa tidak laku. Kalau laku, balai lelang mengambil ${AUCTION.fee * 100}%. Kalau tidak, mobilnya pulang tanpa biaya. Selama dilelang, mobilnya tidak bisa dipakai atau ditarik.`, `A low opening price brings one more bidder. A high one is safer, but the car may not sell. If it sells, the hall keeps ${AUCTION.fee * 100}%. If not, it comes home at no cost. Until then you cannot use the car or take it back.`)}</p></div>
        </div>
      </GameWindow>
    );
  }
  const stuck = (x: OwnedCar) => (state.cars.length <= (state.bet.open ? 2 : 1) ? t("Sisakan satu mobil", "Keep at least one car") : tripOf(state, x.id) ? t("Sedang di jalan", "Out on the road") : state.bet.open?.car === x.id ? t("Sedang dipertaruhkan", "At stake in a bet") : inShop(x, now) ? t("Sedang di bengkel", "In the workshop") : null);
  return (
    <GameWindow key="pick" open onOpenChange={(x) => !x && onClose()} title={t("Lelang mobilku", "Sell a car of mine")} footer={<p className="mr-auto text-sm">{left > 0 ? t(`Hari ini masih bisa ${left} mobil.`, `You can bring ${left} more ${left > 1 ? "cars" : "car"} today.`) : t("Jatah hari ini sudah habis. Besok bisa lagi.", "That was all for today. Come back tomorrow.")}</p>}>
      <p className="mb-3">{t("Pilih mobil yang mau kamu daftarkan. Penawar datang sendiri, kamu tinggal menonton harganya naik.", "Pick the car you want to bring. The bidders come by themselves, you just watch the price go up.")}</p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 short:grid-cols-4">{state.cars.map((x) => { const m = cat.carModel(x.model), no = stuck(x); return (
        <li key={x.id}><button type="button" disabled={!!no} onClick={() => setCar(x.id)} aria-label={`${t("Pilih", "Pick")} ${m.name}${no ? `, ${no}` : ""}`} className="flex h-full w-full flex-col overflow-hidden rounded-md border-2 border-line bg-surface text-left shadow-card enabled:hover:border-accent disabled:opacity-60">
          <span className="stage block w-full"><CarSprite small model={x.model} paint={x.paint} rim={x.rim} fit={x.fit} className="w-full" /></span><span className="block p-2"><b className="block leading-5">{m.name}</b><span className="flex flex-wrap items-center gap-x-1 text-sm text-muted">{no ?? <>{t("Ditaksir", "Valued at")} <Price amount={auctionValue(state, x, now)} currency="coins" className="text-sm" /></>}</span></span></button></li>); })}</ul>
    </GameWindow>
  );
}
