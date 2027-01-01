// Garasi Gembul untuk Android: Loading, Masuk atau Daftar, lalu gamenya. Semuanya tampilan Android, tanpa browser.
import { LangProvider, useLang } from "@game/i18n";
import { Skia } from "@shopify/react-native-skia";
import * as Font from "expo-font";
import { NavigationBar } from "expo-navigation-bar";
import * as Splash from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { AccessibilityInfo, BackHandler, Image, PixelRatio, ToastAndroid, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { moreCars, prepareScene, Wallpaper } from "./native/wallpaper";
import { playSong, prepareSong, stop } from "./native/title-song";
import { forget, logout } from "./platform/akun";
import { Appear } from "./screens/kit";
import { readF1 } from "./native/f1-cat";
import { Loading } from "./screens/loading";
import { Login } from "./screens/login";
import { guard, Penjaga } from "./screens/penjaga";
import { onLeave } from "./screens/leave";
import { escape, send } from "./web/dom";
import { faces } from "./web/draw";
import { calm, setEnv } from "./web/engine";
import { base, Ctx, EnvCtx } from "./web/host";
import { experimental_LayoutConformance as LayoutConformance } from "react-native";
import { TopLayer } from "./web/radix";

Splash.preventAutoHideAsync().catch(() => {});
const fonts = { LilitaOne_400Regular: require("@expo-google-fonts/lilita-one/400Regular/LilitaOne_400Regular.ttf"), Baloo2_400Regular: require("@expo-google-fonts/baloo-2/400Regular/Baloo2_400Regular.ttf"), Baloo2_500Medium: require("@expo-google-fonts/baloo-2/500Medium/Baloo2_500Medium.ttf"), Baloo2_600SemiBold: require("@expo-google-fonts/baloo-2/600SemiBold/Baloo2_600SemiBold.ttf"), Baloo2_700Bold: require("@expo-google-fonts/baloo-2/700Bold/Baloo2_700Bold.ttf"), Baloo2_800ExtraBold: require("@expo-google-fonts/baloo-2/800ExtraBold/Baloo2_800ExtraBold.ttf") };
let Play: ComponentType | null = null;
const face = async (id: number) => { const { readAsset } = require("./platform/berkas"); return Skia.Typeface.MakeFreeTypeFaceFromData(Skia.Data.fromBytes(await readAsset(id))) ?? undefined; };
const step = () => new Promise<void>((ok) => setTimeout(ok, 24));

function Game() {
  const size = useWindowDimensions(), pad = useSafeAreaInsets(), { t } = useLang(), [stage, setStage] = useState<"loading" | "login" | "play">("loading"), [ready, setReady] = useState(false), [at, setAt] = useState(0), [what, setWhat] = useState(""), g = globalThis as any;
  // Ukuran layar untuk gaya game. Harus sudah benar sebelum layar mana pun dihitung.
  const env = `${Math.round(size.width)},${Math.round(size.height)},${pad.top},${pad.right},${pad.bottom},${pad.left}`, stamp = useMemo(() => { setEnv({ w: size.width, h: size.height, st: pad.top, sr: pad.right, sb: pad.bottom, sl: pad.left }); g.innerWidth = size.width; g.innerHeight = size.height; g.devicePixelRatio = PixelRatio.get(); return Math.random(); }, [env]); useLayoutEffect(() => { send("resize"); }, [stamp]);
  useEffect(() => {
    let off = false; const say = (n: number, a: string, b: string) => { if (!off) { setAt(n); setWhat(t(a, b)); } };
    (async () => {
      await Font.loadAsync(fonts); faces.sign = await face(fonts.LilitaOne_400Regular); faces.bold = await face(fonts.Baloo2_700Bold); setReady(true); await Splash.hideAsync().catch(() => {}); const from = Date.now();
      calm.on = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      if (process.env.EXPO_PUBLIC_UJI === "1") { Play = require("@/components/game/play").Play; void require("./web/gl").ready3d(); const a = require("./platform/akun"), data = await g.__simpanan?.(); if (data || !a.resume()) await a.register(`Uji${Date.now() % 1e6}`, "rahasia1", true, data).catch((e: unknown) => console.log("UJI daftar", String(e), (e as any)?.why)); setStage("play"); return; }
      say(0.08, "Menyalakan lampu kota", "Switching on the city lights"); await step(); await prepareScene((n) => say(0.08 + n * 0.07, n < 3 ? "Menyalakan lampu kota" : "Memanaskan mesin", n < 3 ? "Switching on the city lights" : "Warming up the engine"));
      say(0.42, "Menyetel radio", "Tuning the radio"); await step(); playSong(); void prepareSong(); await step(); say(0.55, "Menata garasi", "Tidying the garage"); await step(); await step();
      Play = require("@/components/game/play").Play; say(0.86, "Mengelap mobil", "Polishing the cars"); await step(); await Promise.race([require("./web/gl").ready3d(), new Promise((ok) => setTimeout(ok, 2500))]); say(0.95, "Membuka pintu", "Opening the door"); await new Promise((ok) => setTimeout(ok, Math.max(200, 3200 - (Date.now() - from)))); say(1, "Siap!", "Ready!"); await new Promise((ok) => setTimeout(ok, 480)); if (!off) setStage("login"); moreCars();
    })().catch((e) => { console.error(e); if (!off) setWhat(String(e?.message ?? e)); }); return () => { off = true; };
  }, []);
  useEffect(() => { onLeave(() => { forget(); setStage("login"); setTimeout(() => { logout(); playSong(); }, 50); }); }, []);
  useEffect(() => (stage === "play" ? guard() : undefined), [stage]); useEffect(() => { if (stage !== "play") return; const id = setTimeout(() => void readF1(), 4000); return () => clearTimeout(id); }, [stage]);
  const last = useRef(0); useEffect(() => { if (stage !== "play") return; const s = BackHandler.addEventListener("hardwareBackPress", () => { if (escape()) return true; const now = Date.now(); if (now - last.current < 2000) return false; last.current = now; ToastAndroid.show(t("Tekan sekali lagi untuk keluar", "Press again to leave"), ToastAndroid.SHORT); return true; }); return () => s.remove(); }, [stage, t]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: "#0c3c74", alignItems: "center", justifyContent: "center" }}><Image source={require("../../app/public/icon.png")} style={{ width: 200, height: 200 }} /></View>;
  const flat = size.width > size.height, touch = (n: string) => (e: any) => send(n, { clientX: e.nativeEvent.pageX, clientY: e.nativeEvent.pageY, pointerId: +e.nativeEvent.identifier || 0, pointerType: "touch" });
  return <EnvCtx value={stamp}><View style={{ flex: 1, backgroundColor: "#0c3c74" }} onTouchMove={touch("pointermove")} onTouchEnd={touch("pointerup")} onTouchCancel={touch("pointercancel")}>
    {stage !== "play" && <View style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0 }}><Wallpaper ground={stage === "loading" ? (flat ? 0.6 : 0.6) : flat ? 0.66 : (pad.top + 178) / size.height} lane={stage === "login" && flat ? 0.27 : 0.5} size={stage === "login" && !flat ? 0.8 : 1} /></View>}
    {stage === "loading" && <Loading progress={at} what={what} />}{stage === "login" && <Login onEnter={() => { stop(); setStage("play"); }} />}
    {stage === "play" && Play && <Appear ms={450} style={{ flex: 1, backgroundColor: "#d3ecfb" }}><LayoutConformance mode="strict"><Penjaga><Ctx value={base}><Play /></Ctx><TopLayer /></Penjaga></LayoutConformance></Appear>}
  </View></EnvCtx>;
}
export default function App() { return <SafeAreaProvider><StatusBar hidden /><NavigationBar hidden /><LangProvider><Game /></LangProvider></SafeAreaProvider>; }
