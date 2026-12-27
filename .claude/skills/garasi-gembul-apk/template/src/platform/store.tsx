// Pengganti app/src/game/store.tsx. Belum ada: pesan toast, suara, dan pesan kesalahan (salin `messages` dari versi web).
import { GameError, type Actions, type ErrorCode, type Input, type Outcome, type State } from "@game/engine";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { api, type Loaded } from "./api";

type Store = { state: State; error: ErrorCode | null; act: <K extends keyof Actions>(action: K, input: Input<K>, tag?: string) => Outcome | null };
const Ctx = createContext<Store | null>(null);
export const useGame = () => { const s = useContext(Ctx); if (!s) throw new Error("No game"); return s; };

export function GameProvider({ children, fallback }: { children: ReactNode; fallback: (status: "none" | "broken", create: (name: string) => void) => ReactNode }) {
  const [loaded, setLoaded] = useState<Loaded>(api.load), [error, setError] = useState<ErrorCode | null>(null), last = useRef({ tag: "", at: 0 });
  const act = useCallback<Store["act"]>((action, input, tag) => {
    // Ketuk ganda adalah satu keinginan, bukan dua.
    const key = tag ?? action, at = performance.now(); if (last.current.tag === key && at - last.current.at < 600) return null; last.current = { tag: key, at };
    try { const { state, ...out } = api.act(action, input); setLoaded({ status: "ready", state }); setError(null); return out; }
    catch (e) { if (!(e instanceof GameError)) throw e; setError(e.code); return null; }
  }, []);
  if (loaded.status !== "ready") return fallback(loaded.status, (name) => setLoaded({ status: "ready", state: api.create(name) }));
  return <Ctx value={{ state: loaded.state, error, act }}>{children}</Ctx>;
}
/** Jam yang berjalan. Waktu game dihitung dari jam, bukan dari penghitung yang harus terus menyala. */
export function useNow(every = 250) {
  const [now, set] = useState(api.now); useEffect(() => { const id = setInterval(() => set(api.now()), every); return () => clearInterval(id); }, [every]); return now;
}
