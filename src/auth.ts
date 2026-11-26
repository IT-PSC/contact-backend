import fjwt from "@fastify/jwt";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";

export type JwtAdmin = {
  sub: string;
  email: string;
  name: string;
};

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtAdmin;
    user: JwtAdmin;
  }
}

export function getJwtSecret() {
  return process.env.JWT_SECRET || "sandai-contact-dev-secret-change-me";
}

export async function registerAuth(app: FastifyInstance) {
  await app.register(fjwt, {
    secret: getJwtSecret(),
  });

  app.decorate(
    "authenticate",
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        await request.jwtVerify();
      } catch {
        return reply.status(401).send({ error: "Unauthorized. Please log in." });
      }
    },
  );
}

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}
