import { once } from "node:events";
import { buildApp } from "./app.ts";
import { getPort } from "./config/port.ts";

const port = getPort("PORT");
const app = buildApp();

try {
  await app.listen({ host: "127.0.0.1", port });
  await Promise.race([once(process, "SIGINT"), once(process, "SIGTERM")]);
} finally {
  await app.close();
}
