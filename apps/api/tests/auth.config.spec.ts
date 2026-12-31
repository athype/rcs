import { describe, expect, it } from "vite-plus/test";
import { normalizeOriginUrl } from "../src/auth/auth.config";

describe("normalizeOriginUrl", () => {
  it("prepends https:// when scheme is omitted for production domains", () => {
    expect(normalizeOriginUrl("redditclansystem.com", "http://localhost:5173")).toBe(
      "https://redditclansystem.com",
    );
  });

  it("strips trailing slashes when scheme is already present", () => {
    expect(normalizeOriginUrl("https://redditclansystem.com/", "http://localhost:5173")).toBe(
      "https://redditclansystem.com",
    );
  });

  it("prepends http:// for localhost and 127.0.0.1 hosts", () => {
    expect(normalizeOriginUrl("localhost:8080", "http://localhost:5173")).toBe(
      "http://localhost:8080",
    );
    expect(normalizeOriginUrl("127.0.0.1:5173/", "http://localhost:5173")).toBe(
      "http://127.0.0.1:5173",
    );
  });

  it("falls back when empty or undefined", () => {
    expect(normalizeOriginUrl(undefined, "http://localhost:5173")).toBe("http://localhost:5173");
    expect(normalizeOriginUrl("   ", "http://localhost:5173")).toBe("http://localhost:5173");
  });
});
