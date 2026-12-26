import { setRequestLocale } from "next-intl/server";
import { PodcastsView } from "@/features/podcasts/components/podcasts-view";

export default async function PodcastsPage({ params, searchParams }: PageProps<"/[locale]/podcasts">) {
  setRequestLocale((await params).locale);
  const { show } = await searchParams;
  return <PodcastsView show={typeof show === "string" ? show : undefined} />;
}
