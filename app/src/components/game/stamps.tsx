// The stamps of the passport, the stamper and the paper. Everything is drawn here in one ink, with colors of its own.
import clsx from "clsx";
import { useId, type ReactNode } from "react";
import type { PageId, Place } from "@/game/passport";

/** Solid shapes. Lines are the default. */
const solid = { fill: "currentColor", stroke: "none" } as const;
const ground = <path d="M5 43h38" />;
/** 48 by 48 each. */
const drawings: Record<string, ReactNode> = {
  // Around town.
  house: <><path d="M6 23 24 7l18 16M10 20v23h28V20" />{ground}</>,
  dealer: <><path d="M5 18h38l-4-9H9ZM8 18v25M40 18v25" /><path d="M12 38v-5l4-1 3-5h10l3 5 4 1v5Z" {...solid} /><circle cx="17" cy="39" r="3" fill="#fff" /><circle cx="31" cy="39" r="3" fill="#fff" />{ground}</>,
  junk: <><path d="M12 43V7h22v6M12 13 20 7M12 21 26 7" /><path d="M34 13v6" /><path d="M28 19h12v4a6 6 0 0 1-12 0Z" {...solid} /><path d="M22 43v-4l3-1 3-4h8l3 4 3 1v4Z" {...solid} />{ground}</>,
  gavel: <><path d="m16 15 11-9 9 11-11 9Z" {...solid} /><path d="m13 14 5-4M35 20l-5 4M24 22 9 36" strokeWidth="4" /><path d="M22 39h20v4H22Z" {...solid} /></>,
  cup: <><path d="M9 21h25v10a11 11 0 0 1-11 11h-3A11 11 0 0 1 9 31Z" {...solid} /><path d="M34 24h4a5 5 0 0 1 0 10h-5M16 15c-3-3 3-5 0-9M23 15c-3-3 3-5 0-9M30 15c-3-3 3-5 0-9" /></>,
  expo: <><path d="m24 4 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" {...solid} /><path d="M17 43V28h14v15M5 43V34h12M31 37h12v6" />{ground}</>,
  // Race streets.
  "street-coffee": <><path d="M6 17 10 7h28l4 10ZM10 17v26M38 17v26M10 29h28" /><path d="M6 17a4 4 0 0 0 7 1 4 4 0 0 0 7 0 4 4 0 0 0 8 0 4 4 0 0 0 7 0 4 4 0 0 0 7-1Z" {...solid} /><path d="M19 23h9v3a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3Z" {...solid} />{ground}</>,
  "street-market": <><path d="M37 5a7 7 0 1 0 6 11 8 8 0 0 1-6-11Z" {...solid} /><path d="M5 25 18 12l13 13ZM8 25v18M28 25v18M18 12V7M28 31h15M40 31v12" /><path d="m18 13-5 12h10Z" {...solid} />{ground}</>,
  "street-cinema": <><circle cx="24" cy="21" r="15" /><g {...solid}><circle cx="24" cy="21" r="2.500" /><circle cx="24" cy="13" r="3.500" /><circle cx="24" cy="29" r="3.500" /><circle cx="16" cy="21" r="3.500" /><circle cx="32" cy="21" r="3.500" /></g><path d="M24 36c6 0 8 6 18 6" strokeWidth="4" /></>,
  "street-harbor": <><circle cx="24" cy="9" r="4" /><path d="M24 13v29M15 19h18M7 28c1 9 8 14 17 14s16-5 17-14M7 28l-3 5M7 28l5 4M41 28l3 5M41 28l-5 4" strokeWidth="3" /></>,
  "street-airport": <path d="M24 3c2 0 3 3 3 6v8l16 11v4l-16-5v9l5 4v3l-8-2-8 2v-3l5-4v-9L5 32v-4l16-11V9c0-3 1-6 3-6Z" {...solid} />,
  // Towns of the first journey.
  city: <><path d="M24 2c4 4 3 8 0 9-3-1-4-5 0-9Z" {...solid} /><path d="M19 12h10M22 13l-1 20h6l-1-20M12 34h24l-3 5H15Z" /><path d="M5 43V28h6v15M37 43V24h6v19" />{ground}</>,
  tea: <><path d="M3 43c4-14 14-15 19-7 3-13 17-14 23 1M10 34h6M30 30h8M27 35h14" /><path d="M23 22C11 21 9 12 10 5c10 0 15 7 13 17Zm1 0c0-8 5-13 14-13 0 8-5 13-14 13Z" {...solid} />{ground}</>,
  bridge: <><path d="M3 33h42M13 8v32M35 8v32M3 24C8 22 12 15 13 9c3 11 8 17 11 17s8-6 11-17c1 6 5 13 10 15M19 21v12M24 26v7M29 21v12" /><path d="M10 6h6v4h-6ZM32 6h6v4h-6Z" {...solid} /><path d="M5 43c4-3 6 3 10 0s6 3 10 0 6 3 10 0 5 2 8 0" /></>,
  temple: <><path d="M24 3v6M20 15c0-4 2-6 4-6s4 2 4 6ZM16 22c0-5 3-7 8-7s8 2 8 7Z" {...solid} /><path d="M24 3v6M11 22h26v7H11ZM7 29h34v7H7ZM4 36h40v7H4Z" /><path d="M20 43v-6a4 4 0 0 1 8 0v6Z" {...solid} /></>,
  volcano: <><path d="M3 43 18 18h12l15 25M18 18c2 4 4-1 6 3s4 0 6-3" /><path d="M20 14c-6-2-3-8 1-7 1-5 9-5 9 0 5 0 5 7 0 7Z" {...solid} /><path d="M24 24v8M17 28l-3 7M31 28l3 7" />{ground}</>,
  gate: <><path d="M21 43V6l-4 5v5l-4 3v6l-4 3v7l-4 3v5ZM27 43V6l4 5v5l4 3v6l4 3v7l4 3v5Z" {...solid} />{ground}</>,
  bay: <><circle cx="35" cy="11" r="5" {...solid} /><path d="M3 28C9 14 17 14 22 24c4-8 11-7 15 4" /><path d="M3 28h42M4 35c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0M9 42c4-3 6 3 10 0s6 3 10 0 6 3 10 0" /></>,
  ships: <><path d="M5 33h38l-6 9H11Z" {...solid} /><path d="M17 31V6M31 31V9M5 31l12-20v20Zm14-17 11 17H19Zm14-2 11 19H33Z" /></>,
  isles: <><path d="M26 34c0-9-1-14-4-20" strokeWidth="3" /><path d="M22 14C16 8 9 10 7 16c5-3 10-3 15-2Zm0 0c0-7 6-10 12-7-3 1-8 3-12 7Zm0 0c7-2 12 1 13 8-3-4-7-7-13-8Zm0 0c-6 1-9 5-8 11 1-5 4-8 8-11Z" {...solid} /><path d="M13 36c2-6 22-6 25 0ZM3 36h42M8 43c4-3 6 3 10 0s6 3 10 0 6 3 10 0" /></>,
  circuit: <><circle cx="24" cy="19" r="12" /><ellipse cx="24" cy="19" rx="20" ry="5" transform="rotate(-18 24 19)" /><path d="M24 7v24M12 19h24" strokeWidth="1.500" /><path d="M20 31h8l3 12H17Z" {...solid} />{ground}</>,
  // Towns of the second journey.
  lantern: <><path d="M24 2v7M15 9h18v4H15ZM15 32h18v4H15Z" /><path d="M15 13h18c7 6 7 13 0 19H15c-7-6-7-13 0-19Z" {...solid} /><path d="M24 14v17M17 14c-4 6-4 11 0 17M31 14c4 6 4 11 0 17" stroke="#fff" strokeWidth="1.600" /><path d="M20 36v8M24 36v9M28 36v8" /></>,
  market: <><path d="M3 31c5 3 37 3 42 0-2 8-6 10-12 10H15C9 41 5 39 3 31Z" {...solid} /><circle cx="14" cy="26" r="4" /><circle cx="22" cy="25" r="4" /><circle cx="18" cy="19" r="4" /><path d="m30 15 8-6 7 6ZM37 15v15M41 27 33 39" /></>,
  toraja: <><path d="M2 7c9 12 35 12 44 0-3 14-9 17-22 17S5 21 2 7Z" {...solid} /><path d="M14 24v12h20V24M14 30h20M17 36v7M31 36v7M24 36v7" />{ground}</>,
  fort: <><path d="M4 43V15h5v4h4v-4h5v9h12v-9h5v4h4v-4h5v28ZM24 24V5" /><path d="M24 5h12l-3 4 3 4H24ZM19 43v-8a5 5 0 0 1 10 0v8Z" {...solid} />{ground}</>,
  snow: <><path d="M2 43 20 10l9 15 5-7 12 25" /><path d="m20 9 8 15-4-2-3 4-3-4-5 3ZM34 17l5 9-4-1-3 2-2-4Z" {...solid} />{ground}</>,
  komodo: <><path d="M3 21c6-9 14-6 18-3 5 4 11 1 14 5 4 5 1 11-5 10-2 0-3-1-3-3 3 1 5 0 4-3-3-2-8 1-12-1l-3 5-5 1 1-3 3-1-1-5c-4 2-8 1-11-2Z" {...solid} /><circle cx="10" cy="19" r="1.300" fill="#fff" stroke="none" /><path d="m3 22-1 4M26 26l3 8M4 41c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0" /></>,
  lakes: <><path d="M3 24 14 9l8 10 7-13 16 18" /><ellipse cx="12" cy="31" rx="8" ry="4" {...solid} /><ellipse cx="34" cy="31" rx="8" ry="4" /><ellipse cx="23" cy="40" rx="8" ry="4" /><path d="M29 31h10M18 38h10M18 42h10" strokeWidth="1.500" /></>,
  light: <><path d="M18 43 20 17h8l2 26ZM19 27h10M18.500 35h11" /><path d="M17 13h14v4H17ZM20 6h8v7h-8ZM24 2l5 4H19Z" {...solid} /><path d="M15 8 4 4M15 11H3M33 8l11-4M33 11h12" />{ground}</>,
  clock: <><path d="M15 43V17h18v26ZM11 43h26" /><circle cx="24" cy="25" r="6" /><path d="M24 21v4l3 2" /><path d="M10 17c3-1 4-5 5-8 2 3 4 4 6 4 1-3 2-6 3-9 1 3 2 6 3 9 2 0 4-1 6-4 1 3 2 7 5 8ZM21 43v-6h6v6Z" {...solid} /></>,
  zero: <><path d="M12 43V9M12 10h27l-5 6 5 6H12" /><path d="M24 11.500c5 0 5 9 0 9s-5-9 0-9Z" /><path d="M7 43c1-6 9-6 10 0Z" {...solid} /><path d="M22 43c4-3 6 3 10 0s6 3 11 0M24 35c4-3 6 3 10 0s5 2 9 0" /></>,
  // Adventure maps.
  "coast-0": <><path d="M6 21C9 6 32 2 41 14Z" {...solid} /><path d="M23 14 31 40" strokeWidth="3" /><path d="M4 40c6-4 34-5 40 1M9 32l2 3 3 0-2 3 1 3-4-1-3 1 0-3-2-3 3 0Z" /></>,
  "coast-1": <><path d="M4 22c8-13 24-13 31 0-7 13-23 13-31 0ZM33 22l11-9c-2 6-2 12 0 18Z" {...solid} /><circle cx="13" cy="19" r="2" fill="#fff" stroke="none" /><path d="M20 15c3 4 3 10 0 14" stroke="#fff" /><path d="M5 41c4-3 6 3 10 0s6 3 10 0 6 3 10 0 5 2 8 0" /></>,
  "coast-2": <><path d="M20 38 22 17h7l2 21M21 24h9M20 31h11" /><path d="M19 13h13v4H19ZM21 7h9v6h-9ZM25.500 3l6 4h-12Z" {...solid} /><path d="M3 42c3-5 9-5 13-4h18c5-1 8 1 11 4ZM17 9 6 5M34 9l9-4" /></>,
  "peak-0": <><path d="m16 5 9 12h-5l8 10h-6l7 10H3l7-10H4l8-10H7Z" {...solid} /><path d="M16 37v6M36 15l7 9h-4l6 9h-9M36 33v10M36 15l-5 6" />{ground}</>,
  "peak-1": <><path d="M11 21h22v9a11 11 0 0 1-22 0ZM33 24l10-6-7 14M11 23c-8-2-9 9 1 9" /><path d="M10 17h24c-2-5-6-6-10-6V8h-4v3c-4 0-8 1-10 6Z" {...solid} />{ground}</>,
  "peak-2": <><path d="M3 41 15 21h18l12 20Z" /><ellipse cx="24" cy="21" rx="10" ry="4" {...solid} /><path d="M20 15c-3-4 3-6 0-11M27 15c-3-4 3-6 0-11M18 30l-4 7M30 30l4 7M24 29v9" /></>,
  "fields-0": <><path d="M3 19c12-8 28-8 42 0M3 27c12-8 28-8 42 0M3 35c12-8 28-8 42 0M3 43c12-8 28-8 42 0" /><circle cx="35" cy="7" r="4" {...solid} /><path d="M12 14V6M9 9l3 3 3-3M20 12V4M17 7l3 3 3-3" /></>,
  "fields-1": <><path d="M17 7h14l5 10h9L42 23H6L3 17h9Z" {...solid} /><path d="M10 23v20M38 23v20M19 23v20M29 23v20M10 33h9M29 33h9" />{ground}</>,
  "fields-2": <><path d="M24 3C16 8 12 14 9 22h30C36 14 32 8 24 3Z" {...solid} /><path d="M12 22l3 13h18l3-13M20 27h8v8h-8ZM16 35v8M32 35v8M11 39h26" />{ground}</>,
};
export const Drawing = ({ place }: { place: Pick<Place, "art" | "name"> }) => (
  <g fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round">{drawings[place.art]}{place.art === "house" && <text x="24" y="38" textAnchor="middle" className="wide" fontSize="17" fill="currentColor" stroke="none">{place.name[0].split(" ").at(-1)![0]}</text>}</g>
);

/** The ink of every page. Towns take turns, or a full page looks like one stamp. */
const inks: Record<PageId, string[]> = { city: ["#1d5fa8", "#a63a2b", "#3b7a3a"], street: ["#24346e", "#8c2f6b"], trips: ["#0f7a78", "#b4531a", "#6b3f9a"], one: ["#b3322c", "#1d5fa8", "#2f7d46", "#6b3f9a"], two: ["#0f7a78", "#b4531a", "#24346e", "#a62e5c"], map: ["#1f6f9e", "#a8481f", "#3f7d2b"] };
const hash = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
const indexOf = (p: Place, all: Place[]) => all.findIndex((x) => x.id === p.id);
export const inkOf = (p: Place, all: Place[]) => { const list = inks[p.page], i = Math.max(0, indexOf(p, all)); return list[(p.page === "map" ? Math.floor(i / 3) : i) % list.length]; };
/** Pressed by hand, so never quite straight. */
export const leanOf = (id: string) => (hash(id) % 17) - 8;
const gear = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, r = i % 2 ? 55 : 59; return `${i ? "L" : "M"}${(60 + r * Math.cos(a)).toFixed(1)} ${(60 + r * Math.sin(a)).toFixed(1)}`; }).join("") + "Z";
/** The outline: one kind for every page. */
const edge: Record<PageId, ReactNode> = {
  city: <><rect x="6" y="12" width="108" height="96" rx="12" strokeWidth="4" /><rect x="12" y="18" width="96" height="84" rx="7" strokeWidth="1.500" /></>,
  street: <><path d="M36 4h48l32 32v48l-32 32H36L4 84V36Z" strokeWidth="4" /><path d="M39 11h42l28 28v42l-28 28H39L11 81V39Z" strokeWidth="1.500" /></>,
  trips: <><path d="M8 16h104v14a8 8 0 0 0 0 14v32a8 8 0 0 0 0 14v14H8V90a8 8 0 0 0 0-14V44a8 8 0 0 0 0-14Z" strokeWidth="4" /><path d="M20 21.500h80M20 101h80" strokeWidth="1.500" strokeDasharray="4 4" /></>,
  one: <><circle cx="60" cy="60" r="56" strokeWidth="4" /><circle cx="60" cy="60" r="37" strokeWidth="1.500" /></>,
  two: <><circle cx="60" cy="60" r="56" strokeWidth="3" strokeDasharray="5 3" /><circle cx="60" cy="60" r="37" strokeWidth="1.500" /></>,
  map: <><path d={gear} strokeWidth="3" /><circle cx="60" cy="60" r="37" strokeWidth="1.500" /></>,
};
const isRound = (p: Place) => p.page === "one" || p.page === "two" || p.page === "map";
/** The stamp itself, in the color of the text around it. */
export function Stamp({ place, name, date, stars = 0, className }: { place: Place; name: string; date?: string; stars?: number; className?: string }) {
  const id = useId(), h = hash(place.id), up = name.toUpperCase(), size = Math.min(13, (isRound(place) ? 150 : 118) / up.length), under = date ?? "";
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={clsx("wide select-none", className)}>
      <g fill="none" stroke="currentColor">{edge[place.page]}</g>
      {isRound(place) ? <><path id={`${id}a`} d="M17 60a43 43 0 0 1 86 0" fill="none" /><path id={`${id}b`} d="M9 60a51 51 0 0 0 102 0" fill="none" />
        <text fontSize={size} fill="currentColor" textAnchor="middle"><textPath href={`#${id}a`} startOffset="50%">{up}</textPath></text><text fontSize="10" fill="currentColor" textAnchor="middle"><textPath href={`#${id}b`} startOffset="50%">{under}</textPath></text>
        <g transform="translate(35 33) scale(1.04)"><Drawing place={place} /></g></>
        : <><text x="60" y={place.page === "street" ? 28 : place.page === "trips" ? 34 : 32} fontSize={Math.min(place.page === "street" ? 9.6 : 13, size)} fill="currentColor" textAnchor="middle">{up}</text><text x="60" y={place.page === "street" ? 102 : place.page === "trips" ? 96 : 97} fontSize="10" fill="currentColor" textAnchor="middle">{under}</text><g transform="translate(32 33) scale(1.150)"><Drawing place={place} /></g></>}
      {place.way === "story" && <g transform="translate(60 90)" fill={date ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.200">{[-1, 0, 1].map((i) => <path key={i} transform={`translate(${i * 12} ${i ? -2 : 0})`} fill={i + 1 < stars ? "currentColor" : "#fff8e6"} d="m0-5.500 1.600 3.500 3.900.4-2.900 2.600.8 3.800L0 2.800l-3.400 2 .8-3.800-2.900-2.600 3.900-.4Z" />)}</g>}
      {/* Spots where the ink did not reach the paper. */}
      {date && <g fill="#fbf4df">{Array.from({ length: 11 }, (_, i) => { const a = ((h >> (i % 13)) + i * 97) % 360, r = 12 + ((h >> (i % 7)) + i * 41) % 46; return <circle key={i} cx={60 + r * Math.cos(a)} cy={60 + r * Math.sin(a)} r={0.6 + ((h + i * 13) % 5) / 5} />; })}</g>}
    </svg>
  );
}

/** The wooden stamper that comes down on the page. */
export const Stamper = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 120 150" aria-hidden className={className}>
    <defs><linearGradient id="stamper" x1="0" x2="1"><stop stopColor="#e0a05a" /><stop offset=".4" stopColor="#b8702c" /><stop offset="1" stopColor="#7d4516" /></linearGradient></defs>
    <path d="M42 26C42 4 78 4 78 26c0 14-8 20-8 34l6 30H44l6-30c0-14-8-20-8-34Z" fill="url(#stamper)" stroke="#4a2608" strokeWidth="4" strokeLinejoin="round" /><path d="M50 22c1-7 6-9 11-9" fill="none" stroke="#ffe2b8" strokeWidth="5" strokeLinecap="round" />
    <path d="M14 90h92l6 26H8Z" fill="url(#stamper)" stroke="#4a2608" strokeWidth="4" strokeLinejoin="round" /><path d="M10 116h100v14H10Z" fill="#8c1f2a" stroke="#4a2608" strokeWidth="4" strokeLinejoin="round" /><path d="M20 97h60" stroke="#ffe2b8" strokeWidth="4" strokeLinecap="round" opacity=".7" />
  </svg>
);

/** Fine waves, like on real passports. */
const waves = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='96' height='48'><g fill='none' stroke='#c9b98a' stroke-opacity='.38'>${[0, 8, 16, 24, 32, 40].map((y) => `<path d='M0 ${y + 4}q12-9 24 0t24 0 24 0 24 0'/>`).join("")}</g><g fill='none' stroke='#8fb6c9' stroke-opacity='.3'>${[0, 16, 32].map((y) => `<path d='M0 ${y + 6}q24 14 48 0t48 0'/>`).join("")}</g></svg>`)}")`;
export const paper = { backgroundColor: "#fbf4df", backgroundImage: waves };
export const coverColors: Record<string, [light: string, deep: string]> = { green: ["#2f9a5c", "#0f4a2a"], blue: ["#2f78c8", "#0f3166"], red: ["#c8403a", "#661418"], purple: ["#8a55c4", "#3b1c66"], gold: ["#ffd45a", "#a86b00"] };
/** The emblem on the cover: a wheel as a compass. Ours, no coat of arms. */
export const Emblem = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"><circle cx="32" cy="32" r="27" /><circle cx="32" cy="32" r="20" strokeWidth="1.500" /><path d="m32 8 6 18 18 6-18 6-6 18-6-18-18-6 18-6Z" fill="currentColor" /><circle cx="32" cy="32" r="5" fill="none" stroke="#0008" /></svg>
);
