import { getTranslations, setRequestLocale } from "next-intl/server";
import { Dashboard } from "@/features/admin/components/dashboard";

export default async function AdminPage({ params }: PageProps<"/[locale]/admin">) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("admin");
  return (
    <div className="grid gap-6">
      <h1 className="text-xl font-bold">{t("menu.overview")}</h1>
      <Dashboard />
    </div>
  );
}
