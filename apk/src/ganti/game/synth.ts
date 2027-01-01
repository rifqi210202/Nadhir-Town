// Sama dengan versi web, kecuali musiknya: diputar dari rekaman (scripts/musik.mjs), bukan diracik nada demi nada. Nadanya sama persis.
import { barLength, tunes, type Mood } from "asli:@/game/synth";
import { readAsset } from "../../platform/berkas";
export * from "asli:@/game/synth";

const PAD = 0.25, tapes = new Map<Mood, any>();
function tape(c: any, mood: Mood) { if (!tapes.has(mood)) { tapes.set(mood, null); readAsset(`musik-${mood}`).then((b) => c.decodeAudioData(b.slice().buffer)).then((b: any) => tapes.set(mood, b)).catch((e: unknown) => console.warn("musik", e)); } return tapes.get(mood); }
export function playBar(c: any, out: any, mood: Mood, bar: number, t: number) {
  const b = tape(c, mood); if (!b) return; const len = barLength(mood), n = c.createBufferSource(); n.buffer = b; n.connect(out); n.start(t, PAD + (bar % tunes[mood].chords.length) * len, len);
}
