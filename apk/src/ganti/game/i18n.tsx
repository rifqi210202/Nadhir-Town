// Isi sama dengan versi web. Bedanya: bahasanya langsung dibaca saat app dibuka, dan kata "browser" menjadi "HP".
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { shared } from "../../platform/kotak";
export type Lang = "id" | "en";
export type Text = readonly [id: string, en: string];
type T = (id: string, en: string) => string;
const kept = new Map<string, string>();
/** Kalimat tentang papan ketik dan tetikus tidak berguna di HP. */
const keys = /papan ketik:|keyboard|space bar|pakai spasi|klik kanan|right-click/i;
const touch = (s: string) => s.replace(/ atau klik kanan| or right-click/, "").replace(/[^.]+\.\s*/g, (x) => (keys.test(x) ? "" : x)).trim();
const phone = (s: string, en = false) => { if (keys.test(s)) s = touch(s); if (!s.includes("rowser")) return s; let v = kept.get(s); if (!v) { v = s.replace(/Coba browser lain, atau keluar dari mode penyamaran\./, "Periksa ruang penyimpanan HP-mu.").replace(/Try another browser, or leave private browsing\./, "Check the storage of your phone.").replace(/buka game di browser lain/, "periksa ruang penyimpanan HP-mu").replace(/open the game in another browser/, "check the storage of your phone").replace(/di browser atau perangkat lain/, "di HP lain atau di versi web").replace(/in another browser or on another device/, "on another phone or in the web version").replace(/Menghapus data browser/, "Menghapus data aplikasi").replace(/Clearing browser data/, "Clearing the app data").replace(/Browser ini|Browser(?= menolak)/, "HP ini").replace(/browser ini/g, "HP ini").replace(/The browser/, "This phone").replace(/([Tt])his browser/g, "$1his phone").replace(/, or this is a private window/, "").replace(/[Bb]rowsers?/g, en ? "phone" : "HP"); kept.set(s, v); } return v; };
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: T }>({ lang: "id", setLang: () => {}, t: (id) => phone(id) });
export const useLang = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(() => (shared.getString("garage-lang") === "en" ? "en" : "id")), setLang = (l: Lang) => { set(l); shared.set("garage-lang", l); }, t = useCallback<T>((id, en) => phone(lang === "id" ? id : en, lang === "en"), [lang]);
  return <Ctx value={{ lang, setLang, t }}>{children}</Ctx>;
}
export const uid = () => crypto.randomUUID();
