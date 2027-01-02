"use client";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, Check, Eye, Lock, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { coatOf, plateSpots } from "@/components/ui/car-layers";
import { filmOf, liftOf, neons } from "@/components/ui/car-look";
import { Price } from "@/components/ui/currency";
import { SchoolIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { liverySheet } from "@/components/ui/livery-paint";
import { plateSheet } from "@/components/ui/plate-art";
import * as cat from "@/game/catalog";
import { dayOf, TUTORIAL_DONE, type Outcome, type OwnedCar } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { lampLook } from "@/game/volt";
import { BRAKE, closed, costs, GAS, hasLicense, instructor, LEFT, legsOf, lesson, lessons, lessonsLeft, lessonsOf, lessonStars, license, licenses, middle, newRun, nextLesson, pointsOf, press, RIGHT, SCHOOL, step, type FaultId, type Lesson, type License, type LicenseId, type Pose, type Run } from "@/game/school";
import { announce, enterRace, leaveRace, play, revs, squeal } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { CarSelect } from "./car-care";
import { Stars } from "./drift-window";
import { picture } from "./race-street";

type Scene = Awaited<ReturnType<typeof import("../../../scripts/school/live.js")["createSchool"]>>;
const teacher = { name: "Pak Sabar", look: { ...cat.DEFAULT_LOOK, skin: "#d9995f", hair: "short", hairColor: "#aab4bd", face: "smile", beard: "mustache", glasses: "square", top: "batik", bottom: "black" } as cat.Look };
const says: Record<FaultId, Text> = { cone: ["Kerucut tersenggol", "Cone hit"], crash: ["Menabrak", "Crash"], red: ["Menerobos lampu merah", "Ran a red light"], nostop: ["Tidak berhenti di rambu", "Did not stop at the sign"], slow: ["Kurang kencang di garis kuning", "Too slow at the yellow line"], far: ["Berhenti terlalu jauh", "Stopped too far on"] };
const metal: Record<LicenseId, [string, string, string]> = { bronze: ["#f2c094", "#c9803f", "#5b2d0c"], silver: ["#f3f7fa", "#a9b8c6", "#26394c"], gold: ["#ffe98a", "#f0ae12", "#5a3a00"] };

/* ---------- the ground from above ---------- */
const boundsOf = (x: Lesson) => { const p = [...x.cones, ...x.steps.map((s) => s.at), ...x.solids.map((s) => s.at), ...legsOf(x).flatMap((l) => l.poses.filter((_, i) => i % 10 === 0).map((q) => [q.x, q.z] as const))], xs = p.map((q) => q[0]), zs = p.map((q) => q[1]), m = 3; return { x: Math.min(...xs) - m, z: Math.min(...zs) - m, w: Math.max(...xs) - Math.min(...xs) + 2 * m, h: Math.max(...zs) - Math.min(...zs) + 2 * m }; };
/** A plan of a lesson. */
function Plan({ x, className }: { x: Lesson; className?: string }) {
  const still = useMemo(() => { const legs = legsOf(x), line = (p: Pose[]) => `M${p.filter((_, i) => i % 3 === 0 || i === p.length - 1).map((q) => `${q.x.toFixed(2)} ${q.z.toFixed(2)}`).join("L")}`; return { view: boundsOf(x), ways: legs.map((l) => ({ back: l.back, d: line(l.poses) })), road: legs.map((l) => line(l.poses)).join("") }; }, [x]), { view } = still;
  return (
    <svg aria-hidden viewBox={`${view.x} ${view.z} ${view.w} ${view.h}`} preserveAspectRatio="xMidYMid meet" className={className}>
      {x.road && <path d={still.road} fill="none" stroke="#5d6773" strokeWidth={x.road} strokeLinecap="round" strokeLinejoin="round" />}
      {still.ways.map((l) => <path key={l.d} d={l.d} fill="none" stroke={l.back ? "#ff9a2e" : "#8fdcff"} strokeWidth={0.45} strokeDasharray={"1.2 0.7"} />)}
      {x.steps.map((s, i) => (<g key={i} transform={`translate(${s.at[0]} ${s.at[1]}) rotate(${s.h})`}>{s.kind === "box" ? <rect x={-s.l! / 2} y={-s.w / 2} width={s.l} height={s.w} fill="#3ddc6a44" stroke="#ffd23f" strokeWidth=".3" /> : <><rect x="-.2" y={-s.w / 2} width=".4" height={s.w} fill={s.kind === "gate" ? "#3ddc6a" : s.kind === "brake" ? "#ffc21a" : "#fff"} />{(s.kind === "stop" || s.kind === "light") && <circle cy={s.w / 2 + 0.9} r=".9" fill="#e8352b" stroke="#fff" strokeWidth=".2" />}</>}</g>))}
      {x.solids.map((s, i) => <rect key={i} x={-s.l / 2} y={-s.w / 2} width={s.l} height={s.w} rx={s.car === undefined ? 0.05 : 0.5} transform={`translate(${s.at[0]} ${s.at[1]}) rotate(${s.h ?? 0})`} fill={s.car === undefined ? "#e8352b" : ["#ffc21a", "#4fb4ff", "#e8443a", "#7cc84a"][s.car]} stroke="#26333f" strokeWidth=".12" />)}
      {x.cones.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={0.42} fill="#ff6a1a" stroke="#fff" strokeWidth={0.14} />)}
    </svg>
  );
}

/** The license itself, with the photo of the player. */
function LicenseCard({ of, got, className }: { of: License; got: boolean; className?: string }) {
  const { state } = useGame(), { t } = useLang(), [a, b, ink] = metal[of.id], done = lessonsOf(of.id).filter((l) => lessonStars(state, l.id)).length;
  return (
    <div data-license={of.id} data-got={got} className={clsx("relative w-full max-w-72 overflow-hidden rounded-lg border-3 border-surface p-2.5 shadow-pop", !got && "opacity-55 grayscale", className)} style={{ background: `linear-gradient(135deg, ${a}, ${b} 55%, ${a} 75%, ${b})`, color: ink }}>
      <p className="wide flex items-center justify-between gap-2 text-base leading-5"><span>{t(...of.name)}</span><SchoolIcon className="size-7 shrink-0" /></p>
      <div className="mt-1.5 flex items-center gap-2.5"><Avatar look={state.avatar} crop="face" className="size-14 shrink-0 rounded-md border-2 border-surface bg-sky" /><div className="min-w-0 text-sm leading-4.5"><b className="block truncate text-base">{state.name}</b>{t("Sekolah Mengemudi Gembul", "Gembul Driving School")}<span className="block font-semibold">{got ? t("Berlaku selamanya", "Valid forever") : t(`${done} dari ${lessonsOf(of.id).length} lulus`, `${done} of ${lessonsOf(of.id).length} passed`)}</span></div></div>
    </div>
  );
}

/** S135. The hall: three licenses with four lessons each. */
function Hall({ car, onCar, onGo }: { car: string; onCar: (id: string) => void; onGo: (id: string, demo?: boolean) => void }) {
  const { state } = useGame(), { t } = useLang(), left = lessonsLeft(state, dayOf(useNow(5000))), next = nextLesson(state), all = lessons.reduce((n, l) => n + lessonStars(state, l.id), 0);
  return (
    <>
      <div className="flex items-center gap-3 rounded-md border-2 border-accent bg-accent-soft p-3"><Avatar look={teacher.look} crop="face" className="size-16 shrink-0 rounded-pill border-2 border-surface bg-sky max-sm:size-12" /><div className="min-w-0"><h3 className="wide text-lg text-accent">{teacher.name}</h3>
        <p className="text-sm">{next ? t("“Santai saja, tidak ada yang langsung bisa. Pilih satu pelajaran, atau lihat dulu contohnya.”", "“Take it easy, nobody gets it right at once. Pick a lesson, or watch me do it first.”") : t("“Semua bintang sudah kamu ambil. Sekarang kamu yang pantas mengajar.”", "“You have every star there is. You should be the one who teaches now.”")}</p>
        <p data-stars-all={all} className="mt-1 text-sm font-bold">{t(`${all} dari ${lessons.length * 3} bintang.`, `${all} of ${lessons.length * 3} stars.`)} {left ? t(`Hari ini ${left} latihan ulang lagi dibayar koin.`, `${left} more ${left === 1 ? "repeat pays" : "repeats pay"} coins today.`) : t("Koin latihan ulang hari ini habis.", "No more coins for repeats today.")}</p></div></div>
      <div className="mt-3 max-w-md"><CarSelect value={car} onChange={onCar} /><p className="mt-1 text-sm text-muted">{t("Belajar tidak memakai bensin, dan mobilmu tidak rusak.", "Lessons use no fuel and do no harm to your car.")}</p></div>
      {licenses.map((of) => { const shut = closed(state, of.id), got = hasLicense(state, of.id); return (
        <section key={of.id} aria-label={t(...of.name)} className="mt-4">
          <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2"><LicenseCard of={of} got={got} /><div className="min-w-48 flex-1 text-sm">{shut ? <p className="flex items-center gap-1.5 font-bold"><Lock aria-hidden className="size-4 shrink-0" />{"level" in shut ? t(`Terbuka di level ${shut.level}`, `Opens at level ${shut.level}`) : t(`Dapatkan ${shut.needs.name[0]} dulu`, `Earn the ${shut.needs.name[1]} first`)}</p> : got ? <p className="flex items-center gap-1.5 font-bold text-success"><Check aria-hidden className="size-5" strokeWidth={3} />{t("Sudah kamu miliki", "It is yours")}</p> : <p>{t("Luluskan keempat pelajarannya untuk mendapat SIM ini.", "Pass all four lessons to earn this license.")}</p>}
            {!got && <p className="mt-1 flex flex-wrap items-center gap-x-3">{t("Hadiah", "Reward")} <Price amount={of.coins} currency="coins" /><Price amount={of.credits} currency="credits" /></p>}<p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-muted">{t("Setiap bintang baru", "Every new star")} <Price amount={of.star} currency="coins" /></p></div></div>
          <ul className="grid grid-cols-1 gap-3 min-[26rem]:grid-cols-2 lg:grid-cols-4 short:grid-cols-4">{lessonsOf(of.id).map((l) => { const stars = lessonStars(state, l.id), best = state.school.best[l.id]; return (
            <li key={l.id} data-lesson={l.id} className={clsx("flex flex-col overflow-hidden rounded-md border-2 shadow-card", next?.id === l.id ? "border-accent" : "border-line")}>
              <div className="relative h-24 bg-[#7d8894]"><Plan x={l} className={clsx("absolute inset-1 h-[calc(100%-.5rem)] w-[calc(100%-.5rem)]", shut && "opacity-45 grayscale")} />{best !== undefined && <span className="absolute top-1 left-1 rounded-pill bg-hud px-2 text-xs leading-5 font-bold text-on-hud">{best}</span>}</div>
              <div className="flex grow flex-col p-2"><h4 className="leading-5 font-bold">{t(...l.name)}</h4><p className="mt-0.5 mb-1.5 grow text-sm leading-4.5 text-muted">{t(...l.goal)}</p><Stars n={stars} />
                <div className="mt-1.5 flex gap-1.5"><Button size="sm" variant={stars === 3 ? "secondary" : "primary"} className="grow" disabled={!!shut} onClick={() => onGo(l.id)} aria-label={t(`Mulai ${l.name[0]}`, `Start ${l.name[1]}`)}>{shut ? <Lock aria-hidden className="size-4" /> : stars ? t("Ulangi", "Again") : t("Mulai", "Start")}</Button><Button size="sm" variant="secondary" disabled={!!shut} onClick={() => onGo(l.id, true)} aria-label={t(`Lihat contoh ${l.name[0]}`, `Watch ${l.name[1]}`)}>{t("Contoh", "Watch")}</Button></div></div></li>); })}</ul>
        </section>); })}
    </>
  );
}

export const dress = async (c: OwnedCar) => { const f = c.fit ?? {}, coat = coatOf(f), [skin, plate] = await Promise.all([coat ? liverySheet(c.model, coat, 1).catch(() => null) : null, f.plate && f.plate !== "standard" ? plateSheet(f.plate).catch(() => null) : null]); return { look: { model: c.model, paint: c.paint, rim: c.rim, body: f.body, lights: f.lights, tires: f.tires, lift: liftOf(f.suspension), film: filmOf(f.glass), neon: neons[f.lights ?? ""], ...lampLook(c.lamps) }, skin, plate, spots: plateSpots(c.model) }; };
/** What to do now, in a few words. */
function order(x: Lesson, r: Run): Text {
  const s = x.steps[Math.min(r.step, x.steps.length - 1)];
  if (s.kind === "gate") return ["Lewati garis hijau", "Drive over the green line"];
  if (s.kind === "stop") return r.clear ? ["Bagus. Jalan lagi!", "Good. Drive on!"] : ["Berhenti sebelum garis putih", "Stop before the white line"];
  if (s.kind === "light") return r.clear ? ["Hijau! Jalan lagi", "Green! Drive on"] : r.still ? ["Tunggu lampu hijau...", "Wait for green..."] : ["Merah! Berhenti sebelum garis", "Red! Stop before the line"];
  if (s.kind === "brake") return r.braking ? ["REM SEKARANG!", "BRAKE NOW!"] : ["Lebih dari 40 km/jam di garis kuning", "Over 40 km/h at the yellow line"];
  return r.still ? ["Tahan, jangan bergerak...", "Hold it, do not move..."] : ["Berhenti di dalam kotak", "Stop inside the box"];
}

/** S136. The lesson itself. Every change of the keys is written down, and the engine of the game drives the lesson again from that. */
function Drive({ x, car, demo, guide, onDone, onFail, onTry, onSwap }: { x: Lesson; car: OwnedCar; demo: boolean; guide: boolean; onDone: (moves: number[]) => void; onFail: (r: Run) => void; onTry: () => void; onSwap: (demo: boolean) => void }) {
  const { t } = useLang(), name = cat.carModel(car.model).name, canvas = useRef<HTMLCanvasElement>(null), plain = useRef<HTMLCanvasElement>(null), [fresh] = useState(() => newRun(x)), live = useRef({ run: fresh, moves: [] as number[], owed: 0, from: 0, on: false, over: 0, scene: null as Scene | null, soft: null as (() => void) | null, teach: demo ? instructor(x) : null, above: !!x.above }), held = useRef(new Map<number | string, number>());
  const [ready, setReady] = useState<"" | "3d" | "soft">(""), [view, setView] = useState<Run>(() => ({ ...fresh })), [above, setAbove] = useState(!!x.above), [note, setNote] = useState<{ n: number; text: Text; cost: number } | null>(null), acts = useRef({ onDone, onFail, onTry }), learner = t("BELAJAR", "LEARNER"), school = t("SEKOLAH MENGEMUDI", "DRIVING SCHOOL");
  useEffect(() => { acts.current = { onDone, onFail, onTry }; });
  useEffect(() => { enterRace({ model: car.model, engine: Math.min(5, cat.tuned(car)) }, undefined, true); return leaveRace; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let off = false; const l = live.current, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [look] = await Promise.all([dress(car).catch(() => ({ look: { model: car.model, paint: car.paint, lift: 0 } })), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off) return;
      const o = { lesson: x, poses: legsOf(x).flatMap((g) => g.poses.map((p) => ({ ...p, back: g.back }))), picture: picture("home-back").slice(4, -1), school, learner, guide, car: look, calm };
      // Without the graphics card the same ground is painted by hand, also when the card gives up in the middle of a lesson.
      const soft = async () => { const [{ createSoft }, { makeShell }] = await Promise.all([import("../../../scripts/school/soft.js"), import("../../../scripts/cars/shell.js")]), scene = await createSoft(plain.current!, { ...o, makeShell, folder: `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/` }); if (off) return scene.dispose(); l.scene?.dispose(); l.scene = scene; setReady("soft"); }; l.soft = () => { l.soft = null; soft().catch(console.warn); };
      try { const { createSchool } = await import("../../../scripts/school/live.js"); if (off) return; const scene = await createSchool(canvas.current!, o); if (off) return scene.dispose(); l.scene = scene; setReady("3d"); } catch (e) { if (off) return; console.warn(e); l.soft(); }
    })();
    return () => { off = true; l.scene?.dispose(); l.scene = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /** Drives up to this moment, so a key counts at its own time and not at that of the next picture. The clock starts with the first key. */
  const advance = (now: number) => { const l = live.current; if (!l.on) { l.from = now; return; } l.owed += Math.min(0.25, Math.max(0, (now - l.from) / 1000)); l.from = now; while (l.owed >= 1 / SCHOOL.hz) { l.owed -= 1 / SCHOOL.hz; if (l.teach && !l.run.over) { const k = l.teach(l.run); if (k !== l.run.keys) press(l.run, k); } step(x, l.run); } };
  const keys = () => { const l = live.current, k = [...held.current.values()].reduce((a, b) => a | b, 0); if (l.teach || l.run.over || k === l.run.keys || !ready) return; advance(performance.now()); l.on = true; if (l.run.over) return; press(l.run, k); l.moves.push(l.run.tick, k); };
  const sync = useRef(keys); useEffect(() => { sync.current = keys; });
  const again = () => { const l = live.current; l.run = newRun(x); l.moves = []; l.owed = 0; l.on = !!l.teach; l.over = 0; if (l.teach) l.teach = instructor(x); held.current.clear(); l.scene?.home(); setNote(null); setView({ ...l.run }); };
  const flip = () => { live.current.above = !live.current.above; setAbove(live.current.above); };
  const tools = useRef({ again, flip }); useEffect(() => { tools.current = { again, flip }; });
  useEffect(() => {
    if (!ready) return; const l = live.current; let id = 0, sent = false, count = 0, stage = 0, said = 0, old = l.run; l.from = performance.now(); l.on = !!l.teach;
    const tick = () => {
      const now = performance.now(); advance(now); const r = l.run, m = middle(r), fast = Math.abs(r.v); if (r !== old) { old = r; count = stage = 0; sent = false; }
      if (r.faults.length > count) { count = r.faults.length; const f = r.faults[count - 1]; said = now; setNote({ n: now, text: says[f.id], cost: costs[f.id] }); play(f.id === "cone" ? "pop" : f.id === "crash" ? "boom" : "no"); } else if (r.step > stage && !r.over) play(x.steps[r.step - 1].kind === "gate" ? "tap" : "shift"); stage = r.step;
      if (said && now - said > 1500) { said = 0; setNote(null); }
      if (r.over && !l.over) { l.over = now; held.current.clear(); play(r.over === "done" ? "perfect" : "lose"); }
      revs([Math.min(0.9, 0.14 + (fast / SCHOOL.top) * 0.62), r.keys & GAS && !r.over ? 0.8 : 0.25, 0.5]); squeal(r.keys & BRAKE && !r.rev && fast > 3.5 && !r.over ? 0.3 : 0);
      if (l.scene?.lost) l.soft?.();
      l.scene?.draw({ now, x: m.x, z: m.z, h: r.h, v: l.on && !r.over ? r.v : 0, steer: r.steer, step: r.step, clear: r.clear, down: r.down, above: l.above, over: r.over === "done" ? (now - l.over) / 1000 : 0 }); setView({ ...r });
      if (l.over && !sent && now - l.over > (r.over === "done" ? 1700 : 1100)) { sent = true; if (l.teach) acts.current.onTry(); else if (r.over === "done") acts.current.onDone(l.moves); else acts.current.onFail(r); }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const of = (e: KeyboardEvent) => ({ arrowup: GAS, w: GAS, arrowdown: BRAKE, s: BRAKE, arrowleft: LEFT, a: LEFT, arrowright: RIGHT, d: RIGHT })[e.key.toLowerCase()];
    const down = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = of(e); if (k) { e.preventDefault(); if (!e.repeat) { held.current.set(e.key.toLowerCase(), k); sync.current(); } } else if (!e.repeat && e.key.toLowerCase() === "v") tools.current.flip(); else if (!e.repeat && e.key.toLowerCase() === "r") tools.current.again(); };
    // Only the finger or key that was lifted lets go, so one thumb can steer while the other brakes.
    const up = (e: KeyboardEvent) => { if (held.current.delete(e.key.toLowerCase())) sync.current(); }, lift = (e: PointerEvent) => { if (held.current.delete(e.pointerId)) sync.current(); }, none = () => { held.current.clear(); sync.current(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("pointerup", lift); window.addEventListener("pointercancel", lift); window.addEventListener("blur", none);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("pointerup", lift); window.removeEventListener("pointercancel", lift); window.removeEventListener("blur", none); };
  }, []);
  const points = pointsOf(x, view), secs = view.tick / SCHOOL.hz, kmh = Math.round(Math.abs(view.v) * SCHOOL.kmh), still = Math.abs(view.v) < 0.12, back = view.rev || (still && !(view.keys & BRAKE)), text = order(x, view), urgent = view.braking || (x.steps[view.step]?.kind === "light" && !view.clear);
  const pedal = (k: number, id: string, label: string, look: string, body: ReactNode) => (
    <button type="button" data-key={id} aria-label={label} aria-pressed={!!(view.keys & k)} disabled={!ready || demo || !!view.over} onPointerDown={(e) => { if (e.button) return; e.preventDefault(); held.current.set(e.pointerId, k); keys(); }} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) { held.current.set(e.key.toLowerCase(), k); keys(); } }} onClick={(e) => e.preventDefault()}
      className={clsx("wide grid h-18 min-w-0 touch-none place-items-center rounded-md border-3 border-surface text-base leading-5 sm:text-lg select-none [-webkit-touch-callout:none] disabled:opacity-60 short:h-auto short:min-h-14 short:grow", look, view.keys & k && "translate-y-0.5 brightness-110 ring-3 ring-surface")}>{body}</button>);
  return (
    <div className="grid grid-cols-2 gap-3 short:h-full short:grid-cols-[6.5rem_minmax(0,1fr)_6.5rem] short:gap-2">
      <div className="relative col-span-2 h-[clamp(15rem,calc(100dvh-21rem),40rem)] overflow-hidden sm:h-[clamp(14rem,calc(100dvh-26rem),40rem)] rounded-lg border-3 border-hud bg-sky select-none short:col-span-1 short:col-start-2 short:row-start-1 short:h-full!">
        <canvas ref={canvas} role="img" aria-label={t(`${name} di lapangan latihan: ${x.name[0]}`, `${name} on the training ground: ${x.name[1]}`)} data-school={!ready ? "loading" : view.over || (demo ? "demo" : view.tick ? "drive" : "wait")} data-show={ready} data-view={above ? "above" : "back"} data-tick={view.tick} data-step={view.step} data-points={points} data-pose={`${view.x.toFixed(2)} ${view.z.toFixed(2)} ${view.h.toFixed(3)} ${view.v.toFixed(2)} ${view.steer.toFixed(3)}`} className={clsx("absolute inset-0 size-full", ready === "soft" && "hidden")} />
        <canvas ref={plain} role="img" aria-label={t(`${name} di lapangan latihan: ${x.name[0]}`, `${name} on the training ground: ${x.name[1]}`)} data-soft className={clsx("absolute inset-0 size-full", ready !== "soft" && "hidden")} />
        {!ready && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{t("Menata kerucut...", "Putting out the cones...")}</p>}
        <div className="on-hud pointer-events-none absolute inset-x-2 top-2 z-10 flex items-start gap-2 text-on-hud">
          <p className={clsx("flex min-w-0 grow items-center gap-2 rounded-md border-2 border-surface px-2 py-1.5", urgent ? "bg-danger text-on-danger" : view.clear || view.still ? "bg-light-go text-hud" : "bg-hud/90")}><Avatar look={teacher.look} crop="face" className="size-9 shrink-0 rounded-pill border-2 border-surface bg-sky short:size-7" /><span role="status" data-order className="wide min-w-0 leading-5 short:text-sm">{demo ? t("Lihat caranya: ", "Watch how: ") : ""}{t(...text)}</span></p>
          <p className="shrink-0 rounded-md border-2 border-surface bg-hud/90 px-2.5 py-1 text-right leading-none"><span className="block text-xs font-semibold text-on-hud-muted">{t("Nilai", "Score")}</span><span className={clsx("wide text-xl tabular-nums", points >= SCHOOL.stars[2] ? "text-light-go" : points >= SCHOOL.stars[1] ? "text-coins" : "text-light-early")}>{points}</span></p></div>
        <div className="on-hud pointer-events-none absolute bottom-2 left-2 z-10 flex gap-1.5 text-on-hud"><p className="rounded-md border-2 border-surface bg-hud/90 px-2.5 py-1 leading-none"><span className="wide text-xl tabular-nums">{kmh}</span> <span className="text-xs font-semibold text-on-hud-muted">km/{t("jam", "h")}</span></p><p className="rounded-md border-2 border-surface bg-hud/90 px-2.5 py-1 leading-none"><span className={clsx("wide text-xl tabular-nums", secs > x.par && "text-light-early")}>{Math.floor(secs)}</span> <span className="text-xs font-semibold text-on-hud-muted">/ {x.par} {t("dtk", "s")}</span></p></div>
        {!!ready && <button type="button" onClick={again} aria-label={t("Ulang dari awal", "Start over")} className="gloss-cta absolute right-15 bottom-2 z-10 hidden size-11 place-items-center rounded-pill text-on-cta hover:brightness-108 short:grid"><RotateCcw aria-hidden className="size-6" strokeWidth={2.5} /></button>}
        {!!ready && <button type="button" onClick={flip} aria-label={above ? t("Lihat dari belakang mobil", "Look from behind the car") : t("Lihat dari atas", "Look from above")} title={t("Ganti kamera (V)", "Change the camera (V)")} className="gloss-cta absolute right-2 bottom-2 z-10 grid size-11 place-items-center rounded-pill text-on-cta hover:brightness-108"><Eye aria-hidden className="size-6" strokeWidth={2.5} /></button>}
        {note && !view.over && <p key={note.n} role="status" data-fault className="anim-pop wide pointer-events-none absolute top-17 left-1/2 z-20 w-max max-w-[92%] -translate-x-1/2 rounded-pill border-2 border-surface bg-danger px-4 py-1 text-center text-on-danger shadow-pop">{t(...note.text)} −{note.cost}</p>}
        {ready && !view.tick && !demo && <p className="pointer-events-none absolute inset-x-3 top-19 z-10 mx-auto max-w-sm rounded-md border-2 border-surface bg-hud/90 px-3 py-2 text-center text-sm font-semibold text-on-hud">{t(...x.tip)}<span className="mt-1 block text-on-hud-muted">{t("Waktunya mulai saat kamu menekan tombol.", "The clock starts when you press a button.")}</span></p>}
        {view.over && <p className="anim-pop wide outlined pointer-events-none absolute inset-x-2 top-18 z-20 text-center text-[2.4rem]! leading-10!">{demo ? t("Sekarang giliranmu!", "Now it is your turn!") : view.over === "done" ? t("Selesai!", "Done!") : t("Belum lulus", "Not passed")}</p>}
      </div>
      <div className="flex gap-2 *:flex-1 short:col-start-1 short:row-start-1 short:flex-col">{pedal(LEFT, "left", t("Belok kiri", "Steer left"), "gloss-blue text-on-hud", <ArrowLeft className="size-9" strokeWidth={3.5} />)}{pedal(RIGHT, "right", t("Belok kanan", "Steer right"), "gloss-blue text-on-hud", <ArrowRight className="size-9" strokeWidth={3.5} />)}</div>
      <div className="flex gap-2 *:flex-1 short:col-start-3 short:row-start-1 short:flex-col">{pedal(BRAKE, "brake", back ? t("Mundur", "Reverse") : t("Rem", "Brake"), back ? "bg-coins text-hud" : "bg-danger text-on-danger", back ? t("Mundur", "Reverse") : t("Rem", "Brake"))}{pedal(GAS, "gas", t("Gas", "Gas"), "bg-light-go text-hud", t("Gas", "Gas"))}</div>
      <div className={clsx("col-span-2 flex flex-wrap items-center gap-2 short:z-10 short:col-span-1 short:col-start-2 short:row-start-1 short:mx-auto short:mb-2 short:self-end", !!view.tick && !demo && "short:hidden")}><Button size="sm" variant="secondary" className="short:hidden" disabled={!ready} onClick={again}><RotateCcw aria-hidden className="size-4" />{t("Ulang dari awal", "Start over")}</Button><Button size="sm" variant="secondary" disabled={!ready} onClick={() => onSwap(!demo)}>{demo ? t("Coba sendiri", "Try it yourself") : t("Lihat contoh", "Watch first")}</Button><p className="min-w-0 grow text-right text-sm text-muted max-md:hidden short:hidden">{t("Papan ketik: tombol panah atau WASD, V untuk kamera, R untuk mengulang.", "Keyboard: arrow keys or WASD, V for the camera, R to start over.")}</p></div>
    </div>
  );
}

/** What went wrong, added up. */
function Report({ faults, late, points }: { faults: { id: FaultId }[]; late: number; points: number }) {
  const { t } = useLang(), rows = (Object.keys(costs) as FaultId[]).flatMap((id) => { const n = faults.filter((f) => f.id === id).length; return n ? [[`${t(...says[id])}${n > 1 ? ` × ${n}` : ""}`, n * costs[id]] as const] : []; }); if (late) rows.push([t(`Terlambat ${late} detik`, `${late} ${late === 1 ? "second" : "seconds"} late`), late]);
  return <dl className="mt-3 divide-y divide-line">{[[t("Nilai awal", "To begin with"), `${SCHOOL.points}`], ...(rows.length ? rows.map(([k, v]) => [k, `−${v}`]) : [[t("Tanpa kesalahan", "Not one mistake"), "0"]]), [t("Nilai akhir", "Final score"), `${points}`]].map(([k, v], i, l) => <div key={k} className={clsx("flex justify-between gap-3 py-1.5", i === l.length - 1 && "font-bold")}><dt className={i === l.length - 1 ? "" : "text-muted"}>{k}</dt><dd className={clsx("font-semibold tabular-nums", v.startsWith("−") && "text-danger")}>{v}</dd></div>)}</dl>;
}
const praise: Text[] = [["Kita ulang pelan-pelan, ya. Saya temani.", "Let us try that again, slowly. I am right here."], ["Lulus! Masih ada yang bisa dirapikan.", "Passed! There is still something to tidy up."], ["Bagus. Tinggal sedikit lagi sampai sempurna.", "Good. Just a little more and it is perfect."], ["Halus sekali. Saya sampai lupa kamu masih belajar.", "So smooth, I forgot you are still learning."]];

/** S135 to S137. The driving school, from the hall to the report. */
export function SchoolWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), [pick, setPick] = useState(() => (state.cars.find((c) => c.place) ?? state.cars[0]).id), car = state.cars.find((c) => c.id === pick) ?? state.cars[0];
  const [on, setOn] = useState<{ id: string; demo: boolean; key: number; n: number; guide: boolean } | null>(null), [out, setOut] = useState<Outcome | null>(null), [lost, setLost] = useState<Run | null>(null), title = t("Sekolah mengemudi", "Driving school"), close = (o: boolean) => { if (!o) onClose(); };
  const go = (id: string, demo = false) => { setOut(null); setLost(null); setOn((was) => ({ id, demo, key: (was?.key ?? 0) + 1, n: state.school.n, guide: demo || !lessonStars(state, id) })); }, hall = () => { setOn(null); setOut(null); setLost(null); };
  if (state.tutorial < TUTORIAL_DONE || state.level < SCHOOL.level) return <GameWindow open onOpenChange={close} size="sm" title={title}><p className="flex items-center justify-center gap-1.5 py-8 text-muted"><Lock aria-hidden className="size-4" />{t(`Terbuka di level ${SCHOOL.level}`, `Opens at level ${SCHOOL.level}`)}</p></GameWindow>;
  if (!on) return <GameWindow open onOpenChange={close} title={title}><Hall car={car.id} onCar={setPick} onGo={go} /></GameWindow>;
  const x = lesson(on.id), back = (o: boolean) => { if (!o) hall(); }, words = (n: number) => <div className="mt-3 flex items-center gap-3 rounded-md bg-accent-soft p-2"><Avatar look={teacher.look} crop="face" className="size-11 shrink-0 rounded-pill bg-sky" /><p className="text-sm">“{t(...praise[n])}”</p></div>;
  if (out?.lesson) {
    const d = out.lesson, got = d.license && license(d.license), next = nextLesson(state), more = next && next.id !== x.id && d.stars === 3 ? next : null;
    return (
      <GameWindow open onOpenChange={back} size="sm" title={t(`Rapor: ${x.name[0]}`, `Report: ${x.name[1]}`)} footer={<><Button variant="secondary" onClick={hall}>{t("Semua pelajaran", "All lessons")}</Button><Button loading={!!pending} onClick={() => go(more ? more.id : x.id)}>{more ? t("Pelajaran berikutnya", "Next lesson") : t("Ulangi", "Again")}</Button></>}>
        <div data-testid="school-result" data-stars={d.stars} data-points={d.points} className="rounded-md bg-accent-soft p-3 text-center"><Stars n={d.stars} big /><p className="wide mt-1 text-[2.6rem]! leading-11! tabular-nums">{d.points}</p><p className="text-sm font-semibold">{d.stars === 3 ? t("Lulus dengan sempurna", "Passed with full marks") : t(`Lulus. Tiga bintang mulai dari nilai ${SCHOOL.stars[2]}.`, `Passed. Three stars start at ${SCHOOL.stars[2]} points.`)}</p>{d.record && <p className="mx-auto mt-1 w-fit rounded-pill bg-success px-3 text-sm leading-6 font-bold text-on-success">{t("Nilai terbaikmu!", "Your best score!")}</p>}</div>
        {got && <div data-earned={got.id} className="anim-pop mt-3 grid justify-items-center gap-2 rounded-md border-2 border-coins bg-warning-soft p-3 text-center"><b className="wide text-lg">{t(`Selamat! ${got.name[0]} jadi milikmu`, `Congratulations! The ${got.name[1]} is yours`)}</b><LicenseCard of={got} got className="text-left" /></div>}
        {(out.reward?.coins || out.reward?.credits) ? <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-md bg-success-soft p-3">{t("Hadiah", "Reward")} {!!out.reward.xp && <b className="tabular-nums">{out.reward.xp} XP</b>}{!!out.reward.coins && <Price amount={out.reward.coins} currency="coins" />}{!!out.reward.credits && <Price amount={out.reward.credits} currency="credits" />}</p> : <p className="mt-3 rounded-md bg-surface-sunken p-3 text-sm">{t("Bintang baru selalu dibayar. Latihan ulang dibayar tiga kali sehari, mulai dua bintang.", "New stars always pay. Repeats pay three times a day, from two stars up.")}</p>}
        {words(d.stars)}<Report faults={d.faults} late={d.late} points={d.points} />
      </GameWindow>);
  }
  if (lost) return (
    <GameWindow open onOpenChange={back} size="sm" title={t(`Rapor: ${x.name[0]}`, `Report: ${x.name[1]}`)} footer={<><Button variant="secondary" onClick={() => go(x.id, true)}>{t("Lihat contoh", "Watch first")}</Button><Button onClick={() => go(x.id)}>{t("Coba lagi", "Try again")}</Button></>}>
      <div data-testid="school-lost" className="rounded-md bg-warning-soft p-3 text-center"><Stars n={0} big /><p className="wide mt-1 text-xl">{t("Belum lulus", "Not passed yet")}</p><p className="text-sm">{lost.over === "time" ? t("Waktunya habis.", "You ran out of time.") : t(`Nilainya turun di bawah ${SCHOOL.pass}. Tidak ada yang hilang, coba saja lagi.`, `Your score fell below ${SCHOOL.pass}. Nothing is lost, just try again.`)}</p></div>
      {words(0)}<Report faults={lost.faults} late={Math.max(0, SCHOOL.points - pointsOf(x, lost) - lost.faults.reduce((n, f) => n + costs[f.id], 0))} points={pointsOf(x, lost)} />
    </GameWindow>);
  const finish = async (moves: number[]) => { const r = await act("finishLesson", { n: on.n, lesson: x.id, moves }, "finish-lesson"); if (r?.lesson) { setOut(r); play(r.lesson.license ? "prize" : r.lesson.stars === 3 ? "win" : "shift"); } else hall(); };
  return <GameWindow open onOpenChange={back} size="xl" title={t(...x.name)}><Drive key={on.key} x={x} car={car} demo={on.demo} guide={on.guide} onDone={finish} onFail={(r) => setLost(r)} onTry={() => go(x.id)} onSwap={(d) => go(x.id, d)} /></GameWindow>;
}
