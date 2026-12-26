import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContentForm, type Show } from "@/features/content/components/content-form";
import { createSupabase } from "@/lib/supabase";

export default async function NewContentPage({ params }: PageProps<"/[locale]/admin/content/new">) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("content");
  const { data } = await (await createSupabase()).from("shows").select("id, kind, name_ar, name_en").overrideTypes<Show[], { merge: false }>();
  return (
    <div className="grid gap-6">
      <h1 className="text-xl font-bold">{t("add")}</h1>
      <ContentForm shows={data ?? []} />
    </div>
  );
}
