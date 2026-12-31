// Halaman Loading: kemajuannya nyata, mengikuti apa yang sedang disiapkan.
import { useLang } from "@game/i18n";
import { useEffect, useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, Easing } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Appear, font, Logo } from "./kit";

const tips = [["Mobil yang bersih dan terawat lebih kuat di balapan.", "A clean, well-kept car is stronger in a race."], ["Ambil bayaran pekerjaan lebih cepat untuk bonus kilat.", "Collect a finished job quickly for a speed bonus."], ["Ekspor akunmu lewat Pengaturan supaya garasimu aman kalau ganti HP.", "Export your account in Settings, so your garage is safe on a new phone."], ["Putar HP-mu: game ini bisa tegak dan miring.", "Turn your phone: the game works upright and on its side."], ["Semua berjalan tanpa internet.", "Everything works without internet."]] as const;
export function Loading({ progress, what }: { progress: number; what: string }) {
  const { t } = useLang(), { width: w, height: h } = useWindowDimensions(), pad = useSafeAreaInsets(), [n, setN] = useState(() => Math.floor(Math.random() * tips.length)), bar = useSharedValue(0), shine = useSharedValue(0), flat = w > h, wide = Math.min(460, w - 48);
  useEffect(() => { bar.value = withTiming(progress, { duration: 420, easing: Easing.out(Easing.quad) }); }, [progress]); useEffect(() => { shine.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.linear }), -1); const id = setInterval(() => setN((x) => (x + 1) % tips.length), 3600); return () => clearInterval(id); }, []);
  const fill = useAnimatedStyle(() => ({ width: Math.max(18, bar.value * (wide - 8)) })), gleam = useAnimatedStyle(() => ({ transform: [{ translateX: -80 + shine.value * (wide + 80) }, { skewX: "-20deg" }] }));
  return <Appear style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "space-between", paddingTop: pad.top + h * (flat ? 0.04 : 0.09), paddingBottom: pad.bottom + (flat ? 14 : 34) }}>
    <Logo size={flat ? Math.min(74, h * 0.2) : Math.min(84, w * 0.215)} />
    <View style={{ width: wide, gap: 7 }} accessible accessibilityRole="progressbar" accessibilityLabel={t("Memuat game", "Loading the game")} accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={{ fontFamily: font.bold, color: "#fff", fontSize: 15 }}>{what}</Text><Text style={{ fontFamily: font.sign, color: "#ffd23f", fontSize: 18 }}>{Math.round(progress * 100)}%</Text></View>
      <View style={{ height: 24, borderRadius: 14, borderWidth: 3, borderColor: "#fff", backgroundColor: "rgba(6,20,52,.8)", padding: 1, overflow: "hidden" }}><Animated.View style={[fill, { height: "100%", borderRadius: 10, backgroundColor: "#ffa51f", overflow: "hidden" }]}><View style={{ height: "45%", backgroundColor: "#ffdb57" }} /><Animated.View style={[gleam, { position: "absolute", top: 0, bottom: 0, width: 34, backgroundColor: "rgba(255,255,255,.45)" }]} /></Animated.View></View>
      <Appear key={n} ms={400}><Text numberOfLines={2} style={{ fontFamily: font.semi, color: "#dbecff", fontSize: 14, lineHeight: 19, textAlign: "center", minHeight: flat ? 20 : 38 }}>{t(tips[n][0], tips[n][1])}</Text></Appear>
    </View></Appear>;
}
