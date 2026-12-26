import { setRequestLocale } from "next-intl/server";
import { ForgotForm } from "@/features/auth/components/reset-forms";

export default async function ForgotPage({ params }: PageProps<"/[locale]/admin/forgot">) {
  setRequestLocale((await params).locale);
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center px-[4vw]">
      <ForgotForm />
    </main>
  );
}
