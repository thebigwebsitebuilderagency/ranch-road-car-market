import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";

import type { Database } from "@/integrations/supabase/types";
import { withImages } from "@/lib/car-images";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const listPublicCars = createServerFn({ method: "GET" }).handler(async () => {
  const client = publicClient();
  const { data, error } = await client.from("cars").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // Rows come from the RLS-scoped public read, so only published cars' photos get signed.
  return withImages(supabaseAdmin, data ?? []);
});

export const getPublicCar = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => ({ slug: String(input.slug).slice(0, 120) }))
  .handler(async ({ data: { slug } }) => {
    const client = publicClient();
    const { data, error } = await client.from("cars").select("*").eq("slug", slug).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw notFound();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [car] = await withImages(supabaseAdmin, [data]);
    return car!;
  });
