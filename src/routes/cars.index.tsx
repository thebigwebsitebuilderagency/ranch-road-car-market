import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";

import { CarCard } from "@/components/site/car-card";
import { selectClass } from "@/components/site/field";
import { PageHero } from "@/components/site/page-hero";
import { PHOTOS } from "@/lib/gallery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BODY_TYPES,
  BUDGETS,
  FUEL_TYPES,
  TRANSMISSIONS,
  filterCars,
  isBodyType,
  type BodyType,
  type FuelType,
  type SortKey,
  type Transmission,
} from "@/lib/cars";
import { carsQueryOptions } from "@/lib/cars.queries";

type CarsSearch = { body?: BodyType; max?: number };

export const Route = createFileRoute("/cars/")({
  validateSearch: (search: Record<string, unknown>): CarsSearch => {
    const out: CarsSearch = {};
    if (isBodyType(search["body"])) out.body = search["body"];
    const max = Number(search["max"]);
    if (Number.isFinite(max) && max > 0) out.max = max;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Used cars for sale in Ranchi | Ranch Car Bazar" },
      { name: "description", content: "Browse inspected second-hand hatchbacks, sedans, SUVs and MPVs for sale in Ranchi. Filter by budget, fuel and gearbox." },
      { property: "og:title", content: "Used cars for sale in Ranchi | Ranch Car Bazar" },
      { property: "og:description", content: "Inspected pre-owned cars with honest prices and easy loans." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(carsQueryOptions()),
  component: CarsPage,
});

function CarsPage() {
  const { data: cars } = useSuspenseQuery(carsQueryOptions());
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState("");
  const [fuel, setFuel] = useState<FuelType | "">("");
  const [transmission, setTransmission] = useState<Transmission | "">("");
  const [sort, setSort] = useState<SortKey>("newest");

  const results = useMemo(
    () =>
      filterCars(
        cars,
        {
          ...(q ? { q } : {}),
          ...(search.body ? { body: search.body } : {}),
          ...(fuel ? { fuel } : {}),
          ...(transmission ? { transmission } : {}),
          ...(search.max ? { maxPrice: search.max } : {}),
        },
        sort,
      ),
    [cars, q, search.body, search.max, fuel, transmission, sort],
  );

  const hasFilters = Boolean(q || search.body || search.max || fuel || transmission);

  function setSearch(patch: Partial<Record<keyof CarsSearch, string>>) {
    navigate({
      search: (prev) => {
        const next: CarsSearch = { ...prev };
        if ("body" in patch) {
          if (isBodyType(patch.body)) next.body = patch.body;
          else delete next.body;
        }
        if ("max" in patch) {
          if (patch.max) next.max = Number(patch.max);
          else delete next.max;
        }
        return next;
      },
      replace: true,
    });
  }

  function clearAll() {
    setQ("");
    setFuel("");
    setTransmission("");
    navigate({ search: {}, replace: true });
  }

  return (
    <>
      <PageHero eyebrow="Buy a car" title="Cars on the lot" image={PHOTOS.hatchbackCity.src} imageAlt={PHOTOS.hatchbackCity.alt}>
        Every car is inspected, priced fairly and ready for a test drive. Can't find what you want? Tell us — we'll source it.
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-4 shadow-card">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4" /> Filter cars
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <Input
              aria-label="Search make or model"
              placeholder="Search make or model"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="lg:col-span-2"
            />
            <select aria-label="Car type" className={selectClass} value={search.body ?? ""} onChange={(e) => setSearch({ body: e.target.value })}>
              <option value="">All car types</option>
              {BODY_TYPES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <select aria-label="Budget" className={selectClass} value={search.max ?? ""} onChange={(e) => setSearch({ max: e.target.value })}>
              <option value="">Any budget</option>
              {BUDGETS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
            <select aria-label="Fuel" className={selectClass} value={fuel} onChange={(e) => setFuel(e.target.value as FuelType | "")}>
              <option value="">Any fuel</option>
              {FUEL_TYPES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <select
              aria-label="Gearbox"
              className={selectClass}
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as Transmission | "")}
            >
              <option value="">Manual or automatic</option>
              {TRANSMISSIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">
            {results.length} {results.length === 1 ? "car" : "cars"} found
            {hasFilters ? (
              <button onClick={clearAll} className="ml-3 inline-flex items-center gap-1 text-sm text-primary hover:underline">
                <X className="h-4 w-4" /> Clear filters
              </button>
            ) : null}
          </p>
          <label className="flex items-center gap-2 text-sm">
            Sort by
            <select className={`${selectClass} w-auto`} value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="newest">Newest model year</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="km-asc">Lowest km driven</option>
            </select>
          </label>
        </div>

        {results.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-dashed border-border p-10 text-center">
            <p className="font-display text-3xl font-black uppercase">No cars match right now</p>
            <p className="mt-2 text-muted-foreground">New cars arrive every week. Tell us what you need and we'll call you first.</p>
            <Button asChild className="mt-5">
              <Link to="/contact">Request a car</Link>
            </Button>
          </div>
        )}
      </section>
    </>
  );
}
