import clsx from "clsx";
import { useLang } from "@/game/i18n";
import { rarities, type Rarity } from "@/game/catalog";

const looks: Record<Rarity, string> = { common: "bg-muted text-surface", uncommon: "bg-success text-on-success", rare: "bg-accent text-on-accent", epic: "bg-credits-ink text-surface", legendary: "gloss-cta leading-4! text-on-cta" };
/** How special a car is. The word is always there, so the color is only a help. */
export function RarityBadge({ rarity, className }: { rarity: Rarity; className?: string }) {
  const { t } = useLang(), i = rarities.findIndex((r) => r.id === rarity);
  return <span data-rarity={rarity} className={clsx("inline-flex w-fit items-center gap-1 rounded-pill px-2 text-xs leading-5 font-bold whitespace-nowrap shadow-[inset_0_1.5px_0_rgb(255_255_255/.35)]", looks[rarity], className)}><Star />{t(...rarities[i].name)}</span>;
}
const Star = () => <svg aria-hidden viewBox="0 0 20 20" className="size-3 fill-current"><path d="m10 1 2.700 6 6.300.6-4.800 4.300 1.500 6.500L10 15l-5.700 3.400 1.500-6.500L1 7.600 7.300 7Z" /></svg>;
