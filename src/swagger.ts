import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";

const customCss = `
  :root {
    --sandai-gold: #d4af37;
    --sandai-gold-soft: #f0d78c;
    --sandai-ink: #0b0b0b;
  }

  .swagger-ui .topbar {
    background: linear-gradient(135deg, #050505 0%, #1a1a1a 55%, #111 100%);
    border-bottom: 1px solid rgba(212, 175, 55, 0.35);
    padding: 14px 0;
  }

  .swagger-ui .topbar .download-url-wrapper .select-label {
    color: #f3f3f3;
  }

  .swagger-ui .topbar-wrapper img {
    content: unset;
  }

  .swagger-ui .topbar .download-url-wrapper input[type=text] {
    border: 1px solid rgba(212, 175, 55, 0.45);
  }

  .swagger-ui .info .title {
    color: var(--sandai-ink);
    font-weight: 800;
  }

  .swagger-ui .info .title small.version-stamp {
    background: var(--sandai-gold);
  }

  .swagger-ui .scheme-container {
    background: #faf8f2;
    box-shadow: none;
    border: 1px solid rgba(212, 175, 55, 0.2);
    border-radius: 12px;
  }

  .swagger-ui .opblock.opblock-get {
    border-color: rgba(212, 175, 55, 0.45);
    background: rgba(212, 175, 55, 0.06);
  }

  .swagger-ui .opblock.opblock-get .opblock-summary-method {
    background: #b8941f;
  }

  .swagger-ui .opblock.opblock-post .opblock-summary-method {
    background: #1f7a4d;
  }

  .swagger-ui .opblock.opblock-put .opblock-summary-method {
    background: #2f5f9a;
  }

  .swagger-ui .opblock.opblock-delete .opblock-summary-method {
    background: #a33b3b;
  }

  .swagger-ui .btn.execute {
    background: linear-gradient(135deg, #f0d78c, #d4af37 55%, #a88720);
    color: #111;
    border: none;
    font-weight: 700;
  }

  .swagger-ui .btn.execute:hover {
    filter: brightness(1.05);
  }

  .swagger-ui .opblock-tag {
    border-bottom: 1px solid rgba(212, 175, 55, 0.25);
    font-weight: 700;
  }

  .swagger-ui section.models {
    border: 1px solid rgba(212, 175, 55, 0.2);
    border-radius: 12px;
  }
`;

export async function registerSwagger(app: FastifyInstance) {
  await app.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: {
        title: "SANDAI Contact API",
        description: [
          "Backend API for **Contact Admin** and **Contact Web**.",
          "",
          "### Quick start",
          "1. Use **Try it out** on any endpoint",
          "2. Admin CRUD: `/api/company`, `/api/departments`, `/api/employees`, `/api/contact-types`",
          "3. Public namecard: `/api/public/cards/{slug}`",
          "4. Uploaded images are served from `/uploads/...`",
          "",
          "### Clients",
          "- Admin UI → `http://localhost:3000`",
          "- Public cards → `http://localhost:3001/card/{slug}`",
        ].join("\n"),
        version: "0.1.0",
        contact: {
          name: "SANDAI Contact",
        },
      },
      tags: [
        { name: "Health", description: "Service health checks" },
        { name: "Auth", description: "Admin login & session" },
        { name: "Company", description: "Company branding & slogan" },
        { name: "Departments", description: "Department directory" },
        { name: "Languages", description: "Spoken languages catalog for employees" },
        { name: "Contact Types", description: "Phone and social media type catalog" },
        { name: "Employees", description: "Employee digital namecard profiles" },
        { name: "Uploads", description: "Image upload for logos & photos" },
        { name: "Public Cards", description: "Public namecard + vCard download" },
      ],
      servers: [
        {
          url: "http://localhost:4000",
          description: "Local development",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
            description: "Paste the token from `POST /api/auth/login`",
          },
        },
        schemas: {
          Error: {
            type: "object",
            required: ["error"],
            properties: {
              error: { type: "string" },
            },
          },
        },
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: true,
      displayRequestDuration: true,
      filter: true,
      tryItOutEnabled: true,
      persistAuthorization: true,
      defaultModelsExpandDepth: 2,
      defaultModelExpandDepth: 2,
      syntaxHighlight: {
        activate: true,
        theme: "monokai",
      },
    },
    staticCSP: true,
    transformSpecificationClone: true,
    theme: {
      title: "SANDAI Contact API Docs",
      css: [{ filename: "sandai-theme.css", content: customCss }],
    },
  });
}
