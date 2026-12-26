"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dropzone } from "@/components/dropzone";
import { UploadProgress } from "@/components/upload-progress";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Asset } from "@/lib/asset-ids";
import { MediaPreview, toCloudinary } from "@/lib/media";
import { useUploadCleanup } from "@/lib/use-upload-cleanup";
import { deleteMember, saveMember, saveSettings } from "../actions";
import type { Member, Settings } from "../types";

const TEXTS = ["intro", "story", "vision"] as const;
const SOCIAL = ["instagram", "facebook", "youtube", "tiktok", "email"] as const;
const LANGS = ["ar", "en"] as const;
const dirOf = (l: "ar" | "en") => (l === "ar" ? "rtl" : "ltr");

/** File input that uploads to Cloudinary and reports the URL. */
function Upload({ id, label, resource, value, onChange, onUpload }: { id: string; label: string; resource: "image" | "video"; value: string | null; onChange: (url: string) => void; onUpload: (asset: Asset) => void }) {
  const t = useTranslations("settings");
  const [percent, setPercent] = useState<number | null>(null);
  const [error, setError] = useState(false);

  async function pick(file: File) {
    setError(false);
    if (file.size > (resource === "image" ? 10 : 100) * 1024 * 1024) return setError(true);
    setPercent(0);
    try {
      const uploaded = await toCloudinary(file, resource, setPercent);
      onUpload({ source: "cloudinary", id: uploaded.public_id, kind: resource });
      onChange(uploaded.secure_url);
    } catch {
      setError(true);
    } finally {
      setPercent(null);
    }
  }

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {value && resource === "video" && <MediaPreview url={value} kind="video" mux={false} title={label} />}
      {value && resource === "image" && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary upload
        <img src={value} alt={label} className="size-32 rounded-md object-cover" />
      )}
      <Dropzone id={id} accept={`${resource}/*`} disabled={percent !== null} onFile={pick} />
      {percent !== null && <UploadProgress percent={percent} />}
      {error && <FieldError>{t("uploadFailed")}</FieldError>}
    </Field>
  );
}

export function SettingsManager({ settings, team }: { settings: Settings; team: Member[] }) {
  const t = useTranslations("settings");
  const locale = useLocale() === "en" ? "en" : "ar";
  const [promo, setPromo] = useState(settings.promo?.url ?? null);
  const [poster, setPoster] = useState(settings.promo?.poster ?? null);
  const [open, setOpen] = useState<Member | "new" | null>(null);
  const uploads = useUploadCleanup();
  const [saving, start] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (name: string) => String(form.get(name) ?? "");
    const input = {
      about: Object.fromEntries(TEXTS.map((k) => [k, { ar: get(`${k}_ar`), en: get(`${k}_en`) }])),
      social: Object.fromEntries(SOCIAL.map((k) => [k, get(k)])),
      promo: { url: promo, poster },
    };
    start(async () => {
      if ((await uploads.saving(() => saveSettings(input))).ok) toast.success(t("saved"));
      else toast.error(t("failed"));
    });
  }

  return (
    <div className="grid max-w-3xl gap-10">
      <h1 className="text-xl font-bold">{t("heading")}</h1>

      <form onSubmit={submit}>
        <FieldGroup>
          {TEXTS.map((key) => (
            <div key={key} className="grid gap-4 sm:grid-cols-2">
              {LANGS.map((l) => (
                <Field key={l}>
                  <FieldLabel htmlFor={`${key}_${l}`}>{t(`${key}_${l}`)}</FieldLabel>
                  <Textarea id={`${key}_${l}`} name={`${key}_${l}`} rows={3} maxLength={5000} dir={dirOf(l)} defaultValue={settings.about?.[key]?.[l]} />
                </Field>
              ))}
            </div>
          ))}
          <Upload id="promo" label={t("promo")} resource="video" value={promo} onChange={setPromo} onUpload={uploads.track} />
          <Upload id="poster" label={t("poster")} resource="image" value={poster} onChange={setPoster} onUpload={uploads.track} />
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL.map((key) => (
              <Field key={key}>
                <FieldLabel htmlFor={key}>{t(`social.${key}`)}</FieldLabel>
                <Input id={key} name={key} type={key === "email" ? "email" : "url"} dir="ltr" defaultValue={settings.social?.[key]} className="h-11" />
              </Field>
            ))}
          </div>
          <Button type="submit" size="lg" className="justify-self-start" disabled={saving}>{t(saving ? "saving" : "save")}</Button>
        </FieldGroup>
      </form>

      <section className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold">{t("team")}</h2>
          <Button onClick={() => setOpen("new")}><PlusIcon data-icon="inline-start" />{t("addMember")}</Button>
        </div>
        {team.length === 0 ? (
          <p className="text-muted-foreground">{t("noTeam")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("name")}</TableHead>
                <TableHead>{t("role")}</TableHead>
                <TableHead className="text-end">{t("actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {m.photo_url && (
                        // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                        <img src={m.photo_url} alt="" className="size-10 rounded-full object-cover" />
                      )}
                      {m[`name_${locale}`]}
                    </div>
                  </TableCell>
                  <TableCell>{m[`role_${locale}`]}</TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button variant="ghost" size="icon" aria-label={t("edit")} onClick={() => setOpen(m)}><PencilIcon /></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={t("delete")}><Trash2Icon /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>{t("deleteTitle", { name: m[`name_${locale}`] })}</AlertDialogTitle>
                            <AlertDialogDescription>{t("deleteText")}</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                            <AlertDialogAction onClick={async () => { if (!(await deleteMember(m.id)).ok) toast.error(t("failed")); }}><Trash2Icon />{t("delete")}</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent showCloseButton={false} aria-describedby={undefined} className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{t(open === "new" ? "addMember" : "editMember")}</DialogTitle></DialogHeader>
          {open && <MemberForm member={open === "new" ? null : open} onDone={() => setOpen(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MemberForm({ member, onDone }: { member: Member | null; onDone: () => void }) {
  const t = useTranslations("settings");
  const [photo, setPhoto] = useState(member?.photo_url ?? null);
  const uploads = useUploadCleanup();
  const [failed, setFailed] = useState(false);
  const [saving, start] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { ...Object.fromEntries(new FormData(event.currentTarget)), photo_url: photo };
    start(async () => {
      if ((await uploads.saving(() => saveMember(member?.id ?? null, input))).ok) onDone();
      else setFailed(true);
    });
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        {LANGS.map((l) => (
          <FieldGroup key={l}>
            {(["name", "role", "bio"] as const).map((key) => (
              <Field key={key}>
                <FieldLabel htmlFor={`${key}_${l}`}>{t(`${key}_${l}`)}</FieldLabel>
                <Input id={`${key}_${l}`} name={`${key}_${l}`} required={key === "name"} dir={dirOf(l)} defaultValue={member?.[`${key}_${l}`] ?? ""} className="h-11" />
              </Field>
            ))}
          </FieldGroup>
        ))}
        <Upload id="photo" label={t("photo")} resource="image" value={photo} onChange={setPhoto} onUpload={uploads.track} />
        <Field>
          <FieldLabel htmlFor="sort_order">{t("order")}</FieldLabel>
          <Input id="sort_order" name="sort_order" type="number" min={0} max={999} defaultValue={member?.sort_order ?? 0} className="h-11" />
        </Field>
        {failed && <FieldError>{t("failed")}</FieldError>}
        <div className="flex gap-2">
          <Button type="submit" size="lg" disabled={saving}>{t(saving ? "saving" : "save")}</Button>
          <Button type="button" size="lg" variant="outline" onClick={onDone}>{t("cancel")}</Button>
        </div>
      </FieldGroup>
    </form>
  );
}
