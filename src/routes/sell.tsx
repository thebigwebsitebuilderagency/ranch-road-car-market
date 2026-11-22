import { createFileRoute } from "@tanstack/react-router";
import { Banknote, ClipboardCheck, MessageSquareText } from "lucide-react";
import { useState } from "react";

import { EnquiryForm } from "@/components/site/enquiry-form";
import { Field, selectClass } from "@/components/site/field";
import { PageHero } from "@/components/site/page-hero";
import { PhotoTrio } from "@/components/site/photo-collage";
import { PHOTOS } from "@/lib/gallery";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/sell")({
  head: () => ({
    meta: [
      { title: "Sell your car in Ranchi for the best price | Ranch Car Bazar" },
      { name: "description", content: "Free car evaluation, instant payment and RC transfer handled. Sell or exchange your used car in Ranchi with Ranch Car Bazar." },
      { property: "og:title", content: "Sell your car in Ranchi | Ranch Car Bazar" },
      { property: "og:description", content: "Free evaluation, instant payment, paperwork handled." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SellPage,
});

const STEPS = [
  { icon: MessageSquareText, title: "Share details", text: "Tell us about your car using the form or WhatsApp." },
  { icon: ClipboardCheck, title: "Free inspection", text: "Our evaluator checks your car at the showroom or your home." },
  { icon: Banknote, title: "Get paid instantly", text: "Accept the offer and get paid the same day. We do the RC transfer." },
];

const years = Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i);

function SellPage() {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [km, setKm] = useState("");
  const [fuel, setFuel] = useState("");
  const [exchange, setExchange] = useState("Sell");

  const details = () => {
    const d: Record<string, string> = {};
    if (make) d["Make"] = make;
    if (model) d["Model"] = model;
    if (year) d["Year"] = year;
    if (km) d["Km driven"] = km;
    if (fuel) d["Fuel"] = fuel;
    d["Looking to"] = exchange;
    return d;
  };

  return (
    <>
      <PageHero eyebrow="Sell or exchange" title="Get the best price for your car" image={PHOTOS.evaluation.src} imageAlt={PHOTOS.evaluation.alt}>
        No middlemen, no haggling with strangers. A fair offer from a showroom Ranchi trusts.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 className="text-4xl font-black uppercase">How it works</h2>
          <ol className="mt-6 space-y-6">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-primary font-display text-2xl font-black text-primary-foreground">
                  {i + 1}
                </span>
                <div>
                  <p className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase">
                    <Icon className="h-5 w-5 text-primary" /> {title}
                  </p>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 rounded-xl bg-muted p-5">
            <p className="font-semibold">Keep these ready</p>
            <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
              <li>Original RC and insurance papers</li>
              <li>Service records and spare key</li>
              <li>Aadhaar / PAN of the registered owner</li>
              <li>Loan NOC, if the car was financed</li>
            </ul>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          <p className="font-display text-3xl font-black uppercase">Tell us about your car</p>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">We'll call you back with a price estimate.</p>
          <EnquiryForm
            kind="sell_car"
            idPrefix="sell"
            submitLabel="Get my price"
            messageLabel="Anything else? (optional)"
            messagePlaceholder="Condition, accidents, service history…"
            whatsappIntro="Hi, I want to sell my car."
            getDetails={details}
            extraFields={
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Make" htmlFor="sell-make">
                  <Input id="sell-make" placeholder="e.g. Maruti Suzuki" value={make} onChange={(e) => setMake(e.target.value)} />
                </Field>
                <Field label="Model" htmlFor="sell-model">
                  <Input id="sell-model" placeholder="e.g. Swift VXI" value={model} onChange={(e) => setModel(e.target.value)} />
                </Field>
                <Field label="Year" htmlFor="sell-year">
                  <select id="sell-year" className={selectClass} value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="">Select year</option>
                    {years.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Km driven" htmlFor="sell-km">
                  <Input id="sell-km" inputMode="numeric" placeholder="e.g. 45000" value={km} onChange={(e) => setKm(e.target.value.replace(/\D/g, ""))} />
                </Field>
                <Field label="Fuel" htmlFor="sell-fuel">
                  <select id="sell-fuel" className={selectClass} value={fuel} onChange={(e) => setFuel(e.target.value)}>
                    <option value="">Select fuel</option>
                    <option>Petrol</option>
                    <option>Diesel</option>
                    <option>CNG</option>
                    <option>Electric</option>
                  </select>
                </Field>
                <Field label="I want to" htmlFor="sell-exchange">
                  <select id="sell-exchange" className={selectClass} value={exchange} onChange={(e) => setExchange(e.target.value)}>
                    <option>Sell</option>
                    <option>Exchange for another car</option>
                  </select>
                </Field>
              </div>
            }
          />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <PhotoTrio photos={[PHOTOS.evaluation, PHOTOS.papers, PHOTOS.keysHandover]} />
      </section>
    </>
  );
}
