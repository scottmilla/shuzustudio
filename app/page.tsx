import Link from "next/link";
import AstralSky from "@/components/three/AstralSky";
import Hero from "@/components/ui/Hero";
import PieceShowcase from "@/components/furniture/PieceShowcase";
import { pieces } from "@/lib/furniture";

export default function Home() {
  return (
    <main>
      <AstralSky />
      <Hero
        image="/banner.jpg"
        imageAlt="Hand-carved wood, gouge marks sweeping out in rows from a centre line"
        title="Studio Shuzu"
        tagline="Solid wood furniture crafted by hand. Combining Japanese joinery and hand tool methods with western, Anthroposophical design. Located on the eastern shore of Maryland."
      />

      <section id="work" aria-label="Furniture" className="scroll-mt-0">
        {pieces.map((piece) => (
          <PieceShowcase key={piece.slug} piece={piece} />
        ))}
      </section>

      <footer className="px-4 pt-10 pb-14 text-center text-sm tracking-[0.2em] text-cream/50 uppercase">
        <Link href="/contact" className="mb-5 inline-block text-cream/80 underline-offset-8 hover:underline">
          Contact
        </Link>
        <p>Studio Shuzu · made in the workshop</p>
      </footer>
    </main>
  );
}
