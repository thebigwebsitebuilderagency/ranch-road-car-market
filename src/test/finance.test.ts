import { describe, expect, it } from "vitest";

import { filterCars } from "@/lib/cars";
import { calcEmi, formatPrice } from "@/lib/finance";

const base = { make: "Maruti", variant: "", body: "Hatchback", fuel: "Petrol", transmission: "Manual", km: 1000, year: 2020 };
const sample = [
  { ...base, model: "Alto", price: 300000, status: "sold" },
  { ...base, model: "Swift", price: 525000, status: "available" },
  { ...base, model: "Creta", price: 1240000, status: "available" },
];

describe("loan EMI", () => {
  it("matches the standard reducing-balance EMI for ₹5 lakh at 10% over 60 months", () => {
    expect(calcEmi(500000, 10, 60)).toBe(10624);
  });

  it("splits the amount evenly when interest is zero", () => {
    expect(calcEmi(120000, 0, 12)).toBe(10000);
  });
});

describe("prices", () => {
  it("shows prices in lakh the way Indian buyers read them", () => {
    expect(formatPrice(525000)).toBe("₹5.25 Lakh");
    expect(formatPrice(1240000)).toBe("₹12.4 Lakh");
  });
});

describe("car filters", () => {
  it("keeps only cars within the chosen budget", () => {
    const result = filterCars(sample, { maxPrice: 800000 });
    expect(result.map((c) => c.model)).toEqual(["Swift", "Alto"]);
  });

  it("lists sold cars after available ones", () => {
    const result = filterCars(sample, {}, "price-asc");
    expect(result.at(-1)?.model).toBe("Alto");
  });
});
