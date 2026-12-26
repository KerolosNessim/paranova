import { z } from "zod";
import { removeUnused } from "@/lib/assets";
import { requireAdmin } from "@/lib/supabase";

const assets = z.array(
  z.discriminatedUnion("source", [
    z.object({ source: z.literal("cloudinary"), id: z.string().max(300).startsWith("paranova/"), kind: z.enum(["image", "video"]) }),
    z.object({ source: z.literal("mux"), id: z.string().max(300).regex(/^\w+$/), kind: z.literal("video") }),
  ]),
).max(50);

/** Files uploaded in a form that was left. A route, not an action, so it can still be sent while the tab closes. */
export async function POST(request: Request) {
  // The session cookie alone is not enough: the call must come from our own pages.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  const supabase = await requireAdmin().catch(() => null);
  if (!supabase) return new Response(null, { status: 401 });
  const body = assets.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });
  // Anything a saved row points at is kept, so sending a saved file here is harmless.
  return new Response(null, { status: (await removeUnused(supabase, body.data)) ? 204 : 502 });
}
