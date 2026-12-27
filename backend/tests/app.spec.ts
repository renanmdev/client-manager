import type { ZodTypeProvider } from "@fastify/type-provider-zod";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { buildApp, createAppDependencies } from "../src/app.ts";

function buildAppWithTestRoute() {
  const app = buildApp().withTypeProvider<ZodTypeProvider>();
  const handle = vi.fn((id: number, page: number, text: string) => ({
    id,
    page,
    text,
  }));

  app.post(
    "/api/v1/test/:id",
    {
      schema: {
        params: z.object({ id: z.coerce.number().int() }),
        querystring: z.object({ page: z.coerce.number().int() }),
        body: z.object({ text: z.string().trim().min(1) }),
        response: { 200: z.object({ text: z.string() }) },
      },
    },
    ({ params, query, body }) => handle(params.id, query.page, body.text),
  );

  return { app, handle };
}

describe("buildApp", () => {
  beforeEach(() => {
    vi.stubEnv("POSTGRES_DB", "test");
    vi.stubEnv("POSTGRES_USER", "test");
    vi.stubEnv("POSTGRES_PASSWORD", "test");
    vi.stubEnv("POSTGRES_PORT", "5432");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("handles requests without listening on a network port", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "GET",
        url: "/api/v1/missing",
      });

      expect(response.statusCode).toBe(404);
      expect(app.server.listening).toBe(false);
    } finally {
      await app.close();
    }
  });

  it("parses input and filters response fields using Zod schemas", async () => {
    const { app, handle } = buildAppWithTestRoute();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/api/v1/test/42?page=2",
        payload: { text: "  hello  " },
      });

      expect(handle).toHaveBeenCalledWith(42, 2, "hello");
      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({ text: "hello" });
    } finally {
      await app.close();
    }
  });

  it.each([
    ["params", "/api/v1/test/abc?page=2", { text: "hello" }],
    ["querystring", "/api/v1/test/42?page=abc", { text: "hello" }],
    ["body", "/api/v1/test/42?page=2", { text: "   " }],
  ])("rejects invalid %s before the handler runs", async (_, url, payload) => {
    const { app, handle } = buildAppWithTestRoute();

    try {
      const response = await app.inject({ method: "POST", url, payload });

      expect(response.statusCode).toBe(400);
      expect(handle).not.toHaveBeenCalled();
    } finally {
      await app.close();
    }
  });

  it("closes the dependencies when Fastify shuts down", async () => {
    const dependencies = createAppDependencies();
    const close = vi.spyOn(dependencies, "close");
    const app = buildApp(dependencies);

    await app.close();

    expect(close).toHaveBeenCalledOnce();
  });

  it("propagates failures when closing dependencies", async () => {
    const dependencies = createAppDependencies();
    const error = new Error("Failed to close dependencies");
    vi.spyOn(dependencies, "close").mockRejectedValueOnce(error);
    const app = buildApp(dependencies);

    await expect(app.close()).rejects.toBe(error);
  });
});
