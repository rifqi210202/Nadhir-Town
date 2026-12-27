import clsx from "clsx";
import { CarSprite, type CarFit, type CarView } from "./car-sprite";

/** A car in the silver studio, on a pool of white light. Colored light under a car is a part from the shop. */
export function CarStage({ model, paint, rim, fit, view, label, className, carClass, tall, dirt }: { dirt?: number; model: string; paint: string; rim?: string; fit?: CarFit; view?: CarView; label?: string; className?: string; carClass?: string; /** Leaves room above for a raised car with a roof rack. */ tall?: boolean }) {
  return (
    <div className={clsx("stage relative overflow-hidden", tall && "pt-[5%]", className)}>
      <div className={clsx("relative mx-auto", carClass)}>
        <Glow className="bg-surface" /><CarSprite model={model} paint={paint} rim={rim} fit={fit} view={view} label={label} dirt={dirt} className="relative" />
      </div>
    </div>
  );
}
export const Glow = ({ className }: { className: string }) => <div aria-hidden className={clsx("absolute top-[63%] right-[9%] left-[9%] h-[22%] -skew-x-12 rotate-[9deg] rounded-pill blur-md", className)} />;
