import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PhotoGallery from "@/components/furniture/PhotoGallery";
import BackKnob from "@/components/ui/BackKnob";
import SiteHeader from "@/components/ui/SiteHeader";
import Tag from "@/components/ui/Tag";
import { getPiece, pieces } from "@/lib/furniture";

export function generateStaticParams() {
  return pieces.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/furniture/[slug]">): Promise<Metadata> {
  const piece = getPiece((await params).slug);
  if (!piece) return {};
  return {
    title: piece.name,
    description: piece.summary,
    openGraph: { images: piece.photos[0] ? [piece.photos[0].src] : [] },
  };
}

export default function PiecePage({ params }: PageProps<"/furniture/[slug]">) {
  return (
    <main className="lasur-paper relative min-h-svh text-ink">
      <SiteHeader tone="dark" />
      <Suspense fallback={null}>
        <PieceDetail params={params} />
      </Suspense>
    </main>
  );
}

async function PieceDetail({ params }: { params: Promise<{ slug: string }> }) {
  const piece = getPiece((await params).slug);
  if (!piece) notFound();

  const facts: [string, string][] = [
    ["Made", String(piece.year)],
  ];
  if (piece.finish) facts.unshift(["Finish", piece.finish]);
  if (piece.woods.length) facts.unshift(["Wood", piece.woods.join(", ")]);
  if (piece.dimensions) {
    const { width, depth, height } = piece.dimensions;
    facts.push(["Size", `${width}″ W × ${depth}″ D × ${height}″ H`]);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-8 sm:pt-32">
        <BackKnob href="/#work" label="Back to the furniture" />

        <header className="mt-6 grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-end">
          <div>
            <p className="text-xs tracking-[0.3em] text-ember uppercase">{piece.type}</p>
            <h1 className="font-display mt-2 text-4xl leading-tight text-balance sm:text-5xl">{piece.name}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/85 sm:text-xl">{piece.summary}</p>
            {piece.story?.map((para) => (
              <p key={para} className="mt-4 max-w-xl leading-relaxed text-ink/75">
                {para}
              </p>
            ))}
          </div>
          <dl className="rounded-organic grid grid-cols-2 gap-4 border border-ink/10 bg-cream/55 p-6 backdrop-blur-sm">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs tracking-[0.2em] text-ink/55 uppercase">{k}</dt>
                <dd className="mt-1">{v}</dd>
              </div>
            ))}
            <div className="col-span-2 flex flex-wrap gap-2 pt-1">
              {piece.status === "available" && piece.price ? <Tag tone="paper">Available · ${piece.price}</Tag> : null}
              {piece.status === "sold" ? <Tag tone="paper">Sold</Tag> : null}
              {piece.status === "portfolio" ? <Tag tone="paper">From the portfolio</Tag> : null}
              {piece.status === "retired" ? <Tag tone="paper">Retired design</Tag> : null}
            </div>
            {piece.statusNote ? <div className="col-span-2 -mt-2 text-sm text-ink/65">{piece.statusNote}</div> : null}
          </dl>
        </header>

        <section aria-label="Photographs" className="mt-14">
          <PhotoGallery photos={piece.photos} />
        </section>
    </div>
  );
}
