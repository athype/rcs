import { Module } from "@nestjs/common";
import { AuthConfigService } from "./auth.config";
import { AuthController } from "./auth.controller";
import { RolesGuard } from "./guards/roles.guard";
import { SessionAuthGuard } from "./guards/session-auth.guard";
import { DiscordOAuthProvider } from "./providers/discord-oauth.provider";
import { OAUTH_PROVIDERS } from "./providers/oauth-provider.interface";
import { OAuthProviderRegistry } from "./providers/oauth-provider.registry";
import { RedditOAuthProvider } from "./providers/reddit-oauth.provider";
import { SessionService } from "./session.service";

@Module({
  controllers: [AuthController],
  providers: [
    AuthConfigService,
    SessionService,
    SessionAuthGuard,
    RolesGuard,
    DiscordOAuthProvider,
    RedditOAuthProvider,
    {
      provide: OAUTH_PROVIDERS,
      // Register additional OAuth providers here to expose them automatically.
      useFactory: (discord: DiscordOAuthProvider, reddit: RedditOAuthProvider) => [discord, reddit],
      inject: [DiscordOAuthProvider, RedditOAuthProvider],
    },
    OAuthProviderRegistry,
  ],
  exports: [AuthConfigService, SessionService, SessionAuthGuard, RolesGuard, OAuthProviderRegistry],
})
export class AuthModule {}
