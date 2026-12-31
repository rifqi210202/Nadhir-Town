"use client";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, Building2, Eye, Flag, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type ReactNode, type Ref } from "react";
import { Button } from "@/components/ui/button";
import * as cat from "@/game/catalog";
import type { Dealer, Stock } from "@/game/dealership";
import type { OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useShort } from "@/game/screen";
import { BRAKE, GAS, LEFT, RIGHT } from "@/game/school";
import { enterRace, leaveRace, play, revs, squeal } from "@/game/sound";
import { feel, newTest, pressTest, secsLeft, stepTest, TEST, TRACK, type Test } from "@/game/testdrive";
import { picture } from "./race-street";
import { dress } from "./school-window";

type Scene = ReturnType<typeof import("../../../scripts/dealer/live.js")["createDealer"]>;
export type StageHandle = { work: () => void };

/** The dealer itself in 3D: its building, the service bay and the gate. During a test drive the same picture is the street you drive on. */
export function DealerStage({ d, view, bay, lane, drive, secs, onDone, ref }: { /** The motor show has the id `fair`: its hall stands here then. */ d: Dealer; view: "bay" | "lane"; /** Your car on the lift, with everything that is on it. */ bay: OwnedCar | null; lane: Stock | null; /** The car that is being driven. */ drive: Stock | null; /** How long the drive lasts, when it is not the usual time. */ secs?: number; onDone: (r: Test) => void; ref?: Ref<StageHandle> }) {
  const { t } = useLang(), flat = useShort(), box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), plain = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "soft">(""), [far, setFar] = useState(""), whole = far === view, fair = d.id === "fair";
  const fresh = useRef<Parameters<Scene["set"]>[0]>({ view }), words = { bay: t("SERVIS", "SERVICE"), gate: "TEST DRIVE" }, say = useRef(words);
  const run = useRef<{ test: Test; feel: ReturnType<typeof feel>; owed: number; from: number; above: boolean } | null>(null), [seen, setSeen] = useState<Test | null>(null), [above, setAbove] = useState(false), held = useRef(new Map<number | string, number>()), done = useRef(onDone);
  useEffect(() => { done.current = onDone; });
  useImperativeHandle(ref, () => ({ work: () => { box.current?.scrollIntoView({ block: "nearest" }); scene.current?.work(); } }), []);
  const at = whole && !drive ? "home" : view, bayKey = bay && JSON.stringify([bay.model, bay.paint, bay.rim, bay.fit]), laneKey = lane && JSON.stringify(lane), mine = useRef(bay);
  useEffect(() => { mine.current = bay; });
  const put = (more: Partial<typeof fresh.current>) => { fresh.current = { ...fresh.current, ...more }; scene.current?.set(fresh.current); };
  useEffect(() => { put({ view: at }); }, [at]);
  useEffect(() => { put({ lane: laneKey ? { look: JSON.parse(laneKey) } : null }); }, [laneKey]);
  // The car on the lift wears what it wears in the garage: livery, body kit, lamps and plate too.
  useEffect(() => { let off = false; const c = mine.current; if (!bayKey || !c) { put({ bay: null }); return; } dress(c).catch(() => ({ look: { model: c.model, paint: c.paint, rim: c.rim } })).then((x) => { if (!off) put({ bay: x }); }); return () => { off = true; }; }, [bayKey]);
  useEffect(() => {
    let off = false, id = 0, mine: Scene | null = null, given = false; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, o = { dealer: { id: d.id, color: d.color, electric: d.electric }, track: TRACK, picture: picture("home-back").slice(4, -1), words: say.current, calm };
    const start = (s: Scene, kind: "3d" | "soft") => { if (off) return s.dispose(); mine?.dispose(); mine = scene.current = s; s.set(fresh.current); setShow(kind); };
    const soft = async () => { given = true; const [{ createDealerSoft }, { makeShell }] = await Promise.all([import("../../../scripts/dealer/soft.js"), import("../../../scripts/cars/shell.js")]); if (off || !plain.current) return; start(await createDealerSoft(plain.current, { ...o, makeShell, folder: `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/` }), "soft"); };
    // When the graphics card gives up in the middle, the same place is painted by hand.
    const tick = (now: number) => { id = requestAnimationFrame(tick); if (!mine) return; if (mine.lost && !given) void soft().catch(console.warn); const r = run.current; if (!r) return mine.look(now);
      advance(now); const x = r.test, fast = Math.abs(x.v); revs([Math.min(0.9, 0.14 + (fast / r.feel.top) * 0.66), x.keys & GAS ? 0.8 : 0.25, 0.5]); squeal(x.keys & BRAKE && !x.rev && fast > 5 ? 0.3 : 0); if (x.bump === x.tick - 1 || x.bump === x.tick) play("boom"); mine.draw({ now, x: x.x, z: x.z, h: x.h, v: x.v, steer: x.steer, above: r.above }); setSeen({ ...x }); if (x.over) { run.current = null; done.current(x); } };
    (async () => { await document.fonts.load('40px "Lilita One"').catch(() => null); try { const { createDealer } = await import("../../../scripts/dealer/live.js"); if (off || !canvas.current) return; start(await createDealer(canvas.current, o), "3d"); } catch (e) { if (off) return; console.warn(e); await soft(); } id = requestAnimationFrame(tick); })().catch(console.warn);
    return () => { off = true; cancelAnimationFrame(id); mine?.dispose(); scene.current = null; };
  }, [d.id, d.color, d.electric]);
  const model = drive?.model;
  useEffect(() => { if (!model) return; run.current = { test: newTest(secs), feel: feel(model), owed: 0, from: performance.now(), above: false }; held.current.clear(); enterRace({ model, engine: 0 }, undefined, true); return () => { run.current = null; leaveRace(); }; }, [model, secs]);
  /** Drives up to this moment, so a key counts at its own time and not at that of the next picture. The clock starts with the first key. */
  const advance = (now: number) => { const r = run.current; if (!r) return; if (!r.test.tick && !r.test.keys) { r.from = now; return; } r.owed += Math.min(0.25, Math.max(0, (now - r.from) / 1000)); r.from = now; while (r.owed >= 1 / TEST.hz) { r.owed -= 1 / TEST.hz; stepTest(r.test, r.feel); } };
  const keys = () => { const r = run.current, k = [...held.current.values()].reduce((a, b) => a | b, 0); if (!r || r.test.over || k === r.test.keys) return; advance(performance.now()); pressTest(r.test, k); };
  const again = () => { const r = run.current; if (r) { r.test = newTest(secs); r.owed = 0; held.current.clear(); } }, flip = () => { const r = run.current; if (r) { r.above = !r.above; setAbove(r.above); } }, stop = () => { const r = run.current; if (r) { run.current = null; onDone(r.test); } };
  const tools = useRef({ keys, again, flip }); useEffect(() => { tools.current = { keys, again, flip }; });
  useEffect(() => {
    if (!model) return; const of = (e: KeyboardEvent) => ({ arrowup: GAS, w: GAS, arrowdown: BRAKE, s: BRAKE, arrowleft: LEFT, a: LEFT, arrowright: RIGHT, d: RIGHT })[e.key.toLowerCase()];
    const down = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = of(e); if (k) { e.preventDefault(); if (!e.repeat) { held.current.set(e.key.toLowerCase(), k); tools.current.keys(); } } else if (!e.repeat && e.key.toLowerCase() === "v") tools.current.flip(); else if (!e.repeat && e.key.toLowerCase() === "r") tools.current.again(); };
    // Only the finger or key that was lifted lets go, so one thumb can steer while the other brakes.
    const up = (e: KeyboardEvent) => { if (held.current.delete(e.key.toLowerCase())) tools.current.keys(); }, lift = (e: globalThis.PointerEvent) => { if (held.current.delete(e.pointerId)) tools.current.keys(); }, none = () => { held.current.clear(); tools.current.keys(); };
    addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("pointerup", lift); addEventListener("pointercancel", lift); addEventListener("blur", none);
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("pointerup", lift); removeEventListener("pointercancel", lift); removeEventListener("blur", none); };
  }, [model]);
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId || drive) return; scene.current?.drag((e.clientX - f.x) * 0.3, (e.clientY - f.y) * 0.25); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }, drop = () => { finger.current = null; };
  const x = seen ?? newTest(secs), f = model ? feel(model) : null, kmh = f ? Math.round(Math.abs(x.v) * f.kmh) : 0, back = x.rev || (Math.abs(x.v) < 0.12 && !(x.keys & BRAKE)), tool = "gloss-plain grid size-11 short:size-9 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97", cell = "rounded-md border-2 border-surface bg-hud/90 px-2.5 py-1 leading-none", small = "text-xs font-semibold text-on-hud-muted";
  const name = drive ? cat.carModel(drive.model).name : d.name, label = drive ? t(`${name} di jalur test drive`, `${name} on the test drive`) : t(`Dealer ${name} dalam 3D: gedung, bay servis, dan jalur test drive`, `The ${name} dealer in 3D: building, service bay and test drive lane`);
  const hand = { onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => { if (drive || finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, onPointerMove: move, onPointerUp: drop, onPointerCancel: drop }, sheet = clsx("absolute inset-0 size-full", !drive && "cursor-grab touch-pan-y active:cursor-grabbing");
  const pedal = (k: number, id: string, text: string, look: string, body: ReactNode) => (
    <button type="button" data-key={id} aria-label={text} aria-pressed={!!(x.keys & k)} disabled={!show} onPointerDown={(e) => { if (e.button) return; e.preventDefault(); held.current.set(e.pointerId, k); keys(); }} onContextMenu={(e) => e.preventDefault()} onClick={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) { held.current.set(e.key.toLowerCase(), k); keys(); } }}
      className={clsx("wide grid h-18 min-w-0 touch-none place-items-center rounded-md border-3 border-surface text-base leading-5 sm:text-lg select-none [-webkit-touch-callout:none] disabled:opacity-60 short:h-auto short:min-h-14 short:grow", look, x.keys & k && "translate-y-0.5 brightness-110 ring-3 ring-surface")}>{body}</button>);
  // On a phone on its side the car stands low in the picture, so these go up, beside the clock.
  const marks = <><p className={cell}><span className={clsx(small, !flat && "block")}>{t("Tercepat", "Fastest")}</span>{flat && " "}<span className="wide text-base tabular-nums">{x.best}</span></p><p className={cell}><span className={clsx(small, !flat && "block")}>{t("Putaran", "Laps")}</span>{flat && " "}<span data-laps className="wide text-base tabular-nums">{x.laps}</span></p></>;
  return (
    <div className={clsx("min-w-0", drive && "grid grid-cols-2 gap-3 short:h-full short:grid-cols-[6.5rem_minmax(0,1fr)_6.5rem] short:grid-rows-[minmax(0,1fr)_auto] short:gap-2")}>
      <div ref={box} data-testid="dealer-3d" data-show={show} className={clsx("relative overflow-hidden rounded-lg border-4 bg-sky select-none", drive ? "col-span-2 h-[clamp(15rem,calc(100dvh-21rem),40rem)] sm:h-[clamp(14rem,calc(100dvh-26rem),40rem)] short:col-span-1 short:col-start-2 short:row-start-1 short:h-full!" : "h-[clamp(12.5rem,33dvh,18rem)] md:h-[min(46dvh,25rem)] short:h-[max(9rem,calc(100dvh-10.75rem))]")} style={{ borderColor: d.color }}>
        <canvas ref={canvas} role="img" aria-label={label} data-stage={show === "3d" ? "ready" : "loading"} {...hand} data-pose={drive ? `${x.x.toFixed(2)} ${x.z.toFixed(2)} ${x.h.toFixed(3)} ${x.v.toFixed(2)}` : undefined} data-tick={drive ? x.tick : undefined} data-car={drive?.model} className={clsx(sheet, show === "soft" && "hidden")} />
        <canvas ref={plain} role="img" aria-label={label} data-soft {...hand} className={clsx(sheet, show !== "soft" && "hidden")} />
        {!show && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{fair ? t("Menyiapkan test drive...", "Getting the test drive ready...") : t("Membuka dealer...", "Opening the dealer...")}</p>}
        {!!show && !drive && <div className="absolute right-2 bottom-2 flex gap-1.5 short:right-1.5 short:bottom-1.5 short:flex-col short:gap-1"><button type="button" aria-pressed={whole} className={clsx(tool, whole && "ring-3 ring-accent")} aria-label={t("Lihat seluruh dealer", "See the whole dealer")} onClick={() => setFar(whole ? "" : view)}><Building2 aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button></div>}
        {drive && <>
          <div className="on-hud pointer-events-none absolute inset-x-2 top-2 z-10 flex items-start justify-between gap-2 text-on-hud"><p className={clsx(cell, "min-w-0 truncate text-sm font-bold")}>{name}</p><div className="flex shrink-0 items-start gap-1.5">{flat && marks}<p className={cell}><span className="wide text-xl tabular-nums">{secsLeft(x)}</span> <span className={small}>{t("dtk", "s")}</span></p></div></div>
          <div className="on-hud pointer-events-none absolute bottom-2 left-2 z-10 flex items-end gap-1.5 text-on-hud"><p className={cell}><span data-kmh className="wide text-2xl tabular-nums">{kmh}</span> <span className={small}>km/{t("jam", "h")}</span></p>{!flat && marks}</div>
          <button type="button" onClick={flip} aria-label={above ? t("Lihat dari belakang mobil", "Look from behind the car") : t("Lihat dari atas", "Look from above")} className="gloss-cta absolute right-2 bottom-2 z-10 grid size-11 place-items-center rounded-pill text-on-cta hover:brightness-108"><Eye aria-hidden className="size-6" strokeWidth={2.5} /></button>
          {!!show && !x.tick && <p className="pointer-events-none absolute inset-x-3 top-14 z-10 mx-auto max-w-sm rounded-md border-2 border-surface bg-hud/90 px-3 py-2 text-center text-sm font-semibold text-on-hud">{fair ? t("Keluar lewat gerbang, lalu putari gedung pameran. Rumput membuat mobil pelan.", "Leave through the gate and drive round the hall. Grass slows you down.") : t("Keluar lewat gerbang, lalu putari dealer. Rumput membuat mobil pelan.", "Leave through the gate and drive round the dealer. Grass slows you down.")}<span className="mt-1 block text-on-hud-muted">{t(`Gratis, ${x.secs} detik. Waktunya mulai saat kamu menekan tombol.`, `Free, ${x.secs} seconds. The clock starts when you press a button.`)}</span></p>}
        </>}
      </div>
      {drive && <>
        <div className="flex gap-2 *:flex-1 short:col-start-1 short:row-start-1 short:flex-col">{pedal(LEFT, "left", t("Belok kiri", "Steer left"), "gloss-blue text-on-hud", <ArrowLeft className="size-9" strokeWidth={3.5} />)}{pedal(RIGHT, "right", t("Belok kanan", "Steer right"), "gloss-blue text-on-hud", <ArrowRight className="size-9" strokeWidth={3.5} />)}</div>
        <div className="flex gap-2 *:flex-1 short:col-start-3 short:row-start-1 short:flex-col">{pedal(BRAKE, "brake", back ? t("Mundur", "Reverse") : t("Rem", "Brake"), back ? "bg-coins text-hud" : "bg-danger text-on-danger", back ? t("Mundur", "Reverse") : t("Rem", "Brake"))}{pedal(GAS, "gas", t("Gas", "Gas"), "bg-light-go text-hud", t("Gas", "Gas"))}</div>
        <div className="col-span-2 flex flex-wrap items-center gap-2 short:col-span-3"><Button size="sm" className="max-md:grow" onClick={stop}><Flag aria-hidden className="size-4" />{fair ? t("Selesai, kembali ke pameran", "Done, back to the show") : t("Selesai, kembali ke dealer", "Done, back to the dealer")}</Button><Button size="sm" variant="secondary" onClick={again}><RotateCcw aria-hidden className="size-4" />{t("Ulang", "Restart")}</Button><p className="min-w-0 grow text-right text-sm text-muted max-md:hidden short:hidden">{t("Papan ketik: panah atau WASD, V untuk kamera, R untuk mengulang.", "Keyboard: arrows or WASD, V for the camera, R to restart.")}</p></div></>}
    </div>
  );
}
