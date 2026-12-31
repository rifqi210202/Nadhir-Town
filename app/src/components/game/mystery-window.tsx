"use client";
import clsx from "clsx";
import { Lock, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow, useWindowKeys } from "@/components/ui/game-window";
import { useToast } from "@/components/ui/toast";
import { newSeed } from "@/game/api";
import { RarityBadge } from "@/components/ui/rarity-badge";
import * as cat from "@/game/catalog";
import { boxFree } from "@/game/engine";
import { uid, useLang } from "@/game/i18n";
import { play } from "@/game/sound";
import { spinBox, spinBoxes, type SpinBox, type SpinBoxId } from "@/game/spin";
import { useGame, useNow } from "@/game/store";
import { SurpriseBox } from "./box-window";

/** The metal of each box: light, middle and dark. */
const metals: Record<SpinBoxId, [string, string, string]> = { bronze: ["#f6c79b", "#c67a3e", "#7d4417"], silver: ["#ffffff", "#b3c2d0", "#667b8f"], gold: ["#fff0a6", "#f7b90f", "#a56a00"] };
const SPIN = 2800, LAND = 1300, LOOK = 1000, PASS = 9;

const Star = ({ className }: { className?: string }) => <svg aria-hidden viewBox="0 0 48 48" className={className}><path d="m24 3 6.300 13.500 14.700 1.900-10.800 10.100 2.800 14.600L24 35.900l-13 7.200 2.800-14.600L3 18.400l14.700-1.900Z" fill="#ffc823" stroke="#8a4a00" strokeWidth="2.500" strokeLinejoin="round" /><path d="m24 9 4.200 9.200 9.800 1.300L24 24Z" fill="#fff3b8" /></svg>;
const Arrow = ({ flip, on }: { flip?: boolean; on: boolean }) => <svg aria-hidden viewBox="0 0 40 40" className={clsx("size-9 shrink-0 short:size-7", flip && "-scale-x-100", on && "anim-work")}><path d="M5 4 36 20 5 36l6-16Z" fill="#e8402c" stroke="#fff" strokeWidth="3.500" strokeLinejoin="round" /><path d="M10 11 27 20l-13 0Z" fill="#ff8f7a" /></svg>;
const Bolt = ({ className }: { className: string }) => <span aria-hidden className={clsx("absolute size-3 rounded-pill bg-linear-to-br from-surface to-line-input shadow-[0_1px_1px_rgb(8_38_74/.6)]", className)} />;

/** One car on the reel. The drum is as high as its window. */
function Slot({ model }: { model: string }) { return <span className="grid h-(--drum) place-items-center"><CarSprite model={model} paint={cat.carModel(model).paint} className="h-full w-auto max-w-full" /></span>; }

type Phase = "idle" | "spin" | "land" | "won";

/** S43. The machine, and then the car on a stage in its own color. A car that was not taken yet waits here, also after closing the game. */
export function MysteryWindow({ onClose }: { onClose: () => void }) {
  const { state, act, pending } = useGame(), { t } = useLang(), toast = useToast(), now = useNow(), free = boxFree(state, now), waiting = state.spin.open;
  const [pick, setPick] = useState<SpinBoxId>(waiting?.box ?? "bronze"), [phase, setPhase] = useState<Phase>("idle"), [reel, setReel] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]), stopped = useRef(false), ready = useRef(false); useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, ms)); };

  const land = () => {
    if (stopped.current || !ready.current) return; stopped.current = true; setPhase("land"); play("shift");
    later(() => { setPhase("won"); play("prize"); later(() => setPhase("idle"), LOOK); }, LAND);
  };
  /** The rules answer at once; the reel keeps turning until Stop, or until it has shown enough. */
  const spin = async (again: boolean) => {
    const box = again && waiting ? waiting.box : pick, id = uid(), others = Object.keys(spinBox(box).cars).sort(() => Math.random() - 0.5); setPick(box);
    stopped.current = ready.current = false; setReel(others); setPhase("spin"); play("shake");
    const seed = newSeed(), ok = again && waiting ? await act("spinAgain", { id: waiting.id, turn: waiting.turns, seed }, "spin") : await act("spin", { id, box, seed }, "spin");
    if (!ok) { setPhase("idle"); return; }
    ready.current = true; later(land, SPIN);
  };

  if (waiting && phase === "idle") return <Won key={waiting.turns} spun={waiting} busy={pending === "claim"} onClose={onClose} onAgain={() => spin(true)}
    onClaim={async () => { const out = await act("claimSpin", { id: waiting.id }, "claim"); if (!out) return; const m = cat.carModel(waiting.model); toast({ tone: "reward", title: t(`${m.name} jadi milikmu`, `${m.name} is yours`), detail: out.stored ? t("Garasimu penuh, jadi mobilnya ada di gudang.", "Your garage is full, so it is in storage.") : t("Mobilnya sudah diparkir di garasimu.", "It is parked in your garage.") }); }} />;

  const b = spinBox(pick), [light, mid, dark] = metals[pick], busy = phase !== "idle", locked = state.level < b.level, short = state[b.currency] < b.price, model = phase === "won" || phase === "land" ? waiting?.model : null;
  const cars = Object.entries(b.cars).sort((x, y) => y[1] - x[1]), full = reel.length ? reel : cars.map(([id]) => id);
  const tile = (x: SpinBox) => { const [l, m, d] = metals[x.id], shut = state.level < x.level; return (
    <label key={x.id} className="relative flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border-3 border-line bg-surface p-1 text-center font-bold has-checked:border-accent has-checked:bg-accent-soft has-disabled:cursor-default has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent short:min-h-11">
      <input type="radio" name="spin-box" className="sr-only top-2 left-2" checked={pick === x.id} disabled={busy} onChange={() => setPick(x.id)} />
      <span className="flex items-center gap-1 text-sm sm:gap-1.5 sm:text-base"><span aria-hidden className="size-3.5 rounded-sm border-2" style={{ background: `linear-gradient(135deg, ${l}, ${m} 55%, ${d})`, borderColor: d }} />{t(...x.name)}</span>
      {shut ? <span className="flex items-center gap-1 text-sm text-muted"><Lock aria-hidden className="size-3.5" />Level {x.level}</span> : <Price amount={x.price} currency={x.currency} className="text-sm" />}</label>); };

  const machine = (
    <div className="mx-auto w-full max-w-96 select-none [--drum:8.500rem] short:max-w-80 short:[--drum:4.750rem]">
      <div className="gloss-blue relative rounded-t-lg border-4 border-b-0 border-hud px-3 pt-2 pb-4 short:pt-1 short:pb-2">
        <Bolt className="top-2 left-2" /><Bolt className="top-2 right-2" /><Bolt className="bottom-2 left-2" /><Bolt className="right-2 bottom-2" />
        <h3 className="wide lettering text-center text-lg whitespace-nowrap text-on-hud short:text-base short:leading-5">Mystery Box <span style={{ color: light }}>{t(...b.name)}</span></h3>
        <div className="mt-1.5 flex items-center justify-center gap-2"><Arrow on={phase === "spin"} />
          <div className="w-[min(12.500rem,56%)] shrink-0 rounded-md p-2 shadow-[0_3px_0_rgb(8_38_74/.5)] short:p-1.5" style={{ background: `linear-gradient(135deg, ${light}, ${mid} 45%, ${dark} 90%)` }}>
            <div aria-hidden className="relative h-(--drum) overflow-hidden rounded-sm bg-surface" data-testid="reel" data-phase={phase}>
              {phase === "spin" ? <div key="spin" className="anim-reel blur-[1.500px]" style={{ animationDuration: `${full.length * 95}ms` }}>{[...full, ...full].map((id, i) => <Slot key={i} model={id} />)}</div>
                : model ? <div key="land" className="anim-land" style={{ "--from": `calc(var(--drum) * -${PASS})`, animationDuration: `${LAND}ms` } as React.CSSProperties}>{[model, ...Array.from({ length: PASS }, (_, i) => full[i % full.length])].map((id, i) => <Slot key={i} model={id} />)}</div>
                : <span className="wide grid h-full place-items-center leading-none text-accent" style={{ fontSize: "calc(var(--drum) * .72)" }}>?</span>}
              <span className="absolute inset-0 bg-[linear-gradient(rgb(8_24_44/.75),rgb(8_24_44/.08)_26%,rgb(255_255_255/.3)_48%,rgb(8_24_44/.08)_74%,rgb(8_24_44/.75))]" /></div>
          </div><Arrow flip on={phase === "spin"} /></div>
      </div>
      <div className="relative -mx-1 rounded-b-lg border-4 border-hud bg-linear-to-b from-accent to-hud p-3 pt-2.5 short:p-1.5 short:[&_button]:h-9">
        <div className="flex justify-center gap-3"><Button className="min-w-0 flex-1" disabled={busy || locked || short} onClick={(e) => e.detail < 2 && spin(false) /* not the second half of the double click that claimed a car */}>{locked ? `Level ${b.level}` : short && !busy ? (b.currency === "coins" ? t("Koin kurang", "Not enough coins") : t("Gems kurang", "Not enough gems")) : <>{t("Mulai", "Start")} <Price amount={b.price} currency={b.currency} className={busy ? undefined : "text-on-cta"} /></>}</Button>
          <Button variant="danger" className="min-w-24" disabled={phase !== "spin"} onClick={land}>Stop</Button></div>
        <div className="mt-2.5 flex min-h-16 items-center gap-2 rounded-md border-2 border-hud-line bg-hud px-2 text-center text-on-hud short:mt-1.5 short:min-h-9"><Star className={clsx("size-9 shrink-0 short:size-7", phase === "won" && "anim-pop")} />
          <p role="status" className="wide min-w-0 grow leading-5">{phase === "won" && model ? <>{t("Kamu dapat!", "You won!")}<span className="block text-lg text-coins short:text-sm">{cat.carModel(model).year} {cat.carModel(model).name}</span></> : busy ? t("Berputar...", "Spinning...") : t("Tekan Mulai untuk memutar", "Press Start to spin")}</p>
          <Star className={clsx("size-9 shrink-0 short:size-7", phase === "won" && "anim-pop")} /></div>
      </div>
    </div>);

  const spinner = (
    <div className="grid gap-x-5 gap-y-3 md:grid-cols-2 md:grid-rows-[auto_1fr] short:grid-cols-2 short:grid-rows-[auto_1fr] short:gap-x-3 short:gap-y-2">
      <fieldset className="grid grid-cols-3 gap-2 short:col-start-2 short:row-start-1"><legend className="sr-only">{t("Pilih kotak", "Pick a box")}</legend>{spinBoxes.map(tile)}</fieldset><div className="md:col-start-1 md:row-start-2 short:row-span-2 short:row-start-1">{machine}</div>
      <section aria-labelledby="spin-odds" className="md:col-start-2 md:row-span-2 md:row-start-1 short:row-span-1 short:row-start-2"><h3 id="spin-odds" className="wide text-base">{t("Mobil di dalamnya dan peluangnya", "Cars inside and their chances")}</h3>
        <ul className="mt-1 grid grid-cols-3 gap-1.5 short:grid-cols-4">{cars.map(([id, chance]) => { const m = cat.carModel(id), mine = state.cars.some((c) => c.model === id); return (
          <li key={id} className={clsx("rounded-md border-2 p-1 text-center text-xs leading-3.5", mine ? "border-success bg-success-soft" : "border-line bg-surface")}><CarSprite model={id} paint={m.paint} className="w-full" /><span className="font-bold">{m.name.split(" ").slice(1).join(" ")}</span><span className="block text-sm font-bold text-accent tabular-nums">{chance}%</span><RarityBadge rarity={m.rarity} className="px-1! leading-4! [&_svg]:hidden" />{mine && <span className="sr-only">{t("sudah punya", "owned")}</span>}</li>); })}</ul>
        <p className="mt-2 text-sm text-muted">{t(`Mobil ditentukan saat kamu menekan Mulai, jadi waktu menekan Stop tidak mengubah hasilnya. Sudah dapat mobil? Ambil, atau putar lagi dengan ${b.again} gems. Mobil berbingkai hijau sudah kamu punya.`, `The car is drawn when you press Start, so the moment you press Stop changes nothing. Got a car? Take it, or spin again for ${b.again} ${b.again === 1 ? "gem" : "gems"}. You already own the cars with a green frame.`)}</p></section>
    </div>);
  return <GameWindow open onOpenChange={(o) => !o && onClose()} title="Mystery Box" tabs={[{ value: "cars", label: t("Mobil", "Cars"), content: spinner }, { value: "things", label: `${t("Kotak kejutan", "Surprise box")}${free ? " (1)" : ""}`, content: <SurpriseBox /> }]} />;
}

/** The car that was won, driving out of a stage in its own color. Take it, or give it back for another spin. */
function Won({ spun, busy, onClose, onClaim, onAgain }: { spun: { box: SpinBoxId; model: string }; busy: boolean; onClose: () => void; onClaim: () => void; onAgain: () => void }) {
  const { state } = useGame(), { t } = useLang(), m = cat.carModel(spun.model), b = spinBox(spun.box), own = state.cars.filter((c) => c.model === m.id).length, short = state.credits < b.again, paint = m.paint;
  useWindowKeys(true, (o) => !o && onClose());
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade fixed inset-0 z-40 bg-hud/55" />
        <Dialog.Content aria-describedby="won-text" className="anim-rise fixed inset-0 z-50 m-auto h-fit w-[min(40rem,calc(100vw-1.500rem))] rounded-lg border-4 border-surface bg-hud p-2.5 pb-9 shadow-pop md:p-4 md:pb-11 short:max-w-130 short:p-2 short:pb-8">
          <span aria-hidden className="gloss-blue absolute inset-0 rounded-[18px]" />
          <Dialog.Title className="wide lettering relative mb-2 pr-9 text-right text-lg whitespace-nowrap text-on-hud md:pr-12 md:text-3xl short:mb-1 short:text-xl">Mystery Box {t(...b.name)}</Dialog.Title>
          <div data-testid="stage" data-paint={paint} className="relative h-60 rounded-md border-2 border-surface/60 md:h-76 short:h-46" style={{ background: `linear-gradient(105deg, transparent 30%, rgb(255 255 255 / .28) 42%, transparent 43%), linear-gradient(color-mix(in srgb, ${paint}, black 45%), ${paint} 42%, color-mix(in srgb, ${paint}, white 38%) 62%, color-mix(in srgb, ${paint}, black 30%))` }}>
            <p className="wide absolute inset-x-2 top-2.5 flex items-center justify-end gap-2 md:top-4 md:right-5 short:top-1.5"><Star className="anim-pop size-10 shrink-0 md:size-14 short:size-8" /><span className="outlined text-lg leading-5 md:text-2xl">{m.year} {m.name}</span></p>
            <RarityBadge rarity={m.rarity} className="absolute top-2 left-2 md:top-3 md:left-3 md:text-sm!" />
            <div id="won-text" className="absolute top-[3.750rem] right-2 bottom-5 left-[34%] flex flex-col justify-center gap-1 rounded-md border-2 border-accent bg-surface py-1.5 pr-2 pl-[25%] text-sm leading-4.5 md:top-24 md:right-5 md:bottom-12 md:pl-[30%] md:text-lg md:leading-6 short:top-12 short:bottom-7 short:text-sm short:leading-4.5">
              <p className="font-semibold text-accent">{t("Ambil, atau putar lagi untuk yang lebih bagus!", "Take it, or spin again for something better!")}</p>
              <p className="flex flex-wrap items-center gap-x-1.5 text-muted md:text-base">{t("Nilai", "Worth")} <Price amount={m.price} currency="coins" /></p>
              <p className={clsx("font-bold", own ? "text-muted" : "text-success")}>{own ? t(`Sudah punya ${own}`, `You own ${own}`) : t("Model baru!", "A new model!")}</p></div>
            <CarSprite model={m.id} paint={paint} label={m.name} className="absolute! bottom-0 -left-[6%] w-[62%]! drop-shadow-[0_6px_5px_rgb(0_0_0/.45)] md:-bottom-3 md:-left-[9%] md:w-[64%]! short:-left-[4%] short:w-[50%]!" />
          </div>
          <div className="absolute inset-x-2 -bottom-5 flex justify-center gap-3"><Button size="lg" className="rounded-pill max-sm:px-4!" loading={busy} onClick={onClaim}>{t("Ambil mobil", "Claim car")}</Button>
            <Button size="lg" variant="secondary" className="rounded-pill max-sm:px-4!" disabled={short} onClick={onAgain}><Price amount={b.again} currency="credits" />{short ? t("Gems kurang", "Not enough gems") : t("Putar lagi", "Spin again")}</Button></div>
          <Dialog.Close aria-label={t("Tutup", "Close")} className="gloss-red on-hud absolute -top-2 -right-2 grid size-12 place-items-center rounded-pill text-on-danger hover:brightness-90"><X aria-hidden className="size-6" strokeWidth={3.500} /></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
