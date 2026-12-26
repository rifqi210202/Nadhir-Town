import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Guide, Landing, Versions } from "@/components/game/landing";
import { Play } from "@/components/game/play";
import { LangProvider } from "@/game/i18n";

// Some frames block storage. The preview then still runs, but forgets everything on reload.
try { localStorage.setItem("garage-probe", "1"); localStorage.removeItem("garage-probe"); } catch {
  const m = new Map<string, string>();
  Object.defineProperty(window, "localStorage", { value: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } });
}
function App() {
  const [at, set] = useState(location.hash);
  useEffect(() => { const f = () => { set(location.hash); scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return at === "#play" ? <Play /> : at === "#how-to-play" ? <Guide /> : at === "#versions" ? <Versions /> : <Landing />;
}
createRoot(document.getElementById("root")!).render(<LangProvider><App /></LangProvider>);
