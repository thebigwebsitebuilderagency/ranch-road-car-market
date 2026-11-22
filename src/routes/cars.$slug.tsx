import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Fuel,
  Gauge,
  Palette,
  Phone,
  Settings2,
  ShieldCheck,
  User,
  Car as CarIcon,
  FileText,
} from "lucide-react";
import { CarMarquee } from "@/components/site/car-marquee";
import { PHOTOS } from "@/lib/gallery";

import { CarCard } from "@/components/site/car-card";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { carTitle } from "@/lib/cars";
import { carQueryOptions, carsQueryOptions } from "@/lib/cars.queries";
import { LOAN_DEFAULTS, formatPrice, formatRupees, startingEmi } from "@/lib/finance";
import { SITE, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/cars/$slug")({
  loader: async ({ context, params }) => {
    const [car] = await Promise.all([
      context.queryClient.ensureQueryData(carQueryOptions(params.slug)),
      context.queryClient.ensureQueryData(carsQueryOptions()),
    ]);
    return { title: `${carTitle(car)} ${car.variant}`, price: formatPrice(car.price), km: car.km, fuel: car.fuel };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Car unavailable | Ranch Car Bazar" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.title} for ${loaderData.price} | Ranch Car Bazar`;
    const description = `Used ${loaderData.title}, ${loaderData.km.toLocaleString("en-IN")} km, ${loaderData.fuel}. Inspected and available for test drive in Ranchi.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: CarNotFound,
  component: CarPage,
});

function CarNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-5xl font-black uppercase">This car has left the lot</p>
      <p className="mt-3 text-muted-foreground">It may have been sold. Have a look at what's available today.</p>
      <Button asChild className="mt-6">
        <Link to="/cars">See all cars</Link>
      </Button>
    </div>
  );
}

function CarPage() {
  const { slug } = Route.useParams();
  const { data: car } = useSuspenseQuery(carQueryOptions(slug));
  const { data: all } = useSuspenseQuery(carsQueryOptions());
  const similar = all.filter((c) => c.id !== car.id && c.status !== "sold" && c.body === car.body).slice(0, 3);
  const label = `${carTitle(car)} ${car.variant}`;
  const emi = startingEmi(car.price);

  const specs = [
    { icon: CalendarDays, label: "Model year", value: String(car.year) },
    { icon: Gauge, label: "Km driven", value: `${car.km.toLocaleString("en-IN")} km` },
    { icon: Fuel, label: "Fuel", value: car.fuel },
    { icon: Settings2, label: "Gearbox", value: car.transmission },
    { icon: User, label: "Owners", value: car.owners === 1 ? "First owner" : `${car.owners} owners` },
    { icon: CarIcon, label: "Body type", value: car.body },
    { icon: Palette, label: "Colour", value: car.color || "—" },
    { icon: FileText, label: "Registration", value: car.registration || "—" },
    { icon: ShieldCheck, label: "Insurance", value: car.insurance || "—" },
  ];

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Link to="/cars" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All cars
        </Link>
      </div>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="relative overflow-hidden rounded-2xl border border-border bg-muted">
            {car.image ? (
              <img src={car.image} alt={label} className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div className="grid aspect-[4/3] place-items-center font-display text-3xl uppercase text-muted-foreground">Photo coming soon</div>
            )}
            {car.status !== "available" ? (
              <span className="absolute left-4 top-4 rounded-md bg-secondary px-3 py-1 font-display text-xl font-black uppercase text-secondary-foreground">
                {car.status === "sold" ? "Sold" : "Booked"}
              </span>
            ) : null}
          </div>

          <h2 className="mt-10 text-3xl font-black uppercase">Car details</h2>
          <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
            {specs.map(({ icon: Icon, label: l, value }) => (
              <div key={l} className="bg-card p-4">
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Icon className="h-4 w-4" /> {l}
                </dt>
                <dd className="mt-1 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          {car.highlights.length > 0 ? (
            <>
              <h2 className="mt-10 text-3xl font-black uppercase">Why this car</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {car.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 rounded-lg bg-muted/60 p-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" /> {h}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{car.make}</p>
            <h1 className="text-5xl font-black uppercase leading-[0.9]">
              {car.model}
              <span className="mt-1 block text-2xl font-bold normal-case text-muted-foreground">
                {car.variant} · {car.year}
              </span>
            </h1>
            <p className="mt-5 font-display text-6xl font-black text-primary">{formatPrice(car.price)}</p>
            <p className="text-sm text-muted-foreground">
              EMI from <span className="font-bold text-foreground">{formatRupees(emi)}/month</span> ·{" "}
              {LOAN_DEFAULTS.downPaymentPct}% down, {LOAN_DEFAULTS.months / 12} years.{" "}
              <Link to="/finance" className="text-primary hover:underline">Calculate</Link>
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button asChild size="lg" className="bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
                <a href={whatsappLink(`Hi ${SITE.name}, I'm interested in the ${label} listed at ${formatPrice(car.price)}. Is it available?`)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon /> WhatsApp
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={SITE.phoneHref}>
                  <Phone /> Call now
                </a>
              </Button>
            </div>
          </div>

          {car.status !== "sold" ? (
            <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card">
              <p className="font-display text-3xl font-black uppercase">Book a free test drive</p>
              <p className="mb-4 mt-1 text-sm text-muted-foreground">At our showroom or at your doorstep in Ranchi.</p>
              <EnquiryForm
                kind="test_drive"
                idPrefix="td"
                carId={car.id}
                carLabel={label}
                submitLabel="Book test drive"
                messageLabel="Preferred day & time (optional)"
                messagePlaceholder="e.g. Saturday morning"
                whatsappIntro="Hi, I'd like to book a test drive."
              />
            </div>
          ) : null}
        </aside>
      </section>

      <section className="overflow-hidden bg-secondary py-10 text-secondary-foreground">
        <p className="mx-auto mb-5 max-w-7xl px-4 font-display text-3xl font-black uppercase sm:px-6">Every car, the Ranch way</p>
        <CarMarquee photos={[PHOTOS.mechanic, PHOTOS.detailing, PHOTOS.interior, PHOTOS.testDrive, PHOTOS.papers, PHOTOS.keysHandover]} seconds={45} size="sm" />
      </section>

      {similar.length > 0 ? (
        <section className="bg-muted/60 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="text-4xl font-black uppercase">Similar {car.body}s</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((c) => (
                <CarCard key={c.id} car={c} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
