import clsx from "clsx";
import { CarSprite } from "./car-sprite";

/** A car in the silver studio, with colored light spilling out from under it. */
export function CarStage({ model, paint, rim, label, className, carClass }: { model: string; paint: string; rim?: string; label?: string; className?: string; carClass?: string }) {
  return (
    <div className={clsx("stage relative overflow-hidden", className)}>
      <div className={clsx("relative mx-auto", carClass)}>
        <Glow /><CarSprite model={model} paint={paint} rim={rim} label={label} className="relative" />
      </div>
    </div>
  );
}
export const Glow = () => <div aria-hidden className="absolute top-[63%] right-[9%] left-[9%] h-[22%] -skew-x-12 rotate-[9deg] rounded-pill bg-glow blur-md" />;
