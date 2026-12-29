"use client";
import clsx from "clsx";
import { Lock, Star, Trophy } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { WrenchIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { Speedometer } from "@/components/ui/speedometer";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { climateNow } from "@/game/climate";
import { courseOf, DRIFT, driftLeft, driveOf, fieldOf, halfFor, newRun, paceOf, placeOf, starLines, step, track, tracks, zoneOf, type Grade, type OpenDrift, type Run } from "@/game/drift";
import { carPower, carStop, dayOf, tripOf, type Outcome, type OwnedCar } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { announce, cheer, enterRace, leaveRace, play, revs, squeal } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { CarCare, CarSelect, nextCar, useStopText } from "./car-care";
import { turntable, type Turntable } from "./drift-cars";
import { createScene, scaleFor, type Scene } from "./drift-scene";
import { drawCar } from "./photo";
import { AdReport, SponsorRow } from "./sponsor-window";
import { Weather } from "./weather";
import { XpGain } from "./xp-gain";
import { useEnergy } from "./energy";

const grades: Record<Grade, { name: [string, string]; tone: string }> = { perfect: { name: ["Sempurna!", "Perfect!"], tone: "bg-success text-on-success" }, good: { name: ["Bagus!", "Good!"], tone: "bg-coins text-hud" }, fair: { name: ["Lumayan", "Not bad"], tone: "bg-hud text-on-hud" }, miss: { name: ["Kurang miring", "Too straight"], tone: "bg-hud text-on-hud" }, spin: { name: ["Melintir!", "Spun out!"], tone: "bg-danger text-on-danger" } };
const driveNames = { rear: ["roda belakang", "rear-wheel drive"], front: ["roda depan", "front-wheel drive"], all: ["empat roda", "all-wheel drive"] } as const;

/** The course as a small map. */
export function TrackMap({ id, className }: { id: string; className?: string }) {
  const c = courseOf(id), xs = c.line.map((p) => p.x), ys = c.line.map((p) => p.y / 2), x = Math.min(...xs) - 9, y = Math.min(...ys) - 9, w = Math.max(...xs) - x + 9, h = Math.max(...ys) - y + 9, d = `M${c.line.filter((_, i) => i % 3 === 0).map((p) => `${p.x.toFixed(1)} ${(p.y / 2).toFixed(1)}`).join("L")}`, a = c.line[0], b = c.line.at(-1)!;
  return <svg aria-hidden viewBox={`${x} ${y} ${w} ${h}`} className={className} fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={d} stroke="#08264a" strokeWidth="11" transform="translate(0 1.5)" opacity=".5" /><path d={d} stroke="#08264a" strokeWidth="10" /><path d={d} stroke="#fff" strokeWidth="7.500" /><path d={d} stroke="#5a6472" strokeWidth="5" /><path d={d} stroke="#ffd23f" strokeWidth="1" strokeDasharray="4 4" /><circle cx={a.x} cy={a.y / 2} r="5" fill="#5ee24c" stroke="#08264a" strokeWidth="2" /><rect x={b.x - 4.500} y={b.y / 2 - 4.500} width="9" height="9" rx="1.500" fill="#e8402c" stroke="#08264a" strokeWidth="2" /></svg>;
}
export const Stars = ({ n, big }: { n: number; big?: boolean }) => { const { t } = useLang(); return <span role="img" data-stars={n} aria-label={t(`${n} dari 3 bintang`, `${n} of 3 stars`)} className="inline-flex gap-0.5">{[0, 1, 2].map((i) => <Star key={i} aria-hidden className={clsx(big ? "size-10" : "size-5", i < n ? "fill-coins text-coins-ink" : "fill-surface-sunken text-line-input")} strokeWidth={big ? 1.5 : 2} />)}</span>; };

/** S104. The five courses, with your car on top. */
export function DriftTab({ onGo, onSponsors }: { onGo: (track: string, car: string) => void; onSponsors: () => void }) {
  const { state, pending } = useGame(), { lang, t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), free = state.cars.filter((c) => !tripOf(state, c.id) && state.bet.open?.car !== c.id), [mine, setMine] = useState(() => (nextCar(free, (c) => !carStop(state, c, now)) ?? free[0])?.id);
  const own = free.find((c) => c.id === mine) ?? free[0], stop = own ? carStop(state, own, now) : null, left = driftLeft(state, dayOf(now)), drive = own && driveOf(own.model), num = (n: number) => n.toLocaleString(lang === "id" ? "id-ID" : "en-US");
  return (
    <>
      <div className="mb-3 rounded-md border-2 border-accent bg-accent-soft p-3"><h3 className="wide text-lg text-accent">{t("Meluncur menyamping, kumpulkan poin", "Slide sideways, score points")}</h3>
        <p className="text-sm">{t("Mobil berjalan sendiri, kamu hanya mengatur drift-nya. Tahan pedal sebelum tikungan supaya ekornya keluar, lalu lepas dan tahan lagi untuk menjaga jarum di zona hijau. Terlalu miring, mobilmu melintir.", "The car drives by itself, you only steer the slide. Hold the pedal before a corner to swing the tail out, then let go and hold again to keep the needle in the green zone. Lean too far and you spin out.")}</p>
        <p role="status" data-left={left} className={clsx("mt-1 text-sm font-bold", !left && "text-warning")}>{left ? t(`Hari ini ${left} balapan drift lagi berhadiah koin.`, `${left} more drift ${left === 1 ? "race pays" : "races pay"} coins today.`) : t("Hadiah koin hari ini habis. XP dan bintang tetap kamu dapat.", "No more coins today. XP and stars still count.")}</p></div>
      <div className="items-start gap-4 lg:grid lg:grid-cols-2"><div className="mb-3"><CarSelect value={own?.id} onChange={setMine} />{drive && <p className="mt-1 text-sm text-muted">{t(`Penggerak ${driveNames[drive][0]}: `, `This is ${driveNames[drive][1]}: `)}{drive === "rear" ? t("zona hijaunya lebih lebar, paling cocok untuk drift.", "a wider green zone, the best for drifting.") : drive === "front" ? t("zona hijaunya lebih sempit, jadi lebih sulit.", "a narrower green zone, so it is harder.") : t("zona hijaunya biasa.", "a normal green zone.")}</p>}</div>{own && <CarCare car={own} onUse={setMine} />}</div>
      <SponsorRow car={own?.id} onUse={setMine} onOpen={onSponsors} />
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 short:grid-cols-2">{tracks.map((x) => { const low = state.level < x.level, best = state.drift.best[x.id], stars = state.drift.stars[x.id] ?? 0, name = t(...x.name); return (
        <li key={x.id} data-track={x.id} className="flex flex-col overflow-hidden rounded-md border-2 border-line shadow-card"><div className="relative h-32 short:h-24" style={{ background: `linear-gradient(${x.color[0]}, ${x.color[1]})` }}><TrackMap id={x.id} className={clsx("absolute inset-y-1 right-2 h-[calc(100%-.5rem)] w-[70%]", low && "opacity-50 grayscale")} /><span className="absolute top-2 left-2 rounded-pill bg-surface px-1.5 py-0.5"><Stars n={stars} /></span></div>
          <div className="flex grow items-center gap-2 p-3 short:p-2"><div className="min-w-0 grow text-sm leading-5"><h4 className="wide text-base leading-5">{name}</h4><p>{t(...x.note)}</p><p className="flex flex-wrap items-center gap-x-1.5">{t("Juara 1", "First place")} <Price amount={x.coins} currency="coins" className="text-sm" /></p>{stars < 3 && <p className="flex flex-wrap items-center gap-x-1.5">{t("3 bintang", "3 stars")} <Price amount={x.gems} currency="credits" className="text-sm" /></p>}{best && <p className="font-bold">{t(`Rekormu ${num(best)}`, `Your record ${num(best)}`)}</p>}</div>
            {low ? <p className="flex shrink-0 items-center gap-1 text-sm font-semibold text-muted"><Lock aria-hidden className="size-4" />Level {x.level}</p> : <Button size="sm" disabled={!own || !!stop} loading={pending === `drift-${x.id}`} aria-label={`${t("Drift di", "Drift at")} ${name}`} onClick={() => onGo(x.id, own.id)}>Drift</Button>}</div></li>); })}</ul>
      {own && stop && <p className="mt-2 text-sm font-semibold text-warning">{say(stop, own)}</p>}
      <p className="mt-3 text-sm text-muted">{t(`Satu balapan drift memakai ${cat.FUEL.perRace} ${energy(own).word}. Tiga lawannya menjalani lintasan yang sama dengan aturan yang sama. Lawannya tokoh buatan.`, `A drift race uses ${cat.FUEL.perRace} ${energy(own).word}. The three others drive the same course by the same rules. They are made up.`)}</p>
    </>
  );
}

const COUNT = [700, 1300, 1900, 2500];   // one, two, three, go
/** S105. The run itself. It writes down when the pedal went down and up, and the engine drives it again from that. */
function DriftRun({ open, car, onDone }: { open: OpenDrift; car: OwnedCar; onDone: (moves: number[]) => void }) {
  const { lang, t } = useLang(), c = useMemo(() => courseOf(open.track), [open.track]), drive = driveOf(car.model), half = halfFor(c.track, drive), [field] = useState(() => fieldOf(open)), canvas = useRef<HTMLCanvasElement>(null), pedal = useRef<HTMLButtonElement>(null), [climate] = useState(() => climateNow(Date.now()).climate.id);
  const live = useRef({ run: newRun(), moves: [] as number[], held: false, go: false, scene: null as Scene | null }), [ready, setReady] = useState(false), [count, setCount] = useState(0), [view, setView] = useState<Run>(() => newRun()), [note, setNote] = useState<{ n: number; g: Grade; add: number; combo: number } | null>(null), done = useRef(onDone); useEffect(() => { done.current = onDone; });
  const top = cat.topAt(car.model, cat.tuned(car)), num = (n: number) => Math.round(n).toLocaleString(lang === "id" ? "id-ID" : "en-US");
  useEffect(() => { enterRace({ model: car.model, engine: Math.min(5, cat.tuned(car)) }); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let off = false; const el = canvas.current!, l = live.current, px = Math.min(2, window.devicePixelRatio || 1), size = Math.round(Math.min(384, scaleFor(el.clientWidth, el.clientHeight) * 6.4 * 2.15 * px));
    const watch = new ResizeObserver(() => l.scene?.resize()), none: Turntable = { shots: [document.createElement("canvas")], wide: 6.4, ground: 0.62, solid: true };
    // Some cars of the game stand beside the road, when there is a car park.
    const others = c.track.look !== "mall" ? Promise.resolve([]) : Promise.all(["toyota-veloz-2023", "fiat-500-1957", "bmw-m3-e30", "toyota-kijang-1992"].filter((id) => cat.allCars.some((x) => x.id === id)).map(async (id) => { const b = document.createElement("canvas"); b.width = 200; b.height = 175; await drawCar(b.getContext("2d")!, { car: { model: id, paint: cat.carModel(id).paint }, view: "front", flip: false, at: { x: 0, y: 0, w: 200, h: 175 } }); return b; })).catch(() => []);
    Promise.all([turntable(car, size, () => off).catch(() => none), others]).then(([x, parked]) => { if (off) return; l.scene = createScene(el, c, x, parked); watch.observe(el); setReady(true); }); return () => { off = true; watch.disconnect(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ready) return; const l = live.current, r = l.run, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, ride = { power: open.power, drive }; let last = performance.now(), wait = 0, said = 0, owed = 0, ended = 0, sent = false, id = 0, before = 0;
    const tick = () => {
      const now = performance.now(), dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      if (said < 4) { wait += dt * 1000; if (wait >= COUNT[said]) { if (said < 3) announce((["one", "two", "three"] as const)[said]); else { play("green"); announce("go"); } said++; setCount(said); if (said === 4) { l.go = true; r.down = l.held; if (l.held) l.moves.push(0); } } }
      else if (!r.over) { owed += dt; while (owed >= 1 / DRIFT.hz && !r.over) { owed -= 1 / DRIFT.hz; const had = r.grades.length, spins = r.spins; step(c, ride, r); if (r.spins > spins) play("lose"); if (r.grades.length > had) { const g = r.grades.at(-1)!; setNote({ n: had, g, add: r.points - before, combo: r.combo }); before = r.points; if (g === "perfect") play("perfect"); else if (g === "good") play("coins"); if (g === "perfect" && r.combo >= DRIFT.most) cheer(); } } }
      else { ended ||= now; if (now - ended > 1300 && !sent) { sent = true; done.current(l.moves); return; } if (ended === now) cheer(); }
      const slide = Math.abs(r.a) >= DRIFT.least || r.spun > 0; squeal(slide && !r.over ? Math.min(0.55, 0.15 + Math.abs(r.a) / 130) : 0); revs([said < 4 ? 0.15 + 0.38 * Math.max(0, Math.sin(now / 330)) ** 6 : r.over ? 0.3 : Math.min(0.96, 0.3 + (0.4 * r.v) / paceOf(open.power) + (slide ? 0.16 + Math.sin(now / 90) * 0.04 : 0)), l.held ? 1 : 0.5, 0.5]);
      l.scene!.draw(r, { dt: said < 4 ? 0 : dt, half, calm }); setView({ ...r }); id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const press = (on: boolean) => { /* Down at the green light counts from the first step on. */ const l = live.current; if (l.held === on) return; l.held = on; if (!l.go || l.run.over) return; l.run.down = on; l.moves.push(l.run.tick); };
  const lift = useRef(press); useEffect(() => { lift.current = press; });
  useEffect(() => { const up = (e: Event) => { if (!(e instanceof globalThis.KeyboardEvent) || e.key === " " || e.key === "Enter") lift.current(false); }, on = ["pointerup", "pointercancel", "keyup", "blur"]; on.forEach((x) => window.addEventListener(x, up)); return () => on.forEach((x) => window.removeEventListener(x, up)); }, []);
  useEffect(() => { if (ready) pedal.current?.focus({ preventScroll: true }); }, [ready]);
  const keys = (e: KeyboardEvent) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) press(true); };
  const place = placeOf(c, view, half), { corner, on } = zoneOf(c, view), tilt = corner ? Math.max(0, view.a * corner.dir) : 0, span = DRIFT.spin, go = count >= 4, lead = field.filter((f) => f.points > view.points), goal = lead.at(-1) ?? field[0], pct = (n: number) => `${Math.min(100, (n / span) * 100)}%`;
  return (
    <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-4 lg:space-y-0 short:grid short:h-full short:grid-cols-[minmax(0,1fr)_minmax(13.5rem,30%)] short:gap-3 short:space-y-0">
      <div className="relative select-none h-[clamp(12.5rem,calc(100dvh-31.5rem),34rem)] lg:h-[clamp(20rem,calc(100dvh-17rem),40rem)] overflow-hidden rounded-lg border-3 border-hud bg-road short:h-full">
        <canvas ref={canvas} role="img" aria-label={t(`Lintasan ${c.track.name[0]}`, `The course ${c.track.name[1]}`)} data-drift={!ready ? "loading" : view.over ? "over" : go ? "go" : "count"} data-tick={view.tick} data-angle={view.a.toFixed(1)} data-rate={view.w.toFixed(1)} data-corner={on ? view.corner : ""} data-dir={corner?.dir} data-aim={corner?.aim} data-half={half} data-in={corner && on && view.s < corner.to ? "yes" : "no"} className="absolute inset-0 size-full" />
        <Weather climate={climate} race className="z-10" />
        <div className="on-hud pointer-events-none absolute inset-x-2 top-2 z-20 flex items-start justify-between gap-2 text-on-hud">
          <p className="rounded-md border-2 border-surface bg-hud/90 px-3 py-1 leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Poin", "Points")}</span><span data-points={Math.round(view.points)} className="wide text-xl tabular-nums sm:text-2xl">{num(view.points)}</span> <span className={clsx("wide text-base", view.combo > 1 ? "text-coins" : "text-on-hud-muted")}>x{view.combo.toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: 1 })}</span></p>
          <p className="rounded-md border-2 border-surface bg-hud/90 px-3 py-1 text-right leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{lead.length ? t(`Kejar ${goal.who.name}`, `Catch ${goal.who.name}`) : t("Kamu memimpin!", "You lead!")}</span><span className={clsx("wide text-lg tabular-nums", !lead.length && "text-light-go")}>{num(goal.points)}</span></p></div>
        {!ready && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/80 text-lg text-on-hud">{t("Menyiapkan lintasan", "Preparing the course")}</p>}
        {ready && !go && <p key={count} aria-hidden className="anim-pop wide outlined absolute inset-0 z-20 grid place-items-center text-[5rem]">{count || ""}</p>}
        {note && !view.over && <p key={note.n} role="status" className={clsx("anim-pop wide pointer-events-none absolute top-[24%] left-1/2 z-20 -translate-x-1/2 rounded-pill border-2 border-surface px-4 py-1 text-center text-lg whitespace-nowrap shadow-pop", grades[note.g].tone, view.corner > note.n && view.s > c.corners[note.n].to + 16 && "opacity-0 transition-opacity")}>{t(...grades[note.g].name)}{note.add > 0 && <span className="ml-2">+{num(note.add)}</span>}</p>}
        <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-2 bg-hud/70"><div className="h-full bg-xp" style={{ width: `${(view.s / c.length) * 100}%` }} />{c.corners.map((k, i) => <span key={k.from} className={clsx("absolute top-1/2 size-2.5 -translate-1/2 rounded-pill border border-surface", view.grades[i] === undefined ? "bg-hud" : view.grades[i] === "perfect" ? "bg-light-go" : view.grades[i] === "good" ? "bg-coins" : "bg-danger")} style={{ left: `${((k.from + k.to) / 2 / c.length) * 100}%` }} />)}</div>
      </div>
      <div className="on-hud gloss-blue grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border-2 border-hud p-3 text-on-hud sm:gap-x-5 lg:grid-rows-[auto_auto_auto_1fr] lg:p-4 short:h-full short:grid-rows-[auto_auto_1fr] short:p-2.5">
        <Speedometer speed={view.v * 3.6} top={top} className="w-24 sm:row-span-2 sm:w-32 lg:col-span-2 lg:row-span-1 lg:mx-auto lg:w-44 short:col-span-1! short:row-span-1! short:mx-0 short:w-20" />
        <div className="flex min-w-0 items-center justify-between gap-2 lg:col-span-2 short:col-span-1! short:flex-col short:items-end short:gap-1"><p aria-hidden className="flex items-baseline gap-1 rounded-sm bg-hud px-2 py-1"><span className="wide inline-block w-[1.75em] text-right text-xl leading-none! tabular-nums">{Math.round(view.v * 3.6)}</span><span className="text-sm leading-none! font-semibold text-on-hud-muted">km/h</span></p>
          <p className="text-right text-sm leading-4.5"><span className="text-on-hud-muted">{t("Sudut", "Angle")}</span> <b className="wide text-lg tabular-nums">{Math.round(Math.abs(view.a))}°</b></p></div>
        <div className="col-span-2 min-w-0 sm:col-span-1 lg:col-span-2 short:col-span-2!"><div data-gauge aria-hidden className="relative h-8 overflow-hidden rounded-sm border-2 border-surface bg-hud"><div className="absolute inset-y-0 right-0 bg-danger/60" style={{ left: corner ? pct(corner.aim + half) : "100%" }} />
          {corner && <div className={clsx("absolute inset-y-0 border-x-3 border-light-go transition-colors", !on ? "bg-light-go/15" : place === "green" ? "bg-light-go/80" : "bg-light-go/40")} style={{ left: pct(corner.aim - half), width: `${((half * 2) / span) * 100}%` }} />}<div className="absolute inset-y-0 w-2 -translate-x-1/2 rounded-sm bg-surface shadow-[0_0_0_3px_var(--c-hud)]" style={{ left: `clamp(4px, ${pct(tilt)}, calc(100% - 4px))` }} /></div>
          <p aria-hidden className="mt-0.5 flex justify-between text-xs text-on-hud-muted short:hidden"><span>{t("lurus", "straight")}</span><span>{t("melintir", "spin")}</span></p></div>
        <button ref={pedal} type="button" data-pedal disabled={view.over || !ready} onPointerDown={(e) => { e.preventDefault(); press(true); }} onContextMenu={(e) => e.preventDefault()} onKeyDown={keys} onKeyUp={(e) => e.key === " " && e.preventDefault()}
          className={clsx("wide col-span-2 h-18 w-full lg:h-full lg:min-h-28 touch-none rounded-md border-3 border-surface text-lg select-none [-webkit-touch-callout:none] active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-full short:min-h-14", !go || !on ? "bg-hud-raised text-on-hud" : place === "high" || view.spun ? "bg-danger text-on-danger" : place === "green" ? "bg-coins text-hud" : "bg-light-go text-hud")}>
          {view.over ? t("Selesai", "Finished") : !go ? t("Siap-siap", "Get ready") : view.spun ? t("Melintir!", "Spinning!") : !on ? t("Lurus dulu", "Straight on") : place === "high" ? t("Lepas!", "Let go!") : place === "green" ? t("Jaga di hijau!", "Keep it green!") : t("Tahan!", "Hold!")}</button>
      </div>
      <p className="text-center text-sm text-muted lg:col-span-2 short:hidden">{t("Tahan untuk menambah miring, lepas untuk mengurangi. Bisa pakai spasi.", "Hold to lean more, let go to lean less. The space bar works too.")}</p>
    </div>
  );
}

/** S106. The four drivers in order, your corners, and what it paid. */
function DriftResult({ out, onClose, onNext, onAgain, stuck }: { out: Outcome; onClose: () => void; onNext: () => void; onAgain: () => void; stuck: string | null }) {
  const { state, pending } = useGame(), { lang, t } = useLang(), d = out.drift!, x = track(d.track), lines = starLines(x.id), num = (n: number) => n.toLocaleString(lang === "id" ? "id-ID" : "en-US"), list = [...d.field.slice(0, d.place), null, ...d.field.slice(d.place)], names = [t("Juara 1!", "First place!"), t("Juara 2", "Second place"), t("Juara 3", "Third place"), t("Peringkat 4", "Fourth place")], last = state.cars.length > 0;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Hasil drift", "Drift result")} footer={<><Button variant="secondary" onClick={onNext}>{t("Pilih lintasan", "Other courses")}</Button><Button disabled={!!stuck || !last} loading={!!pending} onClick={onAgain}>{stuck ?? t("Drift lagi", "Drift again")}</Button></>}>
      <div className="grid gap-4 md:grid-cols-2 short:grid-cols-2">
        <div className="min-w-0"><div className="flex items-center gap-3"><Avatar look={{ ...state.avatar, face: d.place < 3 ? "grin" : "calm" }} crop="face" className="size-18 shrink-0 rounded-pill bg-sky" /><div><h3 role="status" data-place={d.place} className="wide flex items-center gap-2 text-xl">{!d.place && <Trophy aria-hidden className="size-7 text-coins-ink" />}{names[d.place]}</h3><p className="text-sm text-muted">{t(...x.name)}</p></div></div>
          <div className="mt-3 rounded-md bg-accent-soft p-3 text-center"><p className="wide text-2xl tabular-nums" data-score={d.run.points}>{num(d.run.points)}</p><Stars n={d.stars} big />{d.record && <p className="mx-auto w-fit rounded-pill bg-success px-3 text-sm leading-6 font-bold text-on-success">{t("Rekor barumu!", "Your new record!")}</p>}{d.stars < 3 && <p className="mt-1 text-sm">{t(`Bintang berikutnya di ${num(lines[d.stars])} poin`, `The next star is at ${num(lines[d.stars])} points`)}</p>}</div>
          {(out.reward?.coins || out.reward?.credits) ? <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} {!!out.reward.coins && <Price amount={out.reward.coins} currency="coins" />}{!!out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}{d.first && <span className="text-sm font-semibold">{t("3 bintang pertama di sini!", "Your first 3 stars here!")}</span>}</p> : !d.paid && <p className="mt-3 rounded-md bg-warning-soft p-3 text-sm text-warning">{t("Hadiah koin hari ini sudah habis. Besok ada lagi.", "The coins for today are gone. They return tomorrow.")}</p>}
          <XpGain out={out} won={!d.place} /><AdReport ads={out.ads} /></div>
        <div className="min-w-0"><ol aria-label={t("Urutan juara", "Final order")} className="space-y-1.5">{list.map((f, i) => <li key={i} className={clsx("flex items-center gap-2 rounded-md border-2 px-2 py-1", f ? "border-line" : "border-cta bg-warning-soft")}><span className={clsx("wide grid size-7 shrink-0 place-items-center rounded-pill text-sm", ["bg-coins text-hud", "bg-line text-ink", "bg-[#d98b4a] text-hud", "bg-surface-sunken text-muted"][i])}>{i + 1}</span><Avatar look={f?.who.look ?? state.avatar} crop="face" className="size-9 shrink-0 rounded-pill bg-sky" /><span className="min-w-0 grow leading-4.5"><b className="block truncate">{f?.who.name ?? t("Kamu", "You")}</b><span className="block truncate text-sm text-muted">{f ? cat.carModel(f.car).name : t(`Terbaik ${num(d.run.longest | 0)} m sekali meluncur`, `Longest slide ${num(d.run.longest | 0)} m`)}</span></span>{f && <CarSprite small model={f.car} paint={f.paint} rim={f.rim} view="side" className="w-15! shrink-0 max-sm:hidden" />}<b className="shrink-0 tabular-nums">{num(f?.points ?? d.run.points)}</b></li>)}</ol>
          <h4 className="mt-3 text-sm font-bold">{t("Tikunganmu", "Your corners")}</h4><ol className="mt-1 flex flex-wrap gap-1.5">{d.run.grades.map((g, i) => <li key={i} title={t(...grades[g].name)} className={clsx("rounded-pill px-2 text-sm leading-6 font-semibold", grades[g].tone)}>{i + 1}. {t(...grades[g].name).replace("!", "")}</li>)}</ol>
          <p className="mt-2 text-sm text-muted">{t(`${d.run.clips} kerucut dalam didapat, ${d.run.spins} kali melintir.`, `${d.run.clips} inner cones caught, ${d.run.spins} ${d.run.spins === 1 ? "spin" : "spins"}.`)}</p>
          {out.strain && <p className="mt-2 flex items-center gap-2 rounded-md bg-warning-soft p-2 text-sm text-warning"><WrenchIcon className="size-7 shrink-0" />{t("Balapan ketat! Oli, busi, rem, dan saringan udara mobilmu ikut aus.", "A close race! It wore on the oil, plugs, brakes and air filter of your car.")}</p>}</div></div>
    </GameWindow>
  );
}

/** Everything about drifting that is a window of its own. The tab starts it with `go`. */
export function useDrift({ onClose, onTab }: { onClose: () => void; onTab: () => void }) {
  const { state, act } = useGame(), { t } = useLang(), now = useNow(1000), say = useStopText(), [on, setOn] = useState<{ open: OpenDrift; car: OwnedCar } | null>(null), [result, setResult] = useState<{ open: OpenDrift; out: Outcome } | null>(null), shut = (o: boolean) => { if (!o) onClose(); };
  const go = async (id: string, car: string) => { const own = state.cars.find((x) => x.id === car); if (!own) return; const run = { id: uid(), track: id, car, seed: newSeed() % 2 ** 31 }, power = carPower(own); onTab(); if (await act("startDrift", run, `drift-${id}`)) { setResult(null); setOn({ open: { ...run, power }, car: own }); } };
  const finish = async (open: OpenDrift, moves: number[]) => { const out = await act("finishDrift", { id: open.id, moves }); setOn(null); if (out?.drift) { setResult({ open, out }); play(out.drift.place ? (out.drift.place < 3 ? "win" : "lose") : "prize"); } };
  const own = result && state.cars.find((x) => x.id === result.open.car), stop = own ? carStop(state, own, now) : null;
  const window = on ? <GameWindow open onOpenChange={shut} size="xl" title={`Drift, ${t(...track(on.open.track).name)}`}><DriftRun key={on.open.id} open={on.open} car={on.car} onDone={(m) => finish(on.open, m)} /></GameWindow>
    : result ? <DriftResult out={result.out} stuck={own ? (stop ? say(stop, own) : null) : ""} onClose={onClose} onNext={() => { onTab(); setResult(null); }} onAgain={() => go(result.open.track, result.open.car)} /> : null;
  return { window, go };
}
