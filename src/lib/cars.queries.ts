import { queryOptions } from "@tanstack/react-query";

import { getPublicCar, listPublicCars } from "@/lib/cars.functions";

export const carsQueryOptions = () =>
  queryOptions({
    queryKey: ["cars", "public"],
    queryFn: () => listPublicCars(),
    staleTime: 60_000,
  });

export const carQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["cars", "public", slug],
    queryFn: () => getPublicCar({ data: { slug } }),
    staleTime: 60_000,
  });
