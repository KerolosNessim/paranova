import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { isAdmin, isIdleExpired, SEEN_COOKIE, seenCookie } from "./features/auth/session";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);
const adminPath = /^\/(ar|en)\/admin(\/|$)/;

export default async function proxy(request: NextRequest) {
  const locale = adminPath.exec(request.nextUrl.pathname)?.[1];
  if (!locale) return intl(request);

  // Refresh the Supabase session first so the page sees the new cookies.
  let refreshed: { name: string; value: string; options: CookieOptions }[] = [];
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        refreshed = list;
        list.forEach(({ name, value }) => request.cookies.set(name, value));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  // Reachable signed out: sign-in and the two password reset pages.
  const signInPage = /\/admin\/(sign-in|forgot|reset)$/.test(request.nextUrl.pathname);
  const allowed = isAdmin(data.user) && !isIdleExpired(request.cookies.get(SEEN_COOKIE)?.value);
  if (data.user && !allowed && !signInPage) await supabase.auth.signOut();

  const response = !allowed && !signInPage ? NextResponse.redirect(new URL(`/${locale}/admin/sign-in`, request.url)) : intl(request);
  refreshed.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  if (allowed) response.cookies.set(SEEN_COOKIE, String(Date.now()), seenCookie);
  return response;
}

export const config = {
  matcher: "/((?!api|_next|.*\\..*).*)",
};
