"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestReset, updatePassword } from "../actions";

export function ForgotForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(requestReset, { sent: false });
  return (
    <form action={action} className="w-full max-w-sm">
      <input type="hidden" name="locale" value={locale} />
      <FieldGroup>
        <h1 className="text-xl font-bold">{t("forgotTitle")}</h1>
        <Field>
          <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="username" required dir="ltr" className="h-11" />
        </Field>
        {state.sent && <p role="status">{t("resetSent")}</p>}
        <Button type="submit" size="lg" disabled={pending}>{t("sendLink")}</Button>
      </FieldGroup>
    </form>
  );
}

export function ResetForm({ code }: { code: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState(updatePassword, { ok: true });
  return (
    <form action={action} className="w-full max-w-sm">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="code" value={code} />
      <FieldGroup>
        <h1 className="text-xl font-bold">{t("resetTitle")}</h1>
        <Field>
          <FieldLabel htmlFor="password">{t("newPassword")}</FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required dir="ltr" className="h-11" />
        </Field>
        {!state.ok && <FieldError>{t("resetFailed")}</FieldError>}
        <Button type="submit" size="lg" disabled={pending}>{t("savePassword")}</Button>
      </FieldGroup>
    </form>
  );
}
