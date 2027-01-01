import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const perforations = "h-4 w-full bg-[linear-gradient(90deg,transparent_10px,var(--background)_10px_24px,transparent_24px)] bg-[length:34px_100%]";

/** A missing page as film leader: the countdown is stuck on 404 and the hand keeps sweeping. */
export function NotFoundScene({ admin = false }: { admin?: boolean }) {
  const t = useTranslations("states");
  const nav = useTranslations("nav");
  const links = admin ? ([["/admin/content", t("backToContent")]] as const) : ([["/", nav("home")], ["/documentaries", nav("documentaries")], ["/podcasts", nav("podcasts")], ["/sketches", nav("sketches")], ["/history", nav("history")]] as const);

  return (
    <div className="grid justify-items-center gap-6 text-center">
      <div aria-hidden className="w-full max-w-sm overflow-hidden rounded-2xl border border-foreground/10 bg-card py-3">
        <div className={perforations} />
        <div className="relative mx-auto my-4 grid aspect-square w-[min(13rem,65%)] place-items-center">
          <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_55%,var(--primary))] opacity-50 motion-safe:animate-[spin_2.4s_linear_infinite]" />
          <span className="absolute inset-0 rounded-full border-4 border-foreground/70" />
          <span className="absolute inset-[9%] rounded-full border-2 border-foreground/40" />
          <span className="absolute inset-x-[-12%] h-px bg-foreground/30" />
          <span className="absolute inset-y-[-6%] w-px bg-foreground/30" />
          <bdi dir="ltr" className="relative font-[family-name:var(--font-anybody)] text-[length:clamp(3.5rem,16vw,4.75rem)] leading-none font-black">404</bdi>
        </div>
        <div className={perforations} />
      </div>

      <div className="grid gap-3">
        <h1 className="text-xl leading-normal font-bold">{t("title")}</h1>
        <p className="mx-auto max-w-md leading-loose text-muted-foreground">{t("lead")}</p>
      </div>

      <ul className="flex flex-wrap justify-center gap-3">
        {links.map(([href, label], i) => (
          <li key={href}>
            <Link href={href} className={cn(buttonVariants({ variant: i === 0 ? "default" : "outline", size: "lg" }), "h-11 rounded-full px-6")}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
