// Satu mobil sebagai lapisan Skia, dari daftar yang sama dengan versi web (app/src/components/ui/car-layers.ts).
// File ini tidak memuat gambar sendiri, supaya bisa dipakai di HP dan juga di komputer oleh scripts/gambar.mjs.
// Belum ada: livery (livery-paint.ts), pelat nomor (plate-art.ts), dan debu (dirt-art.ts).
import { carLayers, H, W, type CarLayer, type CarLook, type CarView } from "@ui/car-layers";
import type { SkImage } from "@shopify/react-native-skia";

type Skia = Pick<typeof import("@shopify/react-native-skia"), "Group" | "Image" | "Rect" | "ColorMatrix" | "BlendColor">;
export const CAR = { width: W, height: H };
/** Lembar gambar yang dibutuhkan mobil ini. Muat hanya ini. */
export const sheetsOf = (look: CarLook, view: CarView) => { const { arches, ground, body, over } = carLayers(look, view); return [...new Set([...(arches ? [arches] : []), ...ground, ...body, ...over].map((l) => l.sheet))]; };

const DARK = [0.15, 0, 0, 0, 0, 0, 0.15, 0, 0, 0, 0, 0, 0.15, 0, 0, 0, 0, 0, 1, 0];
export function makeCarDrawing({ Group, Image, Rect, ColorMatrix, BlendColor }: Skia) {
  const Layer = ({ image, layer: { size, from, only, tint, dark } }: { image: SkImage; layer: CarLayer }) => {
    const [x, y, width, height] = only ?? [0, 0, W, H], clip = { x, y, width, height }, at = { image, x: -from[0], y: -from[1], width: size[0], height: size[1], fit: "fill" as const };
    // Seperti di CSS: warna di bawah, gambar dicampur di atasnya, lalu semuanya dipotong mengikuti bentuk gambar. Warnanya satu piksel lebih kecil, supaya tepinya tidak meninggalkan garis tipis.
    if (tint?.blend === "hard-light") return <Group clip={clip} layer><Rect x={x + 1} y={y + 1} width={width - 2} height={height - 2} color={tint.color} /><Image {...at} blendMode="hardLight" /><Image {...at} blendMode="dstIn" /></Group>;
    return <Group clip={clip}><Image {...at}>{dark && <ColorMatrix matrix={DARK} />}{tint && <BlendColor color={tint.color} mode={tint.blend === "flat" ? "srcIn" : "modulate"} />}</Image></Group>;
  };
  /** Digambar pada kotak 640 x 560. Perkecil lewat `transform` di luar. */
  return function CarDrawing({ look, view, flip, images }: { look: CarLook; view: CarView; flip?: boolean; images: Record<string, SkImage | null | undefined> }) {
    const { lift, arches, ground, body, over } = carLayers(look, view), up = (-lift / 100) * H, draw = (l: CarLayer) => { const image = images[l.sheet]; return image ? <Layer key={l.key} image={image} layer={l} /> : null; };
    return <Group transform={flip ? [{ translateX: W }, { scaleX: -1 }] : []}>{arches && <Group transform={[{ translateY: up }]}>{draw(arches)}</Group>}{ground.map(draw)}<Group transform={[{ translateY: up }]}>{[...body, ...over].map(draw)}</Group></Group>;
  };
}
