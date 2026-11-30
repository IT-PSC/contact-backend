import type { FastifyInstance } from "fastify";
import {
  departmentInputSchema,
  departmentSchema,
  errorSchema,
  idParam,
  okSchema,
} from "../schemas.js";
import {
  createDepartment,
  deleteDepartment,
  listDepartments,
  updateDepartment,
} from "../store.js";

export async function departmentRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  app.get(
    "/api/departments",
    {
      schema: {
        tags: ["Departments"],
        summary: "List departments",
        description: "Returns all departments sorted by name.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: "array",
            items: departmentSchema,
          },
          401: errorSchema,
        },
      },
    },
    async () => listDepartments(),
  );

  app.post<{
    Body: {
      name?: string;
      languages?: string[];
      localeNames?: Record<string, string>;
    };
  }>(
    "/api/departments",
    {
      schema: {
        tags: ["Departments"],
        summary: "Create department",
        security: [{ bearerAuth: [] }],
        body: departmentInputSchema,
        response: {
          201: departmentSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const department = await createDepartment({
          name: String(request.body?.name ?? ""),
          languages: request.body?.languages,
          localeNames: request.body?.localeNames,
        });
        return reply.status(201).send(department);
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to create department",
        });
      }
    },
  );

  app.put<{
    Params: { id: string };
    Body: {
      name?: string;
      languages?: string[];
      localeNames?: Record<string, string>;
    };
  }>(
    "/api/departments/:id",
    {
      schema: {
        tags: ["Departments"],
        summary: "Update department",
        security: [{ bearerAuth: [] }],
        params: idParam,
        body: departmentInputSchema,
        response: {
          200: departmentSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const department = await updateDepartment(request.params.id, {
          name: String(request.body?.name ?? ""),
          languages: request.body?.languages,
          localeNames: request.body?.localeNames,
        });
        return department;
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to update department",
        });
      }
    },
  );

  app.delete<{ Params: { id: string } }>(
    "/api/departments/:id",
    {
      schema: {
        tags: ["Departments"],
        summary: "Delete department",
        description: "Fails if the department still has employees.",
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
        await deleteDepartment(request.params.id);
        return { ok: true };
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to delete department",
        });
      }
    },
  );
}
