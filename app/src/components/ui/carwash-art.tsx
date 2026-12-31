"use client";
import clsx from "clsx";
import { Check, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { api } from "@/game/api";
import type { Wash } from "@/game/carwash";
import { useLang } from "@/game/i18n";
import { CarSprite } from "./car-sprite";
import sheet from "./carwash-sheet.json";
import { PhotoSign } from "./shop-sign";

type Scene = ReturnType<typeof import("../../../scripts/carwash/live.js").createCarWash>;
const [W, H] = sheet.size, photo = `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}carwash/station.webp)`, part = (v: number) => `${v * 100}%`;
/** A picture of a car is 3.3 metres wide, and its middle stands at 70.4% of the height, see tow-art.tsx. */
const WIDE = 3.3 * sheet.metre, HIGH = WIDE * 0.875 * (W / H), GROUND = 0.704;

/** The picture of the station with the cars on it: until the 3D is there, and where the browser cannot show it. */
export function CarWashPhoto({ sign, cars, now, className }: { sign?: string; cars: Wash[]; now: number; className?: string }) {
  return <div aria-hidden className={clsx("relative bg-cover", className)} style={{ aspectRatio: `${W} / ${H}`, backgroundImage: photo }}><PhotoSign id="wash" name={sign} />{[...cars].sort((a, b) => sheet.bays[a.bay - 1][1] - sheet.bays[b.bay - 1][1]).map((c) => { const [x, y] = sheet.bays[c.bay - 1], on = now < c.end; return (
    <div key={c.id} className="absolute" style={{ left: part(x - WIDE / 2), top: part(y - HIGH * GROUND), width: part(WIDE) }}><CarSprite small model={c.model} paint={c.paint} view="front" />{on && <span className="absolute inset-x-[22%] top-[26%] bottom-[34%] rounded-[45%] bg-[radial-gradient(circle_at_20%_45%,#fff_0_16%,transparent_17%),radial-gradient(circle_at_48%_28%,#fff_0_20%,transparent_21%),radial-gradient(circle_at_75%_52%,#fff_0_17%,transparent_18%),radial-gradient(circle_at_42%_72%,#e6f6ff_0_15%,transparent_16%)]" />}</div>); })}</div>;
}

/** S157. The car wash in 3D, with the number and the progress of every bay over it. Drag to look around. */
export function CarWashView({ sign, cars, now, className }: { /** The name you gave it. */ sign?: string; cars: Wash[]; now: number; className?: string }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null), latest = useRef(cars), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  const word = useRef(sign); useEffect(() => { word.current = sign; scene.current?.name(sign); }, [sign]);
  useEffect(() => { latest.current = cars; scene.current?.show(cars); }, [cars]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [{ createCarWash }] = await Promise.all([import("../../../scripts/carwash/live.js"), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off || !canvas.current) return;
      const s = await createCarWash(canvas.current, { calm, onView: (l) => !off && setSpots(l) }); if (off) return s.dispose(); scene.current = s; s.name(word.current); s.show(latest.current);
      const tick = (frame: number) => { s.draw(api.now(), frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d");
    })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag((e.clientX - f.x) * 0.35, (e.clientY - f.y) * 0.3); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }, stop = () => { finger.current = null; };
  const live = show === "3d" && spots.length > 0, tool = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97";
  const busy = cars.filter((c) => now < c.end).length;
  return (<>
    <div data-testid="carwash-view" data-show={show} className={clsx("relative overflow-hidden rounded-lg border-3 border-hud bg-[#86d45a] select-none", show === "3d" ? "h-[clamp(15rem,46dvh,31rem)] short:h-[62dvh]" : "", className)}>
      <canvas ref={canvas} role="img" aria-label={t(`Tempat cuci mobil 3D: ${busy} mobil sedang dicuci`, `The car wash in 3D: ${busy} ${busy === 1 ? "car is" : "cars are"} being washed`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show === "flat" && "hidden")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <CarWashPhoto sign={sign} cars={cars} now={now} className="w-full" />}
      {cars.map((c) => { const [x, y] = live ? [spots[c.bay - 1].x, spots[c.bay - 1].y] : [sheet.bays[c.bay - 1][0], sheet.bays[c.bay - 1][1] - 0.2], done = now >= c.end, p = Math.max(0, Math.min(1, (now - c.start) / (c.end - c.start))); if (x < 0.02 || x > 0.98 || y < 0.02 || y > 0.98) return null; return (
        <span key={c.id} aria-hidden data-bay={c.bay} data-state={done ? "done" : "wash"} className={clsx("pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-pill border-2 border-surface px-1.5 text-xs leading-5 font-bold shadow-pop max-md:flex-col-reverse max-md:gap-0.5 max-md:px-1 max-md:pb-0.5 max-md:leading-3", done ? "bg-success text-on-success" : "bg-hud text-on-hud")} style={{ left: part(x), top: part(y) }}>{done ? <Check className="size-3.5" strokeWidth={4} /> : <span className="h-1.5 w-4 overflow-hidden rounded-pill bg-white/30 max-md:h-1 md:w-9"><span className="block h-full rounded-pill bg-coins" style={{ width: part(p) }} /></span>}{c.bay}</span>); })}
      {show === "3d" && <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" className={tool} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button><button type="button" className={tool} aria-label={t("Kembali ke pandangan awal", "Back to the first view")} onClick={() => scene.current?.home()}><RotateCcw aria-hidden className="size-5" /></button></div>}
    </div>
    {show === "flat" && <p className="mt-1 text-center text-xs text-muted">{t("Browser ini tidak bisa menampilkan 3D, jadi tempatnya tampil sebagai gambar.", "This browser cannot show 3D, so you see a picture.")}</p>}
  </>);
}
