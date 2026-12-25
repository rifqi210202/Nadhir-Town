"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="mx-auto max-w-160 px-4 py-12"><h1 className="wide text-xl">Ada yang macet</h1><p className="mt-2 mb-4 text-muted">Garasimu tetap tersimpan. Coba buka lagi. <span lang="en">Something went wrong, your save is safe.</span></p><Button onClick={reset}>Buka lagi</Button></main>;
}
