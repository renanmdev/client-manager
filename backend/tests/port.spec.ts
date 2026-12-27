import { afterEach, describe, expect, it, vi } from "vitest";
import { getPort } from "../src/config/port.ts";

describe("getPort", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the local defaults for missing or empty ports", () => {
    vi.stubEnv("PORT", undefined);
    vi.stubEnv("POSTGRES_PORT", "");

    expect(getPort("PORT")).toBe(3000);
    expect(getPort("POSTGRES_PORT")).toBe(5432);
  });

  it("reads independent ports at both ends of the valid range", () => {
    vi.stubEnv("PORT", "1");
    vi.stubEnv("POSTGRES_PORT", "65535");

    expect(getPort("PORT")).toBe(1);
    expect(getPort("POSTGRES_PORT")).toBe(65535);
  });

  it.each(["0", "65536", "-1", "3.5", "1e3", "abc"])(
    "rejects the invalid port %s",
    (value) => {
      vi.stubEnv("PORT", value);

      expect(() => getPort("PORT")).toThrow("PORT must be an integer");
    },
  );
});
