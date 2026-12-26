import { createSupabase } from "@/lib/supabase";

/** Called daily by the cron in vercel.json: a free Supabase project pauses after a week without use. */
export async function GET() {
  // A real query, so the database itself sees the activity.
  const { error } = await (await createSupabase()).from("contents").select("id").limit(1);
  return Response.json({ ok: !error }, { status: error ? 503 : 200 });
}
