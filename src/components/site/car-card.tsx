import { Link } from "@tanstack/react-router";
import { Fuel, Gauge, Settings2 } from "lucide-react";

import { type Car } from "@/lib/cars";
import { formatPrice, formatRupees, startingEmi } from "@/lib/finance";

export function CarCard({ car }: { car: Car }) {
  return (
    <Link
      to="/cars/$slug"
      params={{ slug: car.slug }}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {car.image ? (
        <img
          src={car.image}
          alt={`${car.year} ${car.make} ${car.model} ${car.variant}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        ) : (
          <div className="grid h-full place-items-center font-display text-2xl uppercase text-muted-foreground">Photo coming soon</div>
        )}
        <span className="absolute left-3 top-3 rounded-sm bg-secondary px-2 py-1 font-display text-sm font-bold uppercase tracking-wide text-secondary-foreground">
          {car.year}
        </span>
        <span className="absolute right-3 top-3 rounded-sm bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
          {car.owners === 1 ? "1st owner" : `${car.owners} owners`}
        </span>
        {car.status !== "available" ? (
          <span className="absolute inset-x-0 bottom-0 bg-secondary/90 py-1.5 text-center font-display text-lg font-black uppercase tracking-widest text-secondary-foreground">
            {car.status === "sold" ? "Sold" : "Booked"}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{car.make}</p>
        <h3 className="font-display text-2xl font-extrabold uppercase leading-tight">
          {car.model} <span className="text-base font-bold normal-case text-muted-foreground">{car.variant}</span>
        </h3>
        <ul className="mb-4 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1"><Gauge className="h-4 w-4" />{car.km.toLocaleString("en-IN")} km</li>
          <li className="flex items-center gap-1"><Fuel className="h-4 w-4" />{car.fuel}</li>
          <li className="flex items-center gap-1"><Settings2 className="h-4 w-4" />{car.transmission}</li>
        </ul>
        <div className="mt-auto flex items-end justify-between border-t border-dashed border-border pt-4">
          <p className="font-display text-3xl font-black text-primary">{formatPrice(car.price)}</p>
          <p className="text-right text-xs text-muted-foreground">
            EMI from
            <br />
            <span className="text-sm font-bold text-foreground">{formatRupees(startingEmi(car.price))}/mo</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
