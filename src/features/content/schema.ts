import { z } from "zod";

export const TYPES = ["documentary", "podcast", "sketch", "history"] as const;
export const SHOW_KINDS = ["podcast", "sketch_series", "history_series"] as const;
export type ShowKind = (typeof SHOW_KINDS)[number];
/** Which series each type can belong to. Documentaries have none. */
export const KIND_OF = { podcast: "podcast", sketch: "sketch_series", history: "history_series" } as const;
export const ROLES = ["director", "camera", "editing", "writing"] as const;
export const STATUSES = ["draft", "published"] as const;
export type ContentType = (typeof TYPES)[number];

/** Media lives on Cloudinary or Mux only (D-03). */
const hostedOn = (...hosts: string[]) => z.url({ protocol: /^https$/ }).refine((u) => hosts.includes(new URL(u).hostname));
const optionalInt = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(min).max(max).nullable());

export const contentSchema = z.object({
  title: z.string().trim().min(1).max(200),
  type: z.enum(TYPES),
  language: z.enum(["ar", "en"]),
  status: z.enum(STATUSES),
  description: z.string().trim().max(5000),
  cover_url: hostedOn("res.cloudinary.com").nullable(),
  media_source: z.enum(["cloudinary", "mux"]).nullable(),
  media_kind: z.enum(["video", "audio"]),
  media_asset_id: z.string().max(300).nullable(),
  media_url: hostedOn("res.cloudinary.com", "stream.mux.com").nullable(),
  duration_seconds: optionalInt(0, 86_400),
  production_year: optionalInt(1900, 2100),
  orientation: z.enum(["landscape", "portrait"]),
  show_id: z.guid().nullable(),
  season_number: optionalInt(1, 999),
  episode_number: optionalInt(1, 9999),
  credits: z.array(z.object({ person_name: z.string().trim().min(1).max(100), role: z.enum(ROLES) })).max(50),
  timestamps: z.array(z.object({ time_seconds: z.number().int().min(0).max(86_400), label: z.string().trim().min(1).max(200) })).max(100),
});

export type ContentInput = z.infer<typeof contentSchema>;

/** Drops the fields that do not belong to the chosen type (FR-AD-05). */
export function forType(c: ContentInput): ContentInput {
  const podcast = c.type === "podcast";
  return {
    ...c,
    production_year: c.type === "documentary" ? c.production_year : null,
    orientation: c.type === "sketch" ? c.orientation : "landscape",
    show_id: c.type === "documentary" ? null : c.show_id,
    season_number: podcast ? c.season_number : null,
    episode_number: podcast || c.type === "history" ? c.episode_number : null,
    timestamps: podcast ? c.timestamps : [],
  };
}

export const showSchema = z.object({
  kind: z.enum(SHOW_KINDS),
  name_ar: z.string().trim().min(1).max(100),
  name_en: z.string().trim().min(1).max(100),
  description_ar: z.string().trim().max(1000),
  description_en: z.string().trim().max(1000),
});
