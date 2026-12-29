"use client";
import clsx from "clsx";
import { ChevronsLeft, ChevronsRight, Lock, Trophy, Wrench } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { BatteryIcon, FuelIcon, TireIcon, WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { Speedometer } from "@/components/ui/speedometer";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { climateNow } from "@/game/climate";
import { friendsNow } from "@/game/duel";
import { carStop, dayOf, tripOf, type Outcome, type OwnedCar } from "@/game/engine";
import { uid, useLang, type Text } from "@/game/i18n";
import { advice, bendAt, fieldOf, GAS_OFF, GAS_ON, holds, INNER, KMH, laneAt, markAt, ME, newRace, OUTER, OVAL, oval, ovalsFor, ovalsLeft, PIT, press, ringOf, step, topOf, zoneOf, type OpenOval, type Race, type Ring, type Wheel } from "@/game/oval";
import { announce, cheer, enterRace, leaveRace, play, revs, squeal } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { useFreeCars, useKind } from "./race-kind";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { turntables } from "./drift-cars";
import { createOval, type OvalScene } from "./oval-scene";
import { AdReport, SponsorRow } from "./sponsor-window";
import { Weather } from "./weather";
import { XpGain } from "./xp-gain";
import { useEnergy, useWorn } from "./energy";

const wheels: Record<Wheel, { name: Text; tone: string }> = { perfect: { name: ["Sempurna", "Perfect"], tone: "bg-success text-on-success" }, good: { name: ["Bagus", "Good"], tone: "bg-coins text-hud" }, slow: { name: ["Lambat", "Slow"], tone: "bg-danger text-on-danger" } };
const useTime = () => { const { lang } = useLang(), f = (n: number) => n.toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return { gap: (s: number) => `+${f(s)}`, lap: (ticks: number) => { const s = ticks / OVAL.hz, m = Math.floor(s / 60); return m ? `${m}:${s % 60 < 10 ? "0" : ""}${f(s % 60)}` : f(s); } }; };

/** The oval as a small map, with a dot for every car during a race. */
export function OvalMap({ id, className, race }: { id: string; className?: string; race?: Race }) {
  const x = ringOf(id), xs = x.line.map((p) => p.x), ys = x.line.map((p) => p.y / 2), a = Math.min(...xs) - 12, b = Math.min(...ys) - 12, w = Math.max(...xs) - a + 12, h = Math.max(...ys) - b + 12, d = `M${x.line.filter((_, i) => i % 4 === 0).map((p) => `${p.x.toFixed(1)} ${(p.y / 2).toFixed(1)}`).join("L")}Z`, n = x.line.length;
  return <svg aria-hidden viewBox={`${a} ${b} ${w} ${h}`} className={className} fill="none" strokeLinejoin="round"><path d={d} stroke="#08264a" strokeWidth="14" /><path d={d} stroke="#fff" strokeWidth="11" /><path d={d} stroke="#5a6472" strokeWidth="8" /><path d="M0 -6V6" stroke="#ffd23f" strokeWidth="3" />
    {race && [...race.cars.keys()].reverse().map((i) => { const c = race.cars[i], p = x.line[(((Math.round(c.s * 2) % n) + n) % n)], me = i === ME; return <circle key={i} cx={p.x - Math.sin(p.h) * c.off * 0.8} cy={(p.y + Math.cos(p.h) * c.off * 0.8) / 2} r={me ? 7 : 4.5} fill={me ? "#ffd23f" : "#ff7a5c"} stroke="#08264a" strokeWidth="2" />; })}</svg>;
}

/** S117. The four ovals, with your car on top. */
export function OvalTab({ onGo, onSponsors, children }: { onGo: (oval: string, car: string) => void; onSponsors: () => void; /** The row of the race crew. */ children: ReactNode }) {
  const { state, pending } = useGame(), { t } = useLang(), energy = useEnergy(), time = useTime(), now = useNow(1000), say = useStopText(), free = useFreeCars(), ev = !!useKind()?.ev, [mine, setMine] = useState(() => (nextCar(free, (c) => !carStop(state, c, now)) ?? free[0])?.id);
  const own = free.find((c) => c.id === mine) ?? free[0], stop = own ? carStop(state, own, now) : null, left = ovalsLeft(state, dayOf(now)), pals = friendsNow(state);
  return (
    <>
      <div className="mb-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide text-lg text-accent">{t("Delapan mobil, satu pit stop", "Eight cars, one pit stop")}</h3>
        <p className="text-sm">{t("Kamu start hampir paling belakang. Tahan gas di lurusan, lepas sebelum tikungan, dan pindah lajur untuk menyalip. Ikuti mobil lain dari dekat supaya tertarik lebih kencang. ","You start near the back. Hold the gas on the straights, let go before the bends, and change lanes to pass. Follow another car closely and its air pulls you along. ")}{ev ? t("Baterainya tidak cukup sampai finis, jadi masuk pit sekali untuk ganti ban dan mengecas.", "The battery does not last to the finish, so stop at the pits once for new tires and a charge.") : t("Bensinnya tidak cukup sampai finis, jadi masuk pit sekali untuk ganti ban dan isi bensin.", "The fuel does not last to the finish, so stop at the pits once for new tires and fuel.")}</p>
        <p role="status" data-left={left} className={clsx("mt-1 text-sm font-bold", !left && "text-warning")}>{left ? t(`Hari ini ${left} balapan oval lagi berhadiah koin.`, `${left} more oval ${left === 1 ? "race pays" : "races pay"} coins today.`) : t("Hadiah koin hari ini habis. XP dan juara tetap kamu dapat.", "No more coins today. XP and wins still count.")}</p></div>
      <div className="items-start gap-4 lg:grid lg:grid-cols-2"><div className="mb-3"><CarSelect value={own?.id} onChange={setMine} />
        <div className="mt-2 flex items-center gap-2"><span className="flex shrink-0 -space-x-3">{pals.slice(0, 7).map((p) => <Avatar key={p.id} look={p.avatar} crop="face" className="size-9 rounded-pill border-2 border-surface bg-sky" />)}</span><p className="min-w-0 text-sm text-muted">{pals.length >= OVAL.cars - 1 ? t("Lawannya teman-temanmu, tetangga dan kenalan dari kopdar.", "You race your friends, the neighbors and the people from the meets.") : t("Temanmu ikut balapan, sisanya pembalap kota. Kenalan baru dari kopdar juga akan ikut.", "Your friends race with you, and drivers from town fill the grid. New friends from the meets join in too.")}</p></div></div>{own && <CarCare car={own} onUse={setMine} />}</div>
      <SponsorRow car={own?.id} onUse={setMine} onOpen={onSponsors} />{children}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 short:grid-cols-2">{ovalsFor(ev).map((x) => { const low = state.level < x.level, best = state.oval.best[x.id], lap = state.oval.lap[x.id], name = t(...x.name); return (
        <li key={x.id} data-oval-card={x.id} className="flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card"><div className="relative h-32 short:h-24" style={{ background: `linear-gradient(${x.color[0]}, ${x.color[1]})` }}><OvalMap id={x.id} className={clsx("absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)]", low && "opacity-50 grayscale")} />{best && <span data-best={best} className={clsx("absolute top-2 left-2 flex items-center gap-1 rounded-pill px-2 text-sm leading-7 font-bold", best === 1 ? "bg-coins text-hud" : "bg-surface")}>{best === 1 && <Trophy aria-hidden className="size-4" />}{t(`Terbaik: ke-${best}`, `Best: P${best}`)}</span>}</div>
          <div className="flex grow items-center gap-2 p-3 short:p-2"><div className="min-w-0 grow text-sm leading-5"><h4 className="wide text-base leading-5">{name}</h4><p>{t(...x.note)}. {t(`${x.laps} putaran.`, `${x.laps} laps.`)}</p><p className="flex flex-wrap items-center gap-x-1.5">{t("Juara 1", "First place")} <Price amount={x.coins} currency="coins" className="text-sm" />{best !== 1 && <Price amount={x.gems} currency="credits" className="text-sm" />}</p>{lap && <p className="font-bold">{t(`Putaran tercepat ${time.lap(lap)} detik`, `Fastest lap ${time.lap(lap)} s`)}</p>}</div>
            {low ? <p className="flex shrink-0 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {x.level}</p> : <Button size="sm" disabled={!own || !!stop} loading={pending === `oval-${x.id}`} aria-label={`${t("Balapan di", "Race at")} ${name}`} onClick={() => onGo(x.id, own.id)}>{t("Balapan", "Race")}</Button>}</div></li>); })}</ul>
      {own && stop && <p className="mt-2 text-sm font-semibold text-warning">{say(stop, own)}</p>}
      <p className="mt-3 text-sm text-muted">{t(`Satu balapan memakai ${cat.FUEL.perRace} ${energy(own).word} dari mobilmu. Tenaga lawan disetarakan dengan mobilmu, jadi yang menentukan cara menyetir dan pit stop-mu.`, `A race uses ${cat.FUEL.perRace} ${energy(own).word} from your car. The others get about the same power as you, so your driving and your pit stop decide.`)}</p>
    </>
  );
}

const COUNT = [700, 1300, 1900, 2500];
const copy = (r: Race): Race => ({ ...r, cars: r.cars.map((c) => ({ ...c })) });
const Bar = ({ icon, name, share, low }: { icon: ReactNode; name: string; share: number; low: boolean }) => <div role="meter" aria-label={name} aria-valuenow={Math.round(share * 100)} aria-valuemin={0} aria-valuemax={100} className="flex min-w-0 grow items-center gap-1.5">{icon}<div className="h-3 min-w-0 grow overflow-hidden rounded-pill border border-surface bg-hud"><div className={clsx("h-full", low ? "bg-danger" : "bg-light-go")} style={{ width: `${share * 100}%` }} /></div></div>;

/** S118 and S119. The race with the stop at the pits. Everything pressed is written down, and the engine drives the race again from that. */
function OvalRun({ open, car, onDone }: { open: OpenOval; car: OwnedCar; onDone: (moves: number[]) => void }) {
  const { t } = useLang(), energy = useEnergy(), x: Ring = useMemo(() => ringOf(open.oval), [open.oval]), [field] = useState(() => fieldOf(open)), [fresh] = useState(() => newRace(x, field.map((f) => f.skill), open.seed)), canvas = useRef<HTMLCanvasElement>(null), pedal = useRef<HTMLButtonElement>(null), [climate] = useState(() => climateNow(Date.now()).climate.id);
  const live = useRef({ race: fresh, moves: [] as number[], held: false, /** The finger or the key on the pedal. Another finger on a lane button does not let go of it. */ by: null as number | "key" | null, go: false, scene: null as OvalScene | null }), [done8, setDone8] = useState(0), [ready, setReady] = useState(false), [count, setCount] = useState(0), [view, setView] = useState<Race>(() => copy(fresh)), [note, setNote] = useState<{ n: number; text: Text; bad?: boolean } | null>(null), done = useRef(onDone); useEffect(() => { done.current = onDone; });
  const top = topOf(open.power), laps = x.oval.laps;
  useEffect(() => { enterRace({ model: car.model, engine: Math.min(5, cat.tuned(car)) }); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let off = false; const el = canvas.current!, l = live.current, px = Math.min(2, window.devicePixelRatio || 1), size = Math.round(Math.min(320, Math.max(150, (el.clientWidth / 34) * 6.4 * 1.6 * px))), watch = new ResizeObserver(() => l.scene?.resize());
    turntables([car, ...field.map((f) => ({ model: f.car, paint: f.paint, rim: f.rim, fit: f.fit }))], size, () => off, (n) => !off && setDone8(n)).then((cars) => { if (off) return; l.scene = createOval(el, x, cars, [{ name: "", me: true }, ...field.map((f) => ({ name: f.name, me: false }))]); watch.observe(el); setReady(true); }).catch((e) => { if (!off) console.error(e); });
    return () => { off = true; watch.disconnect(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ready) return; const l = live.current, r = l.race, me = r.cars[ME], calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let last = performance.now(), wait = 0, said = 0, owed = 0, ended = 0, sent = false, id = 0, notes = 0, best = r.place, wide = 0, walls = 0, blocked = 0, lap = 0, wheel = 0, pit = 0, told = false, until = 0; const tell = (text: Text, bad = false) => { until = performance.now() + 1900; setNote({ n: ++notes, text, bad }); };
    const tick = () => {
      const now = performance.now(), dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      if (until && now > until) { until = 0; setNote(null); }
      if (said < 4) { wait += dt * 1000; if (wait >= COUNT[said]) { if (said < 3) announce((["one", "two", "three"] as const)[said]); else { play("green"); announce("go"); } said++; setCount(said); if (said === 4) { l.go = true; if (l.held) { l.moves.push(0, GAS_ON); press(x, open, r, ME, GAS_ON); } } } }
      else if (!r.over) {
        owed += dt; while (owed >= 1 / OVAL.hz && !r.over) { owed -= 1 / OVAL.hz; step(x, open, r); }
        if (r.walls > walls) { walls = r.walls; play("lose"); tell(["Kena dinding! Lepas gas lebih awal", "Into the wall! Let go earlier"], true); } else if (r.wide > wide) { wide = r.wide; tell(["Melebar! Lepas gas lebih awal", "Running wide! Let go earlier"], true); } else if (r.blocked > blocked) { blocked = r.blocked; tell(["Ada mobil di sampingmu", "There is a car beside you"], true); }
        if (me.laps > lap) { lap = me.laps; if (lap === laps - 1) { tell(["Putaran terakhir!", "Last lap!"]); cheer(); } }
        if (me.pit !== pit) { pit = me.pit; if (pit === 2) play("work"); if (pit === 3) { play("green"); tell(["Berangkat!", "Go, go, go!"]); best = 9; } } if (me.pit === 2 && me.wheels.length > wheel) { wheel = me.wheels.length; play(me.wheels[wheel - 1] === "perfect" ? "perfect" : me.wheels[wheel - 1] === "good" ? "coins" : "lose"); } if (!pit) wheel = 0;
        if (!me.pit && r.tick > 180 && r.place < best && best < 9) { play("coins"); tell([`Naik ke posisi ${r.place}!`, `Up to place ${r.place}!`]); } if (!me.pit) best = r.place;
        if (!told && !me.stops && (me.fuel < 0.36 || me.wear > 0.75)) { told = true; tell(["Saatnya masuk pit!", "Time for the pits!"]); }
      } else { ended ||= now; if (now - ended > 1300 && !sent) { sent = true; done.current(l.moves); return; } if (ended === now) cheer(); }
      squeal(r.over || me.pit ? 0 : Math.min(0.5, me.push * 1.2)); revs([said < 4 ? 0.15 + 0.38 * Math.max(0, Math.sin(now / 330)) ** 6 : me.pit === 2 ? 0.18 : Math.min(0.97, 0.22 + (0.72 * me.v) / top), me.gas ? 1 : 0.4, 0.5]);
      l.scene!.draw(r, { dt: said < 4 ? 0 : dt, calm }); setView(copy(r)); id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = (code: number) => { const l = live.current; if (!l.go || l.race.over) return; l.moves.push(l.race.tick, code); press(x, open, l.race, ME, code); };
  const gas = (on: boolean, by: number | "key" | null) => { const l = live.current; if (l.held === on || (!on && by !== null && by !== l.by)) return; l.held = on; l.by = on ? by : null; send(on ? GAS_ON : GAS_OFF); };
  const act = useRef({ gas, send }); useEffect(() => { act.current = { gas, send }; });
  useEffect(() => {
    const up = (e: Event) => { if (e instanceof globalThis.KeyboardEvent) { if (e.key === " " || e.key === "ArrowUp" || e.key === "Enter") act.current.gas(false, "key"); } else act.current.gas(false, e instanceof globalThis.PointerEvent ? e.pointerId : null); }, down = (e: globalThis.KeyboardEvent) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const code = e.key === "ArrowLeft" ? INNER : e.key === "ArrowRight" ? OUTER : e.key === "p" || e.key === "P" ? PIT : 0; if (code) { e.preventDefault(); act.current.send(code); } else if (e.key === "ArrowUp") { e.preventDefault(); act.current.gas(true, "key"); } };
    const on = ["pointerup", "pointercancel", "keyup", "blur"]; on.forEach((k) => window.addEventListener(k, up)); window.addEventListener("keydown", down); return () => { on.forEach((k) => window.removeEventListener(k, up)); window.removeEventListener("keydown", down); };
  }, []);
  useEffect(() => { if (ready) pedal.current?.focus({ preventScroll: true }); }, [ready]);
  const keys = (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) gas(true, "key"); };
  const me = view.cars[ME], go = count >= 4, boxed = me.pit === 2, say = advice(x, me), { bend } = bendAt(x, me.s), limit = holds(x, bend.r, laneAt(me.lane), me.wear), span = top * 1.1, pct = (n: number) => `${Math.min(100, (n / span) * 100)}%`, zone = zoneOf(open.crew), mark = markAt(me), lapNow = Math.min(laps, me.laps + 1), needs = !me.stops && (me.fuel < 0.36 || me.wear > 0.75), lane = clsx("flex h-13 min-w-0 items-center justify-center gap-1 rounded-md border-2 border-surface bg-hud-raised px-1 text-sm leading-4 font-bold text-on-hud select-none touch-manipulation active:translate-y-0.5 disabled:opacity-45 short:h-11");
  return (
    <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-4 lg:space-y-0 short:grid short:h-full short:grid-cols-[minmax(0,1fr)_minmax(14rem,32%)] short:gap-3 short:space-y-0">
      <div className="relative h-[clamp(12.5rem,calc(100dvh-31rem),34rem)] overflow-hidden rounded-lg border-3 border-hud bg-road select-none lg:h-[clamp(20rem,calc(100dvh-17rem),40rem)] short:h-full">
        <canvas ref={canvas} role="img" aria-label={t(`Sirkuit ${x.oval.name[0]}`, `The course ${x.oval.name[1]}`)} data-oval={!ready ? "loading" : view.over ? "over" : go ? "go" : "count"} data-tick={view.tick} data-hint={say} data-lap={lapNow} data-place={view.place} data-stage={me.pit} data-called={me.call ? "yes" : "no"} data-lane={me.lane} data-mark={mark.toFixed(3)} data-busy={me.busy} data-wheels={me.wheels.length} className="absolute inset-0 size-full" />
        <Weather climate={climate} race className="z-10" />
        <div className="on-hud pointer-events-none absolute inset-x-2 top-2 z-20 flex items-start justify-between gap-2 text-on-hud">
          <p className="rounded-md border-2 border-surface bg-hud/90 px-3 py-1 leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Posisi", "Place")}</span><span className="wide text-2xl tabular-nums">{view.place}</span><span className="wide text-base text-on-hud-muted">/{OVAL.cars}</span></p>
          <div className="w-28 rounded-md border-2 border-surface bg-hud/80 p-1 sm:w-40 short:w-28"><OvalMap id={x.oval.id} race={view} className="w-full" /></div>
          <p className="rounded-md border-2 border-surface bg-hud/90 px-3 py-1 text-right leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Putaran", "Lap")}</span><span className="wide text-2xl tabular-nums">{lapNow}</span><span className="wide text-base text-on-hud-muted">/{laps}</span></p></div>
        {!ready && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{t(`Mobil masuk ke garis start: ${done8} dari ${OVAL.cars}`, `Cars to the grid: ${done8} of ${OVAL.cars}`)}</p>}
        {ready && !go && <p key={count} aria-hidden className="anim-pop wide outlined absolute inset-0 z-20 grid place-items-center text-[5rem]">{count || ""}</p>}
        {me.draft && go && !view.over && !me.pit && <p className="wide pointer-events-none absolute bottom-3 left-3 z-20 rounded-pill bg-xp px-3 text-sm leading-7 text-hud">Slipstream!</p>}
        {note && !view.over && !boxed && <p key={note.n} role="status" className={clsx("anim-pop wide pointer-events-none absolute top-[34%] left-1/2 z-20 w-max max-w-[92%] -translate-x-1/2 rounded-pill border-2 border-surface px-4 py-1 text-center text-base shadow-pop", note.bad ? "bg-danger text-on-danger" : "bg-coins text-hud")}>{t(...note.text)}</p>}
        {boxed && <div data-box className="absolute inset-x-2 bottom-2 z-20 mx-auto max-w-md rounded-lg border-2 border-surface bg-hud/92 p-2.5 text-on-hud"><div className="flex items-center justify-between gap-2"><p className="wide text-base">Pit stop</p><p className="wide text-base tabular-nums">{(me.box / OVAL.hz).toFixed(1)} s</p></div>
          <ol className="mt-1.5 flex gap-1.5">{[0, 1, 2, 3].map((i) => { const w = me.wheels[i]; return <li key={i} className={clsx("flex min-w-0 grow basis-0 items-center justify-center gap-1 rounded-sm px-1 text-xs leading-6 font-bold sm:text-sm", w ? wheels[w].tone : i === me.wheels.length ? "bg-surface text-ink" : "bg-hud-raised text-on-hud-muted")}><TireIcon className="size-4 shrink-0 max-sm:hidden" /><span className="truncate">{w ? t(...wheels[w].name) : t(`Ban ${i + 1}`, `Tire ${i + 1}`)}</span></li>; })}</ol>
          <div aria-hidden className="relative mt-2 h-8 overflow-hidden rounded-sm border-2 border-surface bg-hud-raised"><div className="absolute inset-y-0 border-x-2 border-light-go bg-light-go/45" style={{ left: `${(0.5 - zone) * 100}%`, width: `${zone * 200}%` }} /><div className="absolute inset-y-0 bg-light-go" style={{ left: `${(0.5 - zone * 0.45) * 100}%`, width: `${zone * 90}%` }} />{me.wheels.length < 4 && !me.busy && <div className="absolute inset-y-0 w-2 -translate-x-1/2 rounded-sm bg-surface shadow-[0_0_0_3px_var(--c-hud)]" style={{ left: `${mark * 100}%` }} />}</div>
          <p className="mt-1 text-center text-sm font-semibold">{me.wheels.length >= 4 && !me.busy ? energy(car).electric ? t("Menunggu baterai penuh", "Waiting for the battery") : t("Menunggu bensin penuh", "Waiting for the fuel") : t("Tekan saat garis putih di zona hijau", "Press when the white line is in the green")}</p></div>}
      </div>
      <div className="on-hud gloss-blue grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border-2 border-hud p-3 text-on-hud lg:grid-rows-[auto_auto_auto_auto_1fr] lg:p-4 short:h-full short:grid-rows-[auto_auto_auto_1fr] short:gap-y-1.5 short:p-2">
        <Speedometer speed={me.v * KMH} top={top * KMH} className="w-20 lg:col-span-2 lg:mx-auto lg:w-36 short:col-span-1! short:mx-0! short:w-14!" />
        <div className="min-w-0 space-y-1.5 lg:col-span-2 short:col-span-1! short:space-y-0.5"><p aria-hidden className="flex items-baseline justify-end gap-1 lg:justify-center short:justify-end!"><span className="wide text-xl leading-none! tabular-nums short:text-base">{Math.round(me.v * KMH)}</span><span className="text-sm leading-none! font-semibold text-on-hud-muted">km/h</span></p>
          <div className="flex gap-3"><Bar icon={<TireIcon className="size-5 shrink-0" />} name={t("Sisa ban", "Tires left")} share={1 - me.wear} low={me.wear > 0.75} /><Bar icon={energy(car).electric ? <BatteryIcon className="size-5 shrink-0" /> : <FuelIcon className="size-5 shrink-0" />} name={t(`Sisa ${energy(car).word}`, `${energy(car).Word} left`)} share={me.fuel} low={me.fuel < 0.3} /></div></div>
        <div aria-hidden className="relative col-span-2 h-6 overflow-hidden rounded-sm border-2 border-surface bg-hud short:h-4"><div className="absolute inset-y-0 right-0 bg-danger/60" style={{ left: pct(limit) }} /><div className={clsx("absolute inset-y-0 border-x-2 border-light-go", say === "keep" ? "bg-light-go/80" : "bg-light-go/40")} style={{ left: pct(limit * 0.9), width: `${((limit * 0.1) / span) * 100}%` }} /><div className="absolute inset-y-0 w-2 -translate-x-1/2 rounded-sm bg-surface shadow-[0_0_0_3px_var(--c-hud)]" style={{ left: `clamp(4px, ${pct(me.v)}, calc(100% - 4px))` }} /></div>
        <div className="col-span-2 grid grid-cols-3 gap-2"><button type="button" data-lane-in disabled={!go || !!me.pit || me.lane === 0} onClick={() => send(INNER)} className={lane}><ChevronsLeft aria-hidden className="size-5 shrink-0" />{t("Dalam", "In")}</button>
          <button type="button" data-pit aria-pressed={me.call} disabled={!go || !!me.pit} onClick={() => send(PIT)} className={clsx(lane, me.call ? "bg-coins! text-hud!" : needs && "bg-danger! text-on-danger!")}><Wrench aria-hidden className="size-4 shrink-0" />{me.pit ? "Pit" : me.call ? t("Batal pit", "Cancel pit") : t("Masuk pit", "Pit stop")}</button>
          <button type="button" data-lane-out disabled={!go || !!me.pit || me.lane === OVAL.lanes - 1} onClick={() => send(OUTER)} className={lane}>{t("Luar", "Out")}<ChevronsRight aria-hidden className="size-5 shrink-0" /></button></div>
        <button ref={pedal} type="button" data-pedal disabled={view.over || !ready} onPointerDown={(e) => { e.preventDefault(); gas(true, e.pointerId); }} onContextMenu={(e) => e.preventDefault()} onKeyDown={keys} onKeyUp={(e) => e.key === " " && e.preventDefault()}
          className={clsx("wide col-span-2 h-16 w-full touch-none rounded-md border-3 border-surface text-lg select-none [-webkit-touch-callout:none] active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted lg:h-full lg:min-h-24 short:h-full short:min-h-12", !go || (me.pit && !boxed) ? "bg-hud-raised text-on-hud" : boxed ? "bg-coins text-hud" : say === "lift" ? "bg-danger text-on-danger" : say === "keep" ? "bg-coins text-hud" : "bg-light-go text-hud")}>
          {view.over ? t("Finis", "Finished") : !go ? t("Siap-siap", "Get ready") : boxed ? t("Kencangkan!", "Tighten!") : me.pit === 1 ? t("Masuk pit...", "Into the pits...") : me.pit === 3 ? t("Keluar pit...", "Out of the pits...") : say === "lift" ? t("Lepas gas!", "Let go!") : say === "keep" ? t("Jaga di hijau", "Keep it green") : t("Tahan gas!", "Hold the gas!")}</button>
      </div>
      <p className="text-center text-sm text-muted max-sm:hidden lg:col-span-2 short:hidden">{t("Papan ketik: spasi untuk gas, panah kiri dan kanan untuk lajur, P untuk pit.", "Keyboard: space for the gas, left and right arrow for the lanes, P for the pits.")}</p>
    </div>
  );
}

/** S120. All eight in order, your stop, and what it paid. */
function OvalResult({ out, onClose, onNext, onAgain, stuck }: { out: Outcome; onClose: () => void; onNext: () => void; onAgain: () => void; stuck: string | null }) {
  const { state, pending } = useGame(), { t } = useLang(), worn = useWorn(), time = useTime(), d = out.oval!, x = oval(d.oval), lap = ringOf(d.oval).lap, tones = ["bg-coins text-hud", "bg-line text-ink", "bg-[#d98b4a] text-hud"];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Hasil balapan oval", "Oval race result")} footer={<><Button variant="secondary" onClick={onNext}>{t("Pilih sirkuit", "Other ovals")}</Button><Button disabled={stuck !== null} loading={!!pending} onClick={onAgain}>{stuck || t("Balapan lagi", "Race again")}</Button></>}>
      <div className="grid gap-4 md:grid-cols-2 short:grid-cols-2">
        <div className="min-w-0"><div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: d.place < 3 ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><div><h3 role="status" data-final={d.place} className="wide flex items-center gap-2 text-xl">{!d.place && <Trophy aria-hidden className="size-7 text-coins-ink" />}{d.place ? t(`Finis ke-${d.place + 1}`, `Finished P${d.place + 1}`) : t("Juara 1!", "First place!")}</h3><p className="text-sm text-muted">{t(...x.name)}</p></div></div>
          {(out.reward?.coins || out.reward?.credits) ? <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} {!!out.reward.coins && <Price amount={out.reward.coins} currency="coins" />}{!!out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}{d.first && <span className="text-sm font-semibold">{t("Juara pertamamu di sini!", "Your first win here!")}</span>}</p> : <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{d.paid ? t("Enam besar mendapat koin. Coba lepas gas lebih awal di tikungan.", "The first six get coins. Try to let go earlier before the bends.") : t("Hadiah koin hari ini sudah habis. Besok ada lagi.", "The coins for today are gone. They return tomorrow.")}</p>}
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">{[[t("Waktumu", "Your time"), time.lap(d.time)], [t("Putaran tercepat", "Fastest lap"), d.best ? time.lap(d.best) : "-"], [t("Menyalip", "Cars passed"), `${d.passed}`], [t("Kena dinding", "Hit the wall"), `${d.walls}`]].map(([k, v]) => <div key={k} className="rounded-md bg-accent-soft px-3 py-2"><dt className="text-muted">{k}</dt><dd className="wide text-lg tabular-nums">{v}</dd></div>)}</dl>
          {d.record && <p className="mt-2 w-fit rounded-pill bg-success px-3 text-sm leading-6 font-bold text-on-success">{t("Putaran tercepatmu di sini!", "Your fastest lap here!")}</p>}
          <h4 className="mt-3 text-sm font-bold">Pit stop</h4>{d.stops ? <ul className="mt-1 flex flex-wrap gap-1.5">{d.wheels.map((w, i) => <li key={i} className={clsx("rounded-pill px-2 text-sm leading-6 font-semibold", wheels[w].tone)}>{t(`Ban ${i + 1}`, `Tire ${i + 1}`)}: {t(...wheels[w].name)}</li>)}</ul> : <p className="text-sm text-muted">{t("Kamu tidak masuk pit, jadi bensin atau baterainya habis di jalan. Tekan Masuk pit sebelum putaran terakhir.", "You did not stop, so you ran out of energy. Press Pit stop before the last lap.")}</p>}
          <XpGain out={out} won={!d.place} /><AdReport ads={out.ads} /></div>
        <div className="min-w-0"><ol aria-label={t("Urutan finis", "Finishing order")} className="space-y-1">{d.order.map(({ who, gap }, i) => { const f = d.field[who]; return <li key={who} className={clsx("flex items-center gap-2 rounded-md border-2 px-2 py-0.5", f ? "border-line" : "border-cta bg-warning-soft")}><span className={clsx("wide grid size-7 shrink-0 place-items-center rounded-pill text-sm", tones[i] ?? "bg-surface-sunken text-muted")}>{i + 1}</span><Avatar look={f?.look ?? state.avatar} crop="face" className="size-8 shrink-0 rounded-pill bg-sky" /><span className="min-w-0 grow leading-4.5"><b className="block truncate">{f?.name ?? t("Kamu", "You")}</b>{f && <span className="block truncate text-sm text-muted">{cat.carModel(f.car).name}</span>}</span>{f && <CarSprite small model={f.car} paint={f.paint} rim={f.rim} view="side" className="w-13! shrink-0 max-sm:hidden" />}<span className="shrink-0 text-sm font-semibold tabular-nums">{i ? (gap * 24 >= lap ? t(`+${Math.floor((gap * 24) / lap)} putaran`, `+${Math.floor((gap * 24) / lap)} ${gap * 24 >= lap * 2 ? "laps" : "lap"}`) : time.gap(gap)) : t("Juara", "Winner")}</span></li>; })}</ol>
          {out.strain && <p className="mt-2 flex items-center gap-2 rounded-md bg-warning-soft p-2 text-sm text-warning"><WrenchIcon className="size-7 shrink-0" />{t("Balapan ketat!", "A close race!")} {worn(out.strain)}</p>}</div></div>
    </GameWindow>
  );
}

/** Everything about oval races that is a window of its own. The tab starts it with `go`. */
export function useOval({ onClose, onTab }: { onClose: () => void; onTab: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), now = useNow(1000), say = useStopText(), [on, setOn] = useState<{ id: string; car: OwnedCar } | null>(null), [result, setResult] = useState<{ open: OpenOval; out: Outcome } | null>(null), open = on && state.oval.open?.id === on.id ? state.oval.open : null;
  const go = async (id: string, car: string) => { const own = state.cars.find((x) => x.id === car); if (!own) return; const run = { id: uid(), oval: id, car, seed: newSeed() % 2 ** 31 }; onTab(); if (await act("startOval", run, `oval-${id}`)) { setResult(null); setOn({ id: run.id, car: own }); } };
  const finish = async (was: OpenOval, moves: number[]) => { const out = await act("finishOval", { id: was.id, moves }); setOn(null); if (out?.oval) { setResult({ open: was, out }); play(out.oval.place ? (out.oval.place < 3 ? "win" : "lose") : "prize"); } };
  const own = result && state.cars.find((x) => x.id === result.open.car), stop = own ? carStop(state, own, now) : null;
  const window = on && open ? <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(...oval(open.oval).name)}><OvalRun key={on.id} open={open} car={on.car} onDone={(m) => finish(open, m)} /></GameWindow>
    : result ? <OvalResult out={result.out} stuck={own ? (stop ? say(stop, own) : null) : t("Mobilnya tidak ada", "That car is gone")} onClose={onClose} onNext={() => { onTab(); setResult(null); }} onAgain={() => go(result.open.oval, result.open.car)} /> : null;
  return { window, go };
}
