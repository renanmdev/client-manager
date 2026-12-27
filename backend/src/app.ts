import {
  serializerCompiler,
  validatorCompiler,
} from "@fastify/type-provider-zod";
import { fastify, LogController, type FastifyInstance } from "fastify";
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

export function buildApp(
  dependencies: AppDependencies = createAppDependencies(),
): FastifyInstance {
  const app = fastify({
    logger: true,
    logController: new LogController({ disableRequestLogging: true }),
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.addHook("onClose", async () => dependencies.close());

  return app;
}
