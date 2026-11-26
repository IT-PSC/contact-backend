import type { FastifyInstance } from "fastify";
import {
  employeeInputSchema,
  employeeSchema,
  errorSchema,
  idParam,
  okSchema,
} from "../schemas.js";
import {
  createEmployee,
  deleteEmployee,
  getEmployee,
  listEmployees,
  updateEmployee,
} from "../store.js";
import type { EmployeeInput } from "../types.js";

export async function employeeRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.authenticate);

  app.get(
    "/api/employees",
    {
      schema: {
        tags: ["Employees"],
        summary: "List employees",
        description: "Returns employee profiles newest-updated first.",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: "array",
            items: employeeSchema,
          },
          401: errorSchema,
        },
      },
    },
    async () => listEmployees(),
  );

  app.post<{ Body: EmployeeInput }>(
    "/api/employees",
    {
      schema: {
        tags: ["Employees"],
        summary: "Create employee",
        description: "Creates a profile and auto-generates a unique public slug.",
        security: [{ bearerAuth: [] }],
        body: employeeInputSchema,
        response: {
          201: employeeSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const employee = await createEmployee(request.body);
        return reply.status(201).send(employee);
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to create employee",
        });
      }
    },
  );

  app.get<{ Params: { id: string } }>(
    "/api/employees/:id",
    {
      schema: {
        tags: ["Employees"],
        summary: "Get employee by ID",
        security: [{ bearerAuth: [] }],
        params: idParam,
        response: {
          200: employeeSchema,
          401: errorSchema,
          404: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const employee = await getEmployee(request.params.id);
      if (!employee) {
        return reply.status(404).send({ error: "Employee not found" });
      }
      return employee;
    },
  );

  app.put<{ Params: { id: string }; Body: EmployeeInput }>(
    "/api/employees/:id",
    {
      schema: {
        tags: ["Employees"],
        summary: "Update employee",
        security: [{ bearerAuth: [] }],
        params: idParam,
        body: employeeInputSchema,
        response: {
          200: employeeSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const employee = await updateEmployee(request.params.id, request.body);
        return employee;
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to update employee",
        });
      }
    },
  );

  app.delete<{ Params: { id: string } }>(
    "/api/employees/:id",
    {
      schema: {
        tags: ["Employees"],
        summary: "Delete employee",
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
        await deleteEmployee(request.params.id);
        return { ok: true };
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to delete employee",
        });
      }
    },
  );
}
