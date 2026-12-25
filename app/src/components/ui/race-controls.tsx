"use client";
import clsx from "clsx";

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

const copy: Record<RacePhase, string> = { wait: "Wait for green", go: "Go", shift: "Shift", early: "Too early", done: "Finished" };

export function RaceControls({ phase, gear, rpm, shiftAt, call, onAction }: Props) {
  const green = phase === "go" || phase === "shift";
  const stopped = phase === "early" || phase === "done";
  return (
    <div className="on-hud space-y-3 rounded-lg bg-hud p-4 text-on-hud">
      <div className="flex items-center justify-between gap-4">
        <div aria-hidden className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className={clsx("size-6 rounded-pill border-2 border-hud-line",
              i < 2 ? (phase === "wait" ? "bg-light-wait" : "bg-light-off") : green ? "bg-light-go" : "bg-light-off")} />
          ))}
        </div>
        <p role="status" className={clsx("text-sm font-semibold", call === "Too early" || call === "Late" ? "text-light-early" : "text-light-go")}>{call}</p>
        <p className="text-sm text-on-hud-muted">Gear <span className="text-lg text-on-hud">{gear}</span></p>
      </div>
      <div aria-hidden className="relative h-6 overflow-hidden rounded-sm bg-hud-raised">
        <div className="absolute inset-y-0 left-0 bg-on-hud-muted" style={{ width: `${rpm * 100}%` }} />
        <div className="absolute inset-y-0 w-1 bg-light-go shadow-[0_0_0_2px_var(--c-hud)]" style={{ left: `${shiftAt * 100}%` }} />
      </div>
      {/* Acts on press, not release: reaction time is the game. A click with detail 0 is a keyboard or screen reader. */}
      <button type="button" disabled={stopped}
        onPointerDown={onAction} onClick={(e) => e.detail === 0 && onAction?.()}
        className={clsx("h-16 w-full touch-manipulation select-none rounded-md text-lg transition active:translate-y-px disabled:bg-hud-raised disabled:text-on-hud-muted",
          green ? "bg-light-go text-hud" : "bg-hud-raised text-on-hud")}>
        {copy[phase]}
      </button>
    </div>
  );
}
