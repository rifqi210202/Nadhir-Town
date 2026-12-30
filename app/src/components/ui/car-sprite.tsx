"use client";
import clsx from "clsx";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { plateSrc, readySrc } from "./plate-art";
import { dirtKey, dirtOn } from "./dirt-art";
import { carLayers, coatOf, carPart, carSheet, H, isShot, plateMatrix, W, type CarLayer, type CarLook, type CarView } from "./car-layers";
import { EV_STOCK, rimSheets, tireSheets } from "./car-look";
import { coat, coatKey, type Coat } from "./livery-paint";
import type { Roll } from "./wheel-art";
import { Wheels } from "./wheels";

export type { CarFit, CarView } from "./car-layers";
import { EvPicture } from "./ev-picture";
import { isEv } from "@/game/ev";
type Props = CarLook & { view?: CarView; /** Mirrors the car, so two angles cover all four directions. */ flip?: boolean; label?: string; className?: string; style?: CSSProperties; /** Shown small, so a livery may be drawn at half the size. */ small?: boolean; /** 1 dusty to 3 covered in mud, see dirt-art.ts. */ dirt?: number; /** The car drives: its wheels turn at this speed. Not for the view "show". */ roll?: RefObject<Roll> };

const url = (name: string) => `url("${carSheet(name)}")`;
const added = (id?: string) => id && id !== "standard";
const percent = (v: number) => `${v * 100}%`;
/** Shows the picture at `from` on a sheet, in a box as big as `box`. */
const cut = (size: readonly number[], from: readonly number[], box: readonly number[]) => ({ size: size.map((v, i) => percent(v / box[i])).join(" "), at: from.map((v, i) => percent(size[i] === box[i] ? 0 : v / (size[i] - box[i]))).join(" ") });

function Layer({ sheet, size, from, only, tint, dark, shift }: CarLayer & { shift?: string }) {
  const picture = url(sheet), s = only ? { size: "100% 100%", at: "0 0" } : cut(size, from, [W, H]), look: CSSProperties = { ...(tint && { backgroundColor: tint.color, maskImage: picture, maskSize: s.size, maskPosition: s.at }),
    ...(tint?.blend !== "flat" && { backgroundImage: picture, backgroundSize: s.size, backgroundPosition: s.at, backgroundBlendMode: tint?.blend }) };
  if (!only) return <div className={clsx("absolute inset-0", dark && "brightness-15")} style={{ transform: shift, ...look }} />;
  // A browser rounds the place of a background to whole pixels, which would shift parts against the car. A transform is not rounded: the box is as big as the sheet, moves until the part lies in its place, and hides the rest.
  const [x, y] = [from[0] + only[0], from[1] + only[1]];
  return <div className="absolute inset-0 overflow-hidden"><div className="absolute top-0 left-0" style={{ ...look, width: percent(size[0] / W), height: percent(size[1] / H), transform: `translate(${percent(-from[0] / size[0])}, ${percent(-from[1] / size[1])})`, clipPath: `inset(${percent(y / size[1])} ${percent(1 - (x + only[2]) / size[0])} ${percent(1 - (y + only[3]) / size[1])} ${percent(x / size[0])})` }} /></div>;
}

/** The paint under its livery. Until that is drawn, and when the picture is not on this device, it is the plain paint. */
function LiveryPaint({ look, plain }: { look: Coat; plain: CarLayer }) {
  const box = useRef<HTMLCanvasElement>(null), key = coatKey(look), [done, setDone] = useState("");
  useEffect(() => {
    let off = false; const c = box.current!;
    coat(look).then((x) => { if (off) return; if (!x) return setDone(""); c.width = x.width; c.height = x.height; c.getContext("2d")!.drawImage(x, 0, 0); setDone(key); }, (e) => console.warn(e)); return () => { off = true; };
    // The key says everything there is to know about the look.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <>{!done && <Layer {...plain} />}<canvas ref={box} data-livery={done === key ? "ready" : "loading"} className={clsx("absolute inset-0 size-full", !done && "invisible")} /></>;
}

/** The number plate, front or back. It is drawn once for all cars that carry the same. */
function Plate({ word, at }: { word: string; at: number[] }) {
  const [src, setSrc] = useState(() => readySrc(word));
  useEffect(() => { let off = false; plateSrc(word).then((x) => { if (!off) setSrc(x); }, (e) => console.warn(e)); return () => { off = true; }; }, [word]);
  return src ? <svg viewBox={`0 0 ${W} ${H}`} data-plate={word} className="absolute inset-0 size-full"><image href={src} width="1" height="1" preserveAspectRatio="none" transform={`matrix(${at.join(" ")})`} /></svg> : null;
}

/** Dust and mud over the whole car, wheels too. */
function Dirt({ look, view, level }: { look: CarLook; view: CarView; level: number }) {
  const box = useRef<HTMLCanvasElement>(null), key = dirtKey(look, view, level);
  useEffect(() => {
    let off = false; const c = box.current!;
    dirtOn(look, view, level).then((x) => { if (!off) { c.width = x.width; c.height = x.height; c.getContext("2d")!.drawImage(x, 0, 0); } }, (e) => console.warn(e)); return () => { off = true; };
    // The key says everything there is to know about the look.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <canvas ref={box} width={1} height={1} data-dirt={level} className="absolute inset-0 size-full" />;
}

/** A car on the page. What it is made of is in car-layers.ts. */
export function CarSprite(props: Props) {
  if (!isShot(props.model)) return <DrawnSprite {...props} />;
  const { label, className, style, flip, view = "show", dirt } = props, look = { model: props.model, paint: props.paint, rim: props.rim, fit: props.fit };
  return <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)} style={style}><EvPicture look={look} view={view} flip={flip} />{!!dirt && <Dirt look={look} view={view} level={dirt} />}</div>;
}
function DrawnSprite({ model, paint, rim, fit, view = "show", flip, label, className, style, small, dirt, roll }: Props) {
  const { lift, arches: under, ground, body, over } = carLayers({ model, paint, rim, fit }, view), plate = added(fit?.plate) && plateMatrix(model, view, flip), shift = lift ? `translateY(${-lift}%)` : undefined;
  return (
    <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("relative aspect-[640/560] w-full", flip && "-scale-x-100", className)} style={style}>
      {(under ? [under] : []).map(({ key, ...x }) => <Layer key={key} {...x} shift={shift} />)}
      {ground.map(({ key, ...x }) => <Layer key={key} {...x} />)}
      {roll && <Wheels look={{ model, paint, rim, fit }} view={view} roll={roll} />}
      <div className="absolute inset-0 transition-transform duration-300 motion-reduce:transition-none" style={{ transform: shift }}>{body.map(({ key, ...x }) => (key === "paint" && coatOf(fit) ? <LiveryPaint key={key} plain={{ key, ...x }} look={{ model, paint, livery: coatOf(fit), view, flip, small }} /> : <Layer key={key} {...x} />))}
        {plate && <Plate word={fit!.plate!} at={plate} />}{over.map(({ key, ...x }) => <Layer key={key} {...x} />)}</div>
      {!!dirt && <Dirt look={{ model, paint, rim, fit }} view={view} level={dirt} />}
    </div>
  );
}

const RIM = 192;
/** One wheel, seen straight on, in a square. The standard set differs per car. */
export function RimPicture({ rim, tires, model, className }: { rim: string; tires?: string; model: string; className?: string }) {
  if (isEv(model) && !added(tires)) tires = EV_STOCK;
  const close = (sheet: string, all: string[], id: string) => ({ sheet, ...cut([RIM * all.length, RIM], [RIM * all.indexOf(id), 0], [RIM, RIM]) }), own = carPart(model, "standard", 0);
  const list = [...(added(tires) ? [close("tires", tireSheets, tires!)] : []), added(rim) ? close("rims", rimSheets, rim) : own ? { sheet: own.sheet, ...cut(own.size, [own.from[0], own.from[1]], [RIM, RIM]) } : close("rims", rimSheets, "dish")];
  return <div aria-hidden className={className} style={{ backgroundImage: list.map((x) => url(x.sheet)).join(", "), backgroundSize: list.map((x) => x.size).join(", "), backgroundPosition: list.map((x) => x.at).join(", ") }} />;
}
