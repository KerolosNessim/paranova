import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { createSupabase, getSettings } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import logo from "../../../../brand/logo/horizontal.svg";
import { glass, links } from "../links";
import { FooterWordmark } from "./footer-wordmark";

const link = "flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground";
const heading = "mb-2 font-bold text-foreground";

export async function SiteFooter() {
  const [t, nav, about] = await Promise.all([getTranslations("footer"), getTranslations("nav"), getTranslations("about")]);
  const supabase = await createSupabase();
  // Published only: a signed-in admin must not see drafts on the public site.
  const [{ data: latest }, settings] = await Promise.all([
    supabase.from("contents").select("id, title, language").eq("status", "published").order("published_at", { ascending: false }).limit(4),
    getSettings(),
  ]);
  const social = Object.entries((settings.social ?? {}) as Record<string, string>).filter(([, value]) => value);

  return (
    <footer className="relative isolate overflow-hidden pt-16">
      {/* Colour behind the glass, so the blur has something to show. */}
      <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(50%_50%_at_75%_50%,var(--primary),transparent)] opacity-25" />
      <div className={cn("mx-3 rounded-3xl border p-6 shadow-lg shadow-black/20 sm:p-10 lg:mx-[3vw]", glass)}>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.4fr_1fr]">
          <div className="grid content-start justify-items-start gap-4">
            <Image src={logo} alt="PARANOVA" className="h-7 w-auto" />
            <p className="max-w-xs text-muted-foreground">{t("line")}</p>
          </div>

          <nav aria-label={t("pages")}>
            <h2 className={heading}>{t("pages")}</h2>
            {links.map(([href, key]) => (
              <Link key={href} href={href} className={link}>{nav(key)}</Link>
            ))}
          </nav>

          {!!latest?.length && (
            <nav aria-label={t("latest")}>
              <h2 className={heading}>{t("latest")}</h2>
              {latest.map((item) => (
                <Link key={item.id} href={`/watch/${item.id}`} className={link}>
                  <span lang={item.language} dir="auto" className="line-clamp-1">{item.title}</span>
                </Link>
              ))}
            </nav>
          )}

          {social.length > 0 && (
            <div>
              <h2 className={heading}>{t("follow")}</h2>
              <ul className="flex flex-wrap gap-2 pt-2">
                {social.map(([key, value]) => (
                  <li key={key}>
                    <Button asChild variant="outline" className="h-11 rounded-full px-4">
                      <a href={key === "email" ? `mailto:${value}` : value} {...(key !== "email" && { target: "_blank", rel: "noreferrer" })}>
                        {about(`social.${key as "email"}`)}
                        <ArrowUpRightIcon className="rtl:-scale-x-100" />
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t pt-4 text-sm text-muted-foreground">
          <p>
            <bdi dir="ltr">© {new Date().getFullYear()} PARANOVA</bdi>
          </p>
          {/* No prefetch: it would count as admin activity and keep an idle session alive. */}
          <Link href="/admin" prefetch={false} className={cn(link, "underline underline-offset-4")}>{t("dashboard")}</Link>
        </div>
      </div>
      <FooterWordmark label={t("top")} />
    </footer>
  );
}
