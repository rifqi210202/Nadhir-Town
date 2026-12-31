import clsx from "clsx";
import { allGoods, SHEET } from "@/game/kiosk";
import type { ShopId } from "@/game/names";
const rows = Math.ceil(allGoods.length / SHEET);
/** One thing on the shelf, photographed from its 3D model by scripts/goods. */
export function GoodPicture({ shop, good, className }: { shop: ShopId; good: string; className?: string }) {
  const i = allGoods.findIndex((x) => x.shop === shop && x.good.id === good);
  return <span aria-hidden className={clsx("block aspect-square bg-no-repeat", className)} style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_ASSETS ?? "/"}goods/goods.webp)`, backgroundSize: `${SHEET * 100}% ${rows * 100}%`, backgroundPosition: `${((i % SHEET) / (SHEET - 1)) * 100}% ${(Math.floor(i / SHEET) / (rows - 1)) * 100}%` }} />;
}
