import { setRequestLocale } from "next-intl/server";
import { AboutView } from "@/features/about/components/about-view";

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  setRequestLocale((await params).locale);
  return <AboutView />;
}
