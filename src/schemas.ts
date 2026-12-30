export const errorSchema = {
  type: "object",
  required: ["error"],
  properties: {
    error: { type: "string", examples: ["Employee not found"] },
  },
} as const;

export const okSchema = {
  type: "object",
  required: ["ok"],
  properties: {
    ok: { type: "boolean", examples: [true] },
  },
} as const;

export const spokenLanguageSchema = {
  type: "string",
  minLength: 1,
  maxLength: 40,
  examples: ["khmer", "english", "spanish"],
} as const;

export const languageSchema = {
  type: "object",
  required: ["id", "name", "slug", "createdAt"],
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string", examples: ["Spanish"] },
    slug: { type: "string", examples: ["spanish"] },
    createdAt: { type: "string", format: "date-time" },
  },
} as const;

export const languageInputSchema = {
  type: "object",
  required: ["name"],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 40, examples: ["Spanish"] },
  },
} as const;

export const contactTypeDefSchema = {
  type: "object",
  required: ["id", "name", "slug", "builtin", "kind", "icon", "createdAt"],
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string", examples: ["Line"] },
    slug: { type: "string", examples: ["line"] },
    builtin: { type: "boolean", examples: [false] },
    kind: { type: "string", enum: ["phone", "link"], examples: ["link"] },
    icon: {
      type: "string",
      examples: ["line"],
      description:
        "Namecard icon key: phone, telegram, facebook, tiktok, linkedin, whatsapp, instagram, website, custom, line, wechat, youtube, x, messenger, snapchat, or link.",
    },
    createdAt: { type: "string", format: "date-time" },
  },
} as const;

export const contactTypeInputSchema = {
  type: "object",
  required: ["name"],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 40, examples: ["Line"] },
    icon: {
      type: "string",
      examples: ["line"],
      description: "Optional namecard icon key. Defaults from the type name when omitted.",
    },
  },
} as const;

const companyLocaleContentSchema = {
  type: "object",
  additionalProperties: {
    type: "object",
    properties: {
      name: { type: "string" },
      slogan: { type: "string" },
    },
  },
  examples: [
    {
      english: {
        name: "SANDAI",
        slogan: "SMART STRATEGY STRONGER TOMORROW",
      },
      khmer: {
        name: "SANDAI",
        slogan: "យុទ្ធសាស្ត្រឆ្លាត ថ្ងៃស្អែករឹងមាំ",
      },
    },
  ],
} as const;

export const companySchema = {
  type: "object",
  required: ["name", "logoUrl", "slogan", "languages", "localeContent"],
  properties: {
    name: { type: "string", examples: ["SANDAI"] },
    logoUrl: { type: "string", examples: ["/sandai-logo.png"] },
    slogan: {
      type: "string",
      examples: ["SMART STRATEGY STRONGER TOMORROW"],
    },
    languages: {
      type: "array",
      items: { type: "string" },
      examples: [["english", "khmer", "chinese"]],
    },
    localeContent: companyLocaleContentSchema,
  },
} as const;

export const companyInputSchema = {
  type: "object",
  required: ["name", "slogan"],
  properties: {
    name: { type: "string", examples: ["SANDAI"] },
    slogan: {
      type: "string",
      examples: ["SMART STRATEGY STRONGER TOMORROW"],
    },
    logoUrl: { type: "string", examples: ["/sandai-logo.png"] },
    languages: {
      type: "array",
      items: { type: "string" },
      examples: [["english", "khmer", "chinese"]],
    },
    localeContent: companyLocaleContentSchema,
  },
} as const;

export const departmentSchema = {
  type: "object",
  required: ["id", "name", "languages", "localeNames", "createdAt"],
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string", examples: ["Marketing"] },
    languages: {
      type: "array",
      items: { type: "string" },
      examples: [["english", "khmer", "chinese"]],
    },
    localeNames: {
      type: "object",
      additionalProperties: { type: "string" },
      examples: [
        {
          english: "Marketing",
          khmer: "ទីផ្សារ",
          chinese: "市场部",
        },
      ],
    },
    createdAt: { type: "string", format: "date-time" },
  },
} as const;

export const departmentInputSchema = {
  type: "object",
  required: ["name"],
  properties: {
    name: { type: "string", examples: ["Marketing"] },
    languages: {
      type: "array",
      items: { type: "string" },
    },
    localeNames: {
      type: "object",
      additionalProperties: { type: "string" },
    },
  },
} as const;

export const contactTypeSchema = {
  type: "string",
  minLength: 1,
  maxLength: 40,
  examples: ["phone", "telegram", "line"],
  description:
    "Contact type slug from the catalog. Built-ins include phone, telegram, facebook, tiktok, linkedin, whatsapp, instagram, website, and custom. Admins can add more.",
} as const;

export const contactLinkSchema = {
  type: "object",
  required: ["id", "type", "value", "label"],
  properties: {
    id: { type: "string" },
    type: contactTypeSchema,
    value: { type: "string" },
    label: { type: "string" },
  },
} as const;

export const employeeSchema = {
  type: "object",
  required: [
    "id",
    "name",
    "bio",
    "position",
    "localeContent",
    "departmentId",
    "email",
    "photoUrl",
    "phone",
    "telegram",
    "facebook",
    "tiktok",
    "linkedin",
    "contacts",
    "spokenLanguages",
    "slug",
    "createdAt",
    "updatedAt",
  ],
  properties: {
    id: { type: "string", format: "uuid" },
    name: { type: "string", examples: ["Bobby Tandy"] },
    bio: {
      type: "string",
      examples: ["Hello! Welcome to my digital namecard."],
    },
    position: { type: "string", examples: ["Project manager"] },
    localeContent: {
      type: "object",
      additionalProperties: {
        type: "object",
        required: ["name", "bio", "position"],
        properties: {
          name: { type: "string" },
          bio: { type: "string" },
          position: { type: "string" },
        },
      },
    },
    departmentId: { type: "string", format: "uuid" },
    email: { type: "string", format: "email", examples: ["bobby.tandy@sandai.com"] },
    photoUrl: { type: "string", examples: ["/uploads/photo.png"] },
    phone: { type: "string", examples: ["096 7777 256"] },
    telegram: { type: "string", examples: ["t.me/bobby.tandy"] },
    facebook: { type: "string", examples: ["www.facebook.com/bobby.tandy"] },
    tiktok: { type: "string", examples: ["www.tiktok.com/@bobby_tandy"] },
    linkedin: { type: "string", examples: ["www.linkedin.com/in/bobbytandy"] },
    contacts: {
      type: "array",
      items: contactLinkSchema,
    },
    spokenLanguages: {
      type: "array",
      items: spokenLanguageSchema,
      examples: [["khmer", "english", "chinese"]],
    },
    slug: { type: "string", examples: ["bobby-tandy"] },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
} as const;

const localeContentInputSchema = {
  type: "object",
  additionalProperties: {
    type: "object",
    properties: {
      name: { type: "string" },
      bio: { type: "string" },
      position: { type: "string" },
    },
  },
} as const;

export const employeeInputSchema = {
  type: "object",
  required: ["name", "bio", "position", "departmentId", "email", "spokenLanguages"],
  properties: {
    name: { type: "string", minLength: 1, examples: ["Bobby Tandy"] },
    bio: { type: "string", examples: ["Hello! Welcome to my digital namecard."] },
    position: { type: "string", minLength: 1, examples: ["Project manager"] },
    localeContent: localeContentInputSchema,
    // Keep as plain strings so store validation can return clear messages
    // (e.g. "Email is required") instead of Fastify's generic "Bad Request".
    departmentId: { type: "string", minLength: 1 },
    email: { type: "string", examples: ["bobby.tandy@sandai.com"] },
    photoUrl: { type: "string" },
    phone: { type: "string" },
    telegram: { type: "string" },
    facebook: { type: "string" },
    tiktok: { type: "string" },
    linkedin: { type: "string" },
    contacts: {
      type: "array",
      items: {
        type: "object",
        required: ["type", "value"],
        properties: {
          id: { type: "string" },
          type: contactTypeSchema,
          value: { type: "string" },
          label: { type: "string" },
        },
      },
    },
    spokenLanguages: {
      type: "array",
      items: spokenLanguageSchema,
    },
  },
} as const;

export const cardPayloadSchema = {
  type: "object",
  required: ["employee", "company", "departmentName"],
  properties: {
    employee: employeeSchema,
    company: companySchema,
    departmentName: { type: "string", examples: ["Marketing"] },
    departmentLocaleNames: {
      type: "object",
      additionalProperties: { type: "string" },
    },
    contactTypes: {
      type: "array",
      items: contactTypeDefSchema,
      description: "Catalog used to pick the namecard icon for each contact type.",
    },
  },
} as const;

export const uploadResultSchema = {
  type: "object",
  required: ["url"],
  properties: {
    url: { type: "string", examples: ["/uploads/abc.png"] },
  },
} as const;

export const healthSchema = {
  type: "object",
  required: ["ok", "service"],
  properties: {
    ok: { type: "boolean", examples: [true] },
    service: { type: "string", examples: ["contact-backend"] },
  },
} as const;

export const idParam = {
  type: "object",
  required: ["id"],
  properties: {
    id: { type: "string", format: "uuid", description: "Resource UUID" },
  },
} as const;

export const slugParam = {
  type: "object",
  required: ["slug"],
  properties: {
    slug: {
      type: "string",
      examples: ["bobby-tandy"],
      description: "Public namecard slug",
    },
  },
} as const;
