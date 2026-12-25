import type { Metadata } from "next";
import { Play } from "@/components/game/play";
export const metadata: Metadata = { title: "Garasi" };
export default function Page() { return <Play />; }
