import { config as loadDotEnv } from "./env.js";
import { buildApp } from "./app.js";

loadDotEnv();

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || "0.0.0.0";

const app = await buildApp();

try {
  await app.listen({ port, host });
  app.log.info(`contact-backend listening on http://${host}:${port}`);
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
