import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { AuthConfigService } from "../auth.config";
import type { AppRole, OAuthIdentity } from "../auth.types";
import type { OAuthProvider } from "./oauth-provider.interface";

const DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";
const DISCORD_API_BASE = "https://discord.com/api/v10";
const DISCORD_SCOPES = "identify guilds.members.read";

interface DiscordUserResponse {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
}

@Injectable()
export class DiscordOAuthProvider implements OAuthProvider {
  readonly id = "discord";
  readonly label = "Discord";

  constructor(@Inject(AuthConfigService) private readonly config: AuthConfigService) {}

  isEnabled(): boolean {
    const { clientId, clientSecret, redirectUri } = this.config.discord;
    return Boolean(clientId && clientSecret && redirectUri);
  }

  getAuthorizationUrl(state: string): string {
    const { clientId, redirectUri } = this.config.discord;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: DISCORD_SCOPES,
      state,
      prompt: "consent",
    });
    return `${DISCORD_AUTHORIZE_URL}?${params.toString()}`;
  }

  async exchangeCodeForIdentity(code: string): Promise<OAuthIdentity> {
    const accessToken = await this.fetchAccessToken(code);
    const user = await this.fetchCurrentUser(accessToken);
    const providerRoles = await this.fetchGuildMemberRoles(accessToken);

    const adminRoleSet = new Set(this.config.discord.adminRoleIds);
    const hasAdminRole = providerRoles.some((roleId) => adminRoleSet.has(roleId));
    const roles: Array<AppRole> = hasAdminRole ? ["admin", "member"] : ["member"];

    const avatarUrl = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
      : null;

    return {
      provider: this.id,
      providerAccountId: user.id,
      username: user.username,
      displayName: user.global_name?.trim() || user.username,
      avatarUrl,
      providerRoles,
      roles,
    };
  }

  private async fetchAccessToken(code: string): Promise<string> {
    const { clientId, clientSecret, redirectUri } = this.config.discord;
    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    });

    const response = await fetch(`${DISCORD_API_BASE}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    if (!response.ok) {
      throw new UnauthorizedException("Discord token exchange failed");
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("access_token" in payload) ||
      typeof payload.access_token !== "string" ||
      payload.access_token.length === 0
    ) {
      throw new UnauthorizedException("Discord token response missing access_token");
    }

    return payload.access_token;
  }

  private async fetchCurrentUser(accessToken: string): Promise<DiscordUserResponse> {
    const response = await fetch(`${DISCORD_API_BASE}/users/@me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new UnauthorizedException("Failed to fetch Discord user profile");
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("id" in payload) ||
      typeof payload.id !== "string" ||
      !("username" in payload) ||
      typeof payload.username !== "string"
    ) {
      throw new UnauthorizedException("Discord user profile response invalid");
    }

    return {
      id: payload.id,
      username: payload.username,
      global_name:
        "global_name" in payload && typeof payload.global_name === "string"
          ? payload.global_name
          : null,
      avatar: "avatar" in payload && typeof payload.avatar === "string" ? payload.avatar : null,
    };
  }

  private async fetchGuildMemberRoles(accessToken: string): Promise<Array<string>> {
    const guildId = this.config.discord.rcsGuildId;
    if (!guildId) {
      return [];
    }

    const response = await fetch(`${DISCORD_API_BASE}/users/@me/guilds/${guildId}/member`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    // User is not a member of the RCS Discord server
    if (response.status === 404) {
      return [];
    }

    if (!response.ok) {
      throw new UnauthorizedException("Failed to verify RCS Discord server roles");
    }

    const member: unknown = await response.json();
    if (typeof member !== "object" || member === null || !("roles" in member)) {
      return [];
    }
    return Array.isArray(member.roles)
      ? member.roles.filter((role): role is string => typeof role === "string")
      : [];
  }
}
