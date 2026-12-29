"use client";
import clsx from "clsx";
import { Hammer, Home, Lock, UserPlus } from "lucide-react";
import { memo, useEffect, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { CarSprite } from "@/components/ui/car-sprite";
import { formatDays, formatTime } from "@/components/ui/format";
import { Button } from "@/components/ui/button";
import { BizIcon, CinemaIcon, CoffeeIcon, DealerIcon, GavelIcon, GiftIcon, JunkIcon, PaletteIcon, PassportIcon, StickerIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import { BIZ } from "@/game/biz";
import { CINEMA, cinemaCalls } from "@/game/cinema";
import { SCHOOL, schoolCalls } from "@/game/school";
import { TAXI } from "@/game/taxi";
import { aidCalls } from "@/game/ambulance";
import { truckCalls } from "@/game/trucks";
import { companies, INSURE, insureCalls } from "@/game/insure";
import { TRAVEL, travelCalls } from "@/game/travel";
import { TOW, towCalls } from "@/game/tow";
import { SpkluIcon, InsureIcon, TruckIcon, AmbulanceIcon, TravelIcon, TaxiIcon, SchoolIcon, TowIcon } from "@/components/ui/game-icons";
import { townWaits } from "@/game/celeb";
import { AUCTION, HALL, hallCalls, hallNow } from "@/game/auction";
import { DEALER, dealerNow } from "@/game/dealer";
import { DREAM, dreamCalls } from "@/game/dream";
import { dayOf } from "@/game/engine";
import { needHelp, neighbors } from "@/game/hood";
import { dayAt, GIFT, giftCalls } from "@/game/gifts";
import { useLang } from "@/game/i18n";
import { plotOf, standing, type LandId, type Plot } from "@/game/land";
import { FRONT, OnSpot, Parts, pinAt } from "./plot-art";
import { SiteWindow, stepOf } from "./plot-window";
import { places, stamped } from "@/game/passport";
import { CAFE, CAFE_NAME, cafeCalls, KOPDAR } from "@/game/kopdar";
import { JUNK, YARD, yardCalls } from "@/game/junkyard";
import { depthSort, iso, points, SPRITE } from "@/game/iso";
import { useGame, useNow } from "@/game/store";
import { DragMap } from "@/components/ui/drag-map";
import { evToday } from "@/game/ev";
import { EV_END, EV_LOOK, EvDistrict, evAt, spkluAt } from "./ev-district";
import { EvDealer } from "./ev-dealer";
import { SpkluWindow } from "./spklu-window";
import { isElectric } from "@/game/charge";
import { carStop } from "@/game/engine";
import { Zap } from "lucide-react";
import { Area, box, can, Shape, Shop, Tree, type Part } from "./art";

/** What always fits in the window. The ground goes on past it, for wider screens. */
const VIEW = { x: -640, y: -436, w: 1280, h: EV_END + 436 };
/** The middle of every plot in tiles, and how high its pin floats. */
const at: Record<string, [x: number, y: number, z: number]> = { wayan: [3, 3, 1.9], mei: [10, 3, 3], tigor: [17.2, 3, 3], rina: [3, 10, 2.8], home: [10, 10, 2.5], sari: [17.2, 10, 2.8], bagas: [3, 17.2, 2.8], friends: [10, 17.2, 2.7], [DEALER]: [18.4, 18.4, 3.1], [YARD]: [9.9, 22.7, 2.6], [HALL]: [23.7, 11.4, 3.3], [CAFE]: [17.7, 25, 3.3], biz: [24.9, 19, 3.2], cinema: [9.4, -2.9, 2.3], school: [3.2, -4.4, 2.7], insure: [31.4, 18.8, 5.7] };
/** A garage as you see it from the air: walls, a flat roof with an edge, and a door. */
const garage = (x: number, y: number, c: string, roof: string): Part[] => [box(x - 1.5, y - 1.5, 0, 3, 2.7, 1.5, c), box(x - 1.7, y - 1.7, 1.5, 3.4, 3.1, 0.22, roof), box(x - 0.9, y + 1.2, 0, 1.8, 0.06, 1.1, "#e6edf3"), box(x - 1.1, y + 1.2, 1.15, 2.2, 0.12, 0.28, roof), box(x + 1.5, y - 0.9, 0.5, 0.06, 1.2, 0.6, "#a5dcf5")];

const Ground = memo(function Ground({ own }: { /** Your businesses as id:spot:step, joined, so the drawing is only made again when that changes. */ own: string }) {
  const mine = (own ? own.split(",") : []).map((x) => { const [id, spot, step] = x.split(":"); return { id: id as LandId, spot: +spot, step: +step }; }).sort((a, b) => [2, 0, 3, 1, 2, 9][a.spot] - [2, 0, 3, 1, 2, 9][b.spot]);
  const roads = [6, 13], R = 30, w = 1.5, dashes = Array.from({ length: 40 }, (_, i) => i * 1.5 - R / 2), D = at[DEALER], Y = at[YARD], H = at[HALL], C = at[CAFE], glass = "#bfe6f7";
  return (
    <svg aria-hidden viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-0 size-full overflow-visible">
      <Area x={-R} y={-R} w={90} d={90} c="#8fce55" />
      {roads.map((r) => <g key={r}><Area x={-R} y={r - 0.35} w={90} d={w + 0.7} c="#c3ccd4" /><Area x={r - 0.35} y={-R} w={w + 0.7} d={90} c="#c3ccd4" /></g>)}
      {roads.map((r) => <g key={r}><Area x={-R} y={r} w={90} d={w} c="#59636e" /><Area x={r} y={-R} w={w} d={90} c="#59636e" /></g>)}
      {roads.flatMap((r) => dashes.filter((d) => !roads.some((q) => d > q - 1.2 && d < q + w + 0.4)).flatMap((d) => [<Area key={`a${r}${d}`} x={d} y={r + w / 2 - 0.05} w={0.7} d={0.1} c="#ffd23f" />, <Area key={`b${r}${d}`} x={r + w / 2 - 0.05} y={d} w={0.1} d={0.7} c="#ffd23f" />]))}
      {[[13.4, -6.5], [-4, 16], [17, -3]].map(([x, y]) => <Tree key={`${x}${y}`} x={x} y={y} k={0.9} />)}
      {/* The drive-in: a white screen on posts, a dark lot and a few cars that wait for the evening. */}
      <Area x={7.9} y={-6.4} w={4.8} d={6.2} c="#6b7690" /><Area x={8.050} y={-6.250} w={4.5} d={5.9} c="#4a5570" />{[0, 1, 2, 3].map((i) => <Area key={i} x={8.4 + i * 1.25} y={-4.2} w={0.08} d={3.4} c="#e8eefc" />)}
      <Parts list={[box(8.8, -6.1, 0, 0.2, 0.2, 1.1, "#4d5d7a"), box(11.6, -6.1, 0, 0.2, 0.2, 1.1, "#4d5d7a"), box(8.3, -5.95, 1, 4, 0.16, 2.250, "#ffc823")]} /><polygon points={points([8.5, -5.79, 1.150], [12.1, -5.79, 1.150], [12.1, -5.79, 3.1], [8.5, -5.79, 3.1])} fill="#dff3ff" /><polygon points={points([9.8, -5.79, 1.6], [11, -5.79, 2.1], [9.8, -5.79, 2.7])} fill="#e8402c" />
      <Parts list={([[8.7, -3.9, "#e8402c"], [9.95, -3.9, "#ffc823"], [11.2, -3.9, "#35a5e0"], [8.7, -2.1, "#7cc84a"], [11.2, -2.1, "#ff8fb8"]] as const).flatMap(([x, y, c]) => [box(x, y, 0.06, 0.75, 1.35, 0.32, c), box(x + 0.08, y + 0.3, 0.38, 0.59, 0.7, 0.24, "#2b3742"), box(x + 0.08, y + 0.3, 0.62, 0.59, 0.7, 0.05, c)])} />
      <EvDistrict />
      {/* Your own businesses, wherever they ended up. What lies further back comes first. */}
      {mine.filter((m) => m.spot !== FRONT).map((m) => <OnSpot key={m.id} {...m} />)}
      {/* The driving school: a yellow building with a blue roof, a sign, a practice ground with cones, and the yellow car. */}
      <Area x={0.1} y={-6.6} w={5.7} d={6.4} c="#e9edf1" /><Area x={0.25} y={-6.45} w={5.4} d={6.1} c="#7d8894" /><Area x={0.7} y={-3.1} w={4.5} d={0.1} c="#ffffff" />{[1.2, 2.2, 3.2, 4.2].map((x) => <Area key={x} x={x} y={-1.55} w={0.5} d={0.1} c="#ffd23f" />)}<Area x={4.3} y={-1.3} w={1.1} d={0.08} c="#ffffff" /><Area x={4.3} y={-2.9} w={0.08} d={1.6} c="#ffffff" />
      <Parts list={[box(0.7, -6.2, 0, 4.4, 2.4, 1.7, "#ffd36b"), box(0.55, -6.35, 1.7, 4.7, 2.7, 0.24, "#1767c4"), box(2.4, -3.8, 0, 1, 0.06, 1.15, "#e8f6ff"), box(2.15, -3.8, 1.2, 1.5, 0.4, 0.12, "#e8443a"), ...[0.95, 1.65, 3.7, 4.4].map((x) => box(x, -3.8, 0.55, 0.5, 0.04, 0.65, "#8fd6f5")), ...[-5.8, -4.8].map((y) => box(5.1, y, 0.55, 0.04, 0.6, 0.65, "#8fd6f5")), box(1.5, -4, 1.94, 2.8, 0.14, 0.75, "#0b4c9e"), box(1.65, -3.86, 2.1, 2.5, 0.02, 0.4, "#ffd23f"),
        ...([[1.1, -2.5], [2.1, -2.1], [3.1, -2.5], [4, -2.1]] as const).flatMap(([x, y]) => [box(x - 0.17, y - 0.17, 0, 0.34, 0.34, 0.05, "#d9480f"), can(x, y, 0.05, 0.13, 0.42, "#ff6a1a", 0.03)]), box(1.3, -1.35, 0.08, 1.5, 0.8, 0.34, "#ffc21a"), box(1.6, -1.27, 0.42, 0.75, 0.64, 0.26, "#2b3742"), box(1.6, -1.27, 0.68, 0.75, 0.64, 0.05, "#ffc21a"), box(1.88, -1.2, 0.73, 0.14, 0.5, 0.16, "#ffffff")]} />
      {/* Wayan: a tall house in batik brown. Mei: an arcade. Tigor: a workshop with a chimney. */}
      <Shop x={1.5} y={1.5} w={3} d={2.8} h={2.4} c="#c98b4e" roof="#7a4320" /><Tree x={5} y={1} k={0.7} /><Tree x={0.7} y={4.6} k={0.7} />
      <Parts list={[box(8.6, 1.6, 0, 2.8, 2.6, 2.1, "#ff8fb8"), box(8.4, 1.4, 2.1, 3.2, 3, 0.24, "#6d3fdc"), box(9, 4.2, 0, 1.2, 0.06, 1.1, "#fff"), box(8.8, 4.2, 1.3, 2.4, 0.2, 0.5, "#ffd23f"), box(11.4, 2.2, 0.6, 0.06, 1.2, 0.8, "#dff3fd")]} /><Tree x={12.2} y={1.2} k={0.7} />
      <Parts list={[...garage(17, 3, "#5aa7d8", "#2a5a80"), can(16.2, 2.2, 1.72, 0.22, 1, "#8d9aa4")]} /><Tree x={19.4} y={4.6} k={0.7} />
      {/* Rina: a wooden house. You. Bu Sari: a mint house in a garden. */}
      <Parts list={garage(3, 10, "#f6e0a8", "#a8693a")} /><Tree x={0.8} y={11.8} k={0.75} /><Tree x={5} y={8.4} k={0.6} />
      <Area x={7.9} y={7.9} w={4.4} d={4.4} c="#d7e2ec" /><Parts list={garage(10, 10, "#d2705a", "#ffffff")} />
      <Parts list={garage(17.2, 10, "#9fe0c0", "#247a62")} />{[[15.4, 8.4], [19.4, 8.8], [19.6, 11.8]].map(([x, y]) => <Tree key={x} x={x} y={y} k={0.65} />)}
      {/* Bagas: a cabin with a tent. Friends: the post office, where garages arrive by file. */}
      <Parts list={garage(3, 17, "#d6a05e", "#3f9a35")} />{[[0.7, 15.4], [0.4, 18.6], [5.2, 18.8]].map(([x, y]) => <Tree key={y} x={x} y={y} k={0.85} />)}
      <Parts list={[box(8.6, 15.8, 0, 2.8, 2.6, 1.7, "#fff3d6"), box(8.4, 15.6, 1.7, 3.2, 3, 0.22, "#ff8a1f"), box(9.4, 18.4, 0, 1.1, 0.06, 1.1, "#7a4a28"), box(8.8, 18.42, 1.15, 2.4, 0.06, 0.4, "#1f6fc4"), can(12, 18.8, 0, 0.1, 0.7, "#59636e"), box(11.75, 18.6, 0.7, 0.5, 0.4, 0.4, "#e8402c")]} />
      {/* The junkyard: a fence of old sheets around heaps of cars, and a crane. */}
      <Area x={Y[0] - 2.75} y={Y[1] - 2.85} w={5.5} d={5.7} c="#b58a52" /><Area x={Y[0] - 2.6} y={Y[1] - 2.7} w={5.2} d={5.4} c="#c79c62" />
      <Parts list={[...Array.from({ length: 5 }, (_, i) => box(Y[0] - 2.6 + i, Y[1] - 2.75, 0, 1, 0.1, 1.1, ["#c97f4c", "#a3b0ba", "#69a5c9", "#d6ac52", "#c97f4c"][i])), ...Array.from({ length: 5 }, (_, i) => box(Y[0] - 2.7, Y[1] - 2.6 + i, 0, 0.1, 1, 1.1, ["#7db39b", "#c97f4c", "#a3b0ba", "#c97f4c", "#69a5c9"][i])),
        box(Y[0] - 2.2, Y[1] - 2.2, 0, 1.9, 0.9, 0.4, "#5f93b5"), box(Y[0] - 1.8, Y[1] - 2.1, 0.4, 1, 0.7, 0.25, "#2b3742"), box(Y[0] - 2.2, Y[1] - 1.1, 0, 1.9, 0.9, 0.4, "#c9573f"), box(Y[0] - 1.8, Y[1] - 1, 0.4, 1, 0.7, 0.25, "#2b3742"), box(Y[0] + 0.1, Y[1] - 2.2, 0, 1.6, 0.9, 0.4, "#e0b84a"), box(Y[0] + 0.4, Y[1] - 2.1, 0.4, 0.9, 0.7, 0.25, "#2b3742"),
        can(Y[0] - 1.7, Y[1] + 0.6, 0, 0.4, 0.2, "#3d4852"), can(Y[0] - 1.7, Y[1] + 0.6, 0.2, 0.4, 0.2, "#3d4852"), can(Y[0] - 1.6, Y[1] + 1.7, 0, 0.4, 0.2, "#3d4852"),
        box(Y[0] + 0.4, Y[1] - 0.5, 0, 1.2, 1, 0.3, "#26333f"), box(Y[0] + 0.5, Y[1] - 0.4, 0.3, 1, 0.8, 0.8, "#ffc823"), ...Array.from({ length: 6 }, (_, i) => box(Y[0] + 0.9 + i * 0.16, Y[1] - 0.1 + i * 0.16, 1.1 + i * 0.26, 0.2, 0.2, 0.26, i % 2 ? "#26333f" : "#ffc823"))]} />
      {[[Y[0] - 3.7, Y[1] + 0.4], [Y[0] + 1.6, Y[1] + 3.6]].map(([x, y]) => <Tree key={x} x={x} y={y} k={0.7} />)}
      {/* The auction hall: steps, a row of columns under a gable, and a golden dome with a flag. */}
      <Area x={H[0] - 3} y={H[1] - 2.9} w={6.2} d={6.3} c="#dccda6" /><Area x={H[0] - 2.8} y={H[1] - 2.7} w={5.8} d={5.9} c="#efe3c2" /><Area x={H[0] - 0.7} y={H[1] + 1.9} w={1.4} d={1.6} c="#c42838" />
      <Parts list={[box(H[0] - 2.4, H[1] - 2.3, 0, 4.8, 4.2, 0.16, "#d8c79c"), box(H[0] - 2.2, H[1] - 2.1, 0.16, 4.4, 3.8, 0.16, "#e8dab4"), box(H[0] - 2, H[1] - 1.9, 0.32, 4, 2.7, 1.7, "#fff3d6"), box(H[0] - 0.45, H[1] + 0.8, 0.32, 0.9, 0.05, 1.2, "#8f5128"),
        ...[-1.7, -0.95, 0.65, 1.4].map((x) => box(H[0] + x, H[1] + 0.8, 0.75, 0.4, 0.04, 0.8, "#1b55a8")), ...[-1.3, -0.3, 0.7].map((y) => box(H[0] + 2, H[1] + y, 0.75, 0.04, 0.5, 0.8, "#164a94")), ...[-1.85, -1.1, -0.62, 0.62, 1.1, 1.85].map((x) => can(H[0] + x, H[1] + 1.4, 0.32, 0.12, 1.7, "#ffffff")),
        box(H[0] - 2.2, H[1] - 2.1, 2.02, 4.4, 3.8, 0.24, "#ffc823"), box(H[0] - 2.1, H[1] - 2, 2.26, 4.2, 3.6, 0.34, "#1b55a8"), can(H[0], H[1] - 0.2, 2.6, 0.95, 0.3, "#fff3d6"), can(H[0], H[1] - 0.2, 2.9, 0.86, 0.4, "#ffc823", 0.86), can(H[0], H[1] - 0.2, 3.3, 0.74, 0.32, "#ffc823", 0.7), can(H[0], H[1] - 0.2, 3.62, 0.52, 0.2, "#ffc823", 0.3)]} />
      <polygon points={points([H[0] - 1.5, H[1] + 1.6, 2.6], [H[0] + 1.5, H[1] + 1.6, 2.6], [H[0], H[1] + 1.6, 3.35])} fill="#fff3d6" stroke="#ffc823" strokeWidth="3" strokeLinejoin="round" />
      {[[H[0] - 3.4, H[1] + 2.4], [H[0] + 2.6, H[1] + 3.6]].map(([x, y]) => <Tree key={x} x={x} y={y} k={0.7} />)}
      {/* The coffee shop: a brick house with a striped awning, tables in front, and a giant cup on the roof. */}
      <Area x={C[0] - 2.8} y={C[1] - 2.6} w={5.8} d={5.6} c="#c3b29a" /><Area x={C[0] - 2.6} y={C[1] - 2.4} w={5.4} d={5.2} c="#d8c8ae" />
      <Parts list={[box(C[0] - 2, C[1] - 2, 0, 4, 2.8, 1.8, "#c9693f"), box(C[0] - 2.2, C[1] - 2.2, 1.8, 4.4, 3.2, 0.24, "#5e3820"), box(C[0] - 1.7, C[1] + 0.8, 0.35, 1.7, 0.04, 0.85, "#ffe9b0"), box(C[0] + 0.6, C[1] + 0.8, 0, 0.9, 0.05, 1.3, "#5e3820"), box(C[0] + 2, C[1] - 1.5, 0.45, 0.04, 1.7, 0.8, "#ffe9b0"),
        ...Array.from({ length: 8 }, (_, i) => box(C[0] - 2 + i * 0.5, C[1] + 0.85, 1.38, 0.5, 0.6, 0.12, i % 2 ? "#fff6dd" : "#e8402c")), can(C[0] - 1.4, C[1] + 2.2, 0, 0.07, 0.5, "#26333f"), can(C[0] - 1.4, C[1] + 2.2, 0.5, 0.42, 0.07, "#d9974f"), can(C[0] - 1.4, C[1] + 2.2, 0.57, 0.04, 0.8, "#26333f"), can(C[0] - 1.4, C[1] + 2.2, 1.2, 0.72, 0.3, "#1f6fc4", 0.1),
        can(C[0] + 1.6, C[1] + 2.2, 0, 0.07, 0.5, "#26333f"), can(C[0] + 1.6, C[1] + 2.2, 0.5, 0.42, 0.07, "#d9974f"), can(C[0] + 1.6, C[1] + 2.2, 0.57, 0.04, 0.8, "#26333f"), can(C[0] + 1.6, C[1] + 2.2, 1.2, 0.72, 0.3, "#ffc823", 0.1),
        can(C[0], C[1] - 0.6, 2.04, 0.95, 0.1, "#ffc823"), can(C[0], C[1] - 0.6, 2.14, 0.5, 0.75, "#ffffff", 1.45), can(C[0], C[1] - 0.6, 2.87, 0.6, 0.04, "#8f5128")]} />
      {[[C[0] - 3.4, C[1] + 1.8], [C[0] + 3, C[1] + 2.8]].map(([x, y]) => <Tree key={x} x={x} y={y} k={0.6} />)}
      {/* The business town: three little shops in a row. */}
      <Area x={24.9 - 2.7} y={19 - 2} w={5.6} d={4.6} c="#c3ccd4" /><Area x={24.9 - 2.55} y={19 - 1.85} w={5.3} d={4.3} c="#d3dae0" />
      <Parts list={([["#35a5e0", "#1f6fc4", 1.5], ["#ffb3c8", "#8a4a2a", 2.3], ["#ffd98a", "#c8431a", 1.7]] as const).flatMap(([c, roof, h], i) => { const x = 24.9 - 2.3 + i * 1.65, y = 19 - 1.5; return [box(x, y, 0, 1.45, 2, h, c), box(x - 0.06, y - 0.06, h, 1.57, 2.12, 0.16, roof), box(x + 0.2, y + 2, 0, 0.45, 0.04, 0.8, "#5e3820"), box(x + 0.78, y + 2, 0.35, 0.5, 0.04, 0.5, "#dff3fd"), ...Array.from({ length: 4 }, (_, k) => box(x + k * 0.3625, y + 2.04, 0.95, 0.3625, 0.4, 0.1, k % 2 ? "#ffffff" : roof))]; })} />
      {/* The dealer: glass all round, a red roof, and a car on the square in front. */}
      <Area x={D[0] - 2.8} y={D[1] - 2.8} w={6.4} d={6.4} c="#dfe7ee" /><Area x={D[0] - 2.6} y={D[1] - 2.6} w={6} d={6} c="#eef3f7" />
      <Parts list={[box(D[0] - 2, D[1] - 2, 0, 4, 3, 0.12, "#8f9aa5"), box(D[0] - 1.9, D[1] - 1.9, 0.12, 3.8, 2.8, 1.9, glass), box(D[0] - 2.2, D[1] - 2.2, 2.02, 4.4, 3.4, 0.5, "#d3121d"), box(D[0] - 2, D[1] - 2, 2.52, 4, 3, 0.1, "#f4f7fa")]} />
      {[0, 1, 2, 3].map((i) => { const x = D[0] - 1.9 + i * 1.267; return <g key={i}><polygon points={points([x - 0.05, D[1] + 0.9, 0.12], [x + 0.05, D[1] + 0.9, 0.12], [x + 0.05, D[1] + 0.9, 2.02], [x - 0.05, D[1] + 0.9, 2.02])} fill="#f4f7fa" /></g>; })}
      <polygon points={points([D[0] - 1.5, D[1] + 0.9, 0.3], [D[0] - 0.9, D[1] + 0.9, 0.3], [D[0] - 0.3, D[1] + 0.9, 1.9], [D[0] - 0.9, D[1] + 0.9, 1.9])} fill="#fff" opacity={0.55} />
      <polygon points={points([D[0] - 2.2, D[1] + 1.2, 2.16], [D[0] + 2.2, D[1] + 1.2, 2.16], [D[0] + 2.2, D[1] + 1.2, 2.24], [D[0] - 2.2, D[1] + 1.2, 2.24])} fill="#ffd23f" />
      {/* Insurance Tower: a glass tower with an umbrella on its roof, and the counters of the six companies in front. */}
      <Area x={28.5} y={15.8} w={5.8} d={6} c="#c3ccd4" /><Area x={28.65} y={15.95} w={5.5} d={5.7} c="#e4eaef" />
      <Parts list={[box(29.4, 16.4, 0, 4, 2.4, 3.3, "#3f8fdc"), ...[0.95, 1.65, 2.35].flatMap((z) => [0, 1, 2, 3, 4].map((i) => box(29.62 + i * 0.75, 18.8, z, 0.5, 0.03, 0.42, "#dff3fd"))), ...[0.35, 0.95, 1.65, 2.35].flatMap((z) => [0, 1, 2].map((i) => box(33.4, 16.6 + i * 0.75, z, 0.03, 0.5, 0.42, "#c4e6f7"))), box(29.25, 16.25, 3.3, 4.3, 2.7, 0.18, "#ffffff"), can(31.4, 17.6, 3.48, 0.08, 0.5, "#5e3820"), can(31.4, 17.6, 3.95, 1.4, 0.4, "#e8402c", 0.82), can(31.4, 17.6, 4.35, 1.15, 0.34, "#ffffff", 0.69), can(31.4, 17.6, 4.69, 0.8, 0.28, "#e8402c", 0.12), can(31.4, 17.6, 4.95, 0.1, 0.18, "#ffc52e"),
        ...companies.flatMap((k, i) => [box(28.85 + i * 0.86, 19.5, 0, 0.8, 0.8, 0.85, "#fffaf0"), box(28.95 + i * 0.86, 20.3, 0.32, 0.6, 0.03, 0.38, "#8fd6f5"), box(28.82 + i * 0.86, 19.45, 0.85, 0.86, 1.15, 0.16, k.color), can(29.25 + i * 0.86, 19.95, 1.01, 0.2, 0.26, k.color, 0.12)])]} />
      {mine.filter((m) => m.spot === FRONT).map((m) => <OnSpot key={m.id} {...m} />)}
    </svg>
  );
});

/** S54. The town from above: your own place, everybody you can visit, and the dealer. Every pin is a button; the drawing under it is only a picture. */
export function CityMap({ here, show, onClose, onVisit, onFriends, onPassport, onBiz, onDream, onStickers, onCinema, onTow, onSchool, onTaxi, onTravel, onAid, onTruck, onInsure, onGifts }: { onInsure: () => void; onTruck: () => void; onAid: () => void; onTravel: () => void; onTaxi: () => void; onSchool: () => void; onTow: () => void; onGifts: () => void; onCinema: () => void; onStickers: () => void; onDream: () => void; onBiz: () => void; /** Where you are now. */ here?: string; /** A business of yours to open the map at. */ show?: LandId | "ev"; /** Only from your own garage. */ onPassport?: () => void; onClose: () => void; onVisit: (id: string) => void; onFriends: () => void }) {
  const [site, setSite] = useState<LandId | undefined>(), /* The second half of a double click on Finish now would land on the map behind it. */ [hold, setHold] = useState(false);
  useEffect(() => { if (!hold) return; const id = setTimeout(() => setHold(false), 1500); return () => clearTimeout(id); }, [hold]);
  const [ev, setEv] = useState<string | null>(null), [seen, setSeen] = useState(show === "ev"), [plug, setPlug] = useState(false);
  const { state } = useGame(), { lang, t } = useLang(), now = useNow(1000), dealer = dealerNow(now), wanted = needHelp(state, dayOf(now));
  const put = ([x, y, z]: [number, number, number]) => { const p = iso(x, y, z); return { left: `${((p.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((p.y - VIEW.y) / VIEW.h) * 100}%` }; };
  const middle = ([x, y]: [number, number, number]) => { const p = iso(x, y, 0.5); return { x: (p.x - VIEW.x) / VIEW.w, y: (p.y - VIEW.y) / VIEW.h }; };
  const /* The whole map at once is small, so the pins shrink with it and leave out their names. */ pin = "origin-bottom in-data-[step=0]:scale-60 max-md:in-data-[step=0]:scale-45 absolute flex -translate-x-1/2 -translate-y-full flex-col items-center", ball = "relative grid size-11 place-items-center rounded-pill border-3 shadow-pop transition group-hover:-translate-y-1 md:size-14 short:size-10!";
  const tag = (text: ReactNode) => <span aria-hidden className="-mt-1 flex in-data-[step=0]:hidden items-center gap-0.5 rounded-pill border-2 border-surface bg-hud px-1.5 text-xs leading-4 font-bold whitespace-nowrap text-on-hud md:px-2 md:text-sm md:leading-5 short:text-xs! short:leading-4!">{text}</span>;
  const icons: Record<LandId, typeof BizIcon> = { taxi: TaxiIcon, travel: TravelIcon, tow: TowIcon, hospital: AmbulanceIcon, truck: TruckIcon };
  /** A building site has a pin too, with the time it still needs. */
  const works = (p: Plot, name: string) => { const Icon = icons[p.id], left = formatTime((p.ready - now) / 1000, lang); return (
    <button type="button" data-works={p.id} onClick={() => setSite(p.id)} style={put(pinAt(p))} className={clsx("group", pin)} aria-label={t(`${name}, sedang dibangun, selesai dalam ${left}`, `${name}, being built, done in ${left}`)}>
      <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-cta-top to-cta")}><Icon className="size-8 opacity-60 md:size-10 short:size-7!" /><span className="absolute -right-1.5 -bottom-1 grid size-6 place-items-center rounded-pill border-2 border-surface bg-hud text-on-hud"><Hammer className="size-3.5" strokeWidth={2.75} /></span></span>{tag(<span className="tabular-nums">{left}</span>)}</button>); };
  const open = site && plotOf(state, site), from = plotOf(state, site ?? (show === "ev" ? undefined : show) ?? "taxi");
  if (open && now < open.ready) return <SiteWindow plot={open} onClose={() => setSite(undefined)} onRush={() => setHold(true)} />;
  if (ev) return <EvDealer brand={ev} onBrand={setEv} onClose={() => setEv(null)} />;
  if (plug) return <SpkluWindow onClose={() => setPlug(false)} onDealers={() => setPlug(false)} />;
  const star = dealer.offers[dealer.offers.length - 1], car = iso(at[DEALER][0] + 0.2, at[DEALER][1] + 2.5), wide = (SPRITE.w / VIEW.w) * 78;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t("Peta kunjungan", "Places to visit")} size="xl">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 short:mb-1.5 short:justify-end"><p className="min-w-0 grow basis-60 short:hidden">{t("Mau ke mana hari ini? Geser petanya, lalu ketuk tempatnya.", "Where to today? Drag the map, then tap a place.")}</p><div className="flex flex-wrap gap-2"><Button size="sm" onClick={() => setSeen((x) => !x)}><Zap aria-hidden className="size-5 fill-current" />{seen ? t("Ke kota", "To the town") : t("Distrik EV", "EV District")}</Button><Button size="sm" variant="secondary" className="relative" disabled={state.level < GIFT.level} aria-label={state.level < GIFT.level ? t(`Kado, terbuka di level ${GIFT.level}`, `Gifts, open at level ${GIFT.level}`) : giftCalls(state, dayAt(now)) ? t("Kado, ada tetangga yang sedang bahagia", "Gifts, a neighbor is having a happy day") : t("Kado", "Gifts")} onClick={onGifts}><GiftIcon className="size-6" />{t("Kado", "Gifts")}{giftCalls(state, dayAt(now)) && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button><Button size="sm" variant="secondary" onClick={onStickers}><StickerIcon className="size-6" />{t("Stiker", "Stickers")}</Button><Button size="sm" variant="secondary" className="relative" disabled={state.level < DREAM.level} aria-label={state.level < DREAM.level ? t(`Garasi impian, terbuka di level ${DREAM.level}`, `Dream garage, opens at level ${DREAM.level}`) : dreamCalls(state, dayOf(now)) ? t("Garasi impian, ada yang menunggu", "Dream garage, something is waiting") : t("Garasi impian", "Dream garage")} onClick={onDream}><PaletteIcon className="size-6" />{t("Garasi impian", "Dream garage")}{dreamCalls(state, dayOf(now)) && <span aria-hidden className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</Button>{onPassport && <Button size="sm" variant="secondary" onClick={onPassport}><PassportIcon className="size-6" />{t("Paspor", "Passport")} {stamped(state)}/{places.length}</Button>}</div></div>
      <div inert={hold}><DragMap ratio={VIEW.w / VIEW.h} home={middle(at[here && at[here] ? here : "home"])} key={seen ? "ev" : "town"} start={seen ? middle(EV_LOOK) : (site || show) && from && middle(pinAt(from))} className="h-[min(50dvh,40rem)] md:h-[min(62dvh,40rem)] short:h-[calc(100dvh-7.5rem)]">
        <Ground own={state.land.map((p) => `${p.id}:${p.spot}:${stepOf(p, now)}`).join()} />
        <div aria-hidden className="pointer-events-none absolute" style={{ width: `${wide}%`, left: `${((car.x - VIEW.x) / VIEW.w) * 100}%`, top: `${((car.y - VIEW.y) / VIEW.h) * 100}%`, transform: `translate(-50%, -${SPRITE.ground * 100 / 0.875}%)` }}><CarSprite model={star.model} paint={star.paint} rim={star.rim} view="front" /></div>
        <p className={clsx(pin, "pointer-events-none")} style={put(at.home)}><span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent text-on-accent")}><Home className="size-6" strokeWidth={2.75} /></span>{tag(t("Garasimu", "You"))}<span className="sr-only">{t("Garasimu", "Your garage")}</span></p>
        {neighbors.map((n) => { const locked = state.level < n.level, wants = wanted.includes(n); return (
          <button key={n.id} type="button" disabled={locked} aria-current={n.id === here ? "location" : undefined} onClick={() => onVisit(n.id)} style={put(at[n.id])} className={clsx("group", pin)}
            aria-label={locked ? t(`${n.name}, terbuka di level ${n.level}`, `${n.name}, opens at level ${n.level}`) : wants ? t(`${n.name}, butuh bantuan`, `${n.name}, needs a hand`) : n.name}>
            <span aria-hidden className={clsx(ball, "bg-sky", n.id === here ? "border-coins" : "border-surface")}><Avatar look={n.look} crop="face" className={clsx("size-full rounded-pill", locked && "opacity-50 grayscale")} />{wants && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>
            {tag(locked ? <><Lock className="size-3" strokeWidth={3} />Lv {n.level}</> : n.name)}</button>); })}
        <button type="button" onClick={onFriends} style={put(at.friends)} className={clsx("group", pin)} aria-label={state.pals.length ? t(`Teman, ${state.pals.length} garasi`, `Friends, ${state.pals.length} ${state.pals.length > 1 ? "garages" : "garage"}`) : t("Teman", "Friends")}>
          <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-cta-top to-cta text-on-cta")}><UserPlus className="size-6" strokeWidth={2.75} /></span>{tag(t("Teman", "Friends"))}</button>
        {(() => { const low = state.level < JUNK.level, calls = yardCalls(state, now); return (
          <button type="button" disabled={low} aria-current={here === YARD ? "location" : undefined} onClick={() => onVisit(YARD)} style={put(at[YARD])} className={clsx("group", pin)} aria-label={low ? t(`Tempat rongsokan, terbuka di level ${JUNK.level}`, `Junkyard, opens at level ${JUNK.level}`) : calls ? t("Tempat rongsokan, ada pencarian gratis", "Junkyard, free searches waiting") : t("Tempat rongsokan", "Junkyard")}>
            <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent", here === YARD ? "border-coins" : "border-surface")}><JunkIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {JUNK.level}</> : t("Rongsokan", "Junkyard"))}</button>); })()}
        {(() => { const low = state.level < AUCTION.level, calls = hallCalls(state, now); return (
          <button type="button" disabled={low} aria-current={here === HALL ? "location" : undefined} onClick={() => onVisit(HALL)} style={put(at[HALL])} className={clsx("group", pin)} aria-label={low ? t(`Balai lelang, terbuka di level ${AUCTION.level}`, `Auction hall, opens at level ${AUCTION.level}`) : calls ? t("Balai lelang, hasilnya sudah ada", "Auction hall, a result is waiting") : t("Balai lelang", "Auction hall")}>
            <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent", here === HALL ? "border-coins" : "border-surface")}><GavelIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {AUCTION.level}</> : t("Balai Lelang", "Auction"))}</button>); })()}
        {(() => { const low = state.level < KOPDAR.level, calls = cafeCalls(state, now); return (
          <button type="button" disabled={low} aria-current={here === CAFE ? "location" : undefined} onClick={() => onVisit(CAFE)} style={put(at[CAFE])} className={clsx("group z-20", pin)} aria-label={low ? t(`Kedai kopi, terbuka di level ${KOPDAR.level}`, `Coffee shop, opens at level ${KOPDAR.level}`) : calls ? t("Kedai kopi, hari ini ada kopdar", "Coffee shop, there is a meet today") : t("Kedai kopi", "Coffee shop")}>
            <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent", here === CAFE ? "border-coins" : "border-surface")}><CoffeeIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {KOPDAR.level}</> : CAFE_NAME)}</button>); })()}
        {(() => { const low = state.level < CINEMA.level, calls = cinemaCalls(state, dayOf(now)); return (
          <button type="button" disabled={low} onClick={onCinema} style={put(at.cinema)} className={clsx("group", pin)} aria-label={low ? t(`Bioskop drive-in, terbuka di level ${CINEMA.level}`, `Drive-in cinema, opens at level ${CINEMA.level}`) : calls ? t("Bioskop drive-in, penonton sudah menunggu", "Drive-in cinema, the audience is waiting") : t("Bioskop drive-in", "Drive-in cinema")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><CinemaIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {CINEMA.level}</> : t("Bioskop", "Cinema"))}</button>); })()}
        {(() => { const plot = plotOf(state, "truck"); if (!plot) return null; if (!standing(state, "truck", now)) return works(plot, "Nadh Truck"); const calls = truckCalls(state, now); return (
          <button type="button" onClick={onTruck} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Nadh Truck, ada yang menunggu", "Nadh Truck, something is waiting") : "Nadh Truck"}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TruckIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Nadh Truck")}</button>); })()}
        {(() => { const plot = plotOf(state, "hospital"); if (!plot) return null; if (!standing(state, "hospital", now)) return works(plot, t("Rumah sakit", "Hospital")); const calls = aidCalls(state, now); return (
          <button type="button" onClick={onAid} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Rumah sakit, ada yang menunggu", "Hospital, something is waiting") : t("Rumah sakit", "Hospital")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><AmbulanceIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Rumah sakit", "Hospital"))}</button>); })()}
        {(() => { const plot = plotOf(state, "travel"); if (!plot) return null; if (!standing(state, "travel", now)) return works(plot, t("Kantor travel", "Travel office")); const calls = travelCalls(state, now); return (
          <button type="button" onClick={onTravel} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Kantor travel, ada yang menunggu", "Travel office, something is waiting") : t("Kantor travel", "Travel office")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TravelIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Travel")}</button>); })()}
        {(() => { const plot = plotOf(state, "taxi"); if (!plot) return null; if (!standing(state, "taxi", now)) return works(plot, t("Kantor taxi online", "Online taxi office")); const calls = !state.taxi.rides; return (
          <button type="button" onClick={onTaxi} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={t("Kantor taxi online", "Online taxi office")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TaxiIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag("Taxi")}</button>); })()}
        {(() => { const low = state.level < SCHOOL.level, calls = schoolCalls(state); return (
          <button type="button" disabled={low} onClick={onSchool} style={put(at.school)} className={clsx("group", pin)} aria-label={low ? t(`Sekolah mengemudi, terbuka di level ${SCHOOL.level}`, `Driving school, opens at level ${SCHOOL.level}`) : calls ? t("Sekolah mengemudi, ada pelajaran baru", "Driving school, a new lesson waits") : t("Sekolah mengemudi", "Driving school")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><SchoolIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {SCHOOL.level}</> : t("Sekolah", "School"))}</button>); })()}
        {(() => { const plot = plotOf(state, "tow"); if (!plot) return null; if (!standing(state, "tow", now)) return works(plot, t("Garasi derek", "Tow truck yard")); const calls = towCalls(state, now); return (
          <button type="button" onClick={onTow} style={put(pinAt(plot))} className={clsx("group", pin)} aria-label={calls ? t("Mobil derek, ada mobil mogok", "Tow truck, a car broke down") : t("Mobil derek", "Tow truck")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><TowIcon className={"size-8 md:size-10 short:size-7!"} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("Derek", "Tow truck"))}</button>); })()}
        {(() => { const low = state.level < INSURE.level, calls = insureCalls(state); return (
          <button type="button" disabled={low} onClick={onInsure} style={put(at.insure)} className={clsx("group", pin)} aria-label={low ? t(`Menara Asuransi, terbuka di level ${INSURE.level}`, `Insurance Tower, opens at level ${INSURE.level}`) : calls ? t("Menara Asuransi, ada klaim yang bisa diajukan", "Insurance Tower, a claim is waiting") : t("Menara Asuransi", "Insurance Tower")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><InsureIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {INSURE.level}</> : t("Asuransi", "Insurance"))}</button>); })()}
        {(() => { const low = state.level < BIZ.level, calls = townWaits(state, now); return (
          <button type="button" disabled={low} onClick={onBiz} style={put(at.biz)} className={clsx("group z-10", pin)} aria-label={low ? t(`Kota usaha, terbuka di level ${BIZ.level}`, `Business town, opens at level ${BIZ.level}`) : calls ? t("Kota usaha, ada yang menunggu", "Business town, something is waiting") : t("Kota usaha", "Business town")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><BizIcon className={clsx("size-8 md:size-10 short:size-7!", low && "opacity-50 grayscale")} />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(low ? <><Lock className="size-3" strokeWidth={3} />Lv {BIZ.level}</> : t("Kota usaha", "Your shops"))}</button>); })()}
        <button type="button" aria-current={here === DEALER ? "location" : undefined} onClick={() => onVisit(DEALER)} style={put(at[DEALER])} className={clsx("group z-10", pin)} aria-label={t("Dealer Ferrari", "Ferrari dealer")}>
          <span aria-hidden className={clsx(ball, "bg-linear-to-b from-sky to-accent max-md:size-13! md:size-17! short:size-12!", here === DEALER ? "border-coins" : "border-surface")}><DealerIcon className="size-9 md:size-12 short:size-8!" /></span>{tag(t("Dealer Ferrari", "Ferrari dealer"))}</button>
        {(() => { const calls = state.cars.some((c) => isElectric(c) && carStop(state, c, now) === "fuel"); return (
          <button type="button" onClick={() => { setSeen(true); setPlug(true); }} style={put([spkluAt.x, spkluAt.y, 2])} className={clsx("group z-20", pin)} aria-label={calls ? t("SPKLU, ada mobil listrik yang perlu dicas", "Charging station, an electric car needs charging") : t("SPKLU, cas mobil listrik", "Charging station for electric cars")}>
            <span aria-hidden className={clsx(ball, "border-surface bg-linear-to-b from-sky to-accent")}><SpkluIcon className="size-8 md:size-10 short:size-7!" />{calls && <span className="absolute -top-1 -right-1 size-4 rounded-pill border-2 border-surface bg-danger" />}</span>{tag(t("SPKLU", "Charging"))}</button>); })()}
        {evAt.map(({ brand: b, x, y }) => <button key={b.id} type="button" data-dealer={b.id} onClick={() => { setSeen(true); setEv(b.id); }} style={put([x + 1.35, y + 1.35, -0.3])} className="group absolute z-10 flex h-[max(1.9rem,5.2%)] -translate-x-1/2 -translate-y-full items-end justify-center in-data-[step=0]:scale-75 max-md:in-data-[step=0]:scale-45" aria-label={t(`Dealer ${b.name}, ${evToday(b.id, dayOf(now)).length} mobil listrik hari ini`, `${b.name} dealer, ${evToday(b.id, dayOf(now)).length} electric cars today`)}><span aria-hidden className="flex items-center gap-0.5 rounded-pill border-2 border-surface px-1.5 text-xs leading-4 font-bold whitespace-nowrap text-on-hud shadow-pop group-hover:brightness-125 bg-hud"><i className="size-2 rounded-pill" style={{ background: b.color }} />{b.name}</span></button>)}
      </DragMap></div>
      <p className="mt-2 text-sm text-muted select-none">{t(`Dealer Ferrari memajang 5 mobil. Susunannya ganti dalam ${formatDays((dealer.ends - now) / 1000, lang)}.`, `The Ferrari dealer has 5 cars on show. The line-up changes in ${formatDays((dealer.ends - now) / 1000, lang)}.`)} {state.level >= AUCTION.level && t(`Balai lelang membawa 4 mobil baru dalam ${formatDays((hallNow(state, now).ends - now) / 1000, lang)}.`, `The auction hall gets 4 new cars in ${formatDays((hallNow(state, now).ends - now) / 1000, lang)}.`)}</p>
    </GameWindow>
  );
}
