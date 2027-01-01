"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { changePassword, type PasswordState } from "../actions";
import { PasswordInput } from "./password-input";

const FIELDS = [
  ["email", "username"],
  ["current", "current-password"],
  ["password", "new-password"],
  ["confirm", "new-password"],
] as const;

export function ChangePasswordForm() {
  const t = useTranslations("password");
  const locale = useLocale();
  const [{ status }, action, pending] = useActionState<PasswordState, FormData>(changePassword, { status: "idle" });

  return (
    <form action={action}>
      <input type="hidden" name="locale" value={locale} />
      <FieldGroup>
        <div className="grid gap-2 text-center">
          <h1 className="text-xl font-bold">{t("heading")}</h1>
          <p className="text-muted-foreground">{t("intro")}</p>
        </div>
        {FIELDS.map(([name, autoComplete]) => {
          const id = `pw_${name}`;
          const isNew = autoComplete === "new-password";
          return (
            <Field key={name}>
              <FieldLabel htmlFor={id}>{t(name)}</FieldLabel>
              {name === "email" ? (
                <Input id={id} name={name} type="email" autoComplete={autoComplete} required dir="ltr" className="h-11" />
              ) : (
                <PasswordInput id={id} name={name} autoComplete={autoComplete} required minLength={isNew ? 8 : undefined} maxLength={isNew ? 72 : undefined} />
              )}
              {name === "password" && <FieldDescription>{t("short")}</FieldDescription>}
            </Field>
          );
        })}
        {status !== "idle" && <FieldError>{t(status)}</FieldError>}
        <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>{t(pending ? "saving" : "save")}</Button>
      </FieldGroup>
    </form>
  );
}
