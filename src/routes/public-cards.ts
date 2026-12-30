import type { FastifyInstance } from "fastify";
import {
  cardPayloadSchema,
  errorSchema,
  slugParam,
} from "../schemas.js";
import {
  getCompany,
  getEmployeeBySlug,
  listContactTypes,
  listDepartments,
} from "../store.js";
import { buildVCard } from "../vcard.js";

export async function publicCardRoutes(app: FastifyInstance) {
  app.get<{ Params: { slug: string } }>(
    "/api/public/cards/:slug",
    {
      schema: {
        tags: ["Public Cards"],
        summary: "Get public namecard payload",
        description:
          "Used by Contact Web to render `/card/{slug}`. Includes employee, company, and department name.",
        params: slugParam,
        response: {
          200: cardPayloadSchema,
          404: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const [employee, company, departments, contactTypes] = await Promise.all([
        getEmployeeBySlug(request.params.slug),
        getCompany(),
        listDepartments(),
        listContactTypes(),
      ]);

      if (!employee) {
        return reply.status(404).send({ error: "Employee not found" });
      }

      const department = departments.find((d) => d.id === employee.departmentId);
      const departmentName = department?.name || "—";
      const departmentLocaleNames = department?.localeNames ?? {};

      return {
        employee,
        company,
        departmentName,
        departmentLocaleNames,
        contactTypes,
      };
    },
  );

  app.get<{ Params: { slug: string } }>(
    "/api/public/cards/:slug/vcard",
    {
      schema: {
        tags: ["Public Cards"],
        summary: "Download vCard (.vcf)",
        description: "Downloads a contact file for the Add To Contact button.",
        params: slugParam,
        produces: ["text/vcard"],
        response: {
          200: {
            type: "string",
            description: "vCard content",
          },
          404: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const [employee, company] = await Promise.all([
        getEmployeeBySlug(request.params.slug),
        getCompany(),
      ]);

      if (!employee) {
        return reply.status(404).send({ error: "Employee not found" });
      }

      const vcard = buildVCard(employee, company);
      const filename = `${employee.slug || "contact"}.vcf`;

      return reply
        .header("Content-Type", "text/vcard; charset=utf-8")
        .header("Content-Disposition", `attachment; filename="${filename}"`)
        .header("Cache-Control", "no-store")
        .send(vcard);
    },
  );
}
