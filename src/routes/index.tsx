import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, FileCheck2, HandCoins, Search, ShieldCheck, Star, Wallet } from "lucide-react";
import { useState } from "react";

import { CarCard } from "@/components/site/car-card";
import { CarMarquee } from "@/components/site/car-marquee";
import { HeroSlideshow } from "@/components/site/hero-slideshow";
import { PhotoCollage } from "@/components/site/photo-collage";
import { selectClass } from "@/components/site/field";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";
import { BODY_TYPES, BUDGETS, isBodyType } from "@/lib/cars";
import { carsQueryOptions } from "@/lib/cars.queries";
import { LIFE_PHOTOS, LOT_PHOTOS, MOTION_PHOTOS, PHOTOS } from "@/lib/gallery";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ranch Car Bazar — Inspected pre-owned cars in Ranchi" },
      {
        name: "description",
        content: "Buy certified used cars in Ranchi, sell your car for the best price, and get a car loan in 24 hours at Ranch Car Bazar.",
      },
      { property: "og:title", content: "Ranch Car Bazar — Inspected pre-owned cars in Ranchi" },
      { property: "og:description", content: "Buy, sell and finance pre-owned cars in Ranchi — all under one roof." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(carsQueryOptions()),
  component: Home,
});

const HERO_PHOTOS = [PHOTOS.showroom, ...MOTION_PHOTOS];

const BODY_ICONS: Record<string, string> = {
  Hatchback: "City-friendly & easy to park",
  Sedan: "Comfort for the family",
  SUV: "Built for Jharkhand roads",
  MPV: "Seats for everyone",
};

const PROMISES = [
  { icon: ShieldCheck, title: "150-point inspection", text: "Every car is checked by our mechanics before it reaches the lot." },
  { icon: FileCheck2, title: "RC transfer handled", text: "We take care of the paperwork, RTO and insurance transfer." },
  { icon: Wallet, title: "Car loan in 24 hours", text: "Tie-ups with leading banks and NBFCs for quick approvals." },
  { icon: HandCoins, title: "Best price for your car", text: "Free evaluation and instant payment when you sell or exchange." },
];

const REVIEWS = [
  { name: "Rohit K., Doranda", text: "Bought a Creta here. They showed me the full service history and the RC was in my name within two weeks." },
  { name: "Priya S., Lalpur", text: "Sold my old Swift in a single visit. Fair price and the money was in my account the same day." },
  { name: "Amit T., Hatia", text: "Loan got approved quickly and the EMI was exactly what they told me. Very honest people." },
];

function Home() {
  const { data: cars } = useSuspenseQuery(carsQueryOptions());
  const available = cars.filter((c) => c.status !== "sold");
  const featured = (available.some((c) => c.featured) ? available.filter((c) => c.featured) : available).slice(0, 4);
  const navigate = useNavigate();
  const [body, setBody] = useState("");
  const [budget, setBudget] = useState("");

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate({
      to: "/cars",
      search: {
        ...(isBodyType(body) ? { body } : {}),
        ...(budget ? { max: Number(budget) } : {}),
      },
    });
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-secondary">
        <HeroSlideshow photos={HERO_PHOTOS} />
        <div className="hero-scrim absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pb-24 sm:pt-28">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-widest text-accent-foreground">
            <BadgeCheck className="h-4 w-4" /> {SITE.city}'s pre-owned car bazar
          </p>
          <h1 className="mt-5 max-w-3xl text-6xl font-black uppercase leading-[0.88] text-secondary-foreground sm:text-8xl">
            Your next car is <span className="text-primary">on our lot</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-secondary-foreground/80">
            Inspected used cars, honest prices, quick loans and hassle-free paperwork. Walk in, test drive, drive home.
          </p>

          <form
            onSubmit={onSearch}
            className="mt-8 grid max-w-3xl gap-3 rounded-xl bg-card p-3 shadow-lift sm:grid-cols-[1fr_1fr_auto]"
          >
            <label className="sr-only" htmlFor="hero-body">Car type</label>
            <select id="hero-body" className={selectClass} value={body} onChange={(e) => setBody(e.target.value)}>
              <option value="">Any car type</option>
              {BODY_TYPES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor="hero-budget">Budget</label>
            <select id="hero-budget" className={selectClass} value={budget} onChange={(e) => setBudget(e.target.value)}>
              <option value="">Any budget</option>
              {BUDGETS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
            <Button type="submit" size="lg" className="h-10">
              <Search /> Find cars
            </Button>
          </form>
          <p className="mt-4 text-sm text-secondary-foreground/70">
            {available.length} cars ready for test drive today · {SITE.hours}
          </p>
        </div>
        <div className="lane-line" />
      </section>

      <section className="overflow-hidden bg-secondary py-10 text-secondary-foreground">
        <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-end justify-between gap-3 px-4 sm:px-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">On the move</p>
            <p className="font-display text-4xl font-black uppercase sm:text-5xl">Cars rolling through our lot</p>
          </div>
          <p className="text-sm text-secondary-foreground/70">Hover to pause · tap a photo to enlarge</p>
        </div>
        <div className="space-y-4">
          <CarMarquee photos={LOT_PHOTOS} seconds={55} />
          <CarMarquee photos={MOTION_PHOTOS} seconds={45} reverse size="sm" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Browse by type" title="What are you looking for?" />
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {BODY_TYPES.map((b) => (
            <Link
              key={b}
              to="/cars"
              search={{ body: b }}
              className="reveal group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary hover:shadow-card"
            >
              <p className="font-display text-3xl font-black uppercase group-hover:text-primary">{b}</p>
              <p className="mt-1 text-sm text-muted-foreground">{BODY_ICONS[b]}</p>
              <p className="mt-4 text-sm font-semibold">
                {available.filter((c) => c.body === b).length} in stock <ArrowRight className="inline h-4 w-4" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-muted/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Fresh on the lot" title="Featured cars" />
            <Button asChild variant="outline">
              <Link to="/cars">See all cars <ArrowRight /></Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
          {featured.length === 0 ? (
            <p className="mt-8 text-muted-foreground">New stock arriving soon — call us to know what's coming.</p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="The Ranch promise" title="Buying a used car, done right">
          No hidden damage, no paperwork headaches, no pressure.
        </SectionHeading>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="reveal border-l-4 border-primary pl-4">
              <Icon className="h-8 w-8 text-primary" />
              <p className="mt-3 font-display text-2xl font-extrabold uppercase">{title}</p>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-16 sm:px-6 md:grid-cols-2">
        <div className="reveal group relative isolate overflow-hidden rounded-2xl bg-primary p-8 text-primary-foreground">
          <img src={PHOTOS.evaluation.src} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25 mix-blend-multiply transition-transform duration-700 group-hover:scale-110" />
          <p className="text-sm font-bold uppercase tracking-[0.2em] opacity-80">Selling or exchanging?</p>
          <p className="mt-2 font-display text-5xl font-black uppercase leading-[0.9]">Get the best price for your car</p>
          <p className="mt-3 opacity-90">Free doorstep evaluation in Ranchi. Instant payment, we handle the RC transfer.</p>
          <Button asChild variant="secondary" size="lg" className="mt-6">
            <Link to="/sell">Get my car's price <ArrowRight /></Link>
          </Button>
        </div>
        <div className="reveal group relative isolate overflow-hidden rounded-2xl bg-secondary p-8 text-secondary-foreground">
          <img src={PHOTOS.loan.src} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30 transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-secondary via-secondary/85 to-secondary/40" />
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Car loan</p>
          <p className="mt-2 font-display text-5xl font-black uppercase leading-[0.9]">Drive home with a small down payment</p>
          <p className="mt-3 text-secondary-foreground/80">Check your monthly EMI in seconds and apply with minimal documents.</p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/finance">Calculate my EMI <ArrowRight /></Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <SectionHeading eyebrow="Life at the bazar" title="From inspection to key handover">
          A peek at what happens before a car reaches you. Tap any photo to see it bigger.
        </SectionHeading>
        <div className="mt-10">
          <PhotoCollage photos={LIFE_PHOTOS} />
        </div>
      </section>

      <section className="bg-muted/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Happy customers" title="Ranchi drives with us" />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <figure key={r.name} className="reveal rounded-xl border border-border bg-card p-6 shadow-card">
                <div className="flex gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-3 text-lg">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-muted-foreground">{r.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
