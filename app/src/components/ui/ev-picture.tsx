"use client";
import { useEffect, useRef, useState } from "react";
import { EV_SHEET, evCars } from "@/game/ev";
import { f1Models } from "@/game/f1";
import { gasCars } from "@/game/ice";
import { stockModels } from "@/game/nascar";
import { sportNew } from "@/game/sport";
import { carSheet, evSheet, type CarLook, type CarView } from "./car-layers";
import { readyShot, shotLink } from "./ev-shots";

const at = new Map<string, readonly ["ev" | "gas" | "sport" | "nascar" | "f1", number, number]>([...evCars.map((c, i) => [c.id, ["ev", i, evCars.length]] as const), ...gasCars.map((c, i) => [c.id, ["gas", i, gasCars.length]] as const), ...sportNew.map((c, i) => [c.id, ["sport", i, sportNew.length]] as const), ...stockModels.map((id, i) => [id, ["nascar", i, stockModels.length]] as const), ...f1Models.map((id, i) => [id, ["f1", i, f1Models.length]] as const)]);
/** The small picture of this car in its first paint: the same 3D body, taken beforehand. */
const small = (model: string) => { const [sheet, i, n] = at.get(model) ?? (["ev", 0, evCars.length] as const), rows = Math.ceil(n / EV_SHEET.cols); return { backgroundImage: `url("${carSheet(sheet)}")`, backgroundSize: `${EV_SHEET.cols * 100}% ${rows * 100}%`, backgroundPosition: `${((i % EV_SHEET.cols) / (EV_SHEET.cols - 1)) * 100}% ${(Math.floor(i / EV_SHEET.cols) / (rows - 1)) * 100}%` }; };
/** An electric car, a petrol car of a dealer or a stock car on the page. The small picture is there at once, and a sharp one with its own paint and parts is taken when it comes into sight. */
export function EvPicture({ look, view, flip }: { look: CarLook; view: CarView; flip?: boolean }) {
  const box = useRef<HTMLDivElement>(null), name = evSheet(look, view, flip && !!look.fit?.plate), [src, setSrc] = useState(() => ({ model: look.model, name, link: readyShot(name) }));
  useEffect(() => {
    let off = false; const take = () => shotLink(name).then((link) => { if (!off) setSrc({ model: look.model, name, link }); }, (e) => console.warn(e)); if (readyShot(name)) { void take(); return () => { off = true; }; }
    const eye = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { eye.disconnect(); void take(); } }, { rootMargin: "120px" }); eye.observe(box.current!); return () => { off = true; eye.disconnect(); };
  }, [name, look.model]);
  // While the paint changes, the last picture of the same car stays.
  const sharp = src.model === look.model && src.link;
  return <div ref={box} data-ev={sharp && src.name === name ? "ready" : "loading"} className="absolute inset-0"><div className="absolute inset-0 bg-size-[100%_100%] bg-no-repeat" style={sharp ? { backgroundImage: `url("${sharp}")` } : small(look.model)} /></div>;
}
