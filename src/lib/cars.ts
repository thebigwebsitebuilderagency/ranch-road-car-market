import type { Database } from "@/integrations/supabase/types";

export const BODY_TYPES = ["Hatchback", "Sedan", "SUV", "MPV"] as const;
export const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric"] as const;
export const TRANSMISSIONS = ["Manual", "Automatic"] as const;
export const STATUSES = ["available", "booked", "sold"] as const;

export type BodyType = (typeof BODY_TYPES)[number];
export type FuelType = (typeof FUEL_TYPES)[number];
export type Transmission = (typeof TRANSMISSIONS)[number];
export type CarStatus = (typeof STATUSES)[number];

export type CarRow = Database["public"]["Tables"]["cars"]["Row"];

/** A car row plus a browser-ready photo URL. */
export type Car = CarRow & { image: string };

export function isBodyType(v: unknown): v is BodyType {
  return typeof v === "string" && (BODY_TYPES as readonly string[]).includes(v);
}

export function carTitle(car: Pick<CarRow, "year" | "make" | "model">): string {
  return `${car.year} ${car.make} ${car.model}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export type CarFilters = {
  q?: string;
  body?: BodyType;
  fuel?: FuelType;
  transmission?: Transmission;
  maxPrice?: number;
};

export type SortKey = "newest" | "price-asc" | "price-desc" | "km-asc";

type Filterable = Pick<CarRow, "make" | "model" | "variant" | "body" | "fuel" | "transmission" | "price" | "year" | "km" | "status">;

export function filterCars<T extends Filterable>(cars: T[], f: CarFilters, sort: SortKey = "newest"): T[] {
  const q = f.q?.trim().toLowerCase();
  const out = cars.filter((c) => {
    if (q && !`${c.make} ${c.model} ${c.variant}`.toLowerCase().includes(q)) return false;
    if (f.body && c.body !== f.body) return false;
    if (f.fuel && c.fuel !== f.fuel) return false;
    if (f.transmission && c.transmission !== f.transmission) return false;
    if (f.maxPrice && c.price > f.maxPrice) return false;
    return true;
  });
  const sorters: Record<SortKey, (a: T, b: T) => number> = {
    newest: (a, b) => b.year - a.year,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "km-asc": (a, b) => a.km - b.km,
  };
  // Sold cars always sink to the bottom of the list.
  const rank = (c: T) => (c.status === "sold" ? 1 : 0);
  return [...out].sort((a, b) => rank(a) - rank(b) || sorters[sort](a, b));
}

export const BUDGETS = [
  { label: "Under ₹5 Lakh", value: 500000 },
  { label: "Under ₹8 Lakh", value: 800000 },
  { label: "Under ₹12 Lakh", value: 1200000 },
  { label: "Under ₹20 Lakh", value: 2000000 },
] as const;
