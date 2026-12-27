"use client";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { PLATE, plateSrc, readySrc } from "./plate-art";

/** A number plate seen straight on. */
export function PlatePicture({ word, label, className }: { word: string; label?: string; className?: string }) {
  const [src, setSrc] = useState(() => readySrc(word));
  useEffect(() => { let off = false; plateSrc(word).then((x) => { if (!off) setSrc(x); }, (e) => console.warn(e)); return () => { off = true; }; }, [word]);
  return <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={clsx("block w-full bg-contain bg-center bg-no-repeat", className)} style={{ aspectRatio: `${PLATE.w} / ${PLATE.h}`, backgroundImage: src && `url("${src}")` }} />;
}
