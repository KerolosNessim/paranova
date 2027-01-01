import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export default async function SignInPage({ params }: PageProps<"/[locale]/admin/sign-in">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("nav");
  return (
    <AuthShell
      links={
        <>
          <Link href="/admin/change-password" className="flex min-h-11 items-center text-muted-foreground underline underline-offset-4">{(await getTranslations("password"))("heading")}</Link>
          <Link href="/" className="flex min-h-11 items-center text-muted-foreground underline underline-offset-4">{t("home")}</Link>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
