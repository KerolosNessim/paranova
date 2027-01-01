"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { DramaIcon, FilmIcon, HouseIcon, LandmarkIcon, MenuIcon, MicIcon, MoonIcon, SunIcon, UsersIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { glass, links } from "../links";
import { AnimatedLogo } from "./animated-logo";

const icons = { home: HouseIcon, documentaries: FilmIcon, podcasts: MicIcon, sketches: DramaIcon, history: LandmarkIcon, about: UsersIcon };

export function SiteHeader({ search }: { search: React.ReactNode }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const other = locale === "ar" ? "en" : "ar";
  const current = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const bar = useRef<HTMLElement>(null);

  // The bar drops in from above on first load.
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(bar.current, { yPercent: -150, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", clearProps: "transform" });
    });
  });

  const items = links.map(([href, key]) => {
    const Icon = icons[key];
    return (
      <Link
        key={href}
        href={href}
        aria-current={current(href) ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-2 rounded-full px-3 whitespace-nowrap transition-colors 2xl:px-4",
          // Colour and weight only, so the state does not rest on colour alone.
          current(href) ? "font-bold text-primary" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Icon className="size-4 shrink-0" />
        {t(key)}
      </Link>
    );
  });

  // Floats over the page: pages without a full-bleed hero need top padding.
  // Hidden until GSAP drops it in, but only when scripting can run.
  return (
    <header
      ref={bar}
      className={cn(
        "fixed inset-x-3 top-3 z-30 flex h-16 items-center gap-2 rounded-md border px-2 shadow-lg shadow-black/20 motion-safe:[@media(scripting:enabled)]:invisible sm:px-5 lg:inset-x-[3vw] xl:gap-3",
        glass,
      )}
    >
      <Link href="/" className="flex min-h-11 shrink-0 items-center xl:flex-1">
        <AnimatedLogo />
      </Link>
      <nav aria-label={t("main")} className="hidden gap-1 text-sm xl:flex 2xl:text-base">{items}</nav>

      <div className="ms-auto flex items-center justify-end sm:gap-1 xl:flex-1">
        {search}
        <Button asChild variant="ghost" className="px-2 sm:px-4">
          <Link href={pathname} locale={other} lang={other}>{t("otherLanguage")}</Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("toggleTheme")}
          onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
        >
          <SunIcon className="hidden dark:block" />
          <MoonIcon className="dark:hidden" />
        </Button>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="xl:hidden" aria-label={t("menu")}>
              <MenuIcon />
            </Button>
          </SheetTrigger>
          <SheetContent side={locale === "ar" ? "left" : "right"} showCloseButton={false} aria-describedby={undefined} className={cn("p-5", glass)}>
            <div className="flex items-center justify-between">
              <SheetTitle className="sr-only">{t("menu")}</SheetTitle>
              <SheetClose asChild>
                <Link href="/" className="flex min-h-11 items-center">
                  <AnimatedLogo />
                </Link>
              </SheetClose>
              <SheetClose asChild>
                <Button variant="ghost" size="icon" aria-label={t("close")}><XIcon /></Button>
              </SheetClose>
            </div>
            <nav aria-label={t("main")} className="flex flex-col items-start gap-2 text-lg">
              {links.map(([href], i) => (
                <SheetClose asChild key={href}>{items[i]}</SheetClose>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
