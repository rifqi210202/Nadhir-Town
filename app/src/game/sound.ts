"use client";
// Starts and stops the sound. Browsers only allow it after a click, so nothing is created before the first one.
import { useSyncExternalStore } from "react";
import { measure, shelf, songAfter, songName, SONGS, SONG_SIZE, type Song } from "./songs";
import { barLength, effects, playBar, type Effect, type Mood } from "./synth";

/** `song` is the player's own song that plays, or null for the tunes of the game. `volume` is for own songs only, from 0 to 100. */
export type SoundChoice = { music: boolean; effects: boolean; song: string | null; volume: number };
const KEY = "garage-sound", start: SoundChoice = { music: true, effects: true, song: null, volume: 60 };
let choice = start, read = false, ctx: AudioContext | null = null, bus: { music: GainNode; song: GainNode; effects: GainNode } | null = null;
let mood: Mood = "garage", bar = 0, next = 0, timer: ReturnType<typeof setInterval> | undefined, motor: { low: OscillatorNode; high: OscillatorNode; out: GainNode } | null = null, playing = false;
const listeners = new Set<() => void>();

function get() {
  if (!read && typeof localStorage !== "undefined") { read = true; try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (x) choice = { music: x.music !== false, effects: x.effects !== false, song: typeof x.song === "string" ? x.song : null, volume: x.volume >= 0 && x.volume <= 100 ? Number(x.volume) : start.volume }; } catch {} }
  return choice;
}
export const useSoundChoice = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, get, () => start);
export function chooseSound(c: Partial<SoundChoice>) {
  choice = { ...get(), ...c }; try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch {}
  if (!choice.effects) stopMotor(); wake(); tell();
}

/** Call from a click. Safe to call often, and quiet when the browser says no. */
export function wake() {
  const { music, effects: fx } = get(); if (!playing || typeof AudioContext === "undefined") return;
  try {
    if (!ctx) {
      if (!music && !fx) return;
      ctx = new AudioContext(); const all = ctx.createDynamicsCompressor(); all.connect(ctx.destination);
      const make = (v: number) => { const g = ctx!.createGain(); g.gain.value = v; g.connect(all); return g; }; bus = { music: make(0), song: make(0), effects: make(1.3) };
    }
    if ((music || fx) && !document.hidden) ctx.resume().catch(() => {}); else ctx.suspend().catch(() => {});
    const song = music ? songs?.find((s) => s.id === choice.song) : undefined, ours = music && !choice.song;   // while the songs are still being read, neither plays
    bus!.music.gain.setTargetAtTime(ours ? 0.7 : 0, ctx.currentTime, 0.15); bus!.song.gain.setTargetAtTime(song ? loudness(choice.volume) : 0, ctx.currentTime, 0.05);
    if (ours && !timer) { next = 0; timer = setInterval(plan, 200); } else if (!ours && timer) { clearInterval(timer); timer = undefined; }
    if (song && !document.hidden) spin(song); else tape?.el.pause();
  } catch { ctx = null; }
}
/** Ears hear a doubling, not an addition, so the slider follows a square. A finished song measures about -12 dB and our own tunes -30, so at 60 a song is a little louder than they are and the coins still come through. */
const loudness = (volume: number) => 0.6 * (volume / 100) ** 2;

// The player's own songs. One player element is used for all of them: phones let it go on to the next song by itself once a tap has started it.
let songs: Song[] | null = null, tape: { el: HTMLAudioElement; id: string; url: string } | null = null, misses = 0;
const tell = () => listeners.forEach((f) => f());
/** Null while they are being read. */
export const useSongs = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => songs, () => null);
async function readSongs() {
  if (songs) return; let found: Song[] = []; try { found = await shelf.all(); } catch {}
  songs ??= found; if (get().song && !songs.some((s) => s.id === choice.song)) chooseSound({ song: null }); else { if (ctx) wake(); tell(); }
}
function spin(song: Song) {
  if (!tape) {
    const el = new Audio(); tape = { el, id: "", url: "" }; ctx!.createMediaElementSource(el).connect(bus!.song);
    el.onplaying = () => { misses = 0; }; el.onended = () => nextSong();
    el.onerror = () => { if (tape!.id) { if (++misses < (songs?.length ?? 0)) nextSong(); else { misses = 0; chooseSound({ song: null }); } } };   // a song that no longer plays is passed over
  }
  if (tape.id !== song.id) { const old = tape.url; tape.id = song.id; tape.url = URL.createObjectURL(song.file); tape.el.src = tape.url; if (old) URL.revokeObjectURL(old); }
  if (tape.el.paused) tape.el.play().catch(() => {});      // when the browser wants a tap first, the next tap comes here again
}
export function nextSong() {
  const to = songAfter((songs ?? []).map((s) => s.id), choice.song); if (!to) return;
  if (to === choice.song && tape) tape.el.currentTime = 0; chooseSound({ song: to });
}
export type SongTrouble = "kind" | "big" | "full" | "room";
/** Puts files from the device on the shelf and plays the first new one. Gives back what went wrong with the others, by file name. */
export async function addSongs(files: File[]): Promise<{ added: number; trouble: { name: string; why: SongTrouble }[] }> {
  await readSongs(); const trouble: { name: string; why: SongTrouble }[] = []; let first: string | null = null, added = 0;
  for (const file of files) {
    const no = (why: SongTrouble) => trouble.push({ name: file.name, why }), name = songName(file.name), have = songs!.find((s) => s.name === name && s.size === file.size);
    if (have) { first ??= have.id; continue; }              // the same file again just plays
    if (songs!.length >= SONGS) { no("full"); continue; }
    if (file.size > SONG_SIZE) { no("big"); continue; }
    let seconds = 0; try { seconds = await measure(file); } catch { no("kind"); continue; }
    const song: Song = { id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, name, size: file.size, seconds, file: new Blob([file], { type: file.type }) };
    try { await shelf.add(song, Date.now() + added); } catch { no("room"); continue; }
    try { song.file = (await shelf.all()).find((s) => s.id === song.id)!.file; } catch {}     // the copy, since the file on the device may be moved
    songs = [...songs!, song]; first ??= song.id; added++;
  }
  if (first) { misses = 0; chooseSound({ song: first, music: true }); } return { added, trouble };
}
export async function dropSong(id: string) {
  await shelf.drop(id); const to = songAfter(songs!.map((s) => s.id), id); songs = songs!.filter((s) => s.id !== id);
  if (choice.song === id) chooseSound({ song: to === id ? null : to }); else tell();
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
  playing = true; readSongs();
  const onPress = (e: Event) => { wake(); if (e.type === "click" && (e.target as Element | null)?.closest?.("button, a, label, select, [role=tab]")) play("tap"); };
  const onHide = () => { if (ctx) wake(); };
  document.addEventListener("click", onPress, true); document.addEventListener("keydown", onPress, true); document.addEventListener("visibilitychange", onHide);
  return () => { playing = false; document.removeEventListener("click", onPress, true); document.removeEventListener("keydown", onPress, true); document.removeEventListener("visibilitychange", onHide); stopMotor(); tape?.el.pause(); clearInterval(timer); timer = undefined; ctx?.suspend().catch(() => {}); };
}
