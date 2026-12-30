import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyError } from "fastify";
import { registerAuth } from "./auth.js";
import { healthSchema } from "./schemas.js";
import { getPublicDir } from "./store.js";
import { registerSwagger } from "./swagger.js";
import { authRoutes } from "./routes/auth.js";
import { companyRoutes } from "./routes/company.js";
import { departmentRoutes } from "./routes/departments.js";
import { employeeRoutes } from "./routes/employees.js";
import { contactTypeRoutes } from "./routes/contact-types.js";
import { languageRoutes } from "./routes/languages.js";
import { publicCardRoutes } from "./routes/public-cards.js";
import { uploadRoutes } from "./routes/upload.js";

function parseOrigins(raw: string | undefined): string[] | boolean {
  if (!raw || raw.trim() === "*") return true;
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function buildApp() {
  const app = Fastify({
    logger: true,
    ajv: {
      customOptions: {
        allErrors: true,
        removeAdditional: false,
        coerceTypes: false,
      },
    },
  });

  app.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error.validation) {
      const first = error.validation[0];
      const field = first?.instancePath?.replace(/^\//, "") || "request";
      const message = first?.message || "is invalid";
      return reply.status(400).send({
        error: `${field} ${message}`.trim(),
      });
    }
    const statusCode = error.statusCode ?? 500;
    return reply.status(statusCode).send({
      error: error.message || "Unexpected error",
    });
  });

  await app.register(cors, {
    origin: parseOrigins(process.env.CORS_ORIGINS),
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  });

  await registerSwagger(app);
  await registerAuth(app);

  await app.register(multipart, {
    limits: {
      fileSize: 2 * 1024 * 1024,
    },
  });

  await app.register(fastifyStatic, {
    root: getPublicDir(),
    prefix: "/",
    decorateReply: false,
  });

  app.get(
    "/api/health",
    {
      schema: {
        tags: ["Health"],
        summary: "Health check",
        description: "Simple liveness probe for local/dev monitoring.",
        response: {
          200: healthSchema,
        },
      },
    },
    async () => ({
      ok: true,
      service: "contact-backend",
    }),
  );

  await app.register(authRoutes);
  await app.register(companyRoutes);
  await app.register(departmentRoutes);
  await app.register(languageRoutes);
  await app.register(contactTypeRoutes);
  await app.register(employeeRoutes);
  await app.register(uploadRoutes);
  await app.register(publicCardRoutes);

  return app;
}
