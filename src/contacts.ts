import { randomUUID } from "crypto";
import type { ContactLink, ContactType, Employee } from "./types.js";

export const CONTACT_TYPES: ContactType[] = [
  "phone",
  "telegram",
  "facebook",
  "tiktok",
  "linkedin",
  "whatsapp",
  "instagram",
  "website",
  "custom",
];

const LEGACY_TYPES = ["phone", "telegram", "facebook", "tiktok", "linkedin"] as const;

export function isContactType(value: string): value is ContactType {
  return (CONTACT_TYPES as string[]).includes(value);
}

export function normalizeContactLink(raw: unknown): ContactLink | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const typeRaw = String(item.type ?? "").trim().toLowerCase();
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
