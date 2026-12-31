"use client";
import clsx from "clsx";
import { Check, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { gasOf, lookOf, serviceOf, vehicleOf, type Job, type ToolId } from "@/game/ac";
import { api } from "@/game/api";
import { useLang } from "@/game/i18n";
import sheet from "./ac-sheet.json";
import { CarSprite } from "./car-sprite";
import { cut, WorkPicture } from "./work-art";
import { PhotoSign } from "./shop-sign";

type Scene = ReturnType<typeof import("../../../scripts/ac/live.js").createAcShop>;
const url = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}ac/${name}.webp)`, [W, H] = sheet.size, part = (v: number) => `${v * 100}%`;
/** The order of the pictures on the sheet, see KINDS in scripts/ac/tools.js: six in the first row, five in the second. */
const order: (ToolId | "cylinder")[] = ["gauge", "machine", "filter", "foam", "vacuum", "condenser", "compressor", "blower", "roof", "hoist", "cylinder"];
/** A picture of the 3D model of a tool. */
export function ToolPicture({ id, className }: { id: ToolId | "cylinder"; className?: string }) { const i = order.indexOf(id); return <span aria-hidden data-tool={id} className={clsx("block aspect-square bg-no-repeat", className)} style={{ backgroundImage: url("tools"), backgroundSize: "600% 200%", backgroundPosition: `${(i % 6) * 20}% ${Math.floor(i / 6) * 100}%` }} />; }
/** Any vehicle of a customer from the front corner: a car, a truck, an angkot, a van or a coach. */
export function VehiclePicture({ v, paint, className }: { v: string; paint: string; className?: string }) { const look = lookOf(v); return look ? <WorkPicture {...look} className={clsx("w-full", className)} /> : <CarSprite small model={v} paint={paint} view="front" className={className} />; }

/** A picture of a car is 3.3 metres wide, and its middle stands at 70.4% of the height, see tow-art.tsx. */
const box = (v: string) => { const look = lookOf(v), c = look ? cut[look.type] : { wide: 3.3, tall: 0.875, x: 0.5, y: 0.704 }, w = c.wide * sheet.metre; return { w, x: w * c.x, y: ((w * c.tall * W) / H) * c.y }; };
/** The picture of the shop with the vehicles in it: until the 3D is there, and where the browser cannot show it. */
export function AcPhoto({ sign, jobs, className }: { sign?: string; jobs: Job[]; className?: string }) {
  return <div aria-hidden className={clsx("relative bg-cover", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: url("station") }}><PhotoSign id="ac" name={sign} />{[...jobs].sort((a, b) => sheet.bays[a.bay - 1][1] - sheet.bays[b.bay - 1][1]).map((j) => { const [x, y] = sheet.bays[j.bay - 1], b = box(j.v); return <div key={j.id} className="absolute" style={{ left: part(x - b.x), top: part(y - b.y), width: part(b.w) }}><VehiclePicture v={j.v} paint={j.paint} /><ToolPicture id={serviceOf(j.service).tool} className="absolute right-0 bottom-0 w-1/3" /></div>; })}</div>;
}

const rows = ["A", "B", "C", "D"];
/** S190. The AC shop in 3D, with the number and the progress of every bay over it. Drag to look around, or go to one row. */
export function AcView({ sign, jobs, now, className }: { /** The name you gave it. */ sign?: string; jobs: Job[]; now: number; className?: string }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), [row, setRow] = useState(0), [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  const cars = useMemo(() => jobs.map((j) => ({ ...j, look: lookOf(j.v), tool: serviceOf(j.service).tool, gas: gasOf(j.v) })), [jobs]), latest = useRef(cars);
  const word = useRef(sign); useEffect(() => { word.current = sign; scene.current?.name(sign); }, [sign]);
  useEffect(() => { latest.current = cars; scene.current?.show(cars); }, [cars]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [{ createAcShop }] = await Promise.all([import("../../../scripts/ac/live.js"), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off || !canvas.current) return;
      const s = await createAcShop(canvas.current, { calm, onView: (l) => !off && setSpots(l) }); if (off) return s.dispose(); scene.current = s; s.name(word.current); s.show(latest.current);
      const tick = (frame: number) => { s.draw(api.now(), frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d");
    })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag((e.clientX - f.x) * 0.35, (e.clientY - f.y) * 0.3); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }, stop = () => { finger.current = null; };
  const live = show === "3d" && spots.length > 0, tool = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97", busy = jobs.filter((j) => now < j.end).length, go = (n: number) => { setRow(n); scene.current?.row(n); };
  return (<>
    <div data-testid="ac-view" data-show={show} data-row={row} className={clsx("relative overflow-hidden rounded-lg border-3 border-hud bg-[#8ed65f] select-none", show === "3d" ? "h-[clamp(16rem,48dvh,33rem)] short:h-[62dvh]" : "", className)}>
      <canvas ref={canvas} role="img" aria-label={t(`Bengkel AC 3D: ${busy} kendaraan sedang diservis`, `The AC shop in 3D: ${busy} ${busy === 1 ? "vehicle is" : "vehicles are"} being serviced`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show === "flat" && "hidden")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <AcPhoto sign={sign} jobs={jobs} className="w-full" />}
      {jobs.map((j) => { const i = j.bay - 1, [x, y] = live ? [spots[i].x, spots[i].y] : [sheet.bays[i][0], sheet.bays[i][1] - 0.13], done = now >= j.end, p = Math.max(0, Math.min(1, (now - j.start) / (j.end - j.start))); if (x < 0.02 || x > 0.98 || y < 0.02 || y > 0.98 || (live && row && Math.floor(i / 5) !== row - 1)) return null; const near = live && row > 0; return (
        <span key={j.id} aria-hidden data-bay={j.bay} data-state={done ? "done" : "work"} className={clsx("pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-pill border-2 border-surface px-1.5 text-xs leading-5 font-bold shadow-pop", !near && "max-md:flex-col-reverse max-md:gap-0.5 max-md:px-1 max-md:pb-0.5 max-md:leading-3 short:flex-col-reverse short:gap-0.5 short:px-1 short:pb-0.5 short:leading-3", done ? "bg-success text-on-success" : "bg-hud text-on-hud")} style={{ left: part(x), top: part(y) }}>{done ? <Check className="size-3.5" strokeWidth={4} /> : <span className={clsx("h-1.5 overflow-hidden rounded-pill bg-white/30", near ? "w-7 md:w-9" : "w-4 max-md:h-1 md:w-7 short:h-1 short:w-4!")}><span className="block h-full rounded-pill bg-coins" style={{ width: part(p) }} /></span>}{j.bay}</span>); })}
      {show === "3d" && <><div role="group" aria-label={t("Lihat baris", "Look at a row")} className="absolute top-2 left-2 flex gap-1"><button type="button" data-row-pick={0} aria-pressed={!row} onClick={() => go(0)} className={clsx("h-10 rounded-pill border-2 border-surface px-3 text-sm font-bold shadow-pop", row ? "bg-surface text-accent" : "bg-accent text-on-accent")}>{t("Semua", "All")}</button>{rows.map((n, i) => <button key={n} type="button" data-row-pick={i + 1} aria-pressed={row === i + 1} aria-label={t(`Baris ${n}, tempat ${i * 5 + 1} sampai ${i * 5 + 5}`, `Row ${n}, bays ${i * 5 + 1} to ${i * 5 + 5}`)} onClick={() => go(i + 1)} className={clsx("size-10 rounded-pill border-2 border-surface text-sm font-bold shadow-pop", row === i + 1 ? "bg-accent text-on-accent" : "bg-surface text-accent")}>{n}</button>)}</div>
        <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Kembali ke pandangan awal", "Back to the first view")} onClick={() => scene.current?.home()}><RotateCcw aria-hidden className="size-5" /></button></div></>}
    </div>
    {show === "flat" && <p className="mt-1 text-center text-xs text-muted">{t("Browser ini tidak bisa menampilkan 3D, jadi bengkelnya tampil sebagai gambar.", "This browser cannot show 3D, so you see a picture.")}</p>}
  </>);
}
/** For a small picture where the name of the vehicle is said elsewhere. */
export const vehicleName = (v: string) => vehicleOf(v).name;
