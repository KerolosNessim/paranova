import { setRequestLocale } from "next-intl/server";
import { ResetForm } from "@/features/auth/components/reset-forms";

export default async function ResetPage({ params, searchParams }: PageProps<"/[locale]/admin/reset">) {
  setRequestLocale((await params).locale);
  const { code } = await searchParams;
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center px-[4vw]">
      <ResetForm code={typeof code === "string" ? code : ""} />
    </main>
  );
}
