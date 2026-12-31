// Rak berkas besar milik akun (foto album dan lagu), pengganti basis data browser. Tiap barang satu berkas data dan satu berkas keterangan.
import { Directory, File, Paths } from "expo-file-system";
import { current, keyOf } from "../platform/akun";
import { GemBlob } from "../web/dom";
export function shelfOf<T extends { id: string }>(name: string, blobs: (keyof T & string)[]) {
  const home = () => { const a = current(); if (!a) throw new Error("belum masuk"); const d = new Directory(Paths.document, "akun", `${keyOf(a.id)}-${name}`); if (!d.exists) d.create({ intermediates: true, idempotent: true }); return d; }, safe = (id: string) => id.replace(/[^\w-]/g, "_"), put = (f: File, x: string | Uint8Array) => { if (f.exists) f.delete(); f.create(); f.writeSync(x); };
  return {
    async all(): Promise<T[]> { const d = home(), out: T[] = []; for (const f of d.list()) if (f instanceof File && f.name.endsWith(".json")) try { const x = JSON.parse(await f.text()); for (const b of blobs) x[b] = new GemBlob([await new File(d, `${safe(x.id)}.${b}`).bytes()], { type: x[`${b}-type`] }); out.push(x); } catch (e) { console.warn("rak", e); } return out; },
    async count() { return home().list().filter((f) => f.name.endsWith(".json")).length; },
    async put(x: T) { const d = home(), info: any = { ...x }; for (const b of blobs) { const v = x[b] as unknown as GemBlob; put(new File(d, `${safe(x.id)}.${b}`), v.bytes); info[`${b}-type`] = v.type; delete info[b]; } put(new File(d, `${safe(x.id)}.json`), JSON.stringify(info)); },
    async drop(id: string) { const d = home(); for (const e of ["json", ...blobs]) { const f = new File(d, `${safe(id)}.${e}`); if (f.exists) f.delete(); } },
  };
}
