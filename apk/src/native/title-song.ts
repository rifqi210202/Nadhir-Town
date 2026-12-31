// Lagu halaman pembuka. Berputar terus, memudar saat masuk garasi, dan diam saat app ditutup.
import { AppState } from "react-native";
import { shared } from "../platform/kotak";
import { readAsset } from "../platform/berkas";
import { effects, type Effect } from "@game/synth";

let ctx: any = null, gain: any = null, node: any = null, buffer: any = null, wanted = false; const ears = new Set<() => void>();
const choice = () => { try { return JSON.parse(shared.getString("garage-sound") ?? "{}"); } catch { return {}; } };
export const musicOn = () => choice().music !== false;
export const onMusic = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
export function setMusic(on: boolean) { shared.set("garage-sound", JSON.stringify({ effects: true, song: null, volume: 60, ...choice(), music: on, ...(on && { effects: true }) })); ears.forEach((f) => f()); if (on && wanted) start(); else stop(false); }
export async function prepareSong() { try { ctx ??= new (globalThis as any).AudioContext(); gain ??= (() => { const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination); return g; })(); buffer ??= await ctx.decodeAudioData((await readAsset("lagu-pembuka")).slice().buffer); if (wanted) start(); } catch (e) { console.warn("lagu", e); } }
function start() { if (!ctx || !buffer || node || !musicOn()) return; ctx.resume?.(); node = ctx.createBufferSource(); node.buffer = buffer; node.loop = true; node.connect(gain); gain.gain.cancelScheduledValues?.(0); gain.gain.setTargetAtTime(0.55, ctx.currentTime, 0.6); node.start(ctx.currentTime + 0.02); }
export function playSong() { wanted = true; start(); }
export function stop(done = true) { if (done) wanted = false; if (!node) return; const old = node; node = null; gain.gain.setTargetAtTime(0, ctx.currentTime, 0.35); setTimeout(() => { try { old.stop(); old.disconnect(); } catch {} if (!wanted) ctx.suspend?.(); }, 1500); }
export function blip(e: Effect = "tap") { if (!ctx || choice().effects === false) return; try { ctx.resume?.(); effects[e](ctx, ctx.destination, ctx.currentTime + 0.01); } catch {} }
AppState.addEventListener("change", (s) => { if (!ctx) return; if (s === "active") { if (wanted) ctx.resume?.(); } else ctx.suspend?.(); });
