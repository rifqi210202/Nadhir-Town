// Panah terang di belakang tab yang dipilih di halaman profil ("profile-tab::before" di globals.css).
import { useState } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Polygon, Stop } from "react-native-svg";
import { color } from "../tokens";

export function Panah() {
  const [{ w, h }, set] = useState({ w: 0, h: 0 }), at = `0,0 ${w - 16},0 ${w},${h / 2} ${w - 16},${h} 0,${h}`;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }} onLayout={(e) => { const { width, height } = e.nativeEvent.layout; if (width !== w || height !== h) set({ w: width, h: height }); }}>
      {w > 16 && (
        <Svg width={w} height={h}>
          <Defs>
            <LinearGradient id="biru" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={color.accent} /><Stop offset="1" stopColor={color.sky} /></LinearGradient>
            <LinearGradient id="kilap" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff" stopOpacity={0.35} /><Stop offset="0.48" stopColor="#fff" stopOpacity={0.06} /><Stop offset="0.49" stopColor="#fff" stopOpacity={0} /></LinearGradient>
          </Defs>
          <Polygon points={at} fill="url(#biru)" /><Polygon points={at} fill="url(#kilap)" />
        </Svg>)}
    </View>
  );
}
