"use client";
import clsx from "clsx";
import { Plus, Zap } from "lucide-react";
import { kinds } from "./currency";
import { formatAmount } from "./format";
import { useLang } from "@/game/i18n";
import { grouped } from "@/game/screen";

type Props = {
  kind: keyof typeof kinds;
  value: number;
  /** Shows a meter. Used for XP to the next level and for fuel. */
  max?: number;
  /** The amount just earned. Give the component a new key to replay the pop. */
  gain?: number;
  /** The part of it that was for collecting quickly. */
  quick?: number;
  low?: boolean;
  /** Says something else than full or low. */
  note?: string;
  /** What a screen reader says it counts. */
  name?: string;
  /** Makes the counter a button that opens more about it. */
  onPress?: () => void;
};

export function HudCounter({ kind, value, max, gain, quick, low, note, name, onPress }: Props) {
  const { Icon, label, hud } = kinds[kind];
  const { lang, t } = useLang();
  const Shell = onPress ? "button" : "div";
  const full = max !== undefined && value >= max;
  return (
    <Shell {...(onPress && { type: "button", onClick: onPress })} className={clsx(onPress && "pointer-events-auto text-left hover:brightness-110", "on-hud gloss-blue relative flex h-11 short:h-9 items-center gap-1.5 short:gap-1 rounded-pill border-2 border-surface pr-3.5 short:pr-2.5 pl-1.5 short:pl-1 text-on-hud shadow-pop")}>
      <Icon className={clsx("size-8 short:size-7 shrink-0", gain && "anim-pop")} />
      <div className="min-w-0 grow">
        <p className="lettering text-base short:text-sm short:leading-4 leading-5 font-bold whitespace-nowrap">
          <span className="sr-only">{name ?? t(label[0], label[1])}: </span>{formatAmount(value, lang)}
          {max !== undefined && <span className="font-normal text-on-hud-muted"><span aria-hidden>/</span><span className="sr-only"> {t("dari", "of")} </span>{formatAmount(max, lang)}</span>}
          {(low || full || note) && <span className={clsx("ml-1 text-xs", low ? "text-light-early" : "text-on-hud-muted")}>{note ?? (low ? t("Tipis", "Low") : t("Penuh", "Full"))}</span>}
        </p>
        {max !== undefined && (
          <div aria-hidden className={clsx("h-2 border border-hud overflow-hidden rounded-pill bg-light-off", grouped ? "min-w-12 short:min-w-18" : "min-w-18")}>
            <div className={clsx("h-full rounded-pill bg-current", hud)} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
          </div>
        )}
      </div>
      {onPress && <Plus aria-hidden className="-mr-1.5 size-5 rounded-pill bg-tile-valid p-0.5" strokeWidth={4} />}
      {gain ? <span className={clsx("anim-rise pointer-events-none absolute top-full right-1 mt-1 rounded-pill border-2 border-surface bg-hud px-2 text-sm font-semibold", hud)}>+{formatAmount(gain, lang)}{quick ? <span className="flex items-center gap-0.5 whitespace-nowrap text-on-hud"><Zap aria-hidden className="size-3.5 fill-current" />{t(`Cepat +${formatAmount(quick, lang)}`, `Quick +${formatAmount(quick, lang)}`)}</span> : null}</span> : null}
    </Shell>
  );
}
