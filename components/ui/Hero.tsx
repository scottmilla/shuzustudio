import Image from "next/image";
import SiteHeader from "./SiteHeader";

type Props = { image: string; imageAlt: string; title: string; tagline: string };

/**
 * The opening banner. The photo fades out at the bottom through lasur glazes into the
 * night colour of the astral sky, so scrolling feels like passing from the workshop into it.
 */
export default function Hero({ image, imageAlt, title, tagline }: Props) {
  return (
    <section className="relative h-svh min-h-[34rem] overflow-hidden">
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="object-cover object-[50%_40%]" />
      {/* shade at the top so the nav reads over pale photos */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#1a0f0acc] to-transparent" />
      {/* glazes: warm at the top, then violet and night as it falls */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#ffb15c22] via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-b from-transparent via-[#2a1f5a77] to-night" />
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_45%,transparent,#0d0a2066)]" />

      <SiteHeader />

      <div className="relative z-10 flex h-full flex-col items-center justify-end px-4 pb-[10svh] text-center">
        <h1 className="font-display text-glow text-5xl leading-none text-cream sm:text-6xl md:text-7xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-snug text-balance text-cream [text-shadow:0_0_14px_#0d0a20,0_1px_4px_#0d0a20] sm:mt-6 sm:text-xl">
          {tagline}
        </p>
        <a href="#work" className="animate-drift mt-8 flex flex-col items-center gap-1 text-cream/80" aria-label="Scroll to the furniture">
          <span className="text-xs tracking-[0.3em] uppercase">Enter</span>
          <svg width="22" height="30" viewBox="0 0 22 30" fill="none" aria-hidden>
            <path d="M11 2c.6 8-.4 17 0 25M3 19c3.5 3 6 6 8 8 2-2 4.6-5 8-8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </a>
      </div>
    </section>
  );
}
