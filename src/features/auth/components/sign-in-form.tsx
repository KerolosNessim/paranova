"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { signIn } from "../actions";

export function SignInForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(signIn, { ok: true });

  return (
    <form action={action} className="w-full max-w-sm">
      <input type="hidden" name="locale" value={locale} />
      <FieldGroup>
        <h1 className="text-xl font-bold">{t("title")}</h1>
        <Field>
          <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="username" required dir="ltr" className="h-11" />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required dir="ltr" className="h-11" />
        </Field>
        {!state.ok && <FieldError>{t("invalid")}</FieldError>}
        <Link href="/admin/forgot" className="flex min-h-11 items-center underline underline-offset-4">{t("forgot")}</Link>
        <Button type="submit" size="lg" disabled={pending}>{t(pending ? "signingIn" : "signIn")}</Button>
      </FieldGroup>
    </form>
  );
}
