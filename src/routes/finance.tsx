import { createFileRoute } from "@tanstack/react-router";
import { BadgePercent, Clock, FileText, Landmark } from "lucide-react";
import { useState } from "react";

import { EnquiryForm } from "@/components/site/enquiry-form";
import { PageHero } from "@/components/site/page-hero";
import { PhotoTrio } from "@/components/site/photo-collage";
import { PHOTOS } from "@/lib/gallery";
import { Slider } from "@/components/ui/slider";
import { LOAN_DEFAULTS, calcEmi, formatPrice, formatRupees } from "@/lib/finance";

export const Route = createFileRoute("/finance")({
  head: () => ({
    meta: [
      { title: "Used car loan & EMI calculator | Ranch Car Bazar Ranchi" },
      { name: "description", content: "Calculate your monthly EMI and apply for a used car loan in Ranchi. Quick approval with minimal documents." },
      { property: "og:title", content: "Used car loan & EMI calculator | Ranch Car Bazar" },
      { property: "og:description", content: "Check your EMI and get your car loan approved in 24 hours." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FinancePage,
});

function SliderRow(props: {
  id: string;
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label id={`${props.id}-label`} className="text-sm font-semibold">{props.label}</label>
        <span className="font-display text-2xl font-black">{props.display}</span>
      </div>
      <Slider
        aria-labelledby={`${props.id}-label`}
        className="mt-3"
        value={[props.value]}
        min={props.min}
        max={props.max}
        step={props.step}
        onValueChange={(v) => props.onChange(v[0] ?? props.value)}
      />
    </div>
  );
}

function FinancePage() {
  const [price, setPrice] = useState(800000);
  const [downPct, setDownPct] = useState<number>(LOAN_DEFAULTS.downPaymentPct);
  const [rate, setRate] = useState<number>(LOAN_DEFAULTS.ratePct);
  const [months, setMonths] = useState<number>(LOAN_DEFAULTS.months);

  const down = Math.round((price * downPct) / 100);
  const loan = price - down;
  const emi = calcEmi(loan, rate, months);
  const totalPaid = emi * months;
  const interest = Math.max(0, totalPaid - loan);

  return (
    <>
      <PageHero eyebrow="Car loan" title="Easy EMIs on every car" image={PHOTOS.loan.src} imageAlt={PHOTOS.loan.alt}>
        Loans from leading banks and NBFCs, arranged at our showroom. Approval in as little as 24 hours.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
          <h2 className="text-4xl font-black uppercase">EMI calculator</h2>
          <div className="mt-8 space-y-8">
            <SliderRow id="price" label="Car price" display={formatPrice(price)} value={price} min={100000} max={3000000} step={25000} onChange={setPrice} />
            <SliderRow id="down" label={`Down payment (${formatRupees(down)})`} display={`${downPct}%`} value={downPct} min={0} max={80} step={5} onChange={setDownPct} />
            <SliderRow id="rate" label="Interest rate (per year)" display={`${rate.toFixed(1)}%`} value={rate} min={8} max={20} step={0.25} onChange={setRate} />
            <SliderRow id="tenure" label="Loan tenure" display={`${months / 12} yrs`} value={months} min={12} max={84} step={12} onChange={setMonths} />
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
            <div className="bg-primary p-5 text-primary-foreground">
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">Monthly EMI</p>
              <p className="font-display text-4xl font-black" data-testid="emi-value">{formatRupees(emi)}</p>
            </div>
            <div className="bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Loan amount</p>
              <p className="font-display text-3xl font-black">{formatRupees(loan)}</p>
            </div>
            <div className="bg-card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total interest</p>
              <p className="font-display text-3xl font-black">{formatRupees(interest)}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            This is an estimate. Final rate depends on the bank, your credit score and the car's age.
          </p>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="font-display text-3xl font-black uppercase">Apply for a loan</p>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">Our finance desk will call you with the best offer.</p>
            <EnquiryForm
              kind="loan"
              idPrefix="loan"
              submitLabel="Check my eligibility"
              messageLabel="Which car are you interested in? (optional)"
              whatsappIntro="Hi, I'd like to apply for a car loan."
              getDetails={() => ({
                "Car price": formatRupees(price),
                "Down payment": formatRupees(down),
                Tenure: `${months} months`,
                "Estimated EMI": formatRupees(emi),
              })}
            />
          </div>
          <div className="rounded-2xl bg-secondary p-6 text-secondary-foreground">
            <p className="font-display text-2xl font-black uppercase text-accent">Documents needed</p>
            <ul className="mt-3 space-y-2 text-sm text-secondary-foreground/85">
              <li className="flex gap-2"><FileText className="h-4 w-4 shrink-0" /> Aadhaar card & PAN card</li>
              <li className="flex gap-2"><Landmark className="h-4 w-4 shrink-0" /> Last 6 months' bank statement</li>
              <li className="flex gap-2"><BadgePercent className="h-4 w-4 shrink-0" /> Salary slips or ITR (self-employed)</li>
              <li className="flex gap-2"><Clock className="h-4 w-4 shrink-0" /> 2 passport-size photos</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <PhotoTrio photos={[PHOTOS.familyNewCar, PHOTOS.loan, PHOTOS.innovaAerial]} />
      </section>
    </>
  );
}
