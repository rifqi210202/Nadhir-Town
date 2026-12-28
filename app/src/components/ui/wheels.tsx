"use client";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { H, W, type CarLook, type CarView } from "./car-layers";
import places from "./car-wheels.json";
import { blur, seen, wheelArt, type Roll, type WheelArt } from "./wheel-art";

/** One clock for all wheels on the page. */
const all = new Set<(dt: number) => void>(); let frame = 0, last = 0;
const tick = (now: number) => { const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; all.forEach((f) => f(dt)); frame = all.size ? requestAnimationFrame(tick) : 0; };
const join = (f: (dt: number) => void) => { all.add(f); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } return () => { all.delete(f); }; };
const PER_METER = W / 3.3, CLOSE = 0.74;   // a close-up is 0.74 m wide, see closeUp in scripts/cars/scene.js

/** The two wheels on the near side, turning over the ones in the picture. The body lies on top and hides what it should. */
export function Wheels({ look, view, roll }: { look: CarLook; view: CarView; roll: RefObject<Roll> }) {
  const box = useRef<HTMLDivElement>(null), [art, setArt] = useState<WheelArt | null>(null), { model, rim, fit } = look, at = (places as Record<string, Partial<Record<CarView, number[]>>>)[model]?.[view];
  useEffect(() => { let off = false; void wheelArt(model, rim, fit?.tires).then((x) => { if (!off) setArt(x); }); return () => { off = true; }; }, [model, rim, fit?.tires]);
  // Before the first picture, so a wheel never shows empty or in another place.
  useLayoutEffect(() => {
    if (!art || !at) return; const wheels = [...box.current!.querySelectorAll<HTMLElement>("[data-wheel]")], turn = wheels.map((_, i) => i * 0.4), R = Math.hypot(at[4], at[5]) / PER_METER;
    for (const w of wheels) [art.sharp, art.smear].forEach((c, k) => { const g = (w.children[k] as HTMLCanvasElement).getContext("2d")!; g.clearRect(0, 0, 192, 192); g.drawImage(c, 0, 0); });
    const step = (dt: number) => { const { v, slip } = roll.current; wheels.forEach((el, i) => { const w = (i ? v : Math.max(v, slip)) / R; turn[i] = (turn[i] + seen(w) * dt) % (2 * Math.PI); el.style.transform = `rotate(${turn[i].toFixed(3)}rad)`; (el.children[1] as HTMLElement).style.opacity = blur(w).toFixed(2); }); }; step(0); return join(step);
  }, [art, at, roll]);
  if (!art || !at) return null;
  // From the middle of a wheel: one radius to the nose, and one down.
  const [ax, ay, bx, by] = at.slice(4), R = Math.hypot(ax, ay), wide = CLOSE * PER_METER, m = [ax, ay, bx, by].map((v) => v / R);
  return <div ref={box} aria-hidden className="absolute inset-0">{[0, 2].map((k) => (
    <div key={k} className="absolute" style={{ left: `${((at[k] - wide / 2) / W) * 100}%`, top: `${((at[k + 1] - wide / 2) / H) * 100}%`, width: `${(wide / W) * 100}%`, height: `${(wide / H) * 100}%`, transform: `matrix(${m.join(",")},0,0)` }}>
      <div data-wheel={k ? "front" : "rear"} className="relative size-full will-change-transform"><canvas width={192} height={192} className="absolute inset-0 size-full" /><canvas width={192} height={192} className="absolute inset-0 size-full opacity-0" /></div></div>))}</div>;
}
