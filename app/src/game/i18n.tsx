"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "id" | "en";
/** Indonesian first, English second. Both live next to each other so neither is forgotten. */
export type Text = readonly [id: string, en: string];
type T = (id: string, en: string) => string;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: T }>({ lang: "en", setLang: () => {}, t: (_, en) => en });
export const useLang = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>("id");
  useEffect(() => { try { if (localStorage.getItem("garage-lang") === "en") set("en"); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem("garage-lang", l); } catch {} };
  const t = useCallback<T>((id, en) => (lang === "id" ? id : en), [lang]);
  return <Ctx value={{ lang, setLang, t }}>{children}</Ctx>;
}

/** randomUUID only exists on https and localhost, and a phone on the same wifi is neither. */
export const uid = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
