import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-[var(--l-page)] p-6">
      <h1 className="wide text-xl">Garage game</h1>
      <p className="mt-2 text-muted">Screens are built next. Until then, see the <Link className="text-accent underline" href="/design">components</Link>.</p>
    </main>
  );
}
