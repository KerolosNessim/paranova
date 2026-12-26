"use server";

import { z } from "zod";
import { createSupabase } from "@/lib/supabase";

export async function countView(id: string) {
  await (await createSupabase()).rpc("increment_view", { content_id: z.guid().parse(id) });
}
