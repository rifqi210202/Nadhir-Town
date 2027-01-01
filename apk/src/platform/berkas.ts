// Berkas: aset di dalam APK, membagikan, menyimpan ke folder HP, dan memilih berkas.
import { Asset } from "expo-asset";
import { getDocumentAsync } from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { fileOf } from "../web/assets";
import { GemFile, type GemBlob } from "../web/dom";

export async function readAsset(url: string | number): Promise<Uint8Array> { const id = typeof url === "number" ? url : fileOf(url); if (id === undefined) throw new Error(`tidak ada: ${url}`); const a = await Asset.fromModule(id).downloadAsync(); return new File(a.localUri ?? a.uri).bytes(); }
const temp = (name: string, data: string | Uint8Array) => { const d = new Directory(Paths.cache, "kirim"); if (!d.exists) d.create({ intermediates: true, idempotent: true }); const f = new File(d, name.replace(/[^\p{L}\p{N}._ -]/gu, "-")); if (f.exists) f.delete(); f.create(); f.writeSync(data); return f; };
const typeOf = (name: string) => (/\.png$/i.test(name) ? "image/png" : /\.jpe?g$/i.test(name) ? "image/jpeg" : /\.txt$/i.test(name) ? "text/plain" : /\.json$/i.test(name) ? "application/json" : "application/octet-stream");
/** Membuka pilihan berbagi milik Android: WhatsApp, Drive, dan lainnya. */
export async function share(name: string, data: string | Uint8Array) { await Sharing.shareAsync(temp(name, data).uri, { mimeType: typeOf(name), dialogTitle: name }); }
/** Pemain memilih foldernya. Dimulai dari Documents, karena Android melarang folder akar dan Download dipilih. False kalau dibatalkan. */
export async function saveTo(name: string, data: string | Uint8Array) { let d: Directory; try { d = await Directory.pickDirectoryAsync("content://com.android.externalstorage.documents/document/primary%3ADocuments"); } catch { return false; } d.createFile(name, typeOf(name)).writeSync(data); return true; }
export const shareBlob = (name: string, b: GemBlob) => share(name, b.bytes);
export async function pick(accept: string, multiple = false): Promise<GemFile[]> {
  const kinds = accept.split(",").map((x) => x.trim()).filter((x) => x.includes("/")), r = await getDocumentAsync({ type: /json|text/.test(accept) || !kinds.length ? "*/*" : kinds, multiple, copyToCacheDirectory: true }); if (r.canceled) return [];
  return Promise.all(r.assets.map(async (a) => new GemFile([await new File(a.uri).bytes()], a.name, { type: a.mimeType ?? typeOf(a.name) })));
}
export const copyText = async (_: string) => {};
