"use client";
import clsx from "clsx";
import { Home, Minus, Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useLang } from "@/game/i18n";

/** How wide the map is on a phone, on a computer, and on a phone on its side, in rem. The first step is the whole map at once, but on its side that would be too small to press. */
const STEPS = [[0, 0, 28], [78, 112, 78], [112, 160, 112]] as const;
/** A map larger than its window. A finger scrolls it like any page, a mouse drags it, and the keyboard and a wheel work by themselves. `ratio` is width over height; `home` is the place to start from, in parts of the map. */
export function DragMap({ ratio, home, start, className, children }: { ratio: number; home: { x: number; y: number }; /** Where the map opens, if not at home. */ start?: { x: number; y: number }; className?: string; children: ReactNode }) {
  const { t } = useLang(), view = useRef<HTMLDivElement>(null), town = useRef<HTMLDivElement>(null), [step, setStep] = useState(1), aim = useRef(start ?? home), drag = useRef<{ x: number; y: number; left: number; top: number; far: boolean } | null>(null), dragged = useRef(false), [held, setHeld] = useState(false);
  const show = (to: { x: number; y: number }, smooth = false) => { const v = view.current, m = town.current; if (!v || !m) return; v.scrollTo({ left: m.offsetLeft + to.x * m.offsetWidth - v.clientWidth / 2, top: m.offsetTop + to.y * m.offsetHeight - v.clientHeight / 2, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" }); };
  /** What lies in the middle of the window stays there when the map grows or shrinks. */
  const zoom = (to: number) => { const v = view.current!, m = town.current!; if (step) aim.current = { x: (v.scrollLeft + v.clientWidth / 2 - m.offsetLeft) / m.offsetWidth, y: (v.scrollTop + v.clientHeight / 2 - m.offsetTop) / m.offsetHeight }; setStep(to); };
  useLayoutEffect(() => { show(aim.current); }, [step]);
  const wide = (n: number) => `max(min(100cqw, ${ratio} * (100cqh - 2.5rem)), ${n}rem)`, tool = "grid size-11 place-items-center rounded-pill border-3 border-surface bg-accent text-on-accent shadow-pop transition hover:brightness-110 disabled:opacity-45 short:size-10";
  return (
    <div className="relative">
      <div ref={view} data-testid="map-view" data-step={step} tabIndex={0} role="group" aria-label={t("Peta kota, bisa digeser", "Map of the town, drag to move it")} style={{ containerType: "size" }} className={clsx("overflow-auto overscroll-contain rounded-md border-3 border-hud bg-[#d3e9f3] select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", held ? "cursor-grabbing" : step && "cursor-grab", className)}
        onPointerDown={(e) => { dragged.current = false; if (e.pointerType !== "mouse" || e.button) return; const v = e.currentTarget; drag.current = { x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop, far: false }; }}
        onPointerMove={(e) => { const d = drag.current, v = e.currentTarget; if (!d) return; if (!(e.buttons & 1)) { drag.current = null; setHeld(false); return; } const x = e.clientX - d.x, y = e.clientY - d.y; if (!d.far) { if (Math.hypot(x, y) < 5) return; d.far = dragged.current = true; v.setPointerCapture(e.pointerId); setHeld(true); } v.scrollLeft = d.left - x; v.scrollTop = d.top - y; }}
        onPointerUp={() => { drag.current = null; setHeld(false); }} onPointerCancel={() => { drag.current = null; setHeld(false); }} onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => { if (dragged.current) { dragged.current = false; e.preventDefault(); e.stopPropagation(); } }}>
        <div className="relative grid place-items-center overflow-hidden pt-10" /* room for the highest pin, which does not shrink with the map */ style={{ width: "max-content", minWidth: "100cqw", minHeight: "100cqh" }}>
          <div ref={town} data-testid="town" className="relative w-(--phone) md:w-(--desk) short:w-(--side)" style={{ aspectRatio: ratio, "--phone": wide(STEPS[step][0]), "--desk": wide(STEPS[step][1]), "--side": wide(STEPS[step][2]) } as React.CSSProperties}>{children}</div>
        </div>
      </div>
      <div className="absolute right-2 bottom-2 z-30 flex gap-1.5">
        <button type="button" className={tool} onClick={() => { if (step) show(home, true); else { aim.current = home; setStep(1); } }} aria-label={t("Ke garasimu di peta", "To your garage on the map")}><Home aria-hidden className="size-5" strokeWidth={2.75} /></button>
        <button type="button" className={tool} disabled={!step} onClick={() => zoom(step - 1)} aria-label={t("Perkecil peta", "Zoom out")}><Minus aria-hidden className="size-6" strokeWidth={3} /></button>
        <button type="button" className={tool} disabled={step === STEPS.length - 1} onClick={() => zoom(step + 1)} aria-label={t("Perbesar peta", "Zoom in")}><Plus aria-hidden className="size-6" strokeWidth={3} /></button>
      </div>
    </div>
  );
}
