import { useState } from "react";

import { Lightbox } from "@/components/site/lightbox";
import type { Photo } from "@/lib/gallery";
import { cn } from "@/lib/utils";

/** Endless strip of car photos that drifts sideways; pauses on hover, click a photo to enlarge it. */
export function CarMarquee({
  photos,
  reverse = false,
  seconds = 60,
  size = "md",
}: {
  photos: Photo[];
  reverse?: boolean;
  seconds?: number;
  size?: "sm" | "md";
}) {
  const [open, setOpen] = useState<number | null>(null);
  const loop = [...photos, ...photos];
  return (
    <div className={cn("marquee marquee-fade overflow-hidden", reverse && "marquee-reverse")}>
      <ul className="marquee-track flex gap-4 py-2" style={{ "--marquee-duration": `${seconds}s` } as React.CSSProperties}>
        {loop.map((p, i) => (
          <li key={`${p.src}-${i}`} aria-hidden={i >= photos.length ? true : undefined}>
            <button
              type="button"
              tabIndex={i >= photos.length ? -1 : 0}
              onClick={() => setOpen(i % photos.length)}
              className={cn(
                "group relative block overflow-hidden rounded-xl bg-muted shadow-card transition-transform duration-300 hover:-translate-y-1 hover:rotate-[-1deg] focus-visible:outline-2 focus-visible:outline-ring",
                size === "md" ? "h-48 w-72 sm:h-56 sm:w-80" : "h-32 w-48",
              )}
            >
              <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-secondary/90 to-transparent px-3 pb-2 pt-8 text-left font-display text-lg font-extrabold uppercase text-secondary-foreground">
                {p.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox photos={photos} index={open} onIndexChange={setOpen} />
    </div>
  );
}
