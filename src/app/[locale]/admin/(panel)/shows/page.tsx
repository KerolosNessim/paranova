import { setRequestLocale } from "next-intl/server";
import { ShowsManager, type ShowRow } from "@/features/content/components/shows-manager";
import { createSupabase } from "@/lib/supabase";

export default async function ShowsPage({ params }: PageProps<"/[locale]/admin/shows">) {
  setRequestLocale((await params).locale);
  const { data } = await (await createSupabase()).from("shows").select("*").order("created_at").overrideTypes<ShowRow[], { merge: false }>();
  return <ShowsManager shows={data ?? []} />;
}
