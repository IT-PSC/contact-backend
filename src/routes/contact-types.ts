import type { FastifyInstance } from "fastify";
import {
  contactTypeDefSchema,
  contactTypeInputSchema,
  errorSchema,
  idParam,
  okSchema,
} from "../schemas.js";
import {
  createContactType,
  deleteContactType,
  listContactTypes,
  updateContactType,
} from "../store.js";

export async function contactTypeRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  app.get(
    "/api/contact-types",
    {
      schema: {
        tags: ["Contact Types"],
        summary: "List contact types",
        description:
          "Built-in and admin-created phone/social types that can be assigned on employee contacts.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: "array",
            items: contactTypeDefSchema,
          },
          401: errorSchema,
        },
      },
    },
    async () => listContactTypes(),
  );

  app.post<{ Body: { name?: string; icon?: string } }>(
    "/api/contact-types",
    {
      schema: {
        tags: ["Contact Types"],
        summary: "Add a contact type",
        description:
          "Creates a custom social or link type. The slug is generated from the name.",
        security: [{ bearerAuth: [] }],
        body: contactTypeInputSchema,
        response: {
          201: contactTypeDefSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const contactType = await createContactType(
          String(request.body?.name ?? ""),
          request.body?.icon,
        );
        return reply.status(201).send(contactType);
      } catch (error) {
        return reply.status(400).send({
          error:
            error instanceof Error ? error.message : "Failed to create contact type",
        });
      }
    },
  );

  app.put<{ Params: { id: string }; Body: { name?: string; icon?: string } }>(
    "/api/contact-types/:id",
    {
      schema: {
        tags: ["Contact Types"],
        summary: "Update a contact type",
        description:
          "Updates the display name and optional namecard icon. The slug stays the same so existing employee contacts keep working.",
        security: [{ bearerAuth: [] }],
        params: idParam,
        body: contactTypeInputSchema,
        response: {
          200: contactTypeDefSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        return await updateContactType(request.params.id, {
          name: String(request.body?.name ?? ""),
          icon: request.body?.icon,
        });
      } catch (error) {
        return reply.status(400).send({
          error:
            error instanceof Error ? error.message : "Failed to update contact type",
        });
      }
    },
  );

  app.delete<{ Params: { id: string } }>(
    "/api/contact-types/:id",
    {
      schema: {
        tags: ["Contact Types"],
        summary: "Delete a contact type",
        description:
          "Deletes a custom type. Built-in types cannot be deleted. Fails if any employee still uses the type.",
        security: [{ bearerAuth: [] }],
        params: idParam,
        response: {
          200: okSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        await deleteContactType(request.params.id);
        return { ok: true };
      } catch (error) {
        return reply.status(400).send({
          error:
            error instanceof Error ? error.message : "Failed to delete contact type",
        });
      }
    },
  );
}
