import { setRequestLocale } from "next-intl/server";
import { SketchesView } from "@/features/sketches/components/sketches-view";

export default async function SketchesPage({ params, searchParams }: PageProps<"/[locale]/sketches">) {
  setRequestLocale((await params).locale);
  const { series } = await searchParams;
  return <SketchesView series={typeof series === "string" ? series : undefined} />;
}
