"use client";
import clsx from "clsx";
import { CircleDollarSign, Fuel, Gem, Star } from "lucide-react";
import { formatAmount } from "./format";
import { useLang } from "@/game/i18n";

export const kinds = {
  coins: { label: ["Koin", "Coins"], Icon: CircleDollarSign, hud: "text-coins" },
  credits: { label: ["Kredit", "Credits"], Icon: Gem, hud: "text-credits" },
  xp: { label: ["XP", "XP"], Icon: Star, hud: "text-xp" },
  fuel: { label: ["Bensin", "Fuel"], Icon: Fuel, hud: "text-fuel" },
};
export type Currency = "coins" | "credits";

/** A price on a light surface. Icon shape and spoken label differ, so color is never the only cue. */
export function Price({ amount, currency, className }: { amount: number; currency: Currency; className?: string }) {
  const { Icon, label } = kinds[currency], { lang, t } = useLang();
  return (
    <span className={clsx("inline-flex items-center gap-1 font-semibold", currency === "coins" ? "text-coins-ink" : "text-credits-ink", className)}>
      <Icon aria-hidden className="size-4" strokeWidth={2.5} />
      {formatAmount(amount, lang)}<span className="sr-only"> {t(label[0], label[1]).toLowerCase()}</span>
    </span>
  );
}
