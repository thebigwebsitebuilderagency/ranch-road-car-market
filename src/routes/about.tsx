import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { PhotoTrio } from "@/components/site/photo-collage";
import { PHOTOS } from "@/lib/gallery";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Ranch Car Bazar — Ranchi's trusted used car showroom" },
      { name: "description", content: "Learn how Ranch Car Bazar inspects, prices and sells pre-owned cars in Ranchi, and why local families trust us." },
      { property: "og:title", content: "About Ranch Car Bazar" },
      { property: "og:description", content: "Ranchi's trusted showroom for inspected pre-owned cars." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const CHECKS = [
  "Engine, gearbox & clutch",
  "Suspension, steering & brakes",
  "Body panels & accident history",
  "Electricals, AC & infotainment",
  "Tyres, battery & fluids",
  "RC, insurance & challan check",
];

function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="A bazar built on trust" image={PHOTOS.familyNewCar.src} imageAlt={PHOTOS.familyNewCar.alt}>
        Ranch Car Bazar started with a simple idea: buying a used car in Ranchi should feel as safe as buying a new one.
      </PageHero>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div className="relative">
          <img src={PHOTOS.showroom.src} alt={PHOTOS.showroom.alt} className="reveal aspect-[4/3] w-full -rotate-1 rounded-2xl object-cover shadow-lift transition-transform duration-500 hover:rotate-0" />
          <img src={PHOTOS.keysHandover.src} alt={PHOTOS.keysHandover.alt} className="reveal absolute -bottom-8 -right-4 hidden w-2/5 rotate-3 rounded-xl border-4 border-card object-cover shadow-lift transition-transform duration-500 hover:rotate-0 hover:scale-105 sm:block" />
        </div>
        <div>
          <SectionHeading eyebrow="Our story" title="Local people, honest cars" />
          <div className="mt-5 space-y-4 text-lg text-muted-foreground">
            <p>
              We are a family-run showroom on Kanke Road. Every car on our lot is one we'd happily drive ourselves — we
              turn away cars with flood damage, tampered odometers or unclear papers.
            </p>
            <p>
              Whether you are buying your first hatchback, upgrading to an SUV for the family, or selling a car you've
              loved for years, you'll deal with the same team from first call to final paperwork.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-muted/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Before a car reaches our lot" title="Our 150-point inspection">
            Our mechanics check every car across six areas, and we share the report with you.
          </SectionHeading>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CHECKS.map((c) => (
              <li key={c} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 font-semibold">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-4 w-4" />
                </span>
                {c}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <PhotoTrio photos={[PHOTOS.mechanic, PHOTOS.interior, PHOTOS.detailing]} />
          </div>
          <Button asChild size="lg" className="mt-14">
            <Link to="/cars">Browse inspected cars <ArrowRight /></Link>
          </Button>
        </div>
      </section>
    </>
  );
}
