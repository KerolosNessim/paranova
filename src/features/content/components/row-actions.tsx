"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { EyeIcon, EyeOffIcon, PencilIcon, StarIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { deleteContent, deleteShow, setFeatured, setStatus } from "../actions";

/** Delete button that always asks first (FR-AD-11). */
function ConfirmDelete({ name, onConfirm, disabled }: { name: string; onConfirm: () => void; disabled?: boolean }) {
  const t = useTranslations("content");
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" disabled={disabled} aria-label={t("delete")}><Trash2Icon /></Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteTitle", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("deleteText")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}><Trash2Icon />{t("delete")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function RowActions({ id, title, published, featured }: { id: string; title: string; published: boolean; featured: boolean }) {
  const t = useTranslations("content");
  const [busy, start] = useTransition();
  const run = (action: () => Promise<{ ok: boolean; mediaLeft?: boolean }>) =>
    start(async () => {
      const result = await action();
      if (!result.ok) toast.error(t("failed"));
      else if (result.mediaLeft) toast.warning(t("mediaLeft"));
    });
  const publishLabel = t(published ? "unpublish" : "publish");

  return (
    <div className="flex justify-end">
      <Button variant="ghost" size="icon" disabled={busy} aria-label={publishLabel} title={publishLabel}
        onClick={() => run(() => setStatus(id, published ? "draft" : "published"))}>
        {published ? <EyeIcon /> : <EyeOffIcon />}
      </Button>
      <Button variant="ghost" size="icon" disabled={busy} aria-pressed={featured} aria-label={t("feature")} title={t("feature")}
        onClick={() => run(() => setFeatured(id, !featured))}>
        <StarIcon className={featured ? "fill-primary text-primary" : undefined} />
      </Button>
      <Button asChild variant="ghost" size="icon">
        <Link href={`/admin/content/${id}`} aria-label={t("edit")} title={t("edit")}><PencilIcon /></Link>
      </Button>
      <ConfirmDelete name={title} disabled={busy} onConfirm={() => run(() => deleteContent(id))} />
    </div>
  );
}

export function DeleteShow({ id, name }: { id: string; name: string }) {
  const t = useTranslations("content");
  const [busy, start] = useTransition();
  return <ConfirmDelete name={name} disabled={busy} onConfirm={() => start(async () => { if (!(await deleteShow(id)).ok) toast.error(t("failed")); })} />;
}
