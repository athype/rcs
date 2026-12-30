import { Inject, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import type { PublicAuthProvider } from "../auth.types";
import { OAUTH_PROVIDERS } from "./oauth-provider.interface";
import type { OAuthProvider } from "./oauth-provider.interface";

@Injectable()
export class OAuthProviderRegistry {
  private readonly providersById: Map<string, OAuthProvider>;

  constructor(@Inject(OAUTH_PROVIDERS) providers: Array<OAuthProvider>) {
    this.providersById = new Map(providers.map((provider) => [provider.id, provider]));
  }

  listPublicProviders(): Array<PublicAuthProvider> {
    return Array.from(this.providersById.values()).map((provider) => ({
      id: provider.id,
      label: provider.label,
      enabled: provider.isEnabled(),
    }));
  }

  getEnabledProvider(providerId: string): OAuthProvider {
    const provider = this.providersById.get(providerId);
    if (!provider) {
      throw new NotFoundException(`Unknown OAuth provider: ${providerId}`);
    }
    if (!provider.isEnabled()) {
      throw new ServiceUnavailableException(`OAuth provider is not configured: ${providerId}`);
    }
    return provider;
  }
}
