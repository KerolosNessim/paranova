import { setRequestLocale } from "next-intl/server";
import { SearchDialog } from "@/features/search/components/search-dialog";
import { SiteFooter } from "@/features/site/components/site-footer";
import { SiteHeader } from "@/features/site/components/site-header";

export default async function SiteLayout({ children, params }: LayoutProps<"/[locale]">) {
  setRequestLocale((await params).locale);
  return (
    <>
      <SiteHeader search={<SearchDialog />} />
      {children}
      <SiteFooter />
    </>
  );
}
