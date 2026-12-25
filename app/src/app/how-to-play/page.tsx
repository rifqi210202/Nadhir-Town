import type { Metadata } from "next";
import { Guide } from "@/components/game/landing";
export const metadata: Metadata = { title: "Cara bermain" };
export default function Page() { return <Guide />; }
