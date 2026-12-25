import Link from "next/link";
export default function NotFound() {
  return <main className="mx-auto max-w-160 px-4 py-12"><h1 className="wide text-xl">Halaman ini tidak ada</h1><p className="mt-2 text-muted">Mungkin alamatnya salah ketik. <span lang="en">This page does not exist.</span></p><Link href="/" className="mt-4 inline-flex h-11 items-center font-semibold text-accent underline">Ke halaman depan</Link></main>;
}
