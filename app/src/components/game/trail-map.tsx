"use client";
import clsx from "clsx";
import { Check } from "lucide-react";
import { memo, type ReactNode } from "react";
import { Barrier, ShopSign } from "./trail-stops";
import { CarSprite } from "@/components/ui/car-sprite";
import { CoinIcon, FlagIcon, FuelIcon, GemIcon } from "@/components/ui/game-icons";
import type { TrailMap } from "@/game/catalog";
import type { OwnedCar } from "@/game/engine";
import type { Stop } from "@/game/trail";

const W = 1000, H = 760, LOW = 610, HIGH = 330, FORK = 78;
/** Where the ten steps of a part stand: along the bottom, around the bend and back. Every second part is mirrored. */
function at(step: number, pick: number, forked: boolean, mirror: boolean) {
  const near = step < 5, i = near ? step : 9 - step, x = 90 + i * 192, y = (near ? LOW : HIGH) + [14, -12, 0, 12, -8][i] + (forked ? (pick ? FORK : -FORK) : 0);
  return { x: mirror ? W - x : x, y };
}
const line = (a: { x: number; y: number }, b: { x: number; y: number }, bend: boolean, mirror: boolean) => {
  if (bend) { const x = mirror ? 20 : W - 20; return `M${a.x} ${a.y}C${x} ${a.y} ${x} ${b.y} ${b.x} ${b.y}`; }
  const m = (a.x + b.x) / 2; return `M${a.x} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
};
function road(steps: Stop[][], mirror: boolean) {
  const out: string[] = [], first = at(0, 0, false, mirror), last = at(9, 0, false, mirror);
  out.push(`M${mirror ? W + 60 : -60} ${first.y}H${first.x}`, `M${last.x} ${last.y}H${mirror ? W + 60 : -60}`);
  for (let i = 0; i < 9; i++) steps[i].forEach((_, p) => steps[i + 1].forEach((__, q) => out.push(line(at(i, p, steps[i].length > 1, mirror), at(i + 1, q, steps[i + 1].length > 1, mirror), i === 4, mirror))));
  return out.join("");
}

const G = ({ x, y, k = 1, children }: { x: number; y: number; k?: number; children: ReactNode }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>;
const Shade = ({ r = 30 }: { r?: number }) => <ellipse cx={5} cy={2} rx={r} ry={r * 0.32} fill="#12283c" opacity={0.18} />;
const Palm = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><Shade r={26} /><path d="M-5 0Q0-40 14-78l9 3Q8-38 7 0Z" fill="#a8743c" /><path d="M2 0Q8-38 20-76l3 1Q8-38 7 0Z" fill="#845628" />{[[-52, -84, -30, -112], [-34, -58, -26, -92], [84, -92, 56, -118], [74, -60, 60, -94], [18, -128, -4, -112]].map(([a, b, c, d]) => <path key={a} d={`M18-78Q${c} ${d} ${a} ${b}Q${c + 8} ${d + 22} 18-78Z`} fill={b < -80 ? "#4cad3c" : "#328529"} />)}<circle cx={14} cy={-72} r={6} fill="#7a4a28" /><circle cx={24} cy={-71} r={6} fill="#92602f" /></G>;
const Pine = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><Shade r={24} /><path d="M-5 0v-16H5V0Z" fill="#7a4a28" />{[[30, -12, -56], [24, -38, -80], [17, -62, -104]].map(([w, a, b]) => <g key={a}><path d={`M${-w} ${a}L0 ${b}L${w} ${a}Q0 ${a + 9} ${-w} ${a}Z`} fill="#2f8a3a" /><path d={`M0 ${b}L${w} ${a}Q${w / 2} ${a + 5} 0 ${a + 5}Z`} fill="#23702d" /></g>)}</G>;
const Bush = ({ x, y, k, c = "#4cad3c" }: { x: number; y: number; k?: number; c?: string }) => <G x={x} y={y} k={k}><Shade r={26} /><circle cx={-13} cy={-10} r={13} fill={c} /><circle cx={13} cy={-9} r={12} fill={c} /><circle cx={0} cy={-18} r={15} fill={c} /><circle cx={-5} cy={-23} r={6} fill="#fff" opacity={0.25} /></G>;
const Rock = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><Shade r={28} /><path d="M-26 0-18-22 2-32 22-18 28 0Z" fill="#8f9aa5" /><path d="M2-32 22-18 28 0H8Z" fill="#6f7b87" /><path d="m-18-22 20-10-4 12Z" fill="#c3ccd4" /></G>;
const House = ({ x, y, k, wall = "#fff3d6", roof = "#e8402c" }: { x: number; y: number; k?: number; wall?: string; roof?: string }) => <G x={x} y={y} k={k}><Shade r={48} /><path d="M-38 0V-38H38V0Z" fill={wall} /><path d="M12 0V-38H38V0Z" fill="#12283c" opacity={0.12} /><path d="M-50-36-26-66h52l24 30Z" fill={roof} /><path d="M-26-66h52l4 6h-60Z" fill="#fff" opacity={0.3} /><path d="M-10 0v-26H8V0Z" fill="#7a4a28" /><path d="M-31-28h14v14h-14ZM17-28h14v14H17Z" fill="#7cc3e6" stroke="#fff" strokeWidth={3} /></G>;
const Joglo = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><Shade r={56} /><path d="M-44 0v-30H44V0Z" fill="#d9974f" /><path d="M-36 0v-24h16V0Zm56 0v-24h16V0Z" fill="#a5662c" /><path d="M-8 0v-26H8V0Z" fill="#7a4a28" /><path d="M-62-26-30-48-18-80h36l12 32 32 22Z" fill="#c9482f" /><path d="M18-80l12 32 32 22H30L4-80Z" fill="#a33520" /><path d="M-18-80h36l2 5h-40Z" fill="#ffd23f" /></G>;
const Umbrella = ({ x, y, c, k }: { x: number; y: number; c: string; k?: number }) => <G x={x} y={y} k={k}><Shade r={32} /><path d="M10-6h34l6 6H16Z" fill="#fff" /><path d="M12-6h34l3 3H14Z" fill="#7ccfff" /><path d="M-2 0v-60h4V0Z" fill="#7a4a28" /><path d="M-36-44Q-30-74 0-76 30-74 36-44Q18-54 0-46-18-54-36-44Z" fill={c} /><path d="M-13-47Q-13-70 0-76 13-70 13-47Q7-50 0-46-7-50-13-47Z" fill="#fff" /></G>;
const Lighthouse = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><Shade r={34} /><path d="M-22 0-13-120h26L22 0Z" fill="#fff" /><path d="M-20.500-20-18.200-50h36.400L20.500-20ZM-16-78l2-26h28l2 26Z" fill="#e8402c" /><path d="M5-120h8L22 0H9Z" fill="#12283c" opacity={0.14} /><path d="M-17-126h34v7h-34Z" fill="#26333f" /><path d="M-10-146h20v20h-20Z" fill="#ffe98f" /><path d="M-14-146 0-162l14 16Z" fill="#e8402c" /></G>;
const Boat = ({ x, y, k, c = "#e8402c" }: { x: number; y: number; k?: number; c?: string }) => <G x={x} y={y} k={k}><path d="M-30 0h60l-10 13h-40Z" fill={c} /><path d="M-2 0v-46h4V0Z" fill="#7a4a28" /><path d="M4-44Q30-26 28-5H4Z" fill="#fff" /><path d="M-4-38Q-22-22-22-5h18Z" fill="#ffd23f" /><path d="M-40 16h80" stroke="#c9ecfb" strokeWidth={4} strokeLinecap="round" /></G>;
const Camp = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><Shade r={46} /><path d="M-40 0 0-52 40 0Z" fill="#ff8a1f" /><path d="M0-52 40 0H16Z" fill="#d9660b" /><path d="M-14 0 0-34 14 0Z" fill="#7a3b10" /><path d="m54 0 16-7m-16 0 16 7" stroke="#7a4a28" strokeWidth={5} strokeLinecap="round" /><path d="M54-7q-2-11 8-22 10 11 8 22Z" fill="#ffb300" /><path d="M59-7q-1-6 3-11 5 6 4 11Z" fill="#fff2b0" /></G>;
const Scarecrow = ({ x, y, k }: { x: number; y: number; k?: number }) => <G x={x} y={y} k={k}><path d="M-3 0v-60h6V0Z" fill="#7a4a28" /><path d="M-30-46h60v7h-60Z" fill="#7a4a28" /><path d="M-15-50h30l4 32h-38Z" fill="#1f6fc4" /><circle cy={-60} r={11} fill="#f2bd78" /><path d="M-22-64 0-82l22 18Z" fill="#e0a100" /></G>;
const Tuft = ({ x, y, c }: { x: number; y: number; c: string }) => <path d={`M${x - 9} ${y}q2-12 0-17m9 17v-22m9 22q-2-12 0-17`} stroke={c} strokeWidth={3.5} strokeLinecap="round" fill="none" />;

const skies = [["#56b4ee", "#cfeafb", "#ffe15a"], ["#3f9fe6", "#ffe9c2", "#fff2b0"], ["#6a55b8", "#ffb27a", "#ff8a3d"]];
/** The land behind the road. All drawn here, so a new map adds no picture files. */
const Land = memo(function Land({ id, part, mirror }: { id: TrailMap["id"]; part: number; mirror: boolean }) {
  const [top, low, sun] = skies[part], sx = mirror ? 170 : 830;
  return (
    <>
      <defs><linearGradient id={`sky-${id}-${part}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={low} /></linearGradient></defs>
      <rect width={W} height={230} fill={`url(#sky-${id}-${part})`} /><circle cx={sx} cy={78} r={76} fill={sun} opacity={0.3} /><circle cx={sx} cy={78} r={42} fill={sun} />
      {[[250, 56, 1], [520, 34, 0.8], [690, 88, 0.7]].map(([x, y, k]) => <G key={x} x={x} y={y} k={k}><g fill="#fff" opacity={0.9}><circle r={18} /><circle cx={24} cy={-8} r={24} /><circle cx={50} r={17} /><rect x={-4} y={1} width={58} height={17} rx={8} /></g></G>)}
      <g transform={mirror ? `translate(${W}) scale(-1 1)` : undefined}>
        {id === "coast" && <>
          <path d="M60 170Q130 96 200 128T330 170Z" fill="#4f9f6b" /><path d="M130 170Q200 118 330 170Z" fill="#3f8a5a" /><rect y={164} width={W} height={90} fill="#2f9fd6" /><rect y={164} width={W} height={12} fill="#7fd0f2" />{[[420, 196], [620, 188], [860, 204], [240, 210], [760, 220]].map(([x, y]) => <path key={x} d={`M${x} ${y}h70`} stroke="#c9ecfb" strokeWidth={4} strokeLinecap="round" />)}
          <Boat x={480} y={192} /><Boat x={640} y={206} k={0.7} c="#1557a3" />
          <path d={`M0 236Q160 214 330 238T680 232T${W} 224V${H}H0Z`} fill="#fff" opacity={0.8} /><path d={`M0 246Q160 224 330 248T680 242T${W} 234V${H}H0Z`} fill="#fbe0a0" /><path d={`M0 480Q250 440 520 476T${W} 462V${H}H0Z`} fill="#f5d288" /><path d={`M0 700Q250 672 520 706T${W} 690V${H}H0Z`} fill="#8fce55" />
        </>}
        {id === "peak" && <>
          <path d="M-20 240 90 150 200 200 330 240Z" fill="#7fa9c9" /><path d="M700 240 860 130 1020 240Z" fill="#7fa9c9" />
          <path d="M250 246 420 66q14-10 30 2l24 6 26-8q12-4 20 8L700 246Z" fill="#8c6f7a" /><path d="M520 74 700 246H540l-40-120 0-60q12-4 20 8Z" fill="#735863" /><path d="M420 66q14-10 30 2l24 6 26-8q12-4 20 8l-16 16-22 60-14-44-20 26-6-40Z" fill="#ff7a2f" /><path d="M432 70q10-6 20 2l22 6 24-8q8-2 14 6l-14 8-22 34-10-26-16 10Z" fill="#ffd23f" />
          <g fill="#f2f6fa" opacity={0.9}><circle cx={470} cy={48} r={20} /><circle cx={496} cy={28} r={26} /><circle cx={530} cy={10} r={30} /></g>
          <path d={`M0 214Q200 180 420 222T${W} 200V${H}H0Z`} fill="#6fbf52" /><path d={`M0 440Q300 400 560 446T${W} 424V${H}H0Z`} fill="#5fae3b" />{part === 1 && [470, 500, 530, 690, 718, 746].map((y) => <path key={y} d={`M0 ${y}Q250 ${y - 26} 520 ${y}T${W} ${y - 8}`} fill="none" stroke="#3f8f2c" strokeWidth={13} strokeDasharray="24 7" strokeLinecap="round" opacity={0.55} />)}
        </>}
        {id === "fields" && <>
          <path d="M80 240 260 104 420 240Z" fill="#6f9fc4" /><path d="M260 104 420 240H290Z" fill="#5a88ad" /><path d="M330 240 520 78 730 240Z" fill="#82b0d2" /><path d="M520 78 730 240H560Z" fill="#6a99bd" />
          {["#b7dc5a", "#9ccf48", "#84c13d", "#a8d650", "#8fc944", "#7ab838", "#9ccf48"].map((c, i) => <g key={i}><path d={`M0 ${212 + i * 82}Q${220 + i * 20} ${172 + i * 82} ${500 - i * 12} ${218 + i * 82}T${W} ${200 + i * 82}V${H}H0Z`} fill="#5c8f2c" /><path d={`M0 ${220 + i * 82}Q${220 + i * 20} ${180 + i * 82} ${500 - i * 12} ${226 + i * 82}T${W} ${208 + i * 82}V${H}H0Z`} fill={c} /></g>)}
          {[[140, 262], [420, 262], [330, 440], [700, 452], [120, 470], [560, 720], [260, 736], [800, 728]].map(([x, y]) => <path key={x + y} d={`M${x} ${y}q50-12 100 0q-50 14-100 0Z`} fill="#bfe6f7" opacity={0.85} />)}
        </>}
      </g>
    </>
  );
});
/** What stands on the land, in front of the road's far side. Kept clear of the stops. */
const Things = memo(function Things({ id, part, mirror }: { id: TrailMap["id"]; part: number; mirror: boolean }) {
  const m = (x: number) => (mirror ? W - x : x), list: [number, ReactNode][] = [], put = (y: number, n: ReactNode) => list.push([y, n]);
  if (id === "coast") {
    [[60, 486, 1], [420, 500, 0.95], [590, 468, 0.8], [955, 300, 0.85], [30, 745, 0.9], [700, 744, 1]].forEach(([x, y, k]) => put(y, <Palm key={`p${x}`} x={m(x)} y={y} k={k} />));
    if (part === 0) [[190, 490, "#e8402c"], [300, 474, "#8a5cf0"], [720, 494, "#1fa89c"], [330, 742, "#ff8a1f"]].forEach(([x, y, c]) => put(y as number, <Umbrella key={`u${x}`} x={m(x as number)} y={y as number} c={c as string} />));
    if (part === 1) [[210, 492, "#fff3d6", "#1557a3"], [710, 486, "#9fe0c0", "#e8402c"], [330, 742, "#ffe08a", "#3c8a34"], [840, 744, "#ff9d8a", "#4a3796"]].forEach(([x, y, c, r]) => put(y as number, <House key={`h${x}`} x={m(x as number)} y={y as number} wall={c as string} roof={r as string} />));
    if (part === 2) { put(500, <Lighthouse key="l" x={m(250)} y={500} k={1.05} />); [[150, 500], [330, 494], [720, 490], [420, 740], [860, 742]].forEach(([x, y]) => put(y, <Rock key={`r${x}`} x={m(x)} y={y} />)); }
  } else if (id === "peak") {
    const trees: [number, number, number][] = part === 1 ? [[50, 490, 0.8], [960, 300, 0.8], [620, 470, 0.7]] : part === 2 ? [[60, 490, 0.8], [700, 744, 0.8], [30, 744, 0.8]] : [[40, 490, 1], [110, 506, 0.85], [330, 486, 1], [410, 502, 1.1], [600, 474, 0.9], [680, 496, 1], [30, 750, 0.9], [330, 750, 0.9], [385, 756, 0.8], [740, 750, 1], [950, 750, 0.9], [960, 300, 0.8]];
    trees.forEach(([x, y, k]) => put(y, <Pine key={`t${x}`} x={m(x)} y={y} k={k} />));
    if (part === 0) put(500, <Camp key="c" x={m(210)} y={500} />);
    if (part === 1) [[230, 496, "#fff3d6", "#3c8a34"], [365, 500, "#ffe08a", "#e8402c"]].forEach(([x, y, c, r]) => put(y as number, <House key={`h${x}`} x={m(x as number)} y={y as number} k={0.9} wall={c as string} roof={r as string} />));
    if (part === 2) { [[180, 498, 1.2], [420, 490, 1], [610, 474, 1.3], [330, 744, 1.1], [860, 746, 1.2]].forEach(([x, y, k]) => put(y, <Rock key={`r${x}`} x={m(x)} y={y} k={k} />)); put(500, <Camp key="c" x={m(300)} y={500} k={0.9} />); }
  } else {
    [[50, 490, 0.9], [610, 474, 0.85], [960, 300, 0.85], [700, 746, 0.9]].forEach(([x, y, k]) => put(y, <Palm key={`p${x}`} x={m(x)} y={y} k={k} />));
    if (part === 0) [[200, 494], [350, 744]].forEach(([x, y]) => put(y, <Scarecrow key={`s${x}`} x={m(x)} y={y} />));
    (part === 0 ? [[350, 500]] : part === 1 ? [[190, 498], [370, 500], [320, 746], [860, 748]] : [[320, 494], [860, 748]]).forEach(([x, y]) => put(y, <Joglo key={`j${x}`} x={m(x)} y={y} />));
    [[150, 484], [720, 500], [240, 742]].forEach(([x, y]) => put(y, <Bush key={`b${x}`} x={m(x)} y={y} k={0.9} />));
  }
  return <>{list.sort((a, b) => a[0] - b[0]).map(([, n]) => n)}{(id === "coast" ? [] : [[520, 516], [860, 474], [140, 400], [660, 402], [500, 402]]).map(([x, y]) => <Tuft key={x} x={m(x)} y={y} c="#3f8f2c" />)}</>;
});

const icons = { coins: CoinIcon, fuel: FuelIcon, boss: FlagIcon, block: Barrier, shop: ShopSign };
const Chest = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 48 48" className={className} stroke="#3a1c00" strokeWidth={2.5} strokeLinejoin="round"><path d="M5 22h38v18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="#c4783a" /><path d="M5 22V17Q6 7 16 7h16q10 0 11 10v5Z" fill="#e09a4a" /><path d="M12 8v34m24-34v34" stroke="#ffd23f" strokeWidth={5} /><path d="M19 18h10v11H19Z" fill="#ffd23f" /><circle cx={24} cy={23} r={1.8} fill="#3a1c00" /></svg>;
export const StopIcon = ({ stop, className }: { stop: Stop; className?: string }) => { const I = stop.kind === "chest" ? (stop.credits ? GemIcon : Chest) : icons[stop.kind]; return <I className={className} />; };

/** One part of the adventure, ten steps. Only the stops you can drive to are buttons. */
export function TrailPicture({ map, part, steps, picks, at: here, car, label, onPick }: { map: TrailMap; part: number; steps: Stop[][]; picks: number[]; at: number; car: OwnedCar; label: (stop: Stop) => string; onPick: (pick: number) => void }) {
  const mirror = part === 1, own = steps.slice(part * 10, part * 10 + 10), way = road(own, mirror), from = here - part * 10, put = (p: { x: number; y: number }) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` });
  const stand = from < 0 ? null : from === 0 ? { x: mirror ? W - 24 : 24, y: LOW - 40 } : from <= 10 ? (() => { const p = at(from - 1, picks[here - 1] ?? 0, own[from - 1].length > 1, mirror); return { x: p.x, y: p.y - 4 }; })() : null;
  const left = from >= 5 ? !mirror : mirror;
  return (
    <div className="relative mx-auto aspect-[1000/760] w-full overflow-hidden short:max-w-[calc((100dvh-6.75rem)*1.316)] rounded-md border-3 border-hud">
      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full">
        <Land id={map.id} part={part} mirror={mirror} />
        <g fill="none" strokeLinecap="round"><path d={way} stroke="#fff" strokeWidth={54} opacity={0.55} /><path d={way} stroke="#59636e" strokeWidth={42} /><path d={way} stroke="#ffd23f" strokeWidth={4} strokeDasharray="16 14" /></g>
        <Things id={map.id} part={part} mirror={mirror} />
      </svg>
      {own.flatMap((step, i) => step.map((stop, p) => {
        const passed = i < from, taken = passed && (step.length === 1 || picks[part * 10 + i] === p), next = i === from, style = put(at(i, p, step.length > 1, mirror)), boss = stop.kind === "boss";
        const face = clsx("grid place-items-center rounded-pill border-3 border-surface shadow-pop", boss ? "size-11 sm:size-15" : next ? "size-11 sm:size-13" : "size-8 sm:size-11", taken ? "bg-success text-on-accent" : passed ? "bg-line opacity-60" : next ? "bg-linear-to-b from-cta-top to-cta" : boss ? "bg-danger" : "bg-surface");
        const icon = taken ? <Check className="size-5 sm:size-6" strokeWidth={4} /> : <StopIcon stop={stop} className={boss ? "size-7 sm:size-9" : next ? "size-7 sm:size-8" : "size-5 sm:size-7"} />;
        return next ? <button key={`${i}${p}`} type="button" aria-label={label(stop)} onClick={() => onPick(p)} style={style} className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-pill hover:brightness-110"><span className={clsx(face, "anim-bob")}>{icon}</span></button>
          : <span key={`${i}${p}`} aria-hidden style={style} className={clsx("absolute -translate-x-1/2 -translate-y-1/2", face)}>{icon}</span>;
      }))}
      {stand && <div aria-hidden className="pointer-events-none absolute z-20 w-[15%] -translate-x-1/2 -translate-y-[78%] transition-[left,top] duration-500" style={put(stand)}><div className={left ? "-scale-x-100" : undefined}><CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="side" /></div></div>}
    </div>
  );
}
