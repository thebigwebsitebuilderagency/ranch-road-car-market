import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { Car, CarRow } from "@/lib/cars";

export const CAR_PHOTO_BUCKET = "car-photos";
const SIGNED_URL_SECONDS = 60 * 60 * 24 * 7;

/** Sample photos live in /public; uploaded photos are stored as a path inside the car-photos bucket. */
export function isStoredPhoto(imageUrl: string): boolean {
  return imageUrl !== "" && !imageUrl.startsWith("/") && !/^https?:\/\//.test(imageUrl);
}

export async function withImages(client: SupabaseClient<Database>, rows: CarRow[]): Promise<Car[]> {
  const paths = rows.map((r) => r.image_url).filter(isStoredPhoto);
  const signed = new Map<string, string>();
  if (paths.length > 0) {
    const { data } = await client.storage.from(CAR_PHOTO_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
    }
  }
  return rows.map((r) => ({
    ...r,
    image: isStoredPhoto(r.image_url) ? (signed.get(r.image_url) ?? "") : r.image_url,
  }));
}
