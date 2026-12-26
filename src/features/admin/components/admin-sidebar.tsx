"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { ExternalLinkIcon, FilmIcon, LanguagesIcon, LayoutDashboardIcon, ListVideoIcon, LogOutIcon, MoonIcon, SettingsIcon, SunIcon } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { Link, usePathname } from "@/i18n/navigation";
import logo from "../../../../brand/logo/horizontal.svg";

const links = [
  ["/admin", "overview", LayoutDashboardIcon],
  ["/admin/content", "content", FilmIcon],
  ["/admin/shows", "shows", ListVideoIcon],
  ["/admin/settings", "settings", SettingsIcon],
] as const;

export function AdminSidebar({ signOut }: { signOut: (form: FormData) => Promise<void> }) {
  const t = useTranslations("admin");
  const nav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { setOpenMobile } = useSidebar();
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <Sidebar side={locale === "ar" ? "right" : "left"} dir={locale === "ar" ? "rtl" : "ltr"}>
      <SidebarHeader className="p-4">
        <Image src={logo} alt="PARANOVA" priority className="h-5 w-auto self-start" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {links.map(([href, key, Icon]) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton asChild size="lg" isActive={active(href)} className="border-s-2 border-transparent aria-[current=page]:border-sidebar-primary">
                    <Link href={href} onClick={() => setOpenMobile(false)} aria-current={active(href) ? "page" : undefined}>
                      <Icon />{t(`menu.${key}`)}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <Link href="/"><ExternalLinkIcon />{t("viewSite")}</Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <Link href={pathname} locale={locale === "ar" ? "en" : "ar"}><LanguagesIcon />{nav("otherLanguage")}</Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}>
              <SunIcon className="hidden dark:block" /><MoonIcon className="dark:hidden" />{nav("toggleTheme")}
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <form action={signOut}>
              <input type="hidden" name="locale" value={locale} />
              <SidebarMenuButton type="submit" size="lg"><LogOutIcon />{t("signOut")}</SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
