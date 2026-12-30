import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { AuthConfigService } from "../src/auth/auth.config";
import { DiscordOAuthProvider } from "../src/auth/providers/discord-oauth.provider";

function createConfig(overrides: Record<string, string | undefined> = {}): AuthConfigService {
  const prev = { ...process.env };
  process.env.DISCORD_CLIENT_ID = "client-123";
  process.env.DISCORD_CLIENT_SECRET = "secret-456";
  process.env.DISCORD_REDIRECT_URI = "http://localhost:3000/api/auth/discord/callback";
  process.env.DISCORD_RCS_GUILD_ID = "guild-999";
  process.env.DISCORD_ADMIN_ROLE_IDS = "role-admin, role-council";
  Object.assign(process.env, overrides);
  const config = new AuthConfigService();
  process.env = prev;
  return config;
}

describe("DiscordOAuthProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds an authorization URL with identify and guilds.members.read scopes", () => {
    const provider = new DiscordOAuthProvider(createConfig());
    const url = new URL(provider.getAuthorizationUrl("state-abc"));

    expect(url.origin + url.pathname).toBe("https://discord.com/oauth2/authorize");
    expect(url.searchParams.get("client_id")).toBe("client-123");
    expect(url.searchParams.get("scope")).toBe("identify guilds.members.read");
    expect(url.searchParams.get("state")).toBe("state-abc");
    expect(url.searchParams.get("response_type")).toBe("code");
  });

  it("grants admin role when user holds a configured RCS Discord admin role", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "tok-1", token_type: "Bearer" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ id: "u-1", username: "lead", global_name: "Clan Lead", avatar: "av1" }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ roles: ["role-member", "role-council"] }), { status: 200 }),
      );

    const provider = new DiscordOAuthProvider(createConfig());
    const identity = await provider.exchangeCodeForIdentity("code-1");

    expect(identity.provider).toBe("discord");
    expect(identity.providerAccountId).toBe("u-1");
    expect(identity.displayName).toBe("Clan Lead");
    expect(identity.avatarUrl).toBe("https://cdn.discordapp.com/avatars/u-1/av1.png?size=128");
    expect(identity.providerRoles).toEqual(["role-member", "role-council"]);
    expect(identity.roles).toEqual(["admin", "member"]);
  });

  it("grants only member role when user lacks admin roles in the RCS server", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "tok-2", token_type: "Bearer" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "u-2", username: "player", avatar: null }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ roles: ["role-member"] }), { status: 200 }),
      );

    const provider = new DiscordOAuthProvider(createConfig());
    const identity = await provider.exchangeCodeForIdentity("code-2");

    expect(identity.roles).toEqual(["member"]);
    expect(identity.avatarUrl).toBeNull();
  });

  it("treats HTTP 404 guild member response as not in server (member only)", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "tok-3", token_type: "Bearer" }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ id: "u-3", username: "outsider" }), { status: 200 }),
      )
      .mockResolvedValueOnce(new Response("Not found", { status: 404 }));

    const provider = new DiscordOAuthProvider(createConfig());
    const identity = await provider.exchangeCodeForIdentity("code-3");

    expect(identity.providerRoles).toEqual([]);
    expect(identity.roles).toEqual(["member"]);
  });
});
