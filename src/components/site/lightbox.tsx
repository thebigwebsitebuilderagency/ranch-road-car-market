import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Photo } from "@/lib/gallery";

export function Lightbox({
  photos,
  index,
  onIndexChange,
}: {
  photos: Photo[];
  index: number | null;
  onIndexChange: (i: number | null) => void;
}) {
  const open = index !== null;
  const photo = index !== null ? photos[index] : undefined;
  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onIndexChange((index + dir + photos.length) % photos.length);
    },
    [index, onIndexChange, photos.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogContent className="max-w-5xl gap-0 overflow-hidden border-0 bg-secondary p-0 text-secondary-foreground [&>button]:hidden">
        <DialogTitle className="sr-only">{photo?.caption ?? "Photo"}</DialogTitle>
        {photo ? (
          <div className="relative">
            <img key={photo.src} src={photo.src} alt={photo.alt} className="max-h-[78vh] w-full animate-in fade-in object-contain" />
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-foreground transition hover:scale-110 hover:bg-background"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-background/80 text-foreground transition hover:scale-110 hover:bg-background"
            >
              <ChevronRight />
            </button>
            <button
              type="button"
              aria-label="Close"
              onClick={() => onIndexChange(null)}
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}
        <div className="flex items-center justify-between px-5 py-3 text-sm">
          <p className="font-display text-xl font-extrabold uppercase">{photo?.caption}</p>
          <p className="text-secondary-foreground/60">
            {index !== null ? index + 1 : 0} / {photos.length}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
