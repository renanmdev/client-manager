import { getDatabaseUrl } from "./config/database.ts";
import { createPrismaClient } from "./shared/database/prisma-client.ts";

export interface AppDependencies {
  readonly prisma: ReturnType<typeof createPrismaClient>;
  close(): Promise<void>;
}

export function createAppDependencies(): AppDependencies {
  const prisma = createPrismaClient(getDatabaseUrl());

  return {
    prisma,
    close: () => prisma.$disconnect(),
  };
}
