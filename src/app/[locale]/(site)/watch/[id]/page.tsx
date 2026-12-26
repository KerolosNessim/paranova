import { setRequestLocale } from "next-intl/server";
import { Watch } from "@/features/player/components/watch";

export default async function WatchPage({ params }: PageProps<"/[locale]/watch/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <Watch id={id} />;
}
