"use client";
import clsx from "clsx";
import * as cat from "@/game/catalog";
import type { Outcome } from "@/game/engine";
import { useLang } from "@/game/i18n";
import { useGame } from "@/game/store";

/** What the race did for your level. Every race pays XP, a win about four times as much. */
export function XpGain({ out, won }: { out: Outcome; won: boolean }) {
  const { state } = useGame(), { t } = useLang(), xp = out.reward?.xp; if (!xp) return null;
  const top = state.level >= cat.MAX_LEVEL, from = cat.xpFor(state.level), need = cat.xpFor(state.level + 1) - from, have = Math.max(0, state.xp - from), up = out.reward!.levels.length > 0;
  return (
    <section aria-label="XP" className="mt-3 rounded-md bg-accent-soft p-3">
      <div className="flex items-center gap-3"><p className={clsx("wide anim-pop rounded-pill px-3 leading-8 whitespace-nowrap", won ? "gloss-cta text-lg text-on-cta" : "bg-hud text-base text-on-hud")}>+{xp} XP</p>
        <p className="text-sm leading-4.5 font-semibold">{up ? t(`Kamu naik ke level ${state.level}!`, `You reached level ${state.level}!`) : won ? t("Pengalaman besar untuk kemenanganmu.", "A big step up for the win.") : t("Kalah pun tetap belajar. Menang memberi sekitar empat kali lipat.", "You learn from losing too. A win gives about four times as much.")}</p></div>
      {!top && <><div aria-hidden className="mt-2 h-3.5 overflow-hidden rounded-pill border-2 border-hud bg-hud"><div className="h-full rounded-pill bg-xp" style={{ width: `${(100 * have) / need}%` }} /></div>
        <p className="mt-1 flex justify-between text-sm"><span className="font-bold">Level {state.level}</span><span>{t(`${need - have} XP lagi ke level ${state.level + 1}`, `${need - have} XP to level ${state.level + 1}`)}</span></p></>}
    </section>
  );
}
