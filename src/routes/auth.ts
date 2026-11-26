import type { FastifyInstance } from "fastify";
import { errorSchema } from "../schemas.js";
import {
  authenticateAdmin,
  getAdminById,
  toAdminPublic,
} from "../store.js";

const adminPublicSchema = {
  type: "object",
  required: ["id", "name", "email"],
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    email: { type: "string" },
  },
} as const;

const loginBodySchema = {
  type: "object",
  required: ["email", "password"],
  properties: {
    email: { type: "string", examples: ["admin@sandai.com"] },
    password: { type: "string", examples: ["Sandai@123"] },
  },
} as const;

export async function authRoutes(app: FastifyInstance) {
  app.post<{ Body: { email?: string; password?: string } }>(
    "/api/auth/login",
    {
      schema: {
        tags: ["Auth"],
        summary: "Admin login",
        description: "Returns a JWT for Contact Admin. Default local account: `admin@sandai.com` / `Sandai@123`.",
        body: loginBodySchema,
        response: {
          200: {
            type: "object",
            required: ["token", "admin"],
            properties: {
              token: { type: "string" },
              admin: adminPublicSchema,
            },
          },
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const email = String(request.body?.email ?? "");
      const password = String(request.body?.password ?? "");
      if (!email.trim() || !password) {
        return reply.status(400).send({ error: "Email and password are required" });
      }

      const admin = await authenticateAdmin(email, password);
      if (!admin) {
        return reply.status(401).send({ error: "Invalid email or password" });
      }

      const token = await reply.jwtSign({
        sub: admin.id,
        email: admin.email,
        name: admin.name,
      });

      return {
        token,
        admin: toAdminPublic(admin),
      };
    },
  );

  app.get(
    "/api/auth/me",
    {
      preHandler: [app.authenticate],
      schema: {
        tags: ["Auth"],
        summary: "Current admin profile",
        security: [{ bearerAuth: [] }],
        response: {
          200: {
            type: "object",
            required: ["admin"],
            properties: {
              admin: adminPublicSchema,
            },
          },
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const admin = await getAdminById(request.user.sub);
      if (!admin) {
        return reply.status(401).send({ error: "Unauthorized. Please log in." });
      }
      return { admin: toAdminPublic(admin) };
    },
  );
}
