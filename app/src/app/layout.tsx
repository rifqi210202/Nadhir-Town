import type { Metadata, Viewport } from "next";
import { LangProvider } from "@/game/i18n";
import "@/styles/globals.css";

// Working title. replica-brand picks the real name.
export const metadata: Metadata = { title: { default: "Garasi Gembul", template: "%s | Garasi Gembul" }, description: "Kerjakan servis, koleksi mobil gembul, cat, dan balapan." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body className="font-sans text-base"><LangProvider>{children}</LangProvider></body></html>;
}
