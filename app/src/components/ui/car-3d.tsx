"use client";
import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { useLang } from "@/game/i18n";
import { coatOf, isShot, plateSpots, type CarLook } from "./car-layers";
import { filmOf, liftOf, neons } from "./car-look";
import { CarSprite } from "./car-sprite";
import type { WorkLook } from "./work-art";
import { TurnIcon } from "./game-icons";
import { liverySheet } from "./livery-paint";
import { plateSheet } from "./plate-art";

type Viewer = Awaited<ReturnType<typeof import("../../../scripts/cars/live.js")["createViewer"]>>;
const zoomKey = "grid size-11 short:size-9 place-items-center rounded-pill hover:brightness-110 disabled:opacity-45";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const NOTHING: CarLook = { model: "", paint: "#ffffff" };
const REACH = { far: 0.6, near: 3 }, STEP = 1.3;
/** Washed out but not see-through, for a car that was never yours. The order matters: brighter comes last. */
export const pale = "[filter:saturate(.4)_contrast(.42)_brightness(1.5)]";
/** For a business vehicle you never had: all grey, asked for by the owner. */
export const grey = "[filter:saturate(0)_contrast(.5)_brightness(1.35)]";
/** What the camera of the photo window can ask for. Null while there is no 3D. */
export type CarCamera = { photo: (w: number, h: number) => HTMLCanvasElement; turn: (degrees: number) => void; closer: (x: number) => void };
/**
 * The car in 3D on the left of a showroom. Drag it, press the round button or use the arrows; two fingers or the wheel of a mouse bring it closer.
 * Without 3D in the browser it stays a picture. The parent gives the size and the floor.
 * `stand` is for the profile: the car stands on a round platform, so it only turns and shows no buttons for its size.
 * `camera` is for taking photos: there are no buttons on the picture, whoever holds the ref turns the car and gets the photo. `onCamera` says when it is ready, or that there is no 3D.
 * `inspect` is for the gallery: the car stands in the middle, goes further away and much closer, and has buttons for that. `faded` is a car you never had.
 * `work` is a vehicle of a business in place of `look`, with `picture` for while it is being made.
 */
export function Car3D({ look = NOTHING, work, picture, name, inspect, faded, stand, camera, onCamera }: { camera?: RefObject<CarCamera | null>; onCamera?: (ready: boolean) => void; look?: CarLook; work?: WorkLook; picture?: ReactNode; name: string; inspect?: boolean; faded?: boolean; stand?: boolean }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), viewer = useRef<Viewer | null>(null), latest = useRef(look), gear = useRef(work), from = useRef<{ x: number; y: number; at: number; v: number } | null>(null), fingers = useRef(new Map<number, { x: number; y: number }>());
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading"), [angle, setAngle] = useState(0), [near, setNear] = useState(1), closer = (x: number) => { if (viewer.current) setNear(viewer.current.zoom(x)); }, [dressed, setDressed] = useState("");
  const show = (v: Viewer, { model, paint, rim, fit = {} }: CarLook) => v.show({ model, paint, rim, body: fit.body, lights: fit.lights, tires: fit.tires, lift: liftOf(fit.suspension), film: filmOf(fit.glass), neon: neons[fit.lights ?? ""] });
  const put = (v: Viewer) => { if (gear.current) return v.work(gear.current); show(v, latest.current); dress(v, latest.current); hang(v, latest.current); };
  /** The livery comes a moment later. An answer for a car that is no longer shown is dropped. */
  const dress = (v: Viewer, look: CarLook) => { const word = coatOf(look.fit), still = () => viewer.current === v && latest.current.model === look.model && coatOf(latest.current.fit) === word; if (!word) { v.dress(null); return; } liverySheet(look.model, word, 2).then((c) => { if (still()) { v.dress(c); setDressed(word); } }, (e) => { console.warn(e); if (still()) v.dress(null); }); };
  const hang = (v: Viewer, look: CarLook) => { const word = look.fit?.plate, still = () => viewer.current === v && latest.current.model === look.model && latest.current.fit?.plate === word; if (!word || word === "standard") { v.plate(null); return; } plateSheet(word).then((c) => { if (still()) v.plate(c, plateSpots(look.model)); }, (e) => console.warn(e)); };
  useEffect(() => {
    let off = false; const el = canvas.current!, wheel = (e: WheelEvent) => { if (!viewer.current) return; e.preventDefault(); setNear(viewer.current.zoom(Math.exp(-e.deltaY / 600))); };
    import("../../../scripts/cars/live.js").then(({ createViewer }) => createViewer(el, setAngle, inspect ? REACH : undefined)).then((v) => {
      if (off) return v.dispose(); viewer.current = v; put(v); setStatus("ready");
      if (camera) { v.circle(false); camera.current = { photo: v.photo, turn: (d) => v.turnBy(d, !calm()), closer: (x) => setNear(v.zoom(x)) }; onCamera?.(true); }
    }).catch((e) => { console.warn(e); if (!off) { setStatus("none"); onCamera?.(false); } });
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { off = true; el.removeEventListener("wheel", wheel); viewer.current?.dispose(); viewer.current = null; if (camera) camera.current = null; };
  }, [inspect]); // eslint-disable-line react-hooks/exhaustive-deps
  // Compared by content, because the state is a new object after every action.
  const key = JSON.stringify({ look, work });
  useEffect(() => { const now = JSON.parse(key); latest.current = now.look; gear.current = now.work; if (viewer.current) put(viewer.current); }, [key]);
  // The next car in the gallery starts as a whole car again.
  useEffect(() => { if (inspect && viewer.current) { viewer.current.home(); setNear(1); } }, [inspect, look.model, work?.type, work?.kind]);
  const spread = () => { const [a, b] = [...fingers.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const down = (e: PointerEvent) => {
    if (!viewer.current) return; canvas.current!.setPointerCapture(e.pointerId); fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    from.current = fingers.current.size === 1 ? { x: e.clientX, y: e.clientY, at: e.timeStamp, v: 0 } : null; viewer.current.drag(0, 0);
  };
  const move = (e: PointerEvent) => {
    if (!fingers.current.has(e.pointerId)) return;
    const before = fingers.current.size === 2 ? spread() : 0; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before) return closer(spread() / before);
    const f = from.current; if (!f) return; const dx = (e.clientX - f.x) * 0.55, dy = stand ? 0 : (e.clientY - f.y) * 0.25, dt = Math.max(1, e.timeStamp - f.at); viewer.current?.drag(dx, dy); from.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, v: f.v * 0.6 + (dx / dt) * 1000 * 0.4 };
  };
  const up = (e: PointerEvent) => {
    if (!fingers.current.delete(e.pointerId)) return;
    // One finger stays after a pinch: it goes on turning the car, from where it is.
    if (fingers.current.size) { const [rest] = [...fingers.current.values()]; if (fingers.current.size === 1) from.current = { ...rest, at: e.timeStamp, v: 0 }; return; }
    const f = from.current; from.current = null;
    viewer.current?.release(f && !calm() && e.timeStamp - f.at < 60 ? f.v : 0);
  };
  const by = (d: number) => viewer.current?.turnBy(d, !calm());
  return (
    <div className="absolute inset-0 select-none">
      {status !== "ready" && <div className={clsx("absolute", camera ? "bottom-[20%]" : "bottom-[6%]", inspect ? "inset-x-0 mx-auto w-[min(80%,60cqh)]" : "left-[2%] w-[56%]", faded && (work || isShot(look.model) ? grey : pale))}>{picture ?? <CarSprite {...look} label={status === "none" ? name : undefined} className="mx-auto max-w-100" />}</div>}
      <canvas ref={canvas} data-status={status} data-zoom={inspect ? near.toFixed(2) : undefined} data-livery={dressed && dressed === coatOf(look.fit) ? "ready" : undefined} tabIndex={status === "ready" ? 0 : -1} role="slider" aria-label={t(`Putar ${name}`, `Turn the ${name}`)} aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} aria-valuetext={t(`${angle} derajat`, `${angle} degrees`)}
        className={clsx("absolute inset-y-0 h-full touch-none transition-[filter,opacity] duration-300 focus-visible:outline-0", inspect ? "left-0 w-full" : "left-[-15%] w-[88%]", faded && (work || isShot(look.model) ? grey : pale), status === "ready" ? "peer cursor-grab active:cursor-grabbing" : "invisible")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { const d = { ArrowLeft: -15, ArrowRight: 15 }[e.key], z = { "+": 1.2, "=": 1.2, "-": 1 / 1.2 }[e.key]; if (d) { e.preventDefault(); by(d); } else if (z) closer(z); else if (e.key === "Home") { e.preventDefault(); viewer.current?.face(0); } }} />
      <div aria-hidden className="pointer-events-none absolute inset-1 hidden rounded-lg border-3 border-accent peer-focus-visible:block" />
      {status === "loading" && <p role="status" className={clsx("absolute bottom-2 text-sm font-bold", inspect ? "inset-x-0 text-center" : "left-[20%]")}>{t("Menyiapkan 3D", "Preparing 3D")}</p>}
      {status === "none" && !camera && <p className="absolute inset-x-3 bottom-1 rounded-md bg-surface/90 px-2 py-1 text-sm">{t("Browser ini tidak bisa menampilkan 3D, jadi mobilnya tampil sebagai gambar.", "This browser cannot show 3D, so the car appears as a picture.")}</p>}
      {status === "ready" && !camera && <button type="button" aria-label={t("Putar mobil", "Turn the car")} title={t("Putar mobil", "Turn the car")} onClick={() => by(45)} className={clsx("gloss-cta absolute grid h-11 w-13 place-items-center rounded-[50%] text-on-cta hover:brightness-108 active:translate-y-0.5 md:h-14 md:w-17", inspect ? "bottom-2 left-2 short:h-10 short:w-12" : "bottom-[max(38px,8%)] left-[2.300cqw]")}><TurnIcon className="size-7 md:size-9" /></button>}
      {inspect && !stand && !camera && status === "ready" && <div role="group" aria-label={t("Perbesar atau perkecil", "Zoom")} className="on-hud gloss-blue absolute right-2 bottom-2 flex items-center rounded-pill short:right-1.5 short:bottom-1.5 short:flex-col-reverse border-2 border-surface text-on-hud shadow-pop">
        <button type="button" aria-label={t("Perkecil", "Zoom out")} disabled={near <= REACH.far + 0.001} onClick={() => closer(1 / STEP)} className={zoomKey}><Minus aria-hidden className="size-5" strokeWidth={3} /></button>
        <button type="button" aria-label={t(`Ukuran ${Math.round(near * 100)}%, kembalikan ke awal`, `Size ${Math.round(near * 100)}%, start over`)} onClick={() => { viewer.current?.home(); setNear(1); }} className="h-11 min-w-12 rounded-md text-sm font-bold tabular-nums hover:brightness-110">{Math.round(near * 100)}%</button>
        <button type="button" aria-label={t("Perbesar", "Zoom in")} disabled={near >= REACH.near - 0.001} onClick={() => closer(STEP)} className={zoomKey}><Plus aria-hidden className="size-5" strokeWidth={3} /></button></div>}
    </div>
  );
}
