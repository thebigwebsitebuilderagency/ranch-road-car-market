import { type ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  children,
  image,
  imageAlt = "",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-secondary text-secondary-foreground">
      {image ? (
        <>
          <img src={image} alt={imageAlt} className="ken-burns absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="hero-scrim absolute inset-0 -z-10" />
        </>
      ) : null}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-24">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-5xl font-black uppercase leading-[0.9] sm:text-7xl">{title}</h1>
        {children ? <p className="mt-5 max-w-2xl text-lg text-secondary-foreground/80">{children}</p> : null}
      </div>
      <div className="lane-line" />
    </section>
  );
}
