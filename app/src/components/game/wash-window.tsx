"use client";
import clsx from "clsx";
import { Check, Hand, WandSparkles } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { W, H, type CarLook } from "@/components/ui/car-layers";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { dirtOn, shapeOf } from "@/components/ui/dirt-art";
import { HoseIcon, SpongeIcon } from "@/components/ui/game-icons";
import { GameWindow } from "@/components/ui/game-window";
import * as cat from "@/game/catalog";
import { carStop } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { useGame } from "@/game/store";
import { canWash, dirtLevel, washPay } from "@/game/wash";

type Step = "soap" | "rinse" | "done";
/** The car is divided into cells. A step is done when nine out of ten were touched, so nobody has to hunt for the last spot. */
const CELL = 20, REACH = 46, ENOUGH = 0.9;
type Cell = { x: number; y: number };
type Drop = { x: number; y: number; dx: number; dy: number; r: number; life: number; foam: boolean };
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, g: c.getContext("2d")! }; };

/** A few heaps of bubbles, to press onto the car like a stamp. */
function stamps() {
  return Array.from({ length: 5 }, () => {
    const { c, g } = canvas(120, 120);
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * 6.3, far = Math.sqrt(Math.random()) * 40, r = 6 + Math.random() * 12, x = 60 + Math.cos(a) * far, y = 60 + Math.sin(a) * far, f = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      f.addColorStop(0, "#ffffff"); f.addColorStop(0.7, "rgb(240 250 255 / .97)"); f.addColorStop(1, "rgb(160 208 236 / .95)"); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    return c;
  });
}

/** The car under its dirt. A finger, the mouse or the arrow keys move the sponge and then the hose. */
function WashStage({ look, name, level, step, onShare, onStep, help }: { look: CarLook; name: string; level: number; step: Step; onShare: (share: number) => void; onStep: (to: Step) => void; help: Ref<{ go: () => void }> }) {
  const { t } = useLang(), box = useRef<HTMLDivElement>(null), dirtBox = useRef<HTMLCanvasElement>(null), foamBox = useRef<HTMLCanvasElement>(null), airBox = useRef<HTMLCanvasElement>(null), tool = useRef<HTMLDivElement>(null), [ready, setReady] = useState<"no" | "yes" | "failed">("no");
  const work = useRef<{ cells: Cell[]; left: Set<Cell>; mask: HTMLCanvasElement; heaps: HTMLCanvasElement[] } | null>(null), at = useRef({ x: W * 0.8, y: H * 0.8 }), down = useRef(false), drops = useRef<Drop[]>([]), frame = useRef(0), heard = useRef(0), timer = useRef<ReturnType<typeof setInterval>>(undefined), now = useRef(step), calm = useRef(false);
  useEffect(() => { now.current = step; }, [step]);
  useEffect(() => {
    let off = false; calm.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.all([dirtOn(look, "show", level), shapeOf(look, "show")]).then(([dirt, shape]) => {
      if (off) return; dirtBox.current!.getContext("2d")!.drawImage(dirt, 0, 0, W, H);
      const d = shape.getContext("2d")!.getImageData(0, 0, W, H).data, cells: Cell[] = []; for (let y = CELL / 2; y < H; y += CELL) for (let x = CELL / 2; x < W; x += CELL) if (d[(y * W + x) * 4 + 3] > 128) cells.push({ x, y });
      // Foam is thicker than the car, so it may stick out a little.
      const mask = canvas(W, H); for (let i = 0; i < 12; i++) mask.g.drawImage(shape, Math.cos(i / 1.91) * 8, Math.sin(i / 1.91) * 8); work.current = { cells, left: new Set(cells), mask: mask.c, heaps: stamps() }; setReady("yes");
    }, (e) => { console.warn(e); if (!off) setReady("failed"); });
    return () => { off = true; clearInterval(timer.current); cancelAnimationFrame(frame.current); };
    // The car does not change while it is washed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Bubbles that float up and water that falls down. */
  const air = () => {
    const g = airBox.current?.getContext("2d"); if (!g) return; g.clearRect(0, 0, W, H);
    drops.current = drops.current.filter((p) => (p.life -= 0.04) > 0); for (const p of drops.current) { p.x += p.dx; p.y += p.dy; p.dy += p.foam ? -0.05 : 0.45; g.globalAlpha = Math.min(1, p.life * 2); g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fillStyle = p.foam ? "rgb(255 255 255 / .75)" : "#9bdcff"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = p.foam ? "#9fd0ec" : "#4fb4ec"; g.stroke(); }
    g.globalAlpha = 1; frame.current = drops.current.length ? requestAnimationFrame(air) : 0;
  };
  const splash = (p: Cell, foam: boolean) => { if (calm.current || drops.current.length > 70) return; for (let i = 0; i < (foam ? 1 : 4); i++) drops.current.push({ x: p.x + (Math.random() - 0.5) * 50, y: p.y + (Math.random() - 0.5) * 40, dx: (Math.random() - 0.5) * (foam ? 2 : 7), dy: foam ? -1 : -1 - Math.random() * 4, r: foam ? 4 + Math.random() * 7 : 2 + Math.random() * 3, life: 1, foam }); if (!frame.current) frame.current = requestAnimationFrame(air); };
  const wipe = (g: CanvasRenderingContext2D, p: Cell, r: number) => { const f = g.createRadialGradient(p.x, p.y, r * 0.55, p.x, p.y, r); f.addColorStop(0, "#000"); f.addColorStop(1, "transparent"); g.globalCompositeOperation = "destination-out"; g.fillStyle = f; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); g.globalCompositeOperation = "source-over"; };
  const touch = (list: Cell[]) => {
    const w = work.current, step = now.current; if (!w || step === "done" || !list.length) return; const dirt = dirtBox.current!.getContext("2d")!, foam = foamBox.current!.getContext("2d")!, soap = step === "soap", last = list.at(-1)!;
    for (const p of list) {
      wipe(dirt, p, REACH * 1.15); if (soap) { const k = w.heaps[(Math.random() * w.heaps.length) | 0]; foam.drawImage(k, p.x - 60, p.y - 60); } else wipe(foam, p, REACH * 1.3);
      for (const c of w.left) if (Math.hypot(c.x - p.x, c.y - p.y) < REACH) w.left.delete(c);
    }
    if (soap) { foam.globalCompositeOperation = "destination-in"; foam.drawImage(w.mask, 0, 0); foam.globalCompositeOperation = "source-over"; }
    at.current = last; if (tool.current) { tool.current.style.left = `${(last.x / W) * 100}%`; tool.current.style.top = `${(last.y / H) * 100}%`; }
    splash(last, soap); const time = performance.now(); if (time - heard.current > 130) { heard.current = time; play(soap ? "scrub" : "spray"); }
    const share = Math.min(1, (1 - w.left.size / w.cells.length) / ENOUGH);
    if (share < 1) return onShare(share);
    // The rest goes by itself.
    if (soap) { for (const c of w.left) { wipe(dirt, c, REACH); foam.drawImage(w.heaps[0], c.x - 60, c.y - 60); } dirt.clearRect(0, 0, W, H); foam.globalCompositeOperation = "destination-in"; foam.drawImage(w.mask, 0, 0); foam.globalCompositeOperation = "source-over"; w.left = new Set(w.cells); onShare(0); }
    else { foam.clearRect(0, 0, W, H); onShare(1); }
    clearInterval(timer.current); timer.current = undefined; now.current = soap ? "rinse" : "done"; onStep(now.current);
  };
  /** From where the tool was to where it is now, without gaps. */
  const rub = (to: Cell, jump = false) => { const a = at.current, n = jump ? 1 : Math.max(1, Math.ceil(Math.hypot(to.x - a.x, to.y - a.y) / 22)); touch(Array.from({ length: n }, (_, i) => ({ x: a.x + ((to.x - a.x) * (i + 1)) / n, y: a.y + ((to.y - a.y) * (i + 1)) / n }))); };
  const spot = (e: PointerEvent): Cell => { const r = box.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
  const press = (e: PointerEvent<HTMLDivElement>) => { if (step === "done") return; e.currentTarget.setPointerCapture(e.pointerId); clearInterval(timer.current); timer.current = undefined; down.current = true; rub(spot(e), true); };
  const move = (e: PointerEvent) => { if (down.current) rub(spot(e)); };
  const key = (e: KeyboardEvent) => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (!d || step === "done") return; e.preventDefault(); rub({ x: Math.min(W, Math.max(0, at.current.x + d[0] * 34)), y: Math.min(H, Math.max(0, at.current.y + d[1] * 34)) }); };
  useImperativeHandle(help, () => ({
    /** Walks over what is left, line by line, until the step is done. */
    go: () => { if (timer.current || !work.current) return; const n = Math.max(1, Math.round(work.current.cells.length / 90)); timer.current = setInterval(() => { const w = work.current!, row = (c: Cell) => Math.floor(c.y / 60), next = [...w.left].sort((a, b) => row(a) - row(b) || (row(a) % 2 ? b.x - a.x : a.x - b.x)).slice(0, n); touch(next); }, 40); },
  }));
  const Tool = step === "soap" ? SpongeIcon : HoseIcon;
  return (
    <div tabIndex={0} role="application" aria-label={step === "done" ? t(`${name} bersih dan mengilap`, `${name}, clean and shiny`) : t(`${name}: gosok dengan jari, tetikus, atau tombol panah`, `${name}: rub with a finger, the mouse or the arrow keys`)} data-wash={ready === "yes" ? step : ready} onPointerDown={press} onPointerMove={move} onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }} onKeyDown={key}
      className={clsx("relative h-[min(46dvh,21rem)] touch-none overflow-hidden rounded-lg border-4 border-hud select-none md:h-[min(54dvh,30rem)] short:h-[calc(100dvh-11.9rem)]", step !== "done" && "cursor-none")}>
      <Bay />
      <div ref={box} className="absolute inset-x-0 top-[4%] bottom-0 m-auto aspect-[640/560] max-h-full max-w-full">
        <CarSprite {...look} className="absolute! inset-0" />
        <canvas ref={dirtBox} width={W} height={H} className="absolute inset-0 size-full" /><canvas ref={foamBox} width={W} height={H} className="absolute inset-0 size-full" />
        {step === "done" && [[24, 24, 0], [62, 18, 0.5], [83, 46, 1], [40, 52, 1.5], [14, 58, 2]].map(([x, y, wait]) => <svg key={x} aria-hidden viewBox="0 0 24 24" className="anim-burst absolute w-[13%]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${wait}s` }}><path d="M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z" fill="#fff" stroke="#7ccfff" strokeWidth=".8" /></svg>)}
        <canvas ref={airBox} width={W} height={H} className="pointer-events-none absolute inset-0 size-full" />
        {step !== "done" && ready === "yes" && <div ref={tool} aria-hidden className="pointer-events-none absolute w-[17%] min-w-14 drop-shadow-lg" style={{ left: "80%", top: "80%", transform: step === "soap" ? "translate(-50%,-50%)" : "translate(-8%,-12%)" }}><Tool className="w-full" /></div>}
      </div>
      {ready === "failed" && <p role="alert" className="absolute inset-x-4 top-1/3 rounded-md bg-surface p-3 text-center font-semibold">{t("Gambar mobil belum termuat. Periksa koneksimu, lalu buka lagi.", "The pictures of the car did not load. Check your connection and open this again.")}</p>}
    </div>
  );
}

/** Where cars are washed: tiles, a wet floor and a drain. */
const Bay = () => (
  <svg aria-hidden viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
    <defs>
      <linearGradient id="wash-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fbdec" /><stop offset="1" stopColor="#c9ecfb" /></linearGradient><linearGradient id="wash-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ea6b8" /><stop offset="1" stopColor="#c4d4df" /></linearGradient>
      <pattern id="wash-tiles" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M0 0H50V50H0Z" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" /><path d="M7 8h14" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" /></pattern>
    </defs>
    <path d="M0 0H800V280H0Z" fill="url(#wash-wall)" /><path d="M0 0H800V280H0Z" fill="url(#wash-tiles)" /><path d="M0 60H800V84H0Z" fill="#ffc823" /><path d="M0 84H800V92H0Z" fill="#fff" />
    <path d="M0 270H800V500H0Z" fill="url(#wash-floor)" /><path d="M0 270H800V282H0Z" fill="#fff" opacity=".7" /><path d="M120 282 0 400M300 282 210 500M500 282 590 500M680 282 800 400" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
    <ellipse cx="400" cy="420" rx="330" ry="58" fill="#e6f7ff" opacity=".75" /><ellipse cx="330" cy="402" rx="120" ry="12" fill="#fff" opacity=".8" /><ellipse cx="720" cy="470" rx="44" ry="13" fill="#5f7686" /><path d="M692 470h56M700 464h40M700 476h40" stroke="#2f4453" strokeWidth="3" />
  </svg>
);

/** S61. Wash a dirty car by hand: soap, then water. The coins come when it is clean. */
export function WashWindow({ car, onClose, onNext }: { car: string; onClose: () => void; onNext: (car: string) => void }) {
  const { state, act } = useGame(), { t } = useLang(), own = state.cars.find((c) => c.id === car), [before] = useState(() => ({ level: own ? dirtLevel(own) : 0, pay: own ? washPay(own, state.level) : { coins: 0, xp: 0 } }));
  const [step, setStep] = useState<Step>("soap"), [share, setShare] = useState(0), [ready, setReady] = useState(false), [paid, setPaid] = useState(false), help = useRef<{ go: () => void }>(null), done = step === "done";
  // The buttons at the end come where "Help me" was, so for a moment they do not listen.
  useEffect(() => { if (!done) return; const wait = setTimeout(() => setReady(true), 700); return () => clearTimeout(wait); }, [done]);
  if (!own) return null;
  const name = cat.carModel(own.model).name, next = state.cars.find((c) => c.id !== car && canWash(c) && !["trip", "bet", "pump", "workshop"].includes(carStop(state, c, Date.now()) ?? "")), percent = Math.round(share * 100);
  const go = async (to: Step) => { setStep(to); if (to === "done" && (await act("washCar", { car }, `wash-${car}`))) setPaid(true); };
  const steps = [["soap", t("Sabuni", "Soap"), SpongeIcon], ["rinse", t("Bilas", "Rinse"), HoseIcon]] as const;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} size="xl" title={t(`Cuci ${name}`, `Wash your ${name}`)}
      footer={<><p className="mr-auto flex flex-wrap items-center gap-x-2 leading-5 font-semibold">{done ? t("Kamu dapat", "You get") : t("Upah", "Reward")} <Price amount={before.pay.coins} currency="coins" /> <span className="text-sm">+{before.pay.xp} XP</span></p>
        {!done ? <Button variant="secondary" onClick={() => help.current?.go()}><WandSparkles aria-hidden className="size-5" />{t("Bantu saya", "Help me")}</Button>
          : <>{next && <Button variant="secondary" disabled={!ready} onClick={() => onNext(next.id)}>{t("Cuci mobil berikutnya", "Wash the next car")}</Button>}<Button disabled={!ready} onClick={onClose}>{t("Selesai", "Done")}</Button></>}</>}>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 short:mb-1">
        <ol className="flex gap-1.5">{steps.map(([id, label, Icon], i) => { const past = done || (id === "soap" && step === "rinse"); return <li key={id} aria-current={step === id ? "step" : undefined} className={clsx("flex h-9 items-center gap-1.5 rounded-pill border-2 px-2.5 text-sm font-bold short:h-8", past ? "border-success bg-success-soft text-success" : step === id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-muted")}>{past ? <Check aria-hidden className="size-4" strokeWidth={3.5} /> : <Icon className="size-6" />}{i + 1}. {label}</li>; })}</ol>
        <div role="progressbar" aria-label={step === "soap" ? t("Sudah disabuni", "Soaped") : t("Sudah dibilas", "Rinsed")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-4 min-w-28 grow overflow-hidden rounded-pill border-2 border-line-input bg-surface"><div className="h-full rounded-pill bg-accent transition-[width] duration-150" style={{ width: `${percent}%` }} /></div>
      </div>
      <WashStage look={{ model: own.model, paint: own.paint, rim: own.rim, fit: own.fit }} name={name} level={before.level} step={step} onShare={setShare} onStep={go} help={help} />
      <p role="status" className={clsx("mt-2 flex min-h-6 items-center justify-center gap-1.5 text-center leading-5 short:mt-1 short:min-h-5 short:text-sm", done && "font-bold text-success")}>{done ? (paid ? t(`Kinclong! ${name} bersih lagi.`, `Sparkling! Your ${name} is clean again.`) : "") : <><Hand aria-hidden className="size-4 shrink-0" />{step === "soap" ? t("Gosok seluruh mobil sampai penuh busa.", "Rub the whole car until it is full of foam.") : t("Semprot busanya sampai hilang.", "Spray until the foam is gone.")}</>}</p>
    </GameWindow>
  );
}
