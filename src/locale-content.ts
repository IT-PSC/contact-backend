import type {
  CompanyLocaleContent,
  CompanySettings,
  Department,
  Employee,
  EmployeeLocaleContent,
} from "./types.js";

export const emptyLocaleContent = (): EmployeeLocaleContent => ({
  name: "",
  bio: "",
  position: "",
});

/** Card UI lang → spoken-language slug aliases (first match wins). */
export const CARD_LANG_ALIASES: Record<"en" | "km" | "zh", string[]> = {
  en: ["english", "en"],
  km: ["khmer", "km", "cambodian"],
  zh: ["chinese", "zh", "mandarin"],
};

const LEGACY_TO_SLUG: Record<string, string> = {
  en: "english",
  km: "khmer",
  zh: "chinese",
};

function readEntry(raw: unknown): EmployeeLocaleContent {
  if (!raw || typeof raw !== "object") return emptyLocaleContent();
  const entry = raw as Record<string, unknown>;
  return {
    name: String(entry.name ?? "").trim(),
    bio: String(entry.bio ?? "").trim(),
    position: String(entry.position ?? "").trim(),
  };
}

export function normalizeLocaleContent(
  raw: unknown,
  fallback?: { name: string; bio: string; position: string },
): Record<string, EmployeeLocaleContent> {
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result: Record<string, EmployeeLocaleContent> = {};

  for (const [key, value] of Object.entries(source)) {
    const slug = LEGACY_TO_SLUG[key] ?? key;
    if (!slug) continue;
    const entry = readEntry(value);
    if (!entry.name && !entry.bio && !entry.position) continue;
    result[slug] = entry;
  }

  if (
    fallback &&
    !Object.values(result).some((item) => item.name || item.bio || item.position) &&
    (fallback.name || fallback.bio || fallback.position)
  ) {
    result.english = {
      name: fallback.name,
      bio: fallback.bio,
      position: fallback.position,
    };
  }

  return result;
}

export function primaryFromLocaleContent(
  localeContent: Record<string, EmployeeLocaleContent>,
  preferredSlugs: string[] = ["english", "en"],
): EmployeeLocaleContent {
  for (const slug of preferredSlugs) {
    const item = localeContent[slug];
    if (item && (item.name || item.position || item.bio)) return item;
  }
  for (const item of Object.values(localeContent)) {
    if (item.name || item.position || item.bio) return item;
  }
  return emptyLocaleContent();
}

export function resolveEmployeeLocale(
  employee: Pick<Employee, "name" | "bio" | "position" | "localeContent">,
  cardLang: "en" | "km" | "zh" | string,
): EmployeeLocaleContent {
  const content = employee.localeContent ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    const localized = content[slug];
    if (localized?.name?.trim() || localized?.bio?.trim() || localized?.position?.trim()) {
      return {
        name: localized.name?.trim() || employee.name,
        bio: localized.bio?.trim() || employee.bio,
        position: localized.position?.trim() || employee.position,
      };
    }
  }

  // Direct slug lookup (e.g. "french")
  const direct = content[cardLang];
  if (direct) {
    return {
      name: direct.name?.trim() || employee.name,
      bio: direct.bio?.trim() || employee.bio,
      position: direct.position?.trim() || employee.position,
    };
  }

  return {
    name: employee.name,
    bio: employee.bio,
    position: employee.position,
  };
}

const LEGACY_NAME_KEYS: Record<string, string> = {
  en: "english",
  km: "khmer",
  zh: "chinese",
};

export function normalizeLocaleNames(
  raw: unknown,
  fallbackName = "",
): Record<string, string> {
  const result: Record<string, string> = {};
  if (raw && typeof raw === "object") {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      const slug = LEGACY_NAME_KEYS[key] ?? key;
      const text = String(value ?? "").trim();
      if (!slug || !text) continue;
      result[slug] = text;
    }
  }
  if (!Object.keys(result).length && fallbackName.trim()) {
    result.english = fallbackName.trim();
  }
  return result;
}

export function primaryDepartmentName(
  localeNames: Record<string, string>,
  fallback = "",
): string {
  for (const slug of ["english", "en"]) {
    if (localeNames[slug]?.trim()) return localeNames[slug].trim();
  }
  for (const value of Object.values(localeNames)) {
    if (value.trim()) return value.trim();
  }
  return fallback.trim();
}

export function resolveDepartmentName(
  department: Pick<Department, "name" | "localeNames"> | null | undefined,
  cardLang: "en" | "km" | "zh" | string,
  fallback = "—",
): string {
  if (!department) return fallback;
  const names = department.localeNames ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    if (names[slug]?.trim()) return names[slug].trim();
  }
  if (names[cardLang]?.trim()) return names[cardLang].trim();
  return department.name?.trim() || fallback;
}

export const emptyCompanyLocale = (): CompanyLocaleContent => ({
  name: "",
  slogan: "",
});

function readCompanyEntry(raw: unknown): CompanyLocaleContent {
  if (!raw || typeof raw !== "object") return emptyCompanyLocale();
  const entry = raw as Record<string, unknown>;
  return {
    name: String(entry.name ?? "").trim(),
    slogan: String(entry.slogan ?? "").trim(),
  };
}

export function normalizeCompanyLocaleContent(
  raw: unknown,
  fallback?: CompanyLocaleContent,
): Record<string, CompanyLocaleContent> {
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result: Record<string, CompanyLocaleContent> = {};

  for (const [key, value] of Object.entries(source)) {
    const slug = LEGACY_TO_SLUG[key] ?? key;
    if (!slug) continue;
    const entry = readCompanyEntry(value);
    if (!entry.name && !entry.slogan) continue;
    result[slug] = entry;
  }

  if (
    fallback &&
    !Object.values(result).some((item) => item.name || item.slogan) &&
    (fallback.name || fallback.slogan)
  ) {
    result.english = {
      name: fallback.name,
      slogan: fallback.slogan,
    };
  }

  return result;
}

export function primaryFromCompanyLocale(
  localeContent: Record<string, CompanyLocaleContent>,
  fallback: CompanyLocaleContent = emptyCompanyLocale(),
): CompanyLocaleContent {
  for (const slug of ["english", "en"]) {
    const item = localeContent[slug];
    if (item && (item.name || item.slogan)) {
      return {
        name: item.name || fallback.name,
        slogan: item.slogan || fallback.slogan,
      };
    }
  }
  for (const item of Object.values(localeContent)) {
    if (item.name || item.slogan) {
      return {
        name: item.name || fallback.name,
        slogan: item.slogan || fallback.slogan,
      };
    }
  }
  return fallback;
}

export function resolveCompanyLocale(
  company: Pick<CompanySettings, "name" | "slogan" | "localeContent">,
  cardLang: "en" | "km" | "zh" | string,
): CompanyLocaleContent {
  const content = company.localeContent ?? {};
  const aliases =
    cardLang in CARD_LANG_ALIASES
      ? CARD_LANG_ALIASES[cardLang as "en" | "km" | "zh"]
      : [cardLang];

  for (const slug of aliases) {
    const localized = content[slug];
    if (localized?.name?.trim() || localized?.slogan?.trim()) {
      return {
        name: localized.name?.trim() || company.name,
        slogan: localized.slogan?.trim() || company.slogan,
      };
    }
  }

  const direct = content[cardLang];
  if (direct) {
    return {
      name: direct.name?.trim() || company.name,
      slogan: direct.slogan?.trim() || company.slogan,
    };
  }

  return {
    name: company.name,
    slogan: company.slogan,
  };
}
