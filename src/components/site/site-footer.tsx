import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="lane-line" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl font-extrabold uppercase">
            Ranch <span className="text-primary">Car</span> Bazar
          </p>
          <p className="mt-3 max-w-sm text-secondary-foreground/70">
            {SITE.city}'s neighbourhood bazar for inspected pre-owned cars. Buy, sell, exchange and get a car loan
            — all under one roof.
          </p>
        </div>
        <div>
          <p className="font-display text-lg font-bold uppercase tracking-wide text-accent">Explore</p>
          <ul className="mt-3 space-y-2 text-secondary-foreground/80">
            <li><Link to="/cars" className="hover:text-primary">Buy a car</Link></li>
            <li><Link to="/sell" className="hover:text-primary">Sell your car</Link></li>
            <li><Link to="/finance" className="hover:text-primary">Car loan & EMI</Link></li>
            <li><Link to="/about" className="hover:text-primary">About us</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
            <li><Link to="/admin" className="hover:text-primary">Showroom login</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-display text-lg font-bold uppercase tracking-wide text-accent">Visit us</p>
          <ul className="mt-3 space-y-3 text-sm text-secondary-foreground/80">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{SITE.address}</li>
            <li className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0" />{SITE.hours}</li>
            <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" /><a href={SITE.phoneHref} className="hover:text-primary">{SITE.phoneDisplay}</a></li>
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" /><a href={`mailto:${SITE.email}`} className="hover:text-primary">{SITE.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-secondary-foreground/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-secondary-foreground/60 sm:px-6">
          © {new Date().getFullYear()} {SITE.name}, {SITE.city}. All prices are ex-showroom negotiable and subject to
          availability.
        </p>
      </div>
    </footer>
  );
}
