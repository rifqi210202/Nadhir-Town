// Pengganti app/src/game/api.ts: fungsi dan perilakunya sama, tempat simpannya MMKV.
// Belum ada: gambar livery milik pemain (pictures.ts). Tambahkan saat membuat livery dan Cadangkan.
import { GameError, newGame, run, type Actions, type Input, type Outcome, type State } from "@game/engine";
import { makeBackup, readBackup } from "@game/save";
import { randomUUID } from "expo-crypto";
import { disk } from "./disk";

const KEY = "garage-save-v1";
export type Loaded = { status: "none" } | { status: "broken" } | { status: "ready"; state: State };

/** readBackup memeriksa seluruh simpanan dan melengkapi kolom baru, jadi simpanan dari versi lama tetap terbuka. */
function read(): Loaded {
  const text = disk.getString(KEY); if (!text) return { status: "none" };
  try { const kept = readBackup(makeBackup(JSON.parse(text) as State, Date.now()), Date.now()); return kept ? { status: "ready", state: kept.state } : { status: "broken" }; } catch { return { status: "broken" }; }
}
const write = (s: State) => disk.set(KEY, JSON.stringify(s));
/** Simpanan yang tidak terbaca tidak dihapus, hanya dipindah. */
const keepBroken = () => { const text = disk.getString(KEY); if (text && read().status === "broken") disk.set(`${KEY}-broken`, text); };

export const api = {
  now: () => Date.now(),
  load: read,
  create(name: string): State { const s = newGame(name.trim(), randomUUID); write(s); return s; },
  act<K extends keyof Actions>(action: K, input: Input<K>): { state: State } & Outcome {
    const now = read(); if (now.status !== "ready") throw new GameError("gone");
    const out = run(now.state, action, input, api.now()); write(out.state); return out;
  },
  restore(s: State) { keepBroken(); write(s); },
  reset() { keepBroken(); disk.remove(KEY); },
};
