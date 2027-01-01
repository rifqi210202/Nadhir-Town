import { useSyncExternalStore } from "react";

/** The whole screen for the game, upright or on its side. Must be called from a press, browsers ask for that. */
type Old = { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };
type Turning = { lock?: (to: "portrait" | "landscape") => Promise<void> };
const doc = () => document as Document & Old, root = () => document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
const isFull = () => !!(doc().fullscreenElement ?? doc().webkitFullscreenElement), canFull = () => !!(doc().fullscreenEnabled || doc().webkitFullscreenEnabled), isTouch = () => matchMedia("(pointer: coarse)").matches;
const listen = (f: () => void) => { const names = ["fullscreenchange", "webkitfullscreenchange"]; names.forEach((n) => document.addEventListener(n, f)); return () => names.forEach((n) => document.removeEventListener(n, f)); };
const enter = async () => { if (root().requestFullscreen) await root().requestFullscreen({ navigationUI: "hide" }); else root().webkitRequestFullscreen?.(); };

const flat = () => matchMedia("(orientation: landscape) and (max-height: 30rem)"), hearFlat = (f: () => void) => { const m = flat(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
/** A phone on its side, the same rule as `short:` in the styles. For the few things that stand in another place there. */
export const useShort = () => useSyncExternalStore(hearFlat, () => flat().matches, () => false);
/** `can` is false on iPhones, where Safari keeps its bars. There the game fills all the room it gets. */
export const useScreen = () => ({ full: useSyncExternalStore(listen, isFull, () => false), can: useSyncExternalStore(listen, canFull, () => false), touch: useSyncExternalStore(listen, isTouch, () => false) });
export async function toggleFull() { try { if (!isFull()) await enter(); else if (doc().exitFullscreen) await doc().exitFullscreen(); else doc().webkitExitFullscreen?.(); return true; } catch { return false; } }
/** Turns the game on its side or back, also when the phone itself is set not to turn. False when the browser leaves that to the player's hands. */
export async function turnScreen() {
  const way = screen.orientation as (ScreenOrientation & Turning) | undefined; if (!way?.lock) return false;
  try { const to = matchMedia("(orientation: portrait)").matches ? "landscape" : "portrait"; if (!isFull()) await enter(); await way.lock(to); return true; } catch { return false; }
}
/** The round buttons beside the garage stand in a few groups. Only in the Android app, which has its own version of this file. */
export const grouped: boolean = false;
