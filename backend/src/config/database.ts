import { getPort } from "./port.ts";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required.`);
  }
  return value;
}

export function getDatabaseUrl(): string {
  const port = getPort("POSTGRES_PORT");
  const user = encodeURIComponent(requireEnv("POSTGRES_USER"));
  const password = encodeURIComponent(requireEnv("POSTGRES_PASSWORD"));
  const database = encodeURIComponent(requireEnv("POSTGRES_DB"));

  return `postgresql://${user}:${password}@127.0.0.1:${port}/${database}`;
}
