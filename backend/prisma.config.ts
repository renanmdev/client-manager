import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { defineConfig } from "prisma/config";
import { getDatabaseUrl } from "./src/config/database.ts";

const envFile = new URL(".env", import.meta.url);
if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

// Client generation and compilation can run without database credentials.
const hasDatabaseConfig = [
  "POSTGRES_USER",
  "POSTGRES_PASSWORD",
  "POSTGRES_DB",
  "POSTGRES_PORT",
].some((name) => process.env[name] !== undefined);

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: hasDatabaseConfig ? { url: getDatabaseUrl() } : undefined,
});
