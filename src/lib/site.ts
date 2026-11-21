// Business details shown across the site. Placeholder values until the owner confirms them.
export const SITE = {
  name: "Ranch Car Bazar",
  tagline: "Pre-owned cars you can trust",
  city: "Ranchi",
  phoneDisplay: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  whatsappNumber: "919876543210",
  email: "hello@ranchcarbazar.in",
  address: "Kanke Road, near Rock Garden, Ranchi, Jharkhand 834008",
  mapQuery: "Kanke Road, Ranchi, Jharkhand",
  hours: "Open all days · 10:00 AM – 8:00 PM",
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string): void {
  window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
}
