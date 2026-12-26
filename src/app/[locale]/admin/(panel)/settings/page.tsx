import { setRequestLocale } from "next-intl/server";
import { SettingsManager } from "@/features/about/components/settings-manager";
import type { Member, Settings } from "@/features/about/types";
import { createSupabase, getSettings } from "@/lib/supabase";

export default async function SettingsPage({ params }: PageProps<"/[locale]/admin/settings">) {
  setRequestLocale((await params).locale);
  const { data } = await (await createSupabase()).from("team_members").select("*").order("sort_order").overrideTypes<Member[], { merge: false }>();
  return <SettingsManager settings={(await getSettings()) as Settings} team={data ?? []} />;
}
