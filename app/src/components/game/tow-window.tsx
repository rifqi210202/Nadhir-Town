"use client";
import clsx from "clsx";
import { Check, Clock, Lock, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { formatDays } from "@/components/ui/format";
import { StarIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import type { Seen } from "@/game/people";
import { TUTORIAL_DONE, type State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame, useNow } from "@/game/store";
import { callNow, hooked, HOOK, minutes, nextTo, personOf, seatName, streetAt, thanksOf, TOW, towPay, towRank, towRanks, trucks, type Call, type City, type Leg, type TowResult } from "@/game/tow";
import { needleAt } from "@/game/trail";
import { Stars } from "./drift-window";

const ink = "#26333f";
/** The tow truck from the side, looking right. The hook hangs at the back, on the left. */
export function TowTruck({ level, down, className }: { level: number; /** The hook is low enough to reach a bumper. */ down?: boolean; className?: string }) {
  const c = trucks[Math.max(1, level) - 1].paint, wheel = (x: number) => <g key={x}><circle cx={x} cy="106" r="17" fill="#2b3742" stroke={ink} strokeWidth="3" /><circle cx={x} cy="106" r="8" fill="#dfe7ee" stroke={ink} strokeWidth="2.5" /></g>;
  return (
    <svg aria-hidden viewBox="0 0 240 126" className={className} strokeLinejoin="round" strokeLinecap="round">
      <path d="M118 80 44 26" stroke={ink} strokeWidth="14" /><path d="M118 80 44 26" stroke="#ffc823" strokeWidth="8" /><path d="M92 82V60" stroke={ink} strokeWidth="7" />
      <g className="transition-transform duration-500 motion-reduce:transition-none" style={{ transform: down ? "translateY(14px)" : undefined }}><path d="M44 27v37" stroke={ink} strokeWidth="3" /><path d="M44 62v7a7 7 0 1 1-9 6" fill="none" stroke={ink} strokeWidth="5" /></g><circle cx="44" cy="27" r="8" fill="#dfe7ee" stroke={ink} strokeWidth="3" />
      <path d="M58 82h92v22H58Z" fill="#59636e" stroke={ink} strokeWidth="3" /><path d="M64 88h60" stroke="#ffc823" strokeWidth="5" strokeDasharray="9 7" />
      <path d="M140 104V44c0-7 5-12 12-12h31c6 0 10 3 13 8l13 24 17 6c5 2 8 6 8 11v23Z" fill={c} stroke={ink} strokeWidth="3.5" /><path d="M158 44h24c3 0 5 1 6 4l9 18h-39Z" fill="#c4ecff" stroke={ink} strokeWidth="3" /><path d="m164 62 9-15" stroke="#fff" strokeWidth="4" />
      <path d="M142 80h90" stroke="#fff" strokeOpacity=".75" strokeWidth="5" /><rect x="224" y="78" width="10" height="9" rx="3" fill="#ffe27a" stroke={ink} strokeWidth="2.5" /><path d="M160 74h9" stroke={ink} strokeWidth="3" />
      <rect x="158" y="21" width="20" height="11" rx="5" fill="#ff8a1f" stroke={ink} strokeWidth="3" /><path className="animate-pulse motion-reduce:animate-none" d="M151 17l-5-5m22 1V6m17 11 5-5" stroke="#ff8a1f" strokeWidth="4" />
      {[84, 116, 202].slice(level > 1 ? 0 : 1).map(wheel)}
    </svg>
  );
}

/** The road where it happened: the truck, and the car behind it once the chains hold. */
function Roadside({ car, truck, on, className }: { car: Seen; truck: number; /** Chains that hold. */ on: number; className?: string }) {
  return (
    <div aria-hidden data-chains={on} className={clsx("relative aspect-[16/7] w-full overflow-hidden rounded-md border-3 border-hud bg-linear-to-b from-sky to-[#dff3ff]", className)}>
      <svg viewBox="0 0 320 140" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d="M0 92c40-26 70-26 110-6s80 10 120-6 70-8 90 4v60H0Z" fill="#7cc84a" /><path d="M0 104h320v36H0Z" fill="#59636e" /><path d="M0 104h320" stroke="#c3ccd4" strokeWidth="5" /><path d="M8 128h320" stroke="#ffd23f" strokeWidth="3" strokeDasharray="22 16" /></svg>
      {[[6, 34], [40, 26], [88, 30]].map(([x, h]) => <svg key={x} viewBox="0 0 30 50" className="absolute bottom-[24%]" style={{ left: `${x}%`, height: `${h}%` }}><path d="M15 50V28" stroke="#7a4a28" strokeWidth="5" /><circle cx="15" cy="17" r="14" fill="#3f9a35" /><circle cx="11" cy="13" r="6" fill="#6cc44e" /></svg>)}
      <div className="absolute bottom-[7%] left-[2%] w-[45%] origin-[24%_85%] transition-transform duration-500 motion-reduce:transition-none" style={{ transform: on > 1 ? "translateX(29%) rotate(-9deg)" : on ? "translateX(27%) rotate(-2deg)" : undefined }}><div className="-mb-[9%]"><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="side" /></div></div>
      <TowTruck level={truck} down={on < 2} className="absolute right-[2%] bottom-[8%] w-[56%]" />
    </div>
  );
}

/* ---------- the map ---------- */
const GAP = 100, xy = (i: number) => ({ x: 50 + (i % TOW.n) * GAP, y: 50 + Math.floor(i / TOW.n) * GAP }), pct = (v: number) => `${v / 5}%`;
const roofs = ["#e8896a", "#6fb6e0", "#f2c75c", "#9d8be0", "#7cc7a0", "#e58fb0"];
/** What stands between the streets. It only fills the picture. */
const Blocks = () => <>{Array.from({ length: (TOW.n - 1) ** 2 }, (_, i) => { const x = 50 + (i % 4) * GAP, y = 50 + Math.floor(i / 4) * GAP, k = (i * 7 + 3) % 6, park = (i * 5) % 7 === 2; return <g key={i} transform={`translate(${x + 19} ${y + 19})`}><rect width="62" height="62" rx="8" fill={park ? "#7cc84a" : "#cfe6b4"} />{park ? <><circle cx="18" cy="20" r="11" fill="#3f9a35" /><circle cx="42" cy="28" r="13" fill="#4bab40" /><ellipse cx="24" cy="47" rx="15" ry="7" fill="#6fc3ee" /></> : <><rect x="7" y="8" width="26" height="30" rx="3" fill={roofs[k]} /><path d="M7 23h26" stroke="#fff" strokeOpacity=".5" strokeWidth="3" /><rect x="37" y="20" width="19" height="34" rx="3" fill={roofs[(k + 2) % 6]} /><path d="M46 20v34" stroke="#fff" strokeOpacity=".5" strokeWidth="3" /><circle cx="17" cy="50" r="7" fill="#4bab40" /></>}</g>; })}</>;
const tone = (min: number) => (min >= 7 ? "#c42838" : min >= 4 ? "#8a5a00" : "#1f7a2e");

function TownPlan({ city, leg, way, onWay, car, truck, at, ghost }: { city: City; leg: Leg; way: number[]; onWay?: (way: number[]) => void; car: Seen; truck: number; /** Where the truck is while it drives. */ at?: number; /** The quickest way, shown afterwards. */ ghost?: number[] }) {
  const { t } = useLang(), end = way[way.length - 1], goal = leg === "out" ? city.car : city.base, next = onWay && end !== goal ? nextTo(city, end, leg).filter((x) => !way.includes(x)) : [];
  const line = (list: number[]) => list.map((i) => { const p = xy(i); return `${p.x} ${p.y}`; }).join("L"), here = xy(at ?? (onWay ? way[0] : end)), towing = leg === "home";
  const name = (i: number) => (i === city.base ? t("garasimu", "your garage") : i === city.car && leg === "out" ? t("mobil mogok", "the broken car") : t(`perempatan ${seatName(i)}`, `crossing ${seatName(i)}`));
  return (
    <div data-testid="plan" data-leg={leg} data-way={way.join()} role="group" aria-label={t("Peta jalan", "Street map")} className="relative mx-auto aspect-square w-full max-w-108 overflow-hidden rounded-md border-3 border-hud bg-[#a8d97c] md:max-w-[min(27rem,62dvh)] short:max-w-[calc(100dvh-9rem)]">
      <svg aria-hidden viewBox="0 0 500 500" className="absolute inset-0 size-full" strokeLinecap="round"><Blocks />
        {city.streets.map((s) => { const a = xy(s.a), b = xy(s.b), alley = s.kind === "alley"; return <path key={`${s.a}-${s.b}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke={alley ? "#b98f5c" : "#59636e"} strokeWidth={alley ? 11 : 26} />; })}
        {Array.from({ length: TOW.n ** 2 }, (_, i) => { const p = xy(i); return <circle key={i} cx={p.x} cy={p.y} r="15" fill="#59636e" />; })}
        {ghost && <path d={`M${line(ghost)}`} fill="none" stroke="#ffc823" strokeWidth="15" strokeDasharray="2 22" />}
        {way.length > 1 && <path data-line d={`M${line(way)}`} fill="none" stroke="#2f9bff" strokeWidth={ghost ? 7 : 12} strokeLinejoin="round" />}
        {city.streets.map((s) => { const a = xy(s.a), b = xy(s.b), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, flat = a.y === b.y, shut = s.kind === "closed" || (towing && s.kind === "alley"); return <g key={`${s.a}-${s.b}`} transform={`translate(${x} ${y})`}>{shut
          ? <g transform={flat ? "rotate(90)" : undefined}><rect x="-19" y="-6.500" width="38" height="13" rx="3" fill="#fff" stroke={ink} strokeWidth="2" /><path d="M-13 5.500-7-5.500M-3 5.500l6-11M7 5.500l6-11" stroke="#e0342a" strokeWidth="5" strokeLinecap="butt" /></g>
          : <><circle r="14.500" fill="#fff" stroke={tone(s.min)} strokeWidth="3" /><text y="6.500" textAnchor="middle" fontSize="18" fontWeight="800" fill={tone(s.min)}>{s.min}</text></>}</g>; })}
      </svg>
      <span aria-hidden className="absolute grid size-[13%] -translate-1/2 place-items-center rounded-pill border-3 border-surface bg-accent shadow-pop" style={{ left: pct(xy(city.base).x), top: pct(xy(city.base).y) }}><svg viewBox="0 0 40 40" className="size-3/4"><path d="M5 18 20 6l15 12v17H5Z" fill="#fff" stroke={ink} strokeWidth="2.500" strokeLinejoin="round" /><path d="M11 35V22h18v13" fill="#ffc823" stroke={ink} strokeWidth="2.500" /><path d="M11 28h18" stroke={ink} strokeWidth="2.500" /></svg></span>
      {!towing && <span aria-hidden className="absolute grid size-[15%] -translate-1/2 place-items-center rounded-pill border-3 border-danger bg-surface shadow-pop" style={{ left: pct(xy(city.car).x), top: pct(xy(city.car).y) }}><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} className="scale-110" /></span>}
      <span aria-hidden data-truck className={clsx("pointer-events-none absolute z-10 flex w-[17%] items-end drop-shadow-md", at !== undefined && "transition-[left,top] duration-200 ease-linear motion-reduce:transition-none")} style={{ left: pct(here.x), top: pct(here.y), transform: "translate(-50%, -78%)" }}>{towing && <span className="absolute right-[72%] bottom-0 w-[75%] rotate-[-9deg]"><CarSprite small model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="side" /></span>}<TowTruck level={truck} className="relative w-full" /></span>
      {onWay && Array.from({ length: TOW.n ** 2 }, (_, i) => { const p = xy(i), on = way.indexOf(i), can = next.includes(i), back = on >= 0 && on < way.length - 1; if (!can && !back) return null; const m = can ? streetAt(city, end, i)!.min : 0; return (
        <button key={i} type="button" data-cross={i} data-next={can || undefined} onClick={() => onWay(can ? [...way, i] : way.slice(0, on + 1))} style={{ left: pct(p.x), top: pct(p.y) }} aria-label={can ? t(`Ke ${name(i)}, ${m} menit`, `To ${name(i)}, ${m} ${m === 1 ? "minute" : "minutes"}`) : t(`Kembali ke ${name(i)}`, `Back to ${name(i)}`)}
          className="group absolute z-20 grid size-[17%] min-h-11 min-w-11 -translate-1/2 place-items-center rounded-pill outline-offset-0 focus-visible:outline-4 focus-visible:outline-accent"><span className={clsx("rounded-pill border-3 border-surface shadow-pop", can ? "gloss-cta size-7 group-hover:brightness-110 motion-safe:animate-pulse" : "size-4 bg-accent opacity-90")} /></button>); })}
    </div>
  );
}

/** Two chains, two presses. The needle starts again a moment after the first. */
function Hook({ call, truck, hits, onHit }: { call: Call; truck: number; hits: number[]; onHit: (ms: number) => void }) {
  const { t } = useLang(), needle = useRef<HTMLSpanElement>(null), from = useRef(0), big = useRef<HTMLButtonElement>(null), over = hits.length > 1, round = (over ? 1 : hits.length) as 0 | 1, [shown, setShown] = useState<0 | 1>(0), live = shown === round && !over;
  const marks = hits.map((ms, i) => hooked(ms, i as 0 | 1, call.green[i], truck)), last = marks.at(-1), wide = trucks[truck - 1].wide;
  useEffect(() => { big.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (over) return; const wait = setTimeout(() => setShown(round), round ? 650 : 0); return () => clearTimeout(wait); }, [round, over]);
  useEffect(() => { if (!live) return; from.current = performance.now(); let id = 0; const draw = () => { if (needle.current) needle.current.style.left = `${needleAt(performance.now() - from.current, HOOK[round]) * 100}%`; id = requestAnimationFrame(draw); }; draw(); return () => cancelAnimationFrame(id); }, [live, round]);
  const hit = () => { if (live) onHit(performance.now() - from.current); };
  return (
    <div data-round={live ? round : "wait"} className="rounded-lg border-3 border-line bg-surface-sunken p-3">
      <p role="status" className="mb-2 min-h-6 text-center font-semibold">{!live && last !== undefined ? (last ? t("Rantai terkait kuat!", "The chain holds tight!") : t("Agak miring, tapi terkait.", "A bit crooked, but it holds.")) : t(`Rantai ${round + 1} dari 2: tekan saat jarum di hijau`, `Chain ${round + 1} of 2: press while the needle is in the green`)}</p>
      <div className="relative mx-1 h-11 rounded-md border-3 border-hud bg-linear-to-b from-danger to-danger-hover"><span data-green className="absolute inset-y-0 bg-light-go" style={{ left: `${(call.green[shown] - wide / 2) * 100}%`, width: `${wide * 100}%` }} /><span ref={needle} data-needle className="absolute -inset-y-2 w-2 -translate-x-1/2 rounded-pill border-2 border-hud bg-surface" /></div>
      <ul className="my-3 flex justify-center gap-2">{[0, 1].map((i) => <li key={i} aria-label={marks[i] === undefined ? t(`Rantai ${i + 1}, belum`, `Chain ${i + 1}, not yet`) : marks[i] ? t(`Rantai ${i + 1}, pas`, `Chain ${i + 1}, hit`) : t(`Rantai ${i + 1}, meleset`, `Chain ${i + 1}, missed`)} className={clsx("grid size-8 place-items-center rounded-pill border-3", marks[i] === undefined ? "border-line-input bg-surface" : marks[i] ? "anim-pop border-success bg-success text-on-success" : "anim-pop border-danger bg-danger text-on-danger")}>{marks[i] === undefined ? null : marks[i] ? <Check aria-hidden className="size-5" strokeWidth={4} /> : <X aria-hidden className="size-5" strokeWidth={4} />}</li>)}</ul>
      <Button ref={big} size="lg" className="w-full touch-none text-xl!" aria-disabled={!live} onPointerDown={(e) => { if (!e.button) hit(); }} onClick={(e) => { if (!e.detail) hit(); }}>{t("Kaitkan", "Hook it up")}</Button>
    </div>
  );
}

type Stage = "call" | "out" | "hook" | "home" | "done";
/** S124. Calls from people whose car broke down, from the first ring until the car is in your garage. */
export function TowWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { lang, t } = useLang(), now = useNow(1000), { tow } = state, waiting = callNow(state, now);
  const [job, setJob] = useState<Call | null>(null), [stage, setStage] = useState<Stage>("call"), [out, setOut] = useState<number[]>([]), [home, setHome] = useState<number[]>([]), [hits, setHits] = useState<number[]>([]), [step, setStep] = useState<number | null>(null), [end, setEnd] = useState<{ x: TowResult; coins: number; xp: number; credits: number } | null>(null);
  const call = job ?? waiting, leg: Leg = stage === "home" ? "home" : "out", way = leg === "out" ? out : home, setWay = leg === "out" ? setOut : setHome;
  const begin = () => { if (!waiting) return; setJob(waiting); setOut([waiting.city.base]); setHome([waiting.city.car]); setHits([]); setEnd(null); setStage("out"); };
  // The truck drives the way you planned, crossing by crossing.
  const arrive = useRef<() => void>(() => {});
  useEffect(() => { arrive.current = async () => { if (leg === "out") { setStep(null); return setStage("hook"); }
    const r = await act("finishTow", { n: job!.n, out, home, hits }, "finish-tow"); setStep(null); if (r?.tow) { setEnd({ x: r.tow, coins: r.reward?.coins ?? 0, xp: r.reward?.xp ?? 0, credits: r.reward?.credits ?? 0 }); setStage("done"); } }; });
  useEffect(() => { if (step === null) return; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, last = step >= way.length - 1, id = setTimeout(() => (last ? arrive.current() : setStep(step + 1)), calm ? 20 : last ? 350 : 220); return () => clearTimeout(id); }, [step, way.length]);
  useEffect(() => { if (hits.length < 2 || stage !== "hook") return; const id = setTimeout(() => setStage("home"), 1100); return () => clearTimeout(id); }, [hits.length, stage]);

  const close = (o: boolean) => { if (!o) onClose(); }, title = t("Mobil derek", "Tow truck");
  if (state.tutorial < TUTORIAL_DONE || state.level < TOW.level) return <GameWindow open onOpenChange={close} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${TOW.level}`, `Opens at level ${TOW.level}`)}</p></GameWindow>;
  if (call && job && stage !== "call") {
    const who = personOf(call), { city } = call;
    if (stage === "done" && end) { const { x } = end; return (
      <GameWindow open onOpenChange={close} title={t("Mobil sampai di garasi", "The car is at your garage")} footer={<><Button variant="secondary" onClick={() => { setJob(null); setStage("call"); }}>{t("Ke pangkalan", "To the yard")}</Button><Button onClick={onClose}>{t("Selesai", "Done")}</Button></>}>
        <div className="items-start gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2">
          <div className="mb-3 text-center md:mb-0 short:mb-0" data-testid="tow-result" data-stars={x.stars}><Stars n={x.stars} big /><p className="mt-2 flex items-center justify-center gap-2"><Avatar look={who.look} crop="face" className="size-12 shrink-0 rounded-pill bg-sky" /><span className="rounded-md bg-accent-soft px-3 py-1.5 text-left text-sm leading-4.5 font-semibold">{t(`“${thanksOf[x.stars][0]}”`, `“${thanksOf[x.stars][1]}”`)}</span></p>
            <ul className="mt-3 space-y-1.5 text-left text-sm">{([[true, t("Mobilnya sampai", "The car got here"), ""], [x.quick, t("Jalan cepat", "A quick way"), t(`${x.mine} menit, tercepat ${x.best}`, `${x.mine} minutes, best ${x.best}`)], [x.firm, t("Dua rantai pas", "Both chains hit"), ""]] as const).map(([ok, name, extra]) => <li key={name} className={clsx("flex items-center gap-2 rounded-md border-2 px-2.5 py-1.5", ok ? "border-success bg-success-soft" : "border-line bg-surface")}><span className={clsx("grid size-6 shrink-0 place-items-center rounded-pill", ok ? "bg-success text-on-success" : "bg-surface-sunken text-muted")}>{ok ? <Check aria-hidden className="size-4" strokeWidth={3.5} /> : <X aria-hidden className="size-4" strokeWidth={3} />}</span><b className="grow">{name}<span className="sr-only">{ok ? t(", berhasil", ", done") : t(", belum", ", not this time")}</span></b><span>{extra}</span></li>)}</ul>
            {x.rank !== undefined && <p className="anim-pop mt-2 rounded-md bg-accent-soft px-3 py-2 font-bold">{t(`Sebutan baru: ${towRanks[x.rank].name[0]}!`, `New title: ${towRanks[x.rank].name[1]}!`)}</p>}
            <p className="mt-2 flex items-center justify-center gap-3 rounded-md bg-success-soft px-3 py-2"><span>{t("Kamu dapat", "You get")}</span><Price amount={end.coins} currency="coins" className="text-lg" />{end.credits > 0 && <Price amount={end.credits} currency="credits" />}<span>+{end.xp} XP</span></p>
            {(x.mine > x.best) && <p className="mt-2 text-sm text-muted">{t("Titik kuning di peta adalah jalan pulang yang tercepat.", "The yellow dots on the map are the quickest way home.")}</p>}</div>
          <TownPlan city={city} leg="home" way={home} ghost={city.home} car={who.car} truck={tow.truck} />
        </div>
      </GameWindow>); }
    if (stage === "hook") return (
      <GameWindow open onOpenChange={close} title={t("Kaitkan mobilnya", "Hook up the car")}><div className="items-center gap-4 md:grid md:grid-cols-2 short:grid short:grid-cols-2"><Roadside car={who.car} truck={tow.truck} on={hits.length} /><div className="mt-3 md:mt-0 short:mt-0"><Hook call={call} truck={tow.truck} hits={hits} onHit={(ms) => setHits((l) => (l.length < 2 ? [...l, Math.round(ms)] : l))} /></div></div></GameWindow>);
    const goal = leg === "out" ? city.car : city.base, there = way[way.length - 1] === goal, sum = minutes(city, way, leg) ?? 0, target = city.best[leg === "out" ? 0 : 1] + TOW.slack, driving = step !== null, stuck = !there && !nextTo(city, way[way.length - 1], leg).some((x) => !way.includes(x));
    return (
      <GameWindow open onOpenChange={close} title={leg === "out" ? t(`Jemput ${who.name}`, `Pick up ${who.name}`) : t("Bawa ke garasimu", "Bring it to your garage")}
        footer={<><Button variant="secondary" className="mr-auto" disabled={driving || way.length < 2} onClick={() => setWay([way[0]])}><RotateCcw aria-hidden className="size-5" />{t("Ulangi", "Start over")}</Button><Button disabled={!there} loading={driving} onClick={() => setStep(0)}>{leg === "out" ? t("Berangkat", "Go") : t("Bawa pulang", "Tow it home")}</Button></>}>
        <div className="items-start gap-4 md:grid md:grid-cols-[1fr_15rem] short:grid short:grid-cols-[auto_1fr]">
          <div className="short:w-[calc(100dvh-9rem)]"><TownPlan city={city} leg={leg} way={way} onWay={driving ? undefined : setWay} at={driving ? way[Math.min(step!, way.length - 1)] : undefined} car={who.car} truck={tow.truck} /></div>
          <div className="mt-3 md:mt-0 short:mt-0">
            <p role="status" data-minutes={sum} className={clsx("flex flex-wrap items-center justify-between gap-x-3 rounded-md border-2 px-3 py-2 font-bold", there ? (sum <= target ? "border-success bg-success-soft" : "border-line bg-warning-soft") : "border-line bg-surface")}><span className="flex items-center gap-1.5"><Clock aria-hidden className="size-5 text-accent" />{t(`${sum} menit`, `${sum} minutes`)}</span><span className="text-sm">{t(`Bintang: paling lama ${target}`, `Star: ${target} at most`)}</span></p>
            <p className="mt-2 text-sm">{stuck ? <b className="text-danger">{t("Buntu. Tekan titik biru untuk mundur.", "Dead end. Press a blue dot to go back.")}</b> : leg === "out" ? t("Tekan titik kuning untuk membuat jalan ke mobil yang mogok. Angka di jalan adalah lamanya dalam menit.", "Press the yellow dots to plan a way to the broken car. The numbers are minutes.") : t("Sekarang ada mobil di belakang, jadi gang sempit tidak muat. Cari jalan lain.", "There is a car behind you now, and the narrow alleys are too tight. Find another way.")}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm md:block md:space-y-1"><li className="flex items-center gap-2"><span aria-hidden className="h-2 w-6 rounded-pill bg-[#b98f5c]" />{leg === "out" ? t("Gang: cepat, muat untuk berangkat", "Alley: quick, fine on the way there") : t("Gang: tidak muat", "Alley: too tight")}</li><li className="flex items-center gap-2"><span aria-hidden className="grid size-6 place-items-center rounded-pill border-2 border-danger bg-surface text-xs font-bold text-danger">8</span>{t("Macet", "Traffic jam")}</li><li className="flex items-center gap-2"><span aria-hidden className="h-3 w-6 rounded-sm border-2 border-hud bg-[repeating-linear-gradient(120deg,#e0342a_0_4px,#fff_4px_8px)]" />{t("Ditutup", "Closed")}</li></ul>
          </div></div>
      </GameWindow>);
  }
  return <Yard state={state} call={tow.truck ? waiting : null} now={now} lang={lang} title={title} pending={pending} onClose={onClose} onGo={begin} onSkip={() => waiting && act("skipTow", { n: waiting.n }, "skip-tow")} onBuy={() => act("buyTow", { to: tow.truck + 1 }, "buy-tow")} />;
}

/** The yard: your truck, how well you do, and who is on the phone. */
function Yard({ state, call, now, lang, title, pending, onClose, onGo, onSkip, onBuy }: { state: State; call: Call | null; now: number; lang: "id" | "en"; title: string; pending: string | null; onClose: () => void; onGo: () => void; onSkip: () => void; onBuy: () => void }) {
  const { t } = useLang(), { tow } = state, next = trucks[tow.truck], mine = trucks[tow.truck - 1], rank = towRank(tow.stars), up = towRanks[rank + 1], who = call && personOf(call), low = !!next && state.level < next.level, short = !!next && state.coins < next.price;
  const buy = next && <div className="rounded-md border-2 border-line bg-surface p-3 text-center"><TowTruck level={tow.truck + 1} className="mx-auto w-full max-w-44" /><p className="mt-1 font-bold">{t(...next.name)}</p>
    <p className="text-sm text-muted">{mine ? t(`Bayaran ${Math.round((next.pay / mine.pay - 1) * 100)}% lebih besar, dan rantainya lebih mudah dikaitkan.`, `It pays ${Math.round((next.pay / mine.pay - 1) * 100)}% more, and the chains are easier to hook.`) : t("Truk ini tetap milikmu. Bensinnya gratis dari kota.", "It stays yours, and the town pays for its fuel.")}</p>
    <Button className="mt-2 w-full" variant={mine ? "secondary" : "primary"} disabled={low || short} loading={pending === "buy-tow"} onClick={onBuy}>{low ? <><Lock aria-hidden className="size-4" />{t(`Level ${next.level}`, `Level ${next.level}`)}</> : <>{t("Beli", "Buy")} <Price amount={next.price} currency="coins" className={mine || short ? undefined : "text-on-cta"} /></>}</Button></div>;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={title}
      footer={call ? <><p className="mr-auto flex items-center gap-1 text-sm">{t("Sampai", "Up to")} <Price amount={towPay(state, 3).coins} currency="coins" /></p><Button variant="secondary" loading={pending === "skip-tow"} onClick={onSkip}>{t("Lain kali", "Not now")}</Button><Button onClick={onGo}>{t("Jemput", "Pick up")}</Button></> : undefined}>
      {!tow.truck ? <div className="mx-auto max-w-90"><p className="mb-3 text-center">{t("Mobil orang mogok di jalan, dan tidak ada yang menolong. Beli mobil derek, lalu jemput mereka lewat jalan tercepat.", "Cars break down in town and nobody helps. Buy a tow truck and pick them up by the quickest way.")}</p>{buy}</div>
        : <div className="items-start gap-4 md:grid md:grid-cols-[1fr_15rem] short:grid short:grid-cols-[1fr_13rem]">
          <section aria-label={t("Telepon masuk", "On the phone")}>{call && who ? <><Roadside car={who.car} truck={tow.truck} on={0} />
            <div className="mt-3 flex items-center gap-3"><Avatar look={who.look} crop="face" className="size-16 shrink-0 rounded-md border-3 border-accent bg-sky" /><div className="min-w-0 grow"><p className="leading-5"><b>{who.name}</b> <span className="text-sm text-muted">{t(...who.work)}</span></p><p className="mt-1 rounded-md bg-accent-soft px-2.5 py-1.5 text-sm leading-4.5 font-semibold">{t(`“${call.trouble.line[0]}”`, `“${call.trouble.line[1]}”`)}</p></div></div>
            <p className="mt-2 text-sm"><b>{t("Masalahnya:", "The trouble:")}</b> {t(...call.trouble.name)}</p></>
            : <div className="flex flex-col items-center rounded-md bg-surface-sunken p-5 text-center"><TowTruck level={tow.truck} className="w-full max-w-52" /><p className="wide mt-2 text-lg">{t("Belum ada yang mogok", "Nobody needs you right now")}</p><p className="mt-1">{t(`Panggilan berikutnya dalam ${formatDays((tow.at - now) / 1000, lang)}. Sehari paling banyak ${TOW.perDay} mobil.`, `The next call comes in ${formatDays((tow.at - now) / 1000, lang)}. There are at most ${TOW.perDay} cars a day.`)}</p></div>}</section>
          <div className="mt-3 space-y-3 md:mt-0 short:mt-0"><section aria-label={t("Sebutanmu", "Your title")} className="rounded-md bg-accent-soft p-3"><p className="flex items-center gap-2"><StarIcon className="size-9 shrink-0" /><span className="leading-5"><b className="block">{t(...towRanks[rank].name)}</b><span className="text-sm">{t(`${tow.stars} bintang, ${tow.jobs} mobil`, `${tow.stars} stars, ${tow.jobs} ${tow.jobs === 1 ? "car" : "cars"}`)}</span></span></p>
            {up && <><div role="progressbar" aria-label={t("Bintang", "Stars")} aria-valuemin={0} aria-valuemax={up.at} aria-valuenow={tow.stars} className="mt-2 h-2.5 overflow-hidden rounded-pill border border-line-input bg-surface"><div className="h-full rounded-pill bg-accent" style={{ width: `${((tow.stars - towRanks[rank].at) / (up.at - towRanks[rank].at)) * 100}%` }} /></div><p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm">{t(`${up.at - tow.stars} bintang lagi:`, `${up.at - tow.stars} more stars:`)} <Price amount={up.coins} currency="coins" className="text-sm" /><Price amount={up.credits} currency="credits" className="text-sm" /></p></>}</section>{buy}</div></div>}
    </GameWindow>
  );
}
