import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildApp, createAppDependencies } from "../src/app.ts";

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
