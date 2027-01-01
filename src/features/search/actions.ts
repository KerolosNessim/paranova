"use server";

import { z } from "zod";
import { createSupabase } from "@/lib/supabase";
import { matches } from "./match";

export type Result = { id: string; title: string; type: "documentary" | "podcast" | "sketch" | "history"; language: "ar" | "en"; cover_url: string | null; duration_seconds: number | null };

type Row = Result & { description: string | null; credits: { person_name: string }[] };

/** Titles, descriptions and crew names of published items only (FR-SR-01, FR-SR-04). */
export async function searchContents(query: string): Promise<Result[]> {
  const q = z.string().trim().max(100).parse(query);
  if (!q) return [];
  // shortcut: filters the whole catalog in memory instead of DATA-02's trigram SQL; move it into the database past a few hundred items.
  const { data, error } = await (await createSupabase())
    .from("contents")
    .select("id, title, description, type, language, cover_url, duration_seconds, credits(person_name)")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error("search failed");
  return data
    .filter((row) => matches(q, [row.title, row.description ?? "", ...row.credits.map((c) => c.person_name)]))
    .map(({ id, title, type, language, cover_url, duration_seconds }) => ({ id, title, type, language, cover_url, duration_seconds }));
}
