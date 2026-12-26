import { setRequestLocale } from "next-intl/server";
import { DocumentariesView } from "@/features/catalog/components/documentaries-view";

export default async function DocumentariesPage({ params, searchParams }: PageProps<"/[locale]/documentaries">) {
  setRequestLocale((await params).locale);
  const { year } = await searchParams;
  return <DocumentariesView year={typeof year === "string" ? year : undefined} />;
}
