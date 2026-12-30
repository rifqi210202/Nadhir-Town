"use client";
import clsx from "clsx";
import { BringToFront, Check, Lock, RotateCcw, RotateCw, Sticker, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { EmptyState } from "@/components/ui/empty-state";
import { formatAmount } from "@/components/ui/format";
import { CoffeeIcon, DealerIcon, FairIcon, GavelIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { DEALER } from "@/game/dealer";
import { HALL } from "@/game/auction";
import { FAIR } from "@/game/fair";
import { neighbors } from "@/game/hood";
import { keeper, YARD } from "@/game/junkyard";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { gotFrom, isShiny, lockOn, owns, priceOf, saleOn, merch, quizMerch, shopOf, shops, STICK, sticker, stickers, type Board, type Souvenirs, type Stuck } from "@/game/stickers";
import { BOARD, BoardArt, StickerPicture, StickerShape } from "./sticker-art";

/** Who stands behind the counter. */
function Keeper({ shop, className }: { shop: string; className?: string }) {
  const look = shop === YARD ? keeper : neighbors.find((n) => n.id === shop)?.look, Icon = shop === DEALER ? DealerIcon : shop === HALL ? GavelIcon : CoffeeIcon;
  return look ? <Avatar look={look} crop="face" className={clsx("shrink-0 rounded-pill bg-sky", className)} /> : <span className={clsx("grid shrink-0 place-items-center rounded-pill bg-sky", className)}><Icon className="size-3/4" /></span>;
}
const Sale = ({ className }: { className?: string }) => <span className={clsx("wide rounded-pill border-2 border-surface bg-danger px-1.5 text-xs leading-4 text-on-danger", className)}>-{Math.round((1 - STICK.sale) * 100)}%</span>;

type Props = { /** Opens this shop first. */ shop?: string; tab?: "all" | "stick"; /** Where you are standing. That shop opens here, the others are a trip away. */ here?: string; onGo: (place: string) => void; onClose: () => void };
export function StickerWindow({ shop, tab = "all", here, onGo, onClose }: Props) {
  const { state } = useGame(), { t } = useLang(), [at, setAt] = useState(shop), [on, setOn] = useState<string>(tab);
  if (at) return <SouvenirShop shop={shopOf(at)} onAll={() => { setOn("all"); setAt(undefined); }} onStick={() => { setOn("stick"); setAt(undefined); }} onClose={onClose} />;
  return <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("Stikerku", "My stickers")} tab={on} onTab={setOn} tabs={[
    { value: "all", label: t(`Koleksi ${state.stickers.own.length}/${stickers.length + merch.length + quizMerch.length}`, `Collection ${state.stickers.own.length}/${stickers.length + merch.length + quizMerch.length}`), content: <Collection here={here} onGo={(id) => (id === here ? setAt(id) : onGo(id))} /> },
    { value: "stick", label: t("Tempel", "Stick"), content: <StickTab onAll={() => setOn("all")} /> }]} />;
}

/** S90. The souvenir shop of a place on the map: four stickers that you find nowhere else. */
function SouvenirShop({ shop, onAll, onStick, onClose }: { shop: Souvenirs; onAll: () => void; onStick: () => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), toast = useToast(), now = useNow(1000), got = gotFrom(state, shop), sale = saleOn(now), [fresh, setFresh] = useState<string | null>(null), gift = STICK.full;
  const buy = async (id: string) => {
    const x = sticker(id), out = await act("buySticker", { id, ...priceOf(x, now) }, `sticker-${id}`); if (!out?.sticker) return; setFresh(id);
    if (out.sticker.full) toast({ tone: "reward", title: t(`Stiker ${shop.name[0]} lengkap!`, `All stickers of ${shop.name[1]}!`), detail: t(`Kamu dapat ${formatAmount(gift.coins, lang)} koin, ${gift.credits} gems, dan ${gift.xp} XP.`, `You got ${formatAmount(gift.coins, lang)} coins, ${gift.credits} gem and ${gift.xp} XP.`) });
  };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="lg" title={t("Toko oleh-oleh", "Souvenir shop")} footer={<><Button variant="ghost" className="mr-auto px-2!" onClick={onAll}>{t("Koleksi", "Collection")}</Button><Button variant="secondary" disabled={!state.stickers.own.length} onClick={onStick}>{t("Tempel stiker", "Stick them on")}</Button></>}>
      <div className="flex items-center gap-3"><Keeper shop={shop.id} className="size-14 short:size-11" /><div className="min-w-0 grow"><h3 className="wide text-lg leading-6">{t(...shop.name)}</h3><p className="rounded-md bg-accent-soft px-3 py-1.5 font-semibold short:py-1">{t(`“${shop.hello[0]}”`, `“${shop.hello[1]}”`)}</p></div></div>
      {/* The counter with its striped awning. */}
      <div className="relative mt-3 overflow-hidden rounded-md border-2 border-[#7a4a28] bg-[#f6dfb4] short:mt-2">
        <div aria-hidden className="h-5 bg-[repeating-linear-gradient(90deg,#e8402c_0_28px,#fff6dd_28px_56px)] shadow-[0_4px_0_rgb(58_28_0/.18)] short:h-3" />
        <ul className="grid grid-cols-2 gap-2.5 p-2.5 pt-4 sm:grid-cols-4 short:gap-2 short:p-2 short:pt-3">{shop.stickers.map((x) => {
          const mine = owns(state, x.id), lock = lockOn(state, x), price = priceOf(x, now), cost = price.credits ?? price.coins!, kind = price.credits ? "credits" : "coins", short = cost - state[kind], off = !mine && sale.id === x.id; return (
            <li key={x.id} data-sticker={x.id} data-own={mine} className={clsx("relative flex min-w-0 flex-col items-center rounded-md border-2 bg-surface p-2 text-center shadow-card", mine ? "border-success" : isShiny(x) ? "border-credits" : "border-line")}>
              <StickerPicture id={x.id} label={t(...x.name)} className={clsx("w-full max-w-28 short:max-w-20", fresh === x.id && "anim-pop", !mine && lock && "opacity-45 grayscale")} />{off && <Sale className="absolute top-1.5 left-1.5 rotate-[-8deg] text-sm!" />}
              <h4 className="mt-1 flex min-h-9 items-center text-sm leading-4.5 font-bold short:min-h-0">{t(...x.name)}</h4>
              <div className="mt-auto flex min-h-11 w-full flex-col items-center justify-center pt-1 short:min-h-9">{mine ? <p className="flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={4} />{t("Punyamu", "Yours")}</p>
                : lock === "others" ? <p className="text-xs leading-4 font-semibold"><Lock aria-hidden className="mr-1 inline size-3.5" />{t("Beli 3 lainnya dulu", "Get the other 3 first")}</p>
                : <Button size="sm" variant={short > 0 ? "secondary" : "primary"} disabled={short > 0} loading={pending === `sticker-${x.id}`} className="w-full px-1!" aria-label={t(`Beli ${x.name[0]}, ${formatAmount(cost, "id")} ${kind === "coins" ? "koin" : "gems"}`, `Buy ${x.name[1]}, ${formatAmount(cost, "en")} ${kind === "coins" ? "coins" : "gems"}`)} onClick={() => buy(x.id)}><Price amount={cost} currency={kind} className="text-inherit!" /></Button>}
                {!mine && !lock && short > 0 && <p className="mt-0.5 text-xs leading-4 text-muted">{t(`Kurang ${formatAmount(short, "id")}`, `${formatAmount(short, "en")} short`)}</p>}</div>
            </li>); })}</ul>
      </div>
      <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2 text-sm">{got === shop.stickers.length ? <><Check aria-hidden className="size-4 text-success" strokeWidth={4} />{t("Stiker dari toko ini sudah lengkap.", "You have every sticker of this shop.")}</> : <>{t(`${got} dari ${shop.stickers.length}. Kalau lengkap:`, `${got} of ${shop.stickers.length}. For all of them:`)} <Price amount={gift.coins} currency="coins" className="text-sm" /><Price amount={gift.credits} currency="credits" className="text-sm" /></>}</p>
    </GameWindow>
  );
}

/** S91. The album: every shop of the town with its four stickers. */
function Collection({ here, onGo }: { here?: string; onGo: (place: string) => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), sale = saleOn(now), from = shopOf(sale.shop), bargain = !owns(state, sale.id) && state.level >= from.level;
  return (
    <div className="space-y-3">
      <p>{t("Setiap tempat di peta punya toko oleh-oleh dengan 4 stiker sendiri. Yang kilau terbuka setelah 3 lainnya kamu punya.", "Every place on the map has a souvenir shop with 4 stickers of its own. The shiny one opens once you have the other 3.")}</p>
      {bargain && <button type="button" onClick={() => onGo(from.id)} className="flex w-full items-center gap-3 rounded-md border-2 border-danger bg-surface px-3 py-1.5 text-left shadow-card hover:brightness-105"><StickerPicture id={sale.id} className="size-14 shrink-0 rotate-[-8deg]" /><span className="min-w-0 grow leading-5"><b className="block">{t(`Hari ini setengah harga: ${sale.name[0]}`, `Half price today: ${sale.name[1]}`)}</b><span className="text-sm">{t(`Di toko ${from.name[0]}`, `In the shop of ${from.name[1]}`)}</span></span><Price amount={priceOf(sale, now).coins!} currency="coins" /></button>}
      <ul className="grid gap-2.5 sm:grid-cols-2">{shops.map((x) => { const n = gotFrom(state, x), low = state.level < x.level, full = n === x.stickers.length; return (
        <li key={x.id} data-shop={x.id} data-got={n} className={clsx("rounded-md border-2 bg-surface p-2.5 shadow-card", full ? "border-coins" : "border-line")}>
          <div className="mb-1.5 flex items-center gap-2"><Keeper shop={x.id} className={clsx("size-9", low && "opacity-50 grayscale")} /><h3 className="min-w-0 grow truncate font-bold">{t(...x.name)}</h3>
            {full ? <p className="flex items-center gap-1 text-sm font-bold text-success"><Check aria-hidden className="size-4" strokeWidth={4} />{t("Lengkap", "Complete")}</p> : low ? <p className="flex items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {x.level}</p> : <Button size="sm" variant="secondary" aria-label={here === x.id ? t(`Buka toko ${x.name[0]}`, `Open the shop of ${x.name[1]}`) : t(`Pergi ke toko ${x.name[0]}`, `Go to the shop of ${x.name[1]}`)} onClick={() => onGo(x.id)}>{here === x.id ? t("Buka toko", "Open shop") : t("Ke sana", "Go there")}</Button>}</div>
          <ul className="grid grid-cols-4 gap-1.5">{x.stickers.map((y) => { const mine = owns(state, y.id); return <li key={y.id} title={t(...y.name)} className={clsx("rounded-sm p-0.5 text-center", mine ? "bg-linear-to-b from-sky to-accent-soft" : "bg-surface-sunken")}><StickerPicture id={y.id} ghost={!mine} label={mine ? t(...y.name) : t(`${y.name[0]}, belum punya`, `${y.name[1]}, not yours yet`)} className="mx-auto w-full max-w-20" /></li>; })}</ul>
        </li>); })}</ul>
      <section aria-labelledby="merch" data-merch={[...merch, ...quizMerch].filter((x) => owns(state, x.id)).length} className="rounded-md border-2 border-line bg-surface p-2.5 shadow-card">
        <h3 id="merch" className="flex items-center gap-2 font-bold"><FairIcon className="size-8 shrink-0" />{t(...FAIR.name)}</h3><p className="mb-1.5 text-sm">{t("Tidak dijual. Dua belas yang pertama datang bersama mobil yang kamu beli di pameran, enam terakhir dari kuis di booth.", "Not for sale. The first twelve come with the cars you buy at the show, the last six from the quiz at the booths.")}</p>
        <ul className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">{[...merch, ...quizMerch].map((y) => { const mine = owns(state, y.id); return <li key={y.id} title={t(...y.name)} className={clsx("rounded-sm p-0.5 text-center", mine ? "bg-linear-to-b from-sky to-accent-soft" : "bg-surface-sunken")}><StickerPicture id={y.id} ghost={!mine} label={mine ? t(...y.name) : t(`${y.name[0]}, belum punya`, `${y.name[1]}, not yours yet`)} className="mx-auto w-full max-w-20" /></li>; })}</ul>
      </section>
    </div>
  );
}

function StickTab({ onAll }: { onAll: () => void }) {
  const { state } = useGame(), { t } = useLang(), [board, setBoard] = useState<Board>("door");
  if (!state.stickers.own.length) return <EmptyState icon={Sticker} title={t("Belum punya stiker", "No stickers yet")} action={<Button onClick={onAll}>{t("Lihat tokonya", "See the shops")}</Button>}>{t("Beli satu di toko oleh-oleh, lalu tempel di sini.", "Buy one in a souvenir shop, then stick it on here.")}</EmptyState>;
  return <><div role="group" aria-label={t("Mau ditempel di mana?", "Where to stick them?")} className="mb-3 grid grid-cols-2 gap-2 short:mb-2">{([["door", t("Pintu garasi", "Garage door")], ["box", t("Kotak perkakas", "Toolbox")]] as const).map(([id, name]) => <button key={id} type="button" aria-pressed={board === id} onClick={() => setBoard(id)} className={clsx("min-h-11 rounded-md border-2 font-bold short:min-h-9", board === id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface hover:border-accent")}>{name}</button>)}</div><Sticking key={board} board={board} /></>;
}

const first = [[50, 45], [25, 30], [75, 30], [25, 68], [75, 68], [50, 75], [50, 20]], clamp = (n: number, low = 0, high = 100) => Math.round(Math.max(low, Math.min(high, n)));
/** S92. Stickers on the garage door or the toolbox. You drag them, and what you see is kept by itself. */
function Sticking({ board }: { board: Board }) {
  const { state, act } = useGame(), { t } = useLang(), [list, setList] = useState<Stuck[]>(state.stickers[board]), [pick, setPick] = useState<number | null>(null), frame = useRef<HTMLDivElement>(null), grab = useRef<{ x: number; y: number; from: Stuck } | null>(null), kept = useRef(list), latest = useRef(list), n = useRef(0);
  const keep = useCallback(() => { if (latest.current === kept.current) return; kept.current = latest.current; void act("stickBoard", { board, list: latest.current }, `stick-${board}-${n.current++}`); }, [act, board]);
  // Kept a moment after the last change, and at once when the window closes.
  useEffect(() => { latest.current = list; const x = setTimeout(keep, 250); return () => clearTimeout(x); }, [list, keep]); useEffect(() => () => keep(), [keep]);
  const change = (i: number, f: (p: Stuck) => Partial<Stuck>) => setList((all) => all.map((p, j) => (j === i ? { ...p, ...f(p) } : p))), { size } = STICK, on = pick !== null ? list[pick] : undefined, full = list.length >= STICK.perBoard;
  const add = (id: string) => { const [x, y] = first[list.length % first.length]; setList([...list, { id, x, y, size: 120, turn: [-8, 6, -4, 10, 0][list.length % 5] }]); setPick(list.length); frame.current?.scrollIntoView({ block: "nearest" }); };
  const turn = (d: number) => change(pick!, (p) => ({ turn: ((p.turn + d + 540) % 360) - 180 })), grow = (d: number) => change(pick!, (p) => ({ size: clamp(p.size + d, size.min, size.max) }));
  const front = () => { setList([...list.filter((_, j) => j !== pick), list[pick!]]); setPick(list.length - 1); }, off = () => { setList(list.filter((_, j) => j !== pick)); setPick(null); };
  const drag = (i: number, p: Stuck) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); setPick(i); grab.current = { x: e.clientX, y: e.clientY, from: p }; },
    onPointerMove: (e: PointerEvent) => { const g = grab.current, b = frame.current?.getBoundingClientRect(); if (!g || !b) return; change(i, () => ({ x: clamp(g.from.x + ((e.clientX - g.x) / b.width) * 100), y: clamp(g.from.y + ((e.clientY - g.y) / b.height) * 100) })); },
    onPointerUp: () => { grab.current = null; }, onPointerCancel: () => { grab.current = null; },
    onKeyDown: (e: KeyboardEvent) => { const s = { ArrowRight: [2, 0], ArrowLeft: [-2, 0], ArrowDown: [0, 3], ArrowUp: [0, -3] }[e.key]; if (!s) return; e.preventDefault(); setPick(i); change(i, (q) => ({ x: clamp(q.x + s[0]), y: clamp(q.y + s[1]) })); },
  });
  const tools = [[ZoomOut, t("Perkecil", "Smaller"), () => grow(-size.step), on?.size === size.min], [ZoomIn, t("Perbesar", "Bigger"), () => grow(size.step), on?.size === size.max], [RotateCcw, t("Putar kiri", "Turn left"), () => turn(-STICK.turn), false], [RotateCw, t("Putar kanan", "Turn right"), () => turn(STICK.turn), false], [BringToFront, t("Ke depan", "To the front"), front, pick === list.length - 1], [Trash2, t("Lepas", "Take off"), off, false]] as const;
  return (
    <div className="gap-4 max-md:space-y-3 md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:grid short:grid-cols-2 short:gap-3 short:space-y-0">
      <div className="min-w-0">
        <div ref={frame} data-testid="board" data-count={list.length} onPointerDown={(e) => { if (e.target === e.currentTarget) setPick(null); }} className="relative aspect-[400/230] w-full overflow-hidden rounded-md border-4 border-coins select-none short:mx-auto short:max-w-72">
          <svg aria-hidden viewBox={`0 0 ${BOARD.w} ${BOARD.h}`} className="pointer-events-none absolute inset-0 size-full"><BoardArt board={board} /></svg>
          {list.map((p, i) => <button key={i} type="button" aria-pressed={pick === i} aria-label={t(`${sticker(p.id).name[0]}, geser dengan jari atau tombol panah`, `${sticker(p.id).name[1]}, move with a finger or the arrow keys`)} data-stuck={p.id} {...drag(i, p)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPick(i)}
            className={clsx("absolute aspect-square cursor-grab touch-none rounded-md outline-offset-2 active:cursor-grabbing", pick === i && "outline-3 outline-accent outline-dashed")} style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${((BOARD.sticker * p.size) / 100 / BOARD.w) * 100}%`, transform: `translate(-50%,-50%) rotate(${p.turn}deg)` }}><svg aria-hidden viewBox="0 0 100 100" className="size-full overflow-visible"><StickerShape id={p.id} /></svg></button>)}
          {!list.length && <p className="pointer-events-none absolute inset-0 grid place-items-center"><span className="rounded-pill bg-hud px-3 py-1 text-sm font-bold text-on-hud">{t("Pilih stiker, lalu geser ke mana saja", "Pick a sticker and drag it anywhere")}</span></p>}
        </div>
        <div role="group" aria-label={t("Atur stiker", "Adjust the sticker")} className="mt-2 grid grid-cols-6 gap-1.5">{tools.map(([Icon, name, go, done], i) => <button key={name} type="button" title={name} disabled={!on || done} onClick={go} className={clsx("flex min-h-12 min-w-0 short:min-h-11 flex-col items-center justify-center rounded-md border-2 border-line bg-surface text-xs leading-3.5 font-bold hover:border-accent disabled:opacity-45 disabled:hover:border-line", i === 5 && "text-danger")}><Icon aria-hidden className="size-5" /><span className="text-center max-md:sr-only short:sr-only">{name}</span></button>)}</div>
      </div>
      <section aria-label={t("Stiker milikmu", "Your stickers")} className="min-w-0">
        <p className="mb-1.5 text-sm">{full ? t(`Sudah ${STICK.perBoard} stiker. Lepas satu dulu.`, `There are ${STICK.perBoard} stickers. Take one off first.`) : t(`Ketuk untuk menempel. ${list.length} dari ${STICK.perBoard} terpasang.`, `Tap one to stick it on. ${list.length} of ${STICK.perBoard} in place.`)}</p>
        <ul className="grid grid-cols-5 gap-1.5 md:grid-cols-4">{[...stickers, ...merch, ...quizMerch].filter((x) => owns(state, x.id)).map((x) => <li key={x.id}><button type="button" disabled={full} aria-label={t(`Tempel ${x.name[0]}`, `Stick on ${x.name[1]}`)} title={t(...x.name)} onClick={() => add(x.id)} className="w-full rounded-md border-2 border-line bg-linear-to-b from-sky to-accent-soft p-0.5 hover:border-accent disabled:opacity-45"><StickerPicture id={x.id} className="w-full" /></button></li>)}</ul>
        {board === "door" ? <p className="mt-2 text-sm text-muted">{t("Terlihat di garasimu, di foto garasi, dan oleh teman yang membuka file garasimu.", "You see them in your garage, in garage photos, and friends see them when they open your garage file.")}</p> : <p className="mt-2 text-sm text-muted">{t("Kotak perkakas ini hanya ada di sini, khusus untukmu.", "This toolbox lives here, just for you.")}</p>}
      </section>
    </div>
  );
}
