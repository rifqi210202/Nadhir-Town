import clsx from "clsx";
import { Coins, Plus, Trash2, Wrench } from "lucide-react";
import { formatTime } from "./format";

export type BayState =
  | { status: "idle" }
  | { status: "working"; job: string; secondsLeft: number; duration: number }
  | { status: "ready"; job: string }
  | { status: "spoiled"; job: string };

/** The real button that floats over a work bay on the canvas. The canvas itself is not focusable. */
export function BayMarker({ bay, state, onPress }: { bay: string; state: BayState; onPress?: () => void }) {
  const view = {
    idle: { Icon: Plus, text: "Start a job", look: "bg-surface text-ink border-line-input" },
    working: { Icon: Wrench, text: "", look: "bg-hud text-on-hud border-hud" },
    ready: { Icon: Coins, text: "Collect", look: "bg-coins text-hud border-hud" },
    spoiled: { Icon: Trash2, text: "Clear", look: "bg-surface text-danger border-danger" },
  }[state.status];
  const time = state.status === "working" ? formatTime(state.secondsLeft) : "";
  const label = {
    idle: `${bay}: start a job`,
    working: `${bay}: ${"job" in state ? state.job : ""}, ${time} left`,
    ready: `${bay}: collect ${"job" in state ? state.job : ""}`,
    spoiled: `${bay}: ${"job" in state ? state.job : ""} spoiled, clear it`,
  }[state.status];
  return (
    <button type="button" aria-label={label} onClick={onPress}
      className={clsx("relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-md border-2 px-3 text-sm font-semibold shadow-card transition active:translate-y-px", view.look, state.status === "working" && "on-hud")}>
      <view.Icon aria-hidden className={clsx("size-4", state.status === "ready" && "anim-pop")} strokeWidth={2.5} />
      <span aria-hidden>{time || view.text}</span>
      {state.status === "working" && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-light-off">
          <span className="block h-full bg-xp" style={{ width: `${100 - (state.secondsLeft / state.duration) * 100}%` }} />
        </span>
      )}
    </button>
  );
}
