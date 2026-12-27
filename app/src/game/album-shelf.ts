// The photos of the album. They are too large for the save, so they live in a database of this browser, next to it. They never leave the device.
import { ALBUM, type Shot } from "./album";

/** What the photo shows is kept too, so its title can be written in the language of now. */
export type Photo = { id: string; at: number; shot: Shot; /** The model in a photo of a car. */ model?: string; /** The garage as it was that day. */ garage: string; level: number; words: string; star: boolean; file: Blob; /** For the overview. */ small: Blob };

let base: Promise<IDBDatabase> | null = null;
const open = () => (base ??= new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("garage-album", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error("blocked"));
}).catch((e) => { base = null; throw e; }));
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open(); return new Promise((ok, no) => { const t = db.transaction("photos", mode), r = f(t.objectStore("photos")); t.oncomplete = () => ok(r.result); t.onabort = t.onerror = () => no(t.error ?? r.error); });
}
export const photos = {
  /** Newest first. */
  all: async () => ((await run("readonly", (s) => s.getAll())) as Photo[]).sort((a, b) => b.at - a.at),
  /** Throws "full" when the album is, and something else when the browser has no room. */
  async add(p: Photo) { if ((await run("readonly", (s) => s.count())) >= ALBUM.room) throw new Error("full"); await run("readwrite", (s) => s.put(p)); },
  change: (p: Photo) => run("readwrite", (s) => s.put(p)),
  drop: (id: string) => run("readwrite", (s) => s.delete(id)),
};

/** A small copy for the overview. */
export async function shrink(file: Blob, most = 360): Promise<Blob> {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url; await img.decode(); const k = Math.min(1, most / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, c.width, c.height); return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("empty photo"))), "image/jpeg", 0.86));
  } finally { URL.revokeObjectURL(url); }
}
