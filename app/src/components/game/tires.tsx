"use client";
import clsx from "clsx";
import { Check, Hand as HandIcon, Lock, Timer, Trophy } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { carPart, H, W } from "@/components/ui/car-layers";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { dayOf, type OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { mainCar } from "@/game/profile";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { medalOf, newStop, nextBolt, planOf, press, tireClass, tireClasses, tirePay, TIRES, tiresLeft, totalOf, treads, type Hand, type Stop, type TireClass, type TireResult } from "@/game/tires";
import { Medal } from "./champ";
import { Bolt, Corner, PitLane, treadColor, TreadSign, Wheel } from "./tire-art";
import { isEv } from "@/game/ev";
import { TireBadge } from "./wheel-tags";

const useClock = () => { const { lang } = useLang(); return (ms: number) => (Math.floor(ms / 100) / 10).toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
const medalNames: (readonly [string, string])[] = [["Emas", "Gold"], ["Perak", "Silver"], ["Perunggu", "Bronze"]];

/** S75. The three classes, your best times, and the car you want to work on. */
export function TiresTab({ first, onPlay }: { /** The car of the last stop. */ first?: string; onPlay: (cls: string, car: string) => void }) {
  const { state } = useGame(), { t } = useLang(), now = useNow(1000), clock = useClock(), left = tiresLeft(state, dayOf(now)), here = state.cars.filter((c) => !state.trips.some((x) => x.car === c.id) && state.bet.open?.car !== c.id), [pick, setPick] = useState(first), car = here.find((c) => c.id === pick) ?? here.find((c) => c.id === mainCar(state)?.id) ?? here[0];
  return (
    <>
      <div className="mb-3 flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3"><Wheel tread="dry" rim={car?.rim ?? "standard"} model={car?.model ?? cat.STARTER_CAR} className="w-16 shrink-0 short:w-12" /><div className="min-w-0"><h3 className="wide text-lg text-accent">{t("Ganti ban secepat kilat", "Change tires in a flash")}</h3>
        <p className="text-sm">{t(`Buka baut, lepas roda, pasang ban yang diminta papan, lalu kencangkan bautnya menyilang. Salah menambah ${TIRES.slip / 1000} detik. Ban mobilmu tetap seperti semula.`, `Loosen the bolts, pull the wheel off, fit the tire on the sign, then tighten the bolts crosswise. A mistake adds ${TIRES.slip / 1000} second. Your car keeps its own tires.`)}</p>
        <p className="mt-1 text-sm font-bold">{left ? t(`Hari ini masih ada hadiah untuk ${left} kali main`, `${left} more ${left === 1 ? "game pays" : "games pay"} today`) : t("Hadiah hari ini habis. Kamu masih bisa main untuk memecahkan rekor.", "No more prizes today. You can still play to beat your record.")}</p></div></div>
      {here.length > 1 && <fieldset className="mb-3"><legend className="mb-1 text-sm font-semibold">{t("Mobil yang dikerjakan", "The car to work on")}</legend><div className="flex gap-2 overflow-x-auto p-1">{here.map((c) => <label key={c.id} title={cat.carModel(c.model).name} className="relative w-22 shrink-0 cursor-pointer rounded-md border-3 border-line bg-linear-to-b from-sky to-surface has-checked:border-cta has-focus-visible:outline-3 has-focus-visible:outline-accent"><input type="radio" name="tire-car" className="sr-only" checked={c.id === car.id} onChange={() => setPick(c.id)} /><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} label={cat.carModel(c.model).name} className="-my-[4%]" /><TireBadge ev={isEv(c.model)} className="absolute right-0.5 bottom-0.5" /></label>)}</div></fieldset>}
      <ul className="grid gap-3 md:grid-cols-3 short:grid-cols-3">{tireClasses.map((c) => { const low = state.level < c.level, best = state.tires.best[c.id], got = best === undefined ? 3 : medalOf(c, best), gems = !state.tires.gold.includes(c.id); return (
        <li key={c.id} className={clsx("flex flex-col overflow-hidden rounded-md border-2 shadow-card", got === 0 ? "border-success" : "border-line")}>
          <div className="relative flex min-h-19 items-center gap-2 px-3 py-1.5 text-surface" style={{ background: `linear-gradient(rgb(255 255 255 / .28), rgb(255 255 255 / .06) 46%, transparent 47%), linear-gradient(100deg, ${c.color[1]} 40%, ${c.color[0]})` }}><div className="min-w-0 grow"><h4 className="wide lettering mb-1 text-xl leading-7">{t(...c.name)}</h4><p className="flex items-center gap-1 text-sm leading-4 font-semibold text-shadow-[0_1px_2px_rgb(0_0_0/.6)]"><Trophy aria-hidden className="size-4 shrink-0" />{best === undefined ? t("Belum ada rekor", "No record yet") : t(`Rekor ${clock(best)} detik`, `Best ${clock(best)} seconds`)}</p></div>{got < 3 && <span role="img" aria-label={t(`Medali ${medalNames[got][0].toLowerCase()}`, `${medalNames[got][1]} medal`)} className="shrink-0"><Medal place={got as 0 | 1 | 2} ribbon={c.color} className="h-15" /></span>}</div>
          <div className="flex grow flex-col gap-2 p-3"><p className="text-sm leading-4.5">{t(...c.note)}</p>
            <ul className="space-y-0.5 text-sm">{c.times.map((x, i) => <li key={x} className="flex items-center gap-2"><Medal place={i as 0 | 1 | 2} ribbon={c.color} className="h-7" /><span className="grow">{t(`sampai ${x} detik`, `within ${x} seconds`)}</span><Price amount={tirePay(c, i, state.level).coins} currency="coins" /></li>)}</ul>
            {gems && <p className="flex flex-wrap items-center gap-1 text-sm font-semibold">{t("Emas pertama:", "First gold:")} <Price amount={c.gems} currency="credits" /></p>}
            <Button className="mt-auto w-full" disabled={low || !car} onClick={() => onPlay(c.id, car.id)}>{low ? <><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${c.level}`, `Opens at level ${c.level}`)}</> : <>{t("Main", "Play")}<span className="sr-only"> {t(...c.name)}</span></>}</Button></div></li>); })}</ul>
    </>
  );
}

/** Where the two wheels are in the picture of a car from the side: the middle of the front one, of the rear one, and how big they are. */
function wheelsOf(model: string) { const [x, y, w, h] = carPart(model, "star", 3)?.only ?? [120, 296, 400, 136]; return { front: x + w - h / 2, rear: x + h / 2, y: y + h / 2, r: h / 2 }; }
const CUT = 84, TALL = 364;
/** The whole car, with the wheel you are at and the ones that are done. */
function Overview({ own, c, wheel }: { own: OwnedCar; c: TireClass; wheel: number }) {
  const { t } = useLang(), side = wheel >> 1, at = wheelsOf(own.model), flip = side === 1;
  return (
    <div role="img" aria-label={t(`Roda ${Math.min(wheel + 1, c.wheels)} dari ${c.wheels}`, `Wheel ${Math.min(wheel + 1, c.wheels)} of ${c.wheels}`)} data-at={wheel} className="relative w-full" style={{ aspectRatio: `${W} / ${TALL}` }}>
      <div key={side} className="anim-rise absolute inset-0"><CarSprite model={own.model} paint={own.paint} rim={own.rim} fit={own.fit} view="side" flip={flip} className="absolute! inset-x-0" style={{ top: `${(-CUT / TALL) * 100}%`, height: `${(H / TALL) * 100}%` }} />
        {[0, 1].map((i) => { const n = side * 2 + i, x = i ? at.rear : at.front, done = n < wheel; return (
          <span key={n} className={clsx("absolute grid aspect-square -translate-x-1/2 -translate-y-1/2 place-items-center rounded-pill border-4", done ? "border-success bg-success/75 text-on-success" : n === wheel ? "border-cta bg-cta/25" : "border-transparent")} style={{ left: `${((flip ? W - x : x) / W) * 100}%`, top: `${((at.y - CUT) / TALL) * 100}%`, width: `${((at.r * 2.25) / W) * 100}%` }}>{done ? <Check className="size-3/5" strokeWidth={4.500} /> : n === wheel && <span className="anim-call absolute -inset-1 rounded-pill border-4 border-cta" />}</span>); })}</div>
    </div>
  );
}

/** The time that runs, and which medal it still is. It writes to the page by itself, so the stage does not have to draw sixty times a second. */
function Clock({ c, from, end, slips }: { c: TireClass; from: number | null; end: number | null; slips: number }) {
  const { t } = useLang(), clock = useClock(), text = useRef<HTMLSpanElement>(null), bar = useRef<HTMLDivElement>(null), last = c.times[2] * 1.08;
  useEffect(() => {
    let id = 0; const draw = () => { const ms = totalOf(from === null ? 0 : (end ?? performance.now()) - from, slips); if (text.current) text.current.textContent = clock(ms); if (bar.current) bar.current.style.width = `${Math.min(100, ms / last / 10)}%`; if (from !== null && end === null) id = requestAnimationFrame(draw); };
    draw(); return () => cancelAnimationFrame(id);
  });
  return (
    <div className="mb-2 flex items-center gap-3 short:mb-1"><p className="wide flex w-26 shrink-0 items-center gap-1.5 rounded-pill bg-hud px-3 text-xl leading-9 text-on-hud tabular-nums short:leading-8"><Timer aria-hidden className="size-5" strokeWidth={3} /><span ref={text} data-clock /></p>
      <div className="relative mr-3 h-4 grow rounded-pill border-2 border-hud bg-surface-sunken"><div ref={bar} className="h-full rounded-pill bg-accent" />{c.times.map((x, i) => <span key={x} className="absolute -top-2.5 -translate-x-1/2" style={{ left: `${(x / last) * 100}%` }}><Medal place={i as 0 | 1 | 2} ribbon={c.color} className="h-9" /><span className="sr-only">{t(...medalNames[i])} {x} {t("detik", "seconds")}</span></span>)}</div></div>
  );
}

type Phase = 3 | 2 | 1 | "go" | "done";
/** S76. The stop itself. Fingers, a mouse, or the keys: 1 to 5 for the bolts and the rack, space for the wheel. */
export function TireWindow({ cls, car, onClose, onAgain }: { cls: string; car: string; onClose: () => void; onAgain: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), own = state.cars.find((x) => x.id === car), c = tireClass(cls);
  const [id] = useState(() => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`), [plan] = useState(() => planOf(c, Math.floor(Math.random() * 2 ** 31))), [phase, setPhase] = useState<Phase>(3), [stop, setStop] = useState<Stop>(() => newStop(c)), [span, setSpan] = useState<[number | null, number | null]>([null, null]), [out, setOut] = useState<{ r: TireResult; coins: number; credits: number; xp: number } | null>(null), [ready, setReady] = useState(false);
  // Two fingers can press faster than the page draws, so the truth is kept here.
  const live = useRef({ stop, on: false }), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const count = (n: Phase) => { play("tap"); setPhase(n); }; play("tap");
    const wait = [setTimeout(() => count(2), 650), setTimeout(() => count(1), 1300), setTimeout(() => { play("green"); live.current.on = true; setSpan([performance.now(), null]); setPhase("go"); stage.current?.focus({ preventScroll: true }); }, 1950)];
    return () => wait.forEach(clearTimeout);
  }, []);
  // The buttons at the end come where the rack was, so for a moment they do not listen.
  useEffect(() => { if (phase !== "done") return; const wait = setTimeout(() => setReady(true), 700); return () => clearTimeout(wait); }, [phase]);
  if (!own) return null;
  const finish = async (s: Stop) => {
    live.current.on = false; const end = performance.now(), from = span[0]!; setSpan([from, end]); setPhase("done");
    const got = await act("changeTires", { id, cls, ms: end - from, slips: s.slips }, `tires-${id}`); if (!got?.tires) return onClose();      // the message says why
    play(got.tires.medal < 3 ? "win" : "coins"); setOut({ r: got.tires, coins: got.reward?.coins ?? 0, credits: got.reward?.credits ?? 0, xp: got.reward?.xp ?? 0 });
  };
  const hit = (hand: Hand) => {
    if (!live.current.on) return; const { stop: next, did } = press(c, plan.call, live.current.stop, hand); if (did === "none") return;
    play(did === "slip" ? "no" : "bolt" in hand ? "bolt" : "shift"); live.current.stop = next; setStop(next); if (next.step === "done") finish(next);
  };
  /** At the press and not at the release. A keyboard or a screen reader only sends a click. */
  const at = (hand: Hand) => ({ onPointerDown: (e: { button: number }) => { if (!e.button) hit(hand); }, onClick: (e: { detail: number }) => { if (!e.detail) hit(hand); } });
  const rack = plan.racks[stop.wheel], key = (e: KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey) return; const { step, wheel } = live.current.stop, rack = plan.racks[wheel]; if (e.key === " " && step === "pull") { e.preventDefault(); hit({ pull: true }); } const n = Number(e.key) - 1; if (!(n >= 0)) return; if (step === "fit") { if (rack[n]) hit({ tire: rack[n] }); } else hit({ bolt: n }); };
  const electric = isEv(own.model), name = cat.carModel(own.model).name, rim = own.rim ?? "standard", { step, on, wheel, slips } = stop, call = treads.find((x) => x.id === plan.call)!, next = nextBolt(c, stop), going = phase === "go", place = (i: number) => { const a = (i / c.bolts) * 2 * Math.PI; return { left: `${50 + Math.sin(a) * 14}%`, top: `${53.75 - Math.cos(a) * 14}%` }; };
  const says = step === "loosen" ? t("Ketuk semua baut untuk membukanya.", "Tap every bolt to loosen it.") : step === "pull" ? t("Ketuk roda untuk melepasnya.", "Tap the wheel to pull it off.") : step === "fit" ? electric ? t(`Papan minta ban EV: ${call.call[0]}. Ambil dari rak.`, `The sign wants EV tires: ${call.call[1]}. Take one from the rack.`) : t(`Papan minta ban: ${call.call[0]}. Ambil dari rak.`, `The sign wants: ${call.call[1]}. Take it from the rack.`) : t("Kencangkan baut yang menyala.", "Tighten the bolt that lights up.");
  const old = step === "loosen" || step === "pull", fitted = step === "tighten" || step === "done";
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(`Ganti ban ${name}`, `Change the tires of your ${name}`)}>
      <Clock c={c} from={span[0]} end={span[1]} slips={slips} />
      <div ref={stage} tabIndex={0} role="group" aria-label={t("Tempat ganti ban", "Pit stop")} data-tires={phase === "go" ? step : phase} data-wheel={wheel} onKeyDown={key} className="relative h-[min(60dvh,34rem)] touch-none overflow-hidden rounded-lg border-4 border-hud outline-none select-none focus-visible:border-cta md:h-[min(52dvh,30rem)] short:h-[calc(100dvh-7.75rem)]">
        <PitLane />
        <div className="absolute inset-0 grid grid-rows-[25%_minmax(0,1fr)_22%] md:grid-cols-[34%_minmax(0,1fr)_17%] md:grid-rows-1 short:grid-cols-[34%_minmax(0,1fr)_17%] short:grid-rows-1">
          <div className="flex min-w-0 items-center justify-between gap-1 px-2 md:flex-col-reverse md:justify-center md:gap-5 short:flex-col-reverse short:justify-center short:gap-1"><div className="w-[56%] md:w-[96%] short:w-[88%]"><Overview own={own} c={c} wheel={Math.min(wheel, c.wheels - 1) + (step === "done" ? 1 : 0)} /></div>
            <div className="flex h-full items-center md:h-[38%] short:h-[45%]"><Avatar look={state.avatar} className="h-[92%]" /><p data-call={plan.call} className="-ml-3 flex flex-col items-center rounded-md border-3 border-hud bg-surface px-2 py-1 text-center leading-4 font-bold shadow-card" style={{ background: `linear-gradient(#fff, ${treadColor[plan.call][0]})` }}><TreadSign id={plan.call} className="size-11 short:size-9" />{t(...call.call)}</p></div></div>
          <div className="grid min-h-0 min-w-0 place-items-center [container-type:size]"><div key={wheel} className="anim-rise relative aspect-square w-[min(100cqw,100cqh)]"><Corner paint={own.paint} bolts={c.bolts} />
            {step === "fit" && <Wheel tread="old" rim={rim} model={own.model} className="anim-tire-off pointer-events-none absolute! top-[16.250%] left-[12.500%] w-[75%]" />}
            {(old || fitted) && <button type="button" key={old ? "old" : "new"} disabled={step !== "pull"} aria-label={t("Lepas roda", "Pull the wheel off")} {...at({ pull: true })} className={clsx("absolute top-[16.250%] left-[12.500%] w-[75%] rounded-pill", fitted && "anim-tire-on", step === "pull" && "cursor-pointer")}><Wheel tread={old ? "old" : plan.call} rim={rim} model={own.model} />{step === "pull" && <span className="anim-call absolute inset-0 rounded-pill border-8 border-cta" />}
              <span aria-hidden className="absolute top-1/2 left-1/2 size-[55%] -translate-1/2 rounded-pill border-3 border-hud bg-linear-to-br from-surface to-line-input" /></button>}
            {step !== "pull" && step !== "fit" && on.map((is, i) => (is && step === "loosen") ? <button key={i} type="button" aria-label={t(`Baut ${i + 1}`, `Bolt ${i + 1}`)} {...at({ bolt: i })} className="absolute size-[17%] -translate-1/2 cursor-pointer rounded-pill" style={place(i)}><Bolt className="size-full" /></button>
              : step === "loosen" ? <span key={i} aria-hidden className="pointer-events-none absolute size-[17%] -translate-1/2" style={place(i)}><span className="anim-bolt-off block" style={{ "--dx": `${(i - 1.5) * 90}%` } as CSSProperties}><Bolt className="size-full" /></span></span>
              : <button key={i} type="button" disabled={is} data-next={next === i || undefined} aria-label={is ? t(`Baut ${i + 1}, sudah kencang`, `Bolt ${i + 1}, tight`) : next === i ? t(`Baut ${i + 1}, berikutnya`, `Bolt ${i + 1}, next`) : t(`Baut ${i + 1}`, `Bolt ${i + 1}`)} {...at({ bolt: i })} className="absolute size-[17%] -translate-1/2 rounded-pill enabled:cursor-pointer" style={place(i)}>{is ? <Bolt className="anim-pop size-full" /> : <span className={clsx("absolute inset-[14%] rounded-pill border-3", next === i ? "border-surface bg-cta" : "border-hud bg-hud/70")} />}{next === i && <span className="anim-call absolute inset-0 rounded-pill border-4 border-cta" />}</button>)}</div></div>
          <ul aria-label={electric ? t("Rak ban EV", "EV tire rack") : t("Rak ban bensin", "Petrol tire rack")} className="flex items-stretch justify-center gap-2 p-1.5 md:flex-col md:p-2 short:flex-col short:gap-1 short:p-1">{rack.map((id, i) => { const x = treads.find((y) => y.id === id)!; return <li key={id} className="min-h-0 min-w-0 flex-1"><button type="button" disabled={step !== "fit" || !going} data-tire={id} {...at({ tire: id })} className={clsx("flex size-full flex-col items-center justify-center overflow-hidden rounded-md border-3 bg-surface/90 px-1 text-xs leading-4 font-bold text-ink transition-opacity [container-type:size]", step === "fit" && going ? "cursor-pointer border-cta shadow-card" : "border-line opacity-60")}><Wheel tread={id} rim={rim} model={own.model} className="w-[min(84cqw,calc(100cqh-1.25rem))]" /><span className="whitespace-nowrap">{t(...x.name)}</span><span className="sr-only">, {i + 1}</span></button></li>; })}</ul>
        </div>
        {slips > 0 && <p key={slips} role="status" className="anim-rise pointer-events-none absolute top-[26%] left-1/2 -translate-x-1/2 rounded-pill md:top-2 short:top-1 bg-danger px-3 text-sm leading-7 font-bold text-on-danger">{t(`${slips} kali salah, +${slips} detik`, `${slips} ${slips === 1 ? "mistake" : "mistakes"}, +${slips} s`)}</p>}
        {typeof phase === "number" && <div className="absolute inset-0 grid place-items-center bg-hud/45"><p key={phase} role="status" className="wide anim-pop outlined text-[7rem] leading-none">{phase}</p></div>}
        {phase === "done" && out && <Result c={c} {...out}><Button variant="secondary" disabled={!ready} onClick={onAgain}>{t("Main lagi", "Play again")}</Button><Button disabled={!ready} onClick={onClose}>{t("Selesai", "Done")}</Button></Result>}
      </div>
      <p role="status" className="mt-2 flex min-h-6 items-center justify-center gap-1.5 text-center leading-5 font-semibold short:mt-1 short:min-h-5 short:text-sm">{phase === "done" ? t("Semua roda terpasang!", "All wheels are on!") : <><HandIcon aria-hidden className="size-4 shrink-0" />{going ? says : t("Siap-siap...", "Get ready...")}</>}</p>
    </GameWindow>
  );
}

/** What the clock said, and what it pays. */
function Result({ c, r, coins, credits, xp, children }: { children: ReactNode; c: TireClass; r: TireResult; coins: number; credits: number; xp: number }) {
  const { t } = useLang(), clock = useClock(), up = r.medal > 0 ? r.medal - 1 : null;
  return (
    <div className="absolute inset-0 grid place-items-center bg-hud/60 p-3"><div data-medal={r.medal} className="anim-rise w-full max-w-90 rounded-lg border-4 border-surface bg-surface p-4 text-center shadow-pop short:flex short:max-w-140 short:items-center short:gap-4 short:p-3">
      {r.medal < 3 ? <Medal place={r.medal as 0 | 1 | 2} ribbon={c.color} className="anim-pop mx-auto h-28 shrink-0" /> : <Timer aria-hidden className="mx-auto size-20 shrink-0 text-accent" strokeWidth={2.500} />}
      <div className="grow"><h3 className="wide text-xl text-accent">{r.medal < 3 ? t(`Medali ${medalNames[r.medal][0].toLowerCase()}!`, `${medalNames[r.medal][1]} medal!`) : t("Selesai!", "Finished!")}</h3>
        <p className="wide text-[2.25rem] leading-10 tabular-nums">{clock(r.total)} <span className="text-lg">{t("detik", "seconds")}</span></p>{r.record && <p className="anim-pop mx-auto mt-1 w-fit rounded-pill bg-success px-3 text-sm leading-6 font-bold text-on-success">{t("Rekor baru!", "New record!")}</p>}
        {r.paid || credits > 0 ? <p className="mt-2 flex flex-wrap items-center justify-center gap-x-3 text-lg">{coins > 0 && <Price amount={coins} currency="coins" />}{credits > 0 && <Price amount={credits} currency="credits" />}{xp > 0 && <b className="text-base">+{xp} XP</b>}</p> : <p className="mt-2 text-sm">{t("Hadiah hari ini sudah habis, tapi rekormu tetap dicatat.", "Today's prizes are gone, but your record still counts.")}</p>}
        {up !== null && <p className="mt-1 text-sm text-muted">{t(`Medali ${medalNames[up][0].toLowerCase()}: sampai ${c.times[up]} detik.`, `${medalNames[up][1]}: within ${c.times[up]} seconds.`)}</p>}<div className="mt-3 flex justify-center gap-2 short:mt-2">{children}</div></div>
    </div></div>
  );
}
