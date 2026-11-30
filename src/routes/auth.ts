import type { FastifyInstance } from "fastify";
import { errorSchema, okSchema } from "../schemas.js";
import {
  authenticateAdmin,
  changeAdminPassword,
  getAdminById,
  toAdminPublic,
  updateAdminProfile,
} from "../store.js";

const adminPublicSchema = {
  type: "object",
  required: ["id", "name", "email", "photoUrl"],
  properties: {
    id: { type: "string" },
    name: { type: "string" },
    email: { type: "string" },
    photoUrl: { type: "string" },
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

const profileBodySchema = {
  type: "object",
  required: ["name", "email"],
  properties: {
    name: { type: "string", minLength: 1, examples: ["SANDAI Admin"] },
    email: { type: "string", examples: ["admin@sandai.com"] },
    photoUrl: { type: "string", examples: ["/uploads/admin.png"] },
  },
} as const;

const passwordBodySchema = {
  type: "object",
  required: ["currentPassword", "newPassword"],
  properties: {
    currentPassword: { type: "string" },
    newPassword: { type: "string", minLength: 8 },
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

  app.put<{ Body: { name?: string; email?: string; photoUrl?: string } }>(
    "/api/auth/me",
    {
      preHandler: [app.authenticate],
      schema: {
        tags: ["Auth"],
        summary: "Update current admin profile",
        security: [{ bearerAuth: [] }],
        body: profileBodySchema,
        response: {
          200: {
            type: "object",
            required: ["admin", "token"],
            properties: {
              admin: adminPublicSchema,
              token: { type: "string" },
            },
          },
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const admin = await updateAdminProfile(request.user.sub, {
          name: String(request.body?.name ?? ""),
          email: String(request.body?.email ?? ""),
          photoUrl:
            request.body?.photoUrl !== undefined
              ? String(request.body.photoUrl)
              : undefined,
        });
        const token = await reply.jwtSign({
          sub: admin.id,
          email: admin.email,
          name: admin.name,
        });
        return { admin: toAdminPublic(admin), token };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Update failed";
        const status =
          message === "Admin not found" ? 401 : message.includes("already") ? 400 : 400;
        return reply.status(status).send({ error: message });
      }
    },
  );

  app.put<{ Body: { currentPassword?: string; newPassword?: string } }>(
    "/api/auth/password",
    {
      preHandler: [app.authenticate],
      schema: {
        tags: ["Auth"],
        summary: "Change current admin password",
        security: [{ bearerAuth: [] }],
        body: passwordBodySchema,
        response: {
          200: okSchema,
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        await changeAdminPassword(request.user.sub, {
          currentPassword: String(request.body?.currentPassword ?? ""),
          newPassword: String(request.body?.newPassword ?? ""),
        });
        return { ok: true };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Password change failed";
        const status =
          message === "Admin not found" || message.includes("incorrect") ? 401 : 400;
        return reply.status(status).send({ error: message });
      }
    },
  );
}
