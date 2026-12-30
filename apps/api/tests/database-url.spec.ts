import { describe, expect, it } from "vite-plus/test";
import { buildDatabaseUrl, ensureDatabaseUrl } from "../src/prisma/database-url";

describe("database-url", () => {
  it("percent-encodes reserved URL characters in POSTGRES_PASSWORD", () => {
    const url = buildDatabaseUrl({
      POSTGRES_USER: "rcs:admin",
      POSTGRES_PASSWORD: "p@ss:w/rd#1?%20&x",
      POSTGRES_HOST: "postgres",
      POSTGRES_PORT: "5432",
      POSTGRES_DB: "rcs_db",
    });

    expect(url).toBe(
      "postgresql://rcs%3Aadmin:p%40ss%3Aw%2Frd%231%3F%2520%26x@postgres:5432/rcs_db?schema=public",
    );

    const parsed = new URL(url);
    expect(parsed.hostname).toBe("postgres");
    expect(parsed.port).toBe("5432");
    expect(decodeURIComponent(parsed.password)).toBe("p@ss:w/rd#1?%20&x");
  });

  it("preserves explicit DATABASE_URL when set", () => {
    const env: NodeJS.ProcessEnv = {
      DATABASE_URL: "postgresql://custom:pass@db:5433/app?schema=public",
      POSTGRES_PASSWORD: "ignored@password",
    };

    expect(ensureDatabaseUrl(env)).toBe("postgresql://custom:pass@db:5433/app?schema=public");
    expect(env.DATABASE_URL).toBe("postgresql://custom:pass@db:5433/app?schema=public");
  });
});
