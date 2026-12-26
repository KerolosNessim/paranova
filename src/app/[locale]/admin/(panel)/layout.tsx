import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { AdminSidebar } from "@/features/admin/components/admin-sidebar";
import { signOut } from "@/features/auth/actions";
import { requireAdmin } from "@/lib/supabase";

export default async function PanelLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  setRequestLocale(locale);
  // The proxy already checks this; checked again next to the data.
  if (!(await requireAdmin().catch(() => null))) redirect(`/${locale}/admin/sign-in`);
  const t = await getTranslations("admin");

  return (
    <SidebarProvider>
      <AdminSidebar signOut={signOut} />
      <SidebarInset>
        <header className="sticky top-0 z-20 mb-6 flex h-14 items-center border-b border-sidebar-border bg-sidebar px-4 md:px-8">
          <SidebarTrigger className="size-11" aria-label={t("toggleSidebar")} />
        </header>
        <div className="px-4 pb-16 md:px-8">{children}</div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}
