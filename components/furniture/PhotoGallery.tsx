"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import type { Photo } from "@/lib/furniture";

/** The real photographs of a piece, laid out loosely; tap one to see it large */
export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  return (
    <>
      <div className="columns-2 gap-3 sm:gap-5 lg:columns-3">
        {photos.map((p, i) => (
          <button
            key={p.src}
            onClick={() => setOpen(i)}
            className="rounded-organic mb-3 block w-full cursor-zoom-in overflow-hidden shadow-[0_10px_30px_-12px_#2a1f1766] transition hover:-translate-y-0.5 sm:mb-5"
          >
            <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(min-width: 1024px) 33vw, 50vw" className="h-auto w-full" />
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={photos[open].alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/92 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <Image
            src={photos[open].src}
            alt={photos[open].alt}
            width={photos[open].width}
            height={photos[open].height}
            sizes="100vw"
            className="rounded-organic max-h-[88svh] w-auto object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button onClick={close} className="absolute top-4 right-4 px-3 py-2 text-cream/80 hover:text-cream" aria-label="Close">
            Close
          </button>
          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => (e.stopPropagation(), step(-1))}
                className="absolute left-2 px-4 py-6 text-3xl text-cream/70 hover:text-cream"
                aria-label="Previous photo"
              >
                ‹
              </button>
              <button
                onClick={(e) => (e.stopPropagation(), step(1))}
                className="absolute right-2 px-4 py-6 text-3xl text-cream/70 hover:text-cream"
                aria-label="Next photo"
              >
                ›
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
