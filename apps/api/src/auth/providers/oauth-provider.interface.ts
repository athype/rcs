import type { OAuthIdentity } from "../auth.types";

export const OAUTH_PROVIDERS = Symbol("OAUTH_PROVIDERS");

export interface OAuthProvider {
  readonly id: string;
  readonly label: string;
  isEnabled(): boolean;
  getAuthorizationUrl(state: string): string;
  exchangeCodeForIdentity(code: string): Promise<OAuthIdentity>;
}
