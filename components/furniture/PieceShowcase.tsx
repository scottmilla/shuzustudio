import Link from "next/link";
import type { Piece } from "@/lib/furniture";
import PieceStage from "@/components/three/PieceStage";
import Tag from "@/components/ui/Tag";

/** A piece of furniture in the astral sky: the turnable model, then its quick description */
export default function PieceShowcase({ piece }: { piece: Piece }) {
  const href = `/furniture/${piece.slug}`;
  return (
    <article className="relative flex min-h-svh flex-col items-center justify-center px-4 py-16">
      <PieceStage
        model={piece.model}
        href={href}
        label={piece.name}
        className="h-[58svh] w-full max-w-5xl touch-pan-y sm:h-[68svh]"
      />
      <p className="-mt-2 mb-8 text-center text-xs tracking-[0.28em] text-cream/55 uppercase">Drag to turn · tap to see pictures</p>

      <div className="w-full max-w-xl text-center">
        <p className="text-xs tracking-[0.3em] text-lasur-gold/80 uppercase">
          {piece.type} · {piece.year}
        </p>
        <h2 className="font-display text-glow mt-2 text-3xl leading-tight text-balance text-cream sm:text-4xl">{piece.name}</h2>
        <p className="mt-5 text-lg leading-relaxed text-cream/85 sm:text-xl">{piece.summary}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {piece.woods.map((w) => (
            <Tag key={w}>{w}</Tag>
          ))}
          {piece.finish ? <Tag>{piece.finish}</Tag> : null}
          {piece.status === "retired" ? <Tag>Retired design</Tag> : null}
        </div>
        {piece.statusNote ? <p className="mt-3 text-sm text-cream/60 italic">{piece.statusNote}</p> : null}
        <Link
          href={href}
          className="rounded-organic mt-9 inline-block border border-lasur-gold/50 bg-lasur-gold/10 px-7 py-3 text-cream transition hover:bg-lasur-gold/20"
        >
          See the photos
        </Link>
      </div>
    </article>
  );
}
