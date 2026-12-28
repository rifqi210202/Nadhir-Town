"use client";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { brand } from "@/game/sponsor";
import { LOGO, logoSrc, readyLogo } from "./sponsor-art";

/** The sticker of a sponsor, seen straight on. Quiet when its name stands beside it. */
export function SponsorLogo({ id, quiet, className }: { id: string; quiet?: boolean; className?: string }) {
  const [src, setSrc] = useState(() => ({ id, url: readyLogo(id) })), url = src.id === id ? src.url : readyLogo(id);
  useEffect(() => { let off = false; logoSrc(id).then((x) => { if (!off) setSrc({ id, url: x }); }, (e) => console.warn(e)); return () => { off = true; }; }, [id]);
  return <span role={quiet ? undefined : "img"} aria-label={quiet ? undefined : brand(id).name} aria-hidden={quiet || undefined} className={clsx("block bg-contain bg-center bg-no-repeat", className)} style={{ aspectRatio: `${LOGO.w} / ${LOGO.h}`, backgroundImage: url && `url("${url}")` }} />;
}
