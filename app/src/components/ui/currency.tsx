import clsx from "clsx";
import { CircleDollarSign, Fuel, Gem, Star } from "lucide-react";
import { formatAmount } from "./format";

export const kinds = {
  coins: { label: "Coins", Icon: CircleDollarSign, hud: "text-coins" },
  credits: { label: "Credits", Icon: Gem, hud: "text-credits" },
  xp: { label: "XP", Icon: Star, hud: "text-xp" },
  fuel: { label: "Fuel", Icon: Fuel, hud: "text-fuel" },
};
export type Currency = "coins" | "credits";

/** A price on a light surface. Icon shape and spoken label differ, so color is never the only cue. */
export function Price({ amount, currency, className }: { amount: number; currency: Currency; className?: string }) {
  const { Icon, label } = kinds[currency];
  return (
    <span className={clsx("inline-flex items-center gap-1 font-semibold", currency === "coins" ? "text-coins-ink" : "text-credits-ink", className)}>
      <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      {formatAmount(amount)}<span className="sr-only"> {label.toLowerCase()}</span>
    </span>
  );
}
