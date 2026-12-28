import type { ReactNode } from "react";

/** The colors and the sign of every car set. Our own drawings: no brand and no logo. */
export const setLook: Record<string, { color: [light: string, deep: string]; sign: ReactNode }> = {
  tiny: { color: ["#ff9d4d", "#b8480c"], sign: <><path d="M9 29v-6l4-2 3-7h11l5 7 7 2v6Z" fill="#fff" /><path d="M18 17h4v4h-6Zm6 0h2.500l3 4H24Z" fill="#7a2f06" /><circle cx="16" cy="30" r="4" fill="#3a1604" stroke="#fff" strokeWidth="2" /><circle cx="33" cy="30" r="4" fill="#3a1604" stroke="#fff" strokeWidth="2" /></> },
  family: { color: ["#46c08a", "#0f6a45"], sign: <><path d="M24 9 8 23h5v14h22V23h5Z" fill="#fff" /><path d="M24 33c-9-6-7-11-3.500-11 2 0 3 1.200 3.500 2.300.5-1.100 1.500-2.300 3.500-2.300 3.500 0 5.500 5-3.500 11Z" fill="#e8402c" /></> },
  today: { color: ["#4fd0e0", "#0b5a7a"], sign: <><path d="M4 32v-9l3-9q1-3 5-3h15q4 0 7 4l5 6 5 2v9Z" fill="#fff" /><path d="M10 14h7v7H8Zm9 0h7v7h-7Zm9 0q3 0 5 3l3 4h-8Z" fill="#0b5a7a" /><circle cx="14" cy="33" r="5" fill="#08303f" stroke="#fff" strokeWidth="2" /><circle cx="35" cy="33" r="5" fill="#08303f" stroke="#fff" strokeWidth="2" /></> },
  toyota: { color: ["#ff7a7a", "#a51d2d"], sign: <><path d="m6 36 13-20h10l13 20Z" fill="#fff" /><path d="m6 36 9-14 4 4 5-5 5 5 4-4 9 14Z" fill="#5d86c4" /><circle cx="35" cy="13" r="4" fill="#ffd23f" /></> },
  german: { color: ["#8fa3b8", "#33475c"], sign: <><path d="M12 9v31" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M14 11h23v7H14Z" fill="#1b1e21" /><path d="M14 18h23v7H14Z" fill="#dd2c2c" /><path d="M14 25h23v7H14Z" fill="#ffc823" /></> },
  grip: { color: ["#a9c65a", "#4d6411"], sign: <><path d="M4 37 17 14l8 13 5-7 14 17Z" fill="#fff" /><path d="m17 14 5 8-3 2-3-2-3 3-1-2Z" fill="#7fb6e6" /><path d="M8 40h32" stroke="#ffd23f" strokeWidth="3" strokeDasharray="5 3" /></> },
  japan: { color: ["#ff8aa8", "#a3144c"], sign: <><rect x="8" y="12" width="32" height="24" rx="3" fill="#fff" /><circle cx="24" cy="24" r="7.500" fill="#d8232f" /></> },
  sixties: { color: ["#f7b955", "#9a5200"], sign: <text x="24" y="33" textAnchor="middle" fontSize="25" fill="#fff" className="wide" stroke="#5c3000" strokeWidth="3" paintOrder="stroke">60</text> },
  eighties: { color: ["#ff6ec7", "#5b1f9c"], sign: <><path d="M4 36h40M10 41h28" stroke="#5ff0ff" strokeWidth="2" /><text x="24" y="32" textAnchor="middle" fontSize="25" fill="#fff" className="wide" stroke="#33106b" strokeWidth="3" paintOrder="stroke">80</text></> },
  muscle: { color: ["#5d9bf0", "#173e8c"], sign: <><path d="M8 14h32v4H8Zm0 8h32v4H8Zm0 8h32v4H8Z" fill="#fff" opacity=".45" /><path d="m24 8 4.700 10.200 11.100 1.200-8.300 7.500 2.300 11L24 32.300l-9.800 5.600 2.300-11-8.300-7.500 11.100-1.200Z" fill="#fff" /></> },
  gacha: { color: ["#ff9a3c", "#8a1f12"], sign: <><path d="M25 6c2 8 12 12 12 22 0 8-6 13-13 13s-13-5-13-12c0-6 4-9 5-14 3 2 4 4 4 7 4-4 6-9 5-16Z" fill="#fff" /><path d="M24 22c1 5 6 6 6 12 0 4-3 6-6 6s-6-2-6-6 4-6 6-12Z" fill="#ffb21c" /></> },
  middle: { color: ["#8d93ff", "#3a3399"], sign: <><path d="M24 14a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" fill="#fff" fillRule="evenodd" /><path d="M24 8v7M24 33v7M8 24h7M33 24h7M12.700 12.700l5 5M30.300 30.300l5 5M12.700 35.300l5-5M30.300 17.700l5-5" stroke="#fff" strokeWidth="5" /></> },
  ferrari: { color: ["#ff5a4a", "#930f12"], sign: <><path d="M12 8v33" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M14 10h24v20H14Z" fill="#fff" /><path d="M14 10h6v5h-6Zm12 0h6v5h-6Zm-6 5h6v5h-6Zm12 0h6v5h-6Zm-18 5h6v5h-6Zm12 0h6v5h-6Zm-6 5h6v5h-6Zm12 0h6v5h-6Z" fill="#1b1e21" /></> },
};
/** The glossy medal of a set. The name always stands next to it. */
export function SetBadge({ id, className }: { id: string; className?: string }) {
  const { color: [light, deep], sign } = setLook[id], g = `set-${id}`;
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={className}>
      <defs><linearGradient id={g} x2="0" y2="1"><stop stopColor={light} /><stop offset="1" stopColor={deep} /></linearGradient></defs>
      <circle cx="24" cy="24" r="22.500" fill="#fff" stroke="#08264a" strokeWidth="1.500" /><circle cx="24" cy="24" r="19.500" fill={`url(#${g})`} />
      <g transform="translate(24 24) scale(.72) translate(-24 -24)" strokeLinejoin="round">{sign}</g>
      <path d="M6 20a19 19 0 0 1 36 0c-9 5-27 5-36 0Z" fill="#fff" opacity=".22" />
    </svg>
  );
}
