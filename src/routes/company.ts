import type { FastifyInstance } from "fastify";
import {
  companyInputSchema,
  companySchema,
  errorSchema,
} from "../schemas.js";
import { getCompany, updateCompany } from "../store.js";
import type { CompanyInput } from "../types.js";

export async function companyRoutes(app: FastifyInstance) {
  app.get(
    "/api/company",
    {
      preHandler: [app.authenticate],
      schema: {
        tags: ["Company"],
        summary: "Get company settings",
        description:
          "Returns company name, logo URL, slogan, and per-language namecard text.",
        security: [{ bearerAuth: [] }],
        response: {
          200: companySchema,
          401: errorSchema,
        },
      },
    },
    async () => getCompany(),
  );

  app.put<{ Body: CompanyInput }>(
    "/api/company",
    {
      preHandler: [app.authenticate],
      schema: {
        tags: ["Company"],
        summary: "Update company settings",
        description:
          "Update branding fields shown on every digital namecard, including localized name and slogan.",
        security: [{ bearerAuth: [] }],
        body: companyInputSchema,
        response: {
          200: companySchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const company = await updateCompany(request.body);
        return company;
      } catch (error) {
        return reply.status(400).send({
          error: error instanceof Error ? error.message : "Failed to update company",
        });
      }
    },
  );
}
