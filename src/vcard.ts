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

export function buildVCard(employee: Employee, company: CompanySettings): string {
  const languageNote =
    employee.spokenLanguages.length > 0
      ? `Languages: ${employee.spokenLanguages.map((code) => spokenLanguageLabel(code)).join(", ")}`
      : "";
  const noteParts = [employee.bio.trim(), languageNote].filter(Boolean);

  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(employee.name)}`,
    `N:${escapeVCard(employee.name)};;;;`,
    `ORG:${escapeVCard(company.name)}`,
    `TITLE:${escapeVCard(employee.position)}`,
    `EMAIL;TYPE=INTERNET:${escapeVCard(employee.email)}`,
  ];

  const contacts = resolveEmployeeContacts(employee);
  for (const contact of contacts) {
    if (contact.type === "phone" || contact.type === "whatsapp") {
      lines.push(`TEL;TYPE=CELL:${escapeVCard(contact.value)}`);
      continue;
    }
    const url = ensureUrl(contact.value);
    if (url) lines.push(`URL:${escapeVCard(url)}`);
  }

  if (noteParts.length > 0) {
    lines.push(`NOTE:${escapeVCard(noteParts.join(" | "))}`);
  }

  lines.push("END:VCARD");
  return `${lines.join("\r\n")}\r\n`;
}
