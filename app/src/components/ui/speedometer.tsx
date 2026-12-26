import { useId } from "react";
import { useLang } from "@/game/i18n";

const point = (turn: number, r: number) => { const a = ((turn * 250 + 145) * Math.PI) / 180; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)].map((n) => n.toFixed(2)).join(" "); };
const arc = (r: number, to = 1) => `M${point(0, r)}A${r} ${r} 0 ${to * 250 > 180 ? 1 : 0} 1 ${point(to, r)}`;
/** The highest number on the dial: the next round one above what the car can do, so a small car gets a small dial. */
export const dialFor = (top: number) => Math.ceil((top + 5) / 40) * 40;

/** The dial of a racing car. The number itself stands next to it, large enough to read while shifting. */
export function Speedometer({ speed, top, className }: { /** In km/h. */ speed: number; /** What this car reaches at best. */ top: number; className?: string }) {
  const { t } = useLang(), id = useId(), max = dialFor(top), share = Math.min(1, Math.max(0, speed / max)), marks = max / 20, every = max > 200 ? 4 : 2;
  return (
    <svg viewBox="0 0 100 92" role="img" aria-label={t(`Speedometer sampai ${max} km/h`, `Speedometer up to ${max} km/h`)} data-speed={Math.round(speed)} className={className}>
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c-surface)" /><stop offset=".5" stopColor="var(--c-border)" /><stop offset="1" stopColor="var(--c-surface)" /></linearGradient>
        <radialGradient id={`${id}face`} cx=".5" cy=".35" r=".7"><stop offset="0" stopColor="var(--c-hud-raised)" /><stop offset="1" stopColor="var(--c-hud)" /></radialGradient>
        <linearGradient id={`${id}fast`} gradientUnits="userSpaceOnUse" x1="12" y1="0" x2="88" y2="0"><stop offset="0" stopColor="var(--c-xp)" /><stop offset=".55" stopColor="var(--c-coins)" /><stop offset="1" stopColor="var(--c-danger)" /></linearGradient>
        <clipPath id={`${id}cut`}><path d="M0 0H100V83Q50 101 0 83Z" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}cut)`}><circle cx="50" cy="50" r="50" fill="var(--c-hud)" /><circle cx="50" cy="50" r="48.500" fill={`url(#${id}rim)`} /><circle cx="50" cy="50" r="44" fill={`url(#${id}face)`} /></g>
      <path d={arc(39.5)} fill="none" stroke="var(--c-hud)" strokeWidth="6" />
      {/* A new element for every length. When only its shape changes, Chromium sometimes keeps the first one on screen while the needle moves on. */}
      {share > 0.005 && <path key={share} d={arc(39.5, share)} fill="none" stroke={`url(#${id}fast)`} strokeWidth="6" />}
      {Array.from({ length: marks + 1 }, (_, i) => <path key={i} d={`M${point(i / marks, 42.5)}L${point(i / marks, i % 2 ? 38 : 35.5)}`} stroke="var(--c-surface)" strokeWidth={i % 2 ? 1 : 2} />)}
      {Array.from({ length: marks / every + 1 }, (_, i) => { const [x, y] = point((i * every) / marks, 26.5).split(" "); return <text key={i} x={x} y={y} dy=".36em" textAnchor="middle" fill="var(--c-on-hud)" fontSize="10" fontWeight="700">{i * every * 20}</text>; })}
      <g transform={`rotate(${(share * 250 + 145).toFixed(2)} 50 50)`}><path d="M42 47.200L88 49.400V50.600L42 52.800Z" fill="var(--c-cta)" stroke="var(--c-hud)" strokeWidth="1" /></g>
      <circle cx="50" cy="50" r="7" fill={`url(#${id}rim)`} stroke="var(--c-hud)" strokeWidth="1.500" />
      <path d="M13 38A40 40 0 0 1 87 38Q50 24 13 38Z" fill="var(--c-surface)" opacity=".14" />
    </svg>
  );
}
