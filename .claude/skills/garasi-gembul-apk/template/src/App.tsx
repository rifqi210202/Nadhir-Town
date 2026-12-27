// KERANGKA, bukan game: membuktikan aturan game, simpanan, bahasa, dan gambar mobil jalan di Android. Ganti dengan layar yang sebenarnya.
import { job, carModel } from "@game/catalog";
import { randomUUID } from "expo-crypto";
import { NavigationBar } from "expo-navigation-bar";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { LangProvider, useLang } from "./platform/i18n";
import { GameProvider, useGame, useNow } from "./platform/store";
import { color } from "./tokens";
import { Car } from "./ui/car";

const Button = ({ label, onPress }: { label: string; onPress: () => void }) => <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}><Text style={styles.label}>{label}</Text></Pressable>;

function Start({ broken, create }: { broken: boolean; create: (name: string) => void }) {
  const { t } = useLang(), [name, setName] = useState(""), good = /^\w{3,16}$/.test(name);
  return <>{broken && <Text style={styles.text}>{t("Data garasi rusak. Data lama tetap disimpan.", "The save is damaged. The old one is kept.")}</Text>}<TextInput style={styles.input} value={name} onChangeText={setName} placeholder={t("Nama pemain", "Player name")} />{good && <Button label={t("Buka garasi", "Open the garage")} onPress={() => create(name)} />}</>;
}
function Garage() {
  const { state, error, act } = useGame(), { lang, setLang, t } = useLang(), now = useNow(), { width } = useWindowDimensions(), bay = state.items.find((x) => x.item === "bay"), run = state.runs[0], left = run ? Math.max(0, Math.ceil((run.endsAt - now) / 1000)) : 0;
  return (
    <>
      <Text style={styles.title}>{state.name}, level {state.level}</Text><Text style={styles.text}>{state.coins} {t("koin", "coins")}, {state.credits} gems, {state.xp} XP</Text>
      {state.cars.map((c) => <Car key={c.id} model={c.model} paint={c.paint} rim={c.rim} fit={c.fit} width={Math.min(420, width - 32)} label={carModel(c.model).name} />)}
      {run ? <Button label={left ? `${t(...job(run.job).name)}: ${left}` : t("Ambil bayaran", "Collect")} onPress={() => { if (!left) act("collect", { run: run.id }); }} /> : bay && <Button label={t("Mulai Cuci kilat", "Start a quick wash")} onPress={() => act("startJob", { id: randomUUID(), job: "rinse", bay: bay.id })} />}
      {error && <Text style={styles.text}>{error}</Text>}
      <Button label={lang === "id" ? "English" : "Bahasa Indonesia"} onPress={() => setLang(lang === "id" ? "en" : "id")} />
    </>
  );
}
export default function App() {
  return (
    <SafeAreaProvider><StatusBar hidden /><NavigationBar hidden /><SafeAreaView style={styles.page}><LangProvider><ScrollView contentContainerStyle={styles.list} overScrollMode="never">
      <GameProvider fallback={(status, create) => <Start broken={status === "broken"} create={create} />}><Garage /></GameProvider>
    </ScrollView></LangProvider></SafeAreaView></SafeAreaProvider>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.bg }, list: { padding: 16, gap: 12, alignItems: "center" }, title: { fontSize: 22, fontWeight: "800", color: color.text }, text: { fontSize: 16, color: color.text },
  input: { alignSelf: "stretch", backgroundColor: color.surface, borderColor: color.borderInput, borderWidth: 2, borderRadius: 10, padding: 12, fontSize: 16, color: color.text }, button: { backgroundColor: color.accent, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 20 }, label: { color: color.onAccent, fontSize: 16, fontWeight: "700" },
});
