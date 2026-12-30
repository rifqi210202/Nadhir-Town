import clsx from "clsx";
import { useId, type CSSProperties } from "react";
import { RimPicture } from "@/components/ui/car-sprite";
import { isEv } from "@/game/ev";
import type { Tread } from "@/game/tires";

/** The color that goes with a kind of tire: its stripe, the sign and the label. */
export const treadColor: Record<Tread, [light: string, deep: string]> = { dry: ["#ffd23f", "#8a5a00"], rain: ["#5db8ff", "#0f5fae"], mud: ["#d99a5b", "#7a4310"] };
const ring = (n: number, r: number, f: (a: number, i: number) => string) => Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(360 / n) * i} 100 100) translate(100 ${100 - r})`}><path d={f((360 / n) * i, i)} /></g>);

/** A wheel seen straight on: the rims of the car in a thick tire. "old" is worn down and patched. */
export function Wheel({ tread, rim, model, className, style, ev = isEv(model) }: { tread: Tread | "old"; rim: string; model: string; className?: string; style?: CSSProperties; /** An electric car: a smooth tire with a line of light, and EV on its side. */ ev?: boolean }) {
  const id = useId(), old = tread === "old", stripe = old ? null : treadColor[tread];
  return (
    <div aria-hidden data-tread={tread} className={clsx("relative aspect-square", className)} style={style}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
        <defs><radialGradient id={id} cx=".36" cy=".28" r=".85"><stop offset="0" stopColor={old ? "#8b8a83" : "#59636c"} /><stop offset=".55" stopColor={old ? "#54534e" : "#2a3138"} /><stop offset="1" stopColor={old ? "#34332f" : "#12161a"} /></radialGradient></defs>
        {tread === "mud" && <g fill="#2a2119" stroke="#08090a" strokeWidth="1.5">{ring(20, 99, () => "M-9 0h18l-3 13h-12Z")}</g>}
        <circle cx="100" cy="100" r={tread === "mud" ? 91 : 97} fill={`url(#${id})`} stroke="#0b0e11" strokeWidth="2.5" />
        {tread === "rain" && <g stroke="#0b0e11" strokeWidth="4.5" strokeLinecap="round" fill="none">{ring(26, 96, () => "M-3 0 4 12")}</g>}
        {tread === "mud" && <g fill="#6b4a2a">{ring(20, 90, () => "M-5 1h10l-2 7h-6Z")}</g>}
        {ev && !old && <><circle cx="100" cy="100" r="88.500" fill="none" stroke="#35f0d0" strokeWidth="2.500" /><g fill="#d8fff6" fontSize="13" fontWeight="900" textAnchor="middle">{[0, 180].map((a) => <text key={a} x="100" y="24.500" transform={`rotate(${a} 100 100)`} stroke="#12161a" strokeWidth="5" paintOrder="stroke">EV</text>)}</g></>}
        {old && <><g stroke="#2a2925" strokeWidth="1.800" fill="none" strokeLinecap="round">{ring(9, 95, (_, i) => (i % 2 ? "M0 0l3 6-3 5 2 6" : "M0 2l-3 5 4 6"))}</g><path d="m150 36 14 14" stroke="#f3dcb1" strokeWidth="11" strokeLinecap="round" /><path d="m163 36-14 14" stroke="#e7c78f" strokeWidth="11" strokeLinecap="round" /><path d="m154 42 6 6m0-6-6 6" stroke="#b88a4b" strokeWidth="2" /></>}
        {stripe && <circle cx="100" cy="100" r="80" fill="none" stroke={stripe[0]} strokeWidth="6.500" strokeDasharray={tread === "rain" ? "14 7" : tread === "mud" ? undefined : "106 19.600"} />}
        <path d="M22 78A82 82 0 0 1 74 22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity={old ? 0.2 : 0.5} />
        <circle cx="100" cy="100" r="72" fill="#0b0e11" />
      </svg>
      {/* The picture of the rims has a thin tire of its own, which is cut away. */}
      <div className="absolute inset-[6.500%] [clip-path:circle(41%)]"><RimPicture rim={rim} model={model} className={clsx("size-full", old && "brightness-75 saturate-50")} /></div>
    </div>
  );
}

/** One bolt, seen from the front. */
export const Bolt = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 40 40" className={className}><circle cx="20" cy="21.500" r="16" fill="#08264a" opacity=".45" /><circle cx="20" cy="20" r="16" fill="#7d8b98" stroke="#08264a" strokeWidth="2" /><path d="M20 7.500 31 13.800v12.400L20 32.500 9 26.200V13.800Z" fill="#dbe4ec" stroke="#08264a" strokeWidth="2" strokeLinejoin="round" /><path d="m12 15 8-4.500 8 4.500" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /><circle cx="20" cy="20.500" r="4.500" fill="#93a3b1" stroke="#5b6b78" strokeWidth="1.500" /></svg>;

/** The corner of the car around the wheel: paint, the dark arch, the brake and the studs. */
export function Corner({ paint, bolts }: { paint: string; bolts: number }) {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs><linearGradient id={`${id}a`} x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".6" /><stop offset=".22" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".28" /></linearGradient><radialGradient id={`${id}b`} cx=".35" cy=".3" r=".9"><stop stopColor="#f3f6f8" /><stop offset=".6" stopColor="#a9b5bf" /><stop offset="1" stopColor="#74828e" /></radialGradient></defs>
      {["", `url(#${id}a)`].map((f) => <path key={f} d="M0 26Q0 0 30 0H370Q400 0 400 26V330H311A160 160 0 1 0 89 330H0Z" fill={f || paint} stroke={f ? undefined : "#08264a"} strokeWidth="4" />)}
      <path d="M89 330A160 160 0 1 1 311 330" fill="#10161c" stroke="#08264a" strokeWidth="4" /><path d="M10 30H390" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" />
      <circle cx="200" cy="215" r="118" fill={`url(#${id}b)`} stroke="#08264a" strokeWidth="3" /><g fill="#5d6b77">{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={200 + Math.cos(i * 0.2618) * (i % 2 ? 106 : 93)} cy={215 + Math.sin(i * 0.2618) * (i % 2 ? 106 : 93)} r="4.500" />)}</g>
      <path d="M290 141a116 116 0 0 1 21 126l-32-13a82 82 0 0 0-13-90Z" fill="#e8402c" stroke="#08264a" strokeWidth="4" strokeLinejoin="round" /><path d="M301 163a96 96 0 0 1 11 56" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" />
      <circle cx="200" cy="215" r="82" fill="#8b99a6" stroke="#08264a" strokeWidth="3" /><circle cx="200" cy="215" r="17" fill="#5b6b78" stroke="#08264a" strokeWidth="3" />
      {Array.from({ length: bolts }, (_, i) => { const a = (i / bolts) * 2 * Math.PI; return <circle key={i} cx={200 + Math.sin(a) * 56} cy={215 - Math.cos(a) * 56} r="8" fill="#e6edf2" stroke="#08264a" strokeWidth="3" />; })}
    </svg>
  );
}

/** What the sky or the road looks like, on the sign. */
export const TreadSign = ({ id, className }: { id: Tread; className?: string }) => (
  <svg aria-hidden viewBox="0 0 48 48" className={className} strokeLinecap="round" strokeLinejoin="round" stroke="#08264a" strokeWidth="2.500">
    {id === "dry" ? <><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4.500 4.500M34.500 34.500 39 39M9 39l4.500-4.500M34.500 13.500 39 9" stroke="#f08a00" strokeWidth="5" /><circle cx="24" cy="24" r="10.500" fill="#ffd23f" /></>
      : id === "rain" ? <><path d="M14 27a8 8 0 0 1 1-16 11 11 0 0 1 20.500 2.500A7 7 0 0 1 35 27Z" fill="#fff" /><path d="m14 33-3 8M24 33l-3 8M34 33l-3 8" stroke="#1c8be0" strokeWidth="5" /></>
      : <><path d="M3 38 17 13l9 14 6-8 13 19Z" fill="#b87333" /><path d="m17 13 5 8-4 2-3-2-3 1Z" fill="#fff" strokeWidth="1.500" /><path d="M5 43h10M20 43h14M39 43h4" stroke="#7a4310" strokeWidth="4" /></>}
  </svg>
);
/** The pit lane behind it all. */
export const PitLane = () => (
  <svg aria-hidden viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
    <defs><linearGradient id="pit-wall" x2="0" y2="1"><stop stopColor="#2a6fc4" /><stop offset="1" stopColor="#8ccaf5" /></linearGradient><linearGradient id="pit-floor" x2="0" y2="1"><stop stopColor="#8b98a5" /><stop offset="1" stopColor="#c3ccd4" /></linearGradient><pattern id="pit-flag" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0H40V40H0Z" fill="#fff" /><path d="M0 0h20v20H0Zm20 20h20v20H20Z" fill="#1b242c" /></pattern></defs>
    <path d="M0 0H800V210H0Z" fill="url(#pit-wall)" /><path d="M0 0H800V20H0Z" fill="url(#pit-flag)" />
    {[60, 420].map((x) => <g key={x}><path d={`M${x} 52h320v158h-320Z`} fill="#0f3f78" stroke="#fff" strokeOpacity=".7" strokeWidth="5" /><path d={`M${x + 8} 60h304v16h-304Zm0 22h304v14h-304Z`} fill="#fff" opacity=".16" /><path d={`M${x + 30} 180h60v30h-60Z`} fill="#e8402c" /><path d={`M${x + 34} 188h52M${x + 34} 198h52`} stroke="#fff" strokeOpacity=".6" strokeWidth="3" />{[0, 1, 2].map((i) => <g key={i}><rect x={x + 236} y={192 - i * 18} width="54" height="17" rx="7" fill="#20272d" /><path d={`M${x + 242} ${200 - i * 18}h42`} stroke={["#ffd23f", "#5db8ff", "#d99a5b"][i]} strokeWidth="3" /></g>)}</g>)}
    <path d="M0 210H800V500H0Z" fill="url(#pit-floor)" /><path d="M0 210H800V222H0Z" fill="#ffc823" /><path d="M0 222H800V228H0Z" fill="#fff" opacity=".7" /><path d="M150 228 40 500M650 228 760 500" stroke="#fff" strokeOpacity=".75" strokeWidth="9" /><ellipse cx="400" cy="420" rx="330" ry="50" fill="#fff" opacity=".22" />
  </svg>
);
