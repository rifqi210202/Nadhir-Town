"use client";
import clsx from "clsx";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatAmount, formatTime } from "@/components/ui/format";
import { CoinIcon, FuelIcon, GemIcon, PowerIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { chestWait } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { Rays } from "./box-window";

const SHAKE = 900;
const coins = [[52, 50], [76, 44], [102, 50], [40, 60], [64, 58], [90, 58], [116, 60]] as const;
/** The golden chest, our own drawing. Open, the lid leans back and the coins show. */
export function Chest({ open, className }: { open?: boolean; className?: string }) {
  const id = useId(), url = (k: string) => `url(#${id}${k})`;
  return (
    <svg aria-hidden viewBox="0 0 160 140" className={className} strokeLinejoin="round" stroke="#5a3000" strokeWidth={4.5}>
      <defs>
        <linearGradient id={`${id}lid`} x2="0" y2="1"><stop stopColor="#fff4b8" /><stop offset=".45" stopColor="#ffd23f" /><stop offset="1" stopColor="#f0a000" /></linearGradient>
        <linearGradient id={`${id}body`} x2="0" y2="1"><stop stopColor="#ffd84d" /><stop offset=".5" stopColor="#ffb91f" /><stop offset="1" stopColor="#d98200" /></linearGradient>
        <linearGradient id={`${id}band`} x2="0" y2="1"><stop stopColor="#e08a00" /><stop offset="1" stopColor="#9a5200" /></linearGradient>
        <radialGradient id={`${id}in`} cy=".9"><stop stopColor="#fff3a6" /><stop offset=".6" stopColor="#c97a00" /><stop offset="1" stopColor="#6b3800" /></radialGradient>
      </defs>
      <ellipse cx={80} cy={129} rx={66} ry={8} fill="#08264a" opacity={0.28} stroke="none" />
      {open ? <>
        <path d="M14 64V40C14 16 32 6 54 6h52c22 0 40 10 40 34v24Z" fill={url("lid")} /><path d="M25 64V42c0-17 13-25 31-25h48c18 0 31 8 31 25v22Z" fill={url("in")} strokeWidth={3} />
        {coins.map(([x, y]) => <g key={`${x}`}><circle cx={x} cy={y} r={14} fill="#ffc823" strokeWidth={3} /><circle cx={x} cy={y} r={8} fill="#ffe48a" stroke="#d98e00" strokeWidth={2} /></g>)}
        <path d="m72 24 7-7h10l7 7-12 14Z" fill="#a27bfa" stroke="#3a1f8a" strokeWidth={3} />
      </> : <>
        <path d="M14 66V46C14 22 32 12 54 12h52c22 0 40 10 40 34v20Z" fill={url("lid")} /><path d="M24 44c1-15 12-22 30-22h50" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        <path d="M34 17c5-3 11-4 18-4v53H34ZM126 17c-5-3-11-4-18-4v53h18Z" fill={url("band")} strokeWidth={3} />
      </>}
      <path d="M18 66h124v50a9 9 0 0 1-9 9H27a9 9 0 0 1-9-9Z" fill={url("body")} />
      <path d="M34 66h18v58H34ZM108 66h18v58h-18Z" fill={url("band")} strokeWidth={3} />
      <path d="M24 80v34" stroke="#fff3b8" strokeWidth={4} strokeLinecap="round" />
      {[43, 117].flatMap((x) => [84, 112].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={3.5} fill="#ffe48a" strokeWidth={1.5} />))}
      <rect x={10} y={60} width={140} height={14} rx={5} fill="#ffe06a" /><path d="M17 65h126" stroke="#fffbe0" strokeWidth={3} strokeLinecap="round" />
      <path d="M66 56h28v26c0 7-6 11-14 11s-14-4-14-11Z" fill="#1c8be0" stroke="#08264a" strokeWidth={4} /><path d="M71 61h18v7H71Z" fill="#7cc4ff" stroke="none" /><path d="M80 71a4.500 4.500 0 0 1 2.500 8.200l1.500 6.800h-8l1.500-6.800A4.500 4.500 0 0 1 80 71Z" fill="#08264a" stroke="none" />
    </svg>
  );
}

/** Stands in the corner of the garage. It counts down, and hops when it can be opened. */
export function ChestButton({ onPress }: { onPress: () => void }) {
  const { state } = useGame(), { lang, t } = useLang(), left = chestWait(state, useNow(1000)), time = left ? short(left, lang) : "";
  return (
    <button type="button" onClick={onPress} aria-label={left ? t(`Peti emas, terbuka dalam ${formatTime(left / 1000, lang)}`, `Golden chest, opens in ${formatTime(left / 1000, lang)}`) : t("Peti emas, siap dibuka", "Golden chest, ready to open")} className="on-hud relative grid h-17 w-16 justify-items-center rounded-md hover:brightness-108 short:h-11 short:w-10 short:-my-0.5">
      <Chest className={clsx("w-15 drop-shadow-[0_4px_0_rgb(8_38_74/.35)] short:w-11", !left && "anim-hop")} />
      <span aria-hidden className={clsx("absolute bottom-0 rounded-pill border-2 border-surface px-1.5 text-xs leading-4 font-bold whitespace-nowrap tabular-nums", left ? "bg-hud text-on-hud" : "bg-danger text-on-danger")}>{left ? time : t("Buka!", "Open!")}</span>
    </button>
  );
}
/** Fits under the chest: 1j 59m, or 59:30 in the last hour. */
function short(ms: number, lang: "id" | "en") { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}${lang === "id" ? "j" : "h"} ${m % 60}m` : `${m}:${String(s % 60).padStart(2, "0")}`; }

/** S46. The rules draw the bonus; this only lifts the lid. Every chance is on the page. */
export function ChestWindow({ onClose }: { onClose: () => void }) {
  const { state, act } = useGame(), { lang, t } = useLang(), now = useNow(1000), left = chestWait(state, now), base = cat.chestCoins(state.level), n = (x: number) => formatAmount(x, lang);
  const [shaking, setShaking] = useState(false), [won, setWon] = useState<{ bonus: string; coins: number; xp: number } | null>(null);
  const open = async () => {
    setWon(null); setShaking(true); play("shake");
    const [out] = await Promise.all([act("openChest", { id: uid(), seed: newSeed() }), new Promise((done) => setTimeout(done, SHAKE))]);
    setShaking(false); if (out?.chest) { setWon({ bonus: out.chest.bonus, coins: out.reward!.coins!, xp: out.reward!.xp! }); play("prize"); }
  };
  const nameOf = (b: cat.ChestBonus) => (b.fuel ? t(`${b.fuel} bensin untuk jeriken`, `${b.fuel} fuel for the jerrycan`) : b.credits ? `${b.credits} ${b.credits > 1 || lang === "id" ? "gems" : "gem"}` : b.times === 1 ? t(`${n(base)} koin tambahan`, `${n(base)} extra coins`) : t(`Karung koin, ${n(base * b.times!)} koin`, `A sack of ${n(base * b.times!)} coins`));
  const Icon = (b: cat.ChestBonus) => (b.fuel ? FuelIcon : b.credits ? GemIcon : CoinIcon), got = won && cat.chestBonuses.find((b) => b.id === won.bonus)!, GotIcon = got && Icon(got), at = new Date(now + left).toLocaleTimeString(lang === "id" ? "id-ID" : "en-US", { hour: "2-digit", minute: "2-digit" });
  const lidUp = !!won, waiting = left > 0 && !shaking;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Peti emas", "Golden chest")} footer={<><p className="mr-auto text-sm">{waiting ? t(`Terbuka lagi pukul ${at}.`, `Opens again at ${at}.`) : t("Gratis, setiap 2 jam sekali.", "Free, once every 2 hours.")}</p>
      <Button disabled={waiting} loading={shaking} onClick={open}>{waiting ? <span className="tabular-nums">{formatTime(left / 1000, lang)}</span> : t("Buka peti", "Open the chest")}</Button></>}>
      <div className="gap-4 max-md:space-y-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2 short:space-y-0">
        <div className="relative grid h-60 place-items-center overflow-hidden rounded-md border-3 border-hud bg-linear-to-b from-sky to-accent md:h-full md:min-h-76 short:h-52 short:min-h-0 short:self-start">
          {won && <Rays className="top-[40%] left-1/2 w-[150%] -translate-1/2" />}
          <Chest key={won ? "open" : "shut"} open={lidUp} className={clsx("relative w-46 short:w-36", won ? "mb-20 w-40! md:mb-12 md:w-46! short:w-32!" : "mb-10", shaking ? "anim-shake" : "anim-pop")} />
          <div role="status" className="absolute inset-x-2 bottom-2 text-center text-on-hud">{shaking ? <p className="lettering wide text-lg">{t("Peti dibuka...", "Lifting the lid...")}</p> : won && got && GotIcon ? (
            <ul className="flex flex-wrap justify-center gap-1.5 text-sm font-bold">{([[CoinIcon, `+${n(won.coins)}`, t("koin", "coins")], [PowerIcon, `+${won.xp}`, "XP"], ...(got.times ? [] : [[GotIcon, `+${got.fuel ?? got.credits}`, got.fuel ? t("bensin", "fuel") : "gems"] as const])] as const).map(([I, x, word]) => <li key={word} className="anim-pop flex items-center gap-1 rounded-pill border-2 border-surface bg-hud py-0.5 pr-3 pl-1.5"><I className="size-7" />{x} {word}</li>)}</ul>)
            : waiting ? <p className="lettering wide text-lg tabular-nums">{formatTime(left / 1000, lang)}</p> : <p className="lettering wide text-lg">{t("Siap dibuka!", "Ready to open!")}</p>}</div>
        </div>
        <div>
          <section aria-labelledby="chest-always"><h3 id="chest-always" className="wide text-base">{t("Selalu ada", "Always inside")}</h3>
            <ul className="mt-1"><li className="flex items-center gap-2 border-b border-line py-1"><CoinIcon className="size-6 shrink-0" />{t(`${n(base)} koin`, `${n(base)} coins`)}</li><li className="flex items-center gap-2 py-1"><PowerIcon className="size-6 shrink-0" />{cat.CHEST.xp} XP</li></ul></section>
          <section aria-labelledby="chest-bonus" className="mt-3"><h3 id="chest-bonus" className="wide text-base">{t("Ditambah satu bonus", "Plus one bonus")}</h3>
            <ul className="mt-1">{cat.chestBonuses.map((b) => { const I = Icon(b); return <li key={b.id} className={clsx("flex items-center gap-2 border-b border-line py-1 last:border-0", won?.bonus === b.id && "rounded-sm bg-success-soft font-bold")}><I className="size-6 shrink-0" /><span className="grow">{nameOf(b)}</span><span className="font-semibold tabular-nums">{b.chance}%</span></li>; })}</ul></section>
          <p className="mt-2 text-sm text-muted">{t("Koinnya bertambah setiap kamu naik level. Waktunya tetap berjalan saat game ditutup.", "The coins grow with your level. The clock keeps running while the game is closed.")}</p>
        </div>
      </div>
    </GameWindow>
  );
}
