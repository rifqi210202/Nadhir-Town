"use client";
import clsx from "clsx";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { CarSprite } from "@/components/ui/car-sprite";
import { Price } from "@/components/ui/currency";
import { GameWindow } from "@/components/ui/game-window";
import { RarityBadge } from "@/components/ui/rarity-badge";
import { newSeed } from "@/game/api";
import * as cat from "@/game/catalog";
import { gacha, gachaGroups, type Pay } from "@/game/gacha";
import { uid, useLang } from "@/game/i18n";
import { cheer, enterRace, leaveRace, play, revs } from "@/game/sound";
import { useGame } from "@/game/store";

const RUN = 3200, OUT = 1500, ids = Object.keys(gacha.cars);
/** The light around a car of each category. */
const glow: Record<cat.Rarity, string> = { common: "#c9d6e2", uncommon: "#7fe06a", rare: "#58b7ff", epic: "#b48cff", legendary: "#ffd23f" };
// The pack drives towards you: one place ahead and one lane over, in hundredths of the width of the stage. They follow the angle of the `show` picture. CLOSE is how much bigger the car gets when it is in front.
const AHEAD = [25.8, 7.4], OVER = [17.5, -5.1], WIDTH = 25, CLOSE = 2.35;
/** Eight places in three lanes. The car you get starts in the back row, the last one here. */
const places = [[1.1, 1], [1.35, 0], [0.95, -1], [0.1, 1], [0.35, 0], [-0.05, -1], [-0.95, 1], [-0.9, -1], [-0.7, 0]] as const;
type Pull = { id: string; model: string; had: number; stored: boolean };
/** idle: the pack cruises by. run: it races and nobody knows which car it will be. out: that car drives forward. won: it is yours. */
type Phase = "idle" | "run" | "out" | "won";
const shuffled = () => [...ids].sort(() => Math.random() - 0.5);

function Stage({ pack, model, phase }: { pack: string[]; model: string | null; phase: Phase }) {
  const { t } = useLang(), front = phase === "out" || phase === "won", m = model ? cat.carModel(model) : null, cars = [...pack.filter((x) => x !== model).slice(0, model ? 8 : 9), ...(model ? [model] : [])];
  return (
    <div data-testid="gacha-stage" data-phase={phase} className="gacha-stage @container relative aspect-[16/9] w-full overflow-hidden rounded-md border-4 border-hud select-none" style={{ "--glow": m && front ? glow[m.rarity] : "#58b7ff" } as CSSProperties}>
      <svg aria-hidden viewBox="0 0 160 40" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-[46%] w-full"><path d="M0 40V20h9v-6h8v9h7V9h10v14h6V13h9V5h5v8h6v12h8V11h11v9h7V7h9v13h8v-8h9V4h6v13h8v7h7V12h10v10h7v-6h10v24Z" fill="#0b1f42" /><path d="M12 17h2m-2 4h2M27 12h2m2 0h2m-6 5h2m2 5h2M52 9h2m-2 7h2m-5 6h2M72 14h2m3 0h2m-5 6h2M89 10h2m2 6h2M107 8h2m-2 6h2m2 7h2M131 15h2m2 5h2M150 19h2" stroke="#ffd98a" strokeWidth="1.200" /></svg>
      <div aria-hidden className={clsx("gacha-road", phase === "run" || phase === "out" ? "is-fast" : "")} />
      <div aria-hidden className={clsx("gacha-rays", phase === "won" && "is-on")} />
      <div aria-hidden key={model ? "pull" : "idle"} className={clsx("absolute inset-0", phase === "run" && "gacha-enter")}>
        {cars.map((id, i) => { const [s, l] = places[model && i === cars.length - 1 ? 8 : i], mine = !!model && i === cars.length - 1, x = 50 + s * AHEAD[0] + l * OVER[0], y = 26 + s * AHEAD[1] + l * OVER[1], away = front && !mine, k = mine ? CLOSE : 1, to = mine && front ? [52, 31, 1] : away ? [x - 150, y - 43, 1] : [x, y, 1 / k];   // drawn at its biggest size, so it is sharp up close
          return (
            <div key={id} data-mine={mine || undefined} className="gacha-car" style={{ "--k": k, width: `${WIDTH * k}cqw`, zIndex: mine && front ? 40 : Math.round(20 + y / 3), transform: `translate(calc(${to[0]}cqw - 50%), calc(${to[1]}cqw - 50%)) scale(${to[2]})`, transitionDelay: away ? `${(i % 3) * 90}ms` : undefined } as CSSProperties}>
              <div className={clsx("gacha-sway", phase === "run" && "is-fast", phase === "won" && "is-still")} style={{ animationDelay: `${-i * 0.37}s`, "--reach": `${(1.6 + (i % 4) * 0.9) * k}cqw` } as CSSProperties}>
                <CarSprite model={id} paint={cat.carModel(id).paint} className={clsx("gacha-body", mine && front && "is-lit")} />{(!front || !mine) && <i className="gacha-beam" />}</div>
            </div>); })}
      </div>
      {phase === "idle" && <span aria-hidden className="wide outlined absolute inset-0 z-45 grid place-items-center text-[17cqw] leading-none text-coins">?</span>}
      {phase === "out" && <span aria-hidden className="gacha-flash" />}
      {phase === "won" && m && <div className="anim-rise absolute inset-x-2 top-2 z-50 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5"><RarityBadge rarity={m.rarity} className="sm:text-sm!" /><span className="outlined text-center text-[length:min(1.5rem,5.4cqw)] leading-[1.15]">{m.year} {m.name}</span></div>}
      <p className="sr-only" role="status">{phase === "run" ? t("Mobil-mobil sedang melaju", "The cars are racing") : phase === "won" && m ? t(`Kamu dapat ${m.name}`, `You got the ${m.name}`) : ""}</p>
    </div>);
}

/** The banner of the event: its name in our own lettering, and its best cars coming off the same night road. */
function Banner() {
  const { t } = useLang(), cars = [["nissan-skyline-r34", 34, 36, 0], ["chevrolet-chevelle-1970", 69, 36, 0], ["dodge-charger-1970", 49, 46, 8]] as const;
  return (
    <div data-testid="gacha-banner" className="gacha-banner @container relative overflow-hidden rounded-md border-4 border-hud md:col-span-2 short:col-span-1 short:col-start-2 short:row-start-1">
      <div aria-hidden className="gacha-banner-road" />
      <div aria-hidden className="absolute inset-y-0 right-0 w-[62%]">{cars.map(([id, left, width, low]) => <CarSprite key={id} model={id} paint={cat.carModel(id).paint} className="absolute! top-1/2 -translate-1/2 drop-shadow-[0_3px_6px_rgb(0_0_0/.6)]" style={{ left: `${left}%`, width: `min(${width}cqw, ${width * 5.2}px)`, marginTop: `${low}px` }} />)}</div>
      <div className="relative flex h-full flex-col justify-center gap-1 pl-[4cqw]"><p className="gacha-title wide">{gacha.name[0].split(" & ").map((w, i) => <span key={w} className="block">{w}{!i && <span className="text-[.7em]"> &amp;</span>}{" "}</span>)}</p><p className="w-fit rounded-pill bg-danger px-2 text-xs leading-5 font-bold text-on-danger sm:text-sm">Gacha · {t(...gacha.edition)}</p></div>
    </div>);
}

/** S52. The gacha: a pack of shadows on a night road, and one of them drives forward and is yours. The rules draw the car when you pay, so skipping the show changes nothing. */
export function GachaWindow({ onClose, onLook }: { onClose: () => void; /** Opens the collection at this car. */ onLook: (car: string) => void }) {
  const { state, act } = useGame(), { t, lang } = useLang(), [pay, setPay] = useState<Pay>("coins"), [phase, setPhase] = useState<Phase>("idle"), [pull, setPull] = useState<Pull | null>(null), [pack, setPack] = useState(ids);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]), frame = useRef(0), waiting = useRef(false), stop = () => { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(frame.current); };
  useEffect(() => () => { stop(); leaveRace(); }, []);
  const later = (f: () => void, ms: number) => { timers.current.push(setTimeout(f, matchMedia("(prefers-reduced-motion: reduce)").matches ? ms / 8 : ms)); };
  const percent = (v: number) => `${v.toLocaleString(lang === "id" ? "id-ID" : "en-US")}%`;

  /** The chosen car leaves the pack. */
  const forward = () => { stop(); setPhase("out"); play("shift"); cheer(); later(() => { setPhase("won"); leaveRace(); play("prize"); }, OUT); };
  const start = async () => {
    if (waiting.current) return; waiting.current = true; const id = uid(), out = await act("gacha", { id, pay, seed: newSeed() }, "gacha"); waiting.current = false; if (!out?.gacha) return;
    const others = shuffled(); stop(); setPack(others); setPull({ id, ...out.gacha }); setPhase("run"); enterRace({ model: out.gacha.model, engine: 0 }, { model: others[0], engine: 0 });
    // Both engines climb through the gears while the pack races.
    const from = performance.now(), turn = (at: number) => { const s = (at - from) / 1000, rev = (k: number) => 0.45 + 0.5 * ((s * k) % 1); revs([rev(0.8), 1, 0.3], [rev(0.65), 1, 0.4]); frame.current = requestAnimationFrame(turn); };
    frame.current = requestAnimationFrame(turn); later(forward, RUN);
  };

  const busy = phase === "run" || phase === "out", price = gacha.price[pay], short = state[pay] < price, won = phase === "won" && pull ? cat.carModel(pull.model) : null;
  return (
    <GameWindow open onOpenChange={(o) => !o && onClose()} title={`Gacha ${t(...gacha.name)}`} size="xl">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.350fr)_minmax(0,1fr)] short:grid-cols-[minmax(0,1.200fr)_minmax(0,1fr)] short:gap-3"><Banner />
        <div className="mx-auto w-full md:sticky md:top-0 md:self-start short:sticky short:top-0 short:col-start-1 short:row-span-2 short:row-start-1 short:min-w-0 short:self-start">
          <div className="mx-auto md:max-w-[max(18rem,calc((100dvh-37rem)*1.780))] short:max-w-[calc((100dvh-13.500rem)*1.780)]"><Stage pack={pack} model={pull && phase !== "idle" ? pull.model : null} phase={phase} /></div>
          <div className="mt-2 flex min-h-11 items-center justify-center gap-3 text-center short:mt-1.5 short:min-h-10">
            {won && pull ? <><p className={clsx("font-bold", pull.had ? "text-muted" : "text-success")}>{pull.had ? t(`Mobil kembar! Sekarang kamu punya ${pull.had + 1}.`, `A twin! You now have ${pull.had + 1}.`) : t("Model baru untuk koleksimu!", "A new model for your collection!")}{pull.stored && <span className="block text-sm font-normal text-muted">{t("Garasimu penuh, jadi mobilnya ada di gudang.", "Your garage is full, so it is in storage.")}</span>}</p><Button size="sm" variant="secondary" onClick={() => onLook(pull.id)}>{t("Lihat mobilnya", "Look at it")}</Button></>
              : busy ? <Button size="sm" variant="secondary" disabled={phase !== "run"} onClick={forward}>{t("Lewati", "Skip")}</Button> : <p className="text-muted">{t("Satu dari bayangan ini akan jadi mobilmu.", "One of these shadows will be your car.")}</p>}</div>
          <fieldset className="mt-1 grid grid-cols-2 gap-2"><legend className="sr-only">{t("Bayar pakai apa?", "Pay with what?")}</legend>{(["coins", "credits"] as const).map((c) => (
            <label key={c} className="relative flex min-h-13 cursor-pointer flex-col items-center justify-center rounded-md border-3 border-line bg-surface p-1 font-bold has-checked:border-accent has-checked:bg-accent-soft has-disabled:cursor-default has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-accent short:min-h-10 short:flex-row short:gap-2">
              <input type="radio" name="gacha-pay" className="sr-only top-2 left-2" checked={pay === c} disabled={busy} onChange={() => setPay(c)} /><span className="text-sm">{c === "coins" ? t("Pakai koin", "With coins") : t("Pakai gems", "With gems")}</span><Price amount={gacha.price[c]} currency={c} /></label>))}</fieldset>
          <Button size="lg" className="mt-2 w-full short:h-10" disabled={busy || short} onClick={start}>{short && !busy ? (pay === "coins" ? t("Koin kurang", "Not enough coins") : t("Gems kurang", "Not enough gems")) : <>{won ? t("Tarik lagi", "Pull again") : t("Tarik", "Pull")} <Price amount={price} currency={pay} className={busy ? undefined : "text-on-cta"} /></>}</Button>
        </div>
        <section aria-labelledby="gacha-odds" className="min-w-0 short:col-start-2"><h3 id="gacha-odds" className="wide text-base">{t("Isi dan peluangnya", "Cars and chances")}</h3>
          <p className="mb-2 text-sm text-muted">{t("Koin atau gems, isi dan peluangnya sama. Makin langka makin kecil peluangnya, dan mobil yang sama bisa keluar lagi.", "Coins or gems, the cars and chances are the same. The rarer the car the smaller its chance, and the same car can come out again.")}</p>
          <ul className="grid gap-2">{gachaGroups.map((g) => (
            <li key={g.rarity} data-testid={`odds-${g.rarity}`} className="rounded-md border-2 border-line bg-surface-sunken p-1.5"><div className="flex items-center justify-between gap-2"><RarityBadge rarity={g.rarity} /><b className="text-accent tabular-nums">{percent(g.chance)}</b></div>
              <ul className={clsx("mt-1 grid gap-1.5", g.cars.length > 2 ? "grid-cols-3" : "grid-cols-2")}>{g.cars.map(({ model, chance }) => { const m = cat.carModel(model), n = state.cars.filter((c) => c.model === model && !(busy && c.id === pull?.id)).length; return (   // not before the show is over
                <li key={model} className={clsx("relative min-w-0 rounded-sm border-2 p-0.5 text-center text-xs leading-3.5", n ? "border-success bg-success-soft" : "border-line bg-surface")}><CarSprite model={model} paint={m.paint} small className="mx-auto max-w-24" /><span className="block font-bold">{m.name}</span><span className="block text-sm font-bold text-accent tabular-nums">{percent(chance)}</span>{n > 0 && <span className="absolute top-0.5 right-0.5 rounded-pill bg-success px-1.5 font-bold text-on-success"><span className="sr-only">{t("punya", "owned")} </span>x{n}</span>}</li>); })}</ul></li>))}</ul>
          <p className="mt-2 text-xs text-muted">{t("Terinspirasi dari mobil-mobil di film Fast & Furious (2009). Ini bukan produk resmi film itu.", "Inspired by the cars in the film Fast & Furious (2009). This is not an official product of that film.")}</p></section>
      </div>
    </GameWindow>);
}
