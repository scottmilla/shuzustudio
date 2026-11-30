import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lasur-paper flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center text-ink">
      <h1 className="font-display text-4xl">Not here</h1>
      <p className="text-lg text-ink/75">This piece has wandered off.</p>
      <Link href="/" className="rounded-organic border border-ink/30 px-6 py-2 hover:bg-cream/60">
        Back to Studio Shuzu
      </Link>
    </main>
  );
}
