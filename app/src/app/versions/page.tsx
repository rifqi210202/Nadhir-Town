import type { Metadata } from "next";
import { Versions } from "@/components/game/landing";
export const metadata: Metadata = { title: "Riwayat versi" };
export default function Page() { return <Versions />; }
