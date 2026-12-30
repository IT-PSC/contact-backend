export type Department = {
  id: string;
  /** Primary name (usually English); used in lists and as fallback. */
  name: string;
  /** Languages selected for localized department names. */
  languages: SpokenLanguage[];
  /** Department name text keyed by spoken-language slug. */
  localeNames: Record<string, string>;
  createdAt: string;
};

/** Slug for a spoken language (preset or custom), e.g. "khmer", "spanish". */
export type SpokenLanguage = string;

export type CompanyLocaleContent = {
  name: string;
  slogan: string;
};

export type CompanySettings = {
  /** Primary name (usually English); used in lists, vCard, and as fallback. */
  name: string;
  logoUrl: string;
  /** Primary slogan (usually English); used as fallback. */
  slogan: string;
  /** Languages selected for localized company name and slogan. */
  languages: SpokenLanguage[];
  /** Company name and slogan keyed by spoken-language slug. */
  localeContent: Record<string, CompanyLocaleContent>;
};

export type Language = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
};

/** Built-in or admin-created contact type slug, e.g. "phone", "line". */
export type ContactType = string;

export type ContactKind = "phone" | "link";

export type ContactTypeDef = {
  id: string;
  name: string;
  slug: string;
  builtin: boolean;
  kind: ContactKind;
  /** Icon key shown on the namecard, e.g. "whatsapp" or "line". */
  icon: string;
  createdAt: string;
};

export type ContactLink = {
  id: string;
  type: ContactType;
  value: string;
  /** Used when type is "custom". */
  label: string;
};

export type EmployeeLocaleContent = {
  name: string;
  bio: string;
  position: string;
};

export type Employee = {
  id: string;
  /** Primary display fields (usually English); kept for lists, slug, vCard. */
  name: string;
  bio: string;
  position: string;
  /** Per spoken-language slug namecard text (e.g. english, khmer). */
  localeContent: Record<string, EmployeeLocaleContent>;
  departmentId: string;
  email: string;
  photoUrl: string;
  /** @deprecated Prefer contacts[]; kept in sync for older clients. */
  phone: string;
  /** @deprecated Prefer contacts[] */
  telegram: string;
  /** @deprecated Prefer contacts[] */
  facebook: string;
  /** @deprecated Prefer contacts[] */
  tiktok: string;
  /** @deprecated Prefer contacts[] */
  linkedin: string;
  contacts: ContactLink[];
  spokenLanguages: SpokenLanguage[];
  slug: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  passwordHash: string;
  createdAt: string;
};

export type AdminPublic = {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
};

export type StoreData = {
  company: CompanySettings;
  departments: Department[];
  languages: Language[];
  contactTypes: ContactTypeDef[];
  employees: Employee[];
  admins: AdminUser[];
};

export type EmployeeInput = {
  name: string;
  bio: string;
  position: string;
  localeContent?: Record<string, Partial<EmployeeLocaleContent>>;
  departmentId: string;
  email: string;
  photoUrl?: string;
  phone?: string;
  telegram?: string;
  facebook?: string;
  tiktok?: string;
  linkedin?: string;
  contacts?: ContactLink[];
  spokenLanguages: SpokenLanguage[];
};

export type CompanyInput = {
  name: string;
  logoUrl?: string;
  slogan: string;
  languages?: SpokenLanguage[];
  localeContent?: Record<string, Partial<CompanyLocaleContent>>;
};
