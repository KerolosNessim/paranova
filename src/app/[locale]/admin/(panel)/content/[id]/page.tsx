import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContentForm, type Content, type Show } from "@/features/content/components/content-form";
import { createSupabase } from "@/lib/supabase";

export default async function EditContentPage({ params }: PageProps<"/[locale]/admin/content/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("content");
  const supabase = await createSupabase();
  const [content, shows] = await Promise.all([
    supabase.from("contents").select("*, credits(person_name, role), timestamps(time_seconds, label)").eq("id", id).maybeSingle(),
    supabase.from("shows").select("id, kind, name_ar, name_en").overrideTypes<Show[], { merge: false }>(),
  ]);
  if (!content.data) notFound();
  return (
    <div className="grid gap-6">
      <h1 className="text-xl font-bold">{t("edit")}</h1>
      <ContentForm content={content.data as Content} shows={shows.data ?? []} />
    </div>
  );
}
