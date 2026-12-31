// Suara lewat mesin audio Android (Oboe). sound.ts, synth.ts, dan motors.ts dari versi web dipakai apa adanya.
import { AudioContext as Native } from "react-native-audio-api";

type Any = Record<string, any>;
/** Lagu milik pemain: dibaca utuh lalu diputar. */
class Player { paused = true; duration = NaN; volume = 1; preload = ""; onplaying: any; onended: any; onerror: any; onloadedmetadata: any; private url = ""; private buf: any = null; private node: any = null; private at = 0; private from = 0; out: any = null; ctx: any = null;
  get src() { return this.url; } set src(u: string) { this.stop(); this.url = u; this.buf = null; this.at = 0; if (u) this.read().then((b) => { this.duration = b.duration; this.onloadedmetadata?.(); }, () => this.onerror?.()); }
  private async read() { if (this.buf) return this.buf; const u = this.url, { bytesOf } = require("../web/dom"), b = await bytesOf(u), c = this.ctx ?? probe(), d = await c.decodeAudioData(await b.arrayBuffer()); if (u !== this.url) throw new Error("ganti lagu"); return (this.buf = d); }
  get currentTime() { return this.node ? this.ctx.currentTime - this.from : this.at; } set currentTime(t: number) { const on = !this.paused; this.stop(); this.at = t; if (on) void this.play(); }
  private stop() { if (this.node) { this.at = this.currentTime; this.node.onEnded = null; try { this.node.stop(); this.node.disconnect(); } catch {} this.node = null; } this.paused = true; }
  pause() { this.stop(); } async play() { if (!this.paused || !this.ctx) return; this.paused = false; const b = await this.read(); if (this.paused || this.node) return; const n = this.ctx.createBufferSource(); n.buffer = b; n.connect(this.out); n.onEnded = () => { if (this.node !== n) return; this.node = null; this.at = 0; this.paused = true; this.onended?.(); }; if (this.at >= b.duration) this.at = 0; n.start(this.ctx.currentTime, this.at); this.from = this.ctx.currentTime - this.at; this.node = n; this.onplaying?.(); }
  load() {} removeAttribute() { this.src = ""; } addEventListener() {} removeEventListener() {} setAttribute() {} }
let quiet: any = null; const probe = () => (quiet ??= new Native());
class Ctx extends Native {
  createDynamicsCompressor() { const g: Any = this.createGain(); g.gain.value = 0.8; return g; }
  // @ts-expect-error pemutar buatan sendiri, bukan elemen audio
  createMediaElementSource(el: Player) { const g = this.createGain(); el.ctx = this; el.out = g; return g; }
}
export function install() { const g = globalThis as Any; g.AudioContext = Ctx; g.Audio = Player; g.makeAudio = () => new Player(); }
