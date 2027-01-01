// Livery di atas cat mobil. Rumusnya sama dengan versi web, tetapi dihitung oleh Skia, karena jutaan piksel terlalu berat untuk JavaScript di HP.
import { FilterMode, MipmapMode, Skia, TileMode } from "@shopify/react-native-skia";
import { carSheet, H, W, type CarView } from "@/components/ui/car-layers";
import { panels } from "@/components/ui/livery-art";
import { places } from "@/components/ui/livery-net";
import { coatKey, liverySheet, type Coat } from "asli:@/components/ui/livery-paint";
import { Canvas2D, imageOf } from "../../../web/canvas";
import { pictureOf } from "../../../web/dom";

export * from "asli:@/components/ui/livery-paint";
const code = `uniform shader skin; uniform shader sheet; uniform shader car; uniform float2 skinAt; uniform float2 carAt; uniform float2 fine; uniform float2 big; uniform float pace; uniform float flip; uniform float3 base; uniform float4 box[5];
half4 main(float2 p) {
  half4 d = car.eval(carAt + p * pace * fine); if (d.a <= 0.0) return half4(0); float2 q = floor(p) * pace + 0.5; half4 m = skin.eval(skinAt + q); float3 c = base;
  if (m.a > 0.5) {
    float code = floor(m.b * 255.0 + 0.5), n = floor(code / 16.0), hi = mod(floor(code / 4.0), 4.0), lo = mod(code, 4.0), s = (floor(m.r * 255.0 + 0.5) + hi * 256.0 + 0.5) / 1024.0, t = (floor(m.g * 255.0 + 0.5) + lo * 256.0 + 0.5) / 1024.0;
    if (flip > 0.5) { if (n < 1.5) { n = 1.0 - n; s = 1.0 - s; } else if (n < 2.5) t = 1.0 - t; else s = 1.0 - s; }
    float4 b = box[0]; if (n > 3.5) b = box[4]; else if (n > 2.5) b = box[3]; else if (n > 1.5) b = box[2]; else if (n > 0.5) b = box[1];
    float2 u = b.xy + clamp(float2(s, t) * b.zw, float2(0.5), b.zw - 0.5); half4 x = sheet.eval(u * big); c = c * (1.0 - x.a) + x.rgb;
  }
  return half4(d.rgb * half3(c), d.a);
}`;
let effect: ReturnType<typeof Skia.RuntimeEffect.Make> = null; const views: CarView[] = ["show", "front", "rear", "side"], turns = ["front", "rear", "side"];
async function mix({ model, paint, livery, view, flip, small }: Coat): Promise<HTMLCanvasElement | null> {
  const sheet = await liverySheet(model, livery); if (!sheet) return null; const [map, car] = await Promise.all([pictureOf(carSheet(`${model}-skin`)), pictureOf(carSheet(`${model}-${view === "show" ? "show" : "turn"}`))]), art = imageOf(sheet)!;
  effect ??= Skia.RuntimeEffect.Make(code); if (!effect) throw new Error("shader livery"); const step = small ? 2 : 1, n = views.indexOf(view), fine = car.width() / (view === "show" ? W : W * 3), w = W / step, h = H / step, rgb = [1, 3, 5].map((i) => parseInt(paint.slice(i, i + 2), 16) / 255), S = TileMode.Clamp;
  const s = Skia.Surface.Make(w, h)!, p = Skia.Paint();
  // skin dibaca tepat per piksel, dua gambar lainnya dihaluskan.
  p.setShader(effect.makeShaderWithChildren([(n % 2) * W, n >> 1 ? H : 0, view === "show" ? 0 : turns.indexOf(view) * W * fine, 0, fine, fine, art.width() / 1040, art.height() / 1000, step, flip ? 1 : 0, ...rgb, ...panels.flatMap((k) => [...places[k]])], [map.makeShaderOptions(S, S, FilterMode.Nearest, MipmapMode.None), art.makeShaderOptions(S, S, FilterMode.Linear, MipmapMode.None), car.makeShaderOptions(S, S, FilterMode.Linear, MipmapMode.None)]));
  s.getCanvas().drawPaint(p); const out = new Canvas2D(); out.width = w; out.height = h; out.getContext("2d")!.drawImage({ sk: s.makeImageSnapshot(), width: w, height: h } as never, 0, 0); return out as never;
}
const coats = new Map<string, Promise<HTMLCanvasElement | null>>(); let line: Promise<unknown> = Promise.resolve();
export function coat(c: Coat): Promise<HTMLCanvasElement | null> {
  const key = coatKey(c); let p = coats.get(key); if (p) return p; p = line.then(() => new Promise((next) => setTimeout(next))).then(() => mix(c)); line = p.catch((e) => console.warn(e)); p.then((x) => { if (!x) coats.delete(key); }, () => coats.delete(key)); coats.set(key, p); if (coats.size > 16) coats.delete(coats.keys().next().value!); return p;
}
