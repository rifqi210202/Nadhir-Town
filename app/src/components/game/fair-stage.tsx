"use client";
import clsx from "clsx";
import { LayoutGrid, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import * as cat from "@/game/catalog";
import { boothIndex, boothOf, booths, lineupOf, offerOf } from "@/game/fair";
import { useLang } from "@/game/i18n";
import { picture } from "./race-street";

type Scene = ReturnType<typeof import("../../../scripts/fair/live.js")["createFair"]>;
const paints = Object.fromEntries(booths.flatMap((b) => b.models.map((m) => [m, cat.carModel(m).paint])));

/** The hall of the motor show in 3D. You stand in front of one booth, or look over all of them and press one to go there. */
export function FairStage({ booth, pick, day, far, still, onFar, onBooth, children, className }: { booth: string; /** The car on the turning stage. */ pick: string; /** A moment of today. The signs and the cars follow from it. */ day: number; far: boolean; /** Only to look at, from outside the gate. */ still?: boolean; onFar: (far: boolean) => void; onBooth: (id: string) => void; /** What lies over the picture. */ children?: ReactNode; className?: string }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), plain = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), finger = useRef<{ id: number; x: number; y: number; way: number } | null>(null), [show, setShow] = useState<"" | "3d" | "soft">("");
  const heroes = useMemo(() => booths.map((b) => lineupOf(b.id, day).slice(0, 3)), [day]), b = boothOf(booth), fresh = useRef<Parameters<Scene["set"]>[0]>({ at: -1, cars: [], heroes });
  useEffect(() => { const list = [pick, ...lineupOf(booth, day).filter((m) => m !== pick)].slice(0, 3); fresh.current = { at: far ? -1 : boothIndex(booth), cars: list, heroes }; scene.current?.set(fresh.current); }, [booth, pick, far, day, heroes]);
  useEffect(() => {
    let off = false, id = 0, mine: Scene | null = null, given = false; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, folder = `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}cars/`, list = booths.map((x) => ({ id: x.id, name: x.name, color: x.color, luxury: !!x.luxury, off: offerOf(x.id, day).off }));
    const start = (s: Scene, kind: "3d" | "soft") => { if (off) return s.dispose(); mine?.dispose(); mine = scene.current = s; s.set(fresh.current); setShow(kind); };
    // When the graphics card gives up in the middle, the same hall is painted by hand.
    const soft = async () => { given = true; const [{ createFairSoft }, { makeShell }] = await Promise.all([import("../../../scripts/fair/soft.js"), import("../../../scripts/cars/shell.js")]); if (off || !plain.current) return; start(await createFairSoft(plain.current, { booths: list, paints, makeShell, folder, calm, picture: picture("home-back").slice(4, -1) }), "soft"); };
    const tick = (now: number) => { id = requestAnimationFrame(tick); if (!mine) return; if (mine.lost && !given) void soft().catch(console.warn); mine.look(now); };
    (async () => { await document.fonts.load('40px "Lilita One"').catch(() => null); try { const [{ createFair }, { makeShell }] = await Promise.all([import("../../../scripts/fair/live.js"), import("../../../scripts/cars/shell.js")]); if (off || !canvas.current) return; start(await createFair(canvas.current, { booths: list, paints, makeShell, folder, calm }), "3d"); } catch (e) { if (off) return; console.warn(e); await soft(); } id = requestAnimationFrame(tick); })().catch(console.warn);
    return () => { off = true; cancelAnimationFrame(id); mine?.dispose(); scene.current = null; };
  }, [day]);
  const down = (e: PointerEvent<HTMLCanvasElement>) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY, way: 0 }; }, drop = () => { finger.current = null; };
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; const x = e.clientX - f.x, y = e.clientY - f.y, way = f.way + Math.hypot(x, y); finger.current = { id: f.id, x: e.clientX, y: e.clientY, way }; if (way > 6) scene.current?.drag(x * 0.3, y * 0.25); };
  /** A press without dragging goes to the booth under it. */
  const up = (e: PointerEvent<HTMLCanvasElement>) => { const f = finger.current; if (f?.id !== e.pointerId) return; drop(); if (f.way > 6) return; const r = e.currentTarget.getBoundingClientRect(), i = scene.current?.hit((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height) ?? -1; if (i >= 0 && (far || booths[i].id !== booth)) { onBooth(booths[i].id); onFar(false); } };
  const label = far ? t(`Aula pameran dalam 3D dengan ${booths.length} booth`, `The hall of the show in 3D with ${booths.length} booths`) : t(`Booth ${b.name} dalam 3D dengan mobil dan krunya`, `The ${b.name} booth in 3D with its cars and crew`), hand = { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: drop }, sheet = "absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", tool = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97";
  return (
    <div data-testid="fair-3d" data-show={show} data-far={far} inert={still} className={clsx("relative overflow-hidden rounded-lg border-4 bg-sky select-none", className)} style={{ borderColor: far ? "#1f63c4" : b.color }}>
      <canvas ref={canvas} role="img" aria-label={label} data-stage={show === "3d" ? "ready" : "loading"} {...hand} className={clsx(sheet, show === "soft" && "hidden")} />
      <canvas ref={plain} role="img" aria-label={label} data-soft {...hand} className={clsx(sheet, show !== "soft" && "hidden")} />
      {!show && <p role="status" className="wide absolute inset-0 z-20 grid place-items-center bg-hud/85 text-lg text-on-hud">{t("Membuka pameran...", "Opening the show...")}</p>}
      {far && !still && !!show && <p className="on-hud pointer-events-none absolute top-2 left-2 rounded-md border-2 border-surface bg-hud/90 px-2.5 py-1 text-sm font-semibold text-on-hud">{t("Tekan satu booth untuk ke sana", "Press a booth to go there")}</p>}
      {!still && !!show && <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" aria-pressed={far} className={clsx(tool, far && "ring-3 ring-accent")} aria-label={t("Lihat seluruh aula", "See the whole hall")} onClick={() => onFar(!far)}><LayoutGrid aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button></div>}
      {children}
    </div>
  );
}
