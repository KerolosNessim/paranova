/** Seconds to "m:ss" or "h:mm:ss". Uses 0-9 digits in both languages (A-02). */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = String(s % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/** "m:ss" or "h:mm:ss" to seconds; null when it is not a time. */
export function parseDuration(text: string): number | null {
  if (!/^(\d+:)?\d{1,2}:[0-5]\d$/.test(text.trim())) return null;
  return text.trim().split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** Whether a MIME type matches an input's accept list such as "video/*,audio/*". */
export function accepts(accept: string, type: string) {
  return accept.split(",").some((a) => type.startsWith(a.replace("*", "")));
}
