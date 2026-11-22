import { Expand } from "lucide-react";
import { useState } from "react";

import { Lightbox } from "@/components/site/lightbox";
import type { Photo } from "@/lib/gallery";
import { cn } from "@/lib/utils";

// Layout recipe for a scattered, pinned-up-photos feel.
const TILES = [
  "col-span-2 row-span-2 -rotate-2",
  "rotate-3",
  "-rotate-1",
  "row-span-2 rotate-2",
  "-rotate-3",
  "col-span-2 rotate-1",
  "rotate-2",
  "-rotate-2",
];

export function PhotoCollage({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid auto-rows-[140px] grid-cols-2 gap-4 sm:auto-rows-[170px] md:grid-cols-4">
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            className={cn(
              "reveal group relative overflow-hidden rounded-xl border-4 border-card bg-muted shadow-card transition-all duration-300 hover:z-10 hover:rotate-0 hover:scale-[1.04] hover:shadow-lift",
              TILES[i % TILES.length],
            )}
          >
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-secondary/90 to-transparent px-3 pb-2 pt-10 text-left font-display text-lg font-extrabold uppercase text-secondary-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {p.caption}
              <Expand className="h-4 w-4" />
            </span>
          </button>
        ))}
      </div>
      <Lightbox photos={photos} index={open} onIndexChange={setOpen} />
    </>
  );
}

/** Three photos in a row with small captions, for sprinkling on inner pages. */
export function PhotoTrio({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            className={cn(
              "reveal group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted shadow-card transition-transform duration-300 hover:-translate-y-1",
              i === 1 && "sm:translate-y-6 sm:hover:translate-y-5",
            )}
          >
            <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <span className="absolute left-3 top-3 rounded-sm bg-accent px-2 py-0.5 text-xs font-bold uppercase text-accent-foreground">{p.caption}</span>
          </button>
        ))}
      </div>
      <Lightbox photos={photos} index={open} onIndexChange={setOpen} />
    </>
  );
}
