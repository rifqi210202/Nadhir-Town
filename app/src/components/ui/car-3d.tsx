"use client";
import clsx from "clsx";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLang } from "@/game/i18n";
import type { CarLook } from "./car-layers";
import { films, lifts, neons } from "./car-look";
import { CarSprite } from "./car-sprite";
import { TurnIcon } from "./game-icons";
import { liverySheet } from "./livery-paint";

type Viewer = Awaited<ReturnType<typeof import("../../../scripts/cars/live.js")["createViewer"]>>;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The car in 3D on the left of a showroom. Drag it, press the round button or use the arrows; two fingers or the wheel of a mouse bring it closer.
 * Without 3D in the browser it stays a picture. The parent gives the size and the floor.
 */
export function Car3D({ look, name }: { look: CarLook; name: string }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), viewer = useRef<Viewer | null>(null), latest = useRef(look), from = useRef<{ x: number; y: number; at: number; v: number } | null>(null), fingers = useRef(new Map<number, { x: number; y: number }>());
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading"), [angle, setAngle] = useState(0), [dressed, setDressed] = useState("");
  const show = (v: Viewer, { model, paint, rim, fit = {} }: CarLook) => v.show({ model, paint, rim, body: fit.body, lights: fit.lights, tires: fit.tires, lift: lifts[fit.suspension ?? ""] ?? 0, film: films[fit.glass ?? ""], neon: neons[fit.lights ?? ""] });
  /** The livery comes a moment later. An answer for a car that is no longer shown is dropped. */
  const dress = (v: Viewer, look: CarLook) => { const word = look.fit?.livery, still = () => viewer.current === v && latest.current.model === look.model && latest.current.fit?.livery === word; if (!word) { v.dress(null); return; } liverySheet(look.model, word, 2).then((c) => { if (still()) { v.dress(c); setDressed(word); } }, (e) => { console.warn(e); if (still()) v.dress(null); }); };
  useEffect(() => {
    let off = false; const el = canvas.current!, wheel = (e: WheelEvent) => { if (!viewer.current) return; e.preventDefault(); viewer.current.zoom(Math.exp(-e.deltaY / 600)); };
    import("../../../scripts/cars/live.js").then(({ createViewer }) => createViewer(el, setAngle)).then((v) => {
      if (off) return v.dispose(); viewer.current = v; show(v, latest.current); dress(v, latest.current); setStatus("ready");
    }).catch((e) => { console.warn(e); if (!off) setStatus("none"); });
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { off = true; el.removeEventListener("wheel", wheel); viewer.current?.dispose(); viewer.current = null; };
  }, []);
  // Compared by content, because the state is a new object after every action.
  const key = JSON.stringify(look);
  useEffect(() => { latest.current = JSON.parse(key); if (viewer.current) { show(viewer.current, latest.current); dress(viewer.current, latest.current); } }, [key]);
  const spread = () => { const [a, b] = [...fingers.current.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const down = (e: PointerEvent) => {
    if (!viewer.current) return; canvas.current!.setPointerCapture(e.pointerId); fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    from.current = fingers.current.size === 1 ? { x: e.clientX, y: e.clientY, at: e.timeStamp, v: 0 } : null; viewer.current.drag(0, 0);
  };
  const move = (e: PointerEvent) => {
    if (!fingers.current.has(e.pointerId)) return;
    const before = fingers.current.size === 2 ? spread() : 0; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (before) return void viewer.current?.zoom(spread() / before);
    const f = from.current; if (!f) return; const dx = (e.clientX - f.x) * 0.55, dy = (e.clientY - f.y) * 0.25, dt = Math.max(1, e.timeStamp - f.at); viewer.current?.drag(dx, dy); from.current = { x: e.clientX, y: e.clientY, at: e.timeStamp, v: f.v * 0.6 + (dx / dt) * 1000 * 0.4 };
  };
  const up = (e: PointerEvent) => {
    if (!fingers.current.delete(e.pointerId) || fingers.current.size) return; const f = from.current; from.current = null;
    viewer.current?.release(f && !calm() && e.timeStamp - f.at < 60 ? f.v : 0);
  };
  const by = (d: number) => viewer.current?.turnBy(d, !calm());
  return (
    <div className="absolute inset-0 select-none">
      {status !== "ready" && <div className="absolute bottom-[6%] left-[2%] w-[56%]"><CarSprite {...look} label={status === "none" ? name : undefined} className="mx-auto max-w-100" /></div>}
      <canvas ref={canvas} data-status={status} data-livery={dressed && dressed === look.fit?.livery ? "ready" : undefined} tabIndex={status === "ready" ? 0 : -1} role="slider" aria-label={t(`Putar ${name}`, `Turn the ${name}`)} aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} aria-valuetext={t(`${angle} derajat`, `${angle} degrees`)}
        className={clsx("absolute inset-y-0 left-[-15%] h-full w-[88%] touch-none focus-visible:outline-0", status === "ready" ? "peer cursor-grab active:cursor-grabbing" : "invisible")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { const d = { ArrowLeft: -15, ArrowRight: 15 }[e.key], z = { "+": 1.2, "=": 1.2, "-": 1 / 1.2 }[e.key]; if (d) { e.preventDefault(); by(d); } else if (z) viewer.current?.zoom(z); else if (e.key === "Home") { e.preventDefault(); viewer.current?.face(0); } }} />
      <div aria-hidden className="pointer-events-none absolute inset-1 hidden rounded-lg border-3 border-accent peer-focus-visible:block" />
      {status === "loading" && <p role="status" className="absolute bottom-2 left-[20%] text-sm font-bold">{t("Menyiapkan 3D", "Preparing 3D")}</p>}
      {status === "none" && <p className="absolute inset-x-3 bottom-1 rounded-md bg-surface/90 px-2 py-1 text-sm">{t("Browser ini tidak bisa menampilkan 3D, jadi mobilnya tampil sebagai gambar.", "This browser cannot show 3D, so the car appears as a picture.")}</p>}
      {status === "ready" && <button type="button" aria-label={t("Putar mobil", "Turn the car")} title={t("Putar mobil", "Turn the car")} onClick={() => by(45)} className="gloss-cta absolute bottom-[max(38px,8%)] left-[2.300cqw] grid h-11 w-13 md:h-14 md:w-17 place-items-center rounded-[50%] text-on-cta hover:brightness-108 active:translate-y-0.5"><TurnIcon className="size-7 md:size-9" /></button>}
    </div>
  );
}
