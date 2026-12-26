"use client";
import clsx from "clsx";
import { Plus, Trash2 } from "lucide-react";
import type { ElementType } from "react";
import { CoinIcon, WrenchIcon } from "./game-icons";
import { formatTime } from "./format";
import { useLang } from "@/game/i18n";

export type BayState =
  | { status: "idle" }
  | { status: "working"; job: string; secondsLeft: number; duration: number }
  | { status: "ready"; job: string }
  | { status: "spoiled"; job: string };

/** The real button that floats over a work bay on the canvas. The canvas itself is not focusable. */
export function BayMarker({ bay, state, icon, onPress }: { bay: string; state: BayState; /** Replaces the wrench while work is going on. */ icon?: ElementType; onPress?: () => void }) {
  const { lang, t } = useLang();
  const view = {
    idle: { Icon: Plus, text: t("Mulai kerja", "Start a job"), look: "gloss-cta text-on-cta" },
    working: { Icon: WrenchIcon, text: "", look: "gloss-blue text-on-hud border-surface" },
    ready: { Icon: CoinIcon, text: t("Ambil", "Collect"), look: "gloss-cta text-on-cta" },
    spoiled: { Icon: Trash2, text: t("Bersihkan", "Clear"), look: "bg-surface text-danger border-danger" },
  }[state.status];
  const Icon = (state.status === "working" && icon) || view.Icon;
  const time = state.status === "working" ? formatTime(state.secondsLeft, lang) : "";
  const label = {
    idle: `${bay}: ${t("mulai kerja", "start a job")}`,
    working: `${bay}: ${"job" in state ? state.job : ""}, ${t(`sisa ${time}`, `${time} left`)}`,
    ready: `${bay}: ${t("ambil bayaran", "collect")} ${"job" in state ? state.job : ""}`,
    spoiled: `${bay}: ${"job" in state ? state.job : ""} ${t("hangus, bersihkan", "spoiled, clear it")}`,
  }[state.status];
  return (
    <button type="button" aria-label={label} onClick={onPress}
      className={clsx("relative inline-flex h-11 items-center gap-1.5 overflow-hidden rounded-pill border-2 px-3.5 text-sm font-bold transition active:translate-y-px", view.look, state.status === "working" && "on-hud")}>
      <Icon aria-hidden className={clsx("size-6 shrink-0", state.status === "ready" && "anim-bob")} strokeWidth={3.5} />
      <span aria-hidden>{time || view.text}</span>
      {state.status === "working" && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-light-off">
          <span className="block h-full bg-xp" style={{ width: `${100 - (state.secondsLeft / state.duration) * 100}%` }} />
        </span>
      )}
    </button>
  );
}
