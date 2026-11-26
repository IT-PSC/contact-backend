import type { FastifyInstance } from "fastify";
import {
  errorSchema,
  languageInputSchema,
  languageSchema,
} from "../schemas.js";
import { createLanguage, listLanguages } from "../store.js";

export async function languageRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  app.get(
    "/api/languages",
    {
      schema: {
        tags: ["Languages"],
        summary: "List spoken languages",
        description:
          "Preset and custom languages that can be assigned to employees.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: "array",
            items: languageSchema,
          },
          401: errorSchema,
        },
      },
    },
    async () => listLanguages(),
  );

  app.post<{ Body: { name?: string } }>(
    "/api/languages",
    {
      schema: {
        tags: ["Languages"],
        summary: "Add a spoken language",
        description: "Creates a custom language option (or returns it if it already exists).",
        security: [{ bearerAuth: [] }],
        body: languageInputSchema,
        response: {
          201: languageSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const language = await createLanguage(String(request.body?.name ?? ""));
        return reply.status(201).send(language);
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to create language",
        });
      }
    },
  );
}
