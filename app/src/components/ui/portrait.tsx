"use client";
import clsx from "clsx";
import { memo, useId, type ReactNode } from "react";
import type { State } from "@/game/engine";
import { carModel, type Look, type Rarity } from "@/game/catalog";
import { pictures } from "@/game/pictures";
import { readPhoto, type Title } from "@/game/profile";
import { useLang } from "@/game/i18n";
import { Avatar } from "./avatar";
import { CarSprite } from "./car-sprite";
import { FlagIcon, PistonIcon, TrophyIcon, TurboIcon, WheelIcon } from "./game-icons";

// The photo of the player in its frame, the medals and the title plates. All drawn for this game, so this file has its own colors.
const EDGE = "#08264a", ink = { stroke: EDGE, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const, thin = { ...ink, strokeWidth: 2 } as const;
/** The same thing mirrored on the right side. */
const Both = ({ children }: { children: ReactNode }) => <>{children}<g transform="matrix(-1 0 0 1 120 0)">{children}</g></>;

/** Faces and things on a colored card, 100 by 100. */
const ears = (c: string, inner: string) => <><path d="M22 44 24 14 46 28ZM78 44 76 14 54 28Z" fill={c} {...ink} /><path d="M28 34 30 23 39 29ZM72 34 70 23 61 29Z" fill={inner} /></>;
const eyes = <><ellipse cx="37" cy="52" rx="5" ry="6.500" fill="#1c1206" /><ellipse cx="63" cy="52" rx="5" ry="6.500" fill="#1c1206" /><circle cx="39" cy="49.500" r="2" fill="#fff" /><circle cx="65" cy="49.500" r="2" fill="#fff" /></>;
const snout = <><path d="M45 61H55L50 67Z" fill="#c4476a" {...thin} /><path d="M50 67C48 74 41 74 39 70M50 67C52 74 59 74 61 70" fill="none" {...thin} strokeWidth={2.5} /></>;
const faces: Record<string, { back: [string, string]; body: ReactNode }> = {
  cat: { back: ["#ffdb57", "#ff9d2e"], body: <>{ears("#f59a3a", "#ffd9b8")}<path d="M50 24C76 24 86 40 86 58C86 80 70 90 50 90C30 90 14 80 14 58C14 40 24 24 50 24Z" fill="#f59a3a" {...ink} /><path d="M50 90C34 90 26 80 28 68C36 60 64 60 72 68C74 80 66 90 50 90Z" fill="#fff3e0" /><path d="M16 60H30M16 70 30 68M84 60H70M84 70 70 68" {...thin} fill="none" />{eyes}{snout}<path d="M18 40C18 20 82 20 82 40L78 44C60 38 40 38 22 44Z" fill="#1f7fd6" {...ink} /><path d="M30 41C44 34 56 34 70 41L74 48C58 42 42 42 26 48Z" fill="#135ca6" {...ink} /><circle cx="50" cy="31" r="5" fill="#ffd23f" {...thin} /></> },
  tiger: { back: ["#7fd3ff", "#1f7fd6"], body: <><circle cx="24" cy="28" r="12" fill="#ff9d2e" {...ink} /><circle cx="76" cy="28" r="12" fill="#ff9d2e" {...ink} /><circle cx="24" cy="28" r="5" fill="#ffe3c2" /><circle cx="76" cy="28" r="5" fill="#ffe3c2" /><path d="M50 18C78 18 88 38 88 56C88 80 70 90 50 90C30 90 12 80 12 56C12 38 22 18 50 18Z" fill="#ff9d2e" {...ink} /><path d="M50 20V34M40 22 43 32M60 22 57 32M14 54 26 57M15 66 27 65M86 54 74 57M85 66 73 65" fill="none" stroke="#2c1709" strokeWidth="5" strokeLinecap="round" /><path d="M50 88C34 88 26 80 29 69C36 60 64 60 71 69C74 80 66 88 50 88Z" fill="#fff3e0" /><path d="M29 43 43 47M71 43 57 47" stroke="#2c1709" strokeWidth="3.500" strokeLinecap="round" />{eyes}{snout}</> },
  panda: { back: ["#b9f58f", "#35a86b"], body: <><circle cx="22" cy="28" r="13" fill="#23272e" {...ink} /><circle cx="78" cy="28" r="13" fill="#23272e" {...ink} /><path d="M50 18C78 18 88 38 88 56C88 80 70 90 50 90C30 90 12 80 12 56C12 38 22 18 50 18Z" fill="#fff" {...ink} /><ellipse cx="34" cy="53" rx="12" ry="14" transform="rotate(20 34 53)" fill="#23272e" /><ellipse cx="66" cy="53" rx="12" ry="14" transform="rotate(-20 66 53)" fill="#23272e" /><circle cx="36" cy="52" r="5" fill="#fff" /><circle cx="64" cy="52" r="5" fill="#fff" /><circle cx="37" cy="53" r="3" fill="#0d1116" /><circle cx="63" cy="53" r="3" fill="#0d1116" />{snout}</> },
  robot: { back: ["#cbb4ff", "#6d3fdc"], body: <><path d="M50 26V12" {...ink} strokeWidth={6} /><circle cx="50" cy="10" r="6" fill="#ff5a3c" {...ink} /><rect x="8" y="44" width="12" height="24" rx="4" fill="#8fa3b5" {...ink} /><rect x="80" y="44" width="12" height="24" rx="4" fill="#8fa3b5" {...ink} /><rect x="17" y="24" width="66" height="64" rx="14" fill="#dfe7ee" {...ink} /><rect x="25" y="36" width="50" height="24" rx="10" fill="#12314f" {...ink} /><circle cx="38" cy="48" r="6" fill="#5df0ff" /><circle cx="62" cy="48" r="6" fill="#5df0ff" /><path d="M34 70H66V80H34Z" fill="#8fa3b5" {...thin} /><path d="M42 70V80M50 70V80M58 70V80" {...thin} /><path d="M24 30C28 27 36 27 42 27" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></> },
  racer: { back: ["#ff8a6a", "#c0261c"], body: <><path d="M50 12C80 12 90 34 88 58C87 78 74 90 50 90C26 90 13 78 12 58C10 34 20 12 50 12Z" fill="#f4f8fb" {...ink} /><path d="M42 12H58V36H42Z" fill="#e8322a" /><path d="M14 44C30 34 70 34 86 44V66C70 72 30 72 14 66Z" fill="#17324d" {...ink} /><path d="M20 47C32 41 48 40 58 41L46 66C34 66 26 65 20 63Z" fill="#69c6ff" opacity=".75" /><path d="M36 80H64" {...ink} strokeWidth={5} /><path d="M24 28C28 21 34 18 38 17" fill="none" stroke="#b9cfe2" strokeWidth="5" strokeLinecap="round" /></> },
};
const things: Record<string, { back: [string, string]; Icon: (p: { className?: string }) => ReactNode }> = { wheel: { back: ["#7fd3ff", "#1557a3"], Icon: WheelIcon }, piston: { back: ["#ffdb57", "#ff8a1f"], Icon: PistonIcon }, turbo: { back: ["#b9f58f", "#2f9a55"], Icon: TurboIcon }, cup: { back: ["#cbb4ff", "#6d3fdc"], Icon: TrophyIcon }, flag: { back: ["#ff9b8f", "#c0261c"], Icon: FlagIcon } };
function Art({ id }: { id: string }) {
  const f = faces[id], x = things[id], [a, b] = (f ?? x).back;
  return <span className="absolute inset-0 grid place-items-center" style={{ background: `radial-gradient(circle at 50% 30%, ${a}, ${b})` }}>{f ? <svg aria-hidden viewBox="0 0 100 100" className="size-[88%]">{f.body}</svg> : <x.Icon className="size-[72%]" />}</span>;
}
type Who = Pick<State, "avatar" | "profile" | "known">;
/** What is inside the frame. Without its picture an uploaded photo is the avatar again. */
export function PhotoPicture({ who, photo = who.profile.photo }: { who: Who; photo?: string }) {
  const x = readPhoto(who, photo), own = x?.kind === "own" ? pictures.get(x.picture) : null;
  if (own) return <img src={own} alt="" className="absolute inset-0 size-full object-cover" />;
  if (x?.kind === "art") return <Art id={x.id} />;
  if (x?.kind === "car") return <span className="absolute inset-0 grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#fff,#8ecdf2)]"><CarSprite small model={x.model} paint={carModel(x.model).paint} className="w-[112%]! max-w-none" /></span>;
  return <Me look={who.avatar} />;
}
const Me = ({ look }: { look: Look }) => <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,#a9e0ff,#3d9fe0)]"><Avatar look={look} crop="face" className="absolute inset-x-0 bottom-0 size-full" /></span>;

const OUT = "M34 8H86Q112 8 112 34V86Q112 112 86 112H34Q8 112 8 86V34Q8 8 34 8Z", IN = "M36 20Q20 20 20 36V84Q20 100 36 100H84Q100 100 100 84V36Q100 20 84 20Z";
type Metal = [light: string, mid: string, dark: string, edge: string];
const gold: Metal = ["#fff3b0", "#ffc21f", "#d98200", "#7a4300"], silver: Metal = ["#ffffff", "#c9d5e0", "#7f93a6", "#2f4357"], bronze: Metal = ["#ffd9b0", "#dd8a45", "#a4531c", "#552407"], ruby: Metal = ["#ffb9b0", "#e8322a", "#96100f", "#4a0505"], ice: Metal = ["#ffffff", "#8fe3ff", "#3a8fe0", "#0b3a7a"];
/** The band around the photo, with light on its upper half. */
function Ring({ c, id, over, stroke }: { c: Metal; id: string; over?: ReactNode; stroke?: string }) {
  return <><linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={c[0]} /><stop offset=".45" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient><clipPath id={`${id}c`}><path d={OUT + IN} clipRule="evenodd" /></clipPath>
    <path d={OUT + IN} fillRule="evenodd" fill={`url(#${id}m)`} stroke={stroke ?? c[3]} strokeWidth="3" />{over && <g clipPath={`url(#${id}c)`}>{over}</g>}
    <path d="M13 40V35Q13 13 35 13H85Q107 13 107 35V40" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" /></>;
}
const Gem = ({ x, y, k = 1, c = "#5df0ff", d = "#1f7fd6" }: { x: number; y: number; k?: number; c?: string; d?: string }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M0-9 8 0 0 9-8 0Z" fill={d} {...thin} /><path d="M0-9 8 0H-8Z" fill={c} /><path d="M0-9 3 0H-3Z" fill="#fff" opacity=".7" /></g>;
const Bolt = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><circle r="6.500" fill="#dfe7ee" {...thin} /><path d="M-3.500-3.500 3.500 3.500" {...thin} strokeWidth={2.5} /></g>;
const kawung = Array.from({ length: 81 }, (_, i) => [6 + (i % 9) * 13.5, 6 + Math.floor(i / 9) * 13.5]).filter(([x, y]) => x < 24 || x > 96 || y < 24 || y > 96);
const leaf = (x: number, y: number, turn: number) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${turn})`} d="M0 0C-8-4-9-13 0-20C9-13 8-4 0 0Z" fill="#ffc21f" stroke="#7a4300" strokeWidth="2" strokeLinejoin="round" />;
const Crown = ({ y = 0, c = gold, k = 1 }: { y?: number; c?: Metal; k?: number }) => <g transform={`translate(60 ${y}) scale(${k})`}><path d="M-24 8-29-14-13-4 0-20 13-4 29-14 24 8Q0 14-24 8Z" fill={c[1]} stroke={c[3]} strokeWidth="3" strokeLinejoin="round" /><path d="M-22 5Q0 11 22 5" fill="none" stroke={c[0]} strokeWidth="3" /><circle cy="-20" r="4" fill={c[0]} stroke={c[3]} strokeWidth="2" /><circle cx="-29" cy="-14" r="3.500" fill={c[0]} stroke={c[3]} strokeWidth="2" /><circle cx="29" cy="-14" r="3.500" fill={c[0]} stroke={c[3]} strokeWidth="2" /><circle cy="0" r="4" fill="#e8322a" stroke={c[3]} strokeWidth="2" /></g>;
/** VIP frames grow with the level: a crest, stones in the corners, fins, and a crown. */
function VipRing({ c, id, n }: { c: Metal; id: string; n: 1 | 3 | 5 | 7 | 10 }) {
  const stone = n === 7 ? ["#ffd0c8", "#e8322a"] : n === 10 ? ["#e6fbff", "#3a8fe0"] : ["#d9f4ff", "#1f7fd6"], part = { fill: `url(#${id}m)`, stroke: c[3], strokeWidth: 3, strokeLinejoin: "round" } as const;
  return <>
    {n >= 5 && <Both><path d="M12 92-6 82 0 70-10 58 0 48-6 30 12 40Z" {...part} /><path d="M6 76 2 72M4 58 0 56M6 44 2 40" stroke={c[0]} strokeWidth="2.500" strokeLinecap="round" /></Both>}
    {n >= 7 && <Both><path d="M20 110 4 118 8 100Z" {...part} /><path d="M18 14 2 0 10 24Z" {...part} /></Both>}
    <Ring c={c} id={id} />
    <Both><path d="M40 6 26 3 14 14 3 26 6 40 18 32 32 18Z" {...part} /></Both>
    <path d="M36 12 48 2 60-7 72 2 84 12 72 20H48Z" {...part} /><path d="M40 110 60 122 80 110 72 102H48Z" {...part} />
    {n >= 3 && <Both><Gem x={17} y={17} k={0.75} c={stone[0]} d={stone[1]} /></Both>}
    {n === 10 ? <Crown y={-3} c={gold} k={0.72} /> : <Gem x={60} y={6} c={stone[0]} d={stone[1]} />}
    <text x="60" y="115" textAnchor="middle" fontSize="11" className="wide" fill="#fff" stroke={c[3]} strokeWidth="3" paintOrder="stroke">VIP</text></>;
}
const drawings: Record<string, (id: string) => { back?: ReactNode; front: ReactNode }> = {
  blue: (id) => ({ front: <><Ring id={id} c={["#a9e0ff", "#2f8fe0", "#0b5fae", EDGE]} /><path d="m60 99 4 7 8 1-6 6 1 8-7-4-7 4 1-8-6-6 8-1Z" fill="#ffd23f" {...thin} /></> }),
  tire: (id) => ({ back: <path d={OUT} fill="none" stroke="#1c242c" strokeWidth="9" strokeDasharray="7 5" />, front: <Ring id={id} c={["#5b6975", "#333e48", "#1c242c", "#0b1016"]} over={<path d="M35 16H85Q104 16 104 35V85Q104 104 85 104H35Q16 104 16 85V35Q16 16 35 16Z" fill="none" stroke="#ffd23f" strokeWidth="2.500" />} /> }),
  chrome: (id) => ({ front: <><Ring id={id} c={silver} over={<path d="M0 62C30 54 90 72 120 58V74C90 88 30 70 0 80Z" fill="#5f7488" opacity=".5" />} /><Both><path d="M8 52H20V68H8Z" fill="#eef4f9" stroke="#2f4357" strokeWidth="2.500" /></Both></> }),
  finish: (id) => ({ front: <><Ring id={id} c={["#fff", "#fff", "#dfe7ee", "#0d1116"]} over={Array.from({ length: 20 }, (_, y) => Array.from({ length: 20 }, (_, x) => ((x + y) % 2 && (x < 4 || x > 15 || y < 4 || y > 15) ? <rect key={`${x}-${y}`} x={x * 6} y={y * 6} width="6" height="6" fill="#1c222a" /> : null)))} /><path d="M26 101H94L88 110 94 119H26L32 110Z" fill="#e8322a" stroke="#5a0b08" strokeWidth="2.500" strokeLinejoin="round" /><path d="M44 110H76" stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" /></> }),
  flame: (id) => ({ back: <><path d="M10 92C-6 74 6 62-2 44 8 48 12 40 10 26 20 30 24 18 22 4 34 10 42 6 46-8 54 0 58-2 62-12 68 0 74 0 80-6 82 8 90 8 98 2 98 16 104 22 114 20 108 36 112 44 122 46 116 60 124 74 110 92Z" fill="#ff5a1f" stroke="#7a1500" strokeWidth="3" strokeLinejoin="round" /><path d="M14 84C4 70 14 62 8 52 18 50 18 40 18 32 28 30 30 22 30 14 40 16 46 8 50 2 56 8 60 4 64 0 68 8 76 8 80 6 82 16 90 16 94 14 96 24 100 30 106 32 104 42 106 50 112 54 108 64 112 74 106 84Z" fill="#ffc21f" /></>, front: <Ring id={id} c={["#ffe27a", "#ff8a1f", "#d13a0a", "#7a1500"]} /> }),
  bolts: (id) => ({ front: <><Ring id={id} c={["#b9c7d4", "#7d90a3", "#4d5f71", "#1b2835"]} over={<g>{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 12 - 10} 116 ${i * 12 + 4} 98H${i * 12 + 10}L${i * 12 - 4} 116Z`} fill="#ffc823" />)}<path d="M0 100H120" stroke="#1b2835" strokeWidth="0" /></g>} />{[[17, 17], [103, 17], [17, 103], [103, 103]].map(([x, y]) => <Bolt key={`${x}${y}`} x={x} y={y} />)}</> }),
  batik: (id) => ({ front: <><Ring id={id} c={["#a9622c", "#7a4320", "#4d260d", "#2b1204"]} over={<g fill="#f3d9a4">{kawung.map(([x, y]) => <g key={`${x},${y}`} transform={`translate(${x} ${y})`}>{[45, 135, 225, 315].map((a) => <ellipse key={a} cx="4.200" rx="3.600" ry="2" transform={`rotate(${a})`} />)}</g>)}</g>} /><path d={IN} fill="none" stroke="#ffc21f" strokeWidth="3" /><path d={OUT} fill="none" stroke="#ffc21f" strokeWidth="2" /><Gem x={60} y={9} c="#ffe27a" d="#d98200" /></> }),
  neon: (id) => ({ back: <path d={OUT} fill="none" stroke="#ff3fa4" strokeWidth="14" opacity=".28" />, front: <><Ring id={id} c={["#3a2a6e", "#22164a", "#120a2c", "#0a0418"]} /><path d="M60 13H85Q107 13 107 35V85Q107 107 85 107H60" fill="none" stroke="#35e7ff" strokeWidth="6" opacity=".45" /><path d="M60 13H35Q13 13 13 35V85Q13 107 35 107H60" fill="none" stroke="#ff3fa4" strokeWidth="6" opacity=".45" /><path d="M66 13H85Q107 13 107 35V85Q107 107 85 107H66" fill="none" stroke="#c9faff" strokeWidth="2.500" strokeLinecap="round" /><path d="M54 13H35Q13 13 13 35V85Q13 107 35 107H54" fill="none" stroke="#ffd0ea" strokeWidth="2.500" strokeLinecap="round" /></> }),
  wings: (id) => ({ back: <Both><path d="M16 96C-4 92-14 76-16 54-10 58-6 58-3 56-10 46-13 36-12 24-6 30 0 32 5 31 2 24 3 16 6 10L24 40Z" fill="#eaf1f7" stroke="#2f4357" strokeWidth="3" strokeLinejoin="round" /><path d="M-10 62C-4 66 4 66 10 64M-6 40C0 46 8 48 14 46" fill="none" stroke="#8fa3b5" strokeWidth="3" strokeLinecap="round" /></Both>, front: <><Ring id={id} c={silver} /><Gem x={60} y={10} k={1.1} /></> }),
  crystal: (id) => ({ back: <Both><path d="M10 90-6 76 6 60ZM8 56-8 40 14 30ZM30 12 20-6 46 6Z" fill="#a27bfa" stroke="#2c1266" strokeWidth="3" strokeLinejoin="round" /></Both>, front: <><Ring id={id} c={["#eadcff", "#8a5cf0", "#4a22b0", "#2c1266"]} over={<path d="M8 8 20 36 8 60 20 84 8 112 36 100 60 112 84 100 112 112 100 84 112 60 100 36 112 8 84 20 60 8 36 20Z" fill="#fff" opacity=".22" />} /><path d="M46 10 52-8H68L74 10 60 26Z" fill="#8a5cf0" stroke="#2c1266" strokeWidth="3" strokeLinejoin="round" /><path d="M52-8H68L64 8H56Z" fill="#e6d8ff" /><path d="M56 8H64L60 24Z" fill="#c4a8ff" /></> }),
  laurel: (id) => ({ back: <Both>{[[14, 104, -62], [6, 90, -48], [2, 74, -34], [2, 58, -22], [6, 42, -10]].map(([x, y, a]) => leaf(x, y, a))}{[[26, 114, -110], [10, 100, -120], [6, 84, -118]].map(([x, y, a]) => leaf(x, y, a + 40))}</Both>, front: <><Ring id={id} c={gold} /><path d="m60-4 6 11 12 2-9 9 2 12-11-5-11 5 2-12-9-9 12-2Z" fill="#fff3b0" stroke="#7a4300" strokeWidth="3" strokeLinejoin="round" /></> }),
  legend: (id) => ({ back: <Both><path d="M14 100C-8 98-16 80-14 60-8 64-4 63-2 60-10 48-10 36-6 26 0 32 6 32 10 28L26 60Z" fill="#ffc21f" stroke="#7a4300" strokeWidth="3" strokeLinejoin="round" /><path d="M-8 70C0 76 8 74 12 72M-4 44C2 50 8 50 14 48" fill="none" stroke="#fff3b0" strokeWidth="3" strokeLinecap="round" /></Both>, front: <><Ring id={id} c={gold} /><Both><Gem x={16} y={18} k={0.9} c="#ffd0c8" d="#e8322a" /></Both><Crown y={4} /><path d="M22 100H98L90 109 98 120H22L30 109Z" fill="#c0261c" stroke="#4a0505" strokeWidth="2.500" strokeLinejoin="round" /><text x="60" y="114" textAnchor="middle" fontSize="12" className="wide" fill="#ffe27a">100</text></> }),
  vip1: (id) => ({ front: <VipRing id={id} c={bronze} n={1} /> }), vip3: (id) => ({ front: <VipRing id={id} c={silver} n={3} /> }), vip5: (id) => ({ front: <VipRing id={id} c={gold} n={5} /> }), vip7: (id) => ({ front: <VipRing id={id} c={ruby} n={7} /> }), vip10: (id) => ({ front: <VipRing id={id} c={ice} n={10} /> }),
};
const FrameArt = memo(function FrameArt({ frame, part }: { frame: string; part: "back" | "front" }) { const id = useId(); return <svg aria-hidden viewBox="0 0 120 120" className="absolute inset-0 size-full overflow-visible">{drawings[frame](id)[part]}</svg>; });
/** The photo of the player in a frame. Wings and flames stick out a little, so leave some air around it. The parent gives the size. */
export function Portrait({ who, photo, frame = who.profile.frame, label, className }: { who: Who; photo?: string; frame?: string; label?: string; className?: string }) {
  return <span role={label ? "img" : undefined} aria-label={label} data-frame={frame} className={clsx("relative isolate block shrink-0", className)}><FrameArt frame={frame} part="back" /><span className="absolute inset-[16%] overflow-hidden rounded-[18%]"><PhotoPicture who={who} photo={photo} /></span><FrameArt frame={frame} part="front" /></span>;
}

const metals: Record<Rarity, Metal> = { common: ["#e6eef5", "#9fb2c4", "#61778b", "#22384d"], uncommon: ["#d2f7b8", "#5ec94c", "#21690f", "#0f3a06"], rare: ["#bfe6ff", "#2f8fe0", "#0b4c94", EDGE], epic: ["#e3d5ff", "#8a5cf0", "#4a22b0", "#2c1266"], legendary: gold };
/** A shield with wings and something on it. The better the kind, the richer it is. */
export function Medal({ kind, children, empty, className }: { kind: Rarity; children?: ReactNode; /** A place that waits for one. */ empty?: boolean; className?: string }) {
  const id = useId(), c = metals[kind], rich = kind === "epic" || kind === "legendary", part = { fill: `url(#${id})`, stroke: c[3], strokeWidth: 3, strokeLinejoin: "round" } as const;
  if (empty) return <span className={clsx("relative grid place-items-center", className)}><svg aria-hidden viewBox="0 0 120 100" className="absolute inset-0 size-full"><path d="M60 8 92 20V52C92 74 78 88 60 95 42 88 28 74 28 52V20Z" fill="#fff" fillOpacity=".08" stroke="var(--c-hud-line)" strokeWidth="3" strokeDasharray="7 6" strokeLinejoin="round" /></svg></span>;
  return (
    <span className={clsx("relative grid place-items-center", className)}>
      <svg aria-hidden viewBox="0 0 120 100" className="absolute inset-0 size-full overflow-visible"><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={c[0]} /><stop offset=".5" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient>
        <Both><path d={rich ? "M34 66 8 60 14 52 0 44 9 37-4 24 32 28Z" : "M34 60 12 54 18 47 6 38 34 32Z"} {...part} />{rich && <path d="M12 41 28 44M16 55 28 56" stroke={c[0]} strokeWidth="3" strokeLinecap="round" />}</Both>
        <path d="M60 4 94 17V52C94 75 79 90 60 98 41 90 26 75 26 52V17Z" {...part} /><path d="M60 15 84 24V51C84 68 74 80 60 87 46 80 36 68 36 51V24Z" fill={c[2]} stroke={c[0]} strokeWidth="2.500" strokeLinejoin="round" /><path d="M60 15 84 24V46C68 42 52 42 36 46V24Z" fill="#fff" opacity=".22" />
        {rich && <path d="M46 6 50-6 60 1 70-6 74 6 60 2Z" fill={c[0]} stroke={c[3]} strokeWidth="2.500" strokeLinejoin="round" />}</svg>
      <span className="wide relative grid size-[44%] place-items-center text-on-hud [&_svg]:size-full">{children}</span>
    </span>);
}

const plates: Record<Rarity, string> = { common: "from-[#7d93a8] to-[#4a6077]", uncommon: "from-[#4aa838] to-[#1c5c0c]", rare: "from-[#2f8fe0] to-[#0b4c94]", epic: "from-[#8a5cf0] to-[#4a22b0]", legendary: "from-[#ffdb57] to-[#ffa51f]" };
/** The title under a name. */
export function TitlePlate({ title, className }: { title: Title; className?: string }) {
  const { t } = useLang(), best = title.rarity === "legendary";
  return <span data-title={title.id} className={clsx("inline-flex max-w-full items-center gap-1.5 rounded-[6px_16px_6px_16px] border-2 bg-linear-to-b px-3 py-0.5 text-sm leading-5 font-bold shadow-[inset_0_1.5px_0_rgb(255_255_255/.5),0_2px_0_rgb(8_38_74/.5)]", plates[title.rarity], best ? "border-surface text-on-cta" : "border-hud-line text-on-hud", className)}>
    <svg aria-hidden viewBox="0 0 20 20" className="size-4 shrink-0 fill-current"><path d="m10 1 2.700 6 6.300.6-4.800 4.300 1.500 6.500L10 15l-5.700 3.400 1.500-6.500L1 7.600 7.300 7Z" /></svg><span className="truncate">{t(...title.name)}</span></span>;
}
/** The rank for spending, with a little crown. Gray until the first level. */
export function VipBadge({ level, className }: { level: number; className?: string }) {
  return <span className={clsx("wide inline-flex items-center gap-1 rounded-pill border-2 px-2 text-sm leading-5 whitespace-nowrap", level ? "gloss-cta text-on-cta" : "border-hud-line bg-hud text-on-hud-muted", className)}><svg aria-hidden viewBox="0 0 24 20" className="h-3.5 w-4.5"><path d="M4 17 1 4l7 5 4-8 4 8 7-5-3 13Z" className="fill-current" /></svg>VIP {level}</span>;
}
