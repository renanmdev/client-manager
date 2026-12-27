const DEFAULT_PORTS = {
  PORT: 3000,
  POSTGRES_PORT: 5432,
};

export function getPort(name: keyof typeof DEFAULT_PORTS): number {
  const value = process.env[name];
  if (!value) {
    return DEFAULT_PORTS[name];
  }

  const port = Number(value);
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error(`${name} must be an integer between 1 and 65535.`);
  }

  return port;
}
