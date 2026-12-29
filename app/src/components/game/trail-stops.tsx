"use client";
import clsx from "clsx";
import { Check, Hand, Route, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { CanIcon, CarIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop, type OwnedCar, type Way } from "@/game/engine";
import { useLang, type Text } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame, useNow } from "@/game/store";
import { block, boughtKey, CLEAR, crosses, goodsAt, GOODS, greens, isHit, needleAt, trailNow, type BlockId, type Good, type Stop } from "@/game/trail";
import { ItemPicture } from "./art";
import { CarCare, CarSelect, useStopText } from "./car-care";
import { useEnergy } from "./energy";

type MapId = cat.TrailMap["id"];
export type Spot = { season: number; step: number; pick: number; stop: Stop };
const look = (l: Partial<cat.Look>): cat.Look => ({ ...cat.DEFAULT_LOOK, ...l });
/** Everybody who keeps a shop along the road is made up, one for each map. */
const keepers: Record<MapId, { name: string; look: cat.Look; says: Text; awning: [string, string] }> = {
  coast: { name: "Pak Jala", look: look({ skin: "#8a5430", hair: "buzz", beard: "full", hairColor: "#aab4bd", hat: "cap", top: "flannel" }), says: ["Ikannya habis, tapi talinya masih banyak!", "The fish is sold out, but I have plenty of rope!"], awning: ["#1f6fc4", "#ffffff"] },
  peak: { name: "Teh Euis", look: look({ skin: "#eebb8a", face: "lash", hat: "hijab", top: "batik" }), says: ["Minum dulu, di atas sana dingin.", "Have a drink first, it is cold up there."], awning: ["#3f8a5a", "#ffe98f"] },
  fields: { name: "Mbah Karso", look: look({ skin: "#b5763f", hair: "buzz", beard: "mustache", hairColor: "#aab4bd", hat: "peci", top: "flannel" }), says: ["Pelan-pelan saja, sawahnya tidak lari.", "Take it slow, the fields are not going anywhere."], awning: ["#e8402c", "#fff3d6"] },
};

/* ---------- pictures ---------- */
export const Rope = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 48 48" className={className} fill="none" strokeLinecap="round"><path d="M24 7c10 0 17 5 17 13s-7 13-17 13S7 28 7 20 14 7 24 7Z" stroke="#3a1c00" strokeWidth={13} /><path d="M24 7c10 0 17 5 17 13s-7 13-17 13S7 28 7 20 14 7 24 7Z" stroke="#e0a14a" strokeWidth={8.5} /><path d="m12 9 5 6m14-7-3 6M6 23l6-2m24 1 6 2M16 31l3-5m12 5-3-5" stroke="#8a5a1c" strokeWidth={2.5} /><path d="M31 33v5a4 4 0 0 1-8 0" stroke="#3a1c00" strokeWidth={8} /><path d="M31 33v5a4 4 0 0 1-8 0" stroke="#c3ccd4" strokeWidth={4} /></svg>;
export const Lunch = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 48 48" className={className} stroke="#3a1c00" strokeWidth={2.5} strokeLinejoin="round"><path d="M15 12q0-7 9-7t9 7" fill="none" strokeWidth={4} /><path d="M7 12h34v9H7Z" fill="#ffd23f" /><path d="M7 21h34v9H7Z" fill="#ff8a1f" /><path d="M7 30h34v10a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z" fill="#e8402c" /><path d="M20 9h8v7h-8Z" fill="#dfe7ee" /><path d="M11 25h8m-8 10h8" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></svg>;
export const ShopSign = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 48 48" className={className} stroke="#3a1c00" strokeWidth={2.5} strokeLinejoin="round"><path d="M9 20h30v23H9Z" fill="#fff3d6" /><path d="M14 27h9v16h-9Z" fill="#7a4a28" /><path d="M27 27h8v8h-8Z" fill="#7ccfff" /><path d="M8 6h32l5 13H3Z" fill="#fff" /><path d="M8 6h6l-2 13H3Zm13 0h6l1 13h-8Zm13 0h6l5 13h-9Z" fill="#e8402c" /><path d="M3 19a4.500 4.500 0 0 0 9 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0 4.500 4.500 0 0 0 9 0Z" fill="#ffd23f" /></svg>;
export const Barrier = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 48 48" className={className} stroke="#3a1c00" strokeWidth={2.5} strokeLinejoin="round"><path d="M10 24h6v19h-6Zm22 0h6v19h-6Z" fill="#8f9aa5" /><path d="M3 12h42v14H3Z" fill="#fff" /><path d="M8 12h8l-7 14H3v-4Zm15 0h8l-7 14h-8Zm15 0h7l-6 14h-8Z" fill="#e8402c" stroke="none" /><path d="M3 12h42v14H3Z" fill="none" /><circle cx={10} cy={8} r={4} fill="#ffb300" /><circle cx={38} cy={8} r={4} fill="#ffb300" /></svg>;

const lands: Record<MapId, { sky: [string, string]; far: string; near: string; ground: string; edge: string }> = {
  coast: { sky: ["#56b4ee", "#d8f0fb"], far: "#2f9fd6", near: "#fbe0a0", ground: "#f5d288", edge: "#8fce55" },
  peak: { sky: ["#3f9fe6", "#ffe9c2"], far: "#7fa9c9", near: "#6fbf52", ground: "#5fae3b", edge: "#3f8f2c" },
  fields: { sky: ["#56b4ee", "#fff2c9"], far: "#6f9fc4", near: "#b7dc5a", ground: "#8fc944", edge: "#5c8f2c" },
};
/** One third of what lies on the road. It slides away once it is dealt with. */
const Third = ({ off, children, dx = 0, dy = -30 }: { off: boolean; children: ReactNode; dx?: number; dy?: number }) => <g className="transition-[transform,opacity] duration-500 ease-in" style={{ opacity: off ? 0 : 1, transform: off ? `translate(${dx}px, ${dy}px)` : "none" }}>{children}</g>;
const Boulder = ({ x, y, k }: { x: number; y: number; k: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><ellipse cx={4} cy={2} rx={62} ry={12} fill="#12283c" opacity={0.22} /><path d="M-58 0-50-46-14-78 34-66 58-28 54 0Z" fill="#8f9aa5" stroke="#3d4852" strokeWidth={5} strokeLinejoin="round" /><path d="M-50-46-14-78 34-66 4-44Z" fill="#c9d2da" /><path d="M34-66 58-28 54 0H16L4-44Z" fill="#6f7b87" /><path d="m-30-20 14 6m-20 4 9 3" stroke="#5a6570" strokeWidth={4} strokeLinecap="round" /></g>;
const Dune = ({ x, k }: { x: number; k: number }) => <g transform={`translate(${x} 334) scale(${k})`}><path d="M-110 4Q-60-14-34-50 -8-92 22-58 48-14 112 4Z" fill="#f2c869" stroke="#b9842a" strokeWidth={5} strokeLinejoin="round" /><path d="M-34-50Q-8-92 22-58 6-60-6-34T-60 0Q-50-20-34-50Z" fill="#ffe6a3" /><path d="M20-30q22 10 44 20M-6-14q30 6 52 12" stroke="#d6a444" strokeWidth={4} fill="none" strokeLinecap="round" /></g>;
const Log = ({ x, end, root }: { x: number; end?: boolean; root?: boolean }) => <g transform={`translate(${x} 0)`}><ellipse cx={52} cy={336} rx={62} ry={9} fill="#12283c" opacity={0.2} />{root && <path d="M8 262q-30-20-52-22 14 22 24 30-26 0-42 12 26 6 40 6-14 14-20 34 26-8 50-22Z" fill="#6b4022" stroke="#3a1c00" strokeWidth={5} strokeLinejoin="round" />}<path d="M0 258h104v72H0Z" fill="#8f5a30" stroke="#3a1c00" strokeWidth={5} /><path d="M2 262h100v16H2Z" fill="#b87a45" /><path d="M14 296h40m16-6h22m-70 24h54" stroke="#5f3a1c" strokeWidth={5} strokeLinecap="round" /><ellipse cx={104} cy={294} rx={13} ry={36} fill="#f0cf94" stroke="#3a1c00" strokeWidth={5} /><ellipse cx={104} cy={294} rx={5} ry={17} fill="none" stroke="#b87a45" strokeWidth={4} />{end && <g stroke="#1e5a28" strokeWidth={5}>{[[120, 250, 46], [176, 288, 50], [130, 318, 40], [196, 236, 38], [222, 316, 34]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill="#4cad3c" />)}<g stroke="none" fill="#86d562">{[[108, 234, 15], [164, 270, 17], [190, 224, 12]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} />)}</g></g>}</g>;
const Puff = ({ x, y, k }: { x: number; y: number; k: number }) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="#f4f8fb"><g opacity={0.6}><circle cx={-90} r={64} /><circle cx={100} cy={6} r={66} /></g><circle cx={-40} cy={-30} r={72} opacity={0.92} /><circle cx={44} cy={-38} r={80} opacity={0.92} /><circle cy={26} r={78} opacity={0.96} /><path d="M-110 44q50-20 104 0t112-4" stroke="#cfdbe5" strokeWidth={7} strokeLinecap="round" fill="none" /></g>;
const Plank = ({ x }: { x: number }) => <g transform={`translate(${x} 318)`}><path d="M-52-10h112l-14 26h-112Z" fill="#d9974f" stroke="#7a4a28" strokeWidth={5} strokeLinejoin="round" /><path d="M-44 2h92" stroke="#a5662c" strokeWidth={4} /></g>;

function Obstacle({ id, gone }: { id: BlockId; gone: number }) {
  const off = (i: number) => gone > i;
  if (id === "rocks") return <><Third off={off(2)} dx={90} dy={20}><Boulder x={690} y={322} k={1.15} /></Third><Third off={off(1)} dx={110} dy={20}><Boulder x={530} y={326} k={0.95} /></Third><Third off={off(0)} dx={60} dy={-120}><Boulder x={612} y={250} k={0.85} /></Third><Third off={off(1)} dx={40} dy={10}><Boulder x={612} y={344} k={0.6} /></Third></>;
  if (id === "sand") return <><Third off={off(2)} dy={40}><Dune x={708} k={1.1} /></Third><Third off={off(1)} dy={40}><Dune x={612} k={1.45} /></Third><Third off={off(0)} dy={40}><Dune x={512} k={1} /></Third></>;
  if (id === "tree") return <><Third off={off(2)} dx={90} dy={0}><Log x={662} end /></Third><Third off={off(1)} dx={0} dy={-90}><Log x={556} /></Third><Third off={off(0)} dx={-40} dy={-80}><Log x={450} root /></Third></>;
  if (id === "fog") return <><Third off={off(2)} dx={170} dy={-20}><Puff x={760} y={232} k={1.15} /></Third><Third off={off(1)} dx={60} dy={-110}><Puff x={610} y={196} k={1.25} /></Third><Third off={off(0)} dx={-60} dy={-120}><Puff x={480} y={262} k={1.05} /></Third></>;
  if (id === "mud") return <><path d="M430 332Q440 296 520 300T640 292 760 304 800 332Q770 362 640 356T430 332Z" fill="#7a4d26" stroke="#4d2e12" strokeWidth={5} /><path d="M470 322q40-14 80-6m60 26q60 6 110-6" stroke="#a8743c" strokeWidth={7} strokeLinecap="round" fill="none" />{[[500, 312], [690, 314], [745, 330]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={8} fill="#96622f" stroke="#4d2e12" strokeWidth={3} />)}{[500, 612, 724].map((x, i) => <g key={x} className="transition-[transform,opacity] duration-300" style={{ opacity: gone > i ? 1 : 0, transform: gone > i ? "none" : "translateY(-90px)" }}><Plank x={x} /></g>)}</>;
  return <><path d="M400 338Q470 306 620 306T850 338Q760 372 620 372T400 338Z" fill="#7a5a34" /><g className="transition-transform duration-700" style={{ transformOrigin: "620px 338px", transform: `scale(${[1, 0.82, 0.55, 0][Math.min(3, gone)]})` }}><path d="M396 336Q440 282 620 280T854 336Q770 376 620 376T396 336Z" fill="#2f86c9" stroke="#1557a3" strokeWidth={5} /><path d="M440 326Q500 292 620 292T806 326Q700 306 440 326Z" fill="#7fd0f2" /><path className="anim-work" style={{ transformOrigin: "620px 340px" }} d="M480 342q18-10 36 0t36 0 36 0m40 12q18-10 36 0t36 0 36 0" stroke="#e3f5fd" strokeWidth={6} strokeLinecap="round" fill="none" /></g></>;
}
/** The road from the side, with your car in front of whatever lies there. `gone` thirds are cleared, and with `go` the car drives on. */
function RoadPicture({ map, id, gone, car, go, children }: { map: MapId; id: BlockId; gone: number; car: OwnedCar; go: boolean; children?: ReactNode }) {
  const c = lands[map];
  return (
    <div className="relative aspect-[1000/400] w-full overflow-hidden rounded-md border-3 border-hud">
      <svg aria-hidden viewBox="0 0 1000 400" className="absolute inset-0 size-full">
        <defs><linearGradient id={`road-${map}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={c.sky[0]} /><stop offset="1" stopColor={c.sky[1]} /></linearGradient></defs>
        <rect width={1000} height={260} fill={`url(#road-${map})`} /><circle cx={880} cy={62} r={34} fill="#ffe15a" /><circle cx={880} cy={62} r={58} fill="#ffe15a" opacity={0.3} />
        {[[150, 60, 1], [430, 42, 0.8]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`} fill="#fff" opacity={0.9}><circle r={18} /><circle cx={24} cy={-8} r={24} /><circle cx={50} r={17} /><rect x={-4} y={1} width={58} height={17} rx={8} /></g>)}
        {map === "coast" ? <><path d="M0 150h1000v90H0Z" fill={c.far} /><path d="M0 150h1000v9H0Z" fill="#7fd0f2" /><path d="M120 184h80m300 14h70m220-22h90" stroke="#c9ecfb" strokeWidth={5} strokeLinecap="round" /></> : <><path d="M-20 240 170 92 330 200 470 118 700 240Z" fill={c.far} /><path d="M560 240 760 104 1020 240Z" fill={c.far} opacity={0.8} /><path d="M170 92 330 200 380 240H230Z" fill="#12283c" opacity={0.12} /></>}
        <path d="M0 222Q200 190 460 216T1000 200V400H0Z" fill={c.near} /><path d="M0 256Q300 236 620 254T1000 246V400H0Z" fill={c.ground} />
        {[70, 250, 420, 880, 960].map((x, i) => <path key={x} d={`M${x} ${262 + (i % 2) * 8}q-4-22-14-28m14 28v-34m0 34q4-22 14-28`} stroke={c.edge} strokeWidth={6} strokeLinecap="round" fill="none" />)}
        <path d="M0 284h1000v84H0Z" fill="#59636e" /><path d="M0 284h1000v6H0Zm0 78h1000v6H0Z" fill="#fff" opacity={0.75} /><path d="M0 326h1000" stroke="#ffd23f" strokeWidth={6} strokeDasharray="46 34" /><path d="M0 368h1000v32H0Z" fill={c.edge} />
        {id !== "fog" && <Obstacle id={id} gone={gone} />}
      </svg>
      <div aria-hidden className="absolute bottom-[8%] w-[31%] transition-[left] duration-1200 ease-in" style={{ left: go ? "104%" : "5%" }}><CarSprite model={car.model} paint={car.paint} rim={car.rim} fit={car.fit} view="side" /></div>
      {id === "fog" && <svg aria-hidden viewBox="0 0 1000 400" className="pointer-events-none absolute inset-0 size-full"><Obstacle id={id} gone={gone} /></svg>}
      {children}
    </div>
  );
}

/* ---------- the obstacle ---------- */
type Played = { how: Way; hits?: number; coins: number; xp: number; fed: boolean };
/** S114. Something lies on the road: drive straight over it with the right car, use a tow rope, clear it by hand, or take the long way around. */
export function BlockWindow({ spot, map, driver, onDriver, onClose }: { spot: Spot; map: cat.TrailMap; driver: string; onDriver: (id: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), { stop, season, step, pick } = spot, b = block(stop.block!), car = state.cars.find((c) => c.id === driver) ?? state.cars[0], able = crosses(car, b.id);
  const [presses, setPresses] = useState<number[] | null>(null), [out, setOut] = useState<Played | null>(null), [ready, setReady] = useState(false), far = stop.fuel + CLEAR.around;
  const why = (units: number) => { const s = carStop(state, car, now, units); return s && (s === "fuel" ? energy(car).short : say(s, car)); }, stuck = why(stop.fuel), other = able ? undefined : state.cars.find((c) => c.id !== car.id && crosses(c, b.id) && !carStop(state, c, now, stop.fuel));
  const green = greens(season, step, pick), hits = (presses ?? []).filter((x, i) => isHit(x, i, green[i])).length;
  useEffect(() => { if (!out) return; const wait = setTimeout(() => setReady(true), 700); return () => clearTimeout(wait); }, [out]);
  const pass = async (how: Way, list?: number[]) => {
    const got = await act("clearBlock", { season, step, pick, car: car.id, how, ...(list && { presses: list }) }, `block-${how}`); if (!got?.cleared) { if (list) onClose(); return; }
    setOut({ ...got.cleared, coins: got.reward?.coins ?? 0, xp: got.reward?.xp ?? 0, fed: !!got.fed });
  };
  const press = (ms: number) => { if (!presses || presses.length >= CLEAR.rounds.length) return; const i = presses.length, list = [...presses, Math.max(60, Math.round(ms))]; play(isHit(list[i], i, green[i]) ? "bolt" : "no"); setPresses(list); if (list.length === CLEAR.rounds.length) setTimeout(() => void pass("hand", list), 700); };
  const gone = out && out.how !== "around" ? 3 : hits, title = t(`Rintangan: ${b.name[0]}`, `Obstacle: ${b.name[1]}`), playing = presses && !out;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={title}>
      <div className="short:grid short:grid-cols-2 short:gap-3">
        <RoadPicture map={map.id} id={b.id} gone={gone} car={car} go={!!out && out.how !== "around"} />
        <div className="mt-3 short:mt-0">
          {out ? <div data-how={out.how} data-hits={out.hits} className="anim-rise rounded-lg border-3 border-accent bg-accent-soft p-3 text-center">
            <h3 className="wide text-xl text-accent">{out.how === "around" ? t("Kamu memutar lewat jalan lain", "You took another road") : out.how === "hand" ? [t("Akhirnya beres juga", "Done in the end"), t("Lumayan!", "Not bad!"), t("Kerja bagus!", "Good work!"), t("Sempurna!", "Perfect!")][out.hits!] : t("Jalan terbuka!", "The road is open!")}</h3>
            {out.how === "hand" && <p className="text-sm">{t(`${out.hits} dari ${CLEAR.rounds.length} tekanan pas di hijau.`, `${out.hits} of ${CLEAR.rounds.length} presses were in the green.`)}</p>}
            <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-lg">{out.coins > 0 ? <Price amount={out.coins} currency="coins" /> : <span className="text-sm">{t("Tanpa koin kali ini", "No coins this time")}</span>}{out.xp > 0 && <b className="text-base">+{out.xp} XP</b>}</p>
            {out.fed && <p className="text-sm font-semibold">{t("Sudah termasuk 50% dari bekalmu.", "This includes 50% from your lunch box.")}</p>}
            <Button className="mt-3" disabled={!ready} onClick={onClose}>{t("Lanjut jalan", "Drive on")}</Button></div>
          : playing ? <Needle rounds={presses.length} marks={presses.map((x, i) => isHit(x, i, green[i]))} green={green} verb={t(...b.verb)} onPress={press} />
          : <>
            <p className="mb-2">{t(...b.note)} <span className="inline-flex flex-wrap items-center gap-x-1 font-semibold">{t("Hadiah:", "Prize:")} <Price amount={stop.coins!} currency="coins" /></span></p>
            <div className="mb-2 flex"><CarSelect value={car.id} onChange={onDriver} units={stop.fuel} /></div>
            <ul className="my-2 grid gap-2 sm:grid-cols-2 short:grid-cols-1">
              <Choice icon={<Hand aria-hidden className="size-8 text-accent" strokeWidth={2.500} />} name={t("Bereskan sendiri", "Clear it yourself")} note={t("Tekan tiga kali saat jarum di hijau. Makin pas, makin besar hadiahnya.", "Press three times while the needle is in the green. The better you do, the more you get.")} action={<Button size="sm" disabled={!!stuck} onClick={() => setPresses([])}>{stuck || t("Mulai", "Start")}</Button>} />
              <Choice icon={<CarIcon className="size-9" />} name={t("Terobos langsung", "Drive straight on")} good={able} note={able ? t(`${cat.carModel(car.model).name} cocok untuk ini. Hadiah penuh.`, `Your ${cat.carModel(car.model).name} is right for this. Full prize.`) : t(`Butuh: ${b.wants[0]}.`, `Needs: ${b.wants[1]}.`)} action={other ? <Button size="sm" variant="secondary" onClick={() => onDriver(other.id)}>{t("Ganti mobil", "Switch cars")}</Button> : <Button size="sm" disabled={!able || !!stuck} loading={pending === "block-car"} onClick={() => pass("car")}>{able ? stuck || t("Terobos", "Go") : t("Belum cocok", "Wrong car")}</Button>} />
              <Choice icon={<Rope className="size-9" />} name={t(`Tali derek (${state.pack.rope})`, `Tow rope (${state.pack.rope})`)} note={state.pack.rope ? t("Sekali pakai. Hadiah penuh.", "Used up after this. Full prize.") : t("Dijual di toko di sepanjang peta.", "Sold in the shops along the map.")} action={<Button size="sm" disabled={!state.pack.rope || !!stuck} loading={pending === "block-rope"} onClick={() => pass("rope")}>{state.pack.rope ? stuck || t("Pakai", "Use") : t("Tidak punya", "None left")}</Button>} />
              <Choice icon={<Route aria-hidden className="size-8 text-muted" strokeWidth={2.500} />} name={t("Jalan memutar", "The long way around")} note={t(`Biaya ${far} ${energy(car).word}, tanpa koin.`, `Costs ${far} ${energy(car).word}, no coins.`)} action={<Button size="sm" variant="secondary" disabled={!!why(far)} loading={pending === "block-around"} onClick={() => pass("around")}>{why(far) || t("Memutar", "Go around")}</Button>} />
            </ul><CarCare car={car} units={stop.fuel} onUse={onDriver} /></>}
        </div>
      </div>
    </GameWindow>
  );
}
const Choice = ({ icon, name, note, action, good }: { icon: ReactNode; name: string; note: string; action: ReactNode; good?: boolean }) => <li className={clsx("flex items-center gap-3 rounded-md border-2 px-2 py-1.5", good ? "border-success bg-success-soft" : "border-line bg-surface")}><span className="grid size-10 shrink-0 place-items-center">{icon}</span><div className="min-w-0 grow"><p className="leading-5 font-semibold">{name}</p><p className="text-sm leading-4.5 text-muted">{note}</p></div><span className="shrink-0">{action}</span></li>;

/** The needle that swings. Every round starts a moment after the last press, so nobody presses twice by accident. */
function Needle({ rounds, marks, green, verb, onPress }: { rounds: number; marks: boolean[]; green: number[]; verb: string; onPress: (ms: number) => void }) {
  const { t } = useLang(), needle = useRef<HTMLSpanElement>(null), from = useRef(0), over = rounds >= CLEAR.rounds.length, round = Math.min(rounds, CLEAR.rounds.length - 1), { period, wide } = CLEAR.rounds[round], big = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(0);   // the round the bar shows: the old one stays for a moment, so you can see where you stopped
  useEffect(() => { if (over) return; const wait = setTimeout(() => { from.current = performance.now(); setShown(round); }, round ? 650 : 0); return () => clearTimeout(wait); }, [round, over]);
  const live = shown === round && !over;
  useEffect(() => { big.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (!live) return; from.current = performance.now();
    let id = 0; const draw = () => { if (needle.current) needle.current.style.left = `${needleAt(performance.now() - from.current, period) * 100}%`; id = requestAnimationFrame(draw); }; draw(); return () => cancelAnimationFrame(id);
  }, [live, period]);
  const hit = () => { if (live) onPress(performance.now() - from.current); }, w = CLEAR.rounds[shown].wide, at = green[shown], last = marks.at(-1);
  return (
    <div data-round={live ? round : "wait"} className="rounded-lg border-3 border-line bg-surface-sunken p-3">
      <p role="status" className="mb-2 min-h-6 text-center font-semibold">{!live && last !== undefined ? (last ? t("Pas!", "Got it!") : t("Meleset!", "Missed!")) : t(`Tekanan ${round + 1} dari ${CLEAR.rounds.length}: tunggu jarum masuk hijau`, `Press ${round + 1} of ${CLEAR.rounds.length}: wait for the green`)}</p>
      <div className="relative mx-1 h-11 rounded-md border-3 border-hud bg-linear-to-b from-danger to-danger-hover"><span data-green className="absolute inset-y-0 bg-light-go" style={{ left: `${(at - w / 2) * 100}%`, width: `${w * 100}%` }} /><span ref={needle} data-needle className="absolute -inset-y-2 w-2 -translate-x-1/2 rounded-pill border-2 border-hud bg-surface" /></div>
      <ul className="my-3 flex justify-center gap-2">{CLEAR.rounds.map((_, i) => <li key={i} aria-label={marks[i] === undefined ? t(`Tekanan ${i + 1}, belum`, `Press ${i + 1}, not yet`) : marks[i] ? t(`Tekanan ${i + 1}, pas`, `Press ${i + 1}, hit`) : t(`Tekanan ${i + 1}, meleset`, `Press ${i + 1}, missed`)} className={clsx("grid size-8 place-items-center rounded-pill border-3", marks[i] === undefined ? "border-line-input bg-surface" : marks[i] ? "anim-pop border-success bg-success text-on-success" : "anim-pop border-danger bg-danger text-on-danger")}>{marks[i] === undefined ? null : marks[i] ? <Check aria-hidden className="size-5" strokeWidth={4} /> : <X aria-hidden className="size-5" strokeWidth={4} />}</li>)}</ul>
      {/* At the press and not at the release. A keyboard or a screen reader only sends a click. */}
      <Button ref={big} size="lg" className="w-full touch-none text-xl!" aria-disabled={!live} onPointerDown={(e) => { if (!e.button) hit(); }} onClick={(e) => { if (!e.detail) hit(); }}>{verb}</Button>
    </div>
  );
}

/* ---------- the shop ---------- */
/** The tow ropes and lunch boxes you have with you. */
export function PackLine({ className }: { className?: string }) {
  const { state } = useGame(), { t } = useLang(), { rope, lunch } = state.pack; if (!rope && !lunch) return null;
  return <p className={clsx("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold", className)}><span className="sr-only">{t("Bawaanmu:", "In your pack:")}</span>{rope > 0 && <span className="inline-flex items-center gap-1"><Rope className="size-6" />{t(`${rope} tali derek`, `${rope} tow ${rope === 1 ? "rope" : "ropes"}`)}</span>}{lunch > 0 && <span className="inline-flex items-center gap-1"><Lunch className="size-6" />{t(`+50% koin di ${lunch} titik lagi`, `+50% coins at ${lunch} more ${lunch === 1 ? "stop" : "stops"}`)}</span>}</p>;
}
/** S115. A shop along the road, with three things. The road only goes on when you press the button at the bottom. */
export function TrailShop({ spot, map, driver, onDriver, onClose }: { spot: Spot; map: cat.TrailMap; driver: string; onDriver: (id: string) => void; onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), energy = useEnergy(), now = useNow(1000), say = useStopText(), { season, step, stop } = spot, who = keepers[map.id], car = state.cars.find((c) => c.id === driver) ?? state.cars[0], halt = carStop(state, car, now, stop.fuel), goods = goodsAt(season, step);
  const here = trailNow(state, now), left = here.season !== season || here.at !== step, short = halt && (halt === "fuel" ? energy(car).short : say(halt, car));
  const go = async () => { if (await act("travel", { season, step, pick: 0, car: car.id }, "trail")) onClose(); };
  const about = (g: Good): [string, string, ReactNode] => g.id === "fuel" ? [t(`Jeriken isi ${GOODS.fuel}`, `Jerrycan with ${GOODS.fuel} fuel`), t("Masuk ke jeriken garasimu.", "Goes into the jerrycan of your garage."), <CanIcon key="i" className="size-16" />]
    : g.id === "rope" ? [t("Tali derek", "Tow rope"), t("Lewati satu rintangan dengan hadiah penuh.", "Gets you past one obstacle with the full prize."), <Rope key="i" className="size-16" />]
    : g.id === "lunch" ? [t("Bekal makan", "Lunch box"), t(`${GOODS.lunch} titik berkoin berikutnya memberi 50% lebih banyak.`, `The next ${GOODS.lunch} stops with coins pay 50% more.`), <Lunch key="i" className="size-16" />]
    : [t(...cat.item(g.item!).name), t("Pajangan garasi. Hanya dijual di peta ini.", "A piece for your garage. Only sold on this map."), <span key="i" className="w-28"><ItemPicture item={g.item!} /></span>];
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={t(`Toko ${who.name}`, `The shop of ${who.name}`)}>
      <div className="relative mb-3 flex items-end gap-3 overflow-hidden rounded-md border-3 border-hud bg-linear-to-b from-sky to-surface px-3 pt-10">
        <span aria-hidden className="absolute inset-x-0 top-0 h-7 border-b-3 border-hud" style={{ background: `repeating-linear-gradient(90deg, ${who.awning[0]} 0 2rem, ${who.awning[1]} 2rem 4rem)` }} />
        <Avatar look={who.look} crop="face" className="h-24 shrink-0" />
        <p className="mb-4 rounded-md border-2 border-line bg-surface px-3 py-2 text-sm leading-5 font-semibold shadow-card">{t(...who.says)}</p>
        <span aria-hidden className="mb-3 ml-auto flex shrink-0 flex-col max-sm:hidden short:hidden">{[[Lunch, Rope, CanIcon, Lunch, Rope], [CanIcon, CanIcon, Rope, Lunch, CanIcon]].map((row, i) => <span key={i} className="mt-1 flex gap-1.5 rounded-sm border-b-6 border-cta-edge px-2">{row.map((I, j) => <I key={j} className="size-8" />)}</span>)}</span>
      </div>
      <ul className="grid gap-2 sm:grid-cols-3 short:grid-cols-3">{goods.map((g) => {
        const [name, note, picture] = about(g), had = state.pack.bought.includes(boughtKey(season, step, g.id)), own = !had && !!g.item && state.items.some((x) => x.item === g.item);
        return <li key={g.id} data-good={g.id} className="relative flex items-center gap-3 rounded-md border-2 border-line bg-surface p-2 shadow-card sm:flex-col sm:text-center short:flex-col short:text-center">{g.sale && !had && !own && <span className="absolute -top-1 -right-1 rounded-pill bg-danger px-2 text-sm leading-6 font-bold text-on-danger">-30%</span>}
          <span className="grid h-18 w-24 shrink-0 place-items-center overflow-hidden rounded-sm bg-accent-soft sm:w-full short:w-full">{picture}</span><div className="min-w-0 grow"><p className="leading-5 font-semibold">{name}</p><p className="text-sm leading-4.5 text-muted">{note}</p></div>
          <Button size="sm" className="shrink-0 sm:w-full short:w-full" variant={had || own ? "secondary" : "primary"} disabled={had || own || left || state.coins < g.price} loading={pending === `shop-${g.id}`} aria-label={had ? t(`${name}, sudah dibeli`, `${name}, bought`) : own ? t(`${name}, sudah punya`, `${name}, you have it`) : t(`Beli ${name}, ${g.price} koin`, `Buy ${name}, ${g.price} coins`)} onClick={() => act("trailBuy", { season, step, good: g.id, price: g.price, id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}` }, `shop-${g.id}`)}>{had ? <><Check aria-hidden className="size-4" strokeWidth={4} />{t("Dibeli", "Bought")}</> : own ? t("Sudah punya", "You have it") : <Price amount={g.price} currency="coins" className="text-sm" />}</Button></li>; })}</ul>
      <PackLine className="mt-3" />
      <div className="mt-3 flex"><CarSelect value={car.id} onChange={onDriver} units={stop.fuel} /></div><CarCare car={car} units={stop.fuel} onUse={onDriver} />
      <Button className="mt-3 w-full" disabled={!!short || left} loading={pending === "trail"} onClick={go}>{short || t(`Lanjut jalan, biaya ${stop.fuel} ${energy(car).word}`, `Drive on, costs ${stop.fuel} ${energy(car).word}`)}</Button>
    </GameWindow>
  );
}
