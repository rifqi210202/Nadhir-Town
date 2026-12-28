"use client";
import clsx from "clsx";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type Ref, useImperativeHandle } from "react";
import { engines, parts, strays } from "@/game/bench";
import { useLang } from "@/game/i18n";
import { TurnIcon } from "./game-icons";

type Viewer = ReturnType<typeof import("../../../scripts/bench/live.js")["createBench"]>;
const picture = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}bench/${name}.webp)`;
/** A cell of a sheet. The sheets are made by scripts/bench/render.mjs. */
const cell = (name: string, i: number, j: number, nx: number, ny: number): CSSProperties => ({ backgroundImage: picture(name), backgroundSize: `${nx * 100}% ${ny * 100}%`, backgroundPosition: `${(i / (nx - 1)) * 100}% ${(j / (ny - 1)) * 100}%` });
const order: string[] = [...parts, ...strays].map((p) => p.id), row = (kind: string) => engines.findIndex((e) => e.id === kind);
/** A part of this engine, or something that does not belong in the box. */
export const PartPicture = ({ kind, part, className }: { kind: string; part: string; className?: string }) => <span aria-hidden className={clsx("block aspect-square", className)} style={cell("parts", order.indexOf(part), row(kind), order.length, engines.length)} />;
/** The whole engine on its table, or the bare block. */
export const EnginePicture = ({ kind, bare, className }: { kind: string; bare?: boolean; className?: string }) => <span aria-hidden data-engine={kind} className={clsx("block aspect-[440/340]", className)} style={cell("engines", row(kind), bare ? 0 : 1, engines.length, 2)} />;

export type BenchHandle = { run: (rev: (seconds: number) => number, seconds: number) => void };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The engine on the bench. Drag it, press the round button or use the arrows. Without 3D in the browser it stays a picture. The parent gives the size. */
export function Bench3D({ kind, on, name, ref }: { kind: string; on: string[]; name: string; ref?: Ref<BenchHandle> }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), viewer = useRef<Viewer | null>(null), latest = useRef({ kind, on }), from = useRef<{ id: number; x: number; y: number; at: number; v: number } | null>(null), [status, setStatus] = useState<"loading" | "ready" | "none">("loading"), [angle, setAngle] = useState(0), key = on.join();
  useImperativeHandle(ref, () => ({ run: (rev, seconds) => viewer.current?.run(rev, seconds) }), []);
  useEffect(() => {
    let off = false; const el = canvas.current!;
    import("../../../scripts/bench/live.js").then(({ createBench }) => createBench(el, { calm: calm(), onTurn: setAngle })).then((v) => { if (off) return v.dispose(); viewer.current = v; v.show(latest.current.kind, latest.current.on); setStatus("ready"); }).catch((e) => { console.warn(e); if (!off) setStatus("none"); });
    return () => { off = true; viewer.current?.dispose(); viewer.current = null; };
  }, []);
  useEffect(() => { latest.current = { kind, on: key ? key.split(",") : [] }; viewer.current?.show(kind, latest.current.on); }, [kind, key]);
  const down = (e: PointerEvent) => { if (from.current || !viewer.current) return; canvas.current!.setPointerCapture(e.pointerId); from.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, v: 0 }; viewer.current.drag(0, 0); };
  const move = (e: PointerEvent) => { const f = from.current; if (f?.id !== e.pointerId) return; const dx = (e.clientX - f.x) * -0.5, dy = (e.clientY - f.y) * 0.3, dt = Math.max(1, e.timeStamp - f.at); viewer.current?.drag(dx, dy); from.current = { id: f.id, x: e.clientX, y: e.clientY, at: e.timeStamp, v: f.v * 0.6 + (dx / dt) * 400 }; };
  const up = (e: PointerEvent) => { const f = from.current; if (f?.id !== e.pointerId) return; from.current = null; viewer.current?.release(!calm() && e.timeStamp - f.at < 60 ? f.v : 0); };
  return (
    <div className="absolute inset-0 select-none">
      {status !== "ready" && <EnginePicture kind={kind} bare={on.length < parts.length} className="absolute inset-0 m-auto h-[92%] max-w-full" />}
      <canvas ref={canvas} data-status={status} data-on={key} tabIndex={status === "ready" ? 0 : -1} role="slider" aria-label={t(`Putar ${name}`, `Turn the ${name}`)} aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle} aria-valuetext={t(`${angle} derajat`, `${angle} degrees`)} className={clsx("absolute inset-0 size-full touch-none rounded-md focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-accent", status === "ready" ? "cursor-grab active:cursor-grabbing" : "invisible")}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => { const d = { ArrowLeft: 20, ArrowRight: -20 }[e.key]; if (d) { e.preventDefault(); viewer.current?.turnBy(d); } }} />
      {status === "loading" && <p role="status" className="absolute inset-x-0 bottom-1 text-center text-sm font-bold">{t("Menyiapkan 3D", "Preparing 3D")}</p>}
      {status === "none" && <p className="absolute inset-x-2 bottom-1 rounded-md bg-surface/90 px-2 py-1 text-sm">{t("Browser ini tidak bisa menampilkan 3D, jadi mesinnya tampil sebagai gambar.", "This browser cannot show 3D, so the engine appears as a picture.")}</p>}
      {status === "ready" && <button type="button" aria-label={t("Putar mesin", "Turn the engine")} title={t("Putar mesin", "Turn the engine")} onClick={() => viewer.current?.turnBy(45)} className="gloss-cta absolute right-2 bottom-2 grid h-11 w-13 place-items-center rounded-[50%] text-on-cta hover:brightness-108 active:translate-y-0.5"><TurnIcon className="size-7" /></button>}
    </div>
  );
}
