import clsx from "clsx";
import { useEffect, useState } from "react";

/** Where each puff starts beside the wheel, when, and how big it is. */
const puffs = [[0, 0, 1], [5, 0.12, 0.8], [-6, 0.24, 1.1], [3, 0.36, 0.9], [-3, 0.48, 1.2], [6, 0.6, 0.85]];
/** Smoke from the back tires, in the box of a car seen from the side, so it grows with the car. 0 is none, 1 is a start and 2 is a wheelspin. */
export function TireSmoke({ level }: { level: 0 | 1 | 2 }) {
  // Hidden puffs would keep a slow phone busy for the whole race, so they go once they have faded.
  const [left, setLeft] = useState<0 | 1 | 2>(0), show = level || left;
  useEffect(() => { const id = setTimeout(() => setLeft(level), level ? 0 : 700); return () => clearTimeout(id); }, [level]);
  return (
  <div aria-hidden data-smoke={level} className={clsx("pointer-events-none absolute inset-0 z-10 transition-opacity", level ? "opacity-100 duration-100" : "opacity-0 duration-700")}>
    {show > 0 && puffs.map(([x, wait, big]) => <i key={wait} className="anim-smoke absolute bottom-[1%] block aspect-square rounded-pill bg-[radial-gradient(circle_at_38%_30%,#fff_30%,#e6ebef_62%,#bcc7d0)]" style={{ width: `${big * (show === 2 ? 34 : 20)}%`, left: `${19 + x - big * (show === 2 ? 17 : 10)}%`, animationDelay: `${-wait}s` }} />)}
  </div>
  );
}
