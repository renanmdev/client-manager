import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig, env } from "prisma/config";

const envFile = new URL(".env", import.meta.url);
if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

const port = process.env.POSTGRES_PORT || "5432";
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
  throw new Error("POSTGRES_PORT must be an integer between 1 and 65535.");
}

const user = encodeURIComponent(env("POSTGRES_USER"));
const password = encodeURIComponent(env("POSTGRES_PASSWORD"));
const database = encodeURIComponent(env("POSTGRES_DB"));

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: `postgresql://${user}:${password}@127.0.0.1:${port}/${database}`,
  },
});
