// Sama dengan versi web. Jamnya cukup berganti sekali sedetik, karena layar game hanya menampilkan sampai detik.
import { useEffect, useState } from "react";
import { api } from "@/game/api";
export * from "asli:@/game/store";
export function useNow(every = 1000) { const [now, set] = useState(() => api.now()); useEffect(() => { const id = setInterval(() => set(api.now()), every); return () => clearInterval(id); }, [every]); return now; }
