import clsx from "clsx";
import { kinds } from "./currency";
import { formatAmount } from "./format";

type Props = {
  kind: keyof typeof kinds;
  value: number;
  /** Shows a meter. Used for XP to the next level and for fuel. */
  max?: number;
  /** The amount just earned. Give the component a new key to replay the pop. */
  gain?: number;
  low?: boolean;
};

export function HudCounter({ kind, value, max, gain, low }: Props) {
  const { Icon, label, hud } = kinds[kind];
  const full = max !== undefined && value >= max;
  return (
    <div className="on-hud relative flex h-11 items-center gap-2 rounded-md bg-hud px-3 text-on-hud">
      <Icon aria-hidden className={clsx("size-5 shrink-0", hud, gain && "anim-pop")} strokeWidth={2.25} />
      <div>
        <p className="text-sm font-semibold whitespace-nowrap">
          <span className="sr-only">{label}: </span>{formatAmount(value)}
          {max !== undefined && <span className="font-normal text-on-hud-muted"><span aria-hidden>/</span><span className="sr-only"> of </span>{formatAmount(max)}</span>}
          {(low || full) && <span className={clsx("ml-1 text-xs", low ? "text-light-early" : "text-on-hud-muted")}>{low ? "Low" : "Full"}</span>}
        </p>
        {max !== undefined && (
          <div aria-hidden className="mt-0.5 h-1 min-w-16 overflow-hidden rounded-pill bg-light-off">
            <div className={clsx("h-full rounded-pill bg-current", hud)} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
          </div>
        )}
      </div>
      {gain ? <span className={clsx("anim-rise text-sm font-semibold", hud)}>+{formatAmount(gain)}</span> : null}
    </div>
  );
}
