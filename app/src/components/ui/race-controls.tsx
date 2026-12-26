"use client";
import clsx from "clsx";
import { useLang } from "@/game/i18n";

export type RacePhase = "wait" | "go" | "shift" | "early" | "done";
type Props = {
  phase: RacePhase;
  gear: 1 | 2 | 3 | 4;
  /** Engine speed and shift line, both 0 to 1. */
  rpm: number;
  shiftAt: number;
  /** Result of the last input, spoken as well as shown. */
  call?: "Perfect" | "Good" | "Late" | "Too early";
  onAction?: () => void;
};

const copy: Record<RacePhase, readonly [string, string]> = { wait: ["Tunggu hijau", "Wait for green"], go: ["Gas!", "Go"], shift: ["Oper gigi", "Shift"], early: ["Kecepatan", "Too early"], done: ["Selesai", "Finished"] };

export const calls = { Perfect: ["Sempurna", "Perfect"], Good: ["Bagus", "Good"], Late: ["Telat", "Late"], "Too early": ["Terlalu cepat", "Too early"] } as const;

export function RaceControls({ phase, gear, rpm, shiftAt, call, onAction }: Props) {
  const { t } = useLang();
  const green = phase === "go" || phase === "shift";
  const stopped = phase === "early" || phase === "done";
  return (
    <div className="on-hud gloss-blue space-y-3 rounded-lg border-2 border-hud p-4 text-on-hud short:flex short:min-h-0 short:grow short:flex-col short:gap-2 short:space-y-0 short:p-3">
      <div className="flex items-center justify-between gap-4">
        <div aria-hidden className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className={clsx("size-9 rounded-pill border-3 short:size-7 border-hud shadow-[inset_0_4px_0_rgb(255_255_255/.35)]",
              i < 2 ? (phase === "wait" ? "bg-light-wait" : "bg-light-off") : green ? "bg-light-go" : "bg-light-off")} />
          ))}
        </div>
        <p role="status" className={clsx("text-sm font-semibold", call === "Too early" || call === "Late" ? "text-light-early" : "text-light-go")}>{call && t(calls[call][0], calls[call][1])}</p>
        <p className="text-sm text-on-hud-muted">{t("Gigi", "Gear")} <span className="text-lg text-on-hud">{gear}</span></p>
      </div>
      <div aria-hidden className="relative h-9 shrink-0 overflow-hidden rounded-sm border-2 border-surface bg-hud">
        <div className="absolute inset-y-0 left-0 bg-linear-to-r from-xp via-coins to-light-early" style={{ width: `${rpm * 100}%` }} />
        <div className="absolute inset-y-0 w-1.5 bg-surface shadow-[0_0_0_3px_var(--c-hud)]" style={{ left: `${shiftAt * 100}%` }} />
      </div>
      {/* Acts on press, not release: reaction time is the game. Keys act on press too. A click with detail 0 is a screen reader. */}
      <button type="button" disabled={stopped}
        onPointerDown={onAction} onClick={(e) => e.detail === 0 && onAction?.()}
        onKeyDown={(e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) onAction?.(); }} onKeyUp={(e) => e.key === " " && e.preventDefault()}
        className={clsx("wide h-16 w-full touch-manipulation select-none rounded-md border-3 border-surface text-lg transition active:translate-y-0.5 disabled:bg-hud-raised disabled:text-on-hud-muted short:h-auto short:min-h-16 short:grow",
          green ? "bg-light-go text-hud" : "bg-danger text-on-danger")}>
        {t(copy[phase][0], copy[phase][1])}
      </button>
    </div>
  );
}
