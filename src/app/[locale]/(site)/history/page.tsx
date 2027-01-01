import { setRequestLocale } from "next-intl/server";
import { HistoryView } from "@/features/history/components/history-view";

export default async function HistoryPage({ params, searchParams }: PageProps<"/[locale]/history">) {
  setRequestLocale((await params).locale);
  const { series } = await searchParams;
  return <HistoryView series={typeof series === "string" ? series : undefined} />;
}
