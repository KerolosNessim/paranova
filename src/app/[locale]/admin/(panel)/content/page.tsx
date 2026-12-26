import { setRequestLocale } from "next-intl/server";
import { ContentList } from "@/features/content/components/content-list";

export default async function ContentPage({ params, searchParams }: PageProps<"/[locale]/admin/content">) {
  setRequestLocale((await params).locale);
  const query = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  return <ContentList q={one(query.q)} type={one(query.type)} status={one(query.status)} sort={one(query.sort)} />;
}
