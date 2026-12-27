import clsx from "clsx";
import { useLang } from "@/game/i18n";
import { rarities, type Rarity } from "@/game/catalog";

const looks: Record<Rarity, string> = { common: "bg-muted text-surface", uncommon: "bg-success text-on-success", rare: "bg-accent text-on-accent", epic: "bg-credits-ink text-surface", legendary: "gloss-cta leading-4! text-on-cta" };
/** The colors of a category for a whole card: its edge, the light behind the car, and its stars. */
export const rarityCard: Record<Rarity, { edge: string; glow: string; ink: string; chip: string }> = {
  common: { edge: "border-muted", glow: "from-muted/40 to-muted/10", ink: "text-muted", chip: "has-checked:border-muted has-checked:bg-muted has-checked:text-surface" },
  uncommon: { edge: "border-success", glow: "from-success/45 to-success/10", ink: "text-success", chip: "has-checked:border-success has-checked:bg-success has-checked:text-on-success" },
  rare: { edge: "border-accent", glow: "from-sky to-accent/10", ink: "text-accent", chip: "has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent" },
  epic: { edge: "border-credits-ink", glow: "from-credits-ink/45 to-credits-ink/10", ink: "text-credits-ink", chip: "has-checked:border-credits-ink has-checked:bg-credits-ink has-checked:text-surface" },
  legendary: { edge: "border-cta", glow: "from-coins to-cta/20", ink: "text-cta", chip: "has-checked:border-cta has-checked:bg-cta has-checked:text-on-cta" },
};
/** One star for common up to five for legendary. Only for the eye: the word stands next to it. */
export function RarityStars({ rarity, className }: { rarity: Rarity; className?: string }) {
  const n = rarities.findIndex((r) => r.id === rarity) + 1;
  return <span aria-hidden data-stars={n} className={clsx("inline-flex gap-px", className)}>{rarities.map((r, i) => <span key={r.id} className={i < n ? undefined : "opacity-20"}><Star /></span>)}</span>;
}
/** How special a car is. The word is always there, so the color is only a help. */
export function RarityBadge({ rarity, className }: { rarity: Rarity; className?: string }) {
  const { t } = useLang(), i = rarities.findIndex((r) => r.id === rarity);
  return <span data-rarity={rarity} className={clsx("inline-flex w-fit items-center gap-1 rounded-pill px-2 text-xs leading-5 font-bold whitespace-nowrap shadow-[inset_0_1.5px_0_rgb(255_255_255/.35)]", looks[rarity], className)}><Star />{t(...rarities[i].name)}</span>;
}
const Star = () => <svg aria-hidden viewBox="0 0 20 20" className="size-3 fill-current"><path d="m10 1 2.700 6 6.300.6-4.800 4.300 1.500 6.500L10 15l-5.700 3.400 1.500-6.500L1 7.600 7.300 7Z" /></svg>;
