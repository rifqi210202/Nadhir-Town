"use client";
import clsx from "clsx";
import { Check, Heart, Lock, Meh, PartyPopper, Smile, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import type { Outcome } from "@/game/engine";
import { bowsFor, BOWS, dayAt, GIFT, gift, gifts, giftsLeft, givenOn, papers, partyOn, pointsOf, REPEAT, ribbons, tastes, type GiftResult, type PaperId, type RibbonId } from "@/game/gifts";
import { neighbor, neighbors, openTo } from "@/game/hood";
import { uid, useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { ItemPicture } from "./art";
import { BowIcon, GiftArt, GiftBox, PaperChip } from "./gift-art";

const faces: { Icon: LucideIcon; tone: string; name: readonly [string, string] }[] = [{ Icon: X, tone: "bg-surface-sunken text-muted", name: ["Bingung", "Puzzled"] }, { Icon: Meh, tone: "bg-accent-soft text-accent", name: ["Biasa saja", "It is fine"] }, { Icon: Smile, tone: "bg-warning-soft text-coins-ink", name: ["Suka", "Likes it"] }, { Icon: Heart, tone: "bg-danger text-on-danger", name: ["Suka sekali", "Loves it"] }];
export const Bows = ({ n, className = "h-5" }: { n: number; className?: string }) => { const { t } = useLang(); return <span role="img" data-bows={n} aria-label={t(`${n} dari ${BOWS.length} pita`, `${n} of ${BOWS.length} bows`)} className="inline-flex gap-0.5">{BOWS.map((b, i) => <BowIcon key={b.points} on={i < n} className={className} />)}</span>; };
/** How far it is to the next bow, and what it brings. */
function Next({ who, points }: { who: string; points: number }) {
  const { t } = useLang(), n = bowsFor(points), next = BOWS[n], from = n ? BOWS[n - 1].points : 0; if (!next) return <p className="text-sm font-semibold">{t("Kalian sahabat paling dekat.", "You could not be closer friends.")}</p>;
  return <div><div role="progressbar" aria-label={t("Pita berikutnya", "The next bow")} aria-valuemin={from} aria-valuemax={next.points} aria-valuenow={points} className="h-3 overflow-hidden rounded-pill border-2 border-line-input bg-surface-sunken"><div className="h-full rounded-pill bg-[#ff4f7d] transition-[width] duration-700" style={{ width: `${((points - from) / (next.points - from)) * 100}%` }} /></div>
    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm text-muted"><span>{t(`${next.points - points} poin lagi:`, `${next.points - points} more ${next.points - points === 1 ? "point" : "points"}:`)}</span>{next.keepsake ? <b className="text-ink">{t(...cat.item(tastes[who].keepsake).name)}</b> : <><Price amount={next.coins!} currency="coins" className="text-sm" />{next.credits && <Price amount={next.credits} currency="credits" className="text-sm" />}</>}</p></div>;
}

/** S107. Who gets it, what is in it, and how it is wrapped. */
export function GiftWindow({ who, onClose }: { who?: string; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), day = dayAt(now), given = givenOn(state, day), left = giftsLeft(state, day), party = partyOn(state, day), open = openTo(state);
  const [to, setTo] = useState(() => (who && open.some((n) => n.id === who) ? who : (party && !given.includes(party) ? party : open.find((n) => !given.includes(n.id))?.id) ?? open[0].id)), [pick, setPick] = useState<string | null>(null), [paper, setPaper] = useState<PaperId>("dots"), [ribbon, setRibbon] = useState<RibbonId>("gold"), [result, setResult] = useState<Outcome | null>(null);
  if (result?.given) return <Opened out={result} paper={paper} ribbon={ribbon} left={left} onClose={onClose} onMore={() => { setResult(null); setPick(null); setTo(open.find((n) => !given.includes(n.id))?.id ?? to); }} />;
  const n = neighbor(to), x = tastes[to], g = pick ? gift(pick) : null, had = given.includes(to), points = pointsOf(state, to), known = state.gifts.tried[to] ?? {}, last = state.gifts.last[to], short = g && state.coins < g.price;
  const send = async () => { if (!g) return; const out = await act("sendGift", { id: uid(), who: to, gift: g.id, paper, ribbon }, `gift-${to}`); if (out?.given) { setResult(out); play(out.given.like === 3 ? "prize" : "coins"); } };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t("Kado untuk tetangga", "Gifts for the neighbors")}
      footer={<><p data-left={left} className="mr-auto text-sm">{left ? t(`Hari ini masih ${left} kado`, `${left} more ${left === 1 ? "gift" : "gifts"} today`) : t("Kado hari ini sudah habis", "No more gifts today")}</p>{g && !had && left > 0 && <Price amount={g.price} currency="coins" />}
        <Button disabled={!g || had || !left || !!short} loading={pending === `gift-${to}`} onClick={send}>{had ? t("Sudah dikirim", "Already sent") : !left ? t("Datang lagi besok", "Come back tomorrow") : !g ? t("Pilih isinya", "Pick a gift") : short ? t("Koin kurang", "Not enough coins") : t("Kirim kado", "Send the gift")}</Button></>}>
      <div className="gap-4 max-md:space-y-3 md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start short:grid short:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] short:gap-3 short:space-y-0">
        <div className="min-w-0 space-y-3">
          <fieldset><legend className="mb-1.5 font-bold">{t("Untuk siapa?", "Who is it for?")}</legend><div className="grid grid-cols-6 gap-1.5">{neighbors.map((m) => { const low = state.level < m.level, done = given.includes(m.id); return (
            <label key={m.id} data-neighbor={m.id} className={clsx("relative flex min-w-0 flex-col items-center rounded-md border-2 border-line bg-surface px-0.5 py-1 select-none has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-3 has-focus-visible:outline-accent", low ? "opacity-55" : "cursor-pointer hover:border-accent")}><input type="radio" name="gift-to" className="sr-only top-3 left-3" disabled={low} checked={to === m.id} onChange={() => { setTo(m.id); setPick(null); }} aria-label={low ? t(`${m.name}, terbuka di level ${m.level}`, `${m.name}, opens at level ${m.level}`) : `${m.name}${party === m.id ? t(", sedang bahagia", ", having a happy day") : ""}${done ? t(", sudah dapat kado", ", got a gift today") : ""}`} />
              <Avatar look={m.look} crop="face" className={clsx("size-12 rounded-pill bg-sky short:size-10", low && "grayscale")} /><span className="max-w-full truncate text-xs leading-4 font-bold">{low ? <span className="inline-flex items-center gap-0.5"><Lock aria-hidden className="size-3" strokeWidth={3} />Lv {m.level}</span> : m.name}</span>
              {done ? <span aria-hidden className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-pill border-2 border-surface bg-success text-on-success"><Check className="size-3" strokeWidth={4} /></span> : party === m.id && <span aria-hidden className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-pill border-2 border-surface bg-danger text-on-danger"><PartyPopper className="size-3.5" strokeWidth={2.75} /></span>}</label>); })}</div></fieldset>
          <section aria-label={n.name} className="rounded-md border-2 border-accent bg-accent-soft p-2.5"><div className="flex flex-wrap items-center gap-x-3 gap-y-0.5"><b className="grow">{n.name}</b><Bows n={bowsFor(points)} /></div><p className="my-1 font-semibold">{t(`“${x.hint[0]}”`, `“${x.hint[1]}”`)}</p>
            {party === to && <p className="my-1.5 flex items-start gap-1.5 rounded-sm bg-warning-soft px-2 py-1 text-sm font-semibold text-warning"><PartyPopper aria-hidden className="mt-0.5 size-4 shrink-0" />{t(`${x.party[0]}. Poin kadonya dua kali lipat!`, `${x.party[1]}. A gift counts double today!`)}</p>}<Next who={to} points={points} /></section>
          <fieldset><legend className="mb-1.5 font-bold">{t("Isinya apa?", "What is in it?")}</legend><div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-4 lg:grid-cols-6 short:grid-cols-4">{gifts.map((o) => { const low = state.level < o.level, face = known[o.id] === undefined ? null : faces[known[o.id]]; return (
            <label key={o.id} data-gift={o.id} data-like={known[o.id]} className={clsx("relative flex min-w-0 flex-col items-center rounded-md border-2 border-line bg-surface p-1 text-center select-none has-checked:border-accent has-checked:bg-accent-soft has-checked:outline-3 has-checked:outline-coins has-focus-visible:outline-3 has-focus-visible:outline-accent", low ? "bg-surface-sunken" : "cursor-pointer shadow-card hover:border-accent")}><input type="radio" name="gift" className="sr-only top-3 left-3" disabled={low} checked={pick === o.id} onChange={() => setPick(o.id)} aria-label={`${t(...o.name)}${low ? t(`, terbuka di level ${o.level}`, `, opens at level ${o.level}`) : ""}${face ? `, ${t(...face.name).toLowerCase()}` : ""}${last === o.id ? t(", kado terakhir", ", the last gift") : ""}`} />
              <GiftArt id={o.id} className={clsx("size-12 short:size-9", low && "opacity-45 grayscale")} /><span className="line-clamp-2 grid min-h-8 w-full place-items-center text-xs leading-4 font-semibold">{t(...o.name)}</span>{low ? <span className="flex items-center gap-0.5 text-xs font-bold text-muted"><Lock aria-hidden className="size-3" strokeWidth={3} />Lv {o.level}</span> : <Price amount={o.price} currency="coins" className="text-xs" />}
              {face && <span aria-hidden className={clsx("absolute -top-1 -right-1 grid size-6 place-items-center rounded-pill border-2 border-surface", face.tone)}><face.Icon className={clsx("size-3.5", known[o.id] === 3 && "fill-current")} strokeWidth={3} /></span>}{last === o.id && <span aria-hidden className="absolute top-1 left-1 rounded-pill bg-hud px-1.5 text-[.65rem] leading-4 font-bold text-on-hud">{t("terakhir", "last")}</span>}</label>); })}</div></fieldset>
        </div>
        <section aria-label={t("Bungkusnya", "The wrapping")} className="min-w-0 rounded-md border-2 border-line bg-surface p-3 shadow-card md:sticky md:top-0 short:sticky short:top-0 short:p-2">
          <div className="relative grid place-items-center rounded-md bg-linear-to-b from-sky to-accent-soft p-2"><GiftBox paper={paper} ribbon={ribbon} className="w-full max-w-52 max-md:max-w-40 short:max-w-20" />{g && <span className="absolute right-2 bottom-2 grid size-14 place-items-center rounded-pill border-3 border-surface bg-accent-soft shadow-card short:size-11"><GiftArt id={g.id} className="size-10 short:size-8" /></span>}</div>
          <fieldset className="mt-2.5"><legend className="mb-1 text-sm font-bold">{t("Kertas kado", "Paper")}</legend><div className="grid grid-cols-6 gap-1.5">{papers.map((p) => <label key={p.id} title={t(...p.name)} className="relative aspect-square cursor-pointer overflow-hidden rounded-sm border-2 border-line-input has-checked:border-accent has-checked:outline-3 has-checked:outline-coins has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="paper" className="sr-only top-2 left-2" checked={paper === p.id} onChange={() => setPaper(p.id)} aria-label={t(...p.name)} /><PaperChip id={p.id} className="size-full" /></label>)}</div></fieldset>
          <fieldset className="mt-2"><legend className="mb-1 text-sm font-bold">{t("Pita", "Ribbon")}</legend><div className="grid grid-cols-6 gap-1.5">{ribbons.map((r) => <label key={r.id} title={t(...r.name)} className="relative grid aspect-square cursor-pointer place-items-center rounded-pill border-2 border-line-input has-checked:border-accent has-checked:outline-3 has-checked:outline-coins has-focus-visible:outline-3 has-focus-visible:outline-accent" style={{ background: `linear-gradient(${r.color} 45%, ${r.deep})` }}><input type="radio" name="ribbon" className="sr-only top-2 left-2" checked={ribbon === r.id} onChange={() => setRibbon(r.id)} aria-label={t(...r.name)} /></label>)}</div></fieldset>
          <p className="mt-2 text-sm text-muted">{t("Setiap tetangga punya kertas kesukaan. Kalau pas, poinnya bertambah.", "Every neighbor has a favorite paper. The right one adds points.")}</p>
        </section>
      </div>
    </GameWindow>
  );
}

/** S108. The neighbor opens it. */
function Opened({ out, paper, ribbon, left, onClose, onMore }: { out: Outcome; paper: PaperId; ribbon: RibbonId; left: number; onClose: () => void; onMore: () => void }) {
  const r = out.given as GiftResult, { state } = useGame(), { t } = useLang(), n = neighbor(r.who), x = tastes[r.who], face = faces[r.like], [on, setOn] = useState(false), more = left > 0 && openTo(state).some((m) => !state.gifts.done.includes(m.id)), done = useRef<HTMLButtonElement>(null);
  // The buttons come after the lid, so a double click on "send" presses none of them.
  useEffect(() => { const id = setTimeout(() => setOn(true), 1300); return () => clearTimeout(id); }, []); useEffect(() => { if (on) done.current?.focus({ preventScroll: true }); }, [on]);
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={on ? t(...face.name) : t(`${n.name} membuka kadomu`, `${n.name} opens your gift`)} footer={on && <>{more && <Button variant="secondary" onClick={onMore}>{t("Kirim kado lain", "Send another one")}</Button>}<Button ref={done} onClick={onClose}>{t("Selesai", "Done")}</Button></>}>
      <div className="items-center gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2">
        <div data-testid="gift-stage" data-on={on} className="stage relative flex items-end justify-center overflow-hidden rounded-md px-2 pt-6 pb-2">
          {on && r.like === 3 && <span aria-hidden className="anim-burst absolute top-1/2 left-2/3 size-[70%] -translate-1/2 rounded-pill bg-coins/40 blur-xl motion-reduce:hidden" />}
          <Avatar look={{ ...n.look, face: on ? (["calm", "smile", "wink", "grin"] as const)[r.like] : n.look.face }} className={clsx("relative h-52 w-[46%] short:h-40", on && r.like > 1 && "anim-hop motion-reduce:animate-none")} /><GiftBox open paper={paper} ribbon={ribbon} inside={r.gift} className="relative w-[54%] max-w-52" />
          {on && r.like > 1 && <span aria-hidden className="anim-pop absolute top-3 left-[38%] grid size-12 place-items-center rounded-pill border-3 border-surface bg-danger text-on-danger shadow-pop"><Heart className="size-6 fill-current" /></span>}
        </div>
        <div role="status" data-like={r.like} data-points={r.points} className={clsx("mt-3 md:mt-0 short:mt-0", !on && "invisible")}>
          <p className="rounded-md bg-accent-soft px-3 py-2 font-semibold">{`“${t(...(r.again ? REPEAT : x.says[r.like]))}”`}</p>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1"><b className="wide flex items-center gap-1.5 text-xl"><BowIcon on className="h-7" />{t(`+${r.points} poin`, `+${r.points} ${r.points === 1 ? "point" : "points"}`)}</b>{out.reward?.xp && <span className="font-bold">+{out.reward.xp} XP</span>}</p>
          <ul className="text-sm">{r.paper && <li className="font-semibold text-success">{t("Dibungkus kertas kesukaannya", "Wrapped in their favorite paper")}</li>}{r.party && <li className="font-semibold text-success">{t("Hari bahagia, poinnya dua kali lipat", "A happy day, so the points count double")}</li>}{r.again && <li className="text-muted">{t("Kado yang sama dua kali berturut-turut kurang disukai", "The same gift twice in a row is worth less")}</li>}</ul>
          <div className="mt-2"><p className="mb-1 flex items-center gap-2 text-sm font-bold">{n.name}<Bows n={bowsFor(r.before + r.points)} /></p><Next who={r.who} points={r.before + r.points} /></div>
          {r.bows.length > 0 && <div data-testid="new-bow" className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border-2 border-success bg-success-soft px-3 py-2 font-bold text-success">{t("Pita baru!", "A new bow!")}{!!out.reward?.coins && <Price amount={out.reward.coins} currency="coins" />}{!!out.reward?.credits && <Price amount={out.reward.credits} currency="credits" />}
            {r.keepsake && <span className="flex w-full items-center gap-3 text-ink"><span className="w-28 shrink-0 overflow-hidden rounded-sm border-2 border-line bg-surface"><ItemPicture item={r.keepsake} /></span><span className="leading-5">{t(...cat.item(r.keepsake).name)}<span className="block text-sm font-normal">{r.stored ? t("Ada di gudang. Pasang lewat Tata.", "It is in storage. Place it with Edit.") : t("Sudah berdiri di garasimu.", "It stands in your garage now.")}</span></span></span>}</div>}
          <p className="mt-2.5 text-sm text-muted">{t("Balasannya datang besok lewat kotak surat.", "The postman brings something back tomorrow.")}</p>
        </div>
      </div>
    </GameWindow>
  );
}
