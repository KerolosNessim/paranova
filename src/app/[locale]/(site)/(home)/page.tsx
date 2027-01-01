import { setRequestLocale } from "next-intl/server";
import { Documentaries } from "@/features/home/components/documentaries";
import { Latest } from "@/features/home/components/latest";
import { Podcasts } from "@/features/home/components/podcasts";
import { HistoryStories } from "@/features/home/components/history-stories";
import { Hero } from "@/features/home/components/hero";
import { Sketches } from "@/features/home/components/sketches";
import { getHome } from "@/features/home/queries";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  setRequestLocale((await params).locale);
  const { intro, poster, featured, rails } = await getHome();
  return (
    <main>
      <h1 className="sr-only">PARANOVA</h1>
      <Hero intro={intro} poster={poster} featured={featured} />
      <Latest items={rails.find((rail) => rail.key === "latest")?.items ?? []} />
      <Documentaries items={rails.find((rail) => rail.key === "documentaries")?.items ?? []} />
      <HistoryStories items={rails.find((rail) => rail.key === "history")?.items ?? []} />
      <Podcasts items={rails.find((rail) => rail.key === "podcasts")?.items ?? []} />
      <Sketches items={rails.find((rail) => rail.key === "sketches")?.items ?? []} />
    </main>
  );
}
