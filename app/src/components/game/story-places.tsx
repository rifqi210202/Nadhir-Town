import type { ReactNode } from "react";
import type { PlaceId } from "@/game/story";

// The ten towns of the story, seen from the road. Drawn by hand in a box of 1600 by 300 that stands on the road, so
// everything that matters sits low and between 300 and 1300.
const row = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const Palm = ({ x, y = 300, k = 1 }: { x: number; y?: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-5 0Q-10-50 4-96L12-94Q2-50 7 0Z" fill="#a8713c" />{[-70, -30, 10, 50, 95].map((a) => <path key={a} d="M0 0Q34-26 66 4Q34-8 0 8Z" transform={`translate(8 -96) rotate(${a - 90 + 70})`} fill={a % 20 ? "#3f9a35" : "#54b344"} />)}<circle cx={6} cy={-90} r={6} fill="#7a4a28" /></g>;
const Bush = ({ x, k = 1, c = "#3f9a35" }: { x: number; k?: number; c?: string }) => <g transform={`translate(${x} 300) scale(${k})`} fill={c}><circle cx={-18} cy={-10} r={18} /><circle cx={6} cy={-18} r={24} /><circle cx={30} cy={-9} r={17} /></g>;
const Sea = ({ y = 226 }: { y?: number }) => <><rect y={y} width={1600} height={300 - y} fill="#1f8fd0" /><rect y={y} width={1600} height={8} fill="#8fdcf5" opacity={0.8} />{row(26, (i) => <path key={i} d="M0 0q9-7 18 0t18 0" transform={`translate(${(i * 197) % 1580} ${y + 18 + ((i * 31) % (280 - y))})`} fill="none" stroke="#c9f1fb" strokeWidth={3} strokeLinecap="round" opacity={0.75} />)}</>;
const Hut = ({ x, c, roof, w = 90, h = 54 }: { x: number; c: string; roof: string; w?: number; h?: number }) => <g transform={`translate(${x} ${300 - h})`}><rect width={w} height={h} fill={c} /><path d={`M-12 2L${w / 2}${-h * 0.75}L${w + 12} 2Z`} fill={roof} /><rect x={w / 2 - 9} y={h - 32} width={18} height={32} fill="#7a4a28" /><rect x={9} y={14} width={16} height={15} fill="#e6f6fe" stroke="#fff" strokeWidth={2} /><rect x={w - 25} y={14} width={16} height={15} fill="#e6f6fe" stroke="#fff" strokeWidth={2} /></g>;

const tower = (x: number, w: number, h: number, c: string) => <g key={x}><rect x={x} y={300 - h} width={w} height={h} fill={c} /><rect x={x} y={300 - h} width={w * 0.3} height={h} fill="#fff" opacity={0.18} />{row(Math.floor(h / 26) - 1, (j) => row(Math.floor(w / 24), (i) => <rect key={`${i}${j}`} x={x + 8 + i * 23} y={310 - h + j * 26} width={13} height={14} fill="#fff3b8" opacity={(i + j * 3 + x) % 4 ? 0.9 : 0.35} />))}</g>;
/** A stepped stone tower, as on the old temples of Java. */
const stupa = (x: number, k: number) => <g key={x} transform={`translate(${x} 300) scale(${k})`}>
  {[[-80, -34, 160, 34, "#6d6a78"], [-66, -64, 132, 32, "#85818f"], [-52, -104, 104, 42, "#767280"], [-42, -132, 84, 30, "#918d9b"], [-32, -158, 64, 28, "#7d7987"], [-22, -182, 44, 26, "#9a96a4"]].map(([a, b, w, h, c]) => <g key={b}><rect x={a} y={b} width={w} height={h} fill={c as string} /><rect x={Number(a) - 4} y={b} width={Number(w) + 8} height={6} fill="#b3afbd" /></g>)}
  <path d="M-13-180Q-15-208 0-232Q15-208 13-180Z" fill="#a5a1af" /><path d="M-15 0V-46Q0-66 15-46V0Z" fill="#3b3846" />{[-60, 46].map((a) => <path key={a} d={`M${a}-34q7-22 14 0Z`} fill="#a5a1af" />)}</g>;
/** Half of a split gate. */
const halfGate = (x: number, flip: number) => <g key={flip} transform={`translate(${x} 300) scale(${flip} 1)`}><path d="M0 0V-218L16-206V-178H28V-150H42V-116H56V-78H70V-38H84V0Z" fill="#c4622f" /><path d="M0 0V-218L7-212V0Z" fill="#8f4320" /><path d="M16-178H28M28-150H42M42-116H56M56-78H70M70-38H84" stroke="#ffd98a" strokeWidth={7} /><circle cx={34} cy={-96} r={9} fill="#ffd98a" /><circle cx={44} cy={-52} r={9} fill="#ffd98a" /></g>;
const ship = (x: number, y: number, k: number, sail: string) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-130 0Q-150-34-176-44L-128-34H96Q124-36 146-58Q132-8 104 0Z" fill="#8a4a22" /><path d="M-136-14H118" stroke="#ffd98a" strokeWidth={6} /><path d="M-40-34V-196M44-34V-176" stroke="#5a3118" strokeWidth={8} /><path d="M-34-190Q34-150 26-52L-34-46Z" fill={sail} /><path d="M50-170Q104-132 98-54L50-48Z" fill={sail} /><path d="M-46-186Q-102-116-170-50L-46-50Z" fill="#fff" /></g>;
const isle = (x: number, y: number, w: number, h: number) => <g key={x}><path d={`M${x} ${y}Q${x - 14} ${y - h * 0.7} ${x + w * 0.3} ${y - h}T${x + w * 0.8} ${y - h * 0.8}Q${x + w + 14} ${y - h * 0.4} ${x + w} ${y}Z`} fill="#3f9a35" /><path d={`M${x + w * 0.16} ${y - h * 0.5}Q${x + w * 0.34} ${y - h * 0.94} ${x + w * 0.6} ${y - h * 0.8}`} fill="none" stroke="#7cc653" strokeWidth={h * 0.13} strokeLinecap="round" /><path d={`M${x - 4} ${y}q${w * 0.1}-20 ${w * 0.2} 0t${w * 0.2} 0t${w * 0.2} 0t${w * 0.2} 0t${w * 0.22} 0Z`} fill="#efe2bd" /></g>;

export const places: Record<PlaceId, ReactNode> = {
  city: <>
    <path d="M0 250H1600V300H0Z" fill="#8ad06a" />
    {tower(40, 110, 190, "#5d87b8")}{tower(170, 84, 130, "#d98a5b")}{tower(300, 100, 220, "#3f6fa8")}{tower(430, 120, 150, "#e0a24b")}{tower(960, 110, 170, "#5a7fae")}{tower(1100, 90, 230, "#36619a")}{tower(1210, 120, 140, "#d9785b")}{tower(1370, 90, 200, "#5d87b8")}{tower(1490, 110, 150, "#e0a24b")}
    {/* the monument in the square */}
    <path d="M640 300L660 268H880L900 300Z" fill="#dfe7ee" /><path d="M706 268Q742 256 748 60H792Q798 256 834 268Z" fill="#f4f7fa" /><path d="M770 60H792Q798 256 834 268H770Z" fill="#c3ccd4" /><path d="M716 62H824L808 82H732Z" fill="#dfe7ee" /><path d="M770-6Q804 34 786 62H754Q738 30 770-6Z" fill="#ffc823" /><path d="M770 22Q786 44 778 62H762Q754 44 770 22Z" fill="#fff0a8" />
    {[590, 930, 200, 1330].map((x) => <Bush key={x} x={x} />)}
  </>,
  tea: <>
    <path d="M0 150Q220 40 460 130T900 90T1300 120T1600 70V300H0Z" fill="#6fa77f" /><path d="M0 210Q260 110 560 190T1080 160T1600 190V300H0Z" fill="#58a845" /><path d="M0 262Q300 190 700 244T1600 226V300H0Z" fill="#7cc653" />
    {row(6, (j) => <path key={j} d={`M0 ${232 + j * 13}Q300 ${170 + j * 13} 700 ${216 + j * 13}T1600 ${204 + j * 13}`} fill="none" stroke="#3f8f33" strokeWidth={7} strokeDasharray="22 7" strokeLinecap="round" opacity={0.85} />)}
    <Hut x={1010} c="#fff3d6" roof="#c8452a" /><Hut x={420} c="#ffb45e" roof="#7a4a28" w={74} h={46} />
    {[[60, 170, 1.5], [560, 128, 1.9], [1180, 150, 1.7]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity={0.75}><ellipse cx={90} rx={120} ry={15} /><ellipse cx={30} cy={-12} rx={60} ry={14} /><ellipse cx={150} cy={-9} rx={56} ry={12} /></g>)}
  </>,
  bridge: <>
    <path d="M0 210Q260 130 560 200T1160 180T1600 200V300H0Z" fill="#4b5f9e" />
    {[[60, 80, 120, "#5a4a9c"], [180, 90, 160, "#6d55b0"], [1300, 90, 150, "#6d55b0"], [1420, 100, 110, "#5a4a9c"]].map(([x, w, h, c]) => tower(x as number, w as number, h as number, c as string))}
    <path d="M0 256H1600V272H0Z" fill="#f4f7fa" /><path d="M0 268H1600V276H0Z" fill="#aab4bd" />{row(16, (i) => <rect key={i} x={40 + i * 104} y={272} width={16} height={28} fill="#c3ccd4" />)}
    <path d="M786 300L800 0H824L838 300Z" fill="#ff8a1f" /><path d="M812 300V0H824L838 300Z" fill="#d9601a" />{row(9, (i) => [-1, 1].map((d) => <path key={`${i}${d}`} d={`M812 ${14 + i * 14}L${812 + d * (640 - i * 64)} 258`} stroke="#fff" strokeWidth={4} opacity={0.9} />))}
    {row(16, (i) => <g key={i}><path d={`M${90 + i * 104} 256V222`} stroke="#26333f" strokeWidth={5} /><circle cx={90 + i * 104} cy={218} r={15} fill="#ffe89a" opacity={0.4} /><circle cx={90 + i * 104} cy={218} r={8} fill="#fff0a8" /></g>)}
  </>,
  temple: <>
    <path d="M980 250L1220 60Q1240 50 1262 62L1520 250Z" fill="#6a5aa0" /><path d="M1180 92L1220 60Q1240 50 1262 62L1290 84L1262 96L1236 82L1210 100Z" fill="#d9d2f0" /><path d="M0 248Q320 190 700 240T1600 230V300H0Z" fill="#8a9a3f" /><path d="M0 274Q400 240 800 268T1600 260V300H0Z" fill="#6f8f35" />
    {[stupa(400, 0.62), stupa(560, 0.8), stupa(1040, 0.8), stupa(1200, 0.62), stupa(800, 1.08)]}{[250, 690, 910, 1340].map((x) => <Bush key={x} x={x} c="#4f7a2c" k={0.8} />)}
  </>,
  volcano: <>
    <path d="M900 260L1130 40L1180 62L1240 34L1500 260Z" fill="#7a6a78" /><path d="M1130 40L1180 62L1240 34L1300 88L1250 78L1190 112L1130 74L1086 84Z" fill="#a593a5" />
    <path d="M250 270L520 74Q600 96 690 70L960 270Z" fill="#9a7b66" /><path d="M520 74Q600 96 690 70L668 96Q600 118 540 96Z" fill="#5f4436" />{row(7, (i) => <path key={i} d={`M${548 + i * 20} 108Q${500 + i * 34} 180 ${380 + i * 72} 266`} fill="none" stroke="#7d604e" strokeWidth={7} strokeLinecap="round" />)}
    <g fill="#fff" opacity={0.92}><circle cx={606} cy={52} r={26} /><circle cx={634} cy={18} r={34} /><circle cx={592} cy={2} r={28} /><circle cx={672} cy={-14} r={32} /></g>
    <path d="M0 246Q300 222 760 250T1600 240V300H0Z" fill="#e6c98a" /><path d="M0 276Q380 254 820 276T1600 268V300H0Z" fill="#d9b56c" />{row(9, (i) => <path key={i} d={`M${60 + i * 180} ${264 + (i % 3) * 9}q40-12 84 0`} fill="none" stroke="#c29a50" strokeWidth={4} strokeLinecap="round" />)}
  </>,
  gate: <>
    <path d="M0 190Q200 150 400 196V240H0Z" fill="#7a5a9c" /><Sea y={220} /><path d="M0 286Q400 262 800 284T1600 276V300H0Z" fill="#f2d9a0" />
    {[halfGate(846, 1), halfGate(754, -1)]}
    {[520, 1080].map((x) => <g key={x} transform={`translate(${x} 300)`}><path d="M-6 0V-150" stroke="#7a4a28" strokeWidth={7} /><path d="M-6-150Q14-214 54-184Q30-184 30-150" fill="none" stroke="#e8c04c" strokeWidth={8} strokeLinecap="round" /><path d="M30-150l-9 24h18Z" fill="#ffd23f" /><path d="M-6-128h26v64h-26Z" fill="#fff" /><path d="M-6-128h26v12h-26Z" fill="#e02d2d" /></g>)}
    <Palm x={330} /><Palm x={1290} k={1.15} /><Palm x={180} k={0.85} /><Palm x={1450} k={0.9} />
  </>,
  bay: <>
    <Sea y={196} /><path d="M-40 232Q90 60 240 130T520 226Q560 240 560 250H-40Z" fill="#54b344" /><path d="M1000 240Q1120 70 1290 120T1660 200V250H1000Z" fill="#3f9a35" /><path d="M20 190Q120 90 230 150M1120 170Q1200 110 1300 150" fill="none" stroke="#9be07a" strokeWidth={16} strokeLinecap="round" opacity={0.8} />
    <path d="M620 210l26-46v40h40q-8 16-20 18h-34q-10-2-12-12Z" fill="#fff" /><path d="M836 224l22-40v34h34q-7 14-17 16h-29q-8-2-10-10Z" fill="#ffd23f" />
    <path d="M0 262Q300 236 760 262T1600 250V300H0Z" fill="#fff0c4" /><path d="M0 256Q300 230 760 256T1600 244" fill="none" stroke="#fff" strokeWidth={7} opacity={0.9} />
    {[["#e02d2d", 700], ["#1557a3", 930]].map(([c, x]) => <g key={x} transform={`translate(${x} 300)`}><path d="M0 0V-70" stroke="#8f9aa5" strokeWidth={5} /><path d="M-46-58Q0-108 46-58Z" fill={c as string} /><path d="M-15-60Q0-104 15-60Z" fill="#fff" /></g>)}<Palm x={420} /><Palm x={1180} /><Palm x={1330} k={0.85} />
  </>,
  ships: <>
    {[[20, 80, 110, "#24386e"], [110, 100, 160, "#1d2f60"], [1360, 90, 150, "#24386e"], [1470, 110, 110, "#1d2f60"]].map(([x, w, h, c]) => tower(x as number, w as number, h as number, c as string))}
    <rect y={226} width={1600} height={74} fill="#143a72" />{row(22, (i) => <path key={i} d={`M${(i * 173) % 1560} ${240 + ((i * 23) % 44)}h${20 + (i % 3) * 12}`} stroke="#ffe89a" strokeWidth={4} strokeLinecap="round" opacity={0.55} />)}
    {[ship(470, 262, 0.95, "#e8402c"), ship(860, 270, 1.15, "#ffc823"), ship(1230, 258, 0.85, "#1f9fb0")]}
    <rect y={282} width={1600} height={18} fill="#7a4a28" />{row(20, (i) => <rect key={i} x={i * 84} y={276} width={12} height={24} fill="#5a3118" />)}{row(8, (i) => <g key={i}><path d={`M${90 + i * 204} 282V206`} stroke="#26333f" strokeWidth={6} /><circle cx={90 + i * 204} cy={200} r={20} fill="#ffe89a" opacity={0.35} /><circle cx={90 + i * 204} cy={200} r={9} fill="#fff0a8" /></g>)}
  </>,
  isles: <>
    <rect y={186} width={1600} height={114} fill="#19b3c9" /><rect y={186} width={1600} height={7} fill="#c9f6f5" /><path d="M0 250Q260 222 560 256T1080 246T1600 258V300H0Z" fill="#6fe0d8" opacity={0.8} />
    {[isle(120, 206, 90, 62), isle(300, 224, 150, 120), isle(560, 212, 90, 80), isle(720, 236, 190, 150), isle(990, 216, 110, 96), isle(1150, 238, 170, 124), isle(1400, 210, 100, 72)]}
    <g transform="translate(640 266)"><path d="M-54 0H54Q46 16 34 16H-38Q-50 14-54 0Z" fill="#e8402c" /><path d="M-70 18H60" stroke="#ffd23f" strokeWidth={5} /><path d="M-10 0V-34H22V0" fill="#fff" /></g>
    {row(8, (i) => <path key={i} d="M0 0q10-7 20 0t20 0" transform={`translate(${80 + i * 200} ${274 + (i % 2) * 12})`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} />)}<Palm x={1380} k={1.1} /><Palm x={1470} k={0.8} /><Palm x={60} />
  </>,
  circuit: <>
    <path d="M0 210Q300 170 700 206T1600 190V300H0Z" fill="#1f4a3a" />
    {/* the stand with its crowd */}
    <path d="M60 300V176L560 150V300Z" fill="#33477f" /><path d="M40 178L570 140V154L40 194Z" fill="#e8402c" />{row(4, (j) => row(20, (i) => <circle key={`${i}${j}`} cx={80 + i * 24} cy={204 + j * 24 - i} r={7} fill={["#ffd23f", "#e8402c", "#fff", "#1f9fb0", "#d96a9c"][(i * 3 + j) % 5]} />))}
    <path d="M1080 300V150L1540 176V300Z" fill="#33477f" /><path d="M1070 140L1560 178V194L1070 154Z" fill="#1f9fb0" />{row(4, (j) => row(18, (i) => <circle key={`${i}${j}`} cx={1104 + i * 24} cy={186 + j * 26 + i} r={7} fill={["#fff", "#ffd23f", "#d96a9c", "#e8402c", "#1f9fb0"][(i * 2 + j) % 5]} />))}
    {/* the monument: a globe with the equator around it */}
    <path d="M730 300L748 250H872L890 300Z" fill="#dfe7ee" /><rect x={768} y={150} width={16} height={104} fill="#c3ccd4" /><rect x={836} y={150} width={16} height={104} fill="#aab4bd" /><circle cx={810} cy={112} r={62} fill="#1f8fd0" /><path d="M772 78q26-22 46-8t-10 34t-34 6ZM824 122q26-14 38 4t-20 34t-18-20Z" fill="#54b344" /><ellipse cx={810} cy={112} rx={86} ry={20} fill="none" stroke="#ffc823" strokeWidth={10} /><path d="M752 106a62 62 0 0 1 116 0" fill="none" stroke="#1f8fd0" strokeWidth={13} opacity={0} />
    {[620, 1000].map((x) => <g key={x}><path d={`M${x} 300V60`} stroke="#8f9aa5" strokeWidth={9} /><rect x={x - 42} y={34} width={84} height={34} rx={5} fill="#26333f" />{[-26, 0, 26].map((d) => <circle key={d} cx={x + d} cy={51} r={11} fill="#fffbe0" />)}<path d={`M${x - 42} 68L${x - 150} 300H${x + 150}L${x + 42} 68Z`} fill="#fff" opacity={0.09} /></g>)}
  </>,
};
