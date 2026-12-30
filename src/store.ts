import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  contactsFromLegacy,
  defaultContactIcon,
  defaultContactTypes,
  isBuiltinContactType,
  isContactIcon,
  isContactType,
  legacyFromContacts,
  mergeContactTypeCatalog,
  normalizeContactTypeDef,
  resolveInputContacts,
  slugifyContactType,
  sortContactTypes,
  contactKindForSlug,
} from "./contacts.js";
import { hashPassword, verifyPassword } from "./password.js";
import {
  DEFAULT_LANGUAGE_OPTIONS,
  normalizeSpokenLanguages,
  slugifyLanguage,
  titleCaseLanguage,
} from "./languages.js";
import {
  normalizeCompanyLocaleContent,
  normalizeLocaleContent,
  normalizeLocaleNames,
  primaryDepartmentName,
  primaryFromCompanyLocale,
  primaryFromLocaleContent,
} from "./locale-content.js";
import { uniqueSlug } from "./slug.js";
import type {
  AdminPublic,
  AdminUser,
  CompanyInput,
  CompanySettings,
  ContactTypeDef,
  Department,
  Employee,
  EmployeeInput,
  Language,
  StoreData,
} from "./types.js";

export const DEFAULT_ADMIN_EMAIL = "admin@sandai.com";
export const DEFAULT_ADMIN_PASSWORD = "Sandai@123";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const DEFAULT_COMPANY_LANGUAGES = ["english", "khmer", "chinese"];

const defaultCompany = (): CompanySettings => ({
  name: "SANDAI",
  logoUrl: "/sandai-logo.png",
  slogan: "SMART STRATEGY STRONGER TOMORROW",
  languages: [...DEFAULT_COMPANY_LANGUAGES],
  localeContent: {
    english: {
      name: "SANDAI",
      slogan: "SMART STRATEGY STRONGER TOMORROW",
    },
  },
});

function normalizeCompany(raw: Record<string, unknown>): CompanySettings {
  const name = String(raw.name ?? "SANDAI").trim() || "SANDAI";
  const slogan =
    String(raw.slogan ?? "SMART STRATEGY STRONGER TOMORROW").trim() ||
    "SMART STRATEGY STRONGER TOMORROW";
  const logoUrl =
    String(raw.logoUrl ?? "/sandai-logo.png").trim() || "/sandai-logo.png";
  const localeContent = normalizeCompanyLocaleContent(raw.localeContent, {
    name,
    slogan,
  });
  const languages = normalizeSpokenLanguages(raw.languages);
  const resolvedLanguages =
    languages.length > 0 ? languages : [...DEFAULT_COMPANY_LANGUAGES];
  for (const slug of Object.keys(localeContent)) {
    if (!resolvedLanguages.includes(slug)) resolvedLanguages.push(slug);
  }
  const primary = primaryFromCompanyLocale(localeContent, { name, slogan });
  return {
    name: primary.name || name,
    logoUrl,
    slogan: primary.slogan || slogan,
    languages: resolvedLanguages,
    localeContent,
  };
}

function normalizeEmployee(raw: Record<string, unknown>, fallbackDeptId = ""): Employee {
  const name = String(raw.name ?? "").trim();
  const now = new Date().toISOString();
  const bio = String(raw.bio ?? "").trim();
  const position = String(raw.position ?? "").trim();
  const localeContent = normalizeLocaleContent(raw.localeContent, {
    name,
    bio,
    position,
  });
  const primary = primaryFromLocaleContent(localeContent);
  const phone = String(raw.phone ?? "").trim();
  const telegram = String(raw.telegram ?? "").trim();
  const facebook = String(raw.facebook ?? "").trim();
  const tiktok = String(raw.tiktok ?? "").trim();
  const linkedin = String(raw.linkedin ?? "").trim();
  const contacts =
    resolveInputContacts({
      contacts: raw.contacts as Employee["contacts"] | undefined,
      phone,
      telegram,
      facebook,
      tiktok,
      linkedin,
    }) || contactsFromLegacy({ phone, telegram, facebook, tiktok, linkedin });
  const legacy = legacyFromContacts(contacts);
  const primaryName = primary.name || name;
  return {
    id: String(raw.id ?? randomUUID()),
    name: primaryName,
    bio: primary.bio || bio,
    position: primary.position || position,
    localeContent,
    departmentId: String(raw.departmentId ?? fallbackDeptId),
    email: String(raw.email ?? "").trim(),
    photoUrl: String(raw.photoUrl ?? "").trim(),
    phone: legacy.phone || phone,
    telegram: legacy.telegram || telegram,
    facebook: legacy.facebook || facebook,
    tiktok: legacy.tiktok || tiktok,
    linkedin: legacy.linkedin || linkedin,
    contacts,
    spokenLanguages: normalizeSpokenLanguages(raw.spokenLanguages),
    slug: String(raw.slug ?? "").trim() || uniqueSlug(primaryName || "employee", []),
    createdAt: String(raw.createdAt ?? now),
    updatedAt: String(raw.updatedAt ?? now),
  };
}

function normalizeAdmin(raw: Record<string, unknown>): AdminUser {
  const now = new Date().toISOString();
  return {
    id: String(raw.id ?? randomUUID()),
    name: String(raw.name ?? "Admin").trim() || "Admin",
    email: String(raw.email ?? "").trim().toLowerCase(),
    photoUrl: String(raw.photoUrl ?? "").trim(),
    passwordHash: String(raw.passwordHash ?? ""),
    createdAt: String(raw.createdAt ?? now),
  };
}

function defaultAdmins(): AdminUser[] {
  return [
    {
      id: randomUUID(),
      name: "SANDAI Admin",
      email: DEFAULT_ADMIN_EMAIL,
      photoUrl: "",
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
      createdAt: new Date().toISOString(),
    },
  ];
}

function defaultLanguages(now = new Date().toISOString()): Language[] {
  return DEFAULT_LANGUAGE_OPTIONS.map((option) => ({
    id: randomUUID(),
    name: option.label,
    slug: option.value,
    createdAt: now,
  }));
}

function normalizeLanguage(raw: Record<string, unknown>): Language | null {
  const name = titleCaseLanguage(String(raw.name ?? "").trim());
  const slug = slugifyLanguage(String(raw.slug ?? name));
  if (!name || !slug) return null;
  return {
    id: String(raw.id ?? randomUUID()),
    name,
    slug,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

function mergeLanguageCatalog(
  existing: Language[],
  employees: Employee[],
): Language[] {
  const bySlug = new Map<string, Language>();
  for (const lang of defaultLanguages()) {
    bySlug.set(lang.slug, lang);
  }
  for (const lang of existing) {
    bySlug.set(lang.slug, lang);
  }
  for (const employee of employees) {
    for (const slug of employee.spokenLanguages) {
      if (bySlug.has(slug)) continue;
      bySlug.set(slug, {
        id: randomUUID(),
        name: titleCaseLanguage(slug.replace(/-/g, " ")),
        slug,
        createdAt: new Date().toISOString(),
      });
    }
  }
  return Array.from(bySlug.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function normalizeDepartment(raw: Record<string, unknown>): Department {
  const name = String(raw.name ?? "").trim();
  const localeNames = normalizeLocaleNames(raw.localeNames, name);
  const languages = normalizeSpokenLanguages(
    Array.isArray(raw.languages) && raw.languages.length
      ? raw.languages
      : Object.keys(localeNames),
  );
  return {
    id: String(raw.id ?? randomUUID()),
    name: primaryDepartmentName(localeNames, name) || name || "Department",
    languages,
    localeNames,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

function normalizeStore(raw: Record<string, unknown>): StoreData {
  const companyRaw = (raw.company as Record<string, unknown> | undefined) ?? {};
  const departments = Array.isArray(raw.departments)
    ? raw.departments.map((item) =>
        normalizeDepartment(item as Record<string, unknown>),
      )
    : [];
  const employeesRaw = Array.isArray(raw.employees) ? raw.employees : [];
  const employees = employeesRaw.map((item) =>
    normalizeEmployee(item as Record<string, unknown>, departments[0]?.id ?? ""),
  );

  const used: string[] = [];
  for (const employee of employees) {
    const slug = uniqueSlug(
      employee.slug || employee.name,
      used.map((s) => `x::${s}`),
    );
    employee.slug = slug;
    used.push(slug);
  }

  const languagesRaw = Array.isArray(raw.languages) ? raw.languages : [];
  const languagesParsed = languagesRaw
    .map((item) => normalizeLanguage(item as Record<string, unknown>))
    .filter((item): item is Language => Boolean(item));
  const languages = mergeLanguageCatalog(languagesParsed, employees);

  const contactTypesRaw = Array.isArray(raw.contactTypes) ? raw.contactTypes : [];
  const contactTypesParsed = contactTypesRaw
    .map((item) => normalizeContactTypeDef(item as Record<string, unknown>))
    .filter((item): item is ContactTypeDef => Boolean(item));
  const contactTypes = mergeContactTypeCatalog(contactTypesParsed, employees);

  const adminsRaw = Array.isArray(raw.admins) ? raw.admins : [];
  let admins = adminsRaw
    .map((item) => normalizeAdmin(item as Record<string, unknown>))
    .filter((admin) => admin.email && admin.passwordHash);
  if (admins.length === 0) {
    admins = defaultAdmins();
  }

  return {
    company: normalizeCompany(companyRaw),
    departments,
    languages,
    contactTypes,
    employees,
    admins,
  };
}

const seedData = (): StoreData => {
  const now = new Date().toISOString();
  const departments: Department[] = [
    {
      id: randomUUID(),
      name: "Executive",
      languages: ["english", "khmer", "chinese"],
      localeNames: {
        english: "Executive",
        khmer: "ថ្នាក់ដឹកនាំ",
        chinese: "高管",
      },
      createdAt: now,
    },
    {
      id: randomUUID(),
      name: "Engineering",
      languages: ["english", "khmer", "chinese"],
      localeNames: {
        english: "Engineering",
        khmer: "វិស្វកម្ម",
        chinese: "工程部",
      },
      createdAt: now,
    },
    {
      id: randomUUID(),
      name: "Marketing",
      languages: ["english", "khmer", "chinese"],
      localeNames: {
        english: "Marketing",
        khmer: "ទីផ្សារ",
        chinese: "市场部",
      },
      createdAt: now,
    },
    {
      id: randomUUID(),
      name: "People & Culture",
      languages: ["english", "khmer", "chinese"],
      localeNames: {
        english: "People & Culture",
        khmer: "ធនធានមនុស្ស និងវប្បធម៌",
        chinese: "人事与文化",
      },
      createdAt: now,
    },
  ];

  return {
    company: defaultCompany(),
    departments,
    languages: defaultLanguages(now),
    contactTypes: defaultContactTypes(now),
    employees: [
      {
        id: randomUUID(),
        name: "Bobby Tandy",
        bio: "Hello! Welcome to my digital namecard. Feel free to reach out anytime.",
        position: "Project manager",
        localeContent: {
          english: {
            name: "Bobby Tandy",
            bio: "Hello! Welcome to my digital namecard. Feel free to reach out anytime.",
            position: "Project manager",
          },
          khmer: {
            name: "បូប៊ី តាន់ឌី",
            bio: "សួស្តី! សូមស្វាគមន៍មកកាន់នាមប័ណ្ណឌីជីថលរបស់ខ្ញុំ។",
            position: "អ្នកគ្រប់គ្រងគម្រោង",
          },
          chinese: {
            name: "Bobby Tandy",
            bio: "你好！欢迎查看我的数字名片。",
            position: "项目经理",
          },
        },
        departmentId: departments[2].id,
        email: "bobby.tandy@sandai.com",
        photoUrl: "",
        phone: "096 7777 256",
        telegram: "t.me/bobby.tandy",
        facebook: "www.facebook.com/bobby.tandy",
        tiktok: "www.tiktok.com/@bobby_tandy",
        linkedin: "www.linkedin.com/in/bobbytandy",
        contacts: contactsFromLegacy({
          phone: "096 7777 256",
          telegram: "t.me/bobby.tandy",
          facebook: "www.facebook.com/bobby.tandy",
          tiktok: "www.tiktok.com/@bobby_tandy",
          linkedin: "www.linkedin.com/in/bobbytandy",
        }),
        spokenLanguages: ["khmer", "english", "chinese"],
        slug: "bobby-tandy",
        createdAt: now,
        updatedAt: now,
      },
    ],
    admins: defaultAdmins(),
  };
};

export function toAdminPublic(admin: AdminUser): AdminPublic {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    photoUrl: admin.photoUrl ?? "",
  };
}

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  const store = await ensureStore();
  const normalized = email.trim().toLowerCase();
  return store.admins.find((admin) => admin.email === normalized) ?? null;
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<AdminUser | null> {
  const admin = await findAdminByEmail(email);
  if (!admin) return null;
  if (!verifyPassword(password, admin.passwordHash)) return null;
  return admin;
}

export async function getAdminById(id: string): Promise<AdminUser | null> {
  const store = await ensureStore();
  return store.admins.find((admin) => admin.id === id) ?? null;
}

export async function updateAdminProfile(
  id: string,
  input: { name: string; email: string; photoUrl?: string },
): Promise<AdminUser> {
  const store = await ensureStore();
  const index = store.admins.findIndex((admin) => admin.id === id);
  if (index === -1) throw new Error("Admin not found");

  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name) throw new Error("Name is required");
  if (!email) throw new Error("Email is required");
  if (!isValidEmail(email)) throw new Error("Email is invalid");

  const emailTaken = store.admins.some(
    (admin) => admin.id !== id && admin.email === email,
  );
  if (emailTaken) throw new Error("Email is already in use");

  store.admins[index] = {
    ...store.admins[index],
    name,
    email,
    photoUrl:
      input.photoUrl !== undefined
        ? String(input.photoUrl).trim()
        : store.admins[index].photoUrl ?? "",
  };
  await writeStore(store);
  return store.admins[index];
}

export async function changeAdminPassword(
  id: string,
  input: { currentPassword: string; newPassword: string },
): Promise<void> {
  const store = await ensureStore();
  const index = store.admins.findIndex((admin) => admin.id === id);
  if (index === -1) throw new Error("Admin not found");

  const currentPassword = String(input.currentPassword ?? "");
  const newPassword = String(input.newPassword ?? "");
  if (!currentPassword || !newPassword) {
    throw new Error("Current password and new password are required");
  }
  if (newPassword.length < 8) {
    throw new Error("New password must be at least 8 characters");
  }
  if (!verifyPassword(currentPassword, store.admins[index].passwordHash)) {
    throw new Error("Current password is incorrect");
  }

  store.admins[index] = {
    ...store.admins[index],
    passwordHash: hashPassword(newPassword),
  };
  await writeStore(store);
}

async function writeStore(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function ensureStore(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const normalized = normalizeStore(JSON.parse(raw) as Record<string, unknown>);
    await writeStore(normalized);
    return normalized;
  } catch {
    const seeded = seedData();
    await writeStore(seeded);
    return seeded;
  }
}

export async function getCompany(): Promise<CompanySettings> {
  return (await ensureStore()).company;
}

export async function updateCompany(input: CompanyInput): Promise<CompanySettings> {
  const store = await ensureStore();
  const current = store.company;
  const fallbackName = input.name.trim() || current.name;
  const fallbackSlogan = input.slogan.trim();
  let localeContent = current.localeContent;

  if (input.localeContent) {
    localeContent = normalizeCompanyLocaleContent(input.localeContent);
  } else {
    localeContent = {
      ...current.localeContent,
      english: {
        name: fallbackName,
        slogan: fallbackSlogan,
      },
    };
  }

  const languages = normalizeSpokenLanguages(input.languages);
  const resolvedLanguages =
    languages.length > 0
      ? languages
      : current.languages.length > 0
        ? current.languages
        : [...DEFAULT_COMPANY_LANGUAGES];
  const primary = primaryFromCompanyLocale(localeContent, {
    name: fallbackName,
    slogan: fallbackSlogan,
  });
  if (!primary.name) throw new Error("Company name is required");

  store.company = {
    name: primary.name,
    logoUrl: input.logoUrl?.trim() ?? current.logoUrl,
    slogan: primary.slogan,
    languages: resolvedLanguages,
    localeContent,
  };
  await writeStore(store);
  return store.company;
}

export async function listDepartments(): Promise<Department[]> {
  const store = await ensureStore();
  return store.departments.sort((a, b) => a.name.localeCompare(b.name));
}

export type DepartmentInput = {
  name: string;
  languages?: string[];
  localeNames?: Record<string, string>;
};

export async function createDepartment(input: DepartmentInput): Promise<Department> {
  const store = await ensureStore();
  const localeNames = normalizeLocaleNames(input.localeNames, input.name);
  const languages = normalizeSpokenLanguages(
    Array.isArray(input.languages) && input.languages.length
      ? input.languages
      : Object.keys(localeNames),
  );
  const trimmed = primaryDepartmentName(localeNames, input.name);
  if (!trimmed) throw new Error("Department name is required");
  if (languages.length === 0) throw new Error("Select at least one language");
  if (store.departments.some((d) => d.name.toLowerCase() === trimmed.toLowerCase())) {
    throw new Error("Department already exists");
  }
  ensureLanguagesInStore(store, languages);
  const department: Department = {
    id: randomUUID(),
    name: trimmed,
    languages,
    localeNames,
    createdAt: new Date().toISOString(),
  };
  store.departments.push(department);
  await writeStore(store);
  return department;
}

export async function updateDepartment(
  id: string,
  input: DepartmentInput,
): Promise<Department> {
  const store = await ensureStore();
  const localeNames = normalizeLocaleNames(input.localeNames, input.name);
  const languages = normalizeSpokenLanguages(
    Array.isArray(input.languages) && input.languages.length
      ? input.languages
      : Object.keys(localeNames),
  );
  const trimmed = primaryDepartmentName(localeNames, input.name);
  if (!trimmed) throw new Error("Department name is required");
  if (languages.length === 0) throw new Error("Select at least one language");
  const index = store.departments.findIndex((d) => d.id === id);
  if (index === -1) throw new Error("Department not found");
  if (
    store.departments.some(
      (d) => d.id !== id && d.name.toLowerCase() === trimmed.toLowerCase(),
    )
  ) {
    throw new Error("Department already exists");
  }
  ensureLanguagesInStore(store, languages);
  store.departments[index] = {
    ...store.departments[index],
    name: trimmed,
    languages,
    localeNames,
  };
  await writeStore(store);
  return store.departments[index];
}

export async function deleteDepartment(id: string): Promise<void> {
  const store = await ensureStore();
  if (store.employees.some((e) => e.departmentId === id)) {
    throw new Error("Cannot delete a department that still has employees");
  }
  store.departments = store.departments.filter((d) => d.id !== id);
  await writeStore(store);
}

export async function listEmployees(): Promise<Employee[]> {
  const store = await ensureStore();
  return store.employees.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

export async function getEmployee(id: string): Promise<Employee | null> {
  const store = await ensureStore();
  return store.employees.find((e) => e.id === id) ?? null;
}

export async function getEmployeeBySlug(slug: string): Promise<Employee | null> {
  const store = await ensureStore();
  const normalized = slug.trim().toLowerCase();
  return store.employees.find((e) => e.slug.toLowerCase() === normalized) ?? null;
}

function isValidEmail(value: string): boolean {
  // Practical email check (not full RFC). Enough for admin form UX.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateEmployeeInput(input: EmployeeInput, store: StoreData) {
  if (!input.name.trim()) throw new Error("Name is required");
  if (!input.email.trim()) throw new Error("Email is required");
  if (!isValidEmail(input.email.trim())) throw new Error("Email is invalid");
  if (!input.position.trim()) throw new Error("Position is required");
  if (!input.departmentId) throw new Error("Department is required");
  if (!store.departments.some((d) => d.id === input.departmentId)) {
    throw new Error("Invalid department");
  }
  const contacts = resolveInputContacts(input);
  const allowed = new Set(store.contactTypes.map((type) => type.slug));
  for (const contact of contacts) {
    if (!allowed.has(contact.type)) {
      throw new Error(`Unknown contact type: ${contact.type}`);
    }
  }
}

function ensureLanguagesInStore(store: StoreData, slugs: string[]) {
  const now = new Date().toISOString();
  for (const slug of slugs) {
    if (store.languages.some((lang) => lang.slug === slug)) continue;
    store.languages.push({
      id: randomUUID(),
      name: titleCaseLanguage(slug.replace(/-/g, " ")),
      slug,
      createdAt: now,
    });
  }
  store.languages.sort((a, b) => a.name.localeCompare(b.name));
}

function buildEmployeeFields(input: EmployeeInput, store: StoreData, current?: Employee) {
  const localeContent = normalizeLocaleContent(input.localeContent, {
    name: input.name,
    bio: input.bio,
    position: input.position,
  });
  // Keep English entry in sync with submitted primary fields when provided.
  if (input.name.trim() || input.bio.trim() || input.position.trim()) {
    localeContent.english = {
      name: input.name.trim() || localeContent.english?.name || "",
      bio: input.bio.trim() || localeContent.english?.bio || "",
      position: input.position.trim() || localeContent.english?.position || "",
    };
  }
  const primary = primaryFromLocaleContent(localeContent);

  const slug = uniqueSlug(
    current?.slug || primary.name || input.name,
    store.employees.map((e) => `${e.id}::${e.slug}`),
    current?.id,
  );
  const spokenLanguages = normalizeSpokenLanguages(input.spokenLanguages);
  ensureLanguagesInStore(store, spokenLanguages);

  const contacts = resolveInputContacts(input);
  const legacy = legacyFromContacts(contacts);

  return {
    name: primary.name,
    bio: primary.bio,
    position: primary.position,
    localeContent,
    departmentId: input.departmentId,
    email: input.email.trim(),
    photoUrl: input.photoUrl?.trim() ?? current?.photoUrl ?? "",
    phone: legacy.phone,
    telegram: legacy.telegram,
    facebook: legacy.facebook,
    tiktok: legacy.tiktok,
    linkedin: legacy.linkedin,
    contacts,
    spokenLanguages,
    slug,
  };
}

export async function listLanguages(): Promise<Language[]> {
  const store = await ensureStore();
  return [...store.languages].sort((a, b) => a.name.localeCompare(b.name));
}

export async function listContactTypes(): Promise<ContactTypeDef[]> {
  const store = await ensureStore();
  return sortContactTypes(store.contactTypes);
}

export async function createContactType(
  name: string,
  icon?: string,
): Promise<ContactTypeDef> {
  const store = await ensureStore();
  const label = name.trim();
  const slug = slugifyContactType(label);
  if (!label || !slug || !isContactType(slug)) {
    throw new Error("Contact type name is required");
  }
  if (label.length > 40) throw new Error("Contact type name is too long");
  const iconKey = String(icon ?? "").trim().toLowerCase();
  if (iconKey && !isContactIcon(iconKey)) {
    throw new Error("Unknown contact icon");
  }
  if (
    store.contactTypes.some(
      (type) =>
        type.slug === slug || type.name.toLowerCase() === label.toLowerCase(),
    )
  ) {
    throw new Error("Contact type already exists");
  }
  const contactType: ContactTypeDef = {
    id: randomUUID(),
    name: label,
    slug,
    builtin: false,
    kind: contactKindForSlug(slug),
    icon: iconKey && isContactIcon(iconKey) ? iconKey : defaultContactIcon(slug),
    createdAt: new Date().toISOString(),
  };
  store.contactTypes.push(contactType);
  store.contactTypes = sortContactTypes(store.contactTypes);
  await writeStore(store);
  return contactType;
}

export async function updateContactType(
  id: string,
  input: { name: string; icon?: string },
): Promise<ContactTypeDef> {
  const store = await ensureStore();
  const label = input.name.trim();
  if (!label) throw new Error("Contact type name is required");
  if (label.length > 40) throw new Error("Contact type name is too long");
  const iconKey = String(input.icon ?? "").trim().toLowerCase();
  if (iconKey && !isContactIcon(iconKey)) {
    throw new Error("Unknown contact icon");
  }
  const index = store.contactTypes.findIndex((type) => type.id === id);
  if (index === -1) throw new Error("Contact type not found");
  if (
    store.contactTypes.some(
      (type) =>
        type.id !== id && type.name.toLowerCase() === label.toLowerCase(),
    )
  ) {
    throw new Error("Contact type already exists");
  }
  store.contactTypes[index] = {
    ...store.contactTypes[index],
    name: label,
    icon: iconKey && isContactIcon(iconKey) ? iconKey : store.contactTypes[index].icon,
  };
  await writeStore(store);
  return store.contactTypes[index];
}

export async function deleteContactType(id: string): Promise<void> {
  const store = await ensureStore();
  const contactType = store.contactTypes.find((type) => type.id === id);
  if (!contactType) throw new Error("Contact type not found");
  if (contactType.builtin || isBuiltinContactType(contactType.slug)) {
    throw new Error("Built-in contact types cannot be deleted");
  }
  const inUse = store.employees.some((employee) =>
    (employee.contacts ?? []).some((contact) => contact.type === contactType.slug),
  );
  if (inUse) {
    throw new Error("Cannot delete a contact type that is still used by an employee");
  }
  store.contactTypes = store.contactTypes.filter((type) => type.id !== id);
  await writeStore(store);
}

export async function createLanguage(name: string): Promise<Language> {
  const store = await ensureStore();
  const label = titleCaseLanguage(name);
  const slug = slugifyLanguage(label);
  if (!label || !slug) throw new Error("Language name is required");
  const existing = store.languages.find((lang) => lang.slug === slug);
  if (existing) return existing;
  const language: Language = {
    id: randomUUID(),
    name: label,
    slug,
    createdAt: new Date().toISOString(),
  };
  store.languages.push(language);
  store.languages.sort((a, b) => a.name.localeCompare(b.name));
  await writeStore(store);
  return language;
}

export async function createEmployee(input: EmployeeInput): Promise<Employee> {
  const store = await ensureStore();
  validateEmployeeInput(input, store);
  const now = new Date().toISOString();
  const employee: Employee = {
    id: randomUUID(),
    ...buildEmployeeFields(input, store),
    createdAt: now,
    updatedAt: now,
  };
  store.employees.push(employee);
  await writeStore(store);
  return employee;
}

export async function updateEmployee(id: string, input: EmployeeInput): Promise<Employee> {
  const store = await ensureStore();
  validateEmployeeInput(input, store);
  const index = store.employees.findIndex((e) => e.id === id);
  if (index === -1) throw new Error("Employee not found");
  const updated: Employee = {
    ...store.employees[index],
    ...buildEmployeeFields(input, store, store.employees[index]),
    updatedAt: new Date().toISOString(),
  };
  store.employees[index] = updated;
  await writeStore(store);
  return updated;
}

export async function deleteEmployee(id: string): Promise<void> {
  const store = await ensureStore();
  store.employees = store.employees.filter((e) => e.id !== id);
  await writeStore(store);
}

export function getUploadDir(): string {
  return path.join(ROOT, "public", "uploads");
}

export function getPublicDir(): string {
  return path.join(ROOT, "public");
}
