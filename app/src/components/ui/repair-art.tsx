"use client";
import clsx from "clsx";
import { Check, Moon, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { lookOf } from "@/game/ac";
import { api } from "@/game/api";
import { useLang } from "@/game/i18n";
import { serviceOf, toolIds, type Job, type ToolId } from "@/game/repair";
import { VehiclePicture } from "./ac-art";
import sheet from "./repair-sheet.json";
import { PhotoSign } from "./shop-sign";
import { cut } from "./work-art";

type Scene = ReturnType<typeof import("../../../scripts/repair/live.js").createRepairShop>;
const url = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}repair/${name}.webp)`, [W, H] = sheet.size, part = (v: number) => `${v * 100}%`;
/** A picture of the 3D model of a tool: eight in a row, five rows, see KINDS in scripts/repair/tools.js. */
export function ToolPicture({ id, className }: { id: ToolId; className?: string }) { const i = toolIds.indexOf(id); return <span aria-hidden data-tool={id} className={clsx("block aspect-square bg-no-repeat", className)} style={{ backgroundImage: url("tools"), backgroundSize: "800% 500%", backgroundPosition: `${((i % 8) / 7) * 100}% ${Math.floor(i / 8) * 25}%` }} />; }

/** A picture of a car is 3.3 metres wide, and its middle stands at 70.4% of the height, see tow-art.tsx. */
const box = (v: string) => { const look = lookOf(v), c = look ? cut[look.type] : { wide: 3.3, tall: 0.875, x: 0.5, y: 0.704 }, w = c.wide * sheet.metre; return { w, x: w * c.x, y: ((w * c.tall * W) / H) * c.y }; };
/** The picture of the workshop with the vehicles in it: until the 3D is there, and where the browser cannot show it. */
const Photo = ({ sign, jobs }: { sign?: string; jobs: Job[] }) => <div aria-hidden className="relative w-full bg-cover" style={{ aspectRatio: `${W} / ${H}`, backgroundImage: url("station") }}><PhotoSign id="repair" name={sign} />{[...jobs].sort((a, b) => sheet.bays[a.bay - 1][1] - sheet.bays[b.bay - 1][1]).map((j) => { const [x, y] = sheet.bays[j.bay - 1], b = box(j.v); return <div key={j.id} className="absolute" style={{ left: part(x - b.x), top: part(y - b.y), width: part(b.w) }}><VehiclePicture v={j.v} paint={j.paint} /><ToolPicture id={serviceOf(j.work).tool} className="absolute right-0 bottom-0 w-1/3" /></div>; })}</div>;

const round = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97 short:size-10";
/** S208. The car workshop in 3D, with the number and the progress of every bay over it. Drag to look around, or go to one row. Without power it is night in there. */
export function RepairView({ sign, jobs, now, dark }: { /** The name you gave it. */ sign?: string; jobs: Job[]; now: number; dark?: boolean }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), [row, setRow] = useState(0), [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  const cars = useMemo(() => jobs.map((j) => ({ key: `${j.bay}-${j.start}`, bay: j.bay, id: j.id, v: j.v, look: lookOf(j.v), paint: j.paint, tool: serviceOf(j.work).tool, up: !!serviceOf(j.work).up, crew: j.crew, start: j.start, end: j.end })), [jobs]), latest = useRef(cars);
  const word = useRef(sign); useEffect(() => { word.current = sign; scene.current?.name(sign); }, [sign]);
  useEffect(() => { latest.current = cars; scene.current?.show(cars); }, [cars]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [{ createRepairShop }] = await Promise.all([import("../../../scripts/repair/live.js"), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off || !canvas.current) return;
      const s = await createRepairShop(canvas.current, { calm, onView: (l) => !off && setSpots(l) }); if (off) return s.dispose(); scene.current = s; s.name(word.current); s.show(latest.current);
      const tick = (frame: number) => { s.draw(api.now(), frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d");
    })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag((e.clientX - f.x) * 0.35, (e.clientY - f.y) * 0.3); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }, stop = () => { finger.current = null; };
  const live = show === "3d" && spots.length > 0, busy = jobs.filter((j) => now < j.end).length, go = (n: number) => { setRow(n); scene.current?.row(n); };
  return (<>
    <div data-testid="repair-view" data-show={show} data-row={row} data-dark={!!dark} className={clsx("relative overflow-hidden rounded-lg border-3 border-hud bg-[#8ed65f] select-none", show === "3d" && "h-[clamp(16rem,46dvh,32rem)] short:h-[62dvh]")}>
      <canvas ref={canvas} role="img" aria-label={t(`Bengkel mobil 3D: ${busy} kendaraan sedang dikerjakan`, `The workshop in 3D: ${busy} ${busy === 1 ? "vehicle is" : "vehicles are"} being worked on`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show === "flat" && "hidden")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <Photo sign={sign} jobs={jobs} />}
      {dark && <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-[#070d24]/70"><p className="flex items-center gap-2 rounded-pill bg-hud px-4 py-2 text-lg font-bold text-on-hud shadow-pop"><Moon aria-hidden className="size-6 text-coins" />{t("Mati listrik!", "Power cut!")}</p></div>}
      {jobs.map((j) => { const i = j.bay - 1, [x, y] = live ? [spots[i].x, spots[i].y] : [sheet.bays[i][0], sheet.bays[i][1] - 0.15], done = now >= j.end, p = Math.max(0, Math.min(1, (now - j.start) / (j.end - j.start))); if (x < 0.02 || x > 0.98 || y < 0.02 || y > 0.98 || (live && row && Math.floor(i / 5) !== row - 1)) return null; return (
        <span key={j.bay} aria-hidden data-bay={j.bay} data-state={done ? "done" : "work"} className={clsx("pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-pill border-2 border-surface px-1.5 text-xs leading-5 font-bold shadow-pop", done ? "bg-success text-on-success" : "bg-hud text-on-hud")} style={{ left: part(x), top: part(y) }}>{done ? <Check className="size-3.5" strokeWidth={4} /> : <span className={clsx("h-1.5 w-5 overflow-hidden rounded-pill bg-white/30 md:w-9", !row && "max-md:hidden short:hidden")}><span className="block h-full rounded-pill bg-coins" style={{ width: part(p) }} /></span>}{j.bay}</span>); })}
      {show === "3d" && <><div role="group" aria-label={t("Lihat baris", "Look at a row")} className="absolute top-2 left-2 flex gap-1">{[t("Semua", "All"), "A", "B"].map((n, i) => <button key={n} type="button" data-row-pick={i} aria-pressed={row === i} aria-label={i ? t(`Baris ${n}, tempat ${i * 5 - 4} sampai ${i * 5}`, `Row ${n}, bays ${i * 5 - 4} to ${i * 5}`) : undefined} onClick={() => go(i)} className={clsx("h-10 min-w-10 rounded-pill border-2 border-surface px-3 text-sm font-bold shadow-pop", row === i ? "bg-accent text-on-accent" : "bg-surface text-accent")}>{n}</button>)}</div>
        <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" className={round} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={round} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button><button type="button" className={round} aria-label={t("Kembali ke pandangan awal", "Back to the first view")} onClick={() => scene.current?.home()}><RotateCcw aria-hidden className="size-5" /></button></div></>}
    </div>
    {show === "flat" && <p className="mt-1 text-center text-xs text-muted">{t("Browser ini tidak bisa menampilkan 3D, jadi bengkelnya tampil sebagai gambar.", "This browser cannot show 3D, so you see a picture.")}</p>}
  </>);
}
