export type LanguageOption = {
  value: string;
  label: string;
};

export const DEFAULT_LANGUAGE_OPTIONS: LanguageOption[] = [
  { value: "khmer", label: "Khmer" },
  { value: "english", label: "English" },
  { value: "chinese", label: "Chinese" },
  { value: "vietnamese", label: "Vietnamese" },
  { value: "thai", label: "Thai" },
  { value: "french", label: "French" },
  { value: "japanese", label: "Japanese" },
  { value: "korean", label: "Korean" },
];

const defaultLabelMap = Object.fromEntries(
  DEFAULT_LANGUAGE_OPTIONS.map((o) => [o.value, o.label]),
) as Record<string, string>;

export function slugifyLanguage(raw: string): string {
  return String(raw)
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function titleCaseLanguage(raw: string): string {
  const cleaned = String(raw).trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  return cleaned
    .split(/([\s-]+)/)
    .map((part) => {
      if (/^[\s-]+$/.test(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join("");
}

export function spokenLanguageLabel(
  code: string,
  catalog?: Array<{ slug: string; name: string }>,
): string {
  const fromCatalog = catalog?.find((item) => item.slug === code)?.name;
  if (fromCatalog) return fromCatalog;
  if (defaultLabelMap[code]) return defaultLabelMap[code];
  return titleCaseLanguage(code.replace(/-/g, " "));
}

export function normalizeSpokenLanguages(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const slug = slugifyLanguage(String(item ?? ""));
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    unique.push(slug);
    if (unique.length >= 24) break;
  }
  return unique;
}
