import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

/** Any address no other route claims, so it gets the site's own 404. */
export default async function UnknownPage({ params }: PageProps<"/[locale]/[...rest]">) {
  setRequestLocale((await params).locale);
  notFound();
}
