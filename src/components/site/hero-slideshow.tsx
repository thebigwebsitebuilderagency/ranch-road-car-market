import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

import type { Photo } from "@/lib/gallery";
import { cn } from "@/lib/utils";

/** Full-bleed background slideshow with slow zoom; sits behind hero content. */
export function HeroSlideshow({ photos, interval = 5500 }: { photos: Photo[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || photos.length < 2) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % photos.length), interval);
    return () => window.clearTimeout(t);
  }, [index, playing, interval, photos.length]);

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + photos.length) % photos.length);
  const current = photos[index];

  return (
    <>
      <div className="absolute inset-0 -z-20 overflow-hidden" aria-hidden>
        {photos.map((p, i) => (
          <img
            key={p.src}
            src={p.src}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
              i === index ? "ken-burns opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>
      <div className="absolute bottom-6 right-4 z-10 flex items-center gap-2 sm:right-6">
        <span className="mr-2 hidden font-display text-lg font-extrabold uppercase text-secondary-foreground/90 md:inline">
          {current?.caption}
        </span>
        <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="grid h-9 w-9 place-items-center rounded-full bg-background/20 text-secondary-foreground backdrop-blur transition hover:bg-background/40">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setPlaying((p) => !p)} className="grid h-9 w-9 place-items-center rounded-full bg-background/20 text-secondary-foreground backdrop-blur transition hover:bg-background/40">
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button type="button" aria-label="Next photo" onClick={() => go(1)} className="grid h-9 w-9 place-items-center rounded-full bg-background/20 text-secondary-foreground backdrop-blur transition hover:bg-background/40">
          <ChevronRight className="h-4 w-4" />
        </button>
        <div className="ml-2 flex gap-1.5">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={cn("h-2 rounded-full transition-all", i === index ? "w-8 bg-primary" : "w-2 bg-secondary-foreground/50 hover:bg-secondary-foreground")}
            />
          ))}
        </div>
      </div>
    </>
  );
}
