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

export type CompanySettings = {
  name: string;
  logoUrl: string;
  slogan: string;
};

/** Slug for a spoken language (preset or custom), e.g. "khmer", "spanish". */
export type SpokenLanguage = string;

export type Language = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
};

export type ContactType =
  | "phone"
  | "telegram"
  | "facebook"
  | "tiktok"
  | "linkedin"
  | "whatsapp"
  | "instagram"
  | "website"
  | "custom";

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
};
