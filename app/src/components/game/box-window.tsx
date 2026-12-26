"use client";
import clsx from "clsx";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Price } from "@/components/ui/currency";
import { formatAmount } from "@/components/ui/format";
import { CoinIcon, FuelIcon, GemIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { boxFree, type Drawn } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { ItemPicture } from "./art";

const SHAKE = 900;
const gifts = cat.items.filter((i) => i.gift === "box");

/** The box itself. The lid flies off when it is open. */
const Box = ({ open, className }: { open?: boolean; className?: string }) => (
  <svg aria-hidden viewBox="0 0 120 120" className={className} strokeLinejoin="round" stroke="#3a1c00" strokeWidth={3}>
    <ellipse cx={60} cy={108} rx={44} ry={8} fill="#08264a" opacity={0.25} stroke="none" />
    <path d="M18 52h84v50a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5Z" fill="#8a5cf0" /><path d="M19.500 53.500h36v52h-32a4 4 0 0 1-4-4Z" fill="#a27bfa" stroke="none" /><path d="M50 52h20v55H50Z" fill="#ffd23f" /><path d="M52 53.500h7v52h-7Z" fill="#ffe98f" stroke="none" />
    <text x={34} y={90} textAnchor="middle" fontSize={26} fill="#fff" stroke="none" style={{ fontFamily: '"Lilita One", sans-serif' }}>?</text><text x={86} y={90} textAnchor="middle" fontSize={26} fill="#fff" stroke="none" style={{ fontFamily: '"Lilita One", sans-serif' }}>?</text>
    <g transform={open ? "translate(24 -12) rotate(24 60 45)" : undefined}><path d="M12 36h96v17H12Z" fill="#6d3fdc" /><path d="M13.500 37.500h93v5h-93Z" fill="#a27bfa" stroke="none" /><path d="M49 36h22v17H49Z" fill="#ffd23f" /><path d="M60 35C38 36 32 14 45 13c9-1 14 12 15 22 1-10 6-23 15-22 13 1 7 23-15 22Z" fill="#ffc823" /></g>
  </svg>
);
/** Sun rays behind a prize. */
const Rays = () => <svg aria-hidden viewBox="-50 -50 100 100" className="absolute inset-0 m-auto h-[130%] w-[130%] -translate-y-[12%]">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 -6-60h12Z" transform={`rotate(${i * 30})`} fill="#fff" opacity={0.35} />)}</svg>;

/** S20. The prize is drawn by the rules; this only opens the lid. Every chance is on the page before you pay. */
export function BoxWindow({ onClose }: { onClose: () => void }) {
  const { state, act } = useGame(), { lang, t } = useLang(), now = useNow(1000), free = boxFree(state, now), short = !free && state.credits < cat.BOX.credits;
  const [shaking, setShaking] = useState(false), [won, setWon] = useState<Drawn | null>(null), said = useRef<HTMLParagraphElement>(null);
  const open = async () => {
    setWon(null); setShaking(true); play("shake");
    const [out] = await Promise.all([act("openBox", { id: uid(), seed: newSeed(), free }), new Promise((done) => setTimeout(done, SHAKE))]);
    setShaking(false); if (out?.prize) { setWon(out.prize); play("prize"); }
  };
  const n = (x: number) => formatAmount(x, lang), prize = won && cat.prizes.find((p) => p.id === won.id)!, item = won?.item ? cat.item(won.item) : null;
  const nameOf = (p: cat.Prize) => (p.coins ? t(`${n(p.coins)} koin`, `${n(p.coins)} coins`) : p.credits ? t(`${p.credits} gems`, `${p.credits} ${p.credits === 1 ? "gem" : "gems"}`) : p.fuel ? t(`${p.fuel} bensin`, `${p.fuel} fuel`) : t("Barang langka", "Rare item"));
  const Icon = (p: cat.Prize) => (p.coins ? CoinIcon : p.credits ? GemIcon : FuelIcon);
  const picture = (p: cat.Prize, className: string) => { const I = Icon(p); return p.item ? <Box className={className} /> : <I className={className} />; };
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Kotak kejutan", "Mystery box")}
      footer={<><p className="mr-auto text-sm">{free ? t("Kotak hari ini gratis.", "Today's box is free.") : t("Kotak gratis berikutnya pukul 07.00 WIB.", "The next free box comes at 00:00 UTC.")}</p>
        <Button disabled={short} loading={shaking} onClick={open}>{free ? t("Buka gratis", "Open for free") : short ? t("Gems kurang", "Not enough gems") : <>{won ? t("Buka lagi", "Open another") : t("Buka", "Open")} <Price amount={cat.BOX.credits} currency="credits" /></>}</Button></>}>
      <div className="gap-4 max-md:space-y-4 md:grid md:grid-cols-2">
        <div className="relative grid h-56 place-items-center overflow-hidden rounded-md border-3 border-hud bg-linear-to-b from-sky to-accent md:h-full md:min-h-72">
          {won && prize ? <div className="anim-pop relative flex flex-col items-center"><Rays />
            {item && !won.again ? <div className="relative w-40 overflow-hidden rounded-md border-4 border-surface shadow-pop"><ItemPicture item={item.id} /></div> : <div className="relative grid size-28 place-items-center rounded-pill border-4 border-surface bg-linear-to-b from-cta-top to-cta shadow-pop">{picture(won.again ? cat.prizes[0] : prize, "size-18")}</div>}
          </div> : <Box className={clsx("size-40", shaking ? "anim-shake" : "anim-pop")} />}
          <p ref={said} role="status" className="lettering wide absolute inset-x-2 bottom-2 text-center text-lg text-on-hud">{shaking ? t("Kira-kira apa isinya?", "What could it be?") : !won ? "" : item ? (won.again ? t(`${item.name[0]} lagi, jadi ${n(cat.BOX.again)} koin`, `${item.name[1]} again, so ${n(cat.BOX.again)} coins`) : t(`${item.name[0]}!`, `${item.name[1]}!`)) : prize!.fuel ? t(`${prize!.fuel} bensin masuk jeriken!`, `${prize!.fuel} fuel for the jerrycan!`) : `${nameOf(prize!)}!`}</p>
        </div>
        <section aria-labelledby="odds">
          <h3 id="odds" className="wide text-base">{t("Isi dan peluangnya", "Prizes and chances")}</h3>
          <ul className="mt-1">{cat.prizes.map((p) => (
            <li key={p.id} className={clsx("flex items-center gap-2 border-b border-line py-1 last:border-0", won?.id === p.id && "rounded-sm bg-success-soft font-bold")}>{picture(p, "size-6 shrink-0")}<span className="grow">{nameOf(p)}</span><span className="font-semibold tabular-nums">{p.chance}%</span></li>))}</ul>
        </section>
      </div>
      <section aria-labelledby="rare" className="mt-4"><h3 id="rare" className="wide text-base">{t("Barang langka", "Rare items")}</h3>
        <p className="text-sm text-muted">{t(`Hanya ada di kotak ini, peluangnya sama besar. Kalau sudah punya, kamu mendapat ${n(cat.BOX.again)} koin.`, `Only found in this box, each as likely as the others. If you have it already you get ${n(cat.BOX.again)} coins.`)}</p>
        <ul className="mt-2 grid grid-cols-3 gap-2">{gifts.map((g) => { const mine = state.items.some((x) => x.item === g.id); return <li key={g.id} className={clsx("overflow-hidden rounded-md border-2 pb-1 text-center text-sm shadow-card", mine ? "border-success bg-success-soft" : "border-line")}><ItemPicture item={g.id} /><p className="mt-1 px-1 leading-4 font-bold">{t(...g.name)}</p><p className="text-muted">{mine ? t("Punya", "Owned") : t("Belum punya", "Not yet")}</p></li>; })}</ul></section>
      {item && !won!.again && <p className="mt-3 rounded-md bg-accent-soft p-3 text-sm">{state.items.find((x) => x.item === item.id)?.place ? t("Sudah ditaruh di garasimu. Pindahkan lewat Tata.", "It is in your garage already. Move it under Edit.") : t("Garasimu penuh, jadi barangnya ada di gudang.", "Your garage is full, so it is in storage.")}</p>}
      <p className="mt-3 text-sm text-muted">{t("Gems hanya didapat dari bermain, tidak dijual.", "Gems are only earned by playing. They are not for sale.")}</p>
    </GameWindow>
  );
}
