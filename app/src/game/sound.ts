"use client";
// Starts and stops the sound. Browsers only allow it after a click, so nothing is created before the first one.
import { useSyncExternalStore } from "react";
import { barLength, effects, playBar, type Effect, type Mood } from "./synth";

export type SoundChoice = { music: boolean; effects: boolean };
const KEY = "garage-sound", start: SoundChoice = { music: true, effects: true };
let choice = start, read = false, ctx: AudioContext | null = null, bus: { music: GainNode; effects: GainNode } | null = null;
let mood: Mood = "garage", bar = 0, next = 0, timer: ReturnType<typeof setInterval> | undefined, motor: { low: OscillatorNode; high: OscillatorNode; out: GainNode } | null = null, playing = false;
const listeners = new Set<() => void>();

function get() {
  if (!read && typeof localStorage !== "undefined") { read = true; try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (x) choice = { music: x.music !== false, effects: x.effects !== false }; } catch {} }
  return choice;
}
export const useSoundChoice = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, get, () => start);
export function chooseSound(c: Partial<SoundChoice>) {
  choice = { ...get(), ...c }; try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch {}
  if (!choice.effects) stopMotor(); wake(); listeners.forEach((f) => f());
}

/** Call from a click. Safe to call often, and quiet when the browser says no. */
export function wake() {
  const { music, effects: fx } = get(); if (!playing || typeof AudioContext === "undefined") return;
  try {
    if (!ctx) {
      if (!music && !fx) return;
      ctx = new AudioContext(); const all = ctx.createDynamicsCompressor(); all.connect(ctx.destination);
      const make = (v: number) => { const g = ctx!.createGain(); g.gain.value = v; g.connect(all); return g; }; bus = { music: make(0), effects: make(1.3) };
    }
    if ((music || fx) && !document.hidden) ctx.resume().catch(() => {}); else ctx.suspend().catch(() => {});
    bus!.music.gain.setTargetAtTime(music ? 0.7 : 0, ctx.currentTime, 0.15);
    if (music && !timer) { next = 0; timer = setInterval(plan, 200); } else if (!music && timer) { clearInterval(timer); timer = undefined; }
  } catch { ctx = null; }
}
/** Keeps a little over half a second of music ready. */
function plan() {
  if (!ctx || ctx.state !== "running") return;
  if (next < ctx.currentTime) next = ctx.currentTime + 0.1;
  while (next < ctx.currentTime + 0.6) { playBar(ctx, bus!.music, mood, bar++, next); next += barLength(mood); }
}
export function setMood(m: Mood) { if (mood !== m) { mood = m; bar = 0; } }
export function play(e: Effect) { if (!ctx || !get().effects || ctx.state !== "running") return; try { effects[e](ctx, bus!.effects, ctx.currentTime + 0.005); } catch {} }

/** The engine note during a race. Follows the needle; null turns it off. */
export function engine(rpm: number | null) {
  if (rpm === null || !ctx || !get().effects || ctx.state !== "running") return stopMotor();
  if (!motor) {
    const out = ctx.createGain(), f = ctx.createBiquadFilter(), low = ctx.createOscillator(), high = ctx.createOscillator(); f.type = "lowpass"; f.frequency.value = 620; low.type = "sawtooth"; high.type = "square"; out.gain.value = 0;
    low.connect(f); high.connect(f); f.connect(out).connect(bus!.effects); low.start(); high.start(); out.gain.setTargetAtTime(0.06, ctx.currentTime, 0.1); motor = { low, high, out };
  }
  const hz = 42 + Math.min(1.1, rpm) * 105; motor.low.frequency.setTargetAtTime(hz, ctx.currentTime, 0.03); motor.high.frequency.setTargetAtTime(hz * 1.5, ctx.currentTime, 0.03);
}
function stopMotor() { if (!motor || !ctx) return; const m = motor, t = ctx.currentTime; motor = null; m.out.gain.setTargetAtTime(0, t, 0.05); m.low.stop(t + 0.4); m.high.stop(t + 0.4); }

/** Sound belongs to the garage. Returns the way to leave it. */
export function enterGame() {
  playing = true;
  const onPress = (e: Event) => { wake(); if (e.type === "click" && (e.target as Element | null)?.closest?.("button, a, label, select, [role=tab]")) play("tap"); };
  const onHide = () => { if (ctx) wake(); };
  document.addEventListener("click", onPress, true); document.addEventListener("keydown", onPress, true); document.addEventListener("visibilitychange", onHide);
  return () => { playing = false; document.removeEventListener("click", onPress, true); document.removeEventListener("keydown", onPress, true); document.removeEventListener("visibilitychange", onHide); stopMotor(); clearInterval(timer); timer = undefined; ctx?.suspend().catch(() => {}); };
}
