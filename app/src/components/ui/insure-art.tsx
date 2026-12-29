import clsx from "clsx";
import { companies, type CoId } from "@/game/insure";

/** Made by scripts/insure/render.mjs: the six mascots side by side, in the order of the companies, and Insurance Tower. */
const picture = (name: string) => `${process.env.NEXT_PUBLIC_ASSETS ?? "/"}insure/${name}.webp`;
export const Mascot = ({ id, className }: { id: CoId; className?: string }) => <div aria-hidden data-mascot={id} className={clsx("aspect-square bg-no-repeat", className)} style={{ backgroundImage: `url(${picture("mascots")})`, backgroundSize: `${companies.length * 100}% 100%`, backgroundPosition: `${(companies.findIndex((c) => c.id === id) / (companies.length - 1)) * 100}% 0` }} />;
export const TowerPicture = ({ className }: { className?: string }) => <div aria-hidden className={clsx("mx-auto aspect-[1680/800] w-full max-w-[calc(40dvh*2.1)] rounded-lg border-3 border-hud bg-sky bg-cover", className)} style={{ backgroundImage: `url(${picture("hall")})` }} />;
