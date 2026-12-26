import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Server-side client acting as the signed-in visitor; RLS applies. */
export async function createSupabase() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; the proxy refreshes the session.
        }
      },
    },
  });
}

/** For admin pages and actions; RLS enforces the same rule in the database. */
export async function requireAdmin() {
  const supabase = await createSupabase();
  const { data } = await supabase.auth.getUser();
  if (data.user?.app_metadata.role !== "admin") throw new Error("forbidden");
  return supabase;
}

/** Site texts, promo and social links by key. */
export async function getSettings() {
  const { data } = await (await createSupabase()).from("site_settings").select("key, value");
  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value])) as Record<string, unknown>;
}
