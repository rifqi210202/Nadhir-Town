"use client";
// The name you gave a business, painted on its board: over the photographs of the yards and shops, on the small buildings of the town map, and as a board by itself.
import clsx from "clsx";
import type { LandId } from "@/game/land";

/** Capitals in the lettering of the game are about 0.58 of their size wide. */
const fit = (w: number, h: number, name: string, thick = 0.58) => Math.min(h * 0.82, (w * 0.95) / (Math.max(3, [...name].length) * thick));
type Board = { /** The middle, the width along the ground, and the height. */ x: number; y: number; w: number; h: number; /** How far it goes down for every step to the right. */ slope?: number; back: string; ink: string; edge?: string };
const Face = ({ x, y, w, h, slope = 0, back, ink, edge, name }: Board & { name: string }) => (
  <g transform={`matrix(1 ${slope} 0 1 ${x} ${y})`}>{edge && <rect x={-w / 2 - 1.5} y={-h / 2 - 1.5} width={w + 3} height={h + 3} rx={2} fill={edge} />}<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={edge ? 1 : 0} fill={back} />
    <text textAnchor="middle" y={fit(w, h, name) * 0.36} fontSize={fit(w, h, name)} fill={ink} style={{ fontFamily: '"Lilita One", sans-serif' }}>{name}</text></g>);

/** Where the words stand on the photographs, in their own pixels. The shops are seen from the corner, so their boards run uphill. */
const photos = {
  hospital: { size: [1680, 760], x: 840, y: 310, w: 420, h: 48, back: "#fbfaf6", ink: "#e0261c" }, angkot: { size: [1680, 760], x: 840, y: 168, w: 580, h: 82, back: "#f3f6ec", ink: "#0f5f40" }, bus: { size: [1680, 760], x: 840, y: 145, w: 590, h: 80, back: "#f3f6ee", ink: "#1c4fa0" }, truck: { size: [1680, 760], x: 840, y: 125, w: 490, h: 80, back: "#f3f6ee", ink: "#0b3a73" },
  wash: { size: [1680, 1080], x: 540, y: 201, w: 428, h: 82, slope: -0.5, back: "#ebeee2", ink: "#ff4f86" }, audio: { size: [1680, 1080], x: 552, y: 210, w: 596, h: 80, slope: -0.5, back: "#eceee4", ink: "#5b3fa8" }, interior: { size: [1680, 1080], x: 552, y: 210, w: 596, h: 80, slope: -0.5, back: "#f0eeea", ink: "#7d1d30" }, ac: { size: [1800, 1290], x: 377, y: 302, w: 336, h: 60, slope: -0.5, back: "#145ea8", ink: "#ffffff" }, volt: { size: [1800, 1180], x: 572, y: 330, w: 340, h: 78, slope: -0.5, back: "#26334f", ink: "#f4f7fa" }, repair: { size: [1800, 1220], x: 543, y: 388, w: 345, h: 78, slope: -0.5, back: "#eceee4", ink: "#b3261e" },
} satisfies Partial<Record<LandId, Board & { size: readonly [number, number] | number[] }>>;
/** Lies over the photograph of a yard. Nothing is drawn as long as the business has its first name. */
export function PhotoSign({ id, name }: { id: keyof typeof photos; name?: string }) {
  if (!name) return null; const { size: [W, H], ...b } = photos[id];
  return <svg data-sign={id} role="img" aria-label={name} viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full"><Face {...b} name={name.toUpperCase()} /></svg>;
}

/** Where a board fits on the small buildings of the map, on a cell of 300 by 268. */
const lots: Record<LandId, Board> = {
  travel: { x: 162, y: 116, w: 100, h: 15, slope: -0.49, back: "#ffffff", ink: "#0f6f7c", edge: "#0b4f59" }, taxi: { x: 162, y: 121, w: 98, h: 15, slope: -0.5, back: "#ffffff", ink: "#0d7a45", edge: "#0a4f2e" }, tow: { x: 139, y: 128, w: 94, h: 15, slope: 0.49, back: "#ffd23f", ink: "#26333f", edge: "#26333f" }, hospital: { x: 158, y: 135, w: 92, h: 14, slope: -0.51, back: "#ffffff", ink: "#e0261c", edge: "#1f5fc4" },
  truck: { x: 160, y: 139, w: 98, h: 15, slope: -0.5, back: "#ffffff", ink: "#0b3a73", edge: "#0b3a73" }, angkot: { x: 137, y: 119, w: 84, h: 18, slope: -0.54, back: "#ffffff", ink: "#0f5f40", edge: "#0f5f40" }, bus: { x: 139, y: 115, w: 80, h: 18, slope: -0.56, back: "#ffffff", ink: "#1c4fa0", edge: "#1c4fa0" }, wash: { x: 106, y: 118, w: 80, h: 18, slope: -0.55, back: "#ffffff", ink: "#ff4f86", edge: "#ff4f86" },
  audio: { x: 157, y: 158, w: 104, h: 15, slope: -0.5, back: "#ffffff", ink: "#5b3fa8", edge: "#33216b" }, interior: { x: 157, y: 158, w: 104, h: 15, slope: -0.5, back: "#ffffff", ink: "#7d1d30", edge: "#7d1d30" }, ac: { x: 126, y: 107, w: 88, h: 24, slope: -0.55, back: "#1467c8", ink: "#ffffff", edge: "#0b3a73" }, volt: { x: 126, y: 107, w: 88, h: 24, slope: -0.55, back: "#1d2b4f", ink: "#ffffff", edge: "#ffb800" }, repair: { x: 126, y: 107, w: 88, h: 24, slope: -0.55, back: "#ffffff", ink: "#c92f22", edge: "#c92f22" },
};
export function LotSign({ id, name }: { id: LandId; name?: string }) { return name ? <svg data-lot-sign={id} role="img" aria-label={name} viewBox="0 0 300 268" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><Face {...lots[id]} name={name.toUpperCase()} /></svg> : null; }

/** A board by itself, with a frame of light bulbs. */
export function NameBoard({ name, className }: { name: string; className?: string }) {
  const bulbs = Array.from({ length: 19 }, (_, i) => 16 + i * 18.250);
  return <svg role="img" aria-label={name} viewBox="0 0 360 96" className={clsx("block", className)}><rect x={70} y={78} width={9} height={18} fill="#59636e" /><rect x={281} y={78} width={9} height={18} fill="#59636e" /><rect x={2} y={6} width={356} height={78} rx={12} fill="#7a4b00" /><rect x={2} y={2} width={356} height={78} rx={12} fill="#ffc823" /><rect x={14} y={13} width={332} height={56} rx={6} fill="#0c3c74" />
    {bulbs.map((x) => [7.5, 74.5].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={3} fill="#fff8da" stroke="#b87900" strokeWidth={1} />))}<text x={180} y={41 + fit(326, 44, name) * 0.36} textAnchor="middle" fontSize={fit(326, 44, name)} fill="#ffffff" style={{ fontFamily: '"Lilita One", sans-serif' }}>{name}</text></svg>;
}
