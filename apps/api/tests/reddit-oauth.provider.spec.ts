import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { AuthConfigService } from "../src/auth/auth.config";
import { RedditOAuthProvider } from "../src/auth/providers/reddit-oauth.provider";

function createConfig(overrides: Record<string, string | undefined> = {}): AuthConfigService {
  const prev = { ...process.env };
  process.env.REDDIT_OAUTH_CLIENT_ID = "reddit-client";
  process.env.REDDIT_OAUTH_CLIENT_SECRET = "reddit-secret";
  process.env.REDDIT_OAUTH_REDIRECT_URI = "http://localhost:3000/api/auth/reddit/callback";
  process.env.REDDIT_ADMIN_USERNAMES = "u/ModLead, SecondMod";
  Object.assign(process.env, overrides);
  const config = new AuthConfigService();
  process.env = prev;
  return config;
}

describe("RedditOAuthProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds authorization URL with identity scope", () => {
    const provider = new RedditOAuthProvider(createConfig());
    const url = new URL(provider.getAuthorizationUrl("state-xyz"));

    expect(url.origin + url.pathname).toBe("https://www.reddit.com/api/v1/authorize");
    expect(url.searchParams.get("client_id")).toBe("reddit-client");
    expect(url.searchParams.get("scope")).toBe("identity");
    expect(url.searchParams.get("state")).toBe("state-xyz");
    expect(url.searchParams.get("response_type")).toBe("code");
  });

  it("grants admin role when username is in REDDIT_ADMIN_USERNAMES", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "rtok-1" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "r-1",
            name: "modlead",
            icon_img: "https://example.com/avatar.png?width=256",
          }),
          { status: 200 },
        ),
      );

    const provider = new RedditOAuthProvider(createConfig());
    const identity = await provider.exchangeCodeForIdentity("code-1");

    expect(identity.provider).toBe("reddit");
    expect(identity.displayName).toBe("u/modlead");
    expect(identity.avatarUrl).toBe("https://example.com/avatar.png");
    expect(identity.roles).toEqual(["admin", "member"]);
  });

  it("grants only member role when username is not listed", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "rtok-2" }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "r-2", name: "regular_user" }), { status: 200 }),
      );

    const provider = new RedditOAuthProvider(createConfig());
    const identity = await provider.exchangeCodeForIdentity("code-2");

    expect(identity.roles).toEqual(["member"]);
    expect(identity.avatarUrl).toBeNull();
  });
});
