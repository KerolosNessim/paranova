"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { saveShow } from "../actions";
import { DeleteShow } from "./row-actions";

export type ShowRow = { id: string; kind: "podcast" | "sketch_series"; name_ar: string; name_en: string; description_ar: string | null; description_en: string | null };

/** Podcast shows and sketch series, named in both languages (FR-AD-08, D-02). */
export function ShowsManager({ shows }: { shows: ShowRow[] }) {
  const t = useTranslations("content");
  const locale = useLocale();
  // null: closed, "new": adding, a row: editing it.
  const [open, setOpen] = useState<ShowRow | "new" | null>(null);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold">{t("showsHeading")}</h1>
        <Button onClick={() => setOpen("new")}><PlusIcon data-icon="inline-start" />{t("addShow")}</Button>
      </div>

      {shows.length === 0 ? (
        <p className="text-muted-foreground">{t("noShows")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("type")}</TableHead>
              <TableHead className="text-end">{t("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shows.map((s) => {
              const name = locale === "ar" ? s.name_ar : s.name_en;
              return (
                <TableRow key={s.id}>
                  <TableCell>{name}</TableCell>
                  <TableCell>{t(`kinds.${s.kind}`)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button variant="ghost" size="icon" aria-label={t("edit")} onClick={() => setOpen(s)}><PencilIcon /></Button>
                      <DeleteShow id={s.id} name={name} />
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-lg" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t(open === "new" ? "addShow" : "editShow")}</DialogTitle>
          </DialogHeader>
          {/* Mounted only while open, so it always starts from the chosen row. */}
          {open && <ShowForm show={open === "new" ? null : open} onDone={() => setOpen(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ShowForm({ show, onDone }: { show: ShowRow | null; onDone: () => void }) {
  const t = useTranslations("content");
  const [failed, setFailed] = useState(false);
  const [saving, start] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    start(async () => {
      if ((await saveShow(show?.id ?? null, input)).ok) onDone();
      else setFailed(true);
    });
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="kind">{t("type")}</FieldLabel>
          <Select name="kind" defaultValue={show?.kind ?? "podcast"}>
            <SelectTrigger id="kind" className="w-full data-[size=default]:h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="podcast">{t("kinds.podcast")}</SelectItem>
              <SelectItem value="sketch_series">{t("kinds.sketch_series")}</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        {(["ar", "en"] as const).map((l) => (
          <FieldGroup key={l}>
            <Field>
              <FieldLabel htmlFor={`name_${l}`}>{t(`name_${l}`)}</FieldLabel>
              <Input id={`name_${l}`} name={`name_${l}`} required maxLength={100} dir={l === "ar" ? "rtl" : "ltr"} defaultValue={show?.[`name_${l}`]} className="h-11" />
            </Field>
            <Field>
              <FieldLabel htmlFor={`description_${l}`}>{t(`description_${l}`)}</FieldLabel>
              <Textarea id={`description_${l}`} name={`description_${l}`} maxLength={1000} dir={l === "ar" ? "rtl" : "ltr"} defaultValue={show?.[`description_${l}`] ?? ""} />
            </Field>
          </FieldGroup>
        ))}
        {failed && <FieldError>{t("failed")}</FieldError>}
        <div className="flex gap-2">
          <Button type="submit" size="lg" disabled={saving}>{t(saving ? "saving" : "save")}</Button>
          <Button type="button" size="lg" variant="outline" onClick={onDone}>{t("cancel")}</Button>
        </div>
      </FieldGroup>
    </form>
  );
}
