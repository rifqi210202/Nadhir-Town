import { memo, useId, type ReactNode } from "react";
import type { ClothId, Look } from "@/game/catalog";

// The player, drawn from scratch as a paper doll: 200 by 300, chubby like the cars. Clothes and hair are layers over one body.
const INK = "#2c1709", line = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const, thin = { ...line, strokeWidth: 3 } as const, bare = { fill: "none", ...thin } as const;
/** Draws the same thing on the other side too. */
const Both = ({ children }: { children: ReactNode }) => <>{children}<g transform="matrix(-1 0 0 1 200 0)">{children}</g></>;

const TORSO = "M74 137C61 139 57 150 56 166L57 211H143L144 166C143 150 139 139 126 137Z";
const LONG = "M68 141C53 146 43 168 37 191L57 199C62 184 65 176 70 168Z", SHORT = "M68 141C55 145 47 157 42 173L62 181C65 174 67 171 70 168Z";
type Top = { color: string; sleeve?: string; long?: boolean; /** Drawn inside the outline of the shirt. */ print?: ReactNode; over?: ReactNode; behind?: ReactNode };
const V = (c: string) => <path d="M84 134 100 156 116 134Z" fill={c} {...thin} />;
const Collar = ({ c }: { c: string }) => <Both><path d="M85 132 100 149 88 159 77 139Z" fill={c} {...thin} /></Both>;
const kawung = [[72, 156], [100, 168], [128, 156], [72, 180], [128, 180], [100, 192], [72, 204], [128, 204]].map(([x, y]) => <g key={`${x},${y}`} transform={`translate(${x} ${y})`} fill="#f3d9a4">{[45, 135, 225, 315].map((a) => <ellipse key={a} cx="6.5" rx="5.5" ry="3" transform={`rotate(${a})`} />)}<circle r="1.6" /></g>);
const tops: Record<ClothId<"top">, Top> = {
  tee: { color: "#2f8fe0", over: <><path d="M86 135C88 146 112 146 114 135" fill="none" {...thin} /><circle cx="100" cy="177" r="15" fill="#ffd23f" {...thin} /><circle cx="100" cy="177" r="6" fill="#2f8fe0" {...thin} /></> },
  stripe: { color: "#fbf7ee", sleeve: "#e8402c", print: <path d="M50 158H150M50 178H150M50 198H150" stroke="#e8402c" strokeWidth="10" />, over: <path d="M86 135C88 146 112 146 114 135" fill="none" {...thin} /> },
  flannel: { color: "#c8372b", long: true, print: <><path d="M70 130V215M92 130V215M114 130V215M136 130V215M50 158H150M50 182H150M50 206H150" stroke="#5c1420" strokeWidth="7" opacity=".6" /><path d="M81 130V215M125 130V215M50 170H150M50 194H150" stroke="#ffd9a0" strokeWidth="2" opacity=".8" /></>, over: <>{V("#fbf7ee")}<Collar c="#c8372b" /><path d="M100 156V211" {...bare} /><circle cx="107" cy="172" r="2.4" fill={INK} /><circle cx="107" cy="192" r="2.4" fill={INK} /></> },
  hoodie: { color: "#7a4fd0", long: true, behind: <path d="M62 142C62 116 138 116 138 142L126 156H74Z" fill="#5b37a6" {...line} />, over: <><path d="M80 136C84 154 116 154 120 136" fill="#5b37a6" {...thin} /><path d="M91 148V168M109 148V164" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" /><path d="M76 211 82 187H118L124 211" fill="#6a42bd" {...thin} /></> },
  batik: { color: "#7a4320", long: true, print: kawung, over: <>{V("#fbf7ee")}<Collar c="#5e3015" /><path d="M100 156V211" {...bare} /><circle cx="106" cy="178" r="2.4" fill="#f3d9a4" /><circle cx="106" cy="200" r="2.4" fill="#f3d9a4" /></> },
  montir: { color: "#2c5f9e", long: true, print: <path d="M50 190H150" stroke="#ff9d2e" strokeWidth="10" />, over: <><Collar c="#234d82" /><path d="M100 150V211" {...bare} /><path d="M100 153V208" fill="none" stroke="#dbe3ea" strokeWidth="2" strokeDasharray="3 3" /><rect x="110" y="161" width="24" height="12" rx="3" fill="#fff" {...thin} /><path d="M115 167H129" stroke="#e8402c" strokeWidth="3" /></> },
  leather: { color: "#33383f", long: true, print: <path d="M62 150C58 170 60 190 62 208" fill="none" stroke="#7d8894" strokeWidth="4" strokeLinecap="round" />, over: <><path d="M84 134 96 211H112L116 134Z" fill="#fbf7ee" {...thin} /><path d="M84 132 72 142 78 154 72 160 95 200Z" fill="#454c55" {...thin} /><path d="M116 132 128 142 122 154 128 160 111 200Z" fill="#454c55" {...thin} /><path d="M126 184 136 180" stroke="#c9d3dc" strokeWidth="3" strokeLinecap="round" /></> },
  racesuit: { color: "#e8322a", sleeve: "#e8322a", long: true, print: <><path d="M50 166H150V186H50Z" fill="#fff" />{Array.from({ length: 20 }, (_, i) => (i % 2 ? <rect key={i} x={50 + i * 5} y="166" width="5" height="10" fill="#1c222a" /> : <rect key={i} x={50 + i * 5} y="176" width="5" height="10" fill="#1c222a" />))}</>, over: <><path d="M84 133C88 145 112 145 116 133L114 127H86Z" fill="#1c222a" {...thin} /><path d="M100 143V211" {...bare} /><circle cx="122" cy="155" r="6" fill="#ffd23f" {...thin} /></> },
  goldsuit: { color: "#e6ab1f", sleeve: "#e6ab1f", long: true, print: <><path d="M50 166H150V186H50Z" fill="#fff6d8" />{Array.from({ length: 20 }, (_, i) => (i % 2 ? <rect key={i} x={50 + i * 5} y="166" width="5" height="10" fill="#1c222a" /> : <rect key={i} x={50 + i * 5} y="176" width="5" height="10" fill="#1c222a" />))}</>, over: <><path d="M84 133C88 145 112 145 116 133L114 127H86Z" fill="#1c222a" {...thin} /><path d="M100 143V211" {...bare} /><circle cx="122" cy="155" r="6" fill="#e8322a" {...thin} /></> },
};

const leg = (hem: number, out = 0) => `M58 206H142L${140 + out} ${hem}H${105 - out / 2}L100 ${Math.min(228, hem - 4)} ${95 + out / 2} ${hem}H${60 - out}Z`;
const Pants = ({ c, shade, hem = 264, children }: { c: string; shade: string; hem?: number; children?: ReactNode }) => <><path d={leg(hem)} fill={c} {...line} /><path d={`M100 212V${Math.min(228, hem - 4)}`} {...bare} /><path d={`M${64} ${hem - 6}H92M108 ${hem - 6}H136`} stroke={shade} strokeWidth="4" strokeLinecap="round" />{children}</>;
const bottoms: Record<ClothId<"bottom">, ReactNode> = {
  jeans: <Pants c="#3f6fae" shade="#8fb4e2"><path d="M66 214C68 224 76 226 82 222M134 214C132 224 124 226 118 222" {...bare} strokeWidth={2.5} /></Pants>,
  shorts: <Pants c="#e6a83a" shade="#fbd98e" hem={240} />,
  cargo: <Pants c="#6e7a42" shade="#9aa766"><Both><rect x="58" y="228" width="19" height="18" rx="3" fill="#7f8c4f" {...thin} /><path d="M59 234H76" {...bare} strokeWidth={2.5} /></Both></Pants>,
  sarong: <><path d="M60 206H140L146 262C130 270 70 270 54 262Z" fill="#8c2f3c" {...line} /><path d="M74 208 71 264M90 208 89 266M110 208 111 266M126 208 129 264" stroke="#f0b44c" strokeWidth="3" /><path d="M59 222H141M57 238H143M56 254H144" stroke="#2b1a4a" strokeWidth="4" opacity=".75" /><path d="M100 208C104 226 98 248 104 266" {...bare} /></>,
  black: <Pants c="#2b3037" shade="#59636e"><path d="M80 214V256M120 214V256" stroke="#454d57" strokeWidth="3" strokeLinecap="round" /></Pants>,
  racepants: <Pants c="#e8322a" shade="#fff"><Both><path d="M61 210 63 262H72L69 210Z" fill="#fff" stroke={INK} strokeWidth="2.5" /></Both><path d="M76 238H90M110 238H124" stroke="#1c222a" strokeWidth="9" strokeLinecap="round" /></Pants>,
};

const Shoe = ({ c, sole, high, children }: { c: string; sole: string; high?: boolean; children?: ReactNode }) => <Both><path d={`M66 ${high ? 246 : 258}H95V278H50C49 266 57 263 66 262Z`} fill={c} {...line} /><path d="M48 276H96V285H48Z" fill={sole} {...line} />{children}</Both>;
const shoes: Record<ClothId<"shoes">, (skin: string) => ReactNode> = {
  sneakers: () => <Shoe c="#fbfdff" sole="#2f8fe0"><path d="M68 266 74 270M75 263 81 267" {...bare} /></Shoe>,
  sandals: (skin) => <Both><path d="M68 256H93V277H52C52 268 60 266 68 265Z" fill={skin} {...line} /><path d="M48 276H96V284H48Z" fill="#35a86b" {...line} /><path d="M58 275 74 264 86 275" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" /><path d="M58 275 74 264 86 275" fill="none" stroke="#35a86b" strokeWidth="4" strokeLinejoin="round" /></Both>,
  boots: () => <Shoe c="#b06a2c" sole="#3b2a1e" high><path d="M66 254H94" stroke="#f0c04c" strokeWidth="4" /><path d="M66 266H76" {...bare} /></Shoe>,
  hightops: () => <Shoe c="#e8322a" sole="#fbfdff" high><circle cx="83" cy="257" r="5.5" fill="#fff" {...thin} /><path d="M50 278C49 268 56 265 62 264L64 278Z" fill="#fbfdff" {...thin} /></Shoe>,
  raceshoes: () => <Shoe c="#1c222a" sole="#fbfdff" high><path d="M66 258H95M62 268H92" stroke="#ffd23f" strokeWidth="4" /></Shoe>,
  goldshoes: () => <Shoe c="#ffc21f" sole="#fff3c4" high><path d="M60 268C66 264 70 264 74 262M78 252H88" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></Shoe>,
};

/** back is drawn behind the head, top on it. A hat that covers the head replaces top with a little hair at the temples. */
const CAP = "M50 90C44 46 70 24 101 25C133 26 157 47 150 90C147 80 143 72 139 66C118 71 82 71 62 66C57 72 53 80 50 90Z", NAPE = "M50 92C42 34 158 34 150 92L144 112H56Z";
const hairs: Record<Look["hair"], { back?: string; top?: (c: string) => ReactNode }> = {
  short: { back: NAPE, top: (c) => <><path d="M50 90C42 46 66 20 104 22C138 22 158 48 150 90C146 78 142 70 134 62C112 72 86 68 72 58C66 70 56 74 50 90Z" fill={c} {...line} /><path d="M80 34C90 29 102 28 112 30" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".3" /></> },
  spiky: { back: NAPE, top: (c) => <><path d="M50 90C46 74 44 64 40 52L56 54 52 30 72 38 78 14 95 29 112 8 120 29 142 20 140 42 160 42 150 60C153 70 152 80 150 90C146 78 142 70 134 64L122 72 112 62 98 73 86 62 74 71 66 64C58 72 54 80 50 90Z" fill={c} {...line} /><path d="M80 38 84 30M106 32 112 23" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".3" /></> },
  curly: { back: "M46 84C34 40 166 40 154 84C164 100 152 114 142 110H58C48 114 36 100 46 84Z", top: (c) => <><path d="M50 88C36 86 34 68 44 62C36 46 50 32 62 36C66 18 88 14 97 24C108 10 130 16 134 32C150 30 162 46 154 60C164 70 160 86 150 88C146 82 144 76 140 72C134 78 126 76 123 70C116 77 106 76 101 69C95 77 84 77 79 70C74 77 64 78 60 72C56 76 52 82 50 88Z" fill={c} {...line} /><path d="M68 46C72 38 80 38 84 42M106 36C112 30 120 32 122 38" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".3" /></> },
  bob: { back: "M42 118C26 10 174 10 158 118C156 134 138 134 136 122H64C62 134 44 134 42 118Z", top: (c) => <><path d="M50 96C40 44 68 20 100 21C134 20 160 44 150 96C147 86 145 78 143 72C116 76 84 76 57 72C55 78 53 86 50 96Z" fill={c} {...line} /><path d="M74 36C84 30 96 28 106 29" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".3" /></> },
  long: { back: "M44 92C34 6 166 6 156 92C156 124 166 156 160 182C148 194 132 186 130 172H70C68 186 52 194 40 182C34 156 44 124 44 92Z", top: (c) => <><path d="M49 102C38 44 66 20 100 21C134 20 162 44 151 102C149 78 132 62 104 46C86 62 54 74 49 102Z" fill={c} {...line} /><path d="M70 40C80 32 92 29 102 30" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".3" /></> },
  pony: { back: `${NAPE}M138 40C168 18 192 52 180 88C178 104 170 114 160 118C164 98 160 78 142 66Z`, top: (c) => <><path d={CAP} fill={c} {...line} /><path d="M76 38C86 32 98 30 108 31" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".3" /><path d="M140 42 150 58" stroke="#e8402c" strokeWidth="9" strokeLinecap="round" /></> },
  buzz: { top: (c) => <path d="M52 78C50 50 74 34 100 34C126 34 150 50 148 78C142 68 136 62 128 60C110 64 90 64 72 60C64 62 58 68 52 78Z" fill={c} opacity=".72" /> },
  bald: {},
};
const Temples = ({ c }: { c: string }) => <Both><path d="M51 92C50 80 52 68 56 60L68 60C62 70 58 78 57 92Z" fill={c} {...thin} /></Both>;
const covers = new Set<Look["hat"]>(["cap", "beanie", "peci", "helmet", "goldhelmet", "hijab"]);

const eye = (x: number) => <g key={x}><ellipse cx={x} cy="93" rx="6" ry="8" fill={INK} /><circle cx={x + 2} cy="89.500" r="2.400" fill="#fff" /></g>;
const SMILE = <path d="M86 112C92 121 108 121 114 112" {...bare} strokeWidth={3.5} />;
const faces: Record<Look["face"], (brow: string) => ReactNode> = {
  smile: (b) => <>{eye(80)}{eye(120)}<Brows c={b} />{SMILE}</>,
  grin: (b) => <><path d="M72 95C75 87 85 87 88 95M112 95C115 87 125 87 128 95" {...bare} strokeWidth={4.5} /><Brows c={b} up /><path d="M82 109H118C117 126 83 126 82 109Z" fill="#7a1f1f" {...thin} /><path d="M85 110H115L113 115H87Z" fill="#fff" /></>,
  wink: (b) => <>{eye(80)}<path d="M111 94C116 89 124 89 129 94" {...bare} strokeWidth={4.5} /><Brows c={b} /><path d="M86 112C94 121 108 121 116 109" {...bare} strokeWidth={3.5} /></>,
  lash: (b) => <>{eye(80)}{eye(120)}<Both><path d="M72 88C75 83 82 82 87 86M72 88 66 85M73 85 69 80" {...bare} strokeWidth={3} /></Both><Brows c={b} up /><path d="M88 111C94 118 106 118 112 111C106 109 102 112 100 112C98 112 94 109 88 111Z" fill="#d8485a" {...thin} strokeWidth={2.5} /></>,
  calm: (b) => <>{eye(80)}{eye(120)}<path d="M71 87H89M111 87H129" {...bare} strokeWidth={4} /><Brows c={b} /><path d="M90 114H110" {...bare} strokeWidth={3.5} /></>,
};
const Brows = ({ c, up }: { c: string; up?: boolean }) => <Both><path d={up ? "M70 77C75 71 83 71 88 75" : "M70 79C75 75 83 75 88 78"} fill="none" stroke={c} strokeWidth="5" strokeLinecap="round" /></Both>;
const beards: Record<Look["beard"], (c: string) => ReactNode> = {
  none: () => null,
  mustache: (c) => <path d="M100 105C92 100 80 104 77 111C86 114 95 113 100 109C105 113 114 114 123 111C120 104 108 100 100 105Z" fill={c} {...thin} />,
  goatee: (c) => <path d="M88 122C94 126 106 126 112 122C114 134 108 141 100 141C92 141 86 134 88 122Z" fill={c} {...thin} />,
  full: (c) => <path d="M53 96C58 108 68 106 76 103C86 98 94 102 100 105C106 102 114 98 124 103C132 106 142 108 147 96C148 126 126 142 100 142C74 142 52 126 53 96ZM84 111C88 124 112 124 116 111C108 108 92 108 84 111Z" fillRule="evenodd" fill={c} {...thin} />,
};

const Lens = ({ d, c, o = 1, rim = INK }: { d: string; c: string; o?: number; rim?: string }) => <Both><path d={d} fill={c} fillOpacity={o} stroke={INK} strokeWidth="5" /><path d={d} fill="none" stroke={rim} strokeWidth="2.500" /></Both>;
const Arms = <path d="M92 92H108M53 88 64 90M147 88 136 90" {...bare} strokeWidth={4} />;
const glasses: Record<ClothId<"glasses">, ReactNode> = {
  noglasses: null,
  round: <>{Arms}<Lens d="M63 94a16 16 0 1 0 32 0a16 16 0 1 0-32 0Z" c="#d8f1ff" o={0.35} /></>,
  square: <>{Arms}<Lens d="M66 81H93Q96 81 96 84L94 103Q93 106 90 106H70Q66 106 65 103L63 84Q63 81 66 81Z" c="#d8f1ff" o={0.35} rim="#e8402c" /></>,
  shades: <>{Arms}<Lens d="M62 82H95V96Q93 108 80 108T64 97Z" c="#14181d" /><path d="M69 88 76 88M112 88 119 88" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /></>,
  aviator: <><path d="M88 81H112" {...bare} strokeWidth={4} />{Arms}<Lens d="M64 82H95C97 100 90 110 80 110C68 110 62 98 64 82Z" c="#7a5a2a" o={0.9} rim="#ffd23f" /><path d="M71 89 78 89M107 89 114 89" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" /></>,
  goggles: <><path d="M50 84H150V100H50Z" fill="#1c222a" {...thin} /><path d="M60 78H140Q146 78 145 86L142 102Q140 110 132 110H114Q106 110 100 102Q94 110 86 110H68Q60 110 58 102L55 86Q54 78 60 78Z" fill="#ff9d2e" {...line} /><path d="M66 86H84M106 86H118" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".75" /></>,
};

const hats: Record<ClothId<"hat">, ReactNode> = {
  nohat: null,
  cap: <><path d="M50 66C44 18 156 18 150 66Z" fill="#e8402c" {...line} /><path d="M100 30V58M76 34C72 44 70 54 70 62M124 34C128 44 130 54 130 62" {...bare} opacity=".45" /><path d="M42 68C58 50 142 50 158 68C142 80 58 80 42 68Z" fill="#b92a18" {...line} /><circle cx="100" cy="45" r="9.500" fill="#ffd23f" {...thin} /></>,
  beanie: <><path d="M52 60C46 10 154 10 148 60Z" fill="#2fae8f" {...line} /><path d="M80 24V50M100 21V50M120 24V50" stroke="#1d8069" strokeWidth="4" strokeLinecap="round" /><rect x="46" y="48" width="108" height="21" rx="9" fill="#39c9a5" {...line} /><circle cx="100" cy="15" r="11" fill="#fbf7ee" {...line} /></>,
  peci: <><path d="M52 66C50 44 56 24 66 19C88 11 112 11 134 19C144 24 150 44 148 66C120 56 80 56 52 66Z" fill="#23272e" {...line} /><path d="M66 28C70 24 78 22 86 21" fill="none" stroke="#8792a0" strokeWidth="5" strokeLinecap="round" /></>,
  hijab: <><path d="M100 18C154 18 168 64 158 108C154 130 160 146 150 158C134 176 66 176 50 158C40 146 46 130 42 108C32 64 46 18 100 18ZM100 50C70 50 57 70 57 94C57 122 78 135 100 135C122 135 143 122 143 94C143 70 130 50 100 50Z" fillRule="evenodd" fill="#f08bb0" {...line} /><path d="M62 128C76 150 110 158 146 146M54 140C70 158 96 166 120 164" fill="none" stroke="#b8517a" strokeWidth="4" strokeLinecap="round" /><path d="M66 42C74 33 86 29 98 29" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".5" /></>,
  headphones: <><path d="M47 86C34 4 166 4 153 86" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" /><path d="M47 84C36 10 164 10 153 84" fill="none" stroke="#ff8a1f" strokeWidth="7" strokeLinecap="round" /><Both><rect x="32" y="74" width="22" height="38" rx="10" fill="#23272e" {...line} /><path d="M38 84V100" stroke="#ff8a1f" strokeWidth="5" strokeLinecap="round" /></Both></>,
  helmet: <><path d="M100 12C156 12 164 56 160 100C158 128 142 142 100 142C58 142 42 128 40 100C36 56 44 12 100 12ZM58 72C54 84 54 100 58 112C74 118 126 118 142 112C146 100 146 84 142 72C124 66 76 66 58 72Z" fillRule="evenodd" fill="#fbfdff" {...line} /><path d="M88 14H112V66C104 65 96 65 88 66Z" fill="#e8322a" {...thin} /><path d="M56 60C78 50 122 50 144 60L142 72C124 66 76 66 58 72Z" fill="#2b3037" {...thin} /><path d="M82 128H118" stroke="#2b3037" strokeWidth="6" strokeLinecap="round" /><path d="M56 40C60 32 66 27 74 24" fill="none" stroke="#a9c6de" strokeWidth="5" strokeLinecap="round" /></>,
  goldhelmet: <><path d="M100 12C156 12 164 56 160 100C158 128 142 142 100 142C58 142 42 128 40 100C36 56 44 12 100 12ZM58 72C54 84 54 100 58 112C74 118 126 118 142 112C146 100 146 84 142 72C124 66 76 66 58 72Z" fillRule="evenodd" fill="#f0b723" {...line} /><path d="M88 14H112V66C104 65 96 65 88 66Z" fill="#fffaf0" {...thin} /><path d="M56 60C78 50 122 50 144 60L142 72C124 66 76 66 58 72Z" fill="#2b3037" {...thin} /><path d="M82 128H118" stroke="#2b3037" strokeWidth="6" strokeLinecap="round" /><path d="M56 40C60 32 66 27 74 24" fill="none" stroke="#fff3c4" strokeWidth="5" strokeLinecap="round" /></>,
  crown: <><path d="M60 50 52 10 78 28 100 2 122 28 148 10 140 50C116 42 84 42 60 50Z" fill="#ffc21f" {...line} /><path d="M62 44C86 36 114 36 138 44" fill="none" stroke="#fff3c4" strokeWidth="4" /><circle cx="100" cy="30" r="5.500" fill="#e8322a" {...thin} /><circle cx="76" cy="35" r="4" fill="#2f8fe0" {...thin} /><circle cx="124" cy="35" r="4" fill="#2f8fe0" {...thin} /></>,
};

/** What each crop shows, as x, y, width, height. */
const crops = { full: "0 -4 200 300", face: "22 0 156 156", top: "28 122 144 100", bottom: "40 196 120 92", shoes: "38 236 124 56", hat: "18 -2 164 150", glasses: "38 50 124 90" };
export type AvatarCrop = keyof typeof crops;

/** The player. Decorative unless it gets a label. */
export const Avatar = memo(function Avatar({ look, crop = "full", label, className }: { look: Look; crop?: AvatarCrop; label?: string; className?: string }) {
  const id = useId(), top = tops[look.top], hair = hairs[look.hair], c = look.hairColor, veil = look.hat === "hijab" || look.hat === "helmet" || look.hat === "goldhelmet", arm = top.long ? LONG : SHORT;
  return (
    <svg viewBox={crops[crop]} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={className}>
      <clipPath id={id}><path d={TORSO} /></clipPath>
      {crop === "full" && <ellipse cx="100" cy="283" rx="66" ry="10" fill="#0b1c2c" opacity=".22" />}
      {hair.back && !veil && <path d={hair.back} fill={c} {...line} />}
      {top.behind}
      <Both><path d="M66 224H94V268H66Z" fill={look.skin} {...line} /></Both>
      {shoes[look.shoes](look.skin)}
      {bottoms[look.bottom]}
      <Both><path d={LONG} fill={look.skin} {...line} /><circle cx="46" cy="201" r="10.500" fill={look.skin} {...line} /><path d={arm} fill={top.sleeve ?? top.color} {...line} /></Both>
      <path d="M86 120H114V140C108 148 92 148 86 140Z" fill={look.skin} {...line} />
      <path d={TORSO} fill={top.color} /><g clipPath={`url(#${id})`}>{top.print}<path d="M126 130C136 160 134 190 130 214H150V130Z" fill="#000" opacity=".12" /></g><path d={TORSO} fill="none" {...line} />
      <path d="M87 131C90 143 110 143 113 131Z" fill={look.skin} />{top.over}
      {!veil && <Both><circle cx="51" cy="95" r="10" fill={look.skin} {...line} /></Both>}
      <path d="M100 34C68 34 50 56 50 88C50 120 72 137 100 137C128 137 150 120 150 88C150 56 132 34 100 34Z" fill={look.skin} {...line} />
      <path d="M134 52C146 66 148 84 146 98C142 122 122 134 100 135C130 124 140 92 134 52Z" fill="#000" opacity=".08" />
      <Both><ellipse cx="67" cy="107" rx="8" ry="5" fill="#f2604a" opacity=".38" /></Both>
      {beards[look.beard](c)}{faces[look.face](c === "#f0c04c" ? "#8a6a34" : c === "#aab4bd" ? "#6d7780" : c)}<path d="M97 102C98 105 102 105 103 102" {...bare} />
      {veil ? null : covers.has(look.hat) ? look.hair !== "bald" && <Temples c={c} /> : hair.top?.(c)}
      {glasses[look.glasses]}{hats[look.hat]}
    </svg>
  );
});
