"use client";
import clsx from "clsx";
import { ChevronLeft, ChevronRight, Pause, Play, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLang } from "@/game/i18n";
import type { CarLook } from "./car-layers";
import { films, lifts, neons } from "./car-look";
import { CarSprite } from "./car-sprite";

type Viewer = Awaited<ReturnType<typeof import("../../../scripts/cars/live.js")["createViewer"]>>;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The car in 3D on a turning stage. Drag it, use the arrows, or let it turn by itself. Without 3D in the browser it stays a picture. */
export function Car3D({ look, name, className }: { look: CarLook; name: string; className?: string }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), viewer = useRef<Viewer | null>(null), latest = useRef(look), from = useRef<{ x: number; y: number; at: number; v: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading"), [spin, setSpin] = useState(false), [angle, setAngle] = useState(0), [near, setNear] = useState(1);
  const show = (v: Viewer, { model, paint, rim, fit = {} }: CarLook) => v.show({ model, paint, rim, body: fit.body, lights: fit.lights, tires: fit.tires, lift: lifts[fit.suspension ?? ""] ?? 0, film: films[fit.glass ?? ""], neon: neons[fit.lights ?? ""] });
  useEffect(() => {
    let off = false;
    import("../../../scripts/cars/live.js").then(({ createViewer }) => createViewer(canvas.current!, setAngle)).then((v) => {
      if (off) return v.dispose(); viewer.current = v; show(v, latest.current); const turning = !calm(); setSpin(turning); v.spin(turning); setStatus("ready");
    }).catch((e) => { console.warn(e); if (!off) setStatus("none"); });
    return () => { off = true; viewer.current?.dispose(); viewer.current = null; };
  }, []);
  // Compared by content, because the state is a new object after every action.
  const key = JSON.stringify(look);
  useEffect(() => { latest.current = JSON.parse(key); if (viewer.current) show(viewer.current, latest.current); }, [key]);
  const turning = (on: boolean) => { setSpin(on); viewer.current?.spin(on); };
  const down = (e: PointerEvent) => { if (!viewer.current) return; canvas.current!.setPointerCapture(e.pointerId); turning(false); from.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, v: 0 }; viewer.current.drag(0, 0); };
  const move = (e: PointerEvent) => { const f = from.current; if (!f) return; const dx = (e.clientX - f.x) * 0.55, dy = (e.clientY - f.y) * 0.25, dt = Math.max(1, e.timeStamp - f.at); viewer.current?.drag(dx, dy); from.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, v: f.v * 0.6 + (dx / dt) * 1000 * 0.4 }; };
  const up = (e: PointerEvent) => { const f = from.current; if (!f) return; from.current = null; viewer.current?.release(!calm() && e.timeStamp - f.at < 60 ? f.v : 0); };
  const by = (d: number) => { turning(false); viewer.current?.turnBy(d); };
  const tool = "gloss-blue on-hud grid size-11 place-items-center rounded-pill border-2 border-surface text-on-hud shadow-pop hover:brightness-110 disabled:opacity-50";
  return (
    <div className={clsx("stage relative overflow-hidden rounded-md select-none", className)}>
      {status !== "ready" && <div className="absolute inset-0 grid place-items-center"><CarSprite {...look} label={status === "none" ? name : undefined} className="max-h-full max-w-80" /></div>}
      <canvas ref={canvas} data-status={status} tabIndex={status === "ready" ? 0 : -1} role="slider" aria-label={t(`Putar ${name}`, `Turn the ${name}`)} aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} aria-valuetext={t(`${angle} derajat`, `${angle} degrees`)}
        className={clsx("absolute inset-0 size-full touch-pan-y -outline-offset-4", status === "ready" ? "cursor-grab active:cursor-grabbing" : "invisible")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { const d = { ArrowLeft: -15, ArrowRight: 15 }[e.key]; if (d) { e.preventDefault(); by(d); } else if (e.key === "Home") { e.preventDefault(); turning(false); viewer.current?.face(0); } }} />
      {status === "loading" && <p role="status" className="absolute inset-x-0 bottom-3 text-center text-sm font-bold">{t("Menyiapkan 3D", "Preparing 3D")}</p>}
      {status === "none" && <p className="absolute inset-x-3 bottom-3 rounded-md bg-surface/90 p-2 text-center text-sm">{t("Browser ini tidak bisa menampilkan 3D, jadi mobilnya tampil sebagai gambar.", "This browser cannot show 3D, so the car appears as a picture.")}</p>}
      {status === "ready" && <>
        <p aria-hidden className="pointer-events-none absolute top-2 left-2 rounded-pill bg-hud/75 px-2.5 py-0.5 text-sm font-bold text-on-hud tabular-nums">{angle}°</p>
        <p aria-hidden className="pointer-events-none absolute top-2 right-2 rounded-pill bg-surface/80 px-2.5 py-0.5 text-sm">{t("Geser untuk memutar", "Drag to turn")}</p>
        <div className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
          <button type="button" className={tool} aria-label={t("Putar ke kiri", "Turn left")} onClick={() => by(-45)}><ChevronLeft aria-hidden className="size-6" strokeWidth={3} /></button>
          <button type="button" className={tool} aria-label={spin ? t("Berhenti berputar", "Stop turning") : t("Putar terus", "Keep turning")} onClick={() => turning(!spin)}>{spin ? <Pause aria-hidden className="size-5" fill="currentColor" /> : <Play aria-hidden className="size-5" fill="currentColor" />}</button>
          <button type="button" className={tool} aria-label={t("Putar ke kanan", "Turn right")} onClick={() => by(45)}><ChevronRight aria-hidden className="size-6" strokeWidth={3} /></button>
          <button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} disabled={near >= 1.9} onClick={() => setNear(viewer.current!.zoom(1.25))}><ZoomIn aria-hidden className="size-5" strokeWidth={2.5} /></button>
          <button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} disabled={near <= 1} onClick={() => setNear(viewer.current!.zoom(0.8))}><ZoomOut aria-hidden className="size-5" strokeWidth={2.5} /></button>
        </div></>}
    </div>
  );
}
