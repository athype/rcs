import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { AuthConfigService } from "../auth.config";
import type { AppRole, OAuthIdentity } from "../auth.types";
import type { OAuthProvider } from "./oauth-provider.interface";

const REDDIT_AUTHORIZE_URL = "https://www.reddit.com/api/v1/authorize";
const REDDIT_TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const REDDIT_ME_URL = "https://oauth.reddit.com/api/v1/me";

interface RedditUserProfile {
  id: string;
  name: string;
  iconImg: string | null;
}

@Injectable()
export class RedditOAuthProvider implements OAuthProvider {
  readonly id = "reddit";
  readonly label = "Reddit";

  constructor(@Inject(AuthConfigService) private readonly config: AuthConfigService) {}

  isEnabled(): boolean {
    const { clientId, clientSecret, redirectUri } = this.config.reddit;
    return Boolean(clientId && clientSecret && redirectUri);
  }

  getAuthorizationUrl(state: string): string {
    const { clientId, redirectUri } = this.config.reddit;
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: "code",
      state,
      redirect_uri: redirectUri,
      duration: "temporary",
      scope: "identity",
    });
    return `${REDDIT_AUTHORIZE_URL}?${params.toString()}`;
  }

  async exchangeCodeForIdentity(code: string): Promise<OAuthIdentity> {
    const accessToken = await this.fetchAccessToken(code);
    const profile = await this.fetchCurrentUser(accessToken);

    const normalizedName = profile.name.toLowerCase();
    const isAdmin = this.config.reddit.adminUsernames.includes(normalizedName);
    const roles: Array<AppRole> = isAdmin ? ["admin", "member"] : ["member"];

    return {
      provider: this.id,
      providerAccountId: profile.id,
      username: profile.name,
      displayName: `u/${profile.name}`,
      avatarUrl: profile.iconImg,
      providerRoles: isAdmin ? ["reddit-admin"] : [],
      roles,
    };
  }

  private async fetchAccessToken(code: string): Promise<string> {
    const { clientId, clientSecret, redirectUri, userAgent } = this.config.reddit;
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    });

    const response = await fetch(REDDIT_TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "User-Agent": userAgent,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    if (!response.ok) {
      throw new UnauthorizedException("Reddit token exchange failed");
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("access_token" in payload) ||
      typeof payload.access_token !== "string" ||
      payload.access_token.length === 0
    ) {
      throw new UnauthorizedException("Reddit token response missing access_token");
    }

    return payload.access_token;
  }

  private async fetchCurrentUser(accessToken: string): Promise<RedditUserProfile> {
    const response = await fetch(REDDIT_ME_URL, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "User-Agent": this.config.reddit.userAgent,
      },
    });

    if (!response.ok) {
      throw new UnauthorizedException("Failed to fetch Reddit user profile");
    }

    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      !("id" in payload) ||
      typeof payload.id !== "string" ||
      !("name" in payload) ||
      typeof payload.name !== "string"
    ) {
      throw new UnauthorizedException("Reddit user profile response invalid");
    }

    let iconImg: string | null = null;
    if (
      "snoovatar_img" in payload &&
      typeof payload.snoovatar_img === "string" &&
      payload.snoovatar_img.length > 0
    ) {
      iconImg = payload.snoovatar_img;
    } else if (
      "icon_img" in payload &&
      typeof payload.icon_img === "string" &&
      payload.icon_img.length > 0
    ) {
      iconImg = payload.icon_img.split("?")[0] ?? null;
    }

    return {
      id: payload.id,
      name: payload.name,
      iconImg,
    };
  }
}
