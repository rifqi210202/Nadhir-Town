"use client";
import clsx from "clsx";
import { ArrowLeft, Check, Lock, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import type { Challenger } from "@/game/dare";
import { carPower, carStop, tripOf, type Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { field, nextSpot, POT, potId, potOf, potRace, table, tables, takerOf, usedOn, type Spot, type Table } from "@/game/pot";
import { seconds } from "@/game/race";
import { useGame, useNow } from "@/game/store";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { Says } from "./dare";
import { PitReport, PitRow } from "./pit-crew";
import { AdReport } from "./sponsor-window";
import { picture } from "./race-street";
import { XpGain } from "./xp-gain";
import { useEnergy } from "./energy";

/** A racing helmet turned over and filled with coins. The dearer the table, the higher the heap. */
export function PotIcon({ x, className }: { x: Table; className?: string }) {
  const id = useId(), rows = [7, 6, 5, 3, 2].slice(0, 2 + Math.min(3, tables.indexOf(x)));
  return (
    <svg aria-hidden viewBox="0 0 120 104" className={className} strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={x.color[0]} /><stop offset="1" stopColor={x.color[1]} /></linearGradient><linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6b8" /><stop offset=".45" stopColor="#ffce2e" /><stop offset="1" stopColor="#d18a00" /></linearGradient></defs>
      <ellipse cx="60" cy="98" rx="36" ry="5" fill="#08264a" opacity=".3" /><path d="M14 52C6 60 8 74 18 80M106 52c8 8 6 22-4 28" fill="none" stroke="#08264a" strokeWidth="5" />
      <ellipse cx="60" cy="50" rx="47" ry="11" fill="#08264a" />
      {rows.map((n, r) => Array.from({ length: n }, (_, i) => <g key={`${r}-${i}`}><circle cx={60 + (i - (n - 1) / 2) * 12.500} cy={48 - r * 8.500} r="8.500" fill={`url(#${id}b)`} stroke="#8a5600" strokeWidth="2" /><path d={`M${60 + (i - (n - 1) / 2) * 12.500 - 4} ${46 - r * 8.500}a5 5 0 0 1 4-3.500`} fill="none" stroke="#fff" strokeWidth="1.800" /></g>))}
      <path d="M12 50c10 9 86 9 96 0 1 28-18 47-48 47S11 78 12 50Z" fill={`url(#${id}a)`} stroke="#08264a" strokeWidth="3.500" /><path d="M48 56.500c8 .7 16 .7 24 0l-3 40c-6 .8-12 .8-18 0Z" fill="#fff" opacity=".92" /><path d="M20 62c2 12 8 20 16 25" fill="none" stroke="#fff" strokeWidth="5" opacity=".6" />
    </svg>
  );
}

type Side = { name: string; look: cat.Look } | null;
const Duel = ({ title, a, b, win, live, row }: { /** The two beside each other: always, or only where the final has a line of its own. */ row?: "always" | "phone"; title: string; a: Side; b: Side; /** Who went on: the first or the second. */ win?: 0 | 1; live?: boolean }) => { const { t } = useLang(); return (
  <li className={clsx("rounded-md border-2 bg-surface p-2", live ? "border-cta" : "border-line")}><p className="mb-1 text-xs font-bold text-muted">{title}</p>
    <ul className={clsx(row ? "grid grid-cols-2 gap-2" : "space-y-1", row === "phone" && "md:block md:space-y-1 short:block short:space-y-1")}>{[a, b].map((x, i) => { const lost = win !== undefined && win !== i; return (
      <li key={i} className={clsx("flex items-center gap-2 text-sm", lost && "text-muted")}>{x ? <Avatar look={x.look} crop="face" className={clsx("size-8 shrink-0 rounded-pill bg-sky", lost && "opacity-50 grayscale")} /> : <span aria-hidden className="wide grid size-8 shrink-0 place-items-center rounded-pill bg-surface-sunken text-muted">?</span>}<span className={clsx("min-w-0 grow truncate font-semibold", lost && "line-through")}>{x?.name ?? t("Pemenang", "Winner")}</span>{win === i && <Check aria-label={t("menang", "won")} className="size-4 shrink-0 text-success" strokeWidth={4} />}{lost && <X aria-label={t("kalah", "lost")} className="size-4 shrink-0 text-danger" strokeWidth={4} />}</li>); })}</ul></li>); };
/** The knockout: two semifinals, the final, and what is in the pot. */
function Bracket({ spot, stage, over, small }: { /** In a narrow window. */ small?: boolean; spot: Spot; stage: 0 | 1; /** The race of this stage is done. */ over?: "won" | "lost" }) {
  const { state } = useGame(), { t } = useLang(), x = table(spot.table), f = field(spot), me = { name: t("Kamu", "You"), look: state.avatar }, first = over && !stage ? (over === "won" ? 0 : 1) : stage ? 0 : undefined, known = first !== undefined, foe = first === 1 ? f.first : me, end = stage && over ? (over === "won" ? 0 : 1) : first === 1 ? (takerOf(spot, 0) === f.first ? 0 : 1) : undefined;
  return (
    <div className="relative overflow-hidden rounded-md bg-cover bg-center p-2.5" style={{ backgroundImage: picture(`${x.place}-wide`) }}><div className="absolute inset-0 bg-hud/45" />
      <ol aria-label={t("Bagan balapan", "The knockout")} className={clsx("relative grid grid-cols-2 gap-2", !small && "md:grid-cols-3 short:grid-cols-3")}><Duel title={t("Semifinal 1", "Semifinal 1")} a={me} b={f.first} win={first} live={!stage && !over} /><Duel title={t("Semifinal 2", "Semifinal 2")} a={f.last} b={f.out} win={known ? 0 : undefined} />
        <li className={clsx("col-span-2", !small && "md:col-span-1 short:col-span-1")}><ol><Duel row={small ? "always" : "phone"} title={t("Final", "Final")} a={known ? foe : null} b={known ? f.last : null} win={end} live={!!stage && !over} /></ol></li></ol>
      <p className="relative mt-2 flex items-center justify-center gap-2 text-surface"><PotIcon x={x} className="h-14 short:h-10" /><span className="on-hud leading-5"><span className="block text-sm font-semibold text-on-hud">{t("Isi patungan", "In the pot")}</span><span className="wide text-xl text-coins">{potOf(x).toLocaleString(t("id-ID", "en-US"))} {t("koin", "coins")}</span></span></p></div>
  );
}

type Go = { onEnter: (table: string, car: string) => void; onRace: (car: string) => void; onResume: () => void; onCrew: () => void };
/** S73. The five tables, or the knockout that is on. */
export function PotTab({ pick, onPick, ...go }: Go & { pick: string | null; onPick: (id: string | null) => void }) {
  const { state } = useGame(), { t } = useLang(), energy = useEnergy(), now = useNow(1000), left = POT.perDay - usedOn(state, now), open = state.pot.open;
  if (open) return <Knockout spot={open} stage={open.stage} {...go} />;
  if (pick && left > 0 && state.level >= table(pick).level) return <Knockout key={pick} spot={nextSpot(state, pick, now)} stage={0} onBack={() => onPick(null)} {...go} />;
  return (
    <>
      <div className="mb-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide text-lg text-accent">{t("Pemenang membawa pulang semua koin", "The winner takes all the coins")}</h3>
        <p className="text-sm">{t(`Empat pembalap patungan koin yang sama banyak, lalu adu gugur: semifinal, kemudian final. Menang dua kali, semua koinnya milikmu. Kalah sekali, koin patunganmu hilang.`, `Four drivers put in the same number of coins and race a knockout: a semifinal, then the final. Win twice and all the coins are yours. Lose once and your entry is gone.`)}</p>
        <p role="status" className={clsx("mt-1 text-sm font-bold", !left && "text-warning")}>{left ? t(`Sisa hari ini: ${left} dari ${POT.perDay}`, `Left today: ${left} of ${POT.perDay}`) : t("Jatah hari ini habis. Besok boleh ikut lagi.", "That was all for today. You can enter again tomorrow.")}</p></div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{tables.map((x) => { const low = state.level < x.level, poor = state.coins < x.entry; return (
        <li key={x.id} className="flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card"><div className="relative h-24 bg-cover bg-center short:h-18" style={{ backgroundImage: picture(`${x.place}-wide`) }}><div className={clsx("absolute inset-0 bg-linear-to-t from-hud/80 to-hud/5", low && "backdrop-grayscale")} /><PotIcon x={x} className={clsx("absolute top-1 right-2 h-20 drop-shadow-[0_2px_0_rgb(0_0_0/.3)] short:h-14", low && "opacity-60 grayscale")} />
          <h4 className="wide lettering absolute bottom-1.5 left-3 text-lg leading-5 text-surface">{t(...x.name)}</h4></div>
          <div className="flex grow items-center gap-2 p-3 short:p-2"><div className="min-w-0 grow text-sm leading-5"><p className="flex flex-wrap items-center gap-x-1.5">{t("Bayar", "Entry")} <Price amount={x.entry} currency="coins" className="text-sm" /></p><p className="flex flex-wrap items-center gap-x-1.5 font-bold">{t("Isi", "Pot")} <Price amount={potOf(x)} currency="coins" className="text-sm" /></p><p className="text-muted">{t(...x.mood)}</p></div>
            {low ? <p className="flex shrink-0 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {x.level}</p> : <Button size="sm" disabled={!left || poor} aria-label={`${poor ? t("Koin kurang", "Too few coins") : t("Ikut", "Join")}, ${t(...x.name)}`} onClick={() => onPick(x.id)}>{poor ? t("Koin kurang", "Too few coins") : t("Ikut", "Join")}</Button>}</div></li>); })}</ul>
      <p className="mt-3 text-sm text-muted">{t(`Hasilnya bukan undian, tapi tergantung cara kamu balapan. Tenaga mobil lawan mengikuti mobilmu. Satu balapan memakai ${cat.FUEL.perRace} ${energy().word}. Lawannya tokoh buatan, dan koinnya hanya koin game, bukan uang sungguhan.`, `Nothing is left to a draw, it depends on how you race. The rivals bring cars as strong as yours. A race uses ${cat.FUEL.perRace} ${energy().word}. The rivals are made up, and the coins are game coins, never real money.`)}</p>
    </>
  );
}

function Knockout({ spot, stage, onBack, onEnter, onRace, onResume, onCrew }: Go & { spot: Spot; stage: 0 | 1; onBack?: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), now = useNow(1000), say = useStopText(), x = table(spot.table), open = state.pot.open, run = open?.run ?? null, [leaving, setLeaving] = useState(false);
  const cars = state.cars.filter((c) => !tripOf(state, c.id) && state.bet.open?.car !== c.id), [mine, setMine] = useState(() => (nextCar(cars, (c) => !carStop(state, c, now)) ?? cars[0])?.id), own = cars.find((c) => c.id === mine) ?? cars[0], stop = own ? carStop(state, own, now) : null, foe = own ? potRace(potId(spot, stage, run?.power ?? carPower(own)))! : null;
  const top = useRef<HTMLDivElement>(null); useEffect(() => { top.current?.parentElement?.scrollTo(0, 0); }, []);
  const lost = run && (run.again || !state.cars.some((c) => c.id === run.car)), leave = () => act("leavePot", {}, "leave");
  return (
    <>
      <div ref={top} className="mb-3 flex items-center gap-3">{onBack && <Button size="sm" variant="secondary" onClick={onBack}><ArrowLeft aria-hidden className="size-4" />{t("Semua patungan", "All pots")}</Button>}<h3 className="wide min-w-0 text-lg leading-5">{t(...x.name)}</h3></div>
      <Bracket spot={spot} stage={stage} />
      {run ? (
        <section aria-labelledby="cut" className="mt-3 rounded-md border-2 border-cta bg-warning-soft p-4 text-center"><h4 id="cut" className="wide text-lg">{t("Balapanmu terputus", "Your race was cut off")}</h4>
          <p>{lost ? t("Balapan ini tidak bisa diulang lagi, jadi dihitung kalah.", "This race cannot be run again, so it counts as lost.") : t(`Kamu boleh mengulang balapan melawan ${foe?.person.name} satu kali, tanpa bensin atau baterai baru. Kalau terputus lagi, kamu dihitung kalah.`, `You may run the race against ${foe?.person.name} once more, without new fuel. If it is cut off again, it counts as lost.`)}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">{lost ? <Button loading={pending === "leave"} onClick={leave}>{t("Tutup patungan ini", "Close this pot")}</Button> : <><Button variant="secondary" loading={pending === "leave"} onClick={() => (leaving ? leave() : setLeaving(true))}>{leaving ? t("Yakin, relakan koinnya", "Yes, give up the coins") : t("Menyerah", "Give up")}</Button><Button loading={pending === "resume-pot"} onClick={onResume}>{t("Ulangi balapan", "Run it again")}</Button></>}</div></section>
      ) : (
        <div className="mt-3 grid items-start gap-3 md:grid-cols-2 short:grid-cols-2">
          {foe && <section aria-labelledby="foe" className="rounded-md border-2 border-line p-3"><h4 id="foe" className="wide mb-2 text-base">{stage ? t("Lawan di final", "Your rival in the final") : t("Lawan di semifinal", "Your rival in the semifinal")}</h4><Says who={foe.person} line={foe.person.hello} />
            <div className="mt-2 flex items-center gap-3"><span aria-hidden className="w-28 shrink-0"><CarSprite model={foe.rival.car} paint={foe.rival.paint} rim={foe.rival.rim} view="side" className="-my-[8%]" /></span><p className="min-w-0 text-sm"><b className="block">{cat.carModel(foe.rival.car).name}</b>{cat.powerAt(foe.rival.car, foe.rival.engine)} HP</p></div></section>}
          <section aria-label={t("Mobilmu", "Your car")} className="rounded-md border-2 border-line bg-surface-sunken p-3"><div className="mb-2 flex items-end gap-2"><CarSelect value={own?.id} onChange={setMine} /></div>{own && <CarCare car={own} onUse={setMine} />}<PitRow onPick={onCrew} />
            <Button className="w-full" disabled={!own || !!stop || (!open && state.coins < x.entry)} loading={pending === "pot"} onClick={() => (open ? onRace(own!.id) : onEnter(x.id, own!.id))}>{own && stop ? say(stop, own) : open ? t("Mulai final", "Start the final") : t(`Bayar ${x.entry.toLocaleString("id-ID")} koin dan balapan`, `Pay ${x.entry.toLocaleString("en-US")} coins and race`)}</Button>
            <p className="mt-2 text-sm text-muted">{open ? t("Finalnya menunggu. Kamu boleh isi bensin, cas baterai, atau servis dulu.", "The final waits for you. You can fill up, charge or have your car serviced first.") : t("Koinnya dibayar sekarang dan tidak kembali kalau kamu kalah. Start terlalu cepat juga dihitung kalah.", "You pay now, and the coins do not come back if you lose. A jumped start counts as lost too.")}</p></section>
        </div>)}
    </>
  );
}

/** After the semifinal the way to the final, and after the final who takes the pot. */
export function PotResult({ out, onNext, onClose }: { out: Outcome; onNext: () => void; onClose: () => void }) {
  const { state } = useGame(), { t } = useLang(), { spot, stage, won, coins } = out.pot!, x = table(spot.table), v = out.verdict!, f = field(spot), foe: Challenger = stage ? f.last : f.first, taker = takerOf(spot, stage);
  return (
    <GameWindow open onOpenChange={(o) => { if (!o) onClose(); }} size="sm" title={stage ? t("Hasil final", "Result of the final") : t("Hasil semifinal", "Result of the semifinal")} footer={<Button onClick={onNext}>{won && !stage ? t("Lanjut ke final", "On to the final") : t("Selesai", "Done")}</Button>}>
      <div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: won ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><h3 role="status" className="wide text-xl">{coins ? t("Semua koinnya milikmu!", "All the coins are yours!") : won ? t("Kamu masuk final!", "You are in the final!") : v.falseStart ? t("Start terlalu cepat", "You jumped the start") : t("Kamu kalah", "You lost")}</h3></div>
      {coins ? <div className="mt-3 flex items-center gap-3 rounded-md bg-success-soft p-3"><PotIcon x={x} className="anim-pop h-22 shrink-0" /><p className="font-semibold">{t("Kamu membawa pulang", "You take home")} <Price amount={coins} currency="coins" className="text-xl" /><span className="block text-sm font-normal">{t(`Termasuk ${x.entry.toLocaleString("id-ID")} koin patunganmu sendiri.`, `That includes the ${x.entry.toLocaleString("en-US")} coins you put in.`)}</span></p></div>
        : !won && <p className="mt-3 rounded-md bg-danger-soft p-3 font-semibold text-danger">{t(`${potOf(x).toLocaleString("id-ID")} koin dibawa pulang ${taker.name}.`, `${taker.name} takes the ${potOf(x).toLocaleString("en-US")} coins home.`)}</p>}
      <div className="mt-3"><Says who={foe} line={won ? foe.lost : foe.won} /></div>
      <div className="mt-3"><Bracket spot={spot} stage={stage} over={won ? "won" : "lost"} small /></div>
      {!v.falseStart && <p className="mt-2 flex justify-between text-sm text-muted"><span>{t("Waktumu", "Your time")} {seconds(v.score).toFixed(2)} s</span><span>{foe.name} {seconds(v.rivalScore).toFixed(2)} s</span></p>}
      <XpGain out={out} won={won} />
      {out.pit && <PitReport pit={out.pit} />}
      <AdReport ads={out.ads} />
      {out.strain && <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Balapan berat! Oli, busi, rem, dan saringan udara mobilmu ikut aus.", "A hard race! It wore on the oil, plugs, brakes and air filter of your car.")}</p>}
    </GameWindow>
  );
}
