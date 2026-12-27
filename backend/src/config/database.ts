function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required.`);
  }
  return value;
}

export function getDatabaseUrl(): string {
  const port = process.env.POSTGRES_PORT || "5432";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error("POSTGRES_PORT must be an integer between 1 and 65535.");
  }

  const user = encodeURIComponent(requireEnv("POSTGRES_USER"));
  const password = encodeURIComponent(requireEnv("POSTGRES_PASSWORD"));
  const database = encodeURIComponent(requireEnv("POSTGRES_DB"));

  return `postgresql://${user}:${password}@127.0.0.1:${port}/${database}`;
}
