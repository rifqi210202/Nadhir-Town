// Lembar cat setiap mobil F1. Berkasnya dibaca sekali di awal (2 MB untuk semuanya), dan baru dibuka kalau mobilnya tampil.
import { Skia, type SkData } from "@shopify/react-native-skia";
import { Image } from "react-native";
import { Canvas2D } from "../web/canvas";
import { sheets } from "./f1-files";

const files = new Map<string, SkData>(); let asked = false;
export async function readF1() { if (asked) return; asked = true; for (const [model, file] of Object.entries(sheets)) await Skia.Data.fromURI(Image.resolveAssetSource(file)!.uri).then((d) => { files.set(model, d); }, (e) => console.warn("cat f1", model, String(e))); }
/** Lembar sebagai kanvas, atau null kalau berkasnya belum terbaca. */
export function f1Picture(model: string, size: number) { const d = files.get(model), i = d && Skia.Image.MakeImageFromEncoded(d); if (!i) { void readF1(); return null; } const c = new Canvas2D(); c.width = c.height = size; c.getContext("2d")!.drawImage({ sk: i, width: i.width(), height: i.height() } as never, 0, 0, size, size); i.dispose?.(); return c; }
