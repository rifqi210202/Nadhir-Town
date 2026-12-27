"use client";
import clsx from "clsx";
import { useLang } from "@/game/i18n";
import { Speedometer } from "./speedometer";

export type RacePhase = "wait" | "go" | "hold" | "shift" | "early" | "done";
type Props = {
  phase: RacePhase;
  gear: 1 | 2 | 3 | 4;
  /** Engine speed and shift line, both 0 to 1. */
  rpm: number;
  shiftAt: number;
  /** Middle and half width of the zone where the tires bite, on the same bar. Only before and during the launch. */
  bite?: { at: number; half: number };
  /** Half width of the perfect zone around the shift line, when a race crew marks it. */
  perfect?: number;
  /** Both in km/h: right now, and what the car reaches at best. */
  speed: number;
  top: number;
  /** Result of the last input, spoken as well as shown. */
  call?: keyof typeof calls;
  onAction?: () => void;
  /** Only for a press without a release, like that of a screen reader. Real releases are heard on the window, also when the finger slid off the button. */
  onLift?: () => void;
};

const copy: Record<RacePhase, readonly [string, string]> = { wait: ["Tunggu hijau", "Wait for green"], go: ["Gas!", "Go"], hold: ["Tahan...", "Hold..."], shift: ["Oper gigi", "Shift"], early: ["Kecepatan", "Too early"], done: ["Selesai", "Finished"] };

export const calls = { Perfect: ["Sempurna", "Perfect"], Good: ["Bagus", "Good"], Late: ["Telat", "Late"], "Too early": ["Terlalu cepat", "Too early"], bite: ["Ban menggigit!", "The tires bite!"], safe: ["Start aman", "Safe start"], slip: ["Ban selip!", "Wheelspin!"] } as const;

export function RaceControls({ phase, gear, rpm, shiftAt, speed, top, bite, perfect, call, onAction, onLift }: Props) {
  const { t } = useLang();
  const green = phase === "go" || phase === "hold" || phase === "shift", aim = bite && phase !== "early" && phase !== "done";
  const over = bite && phase === "hold" ? (rpm > bite.at + bite.half ? "slip" : rpm >= bite.at - bite.half ? "bite" : null) : null;
  const stopped = phase === "early" || phase === "done";
  return (
    <div className="on-hud gloss-blue grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border-2 border-hud p-3 text-on-hud sm:gap-x-5 sm:gap-y-3 sm:p-4 short:min-h-0 short:grow short:grid-rows-[auto_auto_1fr] short:gap-2 short:p-2.5">
      <Speedometer speed={speed} top={top} className="w-26 sm:row-span-3 sm:w-42 short:row-span-1 short:w-22" />
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 sm:flex-nowrap sm:gap-x-4 short:flex-wrap short:gap-x-2">
        <div aria-hidden className="flex gap-2 short:gap-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className={clsx("size-8 rounded-pill border-3 sm:size-9 short:size-6 border-hud shadow-[inset_0_4px_0_rgb(255_255_255/.35)]",
              i < 2 ? (phase === "wait" ? "bg-light-wait" : "bg-light-off") : green ? "bg-light-go" : "bg-light-off")} />
          ))}
        </div>
        <p className="ml-auto text-sm text-on-hud-muted sm:order-last short:order-none short:ml-0">{t("Gigi", "Gear")} <span className="text-lg text-on-hud">{gear}</span></p>
        <p aria-hidden className="flex items-baseline gap-1 rounded-sm bg-hud px-2 py-1 short:px-1.5 short:py-0.5"><span className="wide inline-block w-[1.75em] text-right text-xl leading-none! tabular-nums short:text-lg">{Math.round(speed)}</span><span className="text-sm leading-none! font-semibold text-on-hud-muted">km/h</span></p>
        <p role="status" className={clsx("min-h-5 text-sm leading-5 font-semibold short:w-full", call === "Too early" || call === "Late" || call === "slip" ? "text-light-early" : "text-light-go")}>{call ? t(calls[call][0], calls[call][1]) : phase === "wait" && bite && <span className="text-xs whitespace-nowrap text-on-hud-muted sm:hidden">{t("Tahan, lepas di kotak hijau", "Hold, let go in the green box")}</span>}</p>
      </div>
      <div aria-hidden className="relative col-span-2 h-9 shrink-0 overflow-hidden rounded-sm border-2 border-surface bg-hud sm:col-span-1 short:col-span-2 short:h-8">
        <div className="absolute inset-y-0 left-0 bg-linear-to-r from-xp via-coins to-light-early" style={{ width: `${rpm * 100}%` }} />
        <div className={clsx("absolute inset-y-0 w-1.5 bg-surface shadow-[0_0_0_3px_var(--c-hud)]", aim && "opacity-45")} style={{ left: `${shiftAt * 100}%` }} />
        {aim && <div data-bite className="absolute inset-y-0 rounded-sm border-3 border-light-go bg-light-go/35 shadow-[0_0_0_2px_var(--c-hud)]" style={{ left: `${(bite.at - bite.half) * 100}%`, width: `${bite.half * 200}%` }} />}
        {perfect && phase === "shift" && <div data-perfect className="absolute inset-y-0 rounded-sm border-3 border-light-go" style={{ left: `${(shiftAt - perfect) * 100}%`, width: `${perfect * 200}%` }} />}
      </div>
      {/* Acts on press, not release: reaction time is the game. Keys act on press too. A click with detail 0 is a screen reader. */}
      <button type="button" disabled={stopped}
        onPointerDown={onAction} onContextMenu={(e) => e.preventDefault()} onClick={(e) => { if (e.detail === 0) { onAction?.(); onLift?.(); } }}
        onKeyDown={(e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) onAction?.(); }} onKeyUp={(e) => e.key === " " && e.preventDefault()}
        className={clsx("wide col-span-2 h-16 w-full touch-none [-webkit-touch-callout:none] sm:col-span-1 short:col-span-2 select-none rounded-md border-3 border-surface text-lg transition active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-full short:min-h-12",
          green && over !== "slip" ? "bg-light-go text-hud" : "bg-danger text-on-danger")}>
        {over === "bite" ? t("Lepas!", "Let go!") : over === "slip" ? t("Selip! Lepas!", "Wheelspin! Let go!") : t(copy[phase][0], copy[phase][1])}
      </button>
    </div>
  );
}
