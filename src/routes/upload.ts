import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import type { FastifyInstance } from "fastify";
import { errorSchema, uploadResultSchema } from "../schemas.js";
import { getUploadDir } from "../store.js";

export async function uploadRoutes(app: FastifyInstance) {
  app.post(
    "/api/upload",
    {
      preHandler: [app.authenticate],
      schema: {
        tags: ["Uploads"],
        summary: "Upload an image",
        description:
          "Upload a PNG/JPG image (max 2MB) as `multipart/form-data` field `file`. Returns a relative URL like `/uploads/{id}.png`.\n\n**Note:** Do not send JSON body — use form-data file upload.",
        security: [{ bearerAuth: [] }],
        // Intentionally no `body` schema: Fastify multipart leaves request.body
        // undefined, and a body schema would reject valid uploads.
        response: {
          200: uploadResultSchema,
          400: errorSchema,
          401: errorSchema,
          500: errorSchema,
        },
      },
    },
    async (request, reply) => {
      try {
        const file = await request.file();
        if (!file) {
          return reply.status(400).send({ error: "No file provided" });
        }

        if (!file.mimetype.startsWith("image/")) {
          return reply.status(400).send({ error: "Only image files are allowed" });
        }

        const buffer = await file.toBuffer();
        if (buffer.byteLength > 2 * 1024 * 1024) {
          return reply.status(400).send({ error: "Image must be under 2MB" });
        }

        const ext = path.extname(file.filename) || ".png";
        const filename = `${randomUUID()}${ext}`;
        const uploadDir = getUploadDir();
        await fs.mkdir(uploadDir, { recursive: true });
        await fs.writeFile(path.join(uploadDir, filename), buffer);

        return { url: `/uploads/${filename}` };
      } catch (error) {
        return reply.status(500).send({
          error: error instanceof Error ? error.message : "Upload failed",
        });
      }
    },
  );
}
