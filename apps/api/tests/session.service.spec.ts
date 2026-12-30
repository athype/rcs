import { describe, expect, it } from "vite-plus/test";
import { AuthConfigService } from "../src/auth/auth.config";
import type { OAuthIdentity } from "../src/auth/auth.types";
import { SessionService } from "../src/auth/session.service";

const SAMPLE_IDENTITY: OAuthIdentity = {
  provider: "discord",
  providerAccountId: "123456",
  username: "mod_user",
  displayName: "Mod User",
  avatarUrl: null,
  providerRoles: ["role-admin"],
  roles: ["admin", "member"],
};

function createSessionService(): SessionService {
  const prev = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = "test-secret-key-for-hmac";
  const config = new AuthConfigService();
  process.env.SESSION_SECRET = prev;
  return new SessionService(config);
}

describe("SessionService", () => {
  it("signs and verifies a valid session token", () => {
    const service = createSessionService();
    const now = 1_700_000_000_000;
    const token = service.signSession(SAMPLE_IDENTITY, now);
    const verified = service.verifySession(token, now + 1000);

    expect(verified).not.toBeNull();
    expect(verified?.providerAccountId).toBe("123456");
    expect(verified?.roles).toEqual(["admin", "member"]);
  });

  it("rejects a tampered signature", () => {
    const service = createSessionService();
    const token = service.signSession(SAMPLE_IDENTITY);
    const tampered = `${token.slice(0, -2)}aa`;

    expect(service.verifySession(tampered)).toBeNull();
  });

  it("rejects an expired session token", () => {
    const service = createSessionService();
    const now = 1_700_000_000_000;
    const token = service.signSession(SAMPLE_IDENTITY, now);
    const afterExpiry = now + 8 * 24 * 60 * 60 * 1000;

    expect(service.verifySession(token, afterExpiry)).toBeNull();
  });

  it("creates and verifies provider-scoped CSRF OAuth state", () => {
    const service = createSessionService();
    const now = 1_700_000_000_000;
    const { nonce, cookieValue } = service.createOAuthState("discord", "/admin", now);

    expect(service.verifyOAuthState(cookieValue, nonce, "discord", now + 1000)).toEqual({
      redirect: "/admin",
    });
    expect(service.verifyOAuthState(cookieValue, nonce, "reddit", now + 1000)).toBeNull();
    expect(service.verifyOAuthState(cookieValue, "wrong-nonce", "discord", now + 1000)).toBeNull();
    expect(
      service.verifyOAuthState(cookieValue, nonce, "discord", now + 11 * 60 * 1000),
    ).toBeNull();
  });
});
