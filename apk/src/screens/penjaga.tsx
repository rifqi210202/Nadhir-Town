// Kalau satu layar galat, gamenya tidak ikut tertutup. Sama seperti di web: muncul "Ada yang macet" dengan tombol untuk membukanya lagi.
import { Component, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

const g = globalThis as any;
/** Galat di luar tampilan (misalnya di dalam pewaktu) hanya dicatat, seperti di browser. Mengembalikan fungsi untuk melepasnya. */
export function guard() {
  const before = g.ErrorUtils?.getGlobalHandler?.(); if (!before) return () => {};
  g.ErrorUtils.setGlobalHandler((e: unknown) => console.warn("galat", e)); return () => g.ErrorUtils.setGlobalHandler(before);
}
export class Penjaga extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch(e: unknown) { console.warn("galat layar", e); }
  render() {
    if (!this.state.bad) return this.props.children;
    return (
      <View style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", padding: 24, gap: 12 }}>
        <Text style={{ fontFamily: "LilitaOne_400Regular", fontSize: 26, color: "#10283f" }}>Ada yang macet</Text>
        <Text style={{ fontFamily: "Baloo2_400Regular", fontSize: 16, lineHeight: 24, color: "#45617a" }}>Garasimu tetap tersimpan. Coba buka lagi. Something went wrong, your save is safe.</Text>
        <Pressable accessibilityRole="button" onPress={() => this.setState({ bad: false })} style={{ alignSelf: "flex-start", backgroundColor: "#ffb524", borderRadius: 14, borderWidth: 2, borderBottomWidth: 6, borderColor: "#a84f00", paddingHorizontal: 22, paddingVertical: 10 }}>
          <Text style={{ fontFamily: "Baloo2_700Bold", fontSize: 17, color: "#3a2000" }}>Buka lagi</Text>
        </Pressable>
      </View>
    );
  }
}
