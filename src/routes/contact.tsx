import { createFileRoute } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { EnquiryForm } from "@/components/site/enquiry-form";
import { PageHero } from "@/components/site/page-hero";
import { CarMarquee } from "@/components/site/car-marquee";
import { PHOTOS } from "@/lib/gallery";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { SITE, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & visit Ranch Car Bazar, Ranchi" },
      { name: "description", content: "Visit our used car showroom in Ranchi, call us or message on WhatsApp. Open all days." },
      { property: "og:title", content: "Contact Ranch Car Bazar, Ranchi" },
      { property: "og:description", content: "Call, WhatsApp or visit our showroom — open all days." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const items = [
    { icon: MapPin, label: "Showroom", value: SITE.address },
    { icon: Clock, label: "Timings", value: SITE.hours },
    { icon: Phone, label: "Phone", value: SITE.phoneDisplay, href: SITE.phoneHref },
    { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Come see the cars" image={PHOTOS.lotDusk.src} imageAlt={PHOTOS.lotDusk.alt}>
        Drop by for a test drive, call us, or send a WhatsApp — we usually reply within minutes.
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="rounded-xl border border-border bg-card p-5">
                <Icon className="h-6 w-6 text-primary" />
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
                {href ? (
                  <a href={href} className="font-semibold hover:text-primary">{value}</a>
                ) : (
                  <p className="font-semibold">{value}</p>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90">
              <a href={whatsappLink(`Hi ${SITE.name}!`)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon /> Chat on WhatsApp
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={SITE.phoneHref}><Phone /> Call {SITE.phoneDisplay}</a>
            </Button>
          </div>
          <iframe
            title="Ranch Car Bazar on the map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
            className="h-80 w-full rounded-2xl border border-border"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8 lg:self-start">
          <p className="font-display text-3xl font-black uppercase">Send us a message</p>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">Looking for a specific car? Tell us and we'll find it.</p>
          <EnquiryForm
            kind="contact"
            idPrefix="contact"
            submitLabel="Send message"
            messageLabel="How can we help?"
            messagePlaceholder="e.g. Looking for a diesel SUV under ₹10 lakh"
            whatsappIntro={`Hi ${SITE.name},`}
          />
        </div>
      </section>
      <section className="overflow-hidden pb-16">
        <CarMarquee photos={[PHOTOS.showroom, PHOTOS.lotDusk, PHOTOS.testDrive, PHOTOS.keysHandover, PHOTOS.detailing, PHOTOS.mechanic]} seconds={50} />
      </section>
    </>
  );
}
