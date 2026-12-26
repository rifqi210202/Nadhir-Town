"use client";
import clsx from "clsx";
import { useLang } from "@/game/i18n";
import { Speedometer } from "./speedometer";

export type RacePhase = "wait" | "go" | "shift" | "early" | "done";
type Props = {
  phase: RacePhase;
  gear: 1 | 2 | 3 | 4;
  /** Engine speed and shift line, both 0 to 1. */
  rpm: number;
  shiftAt: number;
  /** Both in km/h: right now, and what the car reaches at best. */
  speed: number;
  top: number;
  /** Result of the last input, spoken as well as shown. */
  call?: "Perfect" | "Good" | "Late" | "Too early";
  onAction?: () => void;
};

const copy: Record<RacePhase, readonly [string, string]> = { wait: ["Tunggu hijau", "Wait for green"], go: ["Gas!", "Go"], shift: ["Oper gigi", "Shift"], early: ["Kecepatan", "Too early"], done: ["Selesai", "Finished"] };

export const calls = { Perfect: ["Sempurna", "Perfect"], Good: ["Bagus", "Good"], Late: ["Telat", "Late"], "Too early": ["Terlalu cepat", "Too early"] } as const;

export function RaceControls({ phase, gear, rpm, shiftAt, speed, top, call, onAction }: Props) {
  const { t } = useLang();
  const green = phase === "go" || phase === "shift";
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
        <p role="status" className={clsx("min-h-5 text-sm leading-5 font-semibold short:w-full", call === "Too early" || call === "Late" ? "text-light-early" : "text-light-go")}>{call && t(calls[call][0], calls[call][1])}</p>
      </div>
      <div aria-hidden className="relative col-span-2 h-9 shrink-0 overflow-hidden rounded-sm border-2 border-surface bg-hud sm:col-span-1 short:col-span-2 short:h-8">
        <div className="absolute inset-y-0 left-0 bg-linear-to-r from-xp via-coins to-light-early" style={{ width: `${rpm * 100}%` }} />
        <div className="absolute inset-y-0 w-1.5 bg-surface shadow-[0_0_0_3px_var(--c-hud)]" style={{ left: `${shiftAt * 100}%` }} />
      </div>
      {/* Acts on press, not release: reaction time is the game. Keys act on press too. A click with detail 0 is a screen reader. */}
      <button type="button" disabled={stopped}
        onPointerDown={onAction} onClick={(e) => e.detail === 0 && onAction?.()}
        onKeyDown={(e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) onAction?.(); }} onKeyUp={(e) => e.key === " " && e.preventDefault()}
        className={clsx("wide col-span-2 h-16 w-full touch-manipulation sm:col-span-1 short:col-span-2 select-none rounded-md border-3 border-surface text-lg transition active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-full short:min-h-12",
          green ? "bg-light-go text-hud" : "bg-danger text-on-danger")}>
        {t(copy[phase][0], copy[phase][1])}
      </button>
    </div>
  );
}
