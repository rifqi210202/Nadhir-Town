// How the engine of each car sounds. Everything is worked out in the browser from the way the real engine fires, no recordings.
type Ctx = BaseAudioContext;
/** `red` is the highest speed in turns a minute, `pipe` the note the exhaust adds (a big car has a low one), `rough` how uneven it runs. */
export type Motor = { cylinders: number; red: number; pipe: number; rough: number; kind?: "v8" | "boxer" | "diesel" | "rotary"; turbo?: true };
/** An electric car hums, high and smooth. */
export const hum: Motor = { cylinders: 12, red: 12000, pipe: 420, rough: 0.02 };
export const motors: Record<string, Motor> = {
  "vw-beetle-1967": { cylinders: 4, red: 4600, pipe: 210, rough: 0.45, kind: "boxer" }, "mini-cooper-1965": { cylinders: 4, red: 6000, pipe: 260, rough: 0.22 },
  "toyota-kijang-1992": { cylinders: 4, red: 5400, pipe: 170, rough: 0.25 }, "vw-kombi-1965": { cylinders: 4, red: 4300, pipe: 180, rough: 0.5, kind: "boxer" },
  "honda-brio-2019": { cylinders: 4, red: 6600, pipe: 280, rough: 0.1 }, "fiat-500-1957": { cylinders: 2, red: 4800, pipe: 300, rough: 0.35 },
  "toyota-hilux-1988": { cylinders: 4, red: 4400, pipe: 140, rough: 0.3, kind: "diesel" }, "toyota-veloz-2022": { cylinders: 4, red: 6300, pipe: 230, rough: 0.1 },
  "suzuki-jimny-2018": { cylinders: 4, red: 6100, pipe: 240, rough: 0.18 }, "toyota-ae86": { cylinders: 4, red: 7700, pipe: 250, rough: 0.2 },
  "bmw-m3-e30": { cylinders: 4, red: 7300, pipe: 220, rough: 0.25 }, "toyota-fortuner-2016": { cylinders: 4, red: 4500, pipe: 120, rough: 0.2, kind: "diesel", turbo: true },
  "ford-mustang-1967": { cylinders: 8, red: 5600, pipe: 110, rough: 0.3, kind: "v8" }, "mazda-rx7-1993": { cylinders: 4, red: 8200, pipe: 320, rough: 0.12, kind: "rotary", turbo: true },
  "dodge-charger-1969": { cylinders: 8, red: 5200, pipe: 90, rough: 0.35, kind: "v8" }, "porsche-911-1973": { cylinders: 6, red: 7200, pipe: 240, rough: 0.3, kind: "boxer" },
  "nissan-skyline-r34": { cylinders: 6, red: 8000, pipe: 160, rough: 0.15, turbo: true }, "toyota-supra-1994": { cylinders: 6, red: 7200, pipe: 140, rough: 0.15, turbo: true },
  "ferrari-f40-1987": { cylinders: 8, red: 7800, pipe: 200, rough: 0.12, turbo: true }, "lamborghini-countach-1985": { cylinders: 12, red: 7500, pipe: 180, rough: 0.12 },
  "honda-mobilio-rs-2017": { cylinders: 4, red: 6800, pipe: 255, rough: 0.12 }, "toyota-fortuner-2026": { cylinders: 4, red: 4400, pipe: 112, rough: 0.16, kind: "diesel", turbo: true },
  "honda-cr-v-2026": { cylinders: 4, red: 6100, pipe: 190, rough: 0.07 }, "toyota-alphard-2026": { cylinders: 4, red: 6000, pipe: 150, rough: 0.06 },
  // The cars of the gacha.
  "ford-focus-2000": { cylinders: 4, red: 6750, pipe: 200, rough: 0.16 }, "nissan-240sx-1995": { cylinders: 4, red: 6900, pipe: 185, rough: 0.28, turbo: true },
  "bmw-540i-2001": { cylinders: 8, red: 6200, pipe: 130, rough: 0.14, kind: "v8" }, "buick-grand-national-1987": { cylinders: 6, red: 5000, pipe: 105, rough: 0.32, turbo: true },
  "subaru-wrx-sti-2009": { cylinders: 4, red: 6700, pipe: 165, rough: 0.6, kind: "boxer", turbo: true }, "plymouth-road-runner-1970": { cylinders: 8, red: 5500, pipe: 95, rough: 0.36, kind: "v8" },
  "ford-gran-torino-1972": { cylinders: 8, red: 5400, pipe: 100, rough: 0.33, kind: "v8" }, "chevrolet-chevelle-1970": { cylinders: 8, red: 5800, pipe: 85, rough: 0.38, kind: "v8" },
  "honda-nsx-2003": { cylinders: 6, red: 8300, pipe: 260, rough: 0.12 }, "dodge-charger-1970": { cylinders: 8, red: 6000, pipe: 80, rough: 0.42, kind: "v8", turbo: true },
  // The cars of the Ferrari dealer.
  "ferrari-308-1975": { cylinders: 8, red: 7700, pipe: 215, rough: 0.2 }, "ferrari-f355-1994": { cylinders: 8, red: 8500, pipe: 250, rough: 0.1 },
  "ferrari-daytona-1968": { cylinders: 12, red: 7700, pipe: 150, rough: 0.17 }, "ferrari-testarossa-1984": { cylinders: 12, red: 6800, pipe: 170, rough: 0.14, kind: "boxer" },
  "ferrari-purosangue-2022": { cylinders: 12, red: 8250, pipe: 140, rough: 0.08 }, "ferrari-458-2009": { cylinders: 8, red: 9000, pipe: 275, rough: 0.08 },
  "ferrari-250-gto-1962": { cylinders: 12, red: 7500, pipe: 195, rough: 0.22 }, "ferrari-enzo-2002": { cylinders: 12, red: 8200, pipe: 165, rough: 0.1 },
  "ferrari-laferrari-2013": { cylinders: 12, red: 9250, pipe: 178, rough: 0.07 },
};
/** An American V8 fires left and right in this uneven order, which is where its rumble comes from. */
const SIDES = [1, 0.35, 0.35, 1, 0.35, 1, 1, 0.35];

/** One full cycle of the engine, two turns, as the strengths of its overtones. */
export function overtones(m: Motor, count = 160): { real: Float32Array<ArrayBuffer>; imag: Float32Array<ArrayBuffer> } {
  const real = new Float32Array(count), imag = new Float32Array(count), sharp = m.kind === "diesel" ? 5 : m.kind === "rotary" ? 6 : 3.2;
  for (let n = 1; n < count; n++) {
    const fall = 1 / (1 + (n / (m.cylinders * sharp)) ** 2) / Math.sqrt(1 + n / m.cylinders);
    for (let c = 0; c < m.cylinders; c++) {
      const power = (m.kind === "v8" ? SIDES[c] : 1) * (1 + m.rough * Math.sin(c * 2.4 + 1)), late = (m.kind === "boxer" ? (c % 2) * 0.12 : 0) + m.rough * 0.05 * Math.sin(c * 5.1), at = (2 * Math.PI * n * (c + late)) / m.cylinders;
      real[n] += power * fall * Math.cos(at); imag[n] += power * fall * Math.sin(at);
    }
  }
  return { real, imag };
}
export const IDLE = 0.15;
/** Turns a minute for a place on the rev bar. */
export const turns = (m: Motor, rev: number) => { const idle = m.kind === "v8" ? 700 : 900; return idle + (m.red - idle) * Math.max(0, Math.min(1.05, (rev - IDLE) / (1 - IDLE))); };

export type Running = { /** The rev bar, how hard it pulls (0 to 1), where the car is on the road (0 to 1). */ set: (rev: number, load: number, place: number) => void; /** The bang from the exhaust at a shift. */ bang: () => void; stop: () => void };
const hisses = new WeakMap<Ctx, AudioBuffer>();
const hiss = (c: Ctx) => { let b = hisses.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hisses.set(c, b); } return b; };
const bend = Float32Array.from({ length: 257 }, (_, i) => Math.tanh(((i - 128) / 128) * 2.4));

/** Starts an engine. `loud` is 1 for the car of the player and less for the one on the far lane. A tuned engine is a little louder and rougher. */
/** Tires that spin on the road: rushing air through two narrow whistles. It stays silent until `set` is above 0. */
export function startSqueal(c: Ctx, to: AudioNode) {
  const air = c.createBufferSource(), out = c.createGain(), whistles = [[980, 14, 1], [1630, 18, 0.7], [420, 1.2, 0.12]].map(([f, q, v]) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.value = v; air.connect(b).connect(g).connect(out); return { b, f }; });
  air.buffer = hiss(c); air.loop = true; out.gain.value = 0; out.connect(to); air.start(); let last = 0;
  return {
    set(level: number) { if (!level && !last) return; last = level; const t = c.currentTime; out.gain.setTargetAtTime(level * 0.9, t, level ? 0.03 : 0.07); whistles.forEach(({ b, f }) => b.frequency.setTargetAtTime(f * (0.9 + level * 0.18 + 0.03 * Math.sin(t * 31)), t, 0.03)); },
    stop() { out.gain.setTargetAtTime(0, c.currentTime, 0.05); air.stop(c.currentTime + 0.4); },
  };
}
export function startMotor(c: Ctx, to: AudioNode, m: Motor, loud: number, stage: number): Running {
  const now = () => c.currentTime, gain = (v: number) => { const g = c.createGain(); g.gain.value = v; return g; }, filter = (type: BiquadFilterType, f: number, q: number, g = 0) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; return b; };
  const { real, imag } = overtones(m), osc = c.createOscillator(), push = gain(0.6), shape = c.createWaveShaper(), pipe = filter("peaking", m.pipe, 1.1, 9), box = filter("peaking", m.pipe * 2.7, 1.6, 5), open = filter("lowpass", 400, 0.7), low = filter("highpass", 45, 0.7), out = gain(0), side = c.createStereoPanner();
  osc.setPeriodicWave(c.createPeriodicWave(real, imag)); osc.frequency.value = turns(m, IDLE) / 120; shape.curve = bend;
  osc.connect(push).connect(shape).connect(pipe).connect(box).connect(open).connect(low).connect(out).connect(side).connect(to);
  // The gas that rushes out beats along with the engine.
  const air = c.createBufferSource(), rush = filter("bandpass", 900, 0.6), beat = gain(0.12), depth = gain(m.kind === "diesel" ? 0.5 : 0.25); air.buffer = hiss(c); air.loop = true; air.connect(rush).connect(beat).connect(open); osc.connect(depth).connect(beat.gain);
  const whistle = m.turbo ? c.createOscillator() : null, spin = gain(0); if (whistle) { whistle.type = "sine"; whistle.frequency.value = 2000; whistle.connect(spin).connect(out); whistle.start(); }
  osc.start(); air.start(now(), Math.random());
  const size = loud * (1 + stage * 0.05); let over = false;
  return {
    set(rev, load, place) {
      if (over) return; const t = now(), k = Math.max(0, Math.min(1, (rev - IDLE) / (1 - IDLE)));
      osc.frequency.setTargetAtTime(turns(m, rev) / 120, t, 0.025); push.gain.setTargetAtTime(0.35 + load * (0.6 + stage * 0.06), t, 0.04); open.frequency.setTargetAtTime(350 + load * 900 + k * (900 + load * 2600), t, 0.04);
      beat.gain.setTargetAtTime(0.06 + load * 0.16 + k * 0.1, t, 0.05); rush.frequency.setTargetAtTime(600 + k * 1800, t, 0.05); out.gain.setTargetAtTime(size * (0.08 + load * 0.05 + k * 0.05), t, 0.05); side.pan.setTargetAtTime(Math.max(-0.7, Math.min(0.7, (place - 0.5) * 1.4)), t, 0.1);
      if (whistle) { whistle.frequency.setTargetAtTime(1800 + k * 5200, t, 0.12); spin.gain.setTargetAtTime(k * load * 0.035, t, 0.15); }
    },
    bang() {
      if (over) return; const t = now();
      for (const [at, hard] of stage > 1 ? [[0.03, 1], [0.1, 0.6], [0.16, 0.35]] : [[0.03, 0.7]]) { const b = c.createBufferSource(), f = filter("lowpass", 1500, 1), g = gain(0); b.buffer = hiss(c); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(size * 0.5 * hard, t + at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.09); b.connect(f).connect(pipeOut()).connect(g).connect(side); b.start(t + at, Math.random()); b.stop(t + at + 0.12); }
      if (whistle) { const b = c.createBufferSource(), f = filter("bandpass", 5200, 1.2), g = gain(0); b.buffer = hiss(c); f.frequency.setTargetAtTime(2200, t, 0.09); g.gain.setValueAtTime(size * 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); b.connect(f).connect(g).connect(side); b.start(t, Math.random()); b.stop(t + 0.3); }   // the turbo lets go of its air
    },
    stop() { if (over) return; over = true; const t = now(); osc.frequency.setTargetAtTime(turns(m, IDLE) / 120, t, 0.25); open.frequency.setTargetAtTime(300, t, 0.2); out.gain.setTargetAtTime(0, t, 0.18); for (const x of [osc, air, whistle]) x?.stop(t + 1.2); },
  };
  function pipeOut() { return filter("peaking", m.pipe * 1.5, 1.2, 8); }
}
