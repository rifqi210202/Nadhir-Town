// Pengganti app/src/game/i18n.tsx: isinya sama, bahasanya disimpan di MMKV.
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { disk } from "./disk";

export type Lang = "id" | "en";
type T = (id: string, en: string) => string;
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: T }>({ lang: "id", setLang: () => {}, t: (id) => id });
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>(() => (disk.getString("garage-lang") === "en" ? "en" : "id"));
  const setLang = (l: Lang) => { set(l); disk.set("garage-lang", l); };
  const t = useCallback<T>((id, en) => (lang === "id" ? id : en), [lang]);
  return <Ctx value={{ lang, setLang, t }}>{children}</Ctx>;
}
