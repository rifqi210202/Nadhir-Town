"use client";
import clsx from "clsx";
import { Check, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { api } from "@/game/api";
import type { OwnedCar } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { brandOf, lampLook, lamps, workOf, type BrandId, type CarLamps, type GearId, type Job, type LampId, type ToolId, type WorkId } from "@/game/volt";
import { CarSprite } from "./car-sprite";
import { PhotoSign } from "./shop-sign";
import sheet from "./volt-sheet.json";

type Live = typeof import("../../../scripts/volt/live.js");
type Shop = ReturnType<Live["createVoltShop"]>;
type Seen = Parameters<Shop["show"]>[0][number];
type Worn = { look: Seen["look"]; skin?: HTMLCanvasElement | null };
type Dress = (c: OwnedCar) => Promise<Worn>;
const url = (name: string) => `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}volt/${name}.webp)`, [W, H] = sheet.size, part = (v: number) => `${v * 100}%`;
const Cut = ({ name, x, y, cols, rows, className, ...more }: { name: string; x: number; y: number; cols: number; rows: number; className?: string } & Record<`data-${string}`, string | number>) => <span aria-hidden {...more} className={clsx("block aspect-square bg-no-repeat", className)} style={{ backgroundImage: url(name), backgroundSize: `${cols * 100}% ${rows * 100}%`, backgroundPosition: `${(x / (cols - 1)) * 100}% ${(y / (rows - 1)) * 100}%` }} />;
/** The order on the sheet, see KINDS in scripts/volt/tools.js. */
const tools: ToolId[] = ["meter", "battery", "alternator", "fuse", "harness", "motor", "scanner", "horn", "plug", "sensor", "key", "polisher"], special: GearId[] = ["scanner", "robot", "solar", "neon", "lounge", "recycle"];
/** Pictures of the 3D models: a tool, something that only gems buy, or a lamp in one of its four qualities. */
export const ToolPicture = ({ id, className }: { id: ToolId; className?: string }) => <Cut name="tools" x={tools.indexOf(id) % 6} y={Math.floor(tools.indexOf(id) / 6)} cols={6} rows={3} data-tool={id} className={className} />;
export const GearPicture = ({ id, className }: { id: GearId; className?: string }) => <Cut name="tools" x={special.indexOf(id)} y={2} cols={6} rows={3} data-gear={id} className={className} />;
export const LampPicture = ({ id, tier, className }: { id: LampId; tier: number; className?: string }) => <Cut name="lamps" x={lamps.findIndex((l) => l.id === id)} y={tier} cols={9} rows={4} data-lamp={id} className={className} />;
/** What a job needs. */
export function WorkPicture({ work, brand, className }: { work: WorkId; brand?: BrandId; className?: string }) { const x = workOf(work); return x.lamp ? <LampPicture id={x.lamp.id} tier={brandOf(brand ?? "bosch").tier} className={className} /> : <ToolPicture id={"tool" in x ? x.tool : "meter"} className={className} />; }

/** The light a car gives with these lamps, for the 3D. */
const whites = ["#ffe9b0", "#ffffff", "#d9ecff"];
export function lightsOf(a: CarLamps | undefined): Parameters<ReturnType<Live["createLampStage"]>["show"]>[0]["on"] {
  const one = (id?: BrandId, c?: string) => { if (!id) return; const b = brandOf(id); return { c: b.tier === 3 ? b.glow : c ?? whites[b.tier], k: 0.15 + (b.light / 100) ** 2 }; }, front = a?.proj ?? a?.head;
  return { front: one(front) ?? { c: "#ffdf9a", k: 0.28 }, fog: one(a?.fog, "#ffd23f"), drl: one(a?.drl), sign: a?.sign && { c: "#ff9a1f", k: brandOf(a.sign).light / 100 }, stop: a?.stop ? { c: "#ff2a2a", k: brandOf(a.stop).light / 100 } : { c: "#ff2a2a", k: 0.2 }, cabin: one(a?.cabin), under: a?.under && { c: brandOf(a.under).glow, k: brandOf(a.under).light / 100 }, bar: one(a?.bar) };
}

/** A picture of a car is 3.3 metres wide, and its middle stands at 70.4% of the height, see tow-art.tsx. */
const WIDE = 3.3 * sheet.metre, HIGH = (WIDE * 0.875 * W) / H;
/** The picture of the shop with the cars in it: until the 3D is there, and where the browser cannot show it. */
const Photo = ({ sign, jobs, cars }: { sign?: string; jobs: Job[]; cars: OwnedCar[] }) => <div aria-hidden className="relative w-full bg-cover" style={{ aspectRatio: `${W} / ${H}`, backgroundImage: url("station") }}><PhotoSign id="volt" name={sign} />{[...jobs].sort((a, b) => sheet.bays[a.bay - 1][1] - sheet.bays[b.bay - 1][1]).map((j) => { const [x, y] = sheet.bays[j.bay - 1], own = cars.find((c) => c.id === j.car); return <div key={j.bay} className="absolute" style={{ left: part(x - WIDE / 2), top: part(y - HIGH * 0.704), width: part(WIDE) }}><CarSprite small model={j.v} paint={j.paint} rim={own?.rim} fit={own?.fit} view="front" /><WorkPicture work={j.work} brand={j.brand} className="absolute right-0 bottom-0 w-1/3" /></div>; })}</div>;

const round = "gloss-plain grid size-11 place-items-center rounded-pill text-ink shadow-pop hover:brightness-97 short:size-10";
/** S203. The car electrics shop in 3D, with the number and the progress of every bay over it. Drag to look around, or go to one row. */
export function VoltView({ sign, jobs, cars, now, dress }: { /** The name you gave it. */ sign?: string; jobs: Job[]; /** Your own cars, for those that are in the shop. */ cars: OwnedCar[]; now: number; dress: Dress }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Shop | null>(null), latest = useRef<Seen[]>([]), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), [row, setRow] = useState(0), [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  const fresh = useRef({ jobs, cars, dress }), key = JSON.stringify(jobs), word = useRef(sign); useEffect(() => { fresh.current = { jobs, cars, dress }; }); useEffect(() => { word.current = sign; scene.current?.name(sign); }, [sign]);
  useEffect(() => {
    let off = false; const { jobs, cars, dress } = fresh.current;
    Promise.all(jobs.map(async (j): Promise<Seen> => { const own = cars.find((c) => c.id === j.car), worn = own && (await dress(own).catch(() => null)), x = workOf(j.work), b = j.brand && brandOf(j.brand); return { key: `${j.bay}-${j.start}`, bay: j.bay, id: j.id, v: j.v, look: worn?.look ?? { model: j.v, paint: j.paint, ...(x.lamp && lampLook({ [x.lamp.id]: j.brand })) }, skin: worn?.skin, tool: "tool" in x ? x.tool : "meter", lamp: x.lamp?.id, tier: b ? b.tier : 0, glow: b ? b.glow : "#37e0c0", crew: j.crew, start: j.start, end: j.end }; })).then((l) => { if (off) return; latest.current = l; scene.current?.show(l); });
    return () => { off = true; };
  }, [key]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      const [{ createVoltShop }] = await Promise.all([import("../../../scripts/volt/live.js"), document.fonts.load('40px "Lilita One"').catch(() => null)]); if (off || !canvas.current) return;
      const s = await createVoltShop(canvas.current, { calm, onView: (l) => !off && setSpots(l) }); if (off) return s.dispose(); scene.current = s; s.name(word.current); s.show(latest.current);
      const tick = (frame: number) => { s.draw(api.now(), frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d");
    })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const move = (e: PointerEvent) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag((e.clientX - f.x) * 0.35, (e.clientY - f.y) * 0.3); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }, stop = () => { finger.current = null; };
  const live = show === "3d" && spots.length > 0, busy = jobs.filter((j) => now < j.end).length, go = (n: number) => { setRow(n); scene.current?.row(n); };
  return (<>
    <div data-testid="volt-view" data-show={show} data-row={row} className={clsx("relative overflow-hidden rounded-lg border-3 border-hud bg-[#8ed65f] select-none", show === "3d" && "h-[clamp(16rem,46dvh,32rem)] short:h-[62dvh]")}>
      <canvas ref={canvas} role="img" aria-label={t(`Bengkel kelistrikan 3D: ${busy} mobil sedang dikerjakan`, `The electrics shop in 3D: ${busy} ${busy === 1 ? "car is" : "cars are"} being worked on`)} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show === "flat" && "hidden")}
        onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
      {show !== "3d" && <Photo sign={sign} jobs={jobs} cars={cars} />}
      {jobs.map((j) => { const i = j.bay - 1, [x, y] = live ? [spots[i].x, spots[i].y] : [sheet.bays[i][0], sheet.bays[i][1] - 0.15], done = now >= j.end, p = Math.max(0, Math.min(1, (now - j.start) / (j.end - j.start))); if (x < 0.02 || x > 0.98 || y < 0.02 || y > 0.98 || (live && row && Math.floor(i / 5) !== row - 1)) return null; return (
        <span key={j.bay} aria-hidden data-bay={j.bay} data-state={done ? "done" : "work"} className={clsx("pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-pill border-2 border-surface px-1.5 text-xs leading-5 font-bold shadow-pop", done ? "bg-success text-on-success" : "bg-hud text-on-hud")} style={{ left: part(x), top: part(y) }}>{done ? <Check className="size-3.5" strokeWidth={4} /> : <span className={clsx("h-1.5 w-5 overflow-hidden rounded-pill bg-white/30 md:w-9", !row && "max-md:hidden short:hidden")}><span className="block h-full rounded-pill bg-coins" style={{ width: part(p) }} /></span>}{j.bay}</span>); })}
      {show === "3d" && <><div role="group" aria-label={t("Lihat baris", "Look at a row")} className="absolute top-2 left-2 flex gap-1">{[t("Semua", "All"), "A", "B"].map((n, i) => <button key={n} type="button" data-row-pick={i} aria-pressed={row === i} aria-label={i ? t(`Baris ${n}, tempat ${i * 5 - 4} sampai ${i * 5}`, `Row ${n}, bays ${i * 5 - 4} to ${i * 5}`) : undefined} onClick={() => go(i)} className={clsx("h-10 min-w-10 rounded-pill border-2 border-surface px-3 text-sm font-bold shadow-pop", row === i ? "bg-accent text-on-accent" : "bg-surface text-accent")}>{n}</button>)}</div>
        <div className="absolute right-2 bottom-2 flex gap-1.5"><button type="button" className={round} aria-label={t("Perkecil", "Zoom out")} onClick={() => scene.current?.zoom(1 / 1.35)}><ZoomOut aria-hidden className="size-5" /></button><button type="button" className={round} aria-label={t("Perbesar", "Zoom in")} onClick={() => scene.current?.zoom(1.35)}><ZoomIn aria-hidden className="size-5" /></button><button type="button" className={round} aria-label={t("Kembali ke pandangan awal", "Back to the first view")} onClick={() => scene.current?.home()}><RotateCcw aria-hidden className="size-5" /></button></div></>}
    </div>
    {show === "flat" && <p className="mt-1 text-center text-xs text-muted">{t("Browser ini tidak bisa menampilkan 3D, jadi bengkelnya tampil sebagai gambar.", "This browser cannot show 3D, so you see a picture.")}</p>}
  </>);
}

/** S205. A car of your own at night in 3D, with these lamps switched on. Drag to walk around it. */
export function LampStage({ car, lamps: on, dress, className, children }: { car: OwnedCar; lamps?: CarLamps; dress: Dress; className?: string; children?: ReactNode }) {
  const { t } = useLang(), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<ReturnType<Live["createLampStage"]> | null>(null), latest = useRef<Parameters<ReturnType<Live["createLampStage"]>["show"]>[0] | null>(null), finger = useRef<{ id: number; x: number; y: number } | null>(null), [show, setShow] = useState<"" | "3d" | "flat">(""), clothes = useRef({ car, dress }), key = JSON.stringify([car.id, car.paint, car.rim, car.fit, on]);
  useEffect(() => { clothes.current = { car, dress }; });
  useEffect(() => { let off = false; const { car, dress } = clothes.current, on = (JSON.parse(key) as [string, string, string, unknown, CarLamps?])[4], put = (w: Worn) => { if (off) return; latest.current = { key: JSON.stringify([car.id, car.paint, car.rim, car.fit]), look: w.look, skin: w.skin, on: lightsOf(on) }; scene.current?.show(latest.current); }; dress({ ...car, lamps: on }).then(put, () => put({ look: { model: car.model, paint: car.paint } })); return () => { off = true; }; }, [key]);
  useEffect(() => {
    let off = false, id = 0; const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => { const { createLampStage } = await import("../../../scripts/volt/live.js"); if (off || !canvas.current) return; const s = await createLampStage(canvas.current, { calm }); if (off) return s.dispose(); scene.current = s; if (latest.current) s.show(latest.current); const tick = (frame: number) => { s.draw(frame); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); setShow("3d"); })().catch((e) => { if (off) return; console.warn(e); setShow("flat"); });
    return () => { off = true; cancelAnimationFrame(id); scene.current?.dispose(); scene.current = null; };
  }, []);
  const stop = () => { finger.current = null; scene.current?.hold(false); }, beam = lightsOf(on).front!;
  return <div data-testid="lamp-stage" data-show={show} className={clsx("relative overflow-hidden rounded-lg border-3 border-hud bg-[#0e1430] select-none", className)}>
    <canvas ref={canvas} role="img" aria-label={t("Mobilmu di malam hari dengan lampu ini menyala", "Your car at night with these lamps on")} className={clsx("absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing", show === "flat" && "hidden")}
      onPointerDown={(e) => { if (finger.current || e.button) return; e.currentTarget.setPointerCapture(e.pointerId); finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }} onPointerMove={(e) => { const f = finger.current; if (f?.id !== e.pointerId) return; scene.current?.drag(e.clientX - f.x, e.clientY - f.y); finger.current = { id: f.id, x: e.clientX, y: e.clientY }; }} onPointerUp={stop} onPointerCancel={stop} />
    {show !== "3d" && <div className="absolute inset-0 grid place-items-center" style={{ backgroundImage: `radial-gradient(ellipse at 30% 70%, ${beam.c}${Math.round(Math.min(0.8, beam.k * 0.6) * 255).toString(16).padStart(2, "0")}, transparent 60%)` }}><CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={{ ...car.fit, ...lampLook(on).lights && { lights: lampLook(on).lights } }} className="max-h-full w-64 max-w-[80%]" /></div>}
    {children}
  </div>;
}
