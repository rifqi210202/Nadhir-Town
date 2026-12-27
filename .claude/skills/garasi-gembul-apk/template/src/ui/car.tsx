// Mobil di layar HP. Gambarnya ada di car-drawing.tsx.
import * as Skia from "@shopify/react-native-skia";
import { Canvas, Group, type SkImage } from "@shopify/react-native-skia";
import type { CarLook, CarView } from "@ui/car-layers";
import { useEffect, useState } from "react";
import { Image } from "react-native";
import { cars } from "../assets";
import { CAR, makeCarDrawing, sheetsOf } from "./car-drawing";

const CarDrawing = makeCarDrawing(Skia), kept = new Map<string, SkImage>(), MOST = 24;
/** Satu lembar yang terbuka memakan sampai belasan MB, jadi hanya yang terakhir dipakai yang disimpan. */
async function sheet(name: string): Promise<SkImage> {
  const old = kept.get(name); if (old) { kept.delete(name); kept.set(name, old); return old; }
  const image = Skia.Skia.Image.MakeImageFromEncoded(await Skia.Skia.Data.fromURI(Image.resolveAssetSource(cars[name]!)!.uri)); if (!image) throw new Error(`Gambar rusak: ${name}`);
  kept.set(name, image); if (kept.size > MOST) kept.delete(kept.keys().next().value!); return image;
}
export function Car({ width, view = "show", flip, label, ...look }: CarLook & { width: number; view?: CarView; flip?: boolean; label?: string }) {
  const need = sheetsOf(look, view), key = need.join(), [images, setImages] = useState<Record<string, SkImage>>({}), scale = width / CAR.width;
  useEffect(() => { let off = false; Promise.all(need.map(async (n) => [n, await sheet(n)] as const)).then((x) => { if (!off) setImages(Object.fromEntries(x)); }, console.warn); return () => { off = true; }; }, [key]);
  return <Canvas style={{ width, height: CAR.height * scale }} accessible={!!label} accessibilityLabel={label}><Group transform={[{ scale }]}><CarDrawing look={look} view={view} flip={flip} images={images} /></Group></Canvas>;
}
