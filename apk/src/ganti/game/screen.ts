import * as Turn from "expo-screen-orientation";
import { useSyncExternalStore } from "react";
const flat = () => matchMedia("(orientation: landscape) and (max-height: 30rem)"), hear = (f: () => void) => { const m = flat(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
export const useShort = () => useSyncExternalStore(hear, () => flat().matches, () => false);
/** App ini selalu memenuhi layar, jadi tombolnya tidak diperlukan. */
export const useScreen = () => ({ full: true, can: false, touch: true });
export const toggleFull = async () => true;
export async function turnScreen() { try { await Turn.lockAsync(matchMedia("(orientation: portrait)").matches ? Turn.OrientationLock.LANDSCAPE : Turn.OrientationLock.PORTRAIT_UP); return true; } catch { return false; } }
/** Tombol bulat di garasi dikelompokkan jadi lima menu (tool-menu.tsx). Kata pemilik: dikelompokkan agar tidak berantakan. */
export const grouped: boolean = true;
