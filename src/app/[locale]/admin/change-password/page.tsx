import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";

export default async function ChangePasswordPage({ params }: PageProps<"/[locale]/admin/change-password">) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("password");
  return (
    <AuthShell
      links={
        <>
          <Link href="/admin/sign-in" className="flex min-h-11 items-center text-muted-foreground underline underline-offset-4">{t("back")}</Link>
        </>
      }
    >
      <ChangePasswordForm />
    </AuthShell>
  );
}
