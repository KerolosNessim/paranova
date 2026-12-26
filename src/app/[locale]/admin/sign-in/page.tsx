import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export default async function SignInPage({ params }: PageProps<"/[locale]/admin/sign-in">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("nav");
  return (
    <main className="grid min-h-dvh content-center justify-items-center gap-4 px-[4vw] py-16">
      <SignInForm />
      <Link href="/" className="flex min-h-11 items-center text-muted-foreground underline underline-offset-4">{t("home")}</Link>
    </main>
  );
}
