import { Controller, Get, Inject, Logger, Param, Post, Query, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthConfigService } from "./auth.config";
import { OAuthProviderRegistry } from "./providers/oauth-provider.registry";
import {
  OAUTH_STATE_COOKIE_NAME,
  readCookie,
  SESSION_COOKIE_NAME,
  SessionService,
} from "./session.service";

function sanitizeRedirect(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/admin";
  }
  return raw;
}

@Controller("auth")
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    @Inject(OAuthProviderRegistry) private readonly registry: OAuthProviderRegistry,
    @Inject(SessionService) private readonly sessions: SessionService,
    @Inject(AuthConfigService) private readonly config: AuthConfigService,
  ) {}

  @Get("providers")
  listProviders() {
    return { providers: this.registry.listPublicProviders() };
  }

  @Get(":provider/login")
  login(
    @Param("provider") providerId: string,
    @Query("redirect") redirectParam: string | undefined,
    @Res() res: Response,
  ): void {
    const provider = this.registry.getEnabledProvider(providerId);
    const redirectPath = sanitizeRedirect(redirectParam);
    const { nonce, cookieValue } = this.sessions.createOAuthState(provider.id, redirectPath);

    res.cookie(OAUTH_STATE_COOKIE_NAME, cookieValue, this.sessions.getStateCookieOptions());
    res.redirect(provider.getAuthorizationUrl(nonce));
  }

  @Get(":provider/callback")
  async callback(
    @Param("provider") providerId: string,
    @Query("code") code: string | undefined,
    @Query("state") state: string | undefined,
    @Query("error") oauthError: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const stateCookie = readCookie(req.cookies, OAUTH_STATE_COOKIE_NAME);
    res.clearCookie(OAUTH_STATE_COOKIE_NAME, this.sessions.getClearCookieOptions());

    if (oauthError || !code) {
      res.redirect(`${this.config.frontendUrl}/admin/login?error=oauth_failed`);
      return;
    }

    const verifiedState = this.sessions.verifyOAuthState(stateCookie, state, providerId);
    if (!verifiedState) {
      res.redirect(`${this.config.frontendUrl}/admin/login?error=oauth_failed`);
      return;
    }

    try {
      const provider = this.registry.getEnabledProvider(providerId);
      const identity = await provider.exchangeCodeForIdentity(code);
      const sessionToken = this.sessions.signSession(identity);

      res.cookie(SESSION_COOKIE_NAME, sessionToken, this.sessions.getSessionCookieOptions());

      if (verifiedState.redirect.startsWith("/admin") && !identity.roles.includes("admin")) {
        res.redirect(`${this.config.frontendUrl}/admin/login?error=forbidden`);
        return;
      }

      res.redirect(`${this.config.frontendUrl}${verifiedState.redirect}`);
    } catch (error) {
      this.logger.error(
        `OAuth callback failed for provider=${providerId}`,
        error instanceof Error ? error.stack : String(error),
      );
      res.redirect(`${this.config.frontendUrl}/admin/login?error=oauth_failed`);
    }
  }

  @Get("me")
  getMe(@Req() req: Request) {
    const token = readCookie(req.cookies, SESSION_COOKIE_NAME);
    return { user: this.sessions.verifySession(token) };
  }

  @Post("logout")
  logout(@Res() res: Response): void {
    res.clearCookie(SESSION_COOKIE_NAME, this.sessions.getClearCookieOptions());
    res.json({ ok: true });
  }
}
