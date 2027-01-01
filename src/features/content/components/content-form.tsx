"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { Dropzone } from "@/components/dropzone";
import { UploadProgress } from "@/components/upload-progress";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Link, useRouter } from "@/i18n/navigation";
import { formatDuration, parseDuration } from "@/lib/format";
import { saveContent } from "../actions";
import { KIND_OF, ROLES, STATUSES, TYPES, type ContentInput, type ContentType, type ShowKind } from "../schema";
import { MediaPreview, toCloudinary } from "@/lib/media";
import { sendInChunks } from "@/lib/send";
import { createMuxUpload, getMuxAsset } from "@/lib/uploads";
import type { Asset } from "@/lib/asset-ids";
import { useUploadCleanup } from "@/lib/use-upload-cleanup";

export type Show = { id: string; kind: ShowKind; name_ar: string; name_en: string };
type Media = Pick<ContentInput, "media_source" | "media_kind" | "media_asset_id" | "media_url" | "duration_seconds">;
export type Content = ContentInput & { id: string };

const MB = 1024 * 1024;
const noMedia: Media = { media_source: null, media_kind: "video", media_asset_id: null, media_url: null, duration_seconds: null };

async function toMux(file: File, onProgress: (percent: number) => void, onAsset: (asset: Asset) => void) {
  const upload = await createMuxUpload();
  if (!upload) throw new Error("Mux: no upload link");
  await sendInChunks(upload.url, file, onProgress);
  // Mux processes the file after the upload; wait up to 10 minutes.
  for (let i = 0; i < 200; i++) {
    // A dropped connection while waiting is not a failed upload; ask again.
    const asset = await getMuxAsset(upload.id).catch(() => ({ state: "pending" as const }));
    if ("assetId" in asset && asset.assetId) onAsset({ source: "mux", id: asset.assetId, kind: "video" });
    if (asset.state === "ready") return asset;
    if (asset.state === "error") throw new Error("Mux: processing");
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error("Mux: still processing after 10 minutes");
}

function Choice({ name, label, options, ...props }: { name: string; label: string; options: readonly (readonly [string, string])[] } & React.ComponentProps<typeof Select>) {
  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Select name={name} {...props}>
        <SelectTrigger id={name} className="w-full data-[size=default]:h-11"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map(([value, text]) => <SelectItem key={value} value={value}>{text}</SelectItem>)}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function ContentForm({ content, shows }: { content?: Content; shows: Show[] }) {
  const t = useTranslations("content");
  const locale = useLocale();
  const router = useRouter();
  const uploads = useUploadCleanup();
  const [type, setType] = useState<ContentType>(content?.type ?? "documentary");
  const [provider, setProvider] = useState<"cloudinary" | "mux">(content?.media_source ?? "cloudinary");
  const [cover, setCover] = useState(content?.cover_url ?? null);
  const [media, setMedia] = useState<Media>(content ?? noMedia);
  const [credits, setCredits] = useState(() => (content?.credits ?? []).map((c, key) => ({ key, ...c })));
  const [stamps, setStamps] = useState(() => (content?.timestamps ?? []).map((s, key) => ({ key, time: formatDuration(s.time_seconds), label: s.label })));
  const [nextKey, setNextKey] = useState(1000);
  const [uploading, setUploading] = useState<{ target: "cover" | "media"; percent: number } | null>(null);
  const [local, setLocal] = useState<{ target: "cover" | "media"; url: string; kind: "video" | "audio" } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();
  const newKey = () => { setNextKey(nextKey + 1); return nextKey; };

  async function upload(target: "cover" | "media", file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    const limit = target === "cover" ? 10 : provider === "cloudinary" ? 100 : Infinity;
    if (file.size > limit * MB) return setUploadError(t("tooLarge", { limit }));
    setUploading({ target, percent: 0 });
    const onProgress = (percent: number) => setUploading({ target, percent });
    const preview = URL.createObjectURL(file);
    setLocal({ target, url: preview, kind: file.type.startsWith("audio") ? "audio" : "video" });
    try {
      if (target === "cover") {
        const image = await toCloudinary(file, "image", onProgress);
        uploads.track({ source: "cloudinary", id: image.public_id, kind: "image" });
        return setCover(image.secure_url);
      }
      const media_kind = file.type.startsWith("audio") ? "audio" : "video";
      if (provider === "cloudinary") {
        const r = await toCloudinary(file, "video", onProgress);
        uploads.track({ source: "cloudinary", id: r.public_id, kind: "video" });
        setMedia({ media_source: "cloudinary", media_kind, media_asset_id: r.public_id, media_url: r.secure_url, duration_seconds: r.duration ? Math.round(r.duration) : null });
      } else {
        const r = await toMux(file, onProgress, uploads.track);
        setMedia({ media_source: "mux", media_kind, media_asset_id: r.assetId, media_url: r.url, duration_seconds: r.duration });
      }
    } catch (error) {
      // The reason matters when reporting a failure: which step, and the host's status.
      setUploadError(`${t("uploadFailed")} (${error instanceof Error ? error.message : "?"})`);
    } finally {
      setUploading(null);
      setLocal(null);
      URL.revokeObjectURL(preview);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const input = {
      title: form.title,
      type,
      language: form.language,
      status: form.status,
      description: form.description,
      cover_url: cover,
      media_source: media.media_source,
      media_kind: media.media_kind,
      media_asset_id: media.media_asset_id,
      media_url: media.media_url,
      duration_seconds: media.duration_seconds,
      production_year: form.production_year,
      orientation: form.orientation ?? "landscape",
      show_id: form.show_id && form.show_id !== "none" ? form.show_id : null,
      season_number: form.season_number,
      episode_number: form.episode_number,
      credits: credits.map(({ person_name, role }) => ({ person_name, role })),
      timestamps: stamps.map((s) => ({ time_seconds: parseDuration(s.time) ?? -1, label: s.label })),
    };
    startSaving(async () => {
      const result = await uploads.saving(() => saveContent(content?.id ?? null, input));
      setErrors(result.errors);
      if (result.ok) router.push("/admin/content");
      // Saved but a list failed: keep editing the same item instead of creating a second one.
      else if (!content && result.id) router.replace(`/admin/content/${result.id}`);
    });
  }

  const showOptions = [
    ["none", t("noShow")] as const,
    ...shows.filter((s) => type !== "documentary" && s.kind === KIND_OF[type]).map((s) => [s.id, locale === "ar" ? s.name_ar : s.name_en] as const),
  ];
  const number = (name: "production_year" | "season_number" | "episode_number") => (
    <Field>
      <FieldLabel htmlFor={name}>{t(name)}</FieldLabel>
      <Input id={name} name={name} type="number" inputMode="numeric" defaultValue={content?.[name] ?? ""} className="h-11" />
    </Field>
  );

  const coverShown = local?.target === "cover" ? local.url : cover;
  const mediaShown = local?.target === "media" ? { url: local.url, kind: local.kind, mux: false } : media.media_url ? { url: media.media_url, kind: media.media_kind, mux: media.media_source === "mux" } : null;

  return (
    <form onSubmit={submit} className="max-w-2xl">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="title">{t("title")}</FieldLabel>
          <Input id="title" name="title" required maxLength={200} dir="auto" defaultValue={content?.title} className="h-11" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Choice name="type" label={t("type")} value={type} onValueChange={(v) => setType(v as ContentType)} options={TYPES.map((v) => [v, t(`types.${v}`)] as const)} />
          <Choice name="language" label={t("language")} defaultValue={content?.language ?? "ar"} options={[["ar", "العربية"], ["en", "English"]]} />
          <Choice name="status" label={t("status")} defaultValue={content?.status ?? "draft"} options={STATUSES.map((v) => [v, t(`statuses.${v}`)] as const)} />
        </div>
        <Field>
          <FieldLabel htmlFor="description">{t("description")}</FieldLabel>
          <Textarea id="description" name="description" rows={4} maxLength={5000} dir="auto" defaultValue={content?.description} />
        </Field>

        <Field>
          <FieldLabel htmlFor="cover">{t("cover")}</FieldLabel>
          {coverShown && (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of an arbitrary upload
            <img src={coverShown} alt={t("cover")} className="max-h-96 w-full max-w-md rounded-md bg-card object-contain" />
          )}
          <Dropzone id="cover" accept="image/*" disabled={!!uploading} onFile={(file) => upload("cover", file)} />
          {uploading?.target === "cover" && <UploadProgress percent={uploading.percent} />}
        </Field>

        <div className="grid gap-4">
          <Choice name="provider" label={t("provider")} value={provider} onValueChange={(v) => setProvider(v as "cloudinary" | "mux")} options={[["cloudinary", "Cloudinary (≤100 MB)"], ["mux", "Mux"]]} />
          <Field>
            <FieldLabel htmlFor="media">{t("media")}</FieldLabel>
            <Dropzone id="media" accept="video/*,audio/*" disabled={!!uploading} onFile={(file) => upload("media", file)} />
            {uploading?.target === "media" && <UploadProgress percent={uploading.percent} />}
          </Field>
        </div>
        {mediaShown && <MediaPreview {...mediaShown} title={t("media")} />}
        {media.media_url && (
          <p className="text-sm text-muted-foreground">
            {t("mediaReady", { source: media.media_source ?? "" })}
            {media.duration_seconds != null && <> · {t("duration")}: <bdi dir="ltr">{formatDuration(Number(media.duration_seconds))}</bdi></>}
          </p>
        )}
        {uploadError && <FieldError>{uploadError}</FieldError>}

        {type === "documentary" && number("production_year")}
        {type !== "documentary" && (
          <Choice key={type} name="show_id" label={t(type === "podcast" ? "show" : "series")} defaultValue={content?.show_id ?? "none"} options={showOptions} />
        )}
        {type === "history" && number("episode_number")}
        {type === "podcast" && <div className="grid grid-cols-2 gap-4">{number("season_number")}{number("episode_number")}</div>}
        {type === "sketch" && (
          <Choice name="orientation" label={t("orientation")} defaultValue={content?.orientation ?? "landscape"} options={[["landscape", "16:9"], ["portrait", "9:16"]]} />
        )}

        <fieldset className="grid gap-3">
          <legend className="mb-2 font-semibold">{t("credits")}</legend>
          {credits.map((c, i) => (
            <div key={c.key} className="flex gap-2">
              <Input aria-label={t("personName")} placeholder={t("personName")} required maxLength={100} dir="auto" value={c.person_name} className="h-11"
                onChange={(e) => setCredits(credits.with(i, { ...c, person_name: e.target.value }))} />
              <Select value={c.role} onValueChange={(role) => setCredits(credits.with(i, { ...c, role: role as (typeof ROLES)[number] }))}>
                <SelectTrigger aria-label={t("role")} className="w-40 data-[size=default]:h-11"><SelectValue /></SelectTrigger>
                <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{t(`roles.${r}`)}</SelectItem>)}</SelectContent>
              </Select>
              <Button type="button" variant="ghost" size="icon" aria-label={t("remove")} onClick={() => setCredits(credits.filter((x) => x.key !== c.key))}><Trash2Icon /></Button>
            </div>
          ))}
          <Button type="button" variant="outline" className="justify-self-start" onClick={() => setCredits([...credits, { key: newKey(), person_name: "", role: "director" }])}>
            <PlusIcon data-icon="inline-start" />{t("addCredit")}
          </Button>
        </fieldset>

        {type === "podcast" && (
          <fieldset className="grid gap-3">
            <legend className="mb-2 font-semibold">{t("timestamps")}</legend>
            {stamps.map((s, i) => (
              <div key={s.key} className="flex gap-2">
                <Input aria-label={t("time")} placeholder="0:00" required pattern="(\d+:)?\d{1,2}:[0-5]\d" dir="ltr" value={s.time} className="h-11 w-28"
                  onChange={(e) => setStamps(stamps.with(i, { ...s, time: e.target.value }))} />
                <Input aria-label={t("topic")} placeholder={t("topic")} required maxLength={200} dir="auto" value={s.label} className="h-11"
                  onChange={(e) => setStamps(stamps.with(i, { ...s, label: e.target.value }))} />
                <Button type="button" variant="ghost" size="icon" aria-label={t("remove")} onClick={() => setStamps(stamps.filter((x) => x.key !== s.key))}><Trash2Icon /></Button>
              </div>
            ))}
            <Button type="button" variant="outline" className="justify-self-start" onClick={() => setStamps([...stamps, { key: newKey(), time: "", label: "" }])}>
              <PlusIcon data-icon="inline-start" />{t("addTimestamp")}
            </Button>
          </fieldset>
        )}

        {errors.length > 0 && <FieldError>{t("checkFields", { fields: errors.map((f) => t(`fields.${f}`)).join(" · ") })}</FieldError>}
        <div className="flex gap-2">
          <Button type="submit" size="lg" disabled={saving || !!uploading}>{t(saving ? "saving" : "save")}</Button>
          <Button asChild size="lg" variant="outline"><Link href="/admin/content">{t("cancel")}</Link></Button>
        </div>
      </FieldGroup>
    </form>
  );
}
