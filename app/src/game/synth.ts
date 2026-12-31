// The tunes and small sounds of the game, built from tones and noise in the browser. The tunes are our own. The race has its own sounds: motors.ts and public/sound.
// The functions take any audio context, so a test can also draw them to a file and measure them.
type Ctx = BaseAudioContext;
type Tone = { f: number; to?: number; at?: number; len?: number; vol?: number; type?: OscillatorType };

function tone(c: Ctx, out: AudioNode, t: number, { f, to, at = 0, len = 0.15, vol = 0.3, type = "sine" }: Tone) {
  const o = c.createOscillator(), g = c.createGain(), a = t + at; o.type = type; o.frequency.setValueAtTime(f, a); if (to) o.frequency.exponentialRampToValueAtTime(to, a + len);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, a + len); o.connect(g).connect(out); o.start(a); o.stop(a + len + 0.02);
}
const hiss = new WeakMap<Ctx, AudioBuffer>();
function noise(c: Ctx, out: AudioNode, t: number, { at = 0, len = 0.05, vol = 0.2, f = 6000, q = 0.8, type = "bandpass" as BiquadFilterType }) {
  let b = hiss.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hiss.set(c, b); }
  const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), a = t + at; s.buffer = b; k.type = type; k.frequency.value = f; k.Q.value = q;
  g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(0.0001, a + len); s.connect(k).connect(g).connect(out); s.start(a, Math.random() * 0.5); s.stop(a + len + 0.02);
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const bells = (notes: number[], gap: number, len = 0.28, vol = 0.2) => (c: Ctx, o: AudioNode, t: number) => notes.forEach((n, i) => { tone(c, o, t, { f: hz(n), at: i * gap, len, vol }); tone(c, o, t, { f: hz(n) * 3, at: i * gap, len: len * 0.4, vol: vol * 0.25 }); });

export const effects = {
  tap: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: 520, to: 340, len: 0.06, vol: 0.12, type: "triangle" }); },
  coins: bells([88, 93, 97], 0.07),
  gems: bells([84, 88, 91, 96], 0.08, 0.4),
  level: bells([72, 76, 79, 84, 88], 0.11, 0.5, 0.22),
  buy: (c: Ctx, o: AudioNode, t: number) => { noise(c, o, t, { len: 0.07, vol: 0.18, f: 3200 }); tone(c, o, t, { f: hz(86), at: 0.07, len: 0.25, vol: 0.2 }); tone(c, o, t, { f: hz(93), at: 0.12, len: 0.35, vol: 0.18 }); },
  no: (c: Ctx, o: AudioNode, t: number) => [0, 0.12].forEach((at) => tone(c, o, t, { f: 196, to: 150, at, len: 0.11, vol: 0.2, type: "triangle" })),
  work: (c: Ctx, o: AudioNode, t: number) => [0, 0.13, 0.26].forEach((at, i) => { noise(c, o, t, { at, len: 0.04, vol: 0.16, f: 2600 + i * 500, q: 5 }); tone(c, o, t, { f: 940 + i * 130, at, len: 0.09, vol: 0.09 }); }),
  scrub: (c: Ctx, o: AudioNode, t: number) => { noise(c, o, t, { len: 0.09, vol: 0.07, f: 1700, q: 1.6 }); noise(c, o, t, { at: 0.06, len: 0.07, vol: 0.05, f: 2500, q: 1.6 }); },
  spray: (c: Ctx, o: AudioNode, t: number) => noise(c, o, t, { len: 0.24, vol: 0.05, f: 3600, q: 0.5 }),
  bolt: (c: Ctx, o: AudioNode, t: number) => { [0, 0.035, 0.07, 0.105].forEach((at) => noise(c, o, t, { at, len: 0.03, vol: 0.2, f: 2300, q: 2.5 })); tone(c, o, t, { f: 190, to: 260, len: 0.14, vol: 0.09, type: "square" }); },
  drive: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: 70, to: 165, len: 0.45, vol: 0.16, type: "triangle" }); noise(c, o, t, { len: 0.45, vol: 0.05, f: 700 }); },
  shake: (c: Ctx, o: AudioNode, t: number) => Array.from({ length: 8 }, (_, i) => { noise(c, o, t, { at: i * 0.1, len: 0.06, vol: 0.14, f: 1500 + (i % 2) * 900, q: 2 }); tone(c, o, t, { f: hz(60 + i * 2), at: i * 0.1, len: 0.08, vol: 0.08, type: "triangle" }); }),
  gavel: (c: Ctx, o: AudioNode, t: number) => [0, 0.2].forEach((at) => { noise(c, o, t, { at, len: 0.05, vol: 0.34, f: 1500, q: 1.2 }); tone(c, o, t, { f: 300, to: 130, at, len: 0.13, vol: 0.34, type: "triangle" }); }),
  bid: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: hz(76), len: 0.12, vol: 0.13 }); tone(c, o, t, { f: hz(83), at: 0.06, len: 0.16, vol: 0.1 }); },
  whistle: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: 620, to: 1900, len: 0.95, vol: 0.045 }); noise(c, o, t, { len: 0.7, vol: 0.05, f: 2600, q: 1.2 }); },
  boom: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: 140, to: 36, len: 0.55, vol: 0.5 }); noise(c, o, t, { len: 0.5, vol: 0.4, f: 700, type: "lowpass" }); Array.from({ length: 12 }, (_, i) => noise(c, o, t, { at: 0.3 + i * 0.055 + Math.random() * 0.03, len: 0.03, vol: 0.09, f: 5200, q: 2 })); },
  pop: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: 170, to: 55, len: 0.3, vol: 0.34 }); noise(c, o, t, { len: 0.28, vol: 0.24, f: 900, type: "lowpass" }); },
  fizz: (c: Ctx, o: AudioNode, t: number) => { noise(c, o, t, { len: 0.4, vol: 0.08, f: 4200, q: 0.6 }); tone(c, o, t, { f: 300, to: 120, len: 0.25, vol: 0.06, type: "triangle" }); },
  prize: bells([79, 84, 88, 91, 96, 100], 0.07, 0.5),
  snap: (c: Ctx, o: AudioNode, t: number) => { noise(c, o, t, { len: 0.03, vol: 0.3, f: 4200 }); noise(c, o, t, { at: 0.09, len: 0.05, vol: 0.22, f: 2400 }); },
  stamp: (c: Ctx, o: AudioNode, t: number) => { tone(c, o, t, { f: 150, to: 52, len: 0.16, vol: 0.42, type: "triangle" }); noise(c, o, t, { len: 0.06, vol: 0.3, f: 900, q: 0.8 }); noise(c, o, t, { at: 0.16, len: 0.05, vol: 0.08, f: 2600 }); },
  green: (c: Ctx, o: AudioNode, t: number) => tone(c, o, t, { f: 1046, len: 0.4, vol: 0.2, type: "triangle" }),
  shift: (c: Ctx, o: AudioNode, t: number) => { noise(c, o, t, { len: 0.06, vol: 0.2, f: 1100, q: 1.5 }); tone(c, o, t, { f: 210, to: 90, len: 0.09, vol: 0.2, type: "triangle" }); },
  perfect: (c: Ctx, o: AudioNode, t: number) => { effects.shift(c, o, t); bells([91, 98], 0.06, 0.25, 0.16)(c, o, t); },
  horn: (c: Ctx, o: AudioNode, t: number) => [0, 0.2].forEach((at, i) => [392, 494].forEach((f) => tone(c, o, t, { f, at, len: i ? 0.3 : 0.13, vol: 0.13, type: "square" }))),
  win: bells([72, 72, 76, 79, 76, 79, 84], 0.12, 0.45, 0.22),
  lose: bells([67, 64, 60], 0.2, 0.45, 0.16),
};
export type Effect = keyof typeof effects;

/** The tunes of the telolet, the horn of many notes on a coach. All our own: a note as a midi number, then how many beats it lasts. A 0 is a breath. */
export const telolets: { bpm: number; notes: [number, number][] }[] = [
  { bpm: 330, notes: [[67, 1], [72, 1], [76, 1], [79, 2], [76, 1], [79, 3]] },
  { bpm: 300, notes: [[72, 1], [72, 1], [79, 1], [76, 1], [72, 1], [74, 1], [67, 1], [72, 3]] },
  { bpm: 360, notes: [[76, 1], [79, 1], [76, 1], [79, 1], [81, 2], [79, 1], [76, 1], [74, 1], [72, 3]] },
  { bpm: 280, notes: [[69, 1], [72, 1], [76, 2], [74, 1], [72, 1], [69, 1], [0, 0.5], [69, 0.5], [76, 3]] },
  { bpm: 340, notes: [[79, 1], [74, 1], [79, 1], [74, 1], [71, 1], [74, 1], [79, 1], [83, 1], [79, 3]] },
  { bpm: 310, notes: [[65, 1], [69, 1], [72, 1], [77, 1.5], [0, 0.5], [77, 1], [72, 1], [74, 1], [77, 3]] },
];
export const teloletLength = (i: number) => { const x = telolets[i % telolets.length]; return (x.notes.reduce((n, [, b]) => n + b, 0) * 60) / x.bpm; };
/** Air through three trumpets: two rough waves a hair apart and one an octave up, with a voice around 1.6 kHz. */
export function telolet(c: Ctx, out: AudioNode, t: number, i: number) {
  const { bpm, notes } = telolets[i % telolets.length], beat = 60 / bpm, horn = c.createBiquadFilter(), low = c.createBiquadFilter(), all = c.createGain(); horn.type = "peaking"; horn.frequency.value = 1600; horn.Q.value = 0.9; horn.gain.value = 9; low.type = "lowpass"; low.frequency.value = 4200; all.gain.value = 0.5; horn.connect(low).connect(all).connect(out);
  let at = t; for (const [n, b] of notes) { const len = b * beat; if (n) for (const [k, det, vol, type] of [[1, -7, 0.13, "sawtooth"], [1, 7, 0.13, "sawtooth"], [2, 0, 0.05, "square"]] as const) {
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.detune.value = det; o.frequency.setValueAtTime(hz(n) * k * 0.97, at); o.frequency.exponentialRampToValueAtTime(hz(n) * k, at + 0.03);
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.018); g.gain.setValueAtTime(vol, at + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, at + len * 0.98); o.connect(g).connect(horn); o.start(at); o.stop(at + len); } at += len; }
}

const N: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, midi = (x: string) => 12 * (Number(x[1]) + 1) + N[x[0]];
type Tune = { bpm: number; chords: string[]; melody: string[] };
/** One word per bar for the chord, eight eighths per bar for the melody. A dot is a rest. */
export const tunes = {
  garage: { bpm: 104, chords: "C A F G C E F G F G E A D G C G".split(" "), melody: ("E5 . G5 . A5 G5 E5 . C5 . E5 . D5 C5 A4 . A4 . C5 . F5 . E5 D5 D5 . . B4 D5 . . . E5 . G5 . C6 B5 G5 . B4 . E5 . G5 . E5 . F5 E5 D5 C5 A4 . C5 . D5 . B4 . C5 . . . " +
    "A5 . . G5 F5 . A5 . G5 . . F5 D5 . . . G5 . E5 . B4 . E5 . A4 . C5 E5 A5 . . . F5 . D5 . A4 . D5 . G5 F5 D5 . B4 . . . E5 . G5 . E5 . C5 . D5 . E5 D5 B4 . . .").split(" ") },
  race: { bpm: 144, chords: "A A F G A A D E".split(" "), melody: "A4 . C5 A4 . E5 . D5 C5 . A4 . E4 . A4 . F4 . A4 C5 . F5 . E5 D5 . B4 . G4 . B4 . A4 . C5 A4 . E5 . G5 A5 . E5 . C5 . A4 . D5 . F5 D5 . A4 . F5 E5 . B4 . E4 . . .".split(" ") },
} satisfies Record<string, Tune>;
export type Mood = keyof typeof tunes;
const minor = new Set(["A", "E", "D"]);
export const barLength = (mood: Mood) => 240 / tunes[mood].bpm;

/** Plays one bar. The caller asks for the next one before this one ends. */
export function playBar(c: Ctx, out: AudioNode, mood: Mood, bar: number, t: number) {
  const { chords, melody } = tunes[mood], race = mood === "race", b = bar % chords.length, step = barLength(mood) / 8, root = midi(`${chords[b]}3`), third = root + (minor.has(chords[b]) && !(race && chords[b] === "E") ? 3 : 4);
  for (let i = 0; i < 8; i++) {
    const at = i * step, note = melody[b * 8 + i];
    if (note !== ".") { tone(c, out, t, { f: hz(midi(note)), at, len: 0.42, vol: race ? 0.13 : 0.2, type: race ? "triangle" : "sine" }); tone(c, out, t, { f: hz(midi(note)) * 4, at, len: 0.09, vol: 0.05 }); }
    if (race ? true : i % 4 === 0 || i === 3) tone(c, out, t, { f: hz(root - 12 + (i >= 4 && !race ? 7 : 0)), at, len: race ? 0.13 : 0.32, vol: 0.24, type: "triangle" });
    if (i % 2 === 1) [root, third, root + 7].forEach((n, k) => tone(c, out, t, { f: hz(n + 12), at: at + k * 0.012, len: 0.14, vol: 0.05, type: "triangle" }));
    noise(c, out, t, { at, len: i % 2 ? 0.05 : 0.025, vol: race ? 0.07 : 0.035, f: 8000, type: "highpass" });
    if (race && i % 2 === 0) tone(c, out, t, { f: 130, to: 48, at, len: 0.12, vol: 0.3 });
  }
}

/** Two bars of our own beat, as a car stereo would play them: `v` says how good that stereo is, from the factory radio to a car for contests. Gives back how long it lasts, in seconds. */
export function beat(c: Ctx, out: AudioNode, t: number, v: { low: number; high: number; loud: number; clean: number; tuned: number }) {
  const step = 60 / 104 / 2, cut = c.createBiquadFilter(), top = c.createBiquadFilter(), all = c.createGain(); cut.type = "highpass"; cut.frequency.value = 260 - v.low * 225; top.type = "lowpass"; top.frequency.value = 2300 + v.high * 13_500; all.gain.value = 0.5 + v.loud * 0.75; cut.connect(top).connect(all).connect(out);
  if (v.tuned) { const wait = c.createDelay(0.3), back = c.createGain(), side = c.createStereoPanner(); wait.delayTime.value = 0.021; back.gain.value = 0.3 * v.tuned; side.pan.value = 0.8; all.connect(wait).connect(back).connect(side).connect(out); }
  noise(c, out, t, { len: 32 * step, vol: 0.022 * (1 - v.clean), f: 900, q: 0.4 });
  const bass = [40, 0, 40, 43, 0, 40, 47, 45, 36, 0, 36, 40, 0, 43, 45, 47], lead = [76, 0, 79, 81, 0, 79, 76, 74, 72, 0, 76, 79, 0, 84, 83, 79];
  for (let i = 0; i < 32; i++) {
    const at = i * step, k = i % 16; if (i % 4 === 0) tone(c, cut, t, { f: 130, to: 42, at, len: 0.24, vol: 0.55 }); if (i % 4 === 2) noise(c, cut, t, { at, len: 0.12, vol: 0.2, f: 1900, q: 0.7 }); noise(c, cut, t, { at, len: 0.035, vol: i % 2 ? 0.09 : 0.05, f: 9000 });
    if (bass[k]) { tone(c, cut, t, { f: hz(bass[k]), at, len: step * 1.5, vol: 0.34, type: "triangle" }); tone(c, cut, t, { f: hz(bass[k] - 12), at, len: step * 1.5, vol: 0.3 * v.low }); } if (lead[k]) for (const d of [0, 12]) tone(c, cut, t, { f: hz(lead[k] + d), at, len: step * 1.4, vol: d ? 0.04 : 0.11, type: "triangle" });
  }
  return 32 * step;
}
