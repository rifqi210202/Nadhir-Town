"use client";
// The team race itself: two rows of cars on one road, and one push a lap. It decides nothing, the engine runs it again from the three moments.
import clsx from "clsx";
import { memo, useEffect, useRef, useState, type RefObject } from "react";
import { CarSprite } from "@/components/ui/car-sprite";
import { Speedometer } from "@/components/ui/speedometer";
import type { Roll } from "@/components/ui/wheel-art";
import { climateNow } from "@/game/climate";
import type { State } from "@/game/engine";
import { useLang } from "@/game/i18n";
import type { Seen } from "@/game/people";
import { helpOf } from "@/game/pit";
import { cup, judgePrix, needleAt, plan, PRIX, pushFor, rivalAt, ZONE, type Open, type Push } from "@/game/prix";
import { announce, bang, cheer, enterRace, leaveRace, play, revs } from "@/game/sound";
import { picture, tone } from "./race-street";
import { Weather } from "./weather";

export const pushNames: Record<Push, readonly [string, string]> = { perfect: ["Sempurna!", "Perfect!"], good: ["Bagus!", "Good!"], miss: ["Meleset", "Missed"], none: ["Tidak dorong", "No push"] };
const COUNT = [350, 1050, 1750], ALL = PRIX.startMs + PRIX.laps * PRIX.lapMs, RUN_OUT = 1700;

/** Up to three cars drive one behind the other, more of them in two staggered rows. The front of the team is on the right. */
const Convoy = memo(function Convoy({ cars, still, roll }: { cars: Seen[]; still: boolean; roll: RefObject<Roll> }) {
  const twin = cars.length > 3, w = twin ? 21 : 25;
  // The back row first, so the nearer cars cover it.
  const spots = cars.map((c, i) => ({ c, i, right: twin ? Math.floor(i / 2) * 20.5 + (i % 2 ? 0 : 9) : i * 23, low: twin && i % 2 === 1 })).sort((a, b) => Number(a.low) - Number(b.low) || b.i - a.i);
  return <>{spots.map(({ c, i, right, low }) => (
    <div key={i} className="absolute" style={{ width: `${w}cqw`, right: `${right}cqw`, bottom: low ? 0 : twin ? "9cqh" : "2cqh" }}><div className={clsx("ride-car", still && "is-still")} style={{ animationDelay: `${-i * 0.13}s` }}><CarSprite small model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} view="side" roll={roll} className="-mb-[7%]" /></div></div>))}</>;
});

export function PrixRace({ open, state, onDone }: { open: Open; state: State; onDone: (pushes: (number | null)[]) => void }) {
  const { t } = useLang(), [rival] = useState(() => rivalAt(open.cup, open.week, open.stage)), [laps] = useState(() => plan(open.seed)), { place } = cup(open.cup), [climate] = useState(() => climateNow(Date.now()).climate.id), [easier] = useState(() => helpOf(open.crew ?? [], state.pit.races).start);
  const [them] = useState<Seen[]>(() => rival.cars.map((c) => ({ model: c.model, paint: c.paint, rim: c.rim })));
  const g = useRef({ t0: 0, last: 0, gap: 0, said: 0, lap: -1, pushes: Array<number | null>(PRIX.laps).fill(null), sent: false }), road = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), roll = useRef<Roll>({ v: 0, slip: 0 });
  const [view, setView] = useState({ time: 0, lap: -1, at: 0, gap: 0, speed: 0 }), [calls, setCalls] = useState<Push[]>([]), done = useRef(onDone); useEffect(() => { done.current = onDone; });

  useEffect(() => { road.current?.parentElement?.parentElement?.scrollTo(0, 0); button.current?.focus({ preventScroll: true }); enterRace({ model: open.cars[0].model, engine: 2 }, { model: them[0].model, engine: 2 }); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const r = g.current; r.t0 ||= performance.now(); let id = 0;
    const tick = () => {
      const now = performance.now() - r.t0, dt = Math.min(0.1, (now - r.last) / 1000), run = now - PRIX.startMs, lap = run < 0 ? -1 : Math.min(PRIX.laps, Math.floor(run / PRIX.lapMs)), at = lap < 0 || lap >= PRIX.laps ? 0 : run - lap * PRIX.lapMs; r.last = now;
      while (r.said < 3 && now >= COUNT[r.said]) { if (now - COUNT[r.said] < 150) announce((["one", "two", "three"] as const)[r.said]); r.said++; }
      if (lap !== r.lap) { if (lap === 0) { play("green"); announce("go"); } else if (lap === PRIX.laps) cheer(); else if (lap > 0) play("shift"); r.lap = lap; }
      // The gap in seconds, as far as the race has come. A push moves it at once, so it is followed softly.
      const v = judgePrix(open, r.pushes, easier), want = v.laps.reduce((n, l, k) => n + (l.foe - l.me) * (k < lap ? 1 : k === lap ? at / PRIX.lapMs : 0), 0); r.gap += (want - r.gap) * Math.min(1, dt * 3);
      const going = Math.min(1, Math.max(0, run / 2200)), end = now - ALL, fade = end > 900 ? Math.max(0, 1 - (end - 900) / 700) : 1, beat = (now / 700) % 1;
      revs(run < 0 ? [0.2 + 0.3 * Math.max(0, Math.sin(now / 220)) ** 4, 0.25, 0] : [0.5 + 0.4 * beat, 1, Math.min(1, run / (ALL - PRIX.startMs))], run < 0 ? [0.2 + 0.3 * Math.max(0, Math.sin(now / 260 + 1)) ** 4, 0.25, 0] : [0.5 + 0.4 * ((beat + 0.4) % 1), 1, Math.min(1, run / (ALL - PRIX.startMs))]);
      const speed = going * (2 - going) * fade * (0.86 + 0.05 * Math.sin(now / 900) + (r.pushes[lap] !== undefined && r.pushes[lap] !== null ? 0.08 : 0)); roll.current = { v: (speed * open.top) / 3.6, slip: 0 };
      setView({ time: now, lap, at, gap: end > 0 ? want : r.gap, speed });
      if (end >= RUN_OUT && !r.sent) { r.sent = true; done.current(r.pushes); return; }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const push = () => {
    const r = g.current, now = performance.now() - r.t0 - PRIX.startMs, lap = Math.floor(now / PRIX.lapMs), at = now - lap * PRIX.lapMs;
    // The first moments of a lap belong to a press that came too late for the one before.
    if (now < 0 || lap >= PRIX.laps || at < 350 || r.pushes[lap] !== null) return;
    r.pushes[lap] = at; const how = pushFor(laps[lap].zone, lap, at, easier); setCalls((c) => { const n = [...c]; for (let k = 0; k < lap; k++) n[k] ??= "none"; n[lap] = how; return n; }); bang(0); play(how === "perfect" ? "perfect" : how === "good" ? "shift" : "no");
  };
  const latest = useRef(push); useEffect(() => { latest.current = push; });
  // The space bar works wherever the focus is. On the button itself the browser would press it a second time.
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key !== " ") return; e.preventDefault(); if (!e.repeat) latest.current(); }, up = (e: KeyboardEvent) => { if (e.key === " ") e.preventDefault(); }; addEventListener("keydown", key); addEventListener("keyup", up); return () => { removeEventListener("keydown", key); removeEventListener("keyup", up); }; }, []);

  const racing = view.lap >= 0 && view.lap < PRIX.laps, over = view.lap >= PRIX.laps, out = over ? Math.min(1, (view.time - ALL) / (RUN_OUT - 500)) : 0, lead = 13 * Math.tanh(view.gap / 1.6), ahead = view.gap >= 0;
  const pressed = racing ? g.current.pushes[view.lap] : null, k = Math.max(0, Math.min(PRIX.laps - 1, view.lap)), zone = laps[k].zone, needle = racing ? needleAt(k, pressed ?? view.at) : 0, call = racing ? calls[view.lap] : undefined; // eslint-disable-line react-hooks/refs
  // Past the line the first team drives out of the picture, the other one just reaches it.
  const x = (mine: boolean) => 82 + (mine ? lead : -lead) / 1.4 + (over ? out * (mine === ahead ? 42 : 6) : 0), finish = view.lap === PRIX.laps - 1 && view.at > PRIX.lapMs - 700 ? 130 - ((view.at - PRIX.lapMs + 700) / 700) * 45 : over ? 85 : 140;
  const band = (half: number, look: string) => <div className={clsx("absolute inset-y-0 rounded-sm", look)} style={{ left: `${(zone - half) * 100}%`, width: `${half * 200}%` }} />;
  const lane = (cars: Seen[], name: string, mine: boolean) => (
    <div className="absolute inset-x-0 h-[34cqh]" style={{ bottom: mine ? "3cqh" : "31cqh" }}>
      <div className="absolute inset-y-0 left-0 w-full will-change-transform" style={{ transform: `translateX(${x(mine) - 100}cqw)` }}><Convoy cars={cars} still={over && out >= 1} roll={roll} /></div>
      <p className={clsx("absolute left-2 z-10 max-w-[60%] truncate rounded-pill border-2 border-surface px-2 text-xs leading-4 font-bold", mine ? "bottom-0 bg-coins text-on-cta" : "bottom-[21cqh] bg-hud text-on-hud")}>{name}</p>
    </div>
  );
  return (
    <div className="space-y-3 short:grid short:h-full short:grid-cols-[minmax(0,1fr)_minmax(13.5rem,32%)] short:gap-3 short:space-y-0">
      <div ref={road} data-testid="prix-road" data-gap={view.gap.toFixed(2)} data-lap={view.lap} className="relative aspect-[16/9] overflow-hidden rounded-lg border-3 border-hud bg-sky max-sm:aspect-[5/4] short:aspect-auto short:h-full" style={{ containerType: "size" }}>
        <div aria-hidden className="absolute -top-[2%] left-0 h-[46%] w-[130%] bg-cover bg-bottom" style={{ backgroundImage: picture(`${place}-back`), filter: tone[climate].back, transform: `translateX(${-Math.min(1, view.time / (ALL + RUN_OUT)) * 22}%)` }} />
        <div aria-hidden className={clsx("ride-road", (view.lap < 0 || (over && out >= 1)) && "is-paused")} style={{ backgroundImage: picture(`${place}-road`), filter: tone[climate].road }} />
        <div aria-hidden className="absolute bottom-0 left-0 aspect-[210/720] h-[88cqh] bg-size-[100%_100%]" style={{ backgroundImage: picture("finish"), transform: `translateX(${finish - 20}cqw)` }} />
        {lane(them, t(...rival.team.name), false)}
        {lane(open.cars, state.name, true)}
        <Weather climate={climate} race className="z-20" />
        <div className="absolute inset-x-2 top-2 z-20 flex items-start justify-between gap-2">
          <p className="wide rounded-pill border-2 border-surface bg-hud px-3 text-sm leading-6 text-on-hud">{over ? t("Finis!", "Finish!") : t(`Putaran ${Math.max(1, view.lap + 1)}/${PRIX.laps}`, `Lap ${Math.max(1, view.lap + 1)}/${PRIX.laps}`)}</p>
          {view.lap >= 0 && <p className={clsx("rounded-pill border-2 border-surface px-3 text-sm leading-6 font-bold tabular-nums", ahead ? "bg-success text-on-success" : "bg-danger text-on-danger")}>{ahead ? t("Unggul", "Ahead") : t("Tertinggal", "Behind")} {Math.abs(view.gap).toFixed(2)} s</p>}
        </div>
        {view.lap < 0 && <p key={Math.min(3, COUNT.filter((c) => view.time >= c).length)} aria-hidden className="wide lettering anim-pop absolute inset-0 z-20 grid place-items-center text-display text-surface">{["", "3", "2", "1"][COUNT.filter((c) => view.time >= c).length]}</p>}
        {call && call !== "miss" && <p key={view.lap} aria-hidden className="wide lettering anim-ride-beep absolute inset-x-0 top-[34%] z-20 text-center text-xl text-coins">{t(...pushNames[call])}</p>}
      </div>
      <div className="on-hud gloss-blue grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border-2 border-hud p-3 text-on-hud sm:gap-x-5 short:min-h-0 short:grid-rows-[auto_auto_1fr] short:gap-2 short:p-2.5">
        <Speedometer speed={view.speed * open.top} top={open.top} className="w-26 sm:row-span-3 sm:w-38 short:row-span-1 short:w-22" />
        <div className="min-w-0">
          <ol aria-label={t("Dorongan tiap putaran", "The push of every lap")} className="flex gap-1.5">{laps.map((_, i) => { const c = calls[i] ?? (view.lap > i ? "none" : undefined); return <li key={i} className={clsx("grid h-7 min-w-0 grow place-items-center rounded-sm border-2 text-sm font-bold", c === "perfect" ? "border-surface bg-light-go text-hud" : c === "good" ? "border-surface bg-coins text-on-cta" : c ? "border-hud-line bg-hud text-on-hud-muted" : i === view.lap ? "border-surface bg-hud text-on-hud" : "border-hud-line bg-hud/40 text-on-hud-muted")}><span aria-hidden>{c === "perfect" ? "+9%" : c === "good" ? "+4,5%".replace(",", t(",", ".")) : c ? "0" : i + 1}</span><span className="sr-only">{t(`Putaran ${i + 1}`, `Lap ${i + 1}`)}{c && `: ${t(...pushNames[c])}`}</span></li>; })}</ol>
          <p role="status" className={clsx("mt-1 min-h-5 text-sm leading-5 font-semibold", call === "miss" ? "text-light-early" : "text-light-go")}>{call ? t(...pushNames[call]) : <span className="text-on-hud-muted">{over ? "" : t("Satu dorongan tiap putaran", "One push every lap")}</span>}</p>
        </div>
        <div aria-hidden className={clsx("relative col-span-2 h-9 shrink-0 overflow-hidden rounded-sm border-2 border-surface bg-hud sm:col-span-1 short:col-span-2 short:h-8", !racing && "opacity-50")}>
          {band(ZONE.good * (1 + easier), "bg-coins")}{band(ZONE.perfect * (1 + easier), "bg-light-go")}
          <div data-needle={needle.toFixed(3)} data-zone={zone.toFixed(3)} className="absolute inset-y-0 -ml-1 w-2 rounded-pill bg-surface shadow-[0_0_0_2px_var(--c-hud)]" style={{ left: `${needle * 100}%` }} />
        </div>
        <button ref={button} type="button" aria-disabled={!racing || pressed !== null} onPointerDown={push} onContextMenu={(e) => e.preventDefault()} onClick={(e) => { if (e.detail === 0) push(); }}
          className={clsx("wide col-span-2 h-16 w-full touch-none rounded-md border-3 border-surface text-lg transition select-none [-webkit-touch-callout:none] sm:col-span-1 short:col-span-2 short:h-full short:min-h-12", racing && pressed === null ? "bg-light-go text-hud active:translate-y-0.5" : "bg-hud-raised text-on-hud-muted")}>
          {over ? t("Finis", "Finish") : view.lap < 0 ? t("Bersiap", "Get ready") : pressed !== null ? t("Tunggu putaran berikutnya", "Wait for the next lap") : t("Dorong!", "Push!")}</button>
      </div>
      <p className="text-center text-sm text-muted short:hidden">{t("Tekan saat jarum ada di bagian hijau. Bisa pakai spasi.", "Press while the needle is on the green part. The space bar works too.")}</p>
    </div>
  );
}
