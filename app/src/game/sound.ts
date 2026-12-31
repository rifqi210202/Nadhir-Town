"use client";
// Starts and stops the sound. Browsers only allow it after a click, so nothing is created before the first one.
import { gasMotor } from "./ice.ts";
import { useSyncExternalStore } from "react";
import { hum, motors, startMotor, startSqueal, type Running } from "./motors";
import { measure, shelf, songAfter, songName, SONGS, SONG_SIZE, type Song } from "./songs";
import { beat, telolet, teloletLength, telolets, barLength, effects, playBar, type Effect, type Mood } from "./synth";

/** `song` is the player's own song that plays, or null for the tunes of the game. `volume` is for own songs only, from 0 to 100. */
export type SoundChoice = { music: boolean; effects: boolean; song: string | null; volume: number };
const KEY = "garage-sound", start: SoundChoice = { music: true, effects: true, song: null, volume: 60 };
let choice = start, read = false, ctx: AudioContext | null = null, bus: { music: GainNode; song: GainNode; effects: GainNode; track: GainNode } | null = null;
let mood: Mood = "garage", bar = 0, next = 0, timer: ReturnType<typeof setInterval> | undefined, playing = false;
const listeners = new Set<() => void>();

function get() {
  if (!read && typeof localStorage !== "undefined") { read = true; try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (x) choice = { music: x.music !== false, effects: x.effects !== false, song: typeof x.song === "string" ? x.song : null, volume: x.volume >= 0 && x.volume <= 100 ? Number(x.volume) : start.volume }; } catch {} }
  return choice;
}
export const useSoundChoice = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, get, () => start);
export function chooseSound(c: Partial<SoundChoice>) {
  choice = { ...get(), ...c }; try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch {}
  if (!choice.effects) { silence(); hush(); } wake(); tell();
}

/** Call from a click. Safe to call often, and quiet when the browser says no. */
export function wake() {
  const { music, effects: fx } = get(); if (!playing || typeof AudioContext === "undefined") return;
  try {
    if (!ctx) {
      if (!music && !fx) return;
      ctx = new AudioContext(); const all = ctx.createDynamicsCompressor(); all.connect(ctx.destination);
      const make = (v: number) => { const g = ctx!.createGain(); g.gain.value = v; g.connect(all); return g; }; bus = { music: make(0), song: make(0), effects: make(1.3), track: make(0.6) }; readTrack();
    }
    if ((music || fx) && !document.hidden) ctx.resume().catch(() => {}); else ctx.suspend().catch(() => {});
    const song = music ? songs?.find((s) => s.id === choice.song) : undefined, quiet = !!racing || !!ear, ours = music && !choice.song && !quiet;   // while the songs are still being read, neither plays
    bus!.music.gain.setTargetAtTime(ours ? 0.7 : 0, ctx.currentTime, quiet ? 0.02 : 0.15); bus!.song.gain.setTargetAtTime(song && !quiet ? loudness(choice.volume) : 0, ctx.currentTime, 0.05);
    if (ours && !timer) { next = 0; timer = setInterval(plan, 200); } else if (!ours && timer) { clearInterval(timer); timer = undefined; }
    if (song && !quiet && !document.hidden) spin(song); else tape?.el.pause();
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

let horn = 0, blown = 0;
/** The telolet of a coach, one at a time. Without a number it goes through all the tunes. Returns how long it lasts in seconds, or 0 when nothing is heard. */
export function honk(tune?: number) {
  if (!ctx || !get().effects || ctx.state !== "running") return 0; if (ctx.currentTime < blown) return 0; const i = tune ?? horn++ % telolets.length;
  try { telolet(ctx, bus!.effects, ctx.currentTime + 0.02, i); } catch { return 0; } blown = ctx.currentTime + teloletLength(i); return teloletLength(i);
}

// The race: the music stops, the crowd waits, the announcer counts, and both cars can be heard.
type Take = "count" | "cheer" | "crowd";
const takes: Partial<Record<Take, AudioBuffer>> = {}, asked = new Set<Take>();
/** Where the words start in count.mp3, and how long each may last. See scripts/sounds/make.py. */
const words = { one: [0, 0.55], two: [0.6, 0.55], three: [1.2, 0.55], go: [1.8, 1.5] } as const;
let racing: { crowd: AudioBufferSourceNode | null; hum: GainNode | null; cars: Running[]; tires: ReturnType<typeof startSqueal> | null } | null = null;
/** Reads the recordings. A race without them is quieter, but works. */
function readTrack() {
  if (get().effects) for (const x of ["count", "cheer", "crowd"] as const) if (!asked.has(x)) { asked.add(x); fetch(`${process.env.NEXT_PUBLIC_ASSETS ?? "/"}sound/${x}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then((b) => ctx!.decodeAudioData(b)).then((b) => { takes[x] = b; if (x === "crowd") fillStands(); }).catch(() => { asked.delete(x); }); }
}
const heard = () => !!ctx && get().effects && ctx.state === "running";
function cast(x: Take, vol: number, from = 0, len?: number) {
  const b = takes[x]; if (!heard() || !b) return; const s = ctx!.createBufferSource(), g = ctx!.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(bus!.track); s.start(0, from, len);
}
function fillStands() {
  if (!racing || racing.crowd || !takes.crowd || !heard()) return; const s = ctx!.createBufferSource(), g = ctx!.createGain(), b = takes.crowd; s.buffer = b; s.loop = true; s.loopStart = 0.06; s.loopEnd = b.duration - 0.06;
  g.gain.value = 0; g.gain.setTargetAtTime(0.13, ctx!.currentTime, 0.15); s.connect(g).connect(bus!.track); s.start(0, Math.random() * 3); racing.crowd = s; racing.hum = g;
}
export type Racer = { model: string; engine: number };
/** The music stops at once and comes back where it was with `leaveRace`. On a drift course you drive alone. */
export function enterRace(me: Racer, foe?: Racer, /** In a workshop nobody cheers. */ quiet = false) {
  leaveRace(); racing = { crowd: null, hum: null, cars: [], tires: null }; wake(); if (!ctx || !get().effects) return; if (!quiet) { readTrack(); fillStands(); }
  try { racing.cars = [startMotor(ctx, bus!.track, (motors[me.model] ?? gasMotor(me.model) ?? hum), 1.25, me.engine), ...(foe ? [startMotor(ctx, bus!.track, (motors[foe.model] ?? gasMotor(foe.model) ?? hum), 0.8, foe.engine)] : [])]; racing.tires = startSqueal(ctx, bus!.track); } catch {}
}
/** Every picture of the race: the rev bar, how hard it pulls and the place on the road, for both cars. */
export const revs = (...cars: [rev: number, load: number, place: number][]) => cars.forEach((x, i) => racing?.cars[i]?.set(...x));
/** How loud the tires of your car scream, 0 to 1. */
export const squeal = (level: number) => racing?.tires?.set(level);
export const bang = (car: 0 | 1) => racing?.cars[car]?.bang();
export function announce(word: keyof typeof words) { cast("count", word === "go" ? 0.95 : 0.8, ...words[word]); if (word === "go") cheer(); }
export function cheer() { cast("cheer", 0.26); if (racing?.hum && ctx) racing.hum.gain.setTargetAtTime(0.09, ctx.currentTime + 1, 0.8); }
function silence() { if (!racing) return; racing.cars.forEach((x) => x.stop()); racing.cars = []; racing.tires?.stop(); racing.tires = null; if (racing.crowd && ctx) { racing.hum!.gain.setTargetAtTime(0, ctx.currentTime, 0.5); racing.crowd.stop(ctx.currentTime + 2.5); } racing.crowd = racing.hum = null; }
export function leaveRace() { if (!racing) return; silence(); racing = null; if (playing) wake(); }

// One engine on its own, for the quiz: it idles, gets two taps on the gas and one long pull. The music waits so long.
let ear: { motor: Running; tick: ReturnType<typeof setInterval> } | null = null;
export const LISTEN = 4200;
/** From a place in time (0 to 1) to the rev bar. */
export const gas = (k: number) => 0.15 + 0.5 * Math.max(0, 1 - Math.abs(k - 0.2) / 0.08) + 0.6 * Math.max(0, 1 - Math.abs(k - 0.4) / 0.09) + 0.85 * (k < 0.52 ? 0 : k < 0.85 ? (k - 0.52) / 0.33 : Math.max(0, 1 - (k - 0.85) / 0.15));
export function hush() { if (!ear) return; clearInterval(ear.tick); ear.motor.stop(); ear = null; if (playing) wake(); }
/** Plays the stereo of a car, see `beat`. Gives the seconds it lasts, or 0 when nothing can be heard now. */
export function testStereo(v: Parameters<typeof beat>[3]): number {
  hush(); wake(); if (!heard()) return 0;
  try { const g = ctx!.createGain(); g.gain.value = 1; g.connect(bus!.track); const long = beat(ctx!, g, ctx!.currentTime + 0.05, v), end = ctx!.currentTime + long + 0.3; ear = { motor: { set() {}, bang() {}, stop() { g.gain.setTargetAtTime(0, ctx!.currentTime, 0.04); setTimeout(() => g.disconnect(), 400); } }, tick: setInterval(() => { if (ctx!.currentTime > end) hush(); }, 200) }; wake(); return long; } catch { ear = null; return 0; }
}
/** False when nothing can be heard now. */
export function listen(model: string): boolean {
  hush(); wake(); if (!heard()) return false;
  try {
    const motor = startMotor(ctx!, bus!.track, (motors[model] ?? gasMotor(model) ?? hum), 1.4, 0), from = ctx!.currentTime; let last = 0.15;
    ear = { motor, tick: setInterval(() => { const k = ((ctx!.currentTime - from) * 1000) / LISTEN; if (k >= 1) return hush(); const rev = Math.min(1, gas(k)); motor.set(rev, rev > last ? 0.9 : 0.15, 0.5); last = rev; }, 40) }; motor.set(0.15, 0.3, 0.5); wake(); return true;
  } catch { ear = null; return false; }
}

/** Sound belongs to the garage. Returns the way to leave it. */
export function enterGame() {
  playing = true; readSongs();
  const onPress = (e: Event) => { wake(); if (e.type === "click" && (e.target as Element | null)?.closest?.("button, a, label, select, [role=tab]")) play("tap"); };
  const onHide = () => { if (ctx) wake(); };
  document.addEventListener("click", onPress, true); document.addEventListener("keydown", onPress, true); document.addEventListener("visibilitychange", onHide);
  return () => { playing = false; document.removeEventListener("click", onPress, true); document.removeEventListener("keydown", onPress, true); document.removeEventListener("visibilitychange", onHide); leaveRace(); hush(); tape?.el.pause(); clearInterval(timer); timer = undefined; ctx?.suspend().catch(() => {}); };
}
