import { Injectable } from "@nestjs/common";

export interface DiscordProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  rcsGuildId: string;
  adminRoleIds: Array<string>;
}

export interface RedditProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  userAgent: string;
  adminUsernames: Array<string>;
}

function parseList(raw: string | undefined): Array<string> {
  if (!raw) {
    return [];
  }
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function normalizeOriginUrl(raw: string | undefined, fallback: string): string {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) {
    return fallback;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const scheme = /^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed) ? "http" : "https";
  return `${scheme}://${trimmed}`;
}

@Injectable()
export class AuthConfigService {
  readonly port: number;
  readonly isProduction: boolean;
  readonly frontendUrl: string;
  readonly sessionSecret: string;
  readonly sessionTtlSeconds: number;
  readonly discord: DiscordProviderConfig;
  readonly reddit: RedditProviderConfig;

  constructor() {
    this.port = Number(process.env.PORT ?? "3000");
    this.isProduction = process.env.NODE_ENV === "production";
    this.frontendUrl = normalizeOriginUrl(process.env.FRONTEND_URL, "http://localhost:5173");
    this.sessionSecret = process.env.SESSION_SECRET ?? "dev-insecure-change-me";
    this.sessionTtlSeconds = 60 * 60 * 24 * 7; // 7 days
    this.discord = {
      clientId: process.env.DISCORD_CLIENT_ID ?? "",
      clientSecret: process.env.DISCORD_CLIENT_SECRET ?? "",
      redirectUri:
        process.env.DISCORD_REDIRECT_URI ?? "http://localhost:3000/api/auth/discord/callback",
      rcsGuildId: process.env.DISCORD_RCS_GUILD_ID ?? "",
      adminRoleIds: parseList(process.env.DISCORD_ADMIN_ROLE_IDS),
    };
    this.reddit = {
      clientId: process.env.REDDIT_OAUTH_CLIENT_ID ?? "",
      clientSecret: process.env.REDDIT_OAUTH_CLIENT_SECRET ?? "",
      redirectUri:
        process.env.REDDIT_OAUTH_REDIRECT_URI ?? "http://localhost:3000/api/auth/reddit/callback",
      userAgent: process.env.REDDIT_USER_AGENT ?? "rcs-clans-app/1.0 (by /r/RedditClanSystem)",
      adminUsernames: parseList(process.env.REDDIT_ADMIN_USERNAMES).map((name) =>
        name.toLowerCase().replace(/^u\//, ""),
      ),
    };
  }
}
