"use client";
import clsx from "clsx";
import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { DYNO, hpAt, nmAt, nmTop, rpmOf, shapeOf, type Pull } from "@/game/dyno";
import { useLang } from "@/game/i18n";

// Power and torque have different units, so each has its own panel. Both colors were checked for color-blind players on white and on the dark wall screen.
const HP = "#d9480f", NM = "#0b5fae", INK = "#26333f", FAINT = "#dbe3ea", W = 340, L = 38, R = 330, HIGH = [22, 142] as const, LOW = [178, 238] as const;
const share = (u: number) => (u - DYNO.from) / (1 - DYNO.from), across = (u: number) => L + share(u) * (R - L);
/** A round number at or above the value, that also halves nicely. */
const roof = (v: number) => { const base = 10 ** Math.floor(Math.log10(v)); return ([1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((k) => k * base >= v) ?? 10) * base; };
const steps = (to: number) => { const l: number[] = []; for (let u = DYNO.from; u < to; u += 0.01) l.push(u); l.push(to); return l; };

/** The sheet of the dyno: power above, torque below, over the same engine speeds. Point at it, or use the arrow keys, to read a value. */
export function DynoChart({ model, power, to = 1, was, className }: { model: string; power: number; /** How far the engine was taken. */ to?: number; /** The power before the upgrade. */ was?: number; className?: string }) {
  const { lang, t } = useLang(), [at, setAt] = useState<number | null>(null), id = useId(), n = (v: number) => Math.round(v).toLocaleString(lang === "id" ? "id-ID" : "en-US");
  const most = Math.max(power, was ?? 0), hpRoof = roof(most * 1.04), nmRoof = roof(nmTop(model, most, 1) * 1.04), peak = Math.min(to, shapeOf(model).peak);
  const y = (v: number, top: number, [a, b]: readonly [number, number]) => b - (v / top) * (b - a), line = (p: number, of: typeof hpAt, top: number, box: readonly [number, number], end: number) => steps(end).map((u, i) => `${i ? "L" : "M"}${across(u).toFixed(1)} ${y(of(model, p, u), top, box).toFixed(1)}`).join("");
  const read = (u: number) => { const inside = u <= to + 0.001; return `${n(rpmOf(model, u))} rpm: ${inside ? `${n(hpAt(model, power, u))} HP, ${n(nmAt(model, power, u))} Nm` : t("tidak diuji sampai sini", "not tested this far")}${was ? t(` (sebelum upgrade ${n(hpAt(model, was, u))} HP)`, ` (${n(hpAt(model, was, u))} HP before the upgrade)`) : ""}`; };
  const point = (e: PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(DYNO.from, Math.min(1, DYNO.from + ((((e.clientX - b.left) / b.width) * W - L) / (R - L)) * (1 - DYNO.from)))); };
  const keys = (e: KeyboardEvent) => { const d = { ArrowLeft: -0.02, ArrowRight: 0.02 }[e.key]; if (!d) return; e.preventDefault(); setAt((x) => Math.max(DYNO.from, Math.min(1, (x ?? peak) + d))); };
  const panel = (name: string, unit: string, box: readonly [number, number], top: number, color: string, of: typeof hpAt) => (
    <g>
      <text x={L} y={box[0] - 8} fontSize="11" fontWeight="700" fill={INK}>{name} ({unit})</text>
      {[0, 0.5, 1].map((k) => <g key={k}><path d={`M${L} ${y(k * top, top, box)}H${R}`} stroke={k ? FAINT : INK} strokeWidth="1" /><text x={L - 5} y={y(k * top, top, box) + 3.5} fontSize="10" textAnchor="end" fill={INK}>{n(k * top)}</text></g>)}
      {was && <path data-was d={line(was, of, top, box, 1)} fill="none" stroke={color} strokeOpacity=".65" strokeWidth="1.8" strokeDasharray="4 4" />}
      <path data-now d={line(power, of, top, box, to)} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" /></g>);
  const ticks = [0.2, 0.4, 0.6, 0.8, 1];
  return (
    <figure className={clsx("rounded-md border-2 border-line bg-surface p-2", className)}>
      <svg viewBox={`0 0 ${W} 262`} data-chart={model} role="slider" tabIndex={0} aria-label={t("Grafik tenaga dan torsi", "Chart of power and torque")} aria-valuemin={rpmOf(model, DYNO.from)} aria-valuemax={rpmOf(model, 1)} aria-valuenow={rpmOf(model, at ?? peak)} aria-valuetext={read(at ?? peak)} aria-describedby={id} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onKeyDown={keys} onBlur={() => setAt(null)} className="block w-full touch-pan-y rounded-sm focus-visible:outline-3 focus-visible:outline-accent">
        {panel(t("Tenaga", "Power"), "HP", HIGH, hpRoof, HP, hpAt)}{panel(t("Torsi", "Torque"), "Nm", LOW, nmRoof, NM, nmAt)}
        {ticks.map((u) => <text key={u} x={across(u)} y={254} fontSize="10" textAnchor={u === 1 ? "end" : "middle"} fill={INK}>{n(rpmOf(model, u))}{u === 1 ? " rpm" : ""}</text>)}
        <circle cx={across(peak)} cy={y(hpAt(model, power, peak), hpRoof, HIGH)} r="4.5" fill={HP} stroke="#fff" strokeWidth="2" />
        {at !== null && <g pointerEvents="none"><path d={`M${across(at)} ${HIGH[0]}V${LOW[1]}`} stroke={INK} strokeWidth="1" />{at <= to && <><circle cx={across(at)} cy={y(hpAt(model, power, at), hpRoof, HIGH)} r="4" fill={HP} stroke="#fff" strokeWidth="1.5" /><circle cx={across(at)} cy={y(nmAt(model, power, at), nmRoof, LOW)} r="4" fill={NM} stroke="#fff" strokeWidth="1.5" /></>}</g>}
      </svg>
      <figcaption id={id} className="mt-1 text-center text-sm leading-4.5 tabular-nums">{at !== null ? read(at) : was ? <span className="flex flex-wrap items-center justify-center gap-x-4"><span className="flex items-center gap-1.5"><svg aria-hidden width="26" height="6"><path d="M0 3H26" stroke={INK} strokeWidth="2.6" /></svg>{t("Sekarang", "Now")}</span><span className="flex items-center gap-1.5"><svg aria-hidden width="26" height="6"><path d="M0 3H26" stroke={INK} strokeWidth="1.8" strokeDasharray="4 4" /></svg>{t("Sebelum upgrade", "Before the upgrade")}</span></span> : t("Sentuh grafiknya untuk membaca angkanya.", "Touch the chart to read a value.")}</figcaption>
      <details className="mt-1 text-sm"><summary className="cursor-pointer font-semibold text-accent">{t("Lihat sebagai tabel", "Show as a table")}</summary><table className="mt-1 w-full text-right tabular-nums"><thead><tr className="border-b border-line"><th scope="col" className="py-1">rpm</th><th scope="col">HP</th><th scope="col">Nm</th>{was && <th scope="col">{t("HP sebelumnya", "HP before")}</th>}</tr></thead><tbody>{[0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].filter((u) => u <= to + 0.05).map((u) => <tr key={u} className="border-b border-line"><th scope="row" className="py-0.5 font-normal">{n(rpmOf(model, u))}</th><td>{n(hpAt(model, power, u))}</td><td>{n(nmAt(model, power, u))}</td>{was && <td>{n(hpAt(model, was, u))}</td>}</tr>)}</tbody></table></details>
    </figure>
  );
}

/** What the big screen on the wall of the workshop shows while the engine pulls. */
export function paintScreen(g: CanvasRenderingContext2D, w: number, h: number, o: { model: string; power: number; pull: Pull; now: number; was?: number; name: string; best: string }) {
  const { model, power, pull, was } = o, a = 70, b = w - 40, top = 190, low = h - 50, x = (u: number) => a + share(u) * (b - a), high = Math.max(power, was ?? 0) * 1.08, y = (v: number) => low - (v / high) * (low - top), text = (s: string, px: number, py: number, size: number, color: string, align: CanvasTextAlign = "left") => { g.font = `${size}px "Lilita One", sans-serif`; g.fillStyle = color; g.textAlign = align; g.fillText(s, px, py, w * 0.55); };
  g.fillStyle = "#0a1a2e"; g.fillRect(0, 0, w, h); g.strokeStyle = "#24405f"; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 8; i++) { g.moveTo(a + (i * (b - a)) / 8, top); g.lineTo(a + (i * (b - a)) / 8, low); } for (let i = 0; i <= 4; i++) { g.moveTo(a, top + (i * (low - top)) / 4); g.lineTo(b, top + (i * (low - top)) / 4); } g.stroke();
  const curve = (p: number, to: number) => { g.beginPath(); steps(to).forEach((u, i) => (i ? g.lineTo(x(u), y(hpAt(model, p, u))) : g.moveTo(x(u), y(hpAt(model, p, u))))); g.stroke(); };
  g.lineJoin = g.lineCap = "round"; if (was) { g.strokeStyle = "#8fa9c4"; g.lineWidth = 5; g.setLineDash([12, 14]); curve(was, 1); g.setLineDash([]); }
  const seen = Math.max(pull.at, Math.min(pull.u, 1)); if (pull.tick) { g.strokeStyle = "#ff8a2b"; g.lineWidth = 11; curve(power, seen); g.fillStyle = "#fff"; g.beginPath(); g.arc(x(seen), y(hpAt(model, power, seen)), 12, 0, 7); g.fill(); }
  text(o.name, 40, 62, 48, "#ffd23f"); text(`${o.best} ${Math.round(pull.hp)} HP`, 40, 128, 40, "#bcd2e6"); text(`${Math.round(o.now)}`, w - 150, 138, 128, "#ffffff", "right"); text("HP", w - 40, 138, 60, "#ff8a2b", "right");
}
