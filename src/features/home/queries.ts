import { createSupabase, getSettings } from "@/lib/supabase";

export type Item = { id: string; title: string; description: string; type: "documentary" | "podcast" | "sketch" | "history"; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null; is_featured: boolean; production_year: number | null; season_number: number | null; episode_number: number | null; orientation: "landscape" | "portrait"; credits: { person_name: string; role: "director" | "camera" | "editing" | "writing" }[]; shows: { name_ar: string; name_en: string } | null };

/** Published items only: a signed-in admin must not see drafts on the public site. */
export async function getHome() {
  const supabase = await createSupabase();
  const { data } = await supabase
    .from("contents")
    .select("id, title, description, type, language, cover_url, duration_seconds, is_featured, production_year, season_number, episode_number, orientation, credits(person_name, role), shows(name_ar, name_en)")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .overrideTypes<Item[], { merge: false }>();
  const items = data ?? [];
  const settings = await getSettings();
  const of = (type: Item["type"]) => items.filter((i) => i.type === type);

  return {
    intro: (settings.about as { intro?: { ar: string; en: string } } | undefined)?.intro,
    poster: (settings.promo as { poster?: string | null } | undefined)?.poster ?? null,
    featured: items.filter((i) => i.is_featured).slice(0, 5),
    rails: [
      { key: "latest" as const, items: items.slice(0, 10) }, // A-06
      { key: "documentaries" as const, items: of("documentary") },
      { key: "podcasts" as const, items: of("podcast") },
      { key: "sketches" as const, items: of("sketch") },
      { key: "history" as const, items: of("history") },
    ].filter((rail) => rail.items.length > 0),
  };
}
