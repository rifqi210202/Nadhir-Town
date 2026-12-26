"use client";
import { useEffect, useState } from "react";

type Saver = { save: (f: { filename: string; data: Blob }) => Promise<unknown> };
type Host = { use: (name: string) => Promise<Saver | null> };
/** How this page may hand over a file. Inside Claude only through the viewer's own save dialog, elsewhere as a normal download. undefined while we wait, null when it cannot. */
export function useSaver() {
  const [saver, setSaver] = useState<Saver | null>();
  useEffect(() => {
    let on = true; const host = (window as { claude?: Host }).claude;
    if (host?.use) host.use("downloads").then((x) => { if (on) setSaver(() => x); }, () => { if (on) setSaver(null); });
    else setSaver({ save: async ({ filename, data }) => { const a = document.createElement("a"), url = URL.createObjectURL(data); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); } });
    return () => { on = false; };
  }, []);
  return saver;
}
