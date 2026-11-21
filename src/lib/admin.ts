import { queryOptions, type QueryClient } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { withImages } from "@/lib/car-images";

export type EnquiryRow = Database["public"]["Tables"]["enquiries"]["Row"];

export const adminCarsQuery = () =>
  queryOptions({
    queryKey: ["admin", "cars"],
    queryFn: async () => {
      const { data, error } = await supabase.from("cars").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return withImages(supabase, data ?? []);
    },
  });

export const adminCarQuery = (id: string) =>
  queryOptions({
    queryKey: ["admin", "cars", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("cars").select("*").eq("id", id).maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      const [car] = await withImages(supabase, [data]);
      return car ?? null;
    },
  });

export const enquiriesQuery = () =>
  queryOptions({
    queryKey: ["admin", "enquiries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });

export function refreshCars(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin", "cars"] }),
    queryClient.invalidateQueries({ queryKey: ["cars"] }),
  ]);
}
