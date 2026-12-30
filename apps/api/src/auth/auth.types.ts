import type { Request } from "express";

export type AppRole = "admin" | "member";

export interface PublicAuthProvider {
  id: string;
  label: string;
  enabled: boolean;
}

export interface OAuthIdentity {
  provider: string;
  providerAccountId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  providerRoles: Array<string>;
  roles: Array<AppRole>;
}

export interface SessionUser extends OAuthIdentity {
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  user?: SessionUser;
}
