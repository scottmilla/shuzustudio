import Link from "next/link";

/** The wordmark and nav, floating over whatever page it sits on */
export default function SiteHeader({ tone = "light" }: { tone?: "light" | "dark" }) {
  const color = tone === "light" ? "text-cream" : "text-ink";
  return (
    <header className={`absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-8 sm:py-6 ${color}`}>
      <Link href="/" className="font-display text-lg tracking-wide sm:text-xl">
        Studio Shuzu
      </Link>
      <nav className="flex items-center gap-5 text-sm tracking-[0.18em] uppercase sm:gap-8">
        <Link href="/#work" className="opacity-85 transition-opacity hover:opacity-100">
          Work
        </Link>
        <Link href="/contact" className="opacity-85 transition-opacity hover:opacity-100">
          Contact
        </Link>
        <span className="hidden opacity-50 sm:inline" title="The shop is coming">
          Shop soon
        </span>
      </nav>
    </header>
  );
}
