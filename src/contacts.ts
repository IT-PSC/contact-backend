import { randomUUID } from "crypto";
import type { ContactKind, ContactLink, ContactType, ContactTypeDef, Employee } from "./types.js";

export const CONTACT_TYPES = [
  "phone",
  "telegram",
  "facebook",
  "tiktok",
  "linkedin",
  "whatsapp",
  "instagram",
  "website",
  "custom",
] as const;

export const BUILTIN_CONTACT_TYPE_NAMES: Record<(typeof CONTACT_TYPES)[number], string> = {
  phone: "Phone",
  telegram: "Telegram",
  facebook: "Facebook",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  website: "Website",
  custom: "Custom",
};

const LEGACY_TYPES = ["phone", "telegram", "facebook", "tiktok", "linkedin"] as const;
const CONTACT_TYPE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isBuiltinContactType(value: string): boolean {
  return (CONTACT_TYPES as readonly string[]).includes(value);
}

export function contactKindForSlug(slug: string): ContactKind {
  return slug === "phone" || slug === "whatsapp" ? "phone" : "link";
}

export const CONTACT_ICON_KEYS = [
  "phone",
  "telegram",
  "facebook",
  "tiktok",
  "linkedin",
  "whatsapp",
  "instagram",
  "website",
  "custom",
  "line",
  "wechat",
  "youtube",
  "x",
  "messenger",
  "snapchat",
  "link",
] as const;

export type ContactIconKey = (typeof CONTACT_ICON_KEYS)[number];

export function isContactIcon(value: string): value is ContactIconKey {
  return (CONTACT_ICON_KEYS as readonly string[]).includes(value);
}

export function defaultContactIcon(slug: string): ContactIconKey {
  if (slug === "twitter") return "x";
  if (isContactIcon(slug)) return slug;
  return "link";
}

export function slugifyContactType(raw: string): string {
  return String(raw)
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function isContactType(value: string): value is ContactType {
  return value.length > 0 && value.length <= 40 && CONTACT_TYPE_SLUG.test(value);
}

export function defaultContactTypes(now = new Date().toISOString()): ContactTypeDef[] {
  return CONTACT_TYPES.map((slug) => ({
    id: randomUUID(),
    name: BUILTIN_CONTACT_TYPE_NAMES[slug],
    slug,
    builtin: true,
    kind: contactKindForSlug(slug),
    icon: defaultContactIcon(slug),
    createdAt: now,
  }));
}

export function normalizeContactTypeDef(raw: Record<string, unknown>): ContactTypeDef | null {
  const name = String(raw.name ?? "").trim();
  const slug = slugifyContactType(String(raw.slug ?? name));
  if (!name || !isContactType(slug)) return null;
  const iconRaw = String(raw.icon ?? "").trim().toLowerCase();
  return {
    id: String(raw.id ?? randomUUID()),
    name: name.slice(0, 40),
    slug,
    builtin: isBuiltinContactType(slug),
    kind: contactKindForSlug(slug),
    icon: isContactIcon(iconRaw) ? iconRaw : defaultContactIcon(slug),
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

export function sortContactTypes(types: ContactTypeDef[]): ContactTypeDef[] {
  const order = new Map<string, number>(CONTACT_TYPES.map((slug, index) => [slug, index]));
  return [...types].sort((a, b) => {
    const ai = order.get(a.slug);
    const bi = order.get(b.slug);
    if (ai !== undefined && bi !== undefined) return ai - bi;
    if (ai !== undefined) return -1;
    if (bi !== undefined) return 1;
    return a.name.localeCompare(b.name);
  });
}

export function mergeContactTypeCatalog(
  existing: ContactTypeDef[],
  employees: Employee[],
): ContactTypeDef[] {
  const bySlug = new Map<string, ContactTypeDef>();
  for (const type of defaultContactTypes()) {
    bySlug.set(type.slug, type);
  }
  for (const type of existing) {
    const current = bySlug.get(type.slug);
    bySlug.set(type.slug, {
      ...type,
      builtin: isBuiltinContactType(type.slug),
      kind: contactKindForSlug(type.slug),
      name: type.name || current?.name || type.slug,
      icon: isContactIcon(type.icon) ? type.icon : defaultContactIcon(type.slug),
    });
  }
  for (const employee of employees) {
    for (const contact of employee.contacts ?? []) {
      if (!isContactType(contact.type) || bySlug.has(contact.type)) continue;
      bySlug.set(contact.type, {
        id: randomUUID(),
        name: isBuiltinContactType(contact.type)
          ? BUILTIN_CONTACT_TYPE_NAMES[contact.type as (typeof CONTACT_TYPES)[number]]
          : contact.type.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
        slug: contact.type,
        builtin: isBuiltinContactType(contact.type),
        kind: contactKindForSlug(contact.type),
        icon: defaultContactIcon(contact.type),
        createdAt: new Date().toISOString(),
      });
    }
  }
  return sortContactTypes(Array.from(bySlug.values()));
}

export function normalizeContactLink(raw: unknown): ContactLink | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const typeRaw = slugifyContactType(String(item.type ?? ""));
  const value = String(item.value ?? "").trim();
  if (!value || !isContactType(typeRaw)) return null;
  const label = String(item.label ?? "").trim();
  return {
    id: String(item.id ?? randomUUID()),
    type: typeRaw,
    value,
    label: typeRaw === "custom" ? label || "Link" : label,
  };
}

export function normalizeContacts(raw: unknown): ContactLink[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const contacts: ContactLink[] = [];
  for (const item of raw) {
    const contact = normalizeContactLink(item);
    if (!contact) continue;
    const key = `${contact.type}:${contact.value.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    contacts.push(contact);
  }
  return contacts;
}

export function contactsFromLegacy(fields: {
  phone?: string;
  telegram?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
}): ContactLink[] {
  const pairs: [ContactType, string | undefined][] = [
    ["phone", fields.phone],
    ["telegram", fields.telegram],
    ["facebook", fields.facebook],
    ["tiktok", fields.tiktok],
    ["linkedin", fields.linkedin],
  ];
  return pairs
    .filter(([, value]) => Boolean(value?.trim()))
    .map(([type, value]) => ({
      id: randomUUID(),
      type,
      value: value!.trim(),
      label: "",
    }));
}

export function legacyFromContacts(contacts: ContactLink[]) {
  const pick = (type: ContactType) =>
    contacts.find((item) => item.type === type)?.value ?? "";
  return {
    phone: pick("phone"),
    telegram: pick("telegram"),
    facebook: pick("facebook"),
    tiktok: pick("tiktok"),
    linkedin: pick("linkedin"),
  };
}

/** Prefer contacts[]; if empty, rebuild from legacy phone/social fields. */
export function resolveEmployeeContacts(
  employee: Pick<
    Employee,
    "contacts" | "phone" | "telegram" | "facebook" | "tiktok" | "linkedin"
  >,
): ContactLink[] {
  if (employee.contacts?.length) return employee.contacts;
  return contactsFromLegacy(employee);
}

export function resolveInputContacts(input: {
  contacts?: ContactLink[];
  phone?: string;
  telegram?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
}): ContactLink[] {
  const fromList = normalizeContacts(input.contacts);
  if (fromList.length > 0) return fromList;
  return contactsFromLegacy(input);
}

export function contactDisplayLabel(contact: ContactLink): string {
  if (contact.type === "custom" && contact.label.trim()) return contact.label.trim();
  return contact.value;
}

export { LEGACY_TYPES };
