// Akun di HP ini saja. Satu akun = satu berkas: ID, sidik kata sandi, dan seluruh isi garasinya. Berkasnya bisa dibawa ke HP lain.
// Kata sandinya sendiri tidak pernah ditulis, hanya sidiknya, jadi kata sandi yang lupa tidak bisa dibaca kembali.
import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { newGame, type State } from "@game/engine";
import { makeBackup, readBackup } from "@game/save";
import { getRandomBytes, randomUUID } from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";
import { AppState } from "react-native";
import { box, dump, fill, onChange, openBox, shared } from "./kotak";

const MARK = "garasi-gembul-akun", SAVE = "garage-save-v1", PICTURE = "garage-livery-", ROUNDS = 6000;
export type Account = { app: typeof MARK; v: 1; id: string; salt: string; hash: string; rounds: number; made: number; played: number; data: Record<string, string> };
export type Trouble = "id" | "password" | "taken" | "missing" | "wrong" | "file" | "room";
export class AccountError extends Error { constructor(public why: Trouble) { super(why); } }

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join(""), unhex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16));
/** Nama berkas: huruf besar dan kecil dianggap sama. */
export const keyOf = (id: string) => hex(sha256(new TextEncoder().encode(id.trim().toLowerCase()))).slice(0, 24);
export const goodId = (id: string) => /^[\p{L}\p{N}_]{3,20}$/u.test(id.trim()), goodPassword = (p: string) => p.length >= 4 && p.length <= 64;
const folder = () => { const d = new Directory(Paths.document, "akun"); if (!d.exists) d.create({ intermediates: true, idempotent: true }); return d; };
const fileOf = (key: string) => new File(folder(), `${key}.gembul`);
const stamp = async (password: string, salt: string, rounds: number) => hex(await pbkdf2Async(sha256, new TextEncoder().encode(password.normalize("NFKC")), unhex(salt), { c: rounds, dkLen: 32, asyncTick: 24 }));

function parse(text: string): Account | null {
  try { const a = JSON.parse(text) as Account; return a.app === MARK && a.v === 1 && goodId(a.id) && /^[0-9a-f]{32}$/.test(a.salt) && /^[0-9a-f]{64}$/.test(a.hash) && Number.isInteger(a.rounds) && a.rounds >= 1000 && a.rounds <= 1_000_000 && typeof a.data === "object" && a.data && Object.values(a.data).every((x) => typeof x === "string") ? a : null; } catch { return null; }
}
const readFile = (f: File): Account | null => { try { return f.exists ? parse(f.textSync()) : null; } catch { return null; } };
/** Ditulis ke berkas sementara dulu, supaya baterai yang habis di tengah jalan tidak merusak berkas lama. */
function writeFile(a: Account) { const key = keyOf(a.id), spare = new File(folder(), `${key}.baru`), text = JSON.stringify(a); if (!spare.exists) spare.create(); spare.writeSync(text); const f = fileOf(key); if (f.exists) f.delete(); spare.moveSync(f); }
function find(id: string) { const key = keyOf(id), a = readFile(fileOf(key)); if (a) return a; const spare = readFile(new File(folder(), `${key}.baru`)); if (spare) writeFile(spare); return spare; }

let now: Account | null = null, timer: ReturnType<typeof setTimeout> | undefined;
export const current = () => now;
export const lastId = () => shared.getString("akun-terakhir") ?? "", remembered = () => shared.getString("akun-ingat") ?? "";
export type Brief = { id: string; played: number; level: number };
export const accounts = (): Brief[] => { const out: Brief[] = []; for (const f of folder().list()) if (f instanceof File && f.name.endsWith(".gembul")) { const a = readFile(f); if (a) { let level = 1; try { level = JSON.parse(a.data[SAVE] ?? "{}").level ?? 1; } catch {} out.push({ id: a.id, played: a.played, level }); } } return out.sort((a, b) => b.played - a.played); };

/** Menyalin isi garasi ke berkas akun. */
export function flush() { clearTimeout(timer); timer = undefined; if (!now) return; now = { ...now, played: Date.now(), data: dump() }; try { writeFile(now); } catch (e) { console.warn("berkas akun", e); } }
onChange(() => { timer ??= setTimeout(flush, 3000); }); AppState.addEventListener("change", (s) => { if (s !== "active" && timer) flush(); });

function enter(a: Account, remember: boolean) {
  const key = keyOf(a.id); openBox(key); now = a;
  // MMKV lebih baru daripada berkasnya kalau app tertutup sebelum sempat menyalin.
  if (box.getItem(SAVE) === null || shared.getString(`akun-buat-${key}`) !== String(a.made)) { fill(a.data); shared.set(`akun-buat-${key}`, String(a.made)); }
  shared.set("akun-terakhir", a.id); if (remember) shared.set("akun-ingat", a.id); else shared.remove("akun-ingat"); flush();
}
const first = (id: string) => { const s = newGame(id.trim(), () => randomUUID()); return { [SAVE]: JSON.stringify(s) }; };
async function make(id: string, password: string, data: Record<string, string>): Promise<Account> { const salt = hex(getRandomBytes(16)); return { app: MARK, v: 1, id: id.trim(), salt, hash: await stamp(password, salt, ROUNDS), rounds: ROUNDS, made: Date.now(), played: Date.now(), data }; }
export async function register(id: string, password: string, remember: boolean, data?: Record<string, string>) {
  if (!goodId(id)) throw new AccountError("id"); if (!goodPassword(password)) throw new AccountError("password"); if (find(id)) throw new AccountError("taken");
  const a = await make(id, password, data ?? first(id)); try { writeFile(a); } catch { throw new AccountError("room"); } enter(a, remember);
}
export async function login(id: string, password: string, remember: boolean) { const a = find(id); if (!a) throw new AccountError("missing"); if ((await stamp(password, a.salt, a.rounds)) !== a.hash) throw new AccountError("wrong"); enter(a, remember); }
/** Membuka lagi akun yang diingat, tanpa mengetik kata sandi. */
export function resume() { const id = remembered(), a = id ? find(id) : null; if (!a) return false; enter(a, true); return true; }
/** Dipanggil sebelum halaman masuk muncul, supaya akunnya tidak ditawarkan tanpa kata sandi. */
export const forget = () => { shared.remove("akun-ingat"); };
export function logout() { flush(); shared.remove("akun-ingat"); now = null; openBox(null); }
export async function changePassword(old: string, next: string) {
  const me = now; if (!me) return; if ((await stamp(old, me.salt, me.rounds)) !== me.hash) throw new AccountError("wrong"); if (!goodPassword(next)) throw new AccountError("password");
  const salt = hex(getRandomBytes(16)), hash = await stamp(next, salt, ROUNDS); if (now?.id !== me.id) return; now = { ...now, salt, hash, rounds: ROUNDS }; flush();
}

/** Isi berkas yang dibawa ke HP lain. */
export function exportText(id: string) { if (now && keyOf(now.id) === keyOf(id)) flush(); const a = find(id); if (!a) throw new AccountError("missing"); return { name: `garasi-gembul-${a.id}.json`, text: JSON.stringify(a) }; }
export type Found = { kind: "account"; account: Account; taken: boolean } | { kind: "backup"; name: string; data: Record<string, string> };
/** Membaca berkas akun, atau cadangan dari versi web. */
export function readImport(text: string): Found {
  const a = parse(text); if (a) { const s = a.data[SAVE]; if (s) { let state: State; try { state = JSON.parse(s); } catch { throw new AccountError("file"); } if (!readBackup(makeBackup(state, Date.now()), Date.now())) throw new AccountError("file"); } return { kind: "account", account: a, taken: !!find(a.id) }; }
  const b = readBackup(text, Date.now()); if (!b) throw new AccountError("file");
  return { kind: "backup", name: b.state.name, data: { [SAVE]: JSON.stringify(b.state), ...Object.fromEntries(Object.entries(b.pictures ?? {}).map(([id, x]) => [PICTURE + id, x])) } };
}
/** Memasang akun dari berkas. Kata sandinya kata sandi akun itu, jadi harus cocok dulu. */
export async function importAccount(a: Account, password: string, remember: boolean) { if ((await stamp(password, a.salt, a.rounds)) !== a.hash) throw new AccountError("wrong"); const fresh = { ...a, made: Date.now() }; try { writeFile(fresh); } catch { throw new AccountError("room"); } enter(fresh, remember); }
