"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signIn } from "../actions";
import { PasswordInput } from "./password-input";

export function SignInForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(signIn, { ok: true });

  return (
    <form action={action}>
      <input type="hidden" name="locale" value={locale} />
      <FieldGroup>
        <h1 className="text-center text-xl font-bold">{t("title")}</h1>
        <Field>
          <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="username" required dir="ltr" className="h-11" />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
          <PasswordInput id="password" name="password" autoComplete="current-password" required />
        </Field>
        {!state.ok && <FieldError>{t("invalid")}</FieldError>}
        <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>{t(pending ? "signingIn" : "signIn")}</Button>
      </FieldGroup>
    </form>
  );
}
