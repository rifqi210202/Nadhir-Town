// Foto mobil dari model 3D-nya (mobil listrik, bensin, NASCAR, F1). Memotret itu berat, jadi: satu per satu, hanya yang sedang terlihat, menunggu gulirannya berhenti, lalu disimpan di HP supaya lain kali langsung tampil.
import { Directory, File, Paths } from "expo-file-system";
import { sha256 } from "@noble/hashes/sha2.js";
import { shotBlob } from "@ui/ev-shots";
import { still } from "../web/panjang";
import { siap } from "./foto-siap";
import { evSheet } from "@ui/car-layers";

/** Foto mobil dengan cat asli dan tanpa part tambahan sudah ada di dalam APK (scripts/foto.mjs). */
const bawaan = new Map<string, number>(Object.entries(siap).map(([model, [paint, foto]]) => [evSheet({ model, paint }, "show"), foto]));
export type Foto = { uri: string } | number;

const made = new Map<string, string>(), none = new Set<string>(); let folder: Directory | null = null;
// Ganti angkanya kalau bentuk atau warna model mobil berubah.
const home = () => { if (!folder) { folder = new Directory(Paths.cache, "foto-1"); if (!folder.exists) folder.create({ intermediates: true, idempotent: true }); } return folder; };
const file = (name: string) => new File(home(), `${Array.from(sha256(new TextEncoder().encode(name)).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("")}.webp`);
/** Alamat foto yang sudah pernah dibuat. */
export const fotoBawaan = (name: string) => bawaan.get(name);
export function readyFoto(name: string): Foto | undefined { const had = made.get(name); if (had) return { uri: had }; if (none.has(name)) return undefined; try { const f = file(name); if (f.exists && f.size > 200) { made.set(name, f.uri); return { uri: f.uri }; } } catch {} none.add(name); return undefined; }

const line: { name: string; tell: Set<(foto: Foto) => void> }[] = []; let busy = false;
const pause = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
/** Minta sebuah foto. Hasilnya fungsi untuk membatalkan: yang sudah tidak terlihat tidak jadi dipotret. */
export function askFoto(name: string, tell: (foto: Foto) => void) {
  let j = line.find((x) => x.name === name); if (!j) line.push((j = { name, tell: new Set() })); j.tell.add(tell); void work();
  return () => { j.tell.delete(tell); if (!j.tell.size) { const i = line.indexOf(j); if (i >= 0) line.splice(i, 1); } };
}
async function work() {
  if (busy) return; busy = true; await pause(30);
  while (line.length) {
    const left = 300 - still(); if (left > 0) { await pause(left); continue; }
    const j = line[0]; try { const b = (await shotBlob(j.name)) as unknown as { bytes: Uint8Array }, f = file(j.name); if (!f.exists) f.create(); f.writeSync(b.bytes); made.set(j.name, f.uri); j.tell.forEach((t) => t({ uri: f.uri })); } catch (e) { console.warn("foto", j.name, String(e)); }
    const i = line.indexOf(j); if (i >= 0) line.splice(i, 1); await pause(50);
  }
  busy = false;
}
