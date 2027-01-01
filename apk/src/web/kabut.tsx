// Gambar latar yang memudar di bagian atas ("mask-image" di CSS) dan diulang ke samping, misalnya kota malam di pesta Tahun Baru.
import { Canvas, Group, Image, LinearGradient, Mask, Rect, useImage } from "@shopify/react-native-skia";
import { useState } from "react";
import { View } from "react-native";
import { uriOf } from "./assets";

export function Kabut({ url, tall, fade }: { url: string; /** Tinggi gambar dibanding kotaknya. */ tall: number; /** Di mana gambarnya sudah penuh, dari atas. */ fade: number }) {
  const [{ w, h }, set] = useState({ w: 0, h: 0 }), image = useImage(uriOf(url)), H = h * tall, W = image ? (H * image.width()) / image.height() : 0, first = W ? ((w - W) / 2) % W : 0, from = first > 0 ? first - W : first;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }} onLayout={(e) => { const l = e.nativeEvent.layout; set({ w: l.width, h: l.height }); }}>
      {image && W > 0 && (
        <Canvas style={{ width: w, height: h }}>
          <Mask mask={<Rect x={0} y={0} width={w} height={h}><LinearGradient start={{ x: 0, y: 0 }} end={{ x: 0, y: h * fade }} colors={["transparent", "black"]} /></Rect>}>
            <Group>{Array.from({ length: Math.ceil((w - from) / W) }, (_, i) => <Image key={i} image={image} x={from + i * W} y={0} width={W} height={H} fit="fill" />)}</Group>
          </Mask>
        </Canvas>)}
    </View>
  );
}
