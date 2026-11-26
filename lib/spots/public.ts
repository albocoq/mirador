import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";

export type PublicSpot = {
  id: string;
  title: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  image_urls: string[] | null;
  tags: string[] | null;
  rating: number | null;
  altitude: number | null;
  is_removed: boolean | null;
  user_id: string;
  username: string | null;
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Public anon client — no cookies (safe for OG image routes). */
function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

/**
 * Prefer Supabase image transforms when possible — WhatsApp rejects multi-MB
 * phone photos pointed at as og:image.
 */
export function spotPhotoForOg(imageUrl: string) {
  const marker = "/storage/v1/object/public/";
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return imageUrl;
  const origin = imageUrl.slice(0, idx);
  const path = imageUrl.slice(idx + marker.length);
  return `${origin}/storage/v1/render/image/public/${path}?width=1200&height=630&resize=cover&quality=70`;
}

export const getPublicSpot = cache(
  async (id: string): Promise<PublicSpot | null> => {
    if (!UUID.test(id)) return null;

    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("spots")
      .select(
        "id, title, description, latitude, longitude, image_urls, tags, rating, altitude, is_removed, user_id",
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !data || data.is_removed) return null;

    const spot = data as Omit<PublicSpot, "username">;
    const { data: profile } = await supabase
      .from("profiles")
      .select("username")
      .eq("id", spot.user_id)
      .maybeSingle();

    return {
      ...spot,
      username: (profile?.username as string | null) ?? null,
    };
  },
);
