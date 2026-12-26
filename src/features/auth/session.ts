/** Time of the admin's last request; a missing value counts as expired. */
export const SEEN_COOKIE = "pn_seen";
const IDLE_MS = 60 * 60 * 1000; // A-03

export const seenCookie = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" } as const;

export function isIdleExpired(lastSeen: string | undefined, now = Date.now()) {
  const seen = Number(lastSeen);
  return !seen || now - seen > IDLE_MS;
}

export const isAdmin = (user: { app_metadata?: Record<string, unknown> } | null | undefined) => user?.app_metadata?.role === "admin";
