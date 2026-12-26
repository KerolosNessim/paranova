/** Lower-cases, drops accents and Arabic diacritics, and folds أإآ→ا, ى→ي, ة→ه (FR-SR-03). */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/ٱ/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

/** True when every word of the query appears somewhere in the fields. */
export function matches(query: string, fields: string[]) {
  const haystack = normalize(fields.join(" "));
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((word) => haystack.includes(word));
}
