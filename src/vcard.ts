import { resolveEmployeeContacts } from "./contacts.js";
import { spokenLanguageLabel } from "./languages.js";
import type { CompanySettings, Employee } from "./types.js";

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function ensureUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("t.me/")) return `https://${trimmed}`;
  if (trimmed.startsWith("wa.me/")) return `https://${trimmed}`;
  return `https://${trimmed}`;
}

function splitName(fullName: string): { family: string; given: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { family: "", given: "" };
  if (parts.length === 1) return { family: "", given: parts[0] };
  return {
    given: parts.slice(0, -1).join(" "),
    family: parts[parts.length - 1],
  };
}

function pushIfValue(lines: string[], prefix: string, value: string | undefined) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return;
  lines.push(`${prefix}${escapeVCard(trimmed)}`);
}

export function buildVCard(employee: Employee, company: CompanySettings): string {
  const languageNote =
    employee.spokenLanguages.length > 0
      ? `Languages: ${employee.spokenLanguages.map((code) => spokenLanguageLabel(code)).join(", ")}`
      : "";
  const noteParts = [employee.bio.trim(), languageNote].filter(Boolean);
  const { given, family } = splitName(employee.name);

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVCard(family)};${escapeVCard(given)};;;`,
    `FN:${escapeVCard(employee.name.trim())}`,
  ];

  pushIfValue(lines, "ORG:", company.name);
  pushIfValue(lines, "TITLE:", employee.position);
  pushIfValue(lines, "EMAIL;TYPE=INTERNET,WORK:", employee.email);

  const seenPhones = new Set<string>();
  const contacts = resolveEmployeeContacts(employee);
  for (const contact of contacts) {
    if (contact.type === "phone" || contact.type === "whatsapp") {
      const phone = contact.value.trim();
      const key = phone.replace(/[^\d+]/g, "");
      if (!phone || seenPhones.has(key)) continue;
      seenPhones.add(key);
      lines.push(`TEL;TYPE=CELL,VOICE:${escapeVCard(phone)}`);
      continue;
    }
    const url = ensureUrl(contact.value);
    if (url) lines.push(`URL:${escapeVCard(url)}`);
  }

  const employeePhone = employee.phone.trim();
  const employeePhoneKey = employeePhone.replace(/[^\d+]/g, "");
  if (employeePhone && employeePhoneKey && !seenPhones.has(employeePhoneKey)) {
    seenPhones.add(employeePhoneKey);
    lines.push(`TEL;TYPE=CELL,VOICE:${escapeVCard(employeePhone)}`);
  }

  if (noteParts.length > 0) {
    lines.push(`NOTE:${escapeVCard(noteParts.join(" | "))}`);
  }

  lines.push("END:VCARD");
  return `${lines.join("\r\n")}\r\n`;
}

export function isIosContactClient(userAgent: string | undefined): boolean {
  return /iPhone|iPad|iPod/i.test(userAgent ?? "");
}

export function vcardContentDisposition(
  userAgent: string | undefined,
): "inline" | "attachment" {
  return isIosContactClient(userAgent) ? "inline" : "attachment";
}
